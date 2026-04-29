import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, Sparkles, Loader2, ArrowLeft } from "lucide-react";
import { createCheckoutSession } from "../lib/api";
import { useChatStore } from "../store/chatStore";

const PRO_PRICE_ID = import.meta.env.VITE_STRIPE_PRO_PRICE_ID as string;

const FREE_FEATURES = [
  "50 messages per month",
  "Access to Claude Sonnet",
  "Chat history (last 10 conversations)",
  "Markdown & code rendering",
];

const PRO_FEATURES = [
  "Unlimited messages",
  "Access to Claude Sonnet (latest)",
  "Unlimited chat history",
  "Priority response speed",
  "Early access to new features",
  "Email support",
];

export default function PricingPage() {
  const navigate = useNavigate();
  const { profile } = useChatStore();
  const [loading, setLoading] = useState(false);

  const isPro = profile?.subscription_tier === "pro";

  const handleUpgrade = async () => {
    setLoading(true);
    try {
      const { url } = await createCheckoutSession(
        window.location.origin + "/account?success=1",
        window.location.origin + "/pricing"
      );
      window.location.href = url;
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 px-4 py-12">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => navigate(-1)}
          className="btn-ghost mb-8 text-gray-400"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Sparkles className="w-7 h-7 text-brand-500" />
            <span className="text-2xl font-bold">AuraAI</span>
          </div>
          <h1 className="text-4xl font-bold mb-4">Simple, transparent pricing</h1>
          <p className="text-gray-400 text-lg">
            Start free. Upgrade when you need more.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
          {/* Free plan */}
          <div className="rounded-2xl border border-gray-800 bg-gray-900 p-8">
            <h2 className="text-xl font-bold mb-1">Free</h2>
            <p className="text-gray-400 text-sm mb-6">Perfect for getting started</p>
            <div className="mb-6">
              <span className="text-4xl font-bold">$0</span>
              <span className="text-gray-400 ml-1">/month</span>
            </div>
            <ul className="space-y-3 mb-8">
              {FREE_FEATURES.map((f) => (
                <li key={f} className="flex items-start gap-3 text-sm text-gray-300">
                  <Check className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
                  {f}
                </li>
              ))}
            </ul>
            <button
              disabled
              className="w-full py-2.5 rounded-lg border border-gray-700 text-gray-500 text-sm font-medium cursor-default"
            >
              {isPro ? "Previous plan" : "Current plan"}
            </button>
          </div>

          {/* Pro plan */}
          <div className="rounded-2xl border-2 border-brand-500 bg-gray-900 p-8 relative overflow-hidden">
            <div className="absolute top-4 right-4 bg-brand-600 text-white text-xs font-semibold px-2.5 py-1 rounded-full">
              POPULAR
            </div>
            <h2 className="text-xl font-bold mb-1">Pro</h2>
            <p className="text-gray-400 text-sm mb-6">For power users</p>
            <div className="mb-6">
              <span className="text-4xl font-bold">$20</span>
              <span className="text-gray-400 ml-1">/month</span>
            </div>
            <ul className="space-y-3 mb-8">
              {PRO_FEATURES.map((f) => (
                <li key={f} className="flex items-start gap-3 text-sm text-gray-300">
                  <Check className="w-4 h-4 text-brand-400 flex-shrink-0 mt-0.5" />
                  {f}
                </li>
              ))}
            </ul>
            {isPro ? (
              <button
                disabled
                className="w-full py-2.5 rounded-lg bg-brand-600/30 text-brand-400 text-sm font-medium cursor-default"
              >
                Current plan
              </button>
            ) : (
              <button
                onClick={handleUpgrade}
                disabled={loading || !PRO_PRICE_ID}
                className="btn-primary w-full py-2.5"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Upgrade to Pro
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        <p className="text-center text-gray-600 text-sm mt-8">
          Cancel anytime. No hidden fees. Billed monthly.
        </p>
      </div>
    </div>
  );
}
