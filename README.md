# CAR_PAGE

صفحة هبوط سينمائية لسيارة **Koenigsegg One:1** داخل جراج داكن، بتجربة **Scroll-driven** بالكامل بـ Three.js / React Three Fiber: الكاميرا بتعمل Zoom Out على الجراج كله، ثم Zoom In لحد ما تدخل جوه العربية، ثم Zoom Out تاني مع تغيير لون الطلاء، وفي الآخر الموديل يفضل لوحده تتحكم فيه بالسحب وتغيّر ألوانه من الأزرار.

## مراحل التمرير

| المرحلة | نسبة التمرير | اللي بيحصل |
| --- | --- | --- |
| Intro | 0 – 0.16 | العربية واقفة في الباي + العنوان ولوحة حالة الجراج وزر "ابدأ الجولة" |
| Overview | 0.16 – 0.34 | Zoom Out لأوسع لقطة (الـ Lot كله) والعربية بتلف لفة كاملة على مسارها |
| Showcase | 0.34 – 0.64 | الكاميرا تقرب + كروت المواصفات + العربية بتتحرك يمين وشمال وبتعرض شكلها |
| Interior | 0.64 – 0.79 | Zoom In لحد الكبوت/الزجاج مع شفافية للزجاج وفلاش سينمائي |
| Color | 0.79 – 0.93 | Zoom Out + ظهور الـ Showroom الدائري + تغيّر لون العربية أوتوماتيك |
| Configurator | 0.93 – 1 | الموديل لوحده: سحب للدوران (OrbitControls) + 6 أزرار ألوان + إعادة التجربة |

## التشغيل

```bash
npm install
npm run dev
```

وبعدين افتح `http://localhost:5173`.

```bash
npm run build     # build للإنتاج (tsc -b && vite build)
npm run lint      # oxlint
npm run preview   # معاينة الـ build
```

## التقنيات

- React 19 + TypeScript + Vite
- Tailwind CSS v4 (واجهة عربية RTL بخط Tajawal وهوية ذهبي `#d4a541` على داكن)
- Three.js + `@react-three/fiber` + `@react-three/drei`
- GSAP + ScrollTrigger
- lucide-react

## هيكل المشروع

```
public/
  assets/
    koenigsegg.glb     # موديل العربية
    scene01_ref.mp4
    uploads_files_2792345_Koenigsegg.fbx
src/
  App.tsx
  components/
    HeroGarage.tsx     # قسم الهيرو الطويل (620dvh) + الـ overlays + أزرار الألوان
    GarageScene.tsx    # مشهد Three.js: الجراج، المسار، العربية، الكاميرا، OrbitControls
    Navigation.tsx
    ScrollSections.tsx # أقسام المميزات/المعرض/اتصل بنا بعد الهيرو
    Koenigsegg3D.tsx
  index.css
```

## ملاحظات

- كل الحركة مدفوعة بالـ Scroll (مش بمؤقت) فبتفضل ثابتة في أي نقطة توقف فيها.
- التجربة متظبطة للديسكتوب والموبايل (توسيع الـ FOV وتغيير ترتيب الكروت على الشاشات الصغيرة).
- الموديل بيتحمّل من `public/assets/koenigsegg.glb`.
