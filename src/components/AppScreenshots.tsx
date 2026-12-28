import { useEffect, useState } from 'react';
import type { MouseEvent as ReactMouseEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Leaf, Users, Clock, Moon, Check, Heart } from 'lucide-react';

type TabId = 'streak' | 'family' | 'remembrance';

const TABS: { id: TabId; label: string; icon: typeof Leaf }[] = [
  { id: 'streak', label: 'Sincerity', icon: Leaf },
  { id: 'family', label: 'Family circle', icon: Users },
  { id: 'remembrance', label: 'Remembrance', icon: Clock },
];

const FEATURES = [
  {
    icon: Leaf,
    colorClass: 'text-olive',
    title: 'Streaks of devotion, not numbers',
    description:
      'A gentle record of consistency, never perfection. Even the smallest deed, done for Allah, is worth continuing.',
  },
  {
    icon: Users,
    colorClass: 'text-terracotta',
    title: 'Generosity within household circles',
    description:
      'A private circle for your household to encourage one another and grow in good deeds together.',
  },
  {
    icon: Clock,
    colorClass: 'text-gold',
    title: 'Daily remembrance',
    description:
      'Follow your daily adhkar in a quiet, unhurried space built for remembering Allah.',
  },
];

function AnimatedStreakCount({ value }: { value: number }) {
  const [displayVal, setDisplayVal] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplayVal(value);
      return;
    }

    let frame = 0;
    let startTimestamp: number | null = null;
    const duration = 900;

    const step = (timestamp: number) => {
      if (startTimestamp === null) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      const eased = 1 - (1 - progress) ** 2;
      setDisplayVal(Math.round(eased * value));
      if (progress < 1) frame = window.requestAnimationFrame(step);
    };

    frame = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(frame);
  }, [value]);

  return <span className="tabular-nums">{displayVal}</span>;
}

