import React from 'react';

export function Koenigsegg3D() {
  return (
    <section id="model-section" className="relative h-[100vh] w-full overflow-hidden bg-[#0f0f1a]">
      <div className="absolute inset-0 w-full h-full bg-gradient-to-b from-[#0a0a0f] to-[#1a1a2e]">
        {/* GLB placeholder - actual model loads via Three.js */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center text-white">
            <h2 className="text-4xl font-bold text-gradient-gold mb-4">
              كونيغسيغ
            </h2>
            <p className="text-[#f5f0e8]/60 text-lg mb-6">
              نموذج ثلاثي الأبعاد
            </p>
          </div>
        </div>
      </div>
      <div className="relative z-10 flex flex-col justify-between p-8 md:p-16 pointer-events-none">
        <div className="pointer-events-auto mb-4">
          <span className="px-4 py-2 rounded-full border border-[#d4a541]/30 bg-[#1a1a2e]/80 text-[#d4a541] text-xs font-medium backdrop-blur-sm">
            نموذج ثلاثي الأبعاد تفاعلي
          </span>
        </div>
        <div className="text-right max-w-md">
          <h2 className="text-3xl md:text-5xl font-bold text-gradient-gold mb-4">
            كونيغسيغ Agera R
          </h2>
          <p className="text-[#f5f0e8]/60 text-lg mb-6 font-medium leading-relaxed">
            سيارة خارقة سويدية مصنوعة من ألياف الكربون، snel بلا حدود
          </p>
        </div>
        <div className="scroll-indicator text-[#d4a541]/60 text-sm animate-bounce">
          استمر بالتمرير
        </div>
      </div>
    </section>
  );
}

export default Koenigsegg3D;
