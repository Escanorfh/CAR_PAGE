import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Gauge, MousePointer2, Play, RotateCcw, Sparkles, Wind, Zap } from 'lucide-react';
import { GarageCanvas } from './GarageScene';

type Phase = 'intro' | 'overview' | 'showcase' | 'interior' | 'color' | 'configurator';

const PAINTS = [
  { name: 'أوبسيديان', en: 'OBSIDIAN', hex: '#241d14' },
  { name: 'ذهبي كونيغسيغ', en: 'GOLD', hex: '#c9a043' },
  { name: 'أحمر كارمن', en: 'CARMINE', hex: '#8e1220' },
  { name: 'أبيض لؤلؤي', en: 'PEARL', hex: '#cfccc2' },
  { name: 'أزرق كوبالت', en: 'COBALT', hex: '#1b3d86' },
  { name: 'أخضر زمردي', en: 'EMERALD', hex: '#17563c' },
];

const SPECS = [
  { value: '1,341', unit: 'حصان', label: 'قوة المحرك', icon: Zap },
  { value: '2.8', unit: 'ثانية', label: 'من 0 إلى 100 كم/س', icon: Gauge },
  { value: '440', unit: 'كم/س', label: 'السرعة القصوى', icon: Wind },
  { value: '1:1', unit: 'kg/hp', label: 'القوة إلى الوزن', icon: Sparkles },
];

