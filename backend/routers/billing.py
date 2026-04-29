import os
import stripe
from fastapi import APIRouter, Depends, HTTPException, Request
from utils.auth import get_current_user
from utils.supabase_client import get_supabase

router = APIRouter()
stripe.api_key = os.getenv("STRIPE_SECRET_KEY")
WEBHOOK_SECRET = os.getenv("STRIPE_WEBHOOK_SECRET", "")
PRO_PRICE_ID = os.getenv("STRIPE_PRO_PRICE_ID", "")


def _get_or_create_customer(user_id: str, email: str) -> str:
    sb = get_supabase()
    profile = (
        sb.table("profiles").select("stripe_customer_id").eq("id", user_id).single().execute()
    )
    customer_id = profile.data.get("stripe_customer_id") if profile.data else None
    if not customer_id:
        customer = stripe.Customer.create(email=email, metadata={"user_id": user_id})
        sb.table("profiles").update({"stripe_customer_id": customer.id}).eq(
            "id", user_id
        ).execute()
        customer_id = customer.id
    return customer_id


@router.post("/create-checkout-session")
async def create_checkout(
    request: Request,
    current_user: dict = Depends(get_current_user),
):
    body = await request.json()
    success_url = body.get("success_url", os.getenv("FRONTEND_URL", "") + "/account?success=1")
    cancel_url = body.get("cancel_url", os.getenv("FRONTEND_URL", "") + "/pricing")

    customer_id = _get_or_create_customer(current_user["id"], current_user["email"])

    session = stripe.checkout.Session.create(
        customer=customer_id,
        payment_method_types=["card"],
        line_items=[{"price": PRO_PRICE_ID, "quantity": 1}],
        mode="subscription",
        success_url=success_url,
        cancel_url=cancel_url,
        metadata={"user_id": current_user["id"]},
    )
    return {"url": session.url}


@router.post("/create-portal-session")
async def create_portal(current_user: dict = Depends(get_current_user)):
    sb = get_supabase()
    profile = (
        sb.table("profiles")
        .select("stripe_customer_id")
        .eq("id", current_user["id"])
        .single()
        .execute()
    )
    customer_id = profile.data.get("stripe_customer_id") if profile.data else None
    if not customer_id:
        raise HTTPException(status_code=400, detail="No billing account found")

    return_url = os.getenv("FRONTEND_URL", "") + "/account"
    session = stripe.billing_portal.Session.create(
        customer=customer_id,
        return_url=return_url,
    )
    return {"url": session.url}


@router.post("/webhook")
async def stripe_webhook(request: Request):
    payload = await request.body()
    sig_header = request.headers.get("stripe-signature", "")

    try:
        event = stripe.Webhook.construct_event(payload, sig_header, WEBHOOK_SECRET)
    except stripe.error.SignatureVerificationError:
        raise HTTPException(status_code=400, detail="Invalid signature")

    sb = get_supabase()
    event_type = event["type"]

    if event_type == "checkout.session.completed":
        session = event["data"]["object"]
        user_id = session.get("metadata", {}).get("user_id")
        if user_id:
            sb.table("profiles").update(
                {"subscription_status": "active", "subscription_tier": "pro"}
            ).eq("id", user_id).execute()

    elif event_type in ("customer.subscription.deleted", "customer.subscription.paused"):
        customer_id = event["data"]["object"].get("customer")
        if customer_id:
            sb.table("profiles").update(
                {"subscription_status": "canceled", "subscription_tier": "free"}
            ).eq("stripe_customer_id", customer_id).execute()

    elif event_type == "customer.subscription.updated":
        sub = event["data"]["object"]
        customer_id = sub.get("customer")
        status = sub.get("status")
        if customer_id and status:
            tier = "pro" if status == "active" else "free"
            sb.table("profiles").update(
                {"subscription_status": status, "subscription_tier": tier}
            ).eq("stripe_customer_id", customer_id).execute()

    return {"received": True}
