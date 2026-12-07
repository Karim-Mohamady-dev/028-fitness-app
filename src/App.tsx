import { useEffect, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { en, ar } from './i18n'
import {
  ArrowRight,
  ArrowUp,
  CaretDown,
  ChartLineUp,
  Check,
  CheckCircle,
  Globe,
  List,
  Repeat,
  Timer,
  X,
} from '@phosphor-icons/react'

type Dict = typeof en
type Lang = 'en' | 'ar'
type Legal = 'privacy' | 'terms' | 'cookies' | null

const SLUG = '028-fitness-app'
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function Reveal({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            el.classList.add('is-visible')
            io.disconnect()
          }
        })
      },
      { threshold: 0.08, rootMargin: '0px 0px -5% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <div ref={ref} className={`reveal min-w-0 ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  )
}

function Logo({ tone = 'ink' }: { tone?: 'ink' | 'light' }) {
  return (
    <span className="flex items-center gap-2.5">
      <span aria-hidden="true" className="grid h-8 w-8 place-items-center rounded-[3px] bg-signal">
        <Timer size={17} weight="bold" className="text-white" />
      </span>
      <span className={`font-display text-[19px] font-extrabold uppercase tracking-[-0.02em] ${tone === 'light' ? 'text-bone' : 'text-coal'}`}>
        PulseFit
      </span>
    </span>
  )
}

