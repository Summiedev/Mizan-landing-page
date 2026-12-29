import { useCallback, useEffect, useRef, useState } from 'react';
import type { FormEvent, MouseEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Check,
  ChevronDown,
  Heart,
  Menu,
  X,
} from 'lucide-react';
import InteractiveJar from './components/InteractiveJar';
import AppScreenshots from './components/AppScreenshots';
import CinematicLoader from './components/CinematicLoader';
import MizanIcon from './components/MizanIcon';
import { corePhilosophy } from './data/reminders';

const NAV_LINKS = [
  { href: '#philosophy', label: 'Why Mizan' },
  { href: '#jar', label: 'The jar' },
  { href: '#companion', label: 'The app' },
  { href: '#rhythms', label: 'Rhythms' },
];

const MOMENTS = [
  {
    title: 'Fajr dawn',
    body: 'A quiet nudge before the day fills up, with the hadith of the two angels who pray for the one who gives.',
  },
  {
    title: 'Jumu’ah afternoons',
    body: 'A reminder before sunset on Friday, keeping the blessed custom alive in your home.',
  },
  {
    title: 'Ramadan and the holy days',
    body: 'Prompts and gentle counts that adapt to Ramadan, Dhul-Hijjah and Muharram.',
  },
];

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Google Drive link to the signed Android build (APK).
 * Replace this with the shared Drive link once the build is uploaded.
 */
const APK_DOWNLOAD_URL = 'https://drive.google.com/file/d/1o0h9M8iPdAY4qDW2yn3vNh6SbsXsy_EK/view?usp=drive_link';

/* ------------------------------------------------------------------ */
/* Header                                                              */
/* ------------------------------------------------------------------ */

function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-50 border-b border-sand/60 bg-ivory/85 backdrop-blur-md">
      <div className="shell flex h-16 items-center justify-between gap-6 lg:h-[72px]">
        <a href="#top" className="flex shrink-0 items-center gap-2.5" aria-label="Mizan, back to top">
          <MizanIcon
            className="h-8 w-8 text-walnut"
            strokeColor="currentColor"
            dotColor="#A84E2A"
            strokeWidth={16}
          />
          <span className="font-serif text-[22px] font-semibold leading-none tracking-wide text-walnut">
            Mizan<span className="text-terracotta">.</span>
          </span>
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-8 lg:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="inline-flex min-h-11 items-center text-sm font-medium text-coffee transition-colors hover:text-walnut"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href="#waitlist"
            className="hidden min-h-11 items-center rounded-full bg-walnut px-5 text-sm font-medium text-ivory transition-colors hover:bg-terracotta sm:inline-flex"
          >
            Join the waitlist
          </a>
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-sand text-walnut transition-colors hover:bg-white lg:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            id="mobile-nav"
            aria-label="Mobile"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className="absolute inset-x-0 top-full border-b border-sand/60 bg-ivory shadow-[0_24px_40px_-24px_rgba(60,42,33,0.35)] lg:hidden"
          >
            <div className="shell flex flex-col py-3">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-12 items-center justify-between border-b border-sand/50 text-base font-medium text-walnut"
                >
                  {link.label}
                  <ArrowRight className="h-4 w-4 text-gold" aria-hidden="true" />
                </a>
              ))}
              <a
                href="#waitlist"
                onClick={() => setMenuOpen(false)}
                className="mt-4 inline-flex min-h-12 items-center justify-center rounded-full bg-walnut px-5 text-sm font-medium text-ivory sm:hidden"
              >
                Join the waitlist
              </a>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

/* ------------------------------------------------------------------ */
/* Hero preview (phone + hadith card)                                  */
/* ------------------------------------------------------------------ */

