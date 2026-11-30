
"use client";

import { useState, useEffect, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  ArrowRight,
} from "lucide-react";
import { saveToken } from "@/src/lib/auth";
import api from "@/src/lib/api";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [year, setYear] = useState<number | null>(null);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const { data } = await api.post("/auth/admin/login", {
        email,
        password,
      });

      const token = data.data?.token ?? data.token;

      if (!token) {
        console.log("Login response:", data);
        throw new Error("Token not found in response");
      }

      saveToken(token);
      router.push("/dashboard");
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Login failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen min-h-[100dvh] flex flex-col lg:flex-row bg-gray-50">

      {/* Left Branding Panel */}
      <div className="hidden lg:flex lg:w-1/2 xl:w-[55%] relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-900 text-white">
        <div className="absolute -right-24 -top-24 w-96 h-96 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="absolute -left-16 bottom-0 w-72 h-72 rounded-full bg-indigo-400/10 blur-3xl" />

        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, white 1px, transparent 0)",
            backgroundSize: "24px 24px",
          }}
        />

        <div className="relative z-10 flex flex-col justify-between p-8 xl:p-12 w-full">

         <div className="flex items-center gap-3">
  <Image
    src="/logo.jpeg"
    alt="Nukkad"
    width={120}
    height={40}
    className="h-10 w-auto object-contain"
    priority
  />

  <span className="text-lg font-bold text-white whitespace-nowrap">
    Nukkad Market
  </span>
</div>

          <div className="max-w-md">
            <h1 className="text-3xl xl:text-4xl font-bold leading-tight tracking-tight">
              Manage your marketplace with confidence.
            </h1>

            <p className="text-sm xl:text-base text-slate-300 mt-4 leading-relaxed">
              Review shops, curate products, track inquiries, and keep
              everything running smoothly — all from a single admin console.
            </p>

            <div className="mt-8 grid grid-cols-3 gap-3">
              {[
                { label: "Shops", value: "Review" },
                { label: "Products", value: "Curate" },
                { label: "Inquiries", value: "Track" },
              ].map((f) => (
                <div
                  key={f.label}
                  className="rounded-xl border border-white/10 bg-white/5 backdrop-blur px-3 py-4"
                >
                  <p className="text-[11px] uppercase tracking-wider text-slate-400">
                    {f.label}
                  </p>
                  <p className="text-sm font-medium mt-1">
                    {f.value}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <p className="text-xs text-slate-400">
            © {year ?? "2026"} Nukkad. All rights reserved.
          </p>
        </div>
      </div>

      {/* Right Login Panel */}
      <div className="flex-1 flex items-center justify-center px-4 py-8 sm:px-8 sm:py-12 lg:px-8 xl:px-12">

        <div className="w-full max-w-md">

          {/* Mobile Logo */}
{/* Mobile Logo */}
<div className="flex justify-center items-center gap-3 mb-10 lg:hidden">
  <Image
    src="/logo.jpeg"
    alt="Nukkad"
    width={180}
    height={70}
    className="h-16 w-auto object-contain"
    priority
  />

  <span className="text-xl font-bold text-gray-900 whitespace-nowrap">
    Nukkad Market
  </span>
</div>

          {/* Heading */}
          <div className="mb-7 sm:mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
              Admin sign in
            </h2>

            <p className="text-sm text-gray-500 mt-2">
              Enter your credentials to access the admin panel.
            </p>
          </div>

          {/* Error */}
          {error && (
            <div className="mb-5 text-sm text-red-700 bg-red-50 border border-red-100 p-3 rounded-lg break-words">
              {error}
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="block text-xs font-medium uppercase tracking-wide text-gray-500 mb-2"
              >
                Email address
              </label>

              <div className="relative">
                <Mail
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                />

                <input
                  id="email"
                  type="email"
                  placeholder="admin@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg pl-10 pr-3 py-3 text-sm bg-white text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="block text-xs font-medium uppercase tracking-wide text-gray-500 mb-2"
              >
                Password
              </label>

              <div className="relative">
                <Lock
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
                />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg pl-10 pr-11 py-3 text-sm bg-white text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff size={17} />
                  ) : (
                    <Eye size={17} />
                  )}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 bg-indigo-600 text-white py-3 rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed transition shadow-sm"
            >
              {loading ? (
                <>
                  <Loader2 size={17} className="animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign in
                  <ArrowRight size={17} />
                </>
              )}
            </button>
          </form>

          {/* Footer */}
          <p className="text-center text-xs text-gray-400 mt-8 leading-relaxed">
            Restricted area — authorized personnel only.
          </p>

          {/* Mobile Copyright */}
          <p className="text-center text-xs text-gray-400 mt-5 lg:hidden">
            © {year ?? "2026"} Nukkad. All rights reserved.
          </p>

        </div>
      </div>
    </div>
  );
}