export default function App() {
  const [lang, setLang] = useState<Lang>('en')
  const [legal, setLegal] = useState<Legal>(null)
  const [cookie, setCookie] = useState<'accepted' | 'declined' | null>(null)
  const [menu, setMenu] = useState(false)
  const [openFaq, setOpenFaq] = useState<number | null>(0)
  const [day, setDay] = useState(0)
  const [yearly, setYearly] = useState(false)
  const [email, setEmail] = useState('')
  const [formState, setFormState] = useState<'idle' | 'error' | 'sent'>('idle')
  const [formError, setFormError] = useState('')

  const t: Dict = lang === 'en' ? en : ar
  const rtl = lang === 'ar'
  const session = t.week.sessions[day]

  useEffect(() => {
    const savedLang = localStorage.getItem(`lang-${SLUG}`)
    if (savedLang === 'ar' || savedLang === 'en') setLang(savedLang)
    const savedCookie = localStorage.getItem(`cookie-${SLUG}`)
    if (savedCookie === 'accepted' || savedCookie === 'declined') setCookie(savedCookie)
  }, [])

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = rtl ? 'rtl' : 'ltr'
    document.title = t.meta.title
    const desc = document.querySelector('meta[name="description"]')
    if (desc) desc.setAttribute('content', t.meta.description)
    localStorage.setItem(`lang-${SLUG}`, lang)
  }, [lang, rtl, t])

  useEffect(() => {
    if (!legal) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLegal(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [legal])

  const chooseCookie = (value: 'accepted' | 'declined') => {
    localStorage.setItem(`cookie-${SLUG}`, value)
    setCookie(value)
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!email.trim()) {
      setFormState('error')
      setFormError(t.cta.errRequired)
      return
    }
    if (!EMAIL_RE.test(email.trim())) {
      setFormState('error')
      setFormError(t.cta.errEmail)
      return
    }
    setFormState('sent')
    setFormError('')
  }

  const navLinks: [string, string][] = [
    ['#programs', t.nav.programs],
    ['#week', t.nav.week],
    ['#coach', t.nav.coach],
    ['#pricing', t.nav.pricing],
    ['#faq', t.nav.faq],
  ]

  const featureIcons = [<Repeat size={18} key="a" />, <Timer size={18} key="b" />, <ChartLineUp size={18} key="c" />]

  return (
    <div className="min-h-screen bg-bone text-coal">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-3 focus:rounded focus:bg-signal focus:px-4 focus:py-2 focus:text-sm focus:text-white"
      >
        {t.nav.skip}
      </a>

      <header className="sticky top-0 z-40 border-b border-line bg-bone/95 backdrop-blur">
        <div className="mx-auto flex h-[66px] max-w-[1200px] items-center gap-6 px-5 sm:px-8">
          <a href="#top" className="focus-ring rounded-sm">
            <Logo />
          </a>
          <nav className="ms-auto hidden items-center gap-6 text-[13px] font-medium text-mute lg:flex">
            {navLinks.map(([href, label]) => (
              <a key={href} href={href} className="transition hover:text-coal">
                {label}
              </a>
            ))}
          </nav>
          <div className="ms-auto flex items-center gap-2 lg:ms-0">
            <button
              type="button"
              onClick={() => setLang(rtl ? 'en' : 'ar')}
              className="focus-ring flex h-9 items-center gap-1.5 rounded-[3px] border border-line px-2.5 text-[12px] font-medium text-mute transition hover:border-signal/50 hover:text-coal"
              aria-label={t.nav.language}
            >
              <Globe size={13} />
              {rtl ? 'EN' : 'عربي'}
            </button>
            <a
              href="#cta"
              className="focus-ring hidden h-9 items-center gap-1.5 rounded-[3px] bg-signal px-4 text-[12.5px] font-bold uppercase tracking-[0.06em] text-white transition hover:bg-signal2 sm:flex"
            >
              {t.nav.cta}
            </a>
            <button
              type="button"
              onClick={() => setMenu((v) => !v)}
              aria-label={menu ? t.nav.close : t.nav.menu}
              className="focus-ring grid h-9 w-9 place-items-center rounded-[3px] border border-line lg:hidden"
            >
              {menu ? <X size={16} /> : <List size={16} />}
            </button>
          </div>
        </div>
        {menu && (
          <div className="border-t border-line px-5 py-4 lg:hidden">
            <div className="flex flex-col gap-3 text-[14px] text-mute">
              {navLinks.map(([href, label]) => (
                <a key={href} href={href} onClick={() => setMenu(false)} className="hover:text-coal">
                  {label}
                </a>
              ))}
              <a
                href="#cta"
                onClick={() => setMenu(false)}
                className="mt-1 inline-flex h-10 items-center justify-center rounded-[3px] bg-signal text-[13px] font-bold uppercase tracking-[0.06em] text-white"
              >
                {t.nav.cta}
              </a>
            </div>
          </div>
        )}
      </header>

      <main id="main">
        {/* Hero */}
        <section id="top" className="relative isolate overflow-hidden bg-coal">
          <img
            src="/photos/hero.jpg"
            alt=""
            aria-hidden="true"
            className="hero-photo absolute inset-0 h-full w-full object-cover opacity-70"
          />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-coal via-coal/70 to-coal/25" />
          <div className="relative mx-auto flex min-h-[540px] max-w-[1200px] flex-col justify-end px-5 pb-12 pt-20 sm:min-h-[620px] sm:px-8 sm:pb-16">
            <span className="mb-6 inline-flex w-fit items-center gap-2 rounded-[3px] border border-bone/25 bg-coal/40 px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-bone/80 backdrop-blur">
              {t.hero.badge}
            </span>
            <p className="eyebrow text-signal">{t.hero.eyebrow}</p>
            <h1 className="display mt-4 max-w-[18ch] text-bone">{t.hero.title}</h1>
            <p className="mt-6 max-w-[50ch] text-[15.5px] leading-[1.65] text-bone/75">{t.hero.sub}</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#cta"
                className="focus-ring inline-flex h-12 items-center gap-2 rounded-[3px] bg-signal px-6 text-[13.5px] font-bold uppercase tracking-[0.05em] text-white transition hover:bg-signal2"
              >
                {t.hero.cta}
                <ArrowRight size={15} className="rtl:rotate-180" />
              </a>
              <a
                href="#week"
                className="focus-ring inline-flex h-12 items-center gap-2 rounded-[3px] border border-bone/35 px-5 text-[13px] font-semibold text-bone transition hover:bg-bone/10"
              >
                {t.hero.secondary}
              </a>
            </div>
            <p className="mt-7 text-[12px] text-bone/55">{t.hero.proof}</p>
          </div>
        </section>

        {/* Stats */}
        <section className="border-b border-line bg-bone2">
          <dl className="mx-auto grid max-w-[1200px] grid-cols-2 gap-y-6 px-5 py-8 sm:grid-cols-4 sm:px-8">
            {t.stats.map((s) => (
              <div key={s.l} className="border-s border-line ps-4 first:border-s-0 first:ps-0 sm:ps-5">
                <dt className="font-display text-[26px] font-extrabold leading-none tracking-[-0.04em] tabular">{s.v}</dt>
                <dd className="mt-1.5 text-[11.5px] leading-snug text-mute">{s.l}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Programs */}
        <section id="programs" className="border-b border-line">
          <div className="mx-auto max-w-[1200px] px-5 py-16 sm:px-8 sm:py-20">
            <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr] lg:items-end">
              <div>
                <p className="eyebrow">{t.programs.eyebrow}</p>
                <h2 className="h-section mt-4">{t.programs.title}</h2>
              </div>
              <p className="max-w-[52ch] text-[15px] leading-[1.7] text-mute lg:pb-2">{t.programs.sub}</p>
            </div>
            <div className="mt-11 grid gap-4 lg:grid-cols-3">
              {t.programs.items.map((p, i) => (
                <Reveal key={p.n} delay={i * 60}>
                  <div className="group flex h-full flex-col rounded-[4px] border border-line bg-bone2 p-6 transition hover:border-signal/50">
                    <div className="flex items-baseline justify-between">
                      <span className="font-display text-[13px] font-bold text-signal">{p.n}</span>
                      <span className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-mute">{p.meta}</span>
                    </div>
                    <h3 className="mt-4 font-display text-[24px] font-extrabold uppercase tracking-[-0.03em]">{p.name}</h3>
                    <p className="mt-1 text-[11.5px] font-semibold uppercase tracking-[0.1em] text-signal/80">{p.level}</p>
                    <p className="mt-3 flex-1 text-[13.5px] leading-[1.7] text-mute">{p.desc}</p>
                    <p className="mt-5 border-t border-line pt-3 text-[11.5px] text-mute">{p.focus}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Week */}
        <section id="week" className="border-b border-line bg-coal text-bone">
          <div className="mx-auto max-w-[1200px] px-5 py-16 sm:px-8 sm:py-20">
            <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr] lg:items-end">
              <div>
                <p className="eyebrow">{t.week.eyebrow}</p>
                <h2 className="h-section mt-4 text-bone">{t.week.title}</h2>
              </div>
              <p className="max-w-[52ch] text-[15px] leading-[1.7] text-bone/65 lg:pb-2">{t.week.sub}</p>
            </div>

            <div className="mt-10 flex flex-wrap gap-2">
              {t.week.days.map((d, i) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDay(i)}
                  aria-pressed={day === i}
                  className={`focus-ring rounded-[3px] px-3.5 py-2 text-[12.5px] font-semibold transition ${
                    day === i ? 'bg-signal text-white' : 'border border-line-dark text-bone/60 hover:border-bone/40 hover:text-bone'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>

            <div className="mt-5 rounded-[4px] border border-line-dark bg-coal2 p-6 sm:p-7">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <h3 className="font-display text-[22px] font-extrabold uppercase tracking-[-0.02em] text-bone">{session.title}</h3>
                <span className="text-[11.5px] font-semibold uppercase tracking-[0.14em] text-signal">{session.time}</span>
              </div>
              <p className="mt-3 max-w-[64ch] text-[13.5px] leading-[1.8] text-bone/70">{session.detail}</p>
              <p className="mt-5 border-t border-line-dark pt-4 text-[12px] leading-relaxed text-bone/50">{t.week.coachNote}</p>
            </div>
          </div>
        </section>

        {/* Coach */}
        <section id="coach" className="border-b border-line">
          <div className="mx-auto grid max-w-[1200px] items-center gap-10 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
            <Reveal>
              <img
                src="/photos/coach.jpg"
                alt={t.coach.name}
                className="aspect-[4/5] w-full rounded-[4px] object-cover grayscale"
                loading="lazy"
              />
            </Reveal>
            <div>
              <p className="eyebrow">{t.coach.eyebrow}</p>
              <h2 className="h-section mt-4 max-w-[22ch]">{t.coach.title}</h2>
              <blockquote className="mt-6 max-w-[42ch] border-s-2 border-signal ps-5 font-display text-[19px] font-semibold leading-[1.45] tracking-[-0.015em] sm:text-[21px]">
                “{t.coach.quote}”
              </blockquote>
              <p className="mt-4 max-w-[52ch] text-[13.5px] leading-[1.7] text-mute">{t.coach.bio}</p>
              <div className="mt-7 flex flex-wrap items-baseline gap-8 border-t border-line pt-5">
                <div>
                  <p className="font-display text-[13px] font-bold uppercase tracking-[0.1em]">{t.coach.name}</p>
                  <p className="mt-1 text-[11.5px] text-mute">{t.coach.role}</p>
                </div>
                {[
                  [t.coach.s1v, t.coach.s1l],
                  [t.coach.s2v, t.coach.s2l],
                  [t.coach.s3v, t.coach.s3l],
                ].map(([v, l], i) => (
                  <div key={i}>
                    <p className="font-display text-[19px] font-extrabold leading-none tabular">{v}</p>
                    <p className="mt-1 text-[11px] text-mute">{l}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="border-b border-line bg-bone2">
          <div className="mx-auto max-w-[1200px] px-5 py-16 sm:px-8 sm:py-20">
            <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr] lg:items-end">
              <div>
                <p className="eyebrow">{t.features.eyebrow}</p>
                <h2 className="h-section mt-4">{t.features.title}</h2>
              </div>
            </div>
            <div className="mt-10 grid gap-px bg-line sm:grid-cols-3">
              {t.features.items.map((f, i) => (
                <div key={f.t} className="bg-bone2 p-6">
                  <span className="grid h-10 w-10 place-items-center rounded-[3px] bg-coal text-signal">{featureIcons[i]}</span>
                  <h3 className="mt-4 font-display text-[17px] font-bold tracking-[-0.02em]">{f.t}</h3>
                  <p className="mt-2 text-[13.5px] leading-[1.7] text-mute">{f.d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="border-b border-line">
          <div className="mx-auto max-w-[1200px] px-5 py-16 sm:px-8 sm:py-20">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="eyebrow">{t.pricing.eyebrow}</p>
                <h2 className="h-section mt-4 max-w-[20ch]">{t.pricing.title}</h2>
                <p className="mt-4 max-w-[46ch] text-[15px] leading-[1.7] text-mute">{t.pricing.sub}</p>
              </div>
              <div className="flex rounded-[3px] border border-line p-1">
                {[false, true].map((val) => (
                  <button
                    key={String(val)}
                    type="button"
                    onClick={() => setYearly(val)}
                    aria-pressed={yearly === val}
                    className={`rounded-[2px] px-3 py-1.5 text-[11.5px] font-semibold transition ${
                      yearly === val ? 'bg-coal text-bone' : 'text-mute hover:text-coal'
                    }`}
                  >
                    {val ? t.pricing.yearly : t.pricing.monthly}
                  </button>
                ))}
              </div>
            </div>
            <div className="mt-10 grid gap-4 lg:grid-cols-3">
              {t.pricing.tiers.map((tier, i) => {
                const featured = Boolean(tier.badge)
                return (
                  <Reveal key={tier.name} delay={i * 60}>
                    <div
                      className={`flex h-full flex-col rounded-[4px] border p-6 ${
                        featured ? 'border-coal bg-coal text-bone' : 'border-line bg-bone2'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <h3 className={`text-[11.5px] font-bold uppercase tracking-[0.14em] ${featured ? 'text-signal' : 'text-mute'}`}>
                          {tier.name}
                        </h3>
                        {featured && (
                          <span className="rounded-[2px] bg-signal px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] text-white">
                            {tier.badge}
                          </span>
                        )}
                      </div>
                      <p className="mt-4 font-display text-[30px] font-extrabold leading-none tracking-[-0.04em] tabular">{tier.price}</p>
                      <p className={`mt-1.5 text-[12px] ${featured ? 'text-bone/60' : 'text-mute'}`}>{tier.per}</p>
                      <p className={`mt-3.5 text-[13px] ${featured ? 'text-bone/80' : 'text-mute'}`}>{tier.desc}</p>
                      <ul
                        className="mt-4 flex-1 space-y-2.5 border-t pt-4"
                        style={{ borderColor: featured ? 'rgba(245,242,234,.18)' : 'var(--color-line)' }}
                      >
                        {tier.features.map((f) => (
                          <li key={f} className="flex items-start gap-2 text-[13px] leading-snug">
                            <Check size={13} weight="bold" className={`mt-0.5 shrink-0 ${featured ? 'text-signal' : 'text-coal'}`} />
                            <span className={featured ? 'text-bone/85' : 'text-coal/85'}>{f}</span>
                          </li>
                        ))}
                      </ul>
                      <a
                        href="#cta"
                        className={`focus-ring mt-5 inline-flex h-11 items-center justify-center rounded-[3px] text-[12px] font-bold uppercase tracking-[0.06em] transition ${
                          featured ? 'bg-signal text-white hover:bg-signal2' : 'border border-coal/20 text-coal hover:bg-coal hover:text-bone'
                        }`}
                      >
                        {t.pricing.cta}
                      </a>
                    </div>
                  </Reveal>
                )
              })}
            </div>
            <p className="mt-6 text-[12px] text-mute">{t.pricing.note}</p>
          </div>
        </section>

        {/* Stories */}
        <section className="border-b border-line bg-bone2">
          <div className="mx-auto max-w-[1200px] px-5 py-16 sm:px-8 sm:py-20">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow">{t.stories.eyebrow}</p>
                <h2 className="h-section mt-4">{t.stories.title}</h2>
              </div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-mute">{t.stories.note}</p>
            </div>
            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              {t.stories.items.map((s, i) => (
                <Reveal key={s.name} delay={i * 70}>
                  <figure className="flex h-full gap-4 rounded-[4px] border border-line bg-bone p-5">
                    <img
                      src={i === 0 ? '/photos/member-1.jpg' : '/photos/member-2.jpg'}
                      alt={s.name}
                      className="h-14 w-14 shrink-0 rounded-[3px] object-cover"
                      loading="lazy"
                    />
                    <div>
                      <blockquote className="text-[14.5px] leading-[1.65] text-coal/90">“{s.text}”</blockquote>
                      <figcaption className="mt-2.5 text-[11.5px] text-mute">
                        <span className="font-semibold text-coal">{s.name}</span> · {s.role}
                      </figcaption>
                    </div>
                  </figure>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="border-b border-line">
          <div className="mx-auto grid max-w-[1200px] gap-10 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[0.7fr_1.3fr] lg:gap-16">
            <div className="lg:sticky lg:top-24 lg:self-start">
              <p className="eyebrow">{t.faq.eyebrow}</p>
              <h2 className="h-section mt-4">{t.faq.title}</h2>
              <p className="mt-4 max-w-[32ch] text-[14px] leading-[1.7] text-mute">{t.faq.sub}</p>
            </div>
            <div className="border-t border-line">
              {t.faq.items.map((item, i) => {
                const open = openFaq === i
                return (
                  <div key={item.q} className="border-b border-line">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(open ? null : i)}
                      aria-expanded={open}
                      className="focus-ring flex w-full items-start justify-between gap-6 py-4 text-start"
                    >
                      <span className="text-[14.5px] font-semibold leading-snug">{item.q}</span>
                      <CaretDown size={14} className={`mt-1 shrink-0 text-signal transition-transform ${open ? 'rotate-180' : ''}`} />
                    </button>
                    <div className={`grid transition-all duration-300 ${open ? 'grid-rows-[1fr] pb-4' : 'grid-rows-[0fr]'}`}>
                      <div className="overflow-hidden">
                        <p className="max-w-[62ch] text-[13px] leading-[1.75] text-mute">{item.a}</p>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section id="cta" className="bg-signal text-white">
          <div className="mx-auto max-w-[1200px] px-5 py-16 sm:px-8 sm:py-20">
            <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/70">{t.brand}</p>
                <h2 className="display mt-4 text-white">{t.cta.title}</h2>
                <p className="mt-5 max-w-[44ch] text-[15px] leading-[1.7] text-white/85">{t.cta.sub}</p>
              </div>
              <div className="rounded-[4px] bg-bone p-6 sm:p-7">
                {formState === 'sent' ? (
                  <div className="flex items-start gap-3">
                    <CheckCircle size={20} weight="fill" className="mt-0.5 shrink-0 text-signal" />
                    <p className="text-[14.5px] leading-relaxed text-coal">{t.cta.success}</p>
                  </div>
                ) : (
                  <form onSubmit={submit} noValidate>
                    <label className="block text-[10.5px] font-bold uppercase tracking-[0.14em] text-coal/70" htmlFor="cta-email">
                      {lang === 'en' ? 'Email address' : 'البريد الإلكتروني'}
                    </label>
                    <input
                      id="cta-email"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value)
                        if (formState === 'error') setFormState('idle')
                      }}
                      placeholder={t.cta.placeholder}
                      className="focus-ring mt-2 h-12 w-full rounded-[3px] border border-line bg-bone2 px-4 text-[14px] placeholder:text-mute/60"
                      aria-invalid={formState === 'error'}
                    />
                    {formState === 'error' && <p className="mt-2 text-[12px] text-signal2">{formError}</p>}
                    <button
                      type="submit"
                      className="focus-ring mt-3 inline-flex h-12 w-full items-center justify-center gap-2 rounded-[3px] bg-coal text-[12.5px] font-bold uppercase tracking-[0.06em] text-bone transition hover:bg-coal2"
                    >
                      {t.cta.submit}
                      <ArrowRight size={14} className="rtl:rotate-180" />
                    </button>
                    <p className="mt-3 text-[11.5px] leading-relaxed text-mute">{t.cta.note}</p>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="bg-coal text-bone">
          <div className="mx-auto max-w-[1200px] px-5 py-14 sm:px-8">
            <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
              <div>
                <Logo tone="light" />
                <p className="mt-4 max-w-[34ch] text-[12.5px] leading-[1.7] text-bone/55">{t.footer.about}</p>
              </div>
              {[
                { head: t.footer.product, links: [t.footer.programs, t.footer.week, t.footer.coach, t.footer.pricing] },
                { head: t.footer.company, links: [t.footer.aboutLink, t.footer.careers, t.footer.contact] },
                { head: t.footer.legal, links: [t.footer.privacy, t.footer.terms, t.footer.cookies] },
              ].map((col) => (
                <div key={col.head}>
                  <h3 className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-signal">{col.head}</h3>
                  <ul className="mt-4 space-y-2.5">
                    {col.links.map((link) => {
                      const legalKey: Legal =
                        link === t.footer.privacy ? 'privacy' : link === t.footer.terms ? 'terms' : link === t.footer.cookies ? 'cookies' : null
                      return (
                        <li key={link}>
                          {legalKey ? (
                            <button
                              type="button"
                              onClick={() => setLegal(legalKey)}
                              className="focus-ring text-[12.5px] text-bone/60 transition hover:text-bone"
                            >
                              {link}
                            </button>
                          ) : (
                            <a href="#programs" className="text-[12.5px] text-bone/60 transition hover:text-bone">
                              {link}
                            </a>
                          )}
                        </li>
                      )
                    })}
                  </ul>
                </div>
              ))}
            </div>
            <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-line-dark pt-6">
              <p className="text-[11.5px] text-bone/45">© 2026 {t.brand}. {t.footer.rights}</p>
              <a href="#top" className="focus-ring flex items-center gap-1.5 text-[11.5px] text-bone/55 transition hover:text-bone">
                {t.footer.top}
                <ArrowUp size={12} />
              </a>
            </div>
          </div>
        </footer>
      </main>

      {cookie === null && (
        <div className="fixed inset-x-3 bottom-3 z-40 sm:inset-x-auto sm:end-6 sm:bottom-6 sm:max-w-sm">
          <div className="rounded-[4px] border border-line bg-bone2 p-4 shadow-[0_20px_50px_-30px_rgba(20,22,26,.6)]">
            <p className="text-[12.5px] leading-relaxed text-coal/80">{t.cookie.text}</p>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => chooseCookie('accepted')}
                className="focus-ring h-9 flex-1 rounded-[3px] bg-coal text-[12px] font-bold uppercase tracking-[0.06em] text-bone"
              >
                {t.cookie.accept}
              </button>
              <button
                type="button"
                onClick={() => chooseCookie('declined')}
                className="focus-ring h-9 flex-1 rounded-[3px] border border-line text-[12px] font-semibold text-mute"
              >
                {t.cookie.decline}
              </button>
            </div>
          </div>
        </div>
      )}

      {legal && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-coal/60 p-0 sm:items-center sm:p-6"
          role="dialog"
          aria-modal="true"
          onClick={() => setLegal(null)}
        >
          <div
            className="max-h-[82vh] w-full max-w-lg overflow-y-auto rounded-t-[6px] bg-bone p-6 sm:rounded-[6px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <h2 className="font-display text-[21px] font-extrabold tracking-[-0.03em]">
                {legal === 'privacy' ? t.legal.privacyTitle : legal === 'terms' ? t.legal.termsTitle : t.legal.cookiesTitle}
              </h2>
              <button
                type="button"
                onClick={() => setLegal(null)}
                aria-label={t.legal.close}
                className="focus-ring grid h-8 w-8 shrink-0 place-items-center rounded-[3px] border border-line text-mute"
              >
                <X size={15} />
              </button>
            </div>
            <p className="mt-4 text-[13.5px] leading-[1.75] text-mute">
              {legal === 'privacy' ? t.legal.privacyBody : legal === 'terms' ? t.legal.termsBody : t.legal.cookiesBody}
            </p>
            <button
              type="button"
              onClick={() => setLegal(null)}
              className="focus-ring mt-6 h-10 w-full rounded-[3px] bg-coal text-[12px] font-bold uppercase tracking-[0.06em] text-bone"
            >
              {t.legal.close}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