const smoothstep = (v: number, a: number, b: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export function HeroGarage() {
  const sectionRef = useRef<HTMLElement>(null);
  const introRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const vignetteRef = useRef<HTMLDivElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);

  const progressRef = useRef(0);
  const paintRef = useRef(PAINTS[0].hex);
  const selectedRef = useRef(1);
  const activeRef = useRef(0);

  const [phase, setPhase] = useState<Phase>('intro');
  const [paintIndex, setPaintIndex] = useState(0);
  const [occupied, setOccupied] = useState(true);
  const [loaded, setLoaded] = useState(false);

  const phaseRef = useRef<Phase>('intro');

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    let target = 0;
    let p = 0;
    let raf = 0;
    let last = performance.now();

    const measure = () => {
      const rect = section.getBoundingClientRect();
      const total = Math.max(1, section.offsetHeight - window.innerHeight);
      target = Math.min(1, Math.max(0, -rect.top / total));
    };

    const apply = (value: number) => {
      if (railRef.current) railRef.current.style.transform = `scaleY(${value})`;

      if (introRef.current) {
        const o = 1 - smoothstep(value, 0.012, 0.095);
        introRef.current.style.opacity = String(o);
        introRef.current.style.transform = `translateY(${(1 - o) * -20}px)`;
        introRef.current.style.visibility = o > 0.02 ? 'visible' : 'hidden';
      }

      if (hintRef.current) {
        hintRef.current.style.opacity = String(smoothstep(value, 0.1, 0.15) * (1 - smoothstep(value, 0.84, 0.92)));
      }

      if (vignetteRef.current) {
        const v = smoothstep(value, 0.6, 0.7) * (1 - smoothstep(value, 0.8, 0.87));
        vignetteRef.current.style.opacity = String(v * 0.92);
      }

      if (flashRef.current) {
        const fIn = smoothstep(value, 0.746, 0.757) * (1 - smoothstep(value, 0.776, 0.786));
        const fOut = smoothstep(value, 0.806, 0.816) * (1 - smoothstep(value, 0.826, 0.84));
        flashRef.current.style.opacity = String(Math.min(1, Math.max(fIn, fOut)));
      }

      const next: Phase =
        value < 0.16
          ? 'intro'
          : value < 0.34
            ? 'overview'
            : value < 0.64
              ? 'showcase'
              : value < 0.79
                ? 'interior'
                : value < 0.93
                  ? 'color'
                  : 'configurator';
      if (next !== phaseRef.current) {
        phaseRef.current = next;
        setPhase(next);
      }

      let desired = 0;
      if (value >= 0.94) desired = selectedRef.current;
      else if (value >= 0.795) {
        const t = Math.min(0.9999, (value - 0.795) / 0.145);
        desired = [1, 2, 3, 1][Math.min(3, Math.floor(t * 4))];
      }
      if (desired !== activeRef.current) {
        activeRef.current = desired;
        setPaintIndex(desired);
      }
      paintRef.current = PAINTS[desired].hex;
    };

    const tick = (now: number) => {
      const dt = Math.min(0.3, (now - last) / 1000);
      last = now;
      p += (target - p) * (1 - Math.exp(-dt * 9));
      if (Math.abs(target - p) < 0.0004) p = target;
      progressRef.current = p;
      apply(p);
      raf = requestAnimationFrame(tick);
    };

    measure();
    p = target;
    progressRef.current = p;
    apply(p);
    raf = requestAnimationFrame(tick);

    window.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('resize', measure);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', measure);
      window.removeEventListener('resize', measure);
    };
  }, []);

  const scrollToProgress = (value: number) => {
    const section = sectionRef.current;
    if (!section) return;
    const total = Math.max(1, section.offsetHeight - window.innerHeight);
    const top = section.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + value * total, behavior: 'smooth' });
  };

  const selectPaint = (index: number) => {
    selectedRef.current = index;
    activeRef.current = index;
    paintRef.current = PAINTS[index].hex;
    setPaintIndex(index);
  };

  const panel = (name: Phase) =>
    `pointer-events-none absolute inset-0 z-20 transition-all duration-500 ${
      phase === name ? 'visible translate-y-0 opacity-100' : 'invisible translate-y-4 opacity-0'
    }`;

  return (
    <section
      id="hero-section"
      ref={sectionRef}
      className="relative w-full bg-[radial-gradient(ellipse_85%_75%_at_50%_38%,#181b26_0%,#0b0d14_55%,#06070b_100%)]"
      style={{ height: '620dvh' }}
    >
      <div className="sticky top-0 h-[100dvh] w-full overflow-hidden">
        <div className="absolute inset-0">
          <GarageCanvas
            progressRef={progressRef}
            paintRef={paintRef}
            interactive={phase === 'configurator'}
            onOccupied={setOccupied}
            onLoaded={() => setLoaded(true)}
          />
        </div>

        {/* base grade */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-32 bg-gradient-to-b from-[#07080d] via-[#07080d]/55 to-transparent" />
        <div className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(120%_100%_at_35%_65%,transparent_48%,rgba(5,6,10,0.6)_100%)]" />

        {/* interior vignette + windshield flash */}
        <div
          ref={vignetteRef}
          className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(circle_at_50%_52%,transparent_18%,rgba(3,4,7,0.85)_78%)]"
          style={{ opacity: 0 }}
        />
        <div ref={flashRef} className="pointer-events-none absolute inset-0 z-10 bg-[#05060a]" style={{ opacity: 0 }} />

        {/* progress rail */}
        <div className="pointer-events-none absolute left-5 top-1/2 z-20 hidden h-40 w-[2px] -translate-y-1/2 bg-white/10 md:block">
          <div ref={railRef} className="h-full w-full origin-top bg-[#d4a541]" style={{ transform: 'scaleY(0)' }} />
        </div>

        {/* ------------------------------ intro ------------------------------ */}
        <div ref={introRef} className="absolute inset-0 z-20">
          <div className="pointer-events-none absolute inset-y-0 right-0 w-full bg-gradient-to-l from-[#07080d]/95 via-[#07080d]/60 to-transparent md:w-[54%]" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#07080d] via-[#07080d]/55 to-transparent" />

          <div className="relative mx-auto flex h-full w-full max-w-[1440px] flex-col px-6 pb-7 pt-24 md:px-10 md:pt-28">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5 rounded-full border border-white/10 bg-black/30 px-3.5 py-1.5 backdrop-blur-md">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#d4a541] opacity-60" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#d4a541]" />
                </span>
                <span className="text-[11px] font-semibold tracking-[0.2em] text-[#f5f0e8]/80">محاكاة حية</span>
              </div>

              <div className="flex items-center gap-2 pt-1 text-[11px] font-bold tracking-[0.24em] text-[#d4a541]">
                <span>عمليات الجراج</span>
                <span className="text-white/20">/</span>
                <span className="font-medium tracking-normal text-[#f5f0e8]/50">الجراج 01 — المدخل الرئيسي</span>
              </div>
            </div>

            <div className="mt-10 max-w-[560px] text-right md:mt-14">
              <h1 className="text-5xl font-extrabold leading-[0.98] tracking-tight text-[#f5f0e8] md:text-[76px]">
                مساحة كافية
                <span className="block pb-2 italic text-gradient-gold">للحركة.</span>
              </h1>
              <p className="mr-0 ml-auto mt-5 max-w-md text-base leading-relaxed text-[#f5f0e8]/55 md:text-lg">
                كونيغسيغ One:1 تخرج من موقفها، تدور حول الجراج، ثم تعود بهدوء إلى مكانها.
                <br className="hidden md:block" />
                مرّر للأسفل لتبدأ الرحلة.
              </p>

              <div className="pointer-events-auto mt-7 flex flex-wrap items-center justify-start gap-3">
                <a
                  href="#contact"
                  className="rounded-full bg-[#d4a541] px-8 py-3.5 text-sm font-bold text-[#0f0f1a] transition-all duration-300 hover:bg-[#e8c56d] glow-gold"
                >
                  احجز تجربة
                </a>
                <a
                  href="#features"
                  className="rounded-full border border-[#d4a541]/35 px-8 py-3.5 text-sm font-bold text-[#d4a541] transition-all duration-300 hover:bg-[#d4a541]/10"
                >
                  المواصفات
                </a>
              </div>
            </div>

            <div className="flex-1" />

            <div className="flex items-end justify-between gap-5">
              <div className="pointer-events-auto w-full max-w-[350px] rounded-2xl border border-white/10 bg-[#0a0c12]/80 p-5 shadow-[0_24px_70px_rgba(0,0,0,0.55)] backdrop-blur-xl">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#f5f0e8]">
                    <span className="relative flex h-2.5 w-2.5">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#d4a541] opacity-60" />
                      <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#d4a541]" />
                    </span>
                    الجراج يعمل
                  </div>
                  <span className="text-[10px] font-medium tracking-[0.14em] text-[#f5f0e8]/40">LOT 01 · MAIN ENTRANCE</span>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2">
                  <div className="rounded-xl border border-white/5 bg-white/[0.03] px-3 py-2.5 text-right">
                    <div className="text-[10px] font-medium text-[#f5f0e8]/45">إجمالي المواقف</div>
                    <div className="mt-0.5 text-2xl font-extrabold leading-none text-[#f5f0e8]">08</div>
                  </div>
                  <div className="rounded-xl border border-white/5 bg-white/[0.03] px-3 py-2.5 text-right">
                    <div className="text-[10px] font-medium text-[#f5f0e8]/45">المتاح</div>
                    <div className="mt-0.5 text-2xl font-extrabold leading-none text-[#f5f0e8]">{occupied ? '07' : '08'}</div>
                  </div>
                  <div className="rounded-xl border border-[#d4a541]/20 bg-[#d4a541]/[0.07] px-3 py-2.5 text-right">
                    <div className="text-[10px] font-medium text-[#d4a541]/80">المشغول</div>
                    <div className="mt-0.5 text-2xl font-extrabold leading-none text-[#d4a541]">{occupied ? '01' : '00'}</div>
                  </div>
                </div>

                <div className="mt-4 border-t border-white/10 pt-4">
                  <button
                    type="button"
                    onClick={() => scrollToProgress(0.17)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#d4a541] px-4 py-2.5 text-sm font-bold text-[#0f0f1a] transition-colors duration-300 hover:bg-[#e8c56d]"
                  >
                    <Play size={15} />
                    ابدأ الجولة
                  </button>
                </div>
              </div>

              <div className="hidden items-center gap-4 pb-2 text-[11px] font-medium text-[#f5f0e8]/40 md:flex">
                <span className="flex items-center gap-1.5">
                  <MousePointer2 size={13} />
                  اسحب للدوران
                </span>
                <span className="h-3 w-px bg-white/15" />
                <span>مرّر للأسفل للمتابعة</span>
              </div>
            </div>
          </div>
        </div>

        {/* ---------------------------- overview ---------------------------- */}
        <div className={panel('overview')}>
          <div className="absolute inset-x-0 bottom-0 h-72 bg-gradient-to-t from-[#07080d] via-[#07080d]/70 to-transparent" />
          <div className="relative mx-auto flex h-full max-w-[1440px] flex-col justify-end px-6 pb-16 md:px-10 md:pb-20">
            <span className="text-[11px] font-bold tracking-[0.3em] text-[#d4a541]">الجراج 01 — عرض عام</span>
            <h2 className="mt-3 text-4xl font-extrabold leading-tight text-[#f5f0e8] md:text-6xl">
              مساحة كاملة.
              <span className="text-gradient-gold"> تحكّم كامل.</span>
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#f5f0e8]/55 md:text-base">
              ثمانية مواقف، مدخل واحد، وسيارة واحدة تستحق كل هذه المساحة. تابع التمرير لتقترب أكثر.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              {[
                { k: '08', v: 'مواقف' },
                { k: '24/7', v: 'تشغيل' },
                { k: '01', v: 'سيارة في العرض' },
              ].map((s) => (
                <div key={s.v} className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-right backdrop-blur-md">
                  <div className="text-xl font-extrabold leading-none text-[#d4a541]">{s.k}</div>
                  <div className="mt-1 text-[10px] font-medium text-[#f5f0e8]/50">{s.v}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ---------------------------- showcase ---------------------------- */}
        <div className={panel('showcase')}>
          <div className="mx-auto h-full max-w-[1440px] px-6 md:px-10">
            <div className="pt-24 text-center md:pt-28">
              <span className="text-[11px] font-bold tracking-[0.3em] text-[#d4a541]">ONE:1 — عرض تفصيلي</span>
              <h2 className="mt-2 text-3xl font-extrabold text-[#f5f0e8] md:text-5xl">
                كل تفصيل <span className="text-gradient-gold">له سبب.</span>
              </h2>
            </div>

            <div className="hidden md:block">
              <SpecCard spec={SPECS[0]} className="right-10 top-[30%]" />
              <SpecCard spec={SPECS[1]} className="right-10 top-[56%]" />
              <SpecCard spec={SPECS[2]} className="left-10 top-[30%]" />
              <SpecCard spec={SPECS[3]} className="left-10 top-[56%]" />
            </div>

            <div className="absolute inset-x-4 bottom-14 grid grid-cols-2 gap-2 md:hidden">
              {SPECS.map((s) => (
                <div key={s.label} className="rounded-xl border border-white/10 bg-[#0a0c12]/75 px-3 py-2.5 text-right backdrop-blur-md">
                  <div className="flex items-baseline gap-1">
                    <span className="text-lg font-extrabold text-[#d4a541]">{s.value}</span>
                    <span className="text-[9px] font-medium text-[#f5f0e8]/45">{s.unit}</span>
                  </div>
                  <div className="mt-0.5 text-[9px] text-[#f5f0e8]/50">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ---------------------------- interior ---------------------------- */}
        <div className={panel('interior')}>
          <div className="absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-[#07080d] via-[#07080d]/50 to-transparent" />
          <div className="relative pt-24 text-center md:pt-28">
            <span className="text-[11px] font-bold tracking-[0.3em] text-[#d4a541]">المقصورة</span>
            <h2 className="mt-2 text-3xl font-extrabold text-[#f5f0e8] md:text-5xl">
              من هنا تبدأ <span className="text-gradient-gold">القيادة.</span>
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm text-[#f5f0e8]/50">تابع التمرير للدخول إلى الداخل…</p>
          </div>
        </div>

        {/* ------------------------------ color ------------------------------ */}
        <div className={panel('color')}>
          <div className="absolute inset-x-0 top-0 h-56 bg-gradient-to-b from-[#07080d] via-[#07080d]/45 to-transparent" />
          <div className="relative pt-24 text-center md:pt-28">
            <span className="text-[11px] font-bold tracking-[0.3em] text-[#d4a541]">الطلاء</span>
            <h2 className="mt-2 text-3xl font-extrabold text-[#f5f0e8] md:text-5xl">
              هوية <span className="text-gradient-gold">جديدة.</span>
            </h2>
          </div>

          <div className="absolute inset-x-0 bottom-12 flex flex-col items-center gap-2.5">
            <span className="text-[10px] font-medium tracking-[0.35em] text-[#f5f0e8]/40">PAINT · {PAINTS[paintIndex].en}</span>
            <div className="text-2xl font-extrabold text-[#f5f0e8]">{PAINTS[paintIndex].name}</div>
            <div className="mt-1 flex items-center gap-2">
              {PAINTS.map((p, i) => (
                <span
                  key={p.en}
                  className={`h-2.5 rounded-full transition-all duration-300 ${
                    i === paintIndex ? 'w-7 bg-[#d4a541]' : 'w-2.5 bg-white/25'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* --------------------------- configurator --------------------------- */}
        <div className={panel('configurator')}>
          <div className="absolute inset-x-0 top-0 h-52 bg-gradient-to-b from-[#07080d] via-[#07080d]/40 to-transparent" />
          <div className="relative pt-24 text-center md:pt-28">
            <span className="text-[11px] font-bold tracking-[0.3em] text-[#d4a541]">وضع العرض الحر</span>
            <h2 className="mt-2 text-3xl font-extrabold text-[#f5f0e8] md:text-5xl">
              الموديل <span className="text-gradient-gold">بين يديك.</span>
            </h2>
          </div>

          <div className="absolute inset-x-0 bottom-0 pb-7 md:pb-9">
            <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-[#07080d] via-[#07080d]/70 to-transparent" />
            <div className="relative mx-auto flex max-w-3xl flex-col items-center gap-4 px-4">
              <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2">
                {PAINTS.map((p, i) => (
                  <button
                    key={p.en}
                    type="button"
                    onClick={() => selectPaint(i)}
                    aria-label={p.name}
                    className={`flex items-center gap-2 rounded-full border px-3 py-2 text-[11px] font-bold backdrop-blur-md transition-all duration-300 ${
                      i === paintIndex
                        ? 'border-[#d4a541] bg-[#d4a541]/15 text-[#f5f0e8]'
                        : 'border-white/10 bg-white/[0.04] text-[#f5f0e8]/60 hover:border-white/25 hover:text-[#f5f0e8]'
                    }`}
                  >
                    <span className="h-4 w-4 rounded-full ring-1 ring-white/30" style={{ background: p.hex }} />
                    {p.name}
                  </button>
                ))}
              </div>

              <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-5 text-[11px] font-medium text-[#f5f0e8]/40">
                <span className="flex items-center gap-1.5">
                  <MousePointer2 size={13} />
                  اسحب لتدوير الموديل
                </span>
                <button
                  type="button"
                  onClick={() => scrollToProgress(0)}
                  className="flex items-center gap-1.5 text-[#d4a541] transition-colors hover:text-[#e8c56d]"
                >
                  <RotateCcw size={13} />
                  أعد التجربة من البداية
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* scroll hint */}
        <div ref={hintRef} className="pointer-events-none absolute inset-x-0 bottom-2 z-20 flex justify-center md:bottom-6" style={{ opacity: 0 }}>
          <div className="flex flex-col items-center gap-1.5 text-[#f5f0e8]/45">
            <span className="text-[10px] font-medium tracking-[0.25em]">مرّر للأسفل</span>
            <ChevronDown size={16} className="animate-bounce" />
          </div>
        </div>

        {/* loading veil */}
        <div
          className={`pointer-events-none absolute inset-0 z-30 flex items-center justify-center bg-[#07080d] transition-opacity duration-700 ${
            loaded ? 'opacity-0' : 'opacity-100'
          }`}
        >
          <div className="flex flex-col items-center gap-4">
            <div className="h-[2px] w-36 overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-1/2 animate-pulse rounded-full bg-[#d4a541]" />
            </div>
            <span className="text-xs font-medium tracking-[0.25em] text-[#f5f0e8]/50">جاري تحميل السيارة…</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function SpecCard({
  spec,
  className,
}: {
  spec: (typeof SPECS)[number];
  className: string;
}) {
  const Icon = spec.icon;
  return (
    <div className={`absolute w-[190px] rounded-2xl border border-white/10 bg-[#0a0c12]/70 p-4 text-right backdrop-blur-md ${className}`}>
      <div className="flex items-center justify-between">
        <Icon size={15} className="text-[#d4a541]" />
        <span className="text-[9px] font-medium tracking-[0.2em] text-[#f5f0e8]/35">ONE:1</span>
      </div>
      <div className="mt-3 flex items-baseline justify-end gap-1.5">
        <span className="text-[11px] font-medium text-[#f5f0e8]/50">{spec.unit}</span>
        <span className="text-3xl font-extrabold leading-none text-[#f5f0e8]">{spec.value}</span>
      </div>
      <div className="mt-1.5 text-[11px] text-[#f5f0e8]/50">{spec.label}</div>
    </div>
  );
}
