import { useState } from 'react';
import { MotionConfig } from 'motion/react';
import { ThreeSpeedScene } from './components/ThreeSpeedScene';
import { TopBar } from './components/TopBar';
import { HeroSection } from './components/HeroSection';
import { FleetShowcase } from './components/FleetShowcase';
import { ProgramsSection } from './components/ProgramsSection';
import { PedigreeSection } from './components/PedigreeSection';
import { TeamEngineeringSection } from './components/TeamEngineeringSection';
import { BookingConfigurator } from './components/BookingConfigurator';
import { RevDSection } from './components/RevDSection';
import { Footer } from './components/Footer';

export default function App() {
  const [selectedMachine, setSelectedMachine] = useState('INAC 3 Spec Maruti Esteem');

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectMachineForBooking = (machineName: string) => {
    setSelectedMachine(machineName);
    scrollToSection('contact');
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-[#050507] text-[#F4F4F6]">
        {/* Persistent Three.js 3D WebGL Motorsport Backdrop */}
        <ThreeSpeedScene />

        <div className="relative z-10">
          <TopBar onBookClick={() => scrollToSection('contact')} />
          <main>
            <HeroSection
              onExploreFleet={() => scrollToSection('fleet')}
              onConfigureSeat={() => scrollToSection('contact')}
            />
            <FleetShowcase onSelectMachineForBooking={handleSelectMachineForBooking} />
            <ProgramsSection />
            <PedigreeSection />
            <TeamEngineeringSection />
            <RevDSection />
            <BookingConfigurator preselectedMachine={selectedMachine} />
          </main>
          <Footer />
        </div>
      </div>
    </MotionConfig>
  );
}
