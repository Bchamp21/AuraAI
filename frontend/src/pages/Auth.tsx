import { useState } from "react";
import LoginForm from "../components/Auth/LoginForm";
import SignupForm from "../components/Auth/SignupForm";

export default function AuthPage() {
  const [mode, setMode] = useState<"login" | "signup">("login");

  return (
    <div className="min-h-screen flex">
      {/* Left panel - branding */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 bg-gradient-to-br from-gray-900 via-gray-900 to-brand-700/20 p-12 border-r border-gray-800">
        <div />
        <div>
          <blockquote className="text-2xl font-medium text-white leading-relaxed mb-6">
            "The most powerful AI assistant I've used — it actually understands context."
          </blockquote>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-brand-600 flex items-center justify-center font-bold">
              S
            </div>
            <div>
              <p className="font-medium text-white">Sarah Chen</p>
              <p className="text-gray-400 text-sm">Software Engineer at Stripe</p>
            </div>
          </div>
        </div>
        <div className="flex gap-6 text-gray-500 text-sm">
          <span>Privacy Policy</span>
          <span>Terms of Service</span>
        </div>
      </div>

      {/* Right panel - form */}
      <div className="flex-1 flex items-center justify-center p-8">
        {mode === "login" ? (
          <LoginForm onToggle={() => setMode("signup")} />
        ) : (
          <SignupForm onToggle={() => setMode("login")} />
        )}
      </div>
    </div>
  );
}
