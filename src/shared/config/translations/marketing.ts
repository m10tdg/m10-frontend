import type { Lang } from "@/shared/stores/types";

export interface PricingPlan {
  name: string;
  description: string;
  features: string[];
  popular?: boolean;
}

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
    plans: PricingPlan[];
    addonsTitle: string;
    addonsSubtitle: string;
    addons: PricingPlan[];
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
        "Choose the plan that fits how your team tests today. Every plan is tailored to your team size, so contact us for a quote.",
      popular: "Most popular",
      customPricing: "Custom pricing",
      contactSales: "Contact sales",
      plans: [
        {
          name: "Developer",
          description: "Essential tools for individual developers.",
          features: [
            "1,000 test runs per month",
            "API access",
            "Basic integrations",
            "Community support",
          ],
        },
        {
          name: "QA Team",
          description: "For growing QA teams working together.",
          features: [
            "5,000 test runs per month",
            "Team collaboration tools",
            "Integrations library",
            "Basic analytics",
            "Email support",
          ],
        },
        {
          name: "Enterprise Pro",
          description: "Complete platform access for large organizations.",
          features: [
            "Unlimited test execution",
            "Advanced analytics and reporting",
            "Custom integrations",
            "SSO and SAML authentication",
            "Priority 24/7 support",
            "Dedicated account manager",
            "SLA guarantee",
          ],
          popular: true,
        },
      ],
      addonsTitle: "Add-ons",
      addonsSubtitle: "Extend any plan with specialized testing capabilities.",
      addons: [
        {
          name: "Performance Testing",
          description: "Advanced performance and load testing.",
          features: [
            "Load testing up to 10K users",
            "Stress testing",
            "Performance metrics and reports",
            "Real-time monitoring",
          ],
        },
        {
          name: "Visual Testing",
          description: "Automated visual regression testing.",
          features: [
            "Visual regression testing",
            "Screenshot comparison",
            "Cross-browser testing",
            "UI component testing",
          ],
        },
        {
          name: "Mobile Testing",
          description: "Comprehensive mobile app testing.",
          features: [
            "iOS and Android testing",
            "Real device cloud",
            "App performance testing",
            "Mobile-specific analytics",
          ],
        },
      ],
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
        "Ekibinizin bugünkü test ihtiyaçlarına uygun planı seçin. Her plan ekip büyüklüğünüze göre şekillenir; teklif için bizimle iletişime geçin.",
      popular: "En popüler",
      customPricing: "Size özel fiyat",
      contactSales: "Satış ekibiyle görüşün",
      plans: [
        {
          name: "Geliştirici",
          description: "Bireysel geliştiriciler için temel araçlar.",
          features: [
            "Ayda 1.000 test çalıştırması",
            "API erişimi",
            "Temel entegrasyonlar",
            "Topluluk desteği",
          ],
        },
        {
          name: "QA Ekibi",
          description: "Birlikte çalışan, büyüyen QA ekipleri için.",
          features: [
            "Ayda 5.000 test çalıştırması",
            "Ekip çalışma araçları",
            "Entegrasyon kütüphanesi",
            "Temel analizler",
            "E-posta desteği",
          ],
        },
        {
          name: "Enterprise Pro",
          description: "Büyük kurumlar için platformun tamamına erişim.",
          features: [
            "Sınırsız test çalıştırma",
            "Gelişmiş analiz ve raporlama",
            "Özel entegrasyonlar",
            "SSO ve SAML kimlik doğrulama",
            "Öncelikli 7/24 destek",
            "Özel müşteri temsilcisi",
            "SLA garantisi",
          ],
          popular: true,
        },
      ],
      addonsTitle: "Ek paketler",
      addonsSubtitle: "Her planı uzmanlaşmış test yetenekleriyle genişletin.",
      addons: [
        {
          name: "Performans Testi",
          description: "Gelişmiş performans ve yük testleri.",
          features: [
            "10 bin kullanıcıya kadar yük testi",
            "Stres testi",
            "Performans metrikleri ve raporları",
            "Gerçek zamanlı izleme",
          ],
        },
        {
          name: "Görsel Test",
          description: "Otomatik görsel regresyon testleri.",
          features: [
            "Görsel regresyon testi",
            "Ekran görüntüsü karşılaştırma",
            "Tarayıcılar arası test",
            "Arayüz bileşeni testi",
          ],
        },
        {
          name: "Mobil Test",
          description: "Kapsamlı mobil uygulama testleri.",
          features: [
            "iOS ve Android testleri",
            "Gerçek cihaz bulutu",
            "Uygulama performans testi",
            "Mobile özgü analizler",
          ],
        },
      ],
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
        "Wählen Sie den Plan, der zu Ihrem Team passt. Jeder Plan wird an Ihre Teamgröße angepasst – kontaktieren Sie uns für ein Angebot.",
      popular: "Am beliebtesten",
      customPricing: "Individueller Preis",
      contactSales: "Vertrieb kontaktieren",
      plans: [
        {
          name: "Developer",
          description: "Grundlegende Tools für einzelne Entwickler.",
          features: [
            "1.000 Testläufe pro Monat",
            "API-Zugriff",
            "Basis-Integrationen",
            "Community-Support",
          ],
        },
        {
          name: "QA Team",
          description: "Für wachsende QA-Teams, die zusammenarbeiten.",
          features: [
            "5.000 Testläufe pro Monat",
            "Tools für die Teamarbeit",
            "Integrationsbibliothek",
            "Basis-Analysen",
            "E-Mail-Support",
          ],
        },
        {
          name: "Enterprise Pro",
          description: "Vollständiger Plattformzugang für große Organisationen.",
          features: [
            "Unbegrenzte Testausführung",
            "Erweiterte Analysen und Berichte",
            "Individuelle Integrationen",
            "SSO- und SAML-Authentifizierung",
            "Priorisierter 24/7-Support",
            "Persönlicher Account Manager",
            "SLA-Garantie",
          ],
          popular: true,
        },
      ],
      addonsTitle: "Add-ons",
      addonsSubtitle: "Erweitern Sie jeden Plan um spezialisierte Testfunktionen.",
      addons: [
        {
          name: "Performance-Tests",
          description: "Erweiterte Performance- und Lasttests.",
          features: [
            "Lasttests mit bis zu 10.000 Benutzern",
            "Stresstests",
            "Performance-Metriken und Berichte",
            "Echtzeit-Monitoring",
          ],
        },
        {
          name: "Visuelle Tests",
          description: "Automatisierte visuelle Regressionstests.",
          features: [
            "Visuelle Regressionstests",
            "Screenshot-Vergleich",
            "Browserübergreifende Tests",
            "Tests von UI-Komponenten",
          ],
        },
        {
          name: "Mobile Tests",
          description: "Umfassende Tests für mobile Apps.",
          features: [
            "Tests für iOS und Android",
            "Cloud mit echten Geräten",
            "App-Performance-Tests",
            "Mobile-spezifische Analysen",
          ],
        },
      ],
      ctaTitle: "Nicht sicher, welcher Plan passt?",
      ctaDescription:
        "Erzählen Sie uns von Ihrem Team und Ihren Testanforderungen – wir stellen Ihnen einen passenden Plan und ein Angebot zusammen.",
      seeFeatures: "Alle Funktionen entdecken",
    },
  },
} satisfies Record<Lang, MarketingCopy>;
