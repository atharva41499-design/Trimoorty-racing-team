import { useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { ThreeSpeedScene } from './components/ThreeSpeedScene';
import { TopBar } from './components/TopBar';
import { HeroSection } from './components/HeroSection';
import { ProgramsSection } from './components/ProgramsSection';
import { PedigreeSection } from './components/PedigreeSection';
import { MilestonesSection } from './components/MilestonesSection';
import { TeamEngineeringSection } from './components/TeamEngineeringSection';
import { RevDSection } from './components/RevDSection';
import { BookingConfigurator } from './components/BookingConfigurator';
import { Footer } from './components/Footer';
import { AdminDashboard } from './components/AdminDashboard';
import { FLEET_MACHINES, type RaceMachine } from './data/fleetData';
import {
  clearLegacyStorage,
  INITIAL_ABOUT_CONTENT,
  INITIAL_DIAL_STEPS,
  INITIAL_MILESTONES,
  loadAboutFromStorage,
  loadDialStepsFromStorage,
  loadFleetFromStorage,
  loadMilestonesFromStorage,
  STORAGE_KEYS,
  type AboutContent,
  type OrbitalDialStep,
  type SeasonMilestoneEntry,
} from './data/siteContent';

export default function App() {
  const [selectedMachine, setSelectedMachine] = useState('INAC 3 Spec Maruti Esteem');
  const [isAdminOpen, setIsAdminOpen] = useState(false);

  useEffect(() => {
    clearLegacyStorage();
  }, []);

  const [fleet, setFleet] = useState<RaceMachine[]>(loadFleetFromStorage);
  const [milestones, setMilestones] = useState<SeasonMilestoneEntry[]>(loadMilestonesFromStorage);
  const [aboutContent, setAboutContent] = useState<AboutContent>(loadAboutFromStorage);
  const [dialSteps, setDialSteps] = useState<OrbitalDialStep[]>(loadDialStepsFromStorage);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.fleet, JSON.stringify(fleet));
    } catch {
      // Ignore quota errors
    }
  }, [fleet]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.milestones, JSON.stringify(milestones));
    } catch {
      // Ignore quota errors
    }
  }, [milestones]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.about, JSON.stringify(aboutContent));
    } catch {
      // Ignore quota errors
    }
  }, [aboutContent]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.dialSteps, JSON.stringify(dialSteps));
    } catch {
      // Ignore quota errors
    }
  }, [dialSteps]);

  const handleResetAll = () => {
    setFleet(FLEET_MACHINES);
    setMilestones(INITIAL_MILESTONES);
    setAboutContent(INITIAL_ABOUT_CONTENT);
    setDialSteps(INITIAL_DIAL_STEPS);
  };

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
          <TopBar
            onBookClick={() => scrollToSection('contact')}
            onAdminClick={() => setIsAdminOpen(true)}
          />
          <main>
            <HeroSection
              fleetMachines={fleet}
              onViewMilestones={() => scrollToSection('milestones')}
              onSelectMachineForBooking={handleSelectMachineForBooking}
              onConfigureSeat={() => scrollToSection('contact')}
            />
            <MilestonesSection milestones={milestones} />
            <PedigreeSection dialSteps={dialSteps} />
            <ProgramsSection />
            <TeamEngineeringSection about={aboutContent} />
            <RevDSection />
            <BookingConfigurator
              preselectedMachine={selectedMachine}
              fleetOptions={fleet.map((m) => m.bookingOption || m.name)}
            />
          </main>
          <Footer />
        </div>

        <AdminDashboard
          isOpen={isAdminOpen}
          onClose={() => setIsAdminOpen(false)}
          fleetMachines={fleet}
          onUpdateFleet={setFleet}
          milestones={milestones}
          onUpdateMilestones={setMilestones}
          dialSteps={dialSteps}
          onUpdateDialSteps={setDialSteps}
          aboutContent={aboutContent}
          onUpdateAbout={setAboutContent}
          onResetAll={handleResetAll}
        />
      </div>
    </MotionConfig>
  );
}
