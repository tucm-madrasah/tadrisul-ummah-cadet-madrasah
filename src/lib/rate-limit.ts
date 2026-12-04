import { createHash } from "crypto";
import { createServiceRoleClient } from "@/lib/supabase/server";

export interface RateLimitResult {
  allowed: boolean;
  status: number;
  error?: string;
}

/**
 * Serverless-Compatible Fail-Closed Rate Limiter backed by Supabase PostgreSQL RPC
 * (`check_and_increment_rate_limit`).
 * If Supabase migrations are missing or RPC fails, it fails CLOSED (returns 503/429)
 * instead of silently accepting unthrottled requests.
 */
export async function checkServerlessRateLimit(options: {
  ip: string;
  endpoint: "admission" | "contact";
  maxHits: number;
  windowSeconds: number;
}): Promise<RateLimitResult> {
  try {
    const cleanIp = (options.ip || "unknown").trim().slice(0, 64);
    const hashedIp = createHash("sha256")
      .update(cleanIp)
      .digest("hex")
      .slice(0, 32);
    const rateKey = `${options.endpoint}:${hashedIp}`;
    const adminSupabase = createServiceRoleClient();

    const { data, error } = await adminSupabase.rpc(
      "check_and_increment_rate_limit",
      {
        p_key: rateKey,
        p_max_hits: options.maxHits,
        p_window_seconds: options.windowSeconds,
      }
    );

    if (error || typeof data !== "boolean") {
      return {
        allowed: false,
        status: 503,
        error:
          "সিস্টেম নিরাপত্তা যাচাই সেবা সাময়িকভাবে অনুপলব্ধ (Rate limit service unavailable)। অনুগ্রহ করে পরে আবার চেষ্টা করুন।",
      };
    }

    if (!data) {
      return {
        allowed: false,
        status: 429,
        error: "অতিরিক্ত অনুরোধ পাঠানো হয়েছে। ১০ মিনিট পর আবার চেষ্টা করুন।",
      };
    }

    return { allowed: true, status: 200 };
  } catch {
    return {
      allowed: false,
      status: 503,
      error:
        "সার্ভার নিরাপত্তা যাচাই ব্যর্থ হয়েছে। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।",
    };
  }
}