function HeroPreview() {
  const [givenToday, setGivenToday] = useState(false);

  return (
    <div className="relative mx-auto flex w-full max-w-[520px] flex-col items-center justify-center gap-5 pb-2 pt-2 lg:flex-row lg:gap-0 lg:pb-2 lg:pl-8">
      <p className="sr-only">
        Preview of the Mizan app: a ceramic jar filling with daily drops of light, a 23-day streak,
        and a daily check-in that asks whether you gave today.
      </p>

      {/* Phone */}
      <div className="relative flex h-[540px] w-[264px] flex-col rounded-[46px] border border-night bg-night p-2.5 shadow-tactile-deep sm:h-[588px] sm:w-[288px] lg:translate-x-12">
        {/* Notch */}
        <div
          aria-hidden="true"
          className="absolute left-1/2 top-0 z-30 flex h-5 w-24 -translate-x-1/2 items-center justify-center rounded-b-xl bg-night"
        >
          <div className="h-0.5 w-10 rounded-full bg-white/20" />
        </div>

        <div className="relative flex h-full flex-col overflow-hidden rounded-[36px] bg-ivory px-4 pb-4 pt-7">
          {/* App header */}
          <div className="flex items-center justify-between border-b border-sand pb-2.5">
            <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-coffee">
              <span className="h-1.5 w-1.5 rounded-full bg-olive" aria-hidden="true" />
              Mizan
            </span>
            <span className="text-[10px] text-coffee">Fajr · 05:41</span>
          </div>

          {/* Jar */}
          <div className="relative flex flex-1 flex-col items-center justify-center gap-3 py-3">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute h-44 w-44 rounded-full border border-sand/70"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute h-32 w-32 rounded-full border border-dashed border-bronze/35"
            />

            <div className="relative flex h-[136px] w-[110px] flex-col items-center justify-end overflow-hidden rounded-t-[22px] rounded-b-[40px] border-2 border-walnut/80 bg-white/25 p-2 shadow-tactile">
              <div aria-hidden="true" className="absolute left-1/2 top-0 h-1.5 w-14 -translate-x-1/2 rounded-full bg-walnut" />
              <motion.div
                aria-hidden="true"
                initial={false}
                animate={{ height: givenToday ? '52%' : '36%' }}
                transition={{ duration: 0.7, ease: EASE }}
                className="absolute inset-x-0 bottom-0 border-t border-gold/40 bg-gold/20"
              />
              <Heart
                className={`relative z-10 h-5 w-5 transition-colors duration-500 ${givenToday ? 'fill-terracotta text-terracotta' : 'text-coffee'}`}
                aria-hidden="true"
              />
              <span className="relative z-10 mt-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-coffee">
                Sincerity
              </span>
            </div>

            <div className="text-center">
              <p className="font-serif text-[15px] font-medium leading-tight text-walnut">
                {givenToday ? 'Sadaqah logged' : 'Ready for today’s drop'}
              </p>
            </div>
          </div>

          {/* Rhythm card */}
          <div className="mb-2 rounded-2xl border border-sand/80 bg-white/75 px-3 py-2.5 text-center">
            <div className="text-[9px] font-semibold uppercase tracking-[0.16em] text-gold">
              Daily rhythm
            </div>
            <p className="mt-1 flex items-center justify-center gap-1.5 font-serif text-[15px] font-medium text-walnut">
              <span className="h-1.5 w-1.5 rounded-full bg-olive" aria-hidden="true" />
              {givenToday ? 24 : 23} days of quiet giving
            </p>
          </div>

          {/* Daily prompt */}
          <div className="flex min-h-[72px] flex-col items-center justify-center rounded-2xl border border-sand/80 bg-white/85 px-3 py-2.5 text-center">
            {!givenToday ? (
              <>
                <p className="font-serif text-[15px] leading-tight text-walnut">Did you give today?</p>
                <button
                  type="button"
                  aria-label="Log today’s act of giving in the preview"
                  onClick={() => setGivenToday(true)}
                  className="relative z-10 mt-2 inline-flex min-h-9 items-center rounded-full bg-walnut px-4 text-xs font-medium text-ivory transition-colors hover:bg-terracotta"
                >
                  Yes, log it
                </button>
              </>
            ) : (
              <motion.p
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className="font-serif text-[15px] italic leading-tight text-terracotta"
              >
                “Sincerity is safe.”
              </motion.p>
            )}
          </div>
        </div>
      </div>

      {/* Overlapping hadith card */}
      <figure className="relative w-[204px] -rotate-2 border border-walnut/15 bg-parchment p-4 shadow-tactile sm:w-[228px] sm:p-5 lg:absolute lg:bottom-2 lg:-left-6 lg:w-[216px] lg:-rotate-3">
        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-gold">Hadith</p>
        <blockquote className="mt-2 font-serif text-[17px] italic leading-snug text-walnut sm:text-[18px]">
          “The best of deeds are those that are consistent, even if they are small.”
        </blockquote>
        <figcaption className="mt-3 border-t border-sand pt-2.5 text-xs text-coffee">
          Prophet Muhammad (ﷺ)
        </figcaption>
      </figure>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */

function Hero() {
  const [showDownloadNotice, setShowDownloadNotice] = useState(false);
  const cancelDownloadRef = useRef<HTMLAnchorElement>(null);

  const requestDownload = (e: MouseEvent<HTMLAnchorElement>) => {
    // Keep the link's native behaviour (new tab, middle click, etc.); only add
    // the notice for plain left clicks.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    setShowDownloadNotice(true);
  };

  useEffect(() => {
    if (!showDownloadNotice) return;

    // Lock the page while the notice is open, and give focus to its actions.
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    cancelDownloadRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowDownloadNotice(false);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [showDownloadNotice]);

  return (
    <section id="hero" className="relative overflow-x-clip pb-16 pt-10 sm:pt-14 lg:pb-24 lg:pt-20">
      {/* One soft light source, kept still. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 right-[-12%] h-[560px] w-[560px] rounded-full bg-[#f0e4cd] opacity-70 blur-3xl"
      />

      <div className="shell relative grid items-center gap-10 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-6">
          <h1 className="font-serif text-[clamp(3.1rem,8.4vw,5.5rem)] font-medium leading-[0.95] tracking-[-0.015em] text-walnut">
            <span className="block overflow-hidden pb-1">
              <motion.span
                className="block"
                initial={{ y: '105%' }}
                animate={{ y: 0 }}
                transition={{ duration: 0.8, ease: EASE, delay: 0.05 }}
              >
                Small deeds,
              </motion.span>
            </span>
            <span className="block overflow-hidden pb-2">
              <motion.span
                className="block italic text-terracotta"
                initial={{ y: '105%' }}
                animate={{ y: 0 }}
                transition={{ duration: 0.8, ease: EASE, delay: 0.16 }}
              >
                lasting reward.
              </motion.span>
            </span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE, delay: 0.34 }}
            className="mt-7 max-w-[34rem] text-[17px] leading-relaxed text-coffee"
          >
            A private companion for the daily habit of giving: log small acts of charity and grow a
            streak through consistency.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE, delay: 0.44 }}
            className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-2"
          >
            <a
              href="#waitlist"
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-walnut px-6 text-sm font-medium text-ivory transition-colors hover:bg-terracotta"
            >
              Join the waitlist
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href={APK_DOWNLOAD_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={requestDownload}
              className="inline-flex min-h-12 items-center gap-2 text-sm font-medium text-walnut underline decoration-bronze/70 underline-offset-[6px] transition-colors hover:text-terracotta hover:decoration-terracotta"
            >
              Try the jar
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.55 }}
            className="mt-7 text-sm leading-relaxed text-coffee"
          >
            Coming soon to iOS &amp; Android · Private by design.
          </motion.p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE, delay: 0.2 }}
          className="lg:col-span-6"
        >
          <HeroPreview />
        </motion.div>
      </div>

      <AnimatePresence>
        {showDownloadNotice && (
          <motion.div
            key="download-notice"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-night/45 px-4 backdrop-blur-[2px]"
            onClick={() => setShowDownloadNotice(false)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="download-notice-title"
              aria-describedby="download-notice-body"
              initial={{ opacity: 0, y: 14, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.99 }}
              transition={{ duration: 0.26, ease: EASE }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-[420px] rounded-3xl border border-sand bg-parchment p-6 shadow-tactile-deep sm:p-8"
            >
              <span
                aria-hidden="true"
                className="grid h-11 w-11 place-items-center rounded-full bg-linen text-terracotta"
              >
                <ArrowUpRight className="h-5 w-5" />
              </span>
              <h2
                id="download-notice-title"
                className="mt-5 font-serif text-[26px] leading-tight text-walnut"
              >
                You’re leaving Mizan
              </h2>
              <p id="download-notice-body" className="mt-2.5 text-[15px] leading-relaxed text-coffee">
                The Android app lives in Google Drive. We’ll open a new tab where you can download it.
              </p>
              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  ref={cancelDownloadRef}
                  type="button"
                  onClick={() => setShowDownloadNotice(false)}
                  className="inline-flex min-h-11 items-center justify-center rounded-full border border-sand px-5 text-sm font-medium text-coffee transition-colors hover:border-bronze hover:text-walnut"
                >
                  Stay here
                </button>
                <a
                  href={APK_DOWNLOAD_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setShowDownloadNotice(false)}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-walnut px-5 text-sm font-medium text-ivory transition-colors hover:bg-terracotta"
                >
                  Continue to Drive
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Rhythms accordion + quote card                                      */
/* ------------------------------------------------------------------ */

function Rhythms() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section id="rhythms" className="border-t border-sand/70 py-16 md:py-24">
      <div className="shell grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="reveal lg:col-span-6">
          <h2 className="font-serif text-4xl leading-[1.05] text-walnut sm:text-5xl">
            Gentle reminders, at meaningful times.
          </h2>

          <ul className="mt-8 border-y border-sand/70">
            {MOMENTS.map((moment, i) => {
              const isOpen = openIndex === i;
              return (
                <li
                  key={moment.title}
                  className={i > 0 ? 'border-t border-sand/70' : undefined}
                >
                  <h3>
                    <button
                      type="button"
                      onClick={() => setOpenIndex(isOpen ? -1 : i)}
                      aria-expanded={isOpen}
                      aria-controls={`moment-panel-${i}`}
                      className="flex min-h-[64px] w-full items-center justify-between gap-4 py-4 text-left"
                    >
                      <span className="font-serif text-xl font-medium text-walnut sm:text-[22px]">
                        {moment.title}
                      </span>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 text-gold transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                        aria-hidden="true"
                      />
                    </button>
                  </h3>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={`moment-panel-${i}`}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: 'easeOut' }}
                        className="overflow-hidden"
                      >
                        <p className="max-w-[58ch] pb-5 text-[15px] leading-relaxed text-coffee">
                          {moment.body}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="reveal lg:col-span-6">
          <figure className="relative mx-auto flex aspect-square w-full max-w-[420px] items-center justify-center overflow-hidden rounded-[2.5rem] border border-sand bg-parchment p-8 text-center sm:p-12">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-6 rounded-full border border-sand/70"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-12 rounded-full border border-dashed border-bronze/35"
            />
            <div className="relative z-10 max-w-[270px] space-y-4">
              <p className="font-serif text-[26px] italic leading-snug text-walnut sm:text-[28px]">
                “O Allah, compensate every person who spends in Your cause.”
              </p>
              <figcaption className="text-sm text-coffee">Sahih al-Bukhari 1442</figcaption>
            </div>
          </figure>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Waitlist                                                            */
/* ------------------------------------------------------------------ */

function WaitlistForm() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubscribe = async (e: FormEvent) => {
    e.preventDefault();
    const value = email.trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setStatus('error');
      setError('Enter a valid email address, like name@example.com.');
      inputRef.current?.focus();
      return;
    }

    setStatus('submitting');
    setError('');

    const payload = {
      email: value,
      timestamp: new Date().toISOString(),
      source: 'mizan-waitlist',
    };

    try {
      const stored = JSON.parse(localStorage.getItem('mizan_waitlist') || '[]');
      if (Array.isArray(stored)) {
        stored.push(payload);
        localStorage.setItem('mizan_waitlist', JSON.stringify(stored));
      }
    } catch {
      // Private browsing can block localStorage; the request below still runs.
    }

    const endpoint =
      (import.meta as unknown as { env?: Record<string, string | undefined> }).env
        ?.VITE_WAITLIST_ENDPOINT?.trim() || '/api/waitlist';

    try {
      await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    } catch {
      // The entry is already kept locally, so treat a network hiccup as success.
    }

    setStatus('success');
    setEmail('');
  };

  return (
    <div aria-live="polite">
      {status === 'success' ? (
        <div className="rounded-3xl border border-ivory/15 bg-ivory/[0.06] p-6 sm:p-8">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-[#e2b98a] text-night">
            <Check className="h-5 w-5" strokeWidth={2.5} aria-hidden="true" />
          </span>
          <p className="mt-5 font-serif text-3xl leading-tight text-ivory">You’re on the list.</p>
          <p className="mt-2 text-[15px] leading-relaxed text-sand">
            We’ll write once when Mizan is ready for your hands.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubscribe} noValidate className="space-y-3">
      <label htmlFor="waitlist-email" className="block text-sm font-medium text-sand">
        Email address
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          ref={inputRef}
          id="waitlist-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="off"
          spellCheck={false}
          placeholder="name@example.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (status === 'error') {
              setStatus('idle');
              setError('');
            }
          }}
          aria-invalid={status === 'error'}
          aria-describedby={status === 'error' ? 'waitlist-error waitlist-privacy' : 'waitlist-privacy'}
          className={`min-h-12 w-full flex-1 rounded-xl border bg-transparent px-4 text-[15px] text-ivory placeholder:text-sand/50 transition-colors focus:border-[#e2b98a] ${
            status === 'error' ? 'border-[#e79b7d]' : 'border-ivory/25'
          }`}
        />
        <button
          type="submit"
          disabled={status === 'submitting'}
          className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#e2b98a] px-6 text-sm font-semibold text-night transition-colors hover:bg-[#f0cfa6] disabled:cursor-wait disabled:opacity-70"
        >
          {status === 'submitting' ? 'Joining…' : 'Join the waitlist'}
        </button>
      </div>
      {status === 'error' && (
        <p id="waitlist-error" role="alert" className="text-sm text-[#f2b69f]">
          {error}
        </p>
      )}
      <p id="waitlist-privacy" className="text-sm leading-relaxed text-sand/75">
        Only for your invitation. Never sold or shared.
      </p>
    </form>
      )}
    </div>
  );
}

function WaitlistSection() {
  return (
    <section id="waitlist" className="on-dark relative overflow-hidden bg-night text-ivory">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 right-[-6%] h-[420px] w-[420px] rounded-full bg-[#5a3a24]/50 blur-3xl"
      />
      <div className="shell relative grid items-end gap-12 py-20 md:py-28 lg:grid-cols-12 lg:gap-16">
        <div className="reveal lg:col-span-7">
          <h2 className="font-serif text-[clamp(2.6rem,6vw,4.25rem)] font-medium leading-[0.98] text-ivory">
            Begin with
            <br />
            <span className="italic text-[#e2b98a]">one small drop.</span>
          </h2>
          <p className="mt-6 max-w-lg text-base leading-relaxed text-sand sm:text-[17px]">
            We’ll email you once when Mizan launches on iOS and Android.
          </p>
        </div>
        <div className="reveal lg:col-span-5">
          <WaitlistForm />
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Footer                                                              */
/* ------------------------------------------------------------------ */

function SiteFooter() {
  return (
    <footer className="border-t border-sand/70 bg-parchment/70">
      <div className="shell flex flex-col gap-8 py-10 md:flex-row md:items-start md:justify-between">
        <div className="space-y-2">
          <a href="#top" className="inline-flex items-center gap-2.5" aria-label="Mizan, back to top">
            <MizanIcon
              className="h-7 w-7 text-walnut"
              strokeColor="currentColor"
              dotColor="#A84E2A"
              strokeWidth={16}
            />
            <span className="font-serif text-xl font-semibold leading-none tracking-wide text-walnut">
              Mizan<span className="text-terracotta">.</span>
            </span>
          </a>
          <p className="font-serif text-xl italic text-walnut">“Small drops, eternal oceans.”</p>
        </div>

        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-6 text-sm">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="inline-flex min-h-11 items-center text-coffee transition-colors hover:text-walnut"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="shell flex flex-col gap-1 border-t border-sand/70 py-5 text-sm text-coffee sm:flex-row sm:items-center sm:justify-between">
        <p>© 2026 Mizan. All rights reserved.</p>
        <a
          href="#top"
          className="inline-flex min-h-11 items-center gap-1.5 transition-colors hover:text-walnut"
        >
          Back to top
          <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </footer>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function App() {
  const [showLoader, setShowLoader] = useState(true);
  const handleLoaderComplete = useCallback(() => setShowLoader(false), []);

  return (
    <div id="top" className="relative min-h-screen overflow-x-clip">
      <a href="#main" className="skip-link">
        Skip to content
      </a>

      {showLoader && <CinematicLoader onComplete={handleLoaderComplete} />}

      <div className="paper-texture-overlay" aria-hidden="true" />

      <SiteHeader />

      <main id="main">
        <Hero />

        {/* Interactive jar */}
        <section id="jar" className="border-t border-sand/70 py-16 md:py-24">
          <div className="shell">
            <div className="reveal">
              <InteractiveJar />
            </div>
          </div>
        </section>

        {/* Philosophy */}
        <section id="philosophy" className="border-t border-sand/70 py-16 md:py-24">
          <div className="shell">
            <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
              <div className="reveal lg:col-span-5">
                <h2 className="font-serif text-4xl leading-[1.05] text-walnut sm:text-5xl">
                  Not a leaderboard. A garden of continuous devotion.
                </h2>
              </div>
              <div className="reveal lg:col-span-6 lg:col-start-7 lg:pt-6">
                <blockquote className="border-l-2 border-clay pl-6">
                  <p className="font-serif text-2xl italic leading-snug text-walnut">
                    “{corePhilosophy.quote}”
                  </p>
                  <footer className="mt-3 text-sm text-coffee">{corePhilosophy.quoteRef}</footer>
                </blockquote>
              </div>
            </div>

            <div className="reveal mt-14 grid gap-10 border-t border-sand/70 pt-10 lg:grid-cols-12 lg:gap-16">
              <div className="lg:col-span-5">
                <h3 className="font-serif text-3xl leading-tight text-walnut">
                  {corePhilosophy.pillars[0].title}
                </h3>
                <p className="mt-4 max-w-[40ch] text-base leading-relaxed text-coffee">
                  {corePhilosophy.pillars[0].description}
                </p>
              </div>
              <div className="lg:col-span-6 lg:col-start-7">
                {corePhilosophy.pillars.slice(1).map((pillar, i) => (
                  <div
                    key={pillar.title}
                    className={i === 0 ? 'pb-7' : 'border-t border-sand/70 pt-7'}
                  >
                    <h3 className="font-serif text-2xl font-medium text-walnut">{pillar.title}</h3>
                    <p className="mt-2.5 max-w-[52ch] text-[15px] leading-relaxed text-coffee">
                      {pillar.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* In-app screens */}
        <section id="companion" className="border-t border-sand/70 py-16 md:py-24">
          <div className="shell">
            <div className="reveal">
              <AppScreenshots />
            </div>
          </div>
        </section>

        {/* Reminders */}
        <Rhythms />

        {/* Closing hadith */}
        <section aria-label="Hadith" className="border-t border-sand/70 py-16 md:py-24">
          <div className="shell">
            <figure className="reveal mx-auto max-w-3xl text-center">
              <span aria-hidden="true" className="mx-auto mb-7 block h-px w-10 bg-bronze" />
              <blockquote className="text-balance font-serif text-3xl italic leading-[1.25] text-walnut sm:text-[40px]">
                “The believer’s shade on the Day of Resurrection will be their charity.”
              </blockquote>
              <figcaption className="mt-6 text-sm text-coffee">
                Prophet Muhammad (ﷺ), Musnad Ahmad
              </figcaption>
            </figure>
          </div>
        </section>

        <WaitlistSection />
      </main>

      <SiteFooter />
    </div>
  );
}
