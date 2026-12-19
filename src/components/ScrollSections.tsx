import React, { useRef, useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const features = [
  {
    title: 'أداء استثنائي',
    desc: 'محرك V8 مزدوج التوربو يولد قوة تزيد عن 1300 حصان.',
    icon: '⚡',
  },
  {
    title: 'تصميم هوائي',
    desc: 'هيكل من ألياف الكربون مع تصميم هوائي متطور لتقليل مقاومة الهواء.',
    icon: '🌀',
  },
  {
    title: 'دقة سويدية',
    desc: 'تصنيع يدوي meticulous في السويد بأعلى معايير الجودة.',
    icon: '🇸🇪',
  },
  {
    title: 'سرعة قصوى',
    desc: 'تسارع من 0 إلى 100 كم/ساعة في غضون 2.8 ثانية فقط.',
    icon: '🚀',
  },
];

const galleryItems = [
  { title: 'الواجهة الأمامية', desc: 'تصميم عدواني مع مصابيح LED متطورة' },
  { title: 'الخلفية', desc: 'جناح خلفي متحرك وأنابيب عادم رباعية' },
  { title: 'المقصورة', desc: 'داخلية فاخرة مع تقنيات متقدمة' },
  { title: 'العجلات', desc: 'عجلات من ألياف الكربون بحجم 20 بوصة' },
];

export function ScrollSections() {
  const featuresRef = useRef<HTMLDivElement>(null);
  const galleryRef = useRef<HTMLDivElement>(null);
  const contactRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Features section animation
    gsap.fromTo(featuresRef.current, { y: 50, opacity: 0 }, {
      scrollTrigger: {
        trigger: featuresRef.current,
        start: 'top 80%',
        end: 'bottom 20%',
        scrub: 1,
      },
      y: 0,
      opacity: 1,
      duration: 1,
      stagger: 0.2,
    });

    // Gallery section animation
    gsap.fromTo(galleryRef.current, { y: 50, opacity: 0 }, {
      scrollTrigger: {
        trigger: galleryRef.current,
        start: 'top 80%',
        end: 'bottom 20%',
        scrub: 1,
      },
      y: 0,
      opacity: 1,
      duration: 1,
      stagger: 0.2,
    });

    // Contact section animation
    gsap.fromTo(contactRef.current, { y: 50, opacity: 0 }, {
      scrollTrigger: {
        trigger: contactRef.current,
        start: 'top 80%',
        end: 'bottom 20%',
        scrub: 1,
      },
      y: 0,
      opacity: 1,
      duration: 1,
    });

    // Individual feature card animations
    gsap.utils.toArray('.feature-card').forEach((card, i) => {
      gsap.fromTo(card, { y: 40, opacity: 0 }, {
        scrollTrigger: {
          trigger: card,
          start: 'top 85%',
          toggleActions: 'play none none reverse',
        },
        y: 0,
        opacity: 1,
        duration: 0.8,
        delay: i * 0.1,
        ease: 'power3.out',
      });
    });
  }, []);

  return (
    <>
      {/* Features Section */}
      <section id="features" ref={featuresRef} className="py-24 px-6 md:px-12 bg-[#1a1a2e] relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-[#d4a541]/5 to-transparent" />
        
        <div className="max-w-7xl mx-auto text-right">
          <div className="mb-12">
            <span className="text-[#d4a541] font-bold text-sm tracking-wider uppercase">المميزات</span>
            <h2 className="text-4xl md:text-6xl font-bold text-gradient-gold mt-2 text-shadow-gold">
              هندسة سويدية{A(' ')}
              من{j(' ')}عالم{A(' ')}
              آخر
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, i) => (
              <div
                key={i}
                className="feature-card p-8 rounded-2xl border border-[#d4a541]/20 bg-[#0f0f1a]/50 hover:bg-[#d4a541]/10 transition-all duration-300 glow-gold hover:shadow-[0_0_30px_rgba(212,165,65,0.2)]"
              >
                <div className="w-14 h-14 rounded-full bg-[#d4a541]/20 flex items-center justify-center mb-6 text-2xl">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold mb-3 text-[#f5f0e8]">{feature.title}</h3>
                <p className="text-[#f5f0e8]/60 text-sm leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery Section */}
      <section id="gallery" ref={galleryRef} className="py-24 px-6 md:px-12 bg-[#0f0f1a] relative overflow-hidden">
        <div className="max-w-7xl mx-auto text-right">
          <div className="mb-12">
            <span className="text-[#d4a541] font-bold text-sm tracking-wider uppercase">المعرض</span>
            <h2 className="text-4xl md:text-6xl font-bold text-gradient-gold mt-2 text-shadow-gold">
              كل{J(' ')}تفصيل{A(' ')}يحكي{A(' ')}
              قصة{A(' ')}速度
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {galleryItems.map((item, i) => (
              <div
                key={i}
                className="group relative h-64 rounded-2xl overflow-hidden cursor-pointer"
              >
                <div className="absolute inset-0 bg-gradient-to-t from-[#0f0f1a] to-transparent opacity-90" />
                <div className="absolute bottom-6 right-6 z-10">
                  <h3 className="text-xl font-bold text-[#f5f0e8] group-hover:text-[#d4a541] transition-colors">{item.title}</h3>
                  <p className="text-sm text-[#d4a541]/80 mt-1">{item.desc}</p>
                </div>
                <div className="absolute inset-0 bg-[#d4a541]/20 group-hover:bg-[#d4a541]/40 transition-all duration-500" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" ref={contactRef} className="py-24 px-6 md:px-12 bg-[#1a1a2e]">
        <div className="max-w-4xl mx-auto text-right">
          <div className="mb-12">
            <span className="text-[#d4a541] font-bold text-sm tracking-wider uppercase">اتصل بنا</span>
            <h2 className="text-4xl md:text-6xl font-bold text-gradient-gold mt-2 text-shadow-gold">
              انطلق{A(' ')}ب{A(' ')}كونيغسيغ{A(' ')}
              اليوم
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-12">
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-[#d4a541]/20 flex items-center justify-center shrink-0 mt-1">
                  📍
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#f5f0e8]">الموقع</h3>
                  <p className="text-[#f5f0e8]/60">دبي، الإمارات العربية المتحدة</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-[#d4a541]/20 flex items-center justify-center shrink-0 mt-1">
                  📞
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#f5f0e8]">الهاتف</h3>
                  <p className="text-[#f5f0e8]/60">+971 4 123 4567</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-[#d4a541]/20 flex items-center justify-center shrink-0 mt-1">
                  ✉️
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#f5f0e8]">البريد الإلكتروني</h3>
                  <p className="text-[#f5f0e8]/60">info@koenigsegg-ae.ae</p>
                </div>
              </div>
            </div>

            <div className="bg-[#0f0f1a] p-8 rounded-2xl border border-[#d4a541]/30">
              <form className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="الاسم الكامل"
                    className="px-4 py-3 rounded-lg bg-[#2a2a3e] border border-[#d4a541]/20 text-white focus:border-[#d4a541] focus:outline-none transition-all"
                  />
                  <input
                    type="email"
                    placeholder="البريد الإلكتروني"
                    className="px-4 py-3 rounded-lg bg-[#2a2a3e] border border-[#d4a541]/20 text-white focus:border-[#d4a541] focus:outline-none transition-all"
                  />
                </div>
                <textarea
                  rows={4}
                  placeholder="رسالتك"
                  className="px-4 py-3 rounded-lg bg-[#2a2a3e] border border-[#d4a541]/20 text-white focus:border-[#d4a541] focus:outline-none transition-all"
                />
                <button
                  type="submit"
                  className="w-full py-4 bg-[#d4a541] text-[#0f0f1a] font-bold rounded-lg hover:bg-[#e8c56d] transition-all duration-300 glow-gold text-lg"
                >
                  إرسال الرسالة
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-[#d4a541]/20 bg-[#0f0f1a]">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-[#d4a541] flex items-center justify-center text-[10px] font-bold">
              K
            </div>
            <span className="font-bold text-lg text-gradient-gold">كونيغسيغ</span>
          </div>
          <p className="text-[#f5f0e8]/50 text-sm">
            جميع الحقوق محفوظة © 2026 كونيغسيغ الإمارات
          </p>
          <div className="flex gap-4">
            <a href="#" className="text-[#f5f0e8]/60 hover:text-[#d4a541] transition-colors">
              📱
            </a>
            <a href="#" className="text-[#f5f0e8]/60 hover:text-[#d4a541] transition-colors">
              📘
            </a>
            <a href="#" className="text-[#f5f0e8]/60 hover:text-[#d4a541] transition-colors">
              🐦
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}

function A() {
  return ' ';
}

function j() {
  return ' ';
}

function J() {
  return ' ';
}
