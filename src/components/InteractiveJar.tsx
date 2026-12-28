import { useState, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Heart, Sun, Feather, RotateCcw } from 'lucide-react';
import { versesAndHadiths, reflectionPrompts, VerseOrHadith, ReflectionPrompt } from '../data/reminders';

interface DropType {
  id: string;
  label: string;
  icon: typeof Sparkles;
  tileClass: string;
  dropClass: string;
  shadowColor: string;
}

const DROP_TYPES: DropType[] = [
  {
    id: 'charity',
    label: 'A silent charity',
    icon: Sparkles,
    tileClass: 'bg-clay text-ivory',
    dropClass: 'bg-clay',
    shadowColor: 'rgba(160, 77, 42, 0.4)',
  },
  {
    id: 'smile',
    label: 'A sincere smile',
    icon: Sun,
    tileClass: 'bg-gold text-ivory',
    dropClass: 'bg-gold',
    shadowColor: 'rgba(125, 100, 72, 0.4)',
  },
  {
    id: 'prayer',
    label: 'A hidden prayer',
    icon: Heart,
    tileClass: 'bg-terracotta text-ivory',
    dropClass: 'bg-terracotta',
    shadowColor: 'rgba(168, 78, 42, 0.4)',
  },
  {
    id: 'kindness',
    label: 'An act of kindness',
    icon: Feather,
    tileClass: 'bg-olive text-ivory',
    dropClass: 'bg-olive',
    shadowColor: 'rgba(91, 99, 67, 0.4)',
  },
];

const INITIAL_DROPS = 3;

function RollingCounter({ value }: { value: number }) {
  return (
    <>
      <span
        aria-hidden="true"
        className="relative inline-flex h-5 min-w-[1ch] items-center justify-center overflow-hidden align-bottom font-semibold tabular-nums"
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={value}
            initial={{ y: 14, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -14, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 22 }}
          >
            {value}
          </motion.span>
        </AnimatePresence>
      </span>
      <span className="sr-only">{value}</span>
    </>
  );
}

