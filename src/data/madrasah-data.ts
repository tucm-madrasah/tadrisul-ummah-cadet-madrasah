/**
 * INSTITUTIONAL DATA & SEED RECORDS — VERIFICATION NOTICE:
 * All core institutional details (Name, Slogan, 2015 Establishment, 36 Teachers,
 * 5 Staff, ~450 Students, Campuses 1 & 2, Leadership Names/Qualifications/Messages,
 * Phones, WhatsApp, Email, Facebook, Google Maps) are sourced directly from client documents.
 *
 * CLIENT VERIFICATION REQUIRED BEFORE FINAL HANDOVER:
 * 1. Confirm whether Class 10 accepts direct new admissions or only Classes Pre-Play to 9.
 * 2. Confirm English & Arabic translations of Features, Goals, and Achievements.
 * 3. Confirm default Academic Year ('2026' vs '2027') on initialNotice and admission forms.
 */
export type Locale = "bn" | "en" | "ar";

export interface LocalizedString {
  bn: string;
  en: string;
  ar: string;
}

export const MADRASAH_DATA = {
  name: {
    bn: "তাদরীসুল উম্মাহ ক্যাডেট মাদরাসা",
    en: "Tadrisul Ummah Cadet Madrasah",
    ar: "تدريس الأمة كاديت مدرسة",
  },
  foundation: {
    bn: "তাদরীসুল উম্মাহ ফাউন্ডেশন পরিচালিত",
    en: "Managed by Tadrisul Ummah Foundation",
    ar: "بإدارة مؤسسة تدريس الأمة",
  },
  slogan: {
    bn: "দ্বীনি জ্ঞান, সুন্দর চরিত্র, আলোকিত জীবন",
    en: "Islamic Knowledge, Noble Character, Enlightened Life",
    ar: "العلم الديني، الخلق الحسن، الحياة المشرقة",
  },
  establishedYear: "2015",
  stats: [
    {
      label: { bn: "প্রতিষ্ঠাকাল", en: "Established", ar: "تأسست عام" },
      value: { bn: "২০১৫ খ্রি.", en: "2015 AD", ar: "٢٠١٥ م" },
    },
    {
      label: { bn: "বর্তমান শিক্ষক", en: "Current Teachers", ar: "عدد المعلمين" },
      value: { bn: "৩৬ জন", en: "36", ar: "٣٦" },
    },
    {
      label: { bn: "অন্যান্য স্টাফ", en: "Support Staff", ar: "الموظفون" },
      value: { bn: "৫ জন", en: "5", ar: "٥" },
    },
    {
      label: { bn: "শিক্ষার্থী সংখ্যা", en: "Students", ar: "الطلاب" },
      value: { bn: "প্রায় ৪৫০ জন", en: "~450", ar: "حوالي ٤٥٠" },
    },
  ],
  campuses: [
    {
      id: "campus-1",
      title: {
        bn: "ক্যাম্পাস - ১ (মূল ক্যাম্পাস)",
        en: "Campus - 1 (Main Campus)",
        ar: "الحرم الدراسي - ١ (المقر الرئيسي)",
      },
      shortTitle: {
        bn: "ক্যাম্পাস - ১ (খরমপট্টি)",
        en: "Campus - 1 (Khorompotti)",
        ar: "الحرم الدراسي - ١ (خرم بتي)",
      },
      address: {
        bn: "সরকারি পুকুরপাড় / সরকারি পুকুর রোড, খরমপট্টি, কিশোরগঞ্জ।",
        en: "Sarkari Pukurpar / Sarkari Pukur Road, Khorompotti, Kishoreganj.",
        ar: "طريق سركاري بوكوربار، خرم بتي، كيشورغنج.",
      },
    },
    {
      id: "campus-2",
      title: {
        bn: "ক্যাম্পাস - ২",
        en: "Campus - 2",
        ar: "الحرم الدراسي - ٢",
      },
      shortTitle: {
        bn: "ক্যাম্পাস - ২ (গাইটাল)",
        en: "Campus - 2 (Gaital)",
        ar: "الحرم الدراسي - ٢ (غايتال)",
      },
      address: {
        bn: "কাঁচা বাজার, পুকুরপাড়, গাইটাল, কিশোরগঞ্জ।",
        en: "Kacha Bazar, Pukurpar, Gaital, Kishoreganj.",
        ar: "كاتشا بازار، بوكوربار، غايتال، كيشورغنج.",
      },
    },
  ],
  contact: {
    phones: ["01901-173101", "01861-551466"],
    whatsappNumber: "8801997264575",
    whatsappDisplay: "01997-264575",
    email: "tadrisulummahc@gmail.com",
    facebook: "https://facebook.com/tucmbd",
    googleMaps: "https://maps.app.goo.gl/k8nxkEVhnozMM8Ba6",
    domain: "www.tucm.com",
  },
  departments: [
    {
      slug: "general",
      name: { bn: "জেনারেল বিভাগ", en: "General Department", ar: "القسم العام" },
      badge: { bn: "প্রি-প্লে – ১০ম শ্রেণি", en: "Pre-Play – Class 10", ar: "التمهيدي – الصف العاشر" },
      desc: {
        bn: "আরবি, বাংলা, গণিত, ইংরেজি, কম্পিউটার ও বিজ্ঞান বিষয়ে শিক্ষার্থীদের সমান পারদর্শী করে গড়ে তোলা হয়। অভিজ্ঞ ও একের অধিক শিক্ষক/শিক্ষিকা দ্বারা পরিচালিত।",
        en: "Equal proficiency in Arabic, Bengali, Mathematics, English, Computer, and Science under experienced instructors.",
        ar: "تأهيل الطلاب بكفاءة متوازنة في اللغة العربية والبنغالية والرياضيات والإنجليزية والحاسوب والعلوم.",
      },
    },
    {
      slug: "noorani",
      name: { bn: "নূরানি বিভাগ", en: "Noorani Department", ar: "القسم النوراني" },
      badge: { bn: "৮ মাসে সম্পন্ন", en: "8 Months Course", ar: "يكتمل في ٨ أشهر" },
      desc: {
        bn: "বিশুদ্ধ উচ্চারণ, তাজবীদ, প্রয়োজনীয় সূরা, হাদীস, মাসনূন দুআ এবং সুন্দর হস্তলিপির মাধ্যমে ৮ মাসে নূরানি কোর্স সম্পন্ন করা হয়।",
        en: "8-month foundational course covering Tajweed, essential Surahs, Hadith, Masnoon Duas, and handwriting.",
        ar: "دورة تأسيسية مدتها ٨ أشهر تشمل التجويد والسور الأساسية والأحاديث والأدعية المسنونة وتحسين الخط.",
      },
    },
    {
      slug: "nazera",
      name: { bn: "নাজেরা বিভাগ", en: "Nazera Department", ar: "قسم الناظرة" },
      badge: { bn: "৩ মাসে আমপারা শেষ", en: "Ampara in 3 Months", ar: "جزء عم في ٣ أشهر" },
      desc: {
        bn: "অভিজ্ঞ শিক্ষকমণ্ডলী কর্তৃক নিয়মিত মাশকের মাধ্যমে ৩ মাসে আমপারা শেষ করে পূর্ণ কুরআনুল কারীম দেখে বিশুদ্ধ তিলাওয়াত শেখানো হয়।",
        en: "Guided Mashq practice with experienced teachers, completing Ampara in 3 months and mastering fluent recitation.",
        ar: "تدريب منتظم بالمشق لإتمام جزء عم في ٣ أشهر وإتقان تلاوة القرآن الكريم.",
      },
    },
    {
      slug: "pre-hifz",
      name: { bn: "প্রি-হিফজ বিভাগ", en: "Pre-Hifz Department", ar: "قسم ما قبل التحفيظ" },
      badge: { bn: "হিফজ প্রস্তুতি স্তর", en: "Hifz Preparatory", ar: "المرحلة التمهيدية" },
      desc: {
        bn: "হিফজুল কুরআনের পূর্বে শিক্ষার্থীদের উচ্চারণ, লাহান ও মুখস্থ করার সক্ষমতা তৈরির বিশেষ প্রস্তুতিমূলক বিভাগ।",
        en: "Specialized preparatory stage building pronunciation accuracy and memorization readiness before full Hifz.",
        ar: "مرحلة تحضيرية متخصصة لبناء دقة النطق والقدرة على الحفظ قبل التحفيظ الكامل.",
      },
    },
    {
      slug: "hifz",
      name: { bn: "হিফজুল কুরআন বিভাগ", en: "Hifzul Quran Department", ar: "قسم تحفيظ القرآن الكريم" },
      badge: { bn: "পূর্ণাঙ্গ হিফজ ও মাশক", en: "Complete Hifz & Mashq", ar: "التحفيظ الكامل" },
      desc: {
        bn: "আবাসিক শিক্ষকদের নিবিড় তত্ত্বাবধানে এবং নিয়মিত মাশকের মাধ্যমে আন্তর্জাতিক মানের হাফেজে কুরআন হিসেবে গড়ে তোলা হয়।",
        en: "Intensive residential supervision and daily Mashq preparing students for national and international Quran competitions.",
        ar: "إشراف داخلي مكثف ومشق يومي لإعداد حفاظ متميزين للمسابقات الوطنية والدولية.",
      },
    },
  ],
  boards: [
    {
      bn: "বাংলাদেশ মাদরাসা শিক্ষা বোর্ড",
      en: "Bangladesh Madrasah Education Board",
      ar: "مجلس التعليم الديني في بنغلاديش",
    },
    {
      bn: "জাতীয় শিক্ষাক্রম ও পাঠ্যপুস্তক বোর্ড (NCTB)",
      en: "National Curriculum & Textbook Board (NCTB)",
      ar: "المجلس الوطني للمناهج والكتب المدرسية",
    },
    {
      bn: "আল-হাইআতুল উলয়া লিল-জামি'আতিল কওমিয়া বাংলাদেশ",
      en: "Al-Haiatul Ulya Lil-Jamiatil Qawmia Bangladesh",
      ar: "الهيئة العليا للجامعات القومية بنغلاديش",
    },
    {
      bn: "কিন্ডারগার্টেন ও হুফফাজুল কুরআন সিলেবাস",
      en: "Kindergarten & Huffazul Quran Syllabus",
      ar: "منهج رياض الأطفال وحفاظ القرآن",
    },
  ],
  leadership: {
    chairman: {
      role: { bn: "প্রতিষ্ঠাতা চেয়ারম্যান", en: "Founder Chairman", ar: "المؤسس ورئيس مجلس الإدارة" },
      name: { bn: "মাওলানা এ এস এম মাহমুদুল হাসান", en: "Maulana A.S.M. Mahmudul Hasan", ar: "مولانا أ. س. م. محمود الحسن" },
      qual: {
        bn: "কামিল (ট্রিপল), হয়বত নগর এ.ইউ. কামিল মাদরাসা | দাওরায়ে হাদিস, আল জামিয়াতুল ইমদাদিয়া | স্নাতক, গুরুদয়াল সরকারি কলেজ",
        en: "Kamil (Triple), Haybatnagar A.U. Kamil Madrasah | Dawrah-e-Hadith, Al-Jamiatul Imdadia | Graduate, Gurudayal Govt. College",
        ar: "كامل (ثلاثي) من مدرسة هيبت نغر الكاملية | دورة الحديث من الجامعة الإمدادية",
      },
      bio: {
        bn: "সাবেক চেয়ারম্যান ও উপাধ্যক্ষ, ইসলামিক স্টাডিজ বিভাগ, হয়বত নগর এ.ইউ. কামিল মাদরাসা। উপমহাদেশের প্রখ্যাত আলেম মাওলানা আলী হুসাইন রাগেবী সাহেবের জ্যেষ্ঠ পুত্র।",
        en: "Former Chairman & Vice Principal, Islamic Studies Dept., Haybatnagar A.U. Kamil Madrasah. Eldest son of renowned scholar Maulana Ali Hussain Ragebi.",
        ar: "الرئيس ونائب المدير السابق لقسم الدراسات الإسلامية بمدرسة هيبت نغر الكاملية.",
      },
      msg: {
        bn: "সকল প্রশংসা সেই মহান আল্লাহ তা'আলার জন্য যিনি আমাদেরকে জ্ঞানের প্রতিযোগিতায় শ্রেষ্ঠ করে \"আশরাফুল মাখলুকাত\" বানিয়েছেন। অগণিত দুরূদ ও সালাম হযরত মুহাম্মদ (সা.)-এর প্রতি যিনি মানবতার মহান শিক্ষকরূপে প্রেরিত হয়েছেন। তিনি বলেন, জ্ঞানার্জন করা প্রত্যেক নর-নারীর জন্য ফরজ। শিক্ষার এই আবশ্যকতা পূরণের দাবিতে কিশোরগঞ্জ জেলা সদরের প্রাণকেন্দ্র খরমপট্টিতে যাত্রা শুরু করে \"তাদরীসুল উম্মাহ ক্যাডেট মাদরাসা\"। বহুবিধ শিক্ষা ব্যবস্থার এক ব্যতিক্রমধর্মী সমাহারে বিন্যস্ত এই ক্যাডেট মাদরাসা। বহুমাত্রিক জ্ঞানার্জনের মুক্ত সুযোগ এখানে বিদ্যমান। ইসলামী শিক্ষার সাথে সাধারণ শিক্ষার বিশ্বস্ত দায়িত্ব পালনে এ মাদরাসা নিরলসভাবে কাজ করে যাচ্ছে। আমি এই প্রতিষ্ঠানের গতিশীলতা রব্বে কারীমের নিকট কামনা করছি।",
        en: "All praise is due to Almighty Allah who honored humanity with knowledge. Countless blessings upon Prophet Muhammad (peace be upon him), who declared seeking knowledge obligatory upon every Muslim. To fulfill this sacred responsibility, Tadrisul Ummah Cadet Madrasah began its journey in Khorompotti, Kishoreganj—uniting Islamic and general education harmoniously.",
        ar: "الحمد لله رب العالمين الذي كرم بني آدم بالعلم، والصلاة والسلام على نبينا محمد معلم البشرية. انطلقت مدرسة تدريس الأمة كاديت في قلب مدينة كيشورغنج لتجمع بين التعليم الإسلامي الأصيل والتعليم العام الحديث.",
      },
    },
    principal: {
      role: { bn: "অধ্যক্ষ", en: "Principal", ar: "مدير المدرسة" },
      name: { bn: "মোঃ আতাউল্লাহ যোবায়ের", en: "Md. Ataullah Jobayer", ar: "محمد عطاء الله زبير" },
      qual: {
        bn: "এম.এস.এস., চট্টগ্রাম বিশ্ববিদ্যালয়",
        en: "M.S.S., University of Chittagong",
        ar: "ماجستير في العلوم الاجتماعية، جامعة شيتاغونغ",
      },
      bio: {
        bn: "অধ্যক্ষ, তাদরীসুল উম্মাহ ক্যাডেট মাদরাসা, কিশোরগঞ্জ।",
        en: "Principal, Tadrisul Ummah Cadet Madrasah, Kishoreganj.",
        ar: "مدير مدرسة تدريس الأمة كاديت، كيشورغنج.",
      },
      msg: {
        bn: "বিসমিল্লাহির রাহমানির রাহীম। প্রশংসা জ্ঞাপন করছি মহান আল্লাহ তাআলার দরবারে যিনি আমাদের ওহী শিক্ষা সম্প্রসারণে আধুনিক প্রযুক্তির সাথে সম্পৃক্ত হওয়ার সুযোগ দিয়েছেন। সালাম পেশ করছি সর্বশ্রেষ্ঠ নবী ও রাসূল হযরত মুহাম্মদ (সা.)-এর উপর। ইসলামী ও সাধারণ শিক্ষার সমন্বয়ে গড়ে ওঠা দ্বীনি প্রতিষ্ঠান \"তাদরীসুল উম্মাহ ক্যাডেট মাদরাসা\" আল্লাহর রহমতে শিক্ষার প্রসারে সাফল্যের স্বাক্ষর রেখে চলেছে দীর্ঘদিন ধরে। তাদরীসুল উম্মাহ ফাউন্ডেশন পরিচালিত প্রতিষ্ঠানটি বর্তমানে ইসলাম ও সাধারণ জ্ঞানের উৎকৃষ্ট মারকাজ হিসেবে পরিচিতি লাভ করেছে। ইসলামী শিক্ষার আধুনিকায়নে বাংলাদেশ সরকারের আহ্বানে সাড়া দিয়ে আমরাও বিশ্বমানের পাঠদান ও পরিবেশ বাস্তবায়নে তৎপর রয়েছি। ইনশাআল্লাহ অদূর ভবিষ্যতে আমাদের শিক্ষার্থীরা সারা পৃথিবীতে বাংলাদেশের নাম উজ্জ্বল করবে। সর্বোপরি আদর্শ জাতি গড়তে দরকার আদর্শ মানুষ। শিক্ষার্থীদের আদর্শ মানুষ হিসেবে গড়ে তুলতে মহান আল্লাহ তাআলার কাছে প্রত্যয় ব্যক্ত করছি।",
        en: "Bismillahir Rahmanir Rahim. All gratitude to Almighty Allah for enabling us to integrate modern educational standards with revealed knowledge. Managed by Tadrisul Ummah Foundation, Tadrisul Ummah Cadet Madrasah has earned recognition as an exemplary center for Islamic and general education.",
        ar: "بسم الله الرحمن الرحيم. الحمد لله الذي وفقنا للجمع بين تعليم الوحي والتقنيات الحديثة. بفضل الله، أصبحت مدرسة تدريس الأمة كاديت منارة متميزة للعلوم الإسلامية والعامة.",
      },
    },
  },
  features: [
    "প্রতিষ্ঠানটি সার্বক্ষণিক যানজটমুক্ত, শান্ত ও মনোরম পরিবেশে অবস্থিত।",
    "সুন্নতের পাবন্দ, আদর্শবান, দক্ষ ও অভিজ্ঞ শিক্ষকমণ্ডলী দ্বারা পরিচালিত।",
    "উপযুক্ত পরিবেশে আবাসিক শিক্ষকদের তত্ত্বাবধানে পড়ালেখার সুব্যবস্থা।",
    "আবাসিক, অনাবাসিক ও ডে-কেয়ার—তিন ধরনের সুবিধাই বিদ্যমান।",
    "স্বাস্থ্যকর ও রুচিসম্মত খাবারের সুব্যবস্থা।",
    "জেনারেল শিক্ষা ও ধর্মীয় শিক্ষার সমন্বয়ে আধুনিক পাঠদান পদ্ধতি।",
    "নামাজ ও সুন্নতের ওপর নিয়মিত অভিজ্ঞ শিক্ষক ও শিক্ষিকা দ্বারা প্রশিক্ষণ।",
    "মোটিভেশনের মাধ্যমে আনন্দদায়ক ও কার্যকর ক্লাস পরিচালনা।",
    "৮ মাসে নূরানি কোর্স এবং ৩ মাসে আমপারা সম্পন্ন করা হয়।",
    "অভিজ্ঞ শিক্ষকমণ্ডলী কর্তৃক নিয়মিত মাশকের মাধ্যমে নাজেরা ও হিফজ পরিচালনা।",
    "জেনারেল ক্লাসগুলো অভিজ্ঞ ও একের অধিক শিক্ষক/শিক্ষিকা দ্বারা পরিচালিত।",
    "সুন্নত, আদব ও নিয়মানুবর্তিতার ওপর বিশেষ গুরুত্ব ও প্রশিক্ষণ।",
    "নিয়মিত ইসলামিক জলসা ও সাংস্কৃতিক প্রতিযোগিতার আয়োজন।",
    "সূরা, হাদীস ও দুআ সুন্দর হস্তলিপির মাধ্যমে মুখস্থ করানো হয়।",
    "সুন্দর হাতের লেখার ওপর নিয়মিত বিশেষ প্রশিক্ষণ।",
    "আন্তর্জাতিক ও জাতীয় পর্যায়ের বিভিন্ন প্রতিযোগিতায় অংশগ্রহণ।",
  ],
  goals: [
    "সন্তানদের দ্বীনমুখী করে গড়ে তোলা।",
    "সুন্নত চর্চার মাধ্যমে মানসিক ও নৈতিক বিকাশ ঘটানো।",
    "আদর্শ ও সুনাগরিক হিসেবে গড়ে তোলা।",
    "দেশ ও ইসলামের নিবেদিতপ্রাণ সেবক হিসেবে গড়ে তোলা।",
    "দুনিয়া ও আখিরাতমুখী শিক্ষার মাধ্যমে সুশিক্ষিত মানুষ হিসেবে গড়ে তোলা।",
    "সকল বিষয়ে সমান গুরুত্বের মাধ্যমে দক্ষ করে গড়ে তোলা।",
  ],
  achievements: [
    {
      title: "৫ম ও ৮ম শ্রেণিতে ১০০% শিক্ষাবৃত্তি অর্জন",
      desc: "বোর্ড ও বৃত্তি পরীক্ষায় শিক্ষার্থীদের শতভাগ সাফল্য।",
    },
    {
      title: "সৌদি আরব ও তুরস্কে আন্তর্জাতিক শিক্ষাবৃত্তি অর্জন",
      desc: "উচ্চশিক্ষা ও হিফজ ক্ষেত্রে আন্তর্জাতিক বৃত্তি লাভ।",
    },
    {
      title: "হিফজুল কুরআন প্রতিযোগিতায় ১ম, ২য় ও ৩য় স্থান অর্জন",
      desc: "জাতীয় ও আঞ্চলিক হিফজ প্রতিযোগিতায় শীর্ষস্থান।",
    },
    {
      title: "ইসলামিক ফাউন্ডেশনের বিভিন্ন প্রতিযোগিতায় পুরস্কার অর্জন",
      desc: "ক্বিরাত, হামদ-নাত ও ইসলামিক জ্ঞান প্রতিযোগিতায় সম্মাননা।",
    },
  ],
  admission: {
    ageCriteria: [
      { age: "৩+ বছর", label: "প্রি-প্লে" },
      { age: "৪+ বছর", label: "প্লে" },
      { age: "৫+ বছর", label: "নার্সারি" },
      { age: "৬+ বছর", label: "প্রথম শ্রেণি" },
      { age: "৭+ বছর", label: "দ্বিতীয় শ্রেণি" },
      { age: "৮+ বছর", label: "তৃতীয় শ্রেণি" },
      { age: "৯+ বছর", label: "চতুর্থ শ্রেণি" },
      { age: "১০+ বছর", label: "পঞ্চম শ্রেণি" },
      { age: "ধারাবাহিক", label: "৬ষ্ঠ – ৯ম শ্রেণি" },
    ],
    requiredDocuments: [
      "শিক্ষার্থীর জন্ম নিবন্ধন সনদ",
      "শিক্ষার্থীর ২ কপি পাসপোর্ট সাইজের রঙিন ছবি",
      "অভিভাবকের জাতীয় পরিচয়পত্রের (NID) ফটোকপি",
      "অভিভাবকের ২ কপি রঙিন ছবি",
      "পূর্ববর্তী প্রতিষ্ঠানের প্রত্যয়নপত্র",
    ],
  },
  initialNotices: [
    {
      id: "notice-1",
      title: "নতুন শিক্ষাবর্ষে ভর্তি চলছে: ১লা ডিসেম্বর থেকে ৩১শে ডিসেম্বর পর্যন্ত (প্রি-প্লে থেকে ১০ম শ্রেণি ও হিফজ বিভাগ)",
      content:
        "তাদরীসুল উম্মাহ ক্যাডেট মাদরাসার ক্যাম্পাস-১ (খরমপট্টি) ও ক্যাম্পাস-২ (গাইটাল)-এ আবাসিক, অনাবাসিক ও ডে-কেয়ার সুবিধাসহ ভর্তি কার্যক্রম চলমান রয়েছে। অনলাইনে আবেদন করতে \"অনলাইন ভর্তি\" পেজে প্রবেশ করুন।",
      date: "২০২৬-১২-০১",
      category: "ভর্তি বিজ্ঞপ্তি",
    },
  ],
};
