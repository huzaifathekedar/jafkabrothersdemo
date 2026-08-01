import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

export const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "ar", label: "العربية" },
  { code: "ur", label: "اردو" },
] as const;

export type LanguageCode = (typeof LANGUAGES)[number]["code"];

type Dict = Record<string, string>;

const strings: Record<LanguageCode, Dict> = {
  en: {
    "nav.home": "Home",
    "nav.about": "About",
    "nav.products": "Products",
    "nav.manufacturing": "Manufacturing",
    "nav.certifications": "Certifications",
    "nav.industries": "Industries",
    "nav.gallery": "Gallery",
    "nav.blog": "News",
    "nav.faq": "FAQ",
    "nav.contact": "Contact",
    "cta.quote": "Request a Quote",
    "cta.catalog": "Download Catalogue",
    "cta.products": "View Products",
  },
  ar: {
    "nav.home": "الرئيسية",
    "nav.about": "من نحن",
    "nav.products": "المنتجات",
    "nav.manufacturing": "التصنيع",
    "nav.certifications": "الشهادات",
    "nav.industries": "القطاعات",
    "nav.gallery": "المعرض",
    "nav.blog": "الأخبار",
    "nav.faq": "الأسئلة الشائعة",
    "nav.contact": "اتصل بنا",
    "cta.quote": "اطلب عرض سعر",
    "cta.catalog": "تحميل الكتالوج",
    "cta.products": "عرض المنتجات",
  },
  ur: {
    "nav.home": "ہوم",
    "nav.about": "تعارف",
    "nav.products": "مصنوعات",
    "nav.manufacturing": "پیداوار",
    "nav.certifications": "سرٹیفکیٹس",
    "nav.industries": "صنعتیں",
    "nav.gallery": "گیلری",
    "nav.blog": "خبریں",
    "nav.faq": "سوالات",
    "nav.contact": "رابطہ",
    "cta.quote": "قیمت طلب کریں",
    "cta.catalog": "کیٹلاگ ڈاؤن لوڈ",
    "cta.products": "مصنوعات دیکھیں",
  },
};

type Ctx = { lang: LanguageCode; setLang: (l: LanguageCode) => void; t: (key: string) => string };

const LanguageContext = createContext<Ctx>({ lang: "en", setLang: () => {}, t: (k) => k });

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<LanguageCode>("en");

  useEffect(() => {
    const stored = window.localStorage.getItem("jafka-lang") as LanguageCode | null;
    if (stored && strings[stored]) setLangState(stored);
  }, []);

  const setLang = useCallback((next: LanguageCode) => {
    setLangState(next);
    window.localStorage.setItem("jafka-lang", next);
  }, []);

  const t = useCallback((key: string) => strings[lang][key] ?? strings.en[key] ?? key, [lang]);

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>{children}</LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
