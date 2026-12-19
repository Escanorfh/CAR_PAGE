import { useRef, useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function Navigation() {
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.from(navRef.current, {
      y: -50,
      opacity: 0,
      duration: 0.8,
      ease: 'power3.out',
    });

    gsap.to(navRef.current, {
      scrollTrigger: {
        trigger: '#hero-section',
        start: 'top top',
        end: 'bottom top',
        scrub: true,
      },
      backgroundColor: 'rgba(15, 15, 26, 0.98)',
      backdropFilter: 'blur(12px)',
      duration: 0.3,
    });
  }, []);

  const navLinks = [
    { label: 'الرئيسية', href: '#hero-section' },
    { label: 'الموديل', href: '#model-section' },
    { label: 'المميزات', href: '#features' },
    { label: 'المعرض', href: '#gallery' },
    { label: 'اتصل بنا', href: '#contact' },
  ];

  return (
    <nav
      ref={navRef}
      className="fixed top-0 right-0 left-0 z-50 h-20 border-b border-[#d4a541]/20 bg-[#0f0f1a]/80 backdrop-blur-md"
    >
      <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between">
        <div className="flex items-center gap-2 cursor-pointer">
          <div className="w-8 h-8 rounded bg-gradient-to-br from-[#d4a541] to-[#b8860b] glow-gold flex items-center justify-center">
            <span className="text-xs font-bold text-white">K</span>
          </div>
          <span className="font-bold text-xl tracking-tight text-gradient-gold">
            كونيغسيغ
          </span>
        </div>

        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="text-sm font-medium text-[#f5f0e8]/80 hover:text-[#d4a541] transition-colors duration-300 px-4 py-2 rounded-lg hover:bg-[#d4a541]/10"
            >
              {link.label}
            </a>
          ))}
        </div>

        <button className="hidden md:block px-6 py-2.5 bg-[#d4a541] text-[#0f0f1a] font-bold rounded-lg hover:bg-[#e8c56d] transition-all duration-300 glow-gold">
          حجز تجربة قيادة
        </button>

        <button className="md:hidden p-2 text-[#f5f0e8]/80 hover:text-[#d4a541]">
          ☰
        </button>
      </div>
    </nav>
  );
}
