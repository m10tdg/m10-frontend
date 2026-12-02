import type { Lang } from "@/shared/stores/types";

export interface MarketingCopy {
  features: {
    eyebrow: string;
    title: string;
    subtitle: string;
    seePricing: string;
  };
  pricing: {
    eyebrow: string;
    title: string;
    subtitle: string;
    popular: string;
    customPricing: string;
    contactSales: string;
    perMonth: string;
    perYear: string;
    upToSeats: string;
    unlimitedSeats: string;
    testRuns: string;
    unlimitedRuns: string;
    loadError: string;
    retry: string;
    empty: string;
    addonsTitle: string;
    addonsSubtitle: string;
    ctaTitle: string;
    ctaDescription: string;
    seeFeatures: string;
  };
}

export const marketingTranslations = {
  en: {
    features: {
      eyebrow: "Features",
      title: "Everything you need to test with confidence",
      subtitle:
        "From live cross-browser testing to AI-powered visual regression, M10 brings your whole testing workflow into one platform.",
      seePricing: "See plans",
    },
    pricing: {
      eyebrow: "Pricing",
      title: "Plans that grow with your team",
      subtitle:
        "Choose the plan that fits how your team tests today. Contact us and we'll set up your workspace on it.",
      popular: "Most popular",
      customPricing: "Custom pricing",
      contactSales: "Contact sales",
      perMonth: "/ month",
      perYear: "/ year",
      upToSeats: "Up to {n} users",
      unlimitedSeats: "Unlimited users",
      testRuns: "{n} test runs per month",
      unlimitedRuns: "Unlimited test runs",
      loadError: "Plans could not be loaded right now.",
      retry: "Try again",
      empty: "Our plans are being updated. Contact us and we'll find the right one for your team.",
      addonsTitle: "Add-ons",
      addonsSubtitle: "Extend any plan with specialized testing capabilities.",
      ctaTitle: "Not sure which plan is right?",
      ctaDescription:
        "Tell us about your team and what you need to test, and we'll put together a plan and quote for you.",
      seeFeatures: "Explore all features",
    },
  },
  tr: {
    features: {
      eyebrow: "Özellikler",
      title: "Güvenle test etmek için ihtiyacınız olan her şey",
      subtitle:
        "Canlı tarayıcılar arası testlerden yapay zekâ destekli görsel regresyona kadar M10, tüm test sürecinizi tek bir platformda toplar.",
      seePricing: "Planları görün",
    },
    pricing: {
      eyebrow: "Fiyatlandırma",
      title: "Ekibinizle birlikte büyüyen planlar",
      subtitle:
        "Ekibinizin bugünkü test ihtiyaçlarına uygun planı seçin. Bizimle iletişime geçin, çalışma alanınızı bu planla kuralım.",
      popular: "En popüler",
      customPricing: "Size özel fiyat",
      contactSales: "Satış ekibiyle görüşün",
      perMonth: "/ ay",
      perYear: "/ yıl",
      upToSeats: "En fazla {n} kullanıcı",
      unlimitedSeats: "Sınırsız kullanıcı",
      testRuns: "Ayda {n} test çalıştırması",
      unlimitedRuns: "Sınırsız test çalıştırma",
      loadError: "Planlar şu anda yüklenemedi.",
      retry: "Tekrar dene",
      empty: "Planlarımız güncelleniyor. Bizimle iletişime geçin, ekibinize uygun olanı birlikte bulalım.",
      addonsTitle: "Ek paketler",
      addonsSubtitle: "Her planı uzmanlaşmış test yetenekleriyle genişletin.",
      ctaTitle: "Hangi planın uygun olduğundan emin değil misiniz?",
      ctaDescription:
        "Ekibinizi ve neleri test etmeniz gerektiğini anlatın; size uygun bir plan ve teklif hazırlayalım.",
      seeFeatures: "Tüm özellikleri keşfedin",
    },
  },
  de: {
    features: {
      eyebrow: "Funktionen",
      title: "Alles, was Sie für zuverlässiges Testen brauchen",
      subtitle:
        "Von Live-Tests über Browser hinweg bis zur KI-gestützten visuellen Regression: M10 vereint Ihren gesamten Testablauf auf einer Plattform.",
      seePricing: "Pläne ansehen",
    },
    pricing: {
      eyebrow: "Preise",
      title: "Pläne, die mit Ihrem Team wachsen",
      subtitle:
        "Wählen Sie den Plan, der zu Ihrem Team passt. Kontaktieren Sie uns – wir richten Ihren Workspace damit ein.",
      popular: "Am beliebtesten",
      customPricing: "Individueller Preis",
      contactSales: "Vertrieb kontaktieren",
      perMonth: "/ Monat",
      perYear: "/ Jahr",
      upToSeats: "Bis zu {n} Benutzer",
      unlimitedSeats: "Unbegrenzte Benutzer",
      testRuns: "{n} Testläufe pro Monat",
      unlimitedRuns: "Unbegrenzte Testläufe",
      loadError: "Die Pläne konnten gerade nicht geladen werden.",
      retry: "Erneut versuchen",
      empty: "Unsere Pläne werden gerade aktualisiert. Kontaktieren Sie uns – wir finden den passenden für Ihr Team.",
      addonsTitle: "Add-ons",
      addonsSubtitle: "Erweitern Sie jeden Plan um spezialisierte Testfunktionen.",
      ctaTitle: "Nicht sicher, welcher Plan passt?",
      ctaDescription:
        "Erzählen Sie uns von Ihrem Team und Ihren Testanforderungen – wir stellen Ihnen einen passenden Plan und ein Angebot zusammen.",
      seeFeatures: "Alle Funktionen entdecken",
    },
  },
} satisfies Record<Lang, MarketingCopy>;
