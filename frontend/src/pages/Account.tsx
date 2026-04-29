import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  Sparkles,
  CreditCard,
  User,
  CheckCircle2,
  Loader2,
  ExternalLink,
} from "lucide-react";
import { fetchProfile, createPortalSession } from "../lib/api";
import { useChatStore } from "../store/chatStore";
import { supabase } from "../lib/supabase";
import clsx from "clsx";

export default function AccountPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { profile, setProfile } = useChatStore();
  const [portalLoading, setPortalLoading] = useState(false);
  const justUpgraded = searchParams.get("success") === "1";

  useEffect(() => {
    fetchProfile().then(setProfile).catch(console.error);
  }, []);

  const handlePortal = async () => {
    setPortalLoading(true);
    try {
      const { url } = await createPortalSession();
      window.location.href = url;
    } catch (err) {
      console.error(err);
      setPortalLoading(false);
    }
  };

  const usagePercent = profile
    ? Math.min((profile.messages_used_this_month / 50) * 100, 100)
    : 0;

  return (
    <div className="min-h-screen bg-gray-950 px-4 py-12">
      <div className="max-w-2xl mx-auto">
        <button onClick={() => navigate("/chat")} className="btn-ghost mb-8 text-gray-400">
          <ArrowLeft className="w-4 h-4" />
          Back to chat
        </button>

        {justUpgraded && (
          <div className="flex items-center gap-3 bg-green-950/50 border border-green-800 rounded-xl px-4 py-3 mb-6 text-green-400">
            <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
            <p className="text-sm font-medium">
              You're now on Pro! Enjoy unlimited messages.
            </p>
          </div>
        )}

        <h1 className="text-3xl font-bold mb-8">Account</h1>

        <div className="space-y-4">
          {/* Profile card */}
          <div className="rounded-2xl border border-gray-800 bg-gray-900 p-6">
            <div className="flex items-center gap-3 mb-4">
              <User className="w-5 h-5 text-gray-400" />
              <h2 className="font-semibold">Profile</h2>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-400">Email</span>
                <span className="text-gray-200">{profile?.email ?? "—"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Plan</span>
                <span
                  className={clsx(
                    "font-medium",
                    profile?.subscription_tier === "pro"
                      ? "text-brand-400"
                      : "text-gray-300"
                  )}
                >
                  {profile?.subscription_tier === "pro" ? "Pro" : "Free"}
                </span>
              </div>
            </div>
          </div>

          {/* Usage card (free only) */}
          {profile?.subscription_tier === "free" && (
            <div className="rounded-2xl border border-gray-800 bg-gray-900 p-6">
              <div className="flex items-center gap-3 mb-4">
                <Sparkles className="w-5 h-5 text-gray-400" />
                <h2 className="font-semibold">Usage</h2>
              </div>
              <div className="mb-3">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-gray-400">Messages this month</span>
                  <span className="text-gray-200">
                    {profile.messages_used_this_month} / 50
                  </span>
                </div>
                <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                  <div
                    className={clsx(
                      "h-full rounded-full transition-all",
                      usagePercent >= 90 ? "bg-red-500" : "bg-brand-500"
                    )}
                    style={{ width: `${usagePercent}%` }}
                  />
                </div>
              </div>
              <button
                onClick={() => navigate("/pricing")}
                className="btn-primary w-full"
              >
                <Sparkles className="w-4 h-4" />
                Upgrade to Pro for unlimited messages
              </button>
            </div>
          )}

          {/* Billing card (pro only) */}
          {profile?.subscription_tier === "pro" && (
            <div className="rounded-2xl border border-gray-800 bg-gray-900 p-6">
              <div className="flex items-center gap-3 mb-4">
                <CreditCard className="w-5 h-5 text-gray-400" />
                <h2 className="font-semibold">Billing</h2>
              </div>
              <p className="text-sm text-gray-400 mb-4">
                Manage your subscription, update payment method, or cancel — all via the
                Stripe customer portal.
              </p>
              <button onClick={handlePortal} disabled={portalLoading} className="btn-ghost border border-gray-700">
                {portalLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <ExternalLink className="w-4 h-4" />
                    Open billing portal
                  </>
                )}
              </button>
            </div>
          )}

          {/* Sign out */}
          <div className="rounded-2xl border border-gray-800 bg-gray-900 p-6">
            <button
              onClick={() => supabase.auth.signOut()}
              className="text-sm text-red-400 hover:text-red-300 transition-colors"
            >
              Sign out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