export default function InteractiveJar() {
  const [drops, setDrops] = useState<number>(INITIAL_DROPS);
  const [activeVerse, setActiveVerse] = useState<VerseOrHadith>(versesAndHadiths[0]);
  const [activePrompt, setActivePrompt] = useState<ReflectionPrompt>(reflectionPrompts[0]);
  const [reflectionText, setReflectionText] = useState<string>('');
  const [isSaved, setIsSaved] = useState<boolean>(false);
  const [ripple, setRipple] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);

  // Ceremonial sequence state
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [ceremonyStep, setCeremonyStep] = useState<'idle' | 'rising' | 'floating' | 'impact' | 'settling'>('idle');
  const [floatingDrop, setFloatingDrop] = useState<{
    startX: number;
    startY: number;
    endX: number;
    endY: number;
    dropClass: string;
    shadowColor: string;
  } | null>(null);
  const [particles, setParticles] = useState<{ id: number; x: number; y: number; scale: number }[]>([]);
  const [jarVibrating, setJarVibrating] = useState<boolean>(false);
  const [jarGlow, setJarGlow] = useState<boolean>(false);
  const [shadowScale, setShadowScale] = useState<number>(1);

  // Single short chime per explicit interaction; the audio context is closed
  // when the sound ends instead of accumulating one context per click.
  const playTranquilChime = () => {
    if (isMuted) return;
    try {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = 'triangle';
      const scale = [220.0, 261.63, 293.66, 329.63, 392.0, 440.0];
      osc.frequency.setValueAtTime(scale[Math.floor(Math.random() * scale.length)], ctx.currentTime);

      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.05, ctx.currentTime + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.0);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1000, ctx.currentTime);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.onended = () => ctx.close().catch(() => {});
      osc.start();
      osc.stop(ctx.currentTime + 1.05);
    } catch {
      // Audio is a progressive enhancement.
    }
  };

  const playCeramicClink = () => {
    if (isMuted) return;
    try {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();

      const oscImpact = ctx.createOscillator();
      const gainImpact = ctx.createGain();
      oscImpact.type = 'sine';
      oscImpact.frequency.setValueAtTime(1480, ctx.currentTime);
      oscImpact.frequency.exponentialRampToValueAtTime(1150, ctx.currentTime + 0.04);
      gainImpact.gain.setValueAtTime(0, ctx.currentTime);
      gainImpact.gain.linearRampToValueAtTime(0.06, ctx.currentTime + 0.004);
      gainImpact.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.07);

      const oscBody = ctx.createOscillator();
      const gainBody = ctx.createGain();
      oscBody.type = 'triangle';
      oscBody.frequency.setValueAtTime(435, ctx.currentTime);
      gainBody.gain.setValueAtTime(0, ctx.currentTime);
      gainBody.gain.linearRampToValueAtTime(0.045, ctx.currentTime + 0.012);
      gainBody.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.36);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(920, ctx.currentTime);
      filter.Q.setValueAtTime(4.0, ctx.currentTime);

      oscImpact.connect(filter);
      oscBody.connect(filter);
      filter.connect(gainImpact);
      filter.connect(gainBody);
      gainImpact.connect(ctx.destination);
      gainBody.connect(ctx.destination);

      oscBody.onended = () => ctx.close().catch(() => {});
      oscImpact.start();
      oscBody.start();
      oscImpact.stop(ctx.currentTime + 0.1);
      oscBody.stop(ctx.currentTime + 0.42);
    } catch {
      // Audio is a progressive enhancement.
    }
  };

  const handleAddDrop = (type: DropType) => {
    if (ceremonyStep !== 'idle') return;

    setSelectedCardId(type.id);
    setCeremonyStep('rising');
    playTranquilChime();

    window.setTimeout(() => {
      const container = document.getElementById('interactive-jar-experience');
      const card = document.getElementById(`add-drop-${type.id}`);
      const mouth = document.getElementById('jar-mouth-target');

      if (container && card && mouth) {
        const containerRect = container.getBoundingClientRect();
        const cardRect = card.getBoundingClientRect();
        const mouthRect = mouth.getBoundingClientRect();

        setFloatingDrop({
          startX: cardRect.left + cardRect.width / 2 - containerRect.left,
          startY: cardRect.top + cardRect.height / 2 - containerRect.top - 15,
          endX: mouthRect.left + mouthRect.width / 2 - containerRect.left,
          endY: mouthRect.top + mouthRect.height / 2 - containerRect.top,
          dropClass: type.dropClass,
          shadowColor: type.shadowColor,
        });
        setCeremonyStep('floating');
      } else {
        // Coordinates unavailable (e.g. the jar is off-screen): update quietly.
        setDrops((prev) => Math.min(prev + 1, 10));
        setRipple(true);
        window.setTimeout(() => setRipple(false), 800);
        setSelectedCardId(null);
        setCeremonyStep('idle');
      }
    }, 380);
  };

  const handleDropImpact = () => {
    setCeremonyStep('impact');
    playCeramicClink();

    setJarVibrating(true);
    setRipple(true);
    setJarGlow(true);
    setShadowScale(0.91);

    setParticles(
      Array.from({ length: 9 }).map(() => ({
        id: Math.random(),
        x: (Math.random() - 0.5) * 55,
        y: (Math.random() - 1.0) * 35 - 15,
        scale: Math.random() * 0.7 + 0.3,
      })),
    );

    setDrops((prev) => Math.min(prev + 1, 10));

    const verseIndex = (versesAndHadiths.indexOf(activeVerse) + 1) % versesAndHadiths.length;
    const promptIndex = (reflectionPrompts.indexOf(activePrompt) + 1) % reflectionPrompts.length;
    setActiveVerse(versesAndHadiths[verseIndex]);
    setActivePrompt(reflectionPrompts[promptIndex]);
    setIsSaved(false);
    setReflectionText('');
    setFloatingDrop(null);

    window.setTimeout(() => setJarVibrating(false), 240);

    window.setTimeout(() => {
      setCeremonyStep('settling');
      setJarGlow(false);
      setShadowScale(1);
      setRipple(false);
    }, 750);

    window.setTimeout(() => {
      setSelectedCardId(null);
      setCeremonyStep('idle');
      setParticles([]);
    }, 1300);
  };

  const handleSaveReflection = (e: FormEvent) => {
    e.preventDefault();
    if (!reflectionText.trim()) return;
    setIsSaved(true);
    playTranquilChime();
  };

  const waveBaseY = 260 - drops * 18;

  return (
    <div id="interactive-jar-experience" className="relative grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
      {/* Floating ceremonial drop */}
      <AnimatePresence>
        {floatingDrop && (
          <motion.div
            initial={{ x: floatingDrop.startX, y: floatingDrop.startY, scale: 0.5, opacity: 0 }}
            animate={{
              x: floatingDrop.endX - 10,
              y: floatingDrop.endY - 20,
              scale: 1,
              opacity: [0, 1, 1, 0.95],
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
            onAnimationComplete={handleDropImpact}
            className="pointer-events-none absolute left-0 top-0 z-30 flex items-center justify-center"
          >
            <div
              className={`relative h-7 w-5 rounded-t-full rounded-b-[45%] ${floatingDrop.dropClass}`}
              style={{ boxShadow: `0 0 20px ${floatingDrop.shadowColor}` }}
            >
              <div className="absolute left-1.5 top-1 h-3 w-1.5 rotate-12 rounded-full bg-white/80" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Writing side */}
      <div className="order-1 flex flex-col justify-center gap-8 lg:col-span-7">
        <div className="max-w-xl space-y-4">
          <h2 className="font-serif text-4xl leading-[1.05] text-walnut sm:text-5xl">
            Begin with a single drop.
          </h2>
          <p className="text-base leading-relaxed text-coffee">
            Choose a small deed. Each drop opens a verse to sit with and a question to reflect on.
          </p>
        </div>

        <div className="grid max-w-xl grid-cols-1 gap-3 min-[420px]:grid-cols-2">
          {DROP_TYPES.map((type) => {
            const Icon = type.icon;
            const isSelected = selectedCardId === type.id;
            const isAnySelected = selectedCardId !== null;
            const isInactive = isAnySelected && !isSelected;

            return (
              <motion.button
                key={type.id}
                id={`add-drop-${type.id}`}
                type="button"
                onClick={() => handleAddDrop(type)}
                disabled={isAnySelected}
                animate={{
                  y: isSelected ? -4 : 0,
                  opacity: isInactive ? 0.4 : 1,
                }}
                transition={{ type: 'spring', stiffness: 220, damping: 24 }}
                aria-label={`Place ${type.label.toLowerCase()} in the jar`}
                className={`group flex min-h-[64px] items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-colors duration-200 disabled:cursor-wait ${
                  isSelected
                    ? 'border-terracotta bg-white shadow-[0_10px_28px_rgba(168,78,42,0.14)]'
                    : 'border-sand bg-white/55 hover:border-bronze hover:bg-white'
                }`}
              >
                <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl sm:h-11 sm:w-11 ${type.tileClass}`}>
                  <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="text-[15px] font-medium text-walnut">{type.label}</span>
                  {isSelected && (
                    <span className="text-xs text-coffee">Placing in the jar…</span>
                  )}
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* Verse + reflection card */}
        <div className="relative max-w-xl space-y-6 overflow-hidden rounded-3xl border border-sand bg-parchment/80 p-6 sm:p-8">
          <div aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeVerse.reference}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
                className="space-y-4"
              >
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="rounded-full border border-terracotta/30 px-2.5 py-0.5 text-xs font-medium text-terracotta">
                    {activeVerse.type === 'quran' ? 'Qur’an' : 'Hadith'}
                  </span>
                  <span className="text-sm text-coffee">{activeVerse.reference}</span>
                </div>
                <p
                  lang="ar"
                  dir="rtl"
                  className="font-arabic text-[26px] leading-[1.9] text-walnut sm:text-[30px]"
                >
                  {activeVerse.text}
                </p>
                <p className="text-[15px] leading-relaxed text-coffee">
                  “{activeVerse.translation}”
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          <hr className="border-t border-sand" />

          <div className="space-y-4">
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={activePrompt.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.3 }}
                className="font-serif text-xl italic leading-snug text-walnut"
              >
                {activePrompt.question}
              </motion.p>
            </AnimatePresence>

            <AnimatePresence mode="wait" initial={false}>
              {!isSaved ? (
                <motion.form
                  key="form"
                  onSubmit={handleSaveReflection}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-3"
                >
                  <label htmlFor="reflection-note" className="sr-only">
                    Your private reflection
                  </label>
                  <textarea
                    id="reflection-note"
                    value={reflectionText}
                    onChange={(e) => setReflectionText(e.target.value)}
                    placeholder="Write a private note…"
                    className="min-h-[88px] w-full resize-none rounded-xl border border-sand bg-white p-3 text-sm leading-relaxed text-walnut placeholder:text-coffee/60 focus:border-bronze"
                  />
                  <div className="flex flex-wrap items-center justify-end gap-3">
                    <button
                      type="submit"
                      disabled={!reflectionText.trim()}
                      className="min-h-11 rounded-full bg-walnut px-5 text-sm font-medium text-ivory transition-colors hover:bg-terracotta disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Save reflection
                    </button>
                  </div>
                </motion.form>
              ) : (
                <motion.div
                  key="saved"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-start gap-3 rounded-2xl border border-olive/25 bg-olive/10 p-4"
                >
                  <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-olive text-ivory">
                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    </svg>
                  </span>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-walnut">Reflection saved</p>
                      <p className="text-sm leading-relaxed text-coffee">
                        Stays on this device.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setIsSaved(false);
                        setReflectionText('');
                      }}
                      className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-gold underline underline-offset-4 hover:text-walnut"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      Write another
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Jar side */}
      <div className="order-2 flex flex-col items-center justify-center gap-6 lg:col-span-5">
        <div className="relative flex aspect-[4/5] w-full max-w-[300px] items-center justify-center sm:max-w-[330px]">
          <div className="pointer-events-none absolute inset-[12%] rounded-full bg-gold/10 blur-3xl" />

          <div
            id="jar-mouth-target"
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-[13.5%] z-30 h-4 w-4 -translate-x-1/2"
          />

          <motion.div
            animate={
              jarVibrating
                ? { x: [0, -2.5, 2.5, -1.8, 1.8, 0], y: [0, 1.2, -1.2, 0.8, -0.8, 0] }
                : { x: 0, y: 0 }
            }
            transition={{ duration: 0.26, ease: 'linear' }}
            className="relative h-full w-full"
          >
            <AnimatePresence>
              {particles.map((p) => (
                <motion.div
                  key={p.id}
                  initial={{ x: 0, y: 0, opacity: 1, scale: p.scale }}
                  animate={{ x: p.x, y: p.y, opacity: 0, scale: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                  className="pointer-events-none absolute left-1/2 top-[13.5%] z-30 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-gold"
                />
              ))}
            </AnimatePresence>

            {/* Shadow is a separate element so the SVG can stay unfiltered while scrolling. */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-[8%] left-[15%] right-[15%] h-[9%] rounded-full bg-coffee/25 blur-xl"
            />
            <svg
              viewBox="0 0 300 400"
              className="relative h-full w-full"
              role="img"
              aria-label={`Ceramic jar holding ${drops} ${drops === 1 ? 'drop' : 'drops'} of light`}
            >
              <defs>
                <linearGradient id="clay-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#a04d2a" />
                  <stop offset="40%" stopColor="#c1633d" />
                  <stop offset="65%" stopColor="#d17a54" />
                  <stop offset="85%" stopColor="#b55832" />
                  <stop offset="100%" stopColor="#8d3d1e" />
                </linearGradient>
                <pattern id="speckle-pattern" width="20" height="20" patternUnits="userSpaceOnUse">
                  <circle cx="5" cy="5" r="0.6" fill="#f7f3eb" opacity="0.35" />
                  <circle cx="15" cy="12" r="0.8" fill="#413530" opacity="0.25" />
                  <circle cx="18" cy="2" r="0.5" fill="#faf7f2" opacity="0.4" />
                </pattern>
                <clipPath id="jar-interior-clip">
                  <path d="M 150,55 C 190,55 195,50 205,80 C 220,130 255,160 255,240 C 255,330 220,355 150,355 C 80,355 45,330 45,240 C 45,160 80,130 95,80 C 105,50 110,55 150,55 Z" />
                </clipPath>
                <linearGradient id="gold-rim-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#aa8337" />
                  <stop offset="50%" stopColor="#dfba6b" />
                  <stop offset="100%" stopColor="#9a752a" />
                </linearGradient>
                <linearGradient id="liquid-grad" x1="0%" y1="100%" x2="0%" y2="0%">
                  <stop offset="0%" stopColor="rgba(197, 160, 89, 0.1)" />
                  <stop offset="60%" stopColor="rgba(197, 160, 89, 0.4)" />
                  <stop offset="100%" stopColor="rgba(250, 247, 242, 0.75)" />
                </linearGradient>
              </defs>

              <g clipPath="url(#jar-interior-clip)">
                {/* Liquid level. The group is translated; the path itself is static. */}
                <motion.g
                  initial={false}
                  animate={{ y: ripple ? [waveBaseY, waveBaseY - 7, waveBaseY] : waveBaseY }}
                  transition={
                    ripple
                      ? { duration: 0.8, ease: 'easeOut' }
                      : { type: 'spring', stiffness: 90, damping: 16 }
                  }
                >
                  <path
                    d="M -50,260 Q 50,250 150,260 T 350,260 L 350,400 L -50,400 Z"
                    fill="url(#liquid-grad)"
                  />
                </motion.g>

                <AnimatePresence>
                  {jarGlow && (
                    <motion.circle
                      key="golden-belly-glow"
                      initial={{ opacity: 0, r: 0 }}
                      animate={{ opacity: 0.55, r: 130 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.4 }}
                      cx="150"
                      cy="230"
                      fill="url(#gold-rim-grad)"
                      className="pointer-events-none mix-blend-screen"
                    />
                  )}
                </AnimatePresence>

                {Array.from({ length: drops }).map((_, i) => (
                  <motion.circle
                    key={i}
                    cx={100 + i * 12 + Math.sin(i) * 15}
                    cy={320 - i * 10 - Math.cos(i) * 10}
                    r={3 + (i % 3)}
                    fill="#c5a059"
                    animate={{ y: [0, -6, 0], opacity: [0.5, 0.9, 0.5] }}
                    transition={{
                      duration: 2 + (i % 3),
                      repeat: Infinity,
                      ease: 'easeInOut',
                      delay: i * 0.2,
                    }}
                  />
                ))}
              </g>

              <motion.ellipse
                cx="150"
                cy="358"
                fill="#2c221e"
                initial={false}
                animate={{
                  rx: 70 * shadowScale,
                  ry: 12 * shadowScale,
                  opacity: 0.3 * shadowScale,
                }}
                transition={{ type: 'spring', stiffness: 180, damping: 15 }}
              />

              <path
                d="M 150,55 C 190,55 195,50 205,80 C 220,130 255,160 255,240 C 255,330 220,355 150,355 C 80,355 45,330 45,240 C 45,160 80,130 95,80 C 105,50 110,55 150,55 Z"
                fill="url(#clay-grad)"
              />
              <path
                d="M 150,55 C 190,55 195,50 205,80 C 220,130 255,160 255,240 C 255,330 220,355 150,355 C 80,355 45,330 45,240 C 45,160 80,130 95,80 C 105,50 110,55 150,55 Z"
                fill="url(#speckle-pattern)"
              />
              <path
                d="M 95,80 C 80,130 45,160 45,240 C 45,290 55,315 80,335 C 70,310 60,270 60,240 C 60,165 90,135 102,90 C 103,85 101,80 95,80 Z"
                fill="#faf7f2"
                opacity="0.12"
              />
              <path
                d="M 150,355 C 220,355 255,330 255,240 C 255,160 220,130 205,80 C 201,68 198,60 192,57 C 208,70 230,130 230,240 C 230,320 200,345 150,355 Z"
                fill="#2c221e"
                opacity="0.25"
              />
              <ellipse cx="150" cy="55" rx="42" ry="10" fill="url(#gold-rim-grad)" />
              <ellipse cx="150" cy="55" rx="36" ry="8" fill="#2c221e" />

              <g
                transform="translate(150, 200) scale(0.25) translate(-256, -256)"
                opacity="0.22"
                stroke="#faf7f2"
                strokeWidth="12"
                fill="none"
                strokeLinejoin="round"
              >
                <path d="M256 118 L368 256 L256 394 L144 256 Z" />
                <path d="M256 174 L322 256 L256 338 L190 256 Z" />
                <circle cx="256" cy="256" r="18" fill="#dfba6b" stroke="none" />
              </g>
            </svg>

            <AnimatePresence>
              {ripple && (
                <motion.div
                  initial={{ scale: 0.8, opacity: 0.6 }}
                  animate={{ scale: 1.3, opacity: 0 }}
                  exit={{ opacity: 0 }}
                  className="pointer-events-none absolute inset-0 rounded-full bg-gold/10 blur-2xl"
                />
              )}
            </AnimatePresence>
          </motion.div>
        </div>

        <div className="flex flex-col items-center gap-3">
          <p
            role="status"
            aria-live="polite"
            className="inline-flex items-center gap-2.5 rounded-full border border-sand bg-parchment/70 px-4 py-2 text-sm text-coffee"
          >
            <span className="h-2 w-2 rounded-full bg-terracotta" aria-hidden="true" />
            <span>
              Your jar holds <RollingCounter value={drops} />{' '}
              <strong className="font-semibold text-walnut">{drops === 1 ? 'drop' : 'drops'} of light</strong>
            </span>
          </p>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                setDrops(INITIAL_DROPS);
                playTranquilChime();
              }}
              disabled={ceremonyStep !== 'idle' || drops === INITIAL_DROPS}
              className="min-h-11 px-3 text-sm text-coffee underline-offset-4 transition-colors hover:text-terracotta hover:underline disabled:cursor-default disabled:opacity-40 disabled:no-underline"
            >
              Reset jar
            </button>
            <span className="text-sand" aria-hidden="true">
              /
            </span>
            <button
              type="button"
              onClick={() => setIsMuted((muted) => !muted)}
              aria-pressed={isMuted}
              className="min-h-11 px-3 text-sm text-coffee underline-offset-4 transition-colors hover:text-terracotta hover:underline"
            >
              {isMuted ? 'Unmute chime' : 'Mute chime'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
