"use client";

import React, { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ShieldCheck, Lock, Mail, AlertCircle, Loader2 } from "lucide-react";
import { loginAdminAction } from "../actions";
import { MADRASAH_DATA } from "@/data/madrasah-data";

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    try {
      const result = await loginAdminAction(formData);

      if (result?.error) {
        setError(result.error);
        setLoading(false);
        return;
      }

      const requestedRedirect = searchParams.get("redirect") || "/admin";
      const safeRedirect = requestedRedirect.startsWith("/") && !requestedRedirect.startsWith("//")
        ? requestedRedirect
        : "/admin";
      router.replace(safeRedirect);
      router.refresh();
    } catch (err) {
      console.error("[ADMIN_LOGIN_UI] Login request failed:", err);
      setError("লগইন অনুরোধ সম্পন্ন হয়নি। ইন্টারনেট সংযোগ ও Vercel Runtime Logs পরীক্ষা করুন।");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 bg-surface-canvas">
      <div className="max-w-md w-full bg-white rounded-2xl p-8 border border-brand-200 shadow-sm space-y-6">
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-brand-100 text-brand-700 flex items-center justify-center mx-auto border border-brand-200">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <p className="font-arDisplay text-sm text-brand-600 font-bold">
            {MADRASAH_DATA.name.ar}
          </p>
          <h1 className="text-2xl font-bold text-brand-900">
            সুরক্ষিত অ্যাডমিন লগইন
          </h1>
          <p className="text-xs text-brand-600">
            {MADRASAH_DATA.name.bn} — অনুমোদিত প্রশাসন ও স্টাফদের জন্য
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-start gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="block text-xs font-bold text-brand-800 mb-1.5"
            >
              অফিশিয়াল ইমেইল ঠিকানা
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-brand-500 absolute left-3.5 top-3" />
              <input
                id="admin-email"
                name="email"
                type="email"
                required
                dir="ltr"
                autoComplete="email"
                placeholder="tadrisulummahc@gmail.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-brand-200 focus:border-brand-500 outline-none text-sm"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-bold text-brand-800 mb-1.5"
            >
              পাসওয়ার্ড
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-brand-500 absolute left-3.5 top-3" />
              <input
                id="admin-password"
                name="password"
                type="password"
                required
                dir="ltr"
                autoComplete="current-password"
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-brand-200 focus:border-brand-500 outline-none text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>{loading ? "যাচাই করা হচ্ছে..." : "নিরাপদ প্রবেশ করুন"}</span>
          </button>
        </form>

        <p className="text-[11px] text-center text-brand-600 border-t border-brand-100 pt-4">
          Protected by Supabase Authentication & Database Row Level Security (RLS)
        </p>
      </div>
    </div>
  );
}


export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[70vh] flex items-center justify-center px-4">
          <p className="text-sm text-brand-700">লগইন পৃষ্ঠা প্রস্তুত হচ্ছে...</p>
        </div>
      }
    >
      <AdminLoginForm />
    </Suspense>
  );
}
