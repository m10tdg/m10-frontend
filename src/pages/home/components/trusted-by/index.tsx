import { useLangStore } from '@/shared/stores/langStore'
import { translations } from '@/shared/config/translations/home'
import { cssVars } from '@/shared/lib/motion'
import { Marquee, RollText } from '@/shared/ui/Kinetic'
import { SectionHeader } from '../section-header'
import { Users, TrendingUp, Shield } from 'lucide-react'

// Logos live in /public/logos (sourced from Wikimedia Commons / Wikipedia).
// `ratio` is width / height of the artwork, used to size each mark.
const trustedCompanies = [
  { name: "Aselsan", src: "/logos/aselsan.svg", ratio: 450 / 124 },
  { name: "Havelsan", src: "/logos/havelsan.svg", ratio: 300 / 225 },
  { name: "Roketsan", src: "/logos/roketsan.svg", ratio: 880 / 200 },
  { name: "Baykar", src: "/logos/baykar.png", ratio: 516 / 600 },
  { name: "TÜBİTAK", src: "/logos/tubitak.svg", ratio: 82.85 / 92.47 },
  { name: "Turkcell", src: "/logos/turkcell.svg", ratio: 702.1 / 168.7 },
  { name: "Trendyol", src: "/logos/trendyol.svg", ratio: 111 / 45 },
  { name: "Getir", src: "/logos/getir.svg", ratio: 800 / 350 },
];

type Company = (typeof trustedCompanies)[number];

// Optical sizing: equal visual area, so wide wordmarks render shorter and stacked marks taller.
const LOGO_AREA = 3400; // px²
const MAX_HEIGHT = 54;

/**
 * Logo rendered as a single-tone silhouette (CSS mask) so it follows the active
 * theme: muted at rest, full ink on hover.
 */
function CompanyLogo({ company }: { company: Company }) {
  const height = Math.min(MAX_HEIGHT, Math.sqrt(LOGO_AREA / company.ratio));
  const width = height * company.ratio;
  return (
    <span className="group flex h-20 items-center px-9 sm:px-14">
      <span
        role="img"
        aria-label={company.name}
        title={company.name}
        className="block bg-ink-4 transition-colors duration-300 group-hover:bg-ink-1"
        style={{
          width: `${width.toFixed(1)}px`,
          height: `${height.toFixed(1)}px`,
          WebkitMask: `url("${company.src}") center / contain no-repeat`,
          mask: `url("${company.src}") center / contain no-repeat`,
        }}
      />
    </span>
  )
}

export function TrustedByWidget() {
  const { lang } = useLangStore()
  const tx = translations[lang]

  const metrics = [
    { icon: Users, label: lang === "tr" ? "Mutlu Müşteri" : lang === "de" ? "Zufriedene Kunden" : "Happy Customers", value: "500+" },
    { icon: TrendingUp, label: lang === "tr" ? "Verimlilik Artışı" : lang === "de" ? "Effizienzsteigerung" : "Efficiency Increase", value: "40%" },
    { icon: Shield, label: lang === "tr" ? "Uptime Garantisi" : lang === "de" ? "Uptime-Garantie" : "Uptime Guarantee", value: "99.9%" },
  ]

  return (
    <section className="border-t border-line py-24 lg:py-32">
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <SectionHeader index="04" badge={tx.trusted.badge} title={tx.trusted.title} subtitle={tx.trusted.subtitle} />
        </div>
      </div>

      {/* Logo strips */}
      <div className="space-y-2" data-reveal>
        <Marquee seconds={55}>
          {trustedCompanies.map((company) => (
            <CompanyLogo key={company.name} company={company} />
          ))}
        </Marquee>
        <Marquee seconds={65} reverse>
          {[...trustedCompanies].reverse().map((company) => (
            <CompanyLogo key={company.name} company={company} />
          ))}
        </Marquee>
      </div>

      {/* Metrics Row */}
      <div className="mt-16 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3">
          {metrics.map(({ icon: Icon, label, value }, idx) => (
            <div
              key={idx}
              data-reveal
              style={cssVars({ '--d': idx })}
              className="spot relative flex items-center justify-between gap-4 bg-surface-1 px-6 py-6"
            >
              <div>
                <div className="num text-[2rem] font-medium leading-none text-ink-1">
                  <RollText text={value} />
                </div>
                <div className="mt-2 text-[14px] text-ink-3">{label}</div>
              </div>
              <Icon className="h-5 w-5 text-ink-4" strokeWidth={1.75} />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
