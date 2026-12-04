import { useLangStore } from '@/shared/stores/langStore'
import { translations } from '@/shared/config/translations/home'
import { ArrowRight, Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import clsx from 'clsx'
import { LanguageSwitcher } from '@/shared/ui/LanguageSwitcher'
import { ThemeToggle } from '@/shared/ui/ThemeToggle'
import { BrandMark } from '@/shared/ui/BrandMark'
import { blogTranslations } from '@/shared/config/translations/blog'

const SECTIONS = [
  { key: 'features' as const, section: 'features' },
  { key: 'innovation' as const, section: 'innovation' },
  { key: 'tests' as const, section: 'tests' },
  { key: 'pricing' as const, section: 'pricing' },
]

const navLink =
  'relative px-3 py-2 text-[14.5px] text-ink-3 transition-colors hover:text-ink-1 cursor-pointer ' +
  'after:absolute after:inset-x-3 after:bottom-1 after:h-px after:origin-left after:scale-x-0 after:bg-ink-1 ' +
  'after:transition-transform after:duration-300 hover:after:scale-x-100'

export function NavbarWidget() {
  const { lang } = useLangStore()
  const navigate = useNavigate()
  const location = useLocation()
  const tx = translations[lang]
  const blogTx = blogTranslations[lang]
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    if (location.pathname !== '/' || !location.hash) return

    const frame = window.requestAnimationFrame(() => {
      document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'smooth' })
    })

    return () => window.cancelAnimationFrame(frame)
  }, [location.hash, location.pathname])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const contactLabel = lang === 'tr' ? 'İletişim' : lang === 'de' ? 'Kontakt' : 'Contact'
  const signInLabel = lang === 'tr' ? 'Giriş Yap' : lang === 'de' ? 'Anmelden' : 'Sign In'

  return (
    <header
      className={clsx(
        'sticky top-0 z-50 border-b transition-[background-color,border-color] duration-300',
        scrolled || mobileOpen ? 'glass border-line' : 'border-transparent bg-transparent',
      )}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link to="/" aria-label="M10 Platform home" className="rounded-lg">
            <BrandMark />
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden items-center lg:flex">
            {SECTIONS.map(({ key, section }) => (
              <Link
                key={key}
                to={section === 'pricing' ? '/pricing' : `/#${section}`}
                className={navLink}
              >
                {tx.nav[key]}
              </Link>
            ))}
            <button onClick={() => navigate('/blog')} className={navLink}>
              {blogTx.nav}
            </button>
            <button onClick={() => navigate('/contact')} className={navLink}>
              {contactLabel}
            </button>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <LanguageSwitcher />
            <button
              onClick={() => navigate('/login')}
              className="btn btn-sm hidden text-ink-2 hover:text-ink-1 md:inline-flex"
            >
              {signInLabel}
            </button>
            <button
              onClick={() => navigate('/register')}
              className="btn btn-sm btn-primary hidden md:inline-flex"
            >
              {tx.nav.getStarted}
              <ArrowRight className="btn-arrow h-3.5 w-3.5" />
            </button>
            <button
              className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-line-strong bg-surface-1 text-ink-2 lg:hidden"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <div
        className={clsx(
          'grid overflow-hidden transition-[grid-template-rows] duration-500 ease-out-expo lg:hidden',
          mobileOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
        )}
      >
        <div className="min-h-0">
          <div className="space-y-1 border-t border-line px-4 py-4">
            {SECTIONS.map(({ key, section }, i) => (
              <Link
                key={key}
                to={section === 'pricing' ? '/pricing' : `/#${section}`}
                onClick={() => setMobileOpen(false)}
                className="flex items-baseline gap-3 rounded-lg px-3 py-2.5 text-ink-1 hover:bg-surface-2"
              >
                <span className="num text-xs text-ink-4">0{i + 1}</span>
                <span className="font-display text-lg">{tx.nav[key]}</span>
              </Link>
            ))}
            <button
              onClick={() => {
                setMobileOpen(false)
                navigate('/blog')
              }}
              className="flex w-full items-baseline gap-3 rounded-lg px-3 py-2.5 text-left text-ink-1 hover:bg-surface-2"
            >
              <span className="num text-xs text-ink-4">05</span>
              <span className="font-display text-lg">{blogTx.nav}</span>
            </button>
            <button
              onClick={() => {
                setMobileOpen(false)
                navigate('/contact')
              }}
              className="flex w-full items-baseline gap-3 rounded-lg px-3 py-2.5 text-left text-ink-1 hover:bg-surface-2"
            >
              <span className="num text-xs text-ink-4">06</span>
              <span className="font-display text-lg">{contactLabel}</span>
            </button>
            <div className="grid grid-cols-2 gap-2 pt-3 md:hidden">
              <Link to="/login" onClick={() => setMobileOpen(false)} className="btn btn-ghost">
                {signInLabel}
              </Link>
              <Link to="/#cta" onClick={() => setMobileOpen(false)} className="btn btn-primary">
                {tx.nav.getStarted}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
