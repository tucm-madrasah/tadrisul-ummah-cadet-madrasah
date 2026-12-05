import React from "react";

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-14 space-y-6">
      <h1 className="text-3xl font-bold text-brand-900">
        গোপনীয়তা নীতিমালা (Privacy Policy)
      </h1>
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-brand-200 space-y-4 text-sm text-brand-800 leading-relaxed">
        <p>
          <strong>তাদরীসুল উম্মাহ ক্যাডেট মাদরাসা</strong> শিক্ষার্থী ও অভিভাবকদের ব্যক্তিগত তথ্যের সর্বোচ্চ গোপনীয়তা ও নিরাপত্তা রক্ষায় প্রতিশ্রুতিবদ্ধ।
        </p>
        <p>
          ১. অনলাইন ভর্তি আবেদনের মাধ্যমে সংগৃহীত শিক্ষার্থীর জন্ম নিবন্ধন নম্বর, ছবি, অভিভাবকের জাতীয় পরিচয়পত্র (NID) এবং মোবাইল নম্বর শুধুমাত্র প্রাতিষ্ঠানিক ভর্তি ও একাডেমিক কার্যক্রমে ব্যবহৃত হয়।
        </p>
        <p>
          ২. ডেটাবেজে সংরক্ষিত শিক্ষার্থীদের ব্যক্তিগত তথ্য Row Level Security (RLS)-এর মাধ্যমে সুরক্ষিত রাখা হয় এবং অনুমোদিত প্রশাসন ব্যতীত কোনো তৃতীয় পক্ষের নিকট প্রকাশ করা হয় না।
        </p>
      </div>
    </div>
  );
}
