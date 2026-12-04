import { useState } from 'react';
import { MotionConfig } from 'motion/react';
import { TopBar } from './components/TopBar';
import { HeroSection } from './components/HeroSection';
import { FleetShowcase } from './components/FleetShowcase';
import { ProgramsSection } from './components/ProgramsSection';
import { PedigreeSection } from './components/PedigreeSection';
import { TeamEngineeringSection } from './components/TeamEngineeringSection';
import { BookingConfigurator } from './components/BookingConfigurator';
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
      <div className="min-h-screen bg-[#F7F6F2] text-[#111113]">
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
          <BookingConfigurator preselectedMachine={selectedMachine} />
        </main>
        <Footer />
      </div>
    </MotionConfig>
  );
}