export default function AppScreenshots() {
  const [activeTab, setActiveTab] = useState<TabId>('streak');
  const [beadCount, setBeadCount] = useState(0);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 1023px)');
    const update = () => setIsMobile(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  const handleMouseMove = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (isMobile) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setTilt({
      x: ((e.clientX - rect.left) / rect.width - 0.5) * 6,
      y: ((e.clientY - rect.top) / rect.height - 0.5) * -6,
    });
  };

  const handleMouseLeave = () => setTilt({ x: 0, y: 0 });

  const playBeadClick = () => {
    try {
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(beadCount % 33 === 32 ? 440 : 520 + (beadCount % 5) * 15, ctx.currentTime);
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.035, ctx.currentTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.28);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.onended = () => ctx.close().catch(() => {});
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    } catch {
      // Audio is optional.
    }
  };

  return (
    <div className="space-y-10">
      {/* Section heading + screen switcher */}
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <h2 className="max-w-xl font-serif text-4xl leading-[1.05] text-walnut sm:text-5xl">
          Inside the companion
        </h2>

        <div
          role="group"
          aria-label="Choose a screen to preview"
          className="flex flex-wrap gap-2"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  if (tab.id === activeTab) return;
                  setActiveTab(tab.id);
                  playBeadClick();
                }}
                aria-pressed={isSelected}
                className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors duration-200 ${
                  isSelected
                    ? 'border-walnut bg-walnut text-ivory'
                    : 'border-sand bg-white/50 text-coffee hover:border-bronze hover:bg-white hover:text-walnut'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
        {/* Interactive phone */}
        <div className="flex justify-center lg:col-span-6">
          <div className="relative p-2 sm:p-4" style={{ perspective: isMobile ? 900 : 1400 }}>
            <motion.div
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              animate={{ rotateX: tilt.y, rotateY: tilt.x }}
              transition={{ type: 'spring', stiffness: 120, damping: 20 }}
              style={{ transformStyle: 'preserve-3d' }}
              className="relative flex aspect-[9/16.8] w-[290px] flex-col overflow-hidden rounded-[44px] border-[6px] border-night bg-parchment p-3 shadow-tactile-deep sm:w-[330px]"
            >
              {/* Speaker notch */}
              <div
                aria-hidden="true"
                className="absolute left-1/2 top-0 z-20 flex h-6 w-28 -translate-x-1/2 items-center justify-center rounded-b-2xl bg-night"
              >
                <div className="h-1 w-12 rounded-full bg-white/20" />
              </div>

              {/* App screen */}
              <div className="relative flex flex-1 flex-col overflow-hidden rounded-[32px] bg-ivory p-5 pt-9">
                <div className="flex items-center justify-between border-b border-sand pb-3">
                  <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-coffee">
                    <span className="h-2 w-2 rounded-full bg-olive" aria-hidden="true" />
                    Mizan
                  </span>
                  <span className="text-[10px] tabular-nums text-coffee">Fajr · 05:41</span>
                </div>

                <div
                  role="tabpanel"
                  id={`panel-${activeTab}`}
                  className="no-scrollbar flex-1 space-y-4 overflow-y-auto pt-4"
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {activeTab === 'streak' && (
                      <motion.div
                        key="streak"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.28, ease: 'easeOut' }}
                        className="space-y-4"
                      >
                        <div className="space-y-2 rounded-2xl border border-sand bg-white/75 p-4 text-center">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-gold">
                            Sincerity habit
                          </p>
                          <p className="font-serif text-[32px] font-medium leading-none text-walnut">
                            <AnimatedStreakCount value={18} />-day streak
                          </p>
                          <p className="mx-auto max-w-[210px] text-xs leading-relaxed text-coffee">
                            Consistency is beloved to Allah.
                          </p>
                        </div>

                        <div className="space-y-3 rounded-2xl border border-sand bg-parchment/70 p-4">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-coffee">
                              This week
                            </span>
                            <span className="text-[10px] font-medium text-olive">7 of 7 given</span>
                          </div>
                          <div className="grid grid-cols-7 gap-1.5">
                            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, i) => (
                              <div key={i} className="flex flex-col items-center gap-1">
                                <span className="text-[10px] text-coffee">{day}</span>
                                <span className="flex h-9 w-full items-center justify-center rounded-lg border border-olive/20 bg-olive/10 text-olive">
                                  <Leaf className="h-3.5 w-3.5" aria-hidden="true" />
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-2">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-coffee">
                            Today’s actions
                          </p>

                          <div className="flex items-center justify-between gap-2 rounded-xl border border-sand bg-white/80 p-3">
                            <div className="flex min-w-0 items-center gap-2.5">
                              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-olive text-white">
                                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              </span>
                              <div className="min-w-0">
                                <p className="truncate text-xs font-semibold text-walnut">Fajr gratitude drop</p>
                                <p className="text-[11px] text-coffee">Recorded at 04:52</p>
                              </div>
                            </div>
                            <span className="shrink-0 text-[11px] font-medium text-olive">+1 drop</span>
                          </div>

                          <div className="flex items-center justify-between gap-2 rounded-xl border border-dashed border-sand bg-white/40 p-3">
                            <div className="flex min-w-0 items-center gap-2.5">
                              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-linen text-coffee">
                                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                              </span>
                              <div className="min-w-0">
                                <p className="truncate text-xs font-semibold text-walnut">Friday Jumu’ah charity</p>
                                <p className="text-[11px] text-coffee">Awaiting the afternoon</p>
                              </div>
                            </div>
                            <span className="shrink-0 text-[11px] text-coffee">Pending</span>
                          </div>
                        </div>
                      </motion.div>
                    )}

                    {activeTab === 'family' && (
                      <motion.div
                        key="family"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.28, ease: 'easeOut' }}
                        className="space-y-4"
                      >
                        <div className="relative space-y-2 overflow-hidden rounded-2xl bg-terracotta p-4 text-ivory">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ivory/75">
                            Connected jar
                          </p>
                          <p className="font-serif text-[28px] font-medium leading-none">Bait Al-Rashid</p>
                          <p className="relative z-10 text-xs leading-relaxed text-ivory/90">
                            One household, growing in generosity.
                          </p>
                          <Users
                            className="absolute -right-3 -top-3 h-24 w-24 text-ivory/10"
                            aria-hidden="true"
                          />
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-coffee">
                              Family deeds
                            </p>
                            <span className="text-[10px] font-medium text-terracotta">Live</span>
                          </div>

                          {[
                            { name: 'Safiya (Mum)', action: 'Secret sadaqah for a neighbour', time: '10m', icon: Heart, color: 'text-terracotta' },
                            { name: 'Yusuf (11)', action: 'Watered the neighbourhood birds', time: '2h', icon: Leaf, color: 'text-olive' },
                            { name: 'Khadijah (7)', action: 'Offered a bright smile to Dad', time: '4h', icon: Heart, color: 'text-gold' },
                          ].map((item, index) => (
                            <motion.div
                              key={item.name}
                              initial={{ opacity: 0, y: 8 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: index * 0.08, duration: 0.3 }}
                              className="flex items-start gap-2.5 rounded-xl border border-sand bg-white/80 p-3"
                            >
                              <span className={`mt-0.5 rounded-lg bg-parchment p-1.5 ${item.color}`}>
                                <item.icon className="h-3.5 w-3.5" aria-hidden="true" />
                              </span>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-2">
                                  <p className="truncate text-xs font-semibold text-walnut">{item.name}</p>
                                  <p className="shrink-0 text-[10px] text-coffee">{item.time} ago</p>
                                </div>
                                <p className="mt-0.5 text-[11px] leading-snug text-coffee">{item.action}</p>
                              </div>
                            </motion.div>
                          ))}
                        </div>
                      </motion.div>
                    )}

                    {activeTab === 'remembrance' && (
                      <motion.div
                        key="remembrance"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.28, ease: 'easeOut' }}
                        className="space-y-4"
                      >
                        <div className="flex flex-col items-center gap-4 rounded-2xl border border-sand bg-white/75 p-5 text-center">
                          <div className="space-y-1">
                            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-gold">
                              Morning remembrance
                            </p>
                            <p className="font-serif text-[28px] font-medium leading-tight text-walnut">
                              Subhan Allah
                            </p>
                            <p className="text-xs text-coffee">Glory be to Allah</p>
                          </div>

                          <div className="relative h-32 w-32">
                            <button
                              type="button"
                              onClick={() => {
                                setBeadCount((prev) => prev + 1);
                                playBeadClick();
                              }}
                              aria-label={`Dhikr counter: ${beadCount % 33} of 33 beads. Tap to add a bead.`}
                              className="grid h-32 w-32 place-items-center rounded-full border-2 border-sand bg-parchment/60 shadow-sm transition-colors hover:border-bronze hover:bg-white active:scale-[0.97]"
                            >
                              <span className="absolute inset-2.5 rounded-full border border-dashed border-sand" aria-hidden="true" />
                              <span className="flex flex-col items-center" aria-hidden="true">
                                <motion.span
                                  key={beadCount % 33}
                                  initial={{ scale: 0.9 }}
                                  animate={{ scale: 1 }}
                                  transition={{ type: 'spring', stiffness: 350, damping: 16 }}
                                  className="font-serif text-4xl font-medium tabular-nums text-walnut"
                                >
                                  {beadCount % 33}
                                </motion.span>
                                <span className="text-[10px] uppercase tracking-[0.14em] text-coffee">
                                  of 33 beads
                                </span>
                              </span>
                            </button>
                            <motion.div
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0"
                              animate={{ rotate: (beadCount % 33) * (360 / 33) }}
                              transition={{ type: 'spring', stiffness: 140, damping: 20 }}
                            >
                              <span className="absolute left-1/2 top-[3px] h-2 w-2 -translate-x-1/2 rounded-full bg-olive shadow" />
                            </motion.div>
                          </div>

                          <p className="text-[11px] leading-relaxed text-coffee">
                            Tap to add a bead.
                          </p>
                        </div>

                        <div className="flex items-center justify-between rounded-xl border border-olive/25 bg-olive/10 p-3">
                          <span className="flex items-center gap-2 text-xs font-medium text-walnut">
                            <Moon className="h-3.5 w-3.5 text-olive" aria-hidden="true" />
                            Morning du’a
                          </span>
                          <span className="text-[11px] font-medium text-olive">1 of 1 complete</span>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div aria-hidden="true" className="mx-auto mt-3 h-1 w-20 rounded-full bg-coffee/25" />
              </div>
            </motion.div>
          </div>
        </div>

        {/* Narrative */}
        <div className="lg:col-span-6">
          <ul className="space-y-8">
            {FEATURES.map((feature) => (
              <li key={feature.title} className="flex items-start gap-4">
                <feature.icon
                  className={`mt-1 h-5 w-5 shrink-0 ${feature.colorClass}`}
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <div className="min-w-0 space-y-1.5">
                  <h3 className="font-serif text-xl font-medium leading-snug text-walnut sm:text-[22px]">
                    {feature.title}
                  </h3>
                  <p className="text-[15px] leading-relaxed text-coffee">{feature.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
