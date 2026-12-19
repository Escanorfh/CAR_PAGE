import { Suspense } from 'react';
import './App.css';
import { HeroGarage } from './components/HeroGarage';
import { Koenigsegg3D } from './components/Koenigsegg3D';
import { ScrollSections } from './components/ScrollSections';
import { Navigation } from './components/Navigation';

function App() {
  return (
    <div className="min-h-screen bg-[#0f0f1a] text-[#f5f0e8] arabic-text selection:bg-[#d4a541]/30 selection:text-white">
      <Navigation />
      <HeroGarage />
      <Suspense fallback={<div className="h-screen flex items-center justify-center">Loading model...</div>}>
        <Koenigsegg3D />
      </Suspense>
      <ScrollSections />
    </div>
  );
}

export default App;
