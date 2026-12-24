import { useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { ThreeSpeedScene } from './components/ThreeSpeedScene';
import { TopBar } from './components/TopBar';
import { LogoIntro } from './components/LogoIntro';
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
import {
  fetchPublishedContent,
  publishSiteContent,
  recordSiteVisit,
} from './services/firestoreService';

export default function App() {
  const [selectedMachine, setSelectedMachine] = useState('INAC 3 Spec Maruti Esteem');
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [showIntro, setShowIntro] = useState(true);
  const [navLogoHidden, setNavLogoHidden] = useState(true);

  useEffect(() => {
    clearLegacyStorage();
  }, []);

  // Log 1 anonymous visit per browser session in Firestore (safe under StrictMode & tab refreshes)
  useEffect(() => {
    try {
      if (sessionStorage.getItem('trimoorty_visit_logged')) return;
      sessionStorage.setItem('trimoorty_visit_logged', '1');
      let visitorId = localStorage.getItem('trimoorty_anon_vid');
      let isFirstVisit = false;
      if (!visitorId) {
        isFirstVisit = true;
        visitorId =
          typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
            ? crypto.randomUUID().replace(/-/g, '')
            : `v${Date.now()}${Math.random().toString(36).slice(2, 10)}`;
        localStorage.setItem('trimoorty_anon_vid', visitorId);
      }
      recordSiteVisit(visitorId, isFirstVisit).catch(() => {
        // Non-blocking analytics ping
      });
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const [fleet, setFleet] = useState<RaceMachine[]>(loadFleetFromStorage);
  const [milestones, setMilestones] = useState<SeasonMilestoneEntry[]>(loadMilestonesFromStorage);
  const [aboutContent, setAboutContent] = useState<AboutContent>(loadAboutFromStorage);
  const [dialSteps, setDialSteps] = useState<OrbitalDialStep[]>(loadDialStepsFromStorage);

  // Hydrate published edits from Firestore so all visitors (including on Vercel) see live updates
  useEffect(() => {
    let cancelled = false;
    fetchPublishedContent()
      .then((content) => {
        if (cancelled) return;
        if (content.milestones && content.milestones.length > 0) {
          setMilestones(content.milestones);
        }
        if (content.fleet && content.fleet.length > 0) {
          setFleet(content.fleet);
        }
        if (content.records && content.records.length > 0) {
          setDialSteps(content.records);
        }
        if (content.about) {
          setAboutContent(content.about);
        }
      })
      .catch(() => {
        // Fall back to local/default bundled data if Firestore is temporarily unreachable
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handlePersistContent = useCallback(
    async (patch: {
      milestones?: SeasonMilestoneEntry[];
      fleet?: RaceMachine[];
      records?: OrbitalDialStep[];
      about?: AboutContent;
    }): Promise<{ ok: boolean; error?: string }> => {
      try {
        await publishSiteContent(patch);
        return { ok: true };
      } catch (error) {
        const msg =
          error instanceof Error ? error.message : 'Unable to publish changes to Firestore.';
        return {
          ok: false,
          error: msg.includes('too much embedded photo data')
            ? msg
            : 'Unable to publish changes. Check your admin sign-in and try again.',
        };
      }
    },
    []
  );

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

        {showIntro && (
          <LogoIntro
            onLand={() => setNavLogoHidden(false)}
            onComplete={() => {
              setNavLogoHidden(false);
              setShowIntro(false);
            }}
          />
        )}

        <div className="relative z-10">
          <TopBar
            onBookClick={() => scrollToSection('contact')}
            onAdminClick={() => setIsAdminOpen(true)}
            introActive={navLogoHidden}
          />
          <main>
            <MilestonesSection milestones={milestones} />
            <TeamEngineeringSection about={aboutContent} />
            <PedigreeSection dialSteps={dialSteps} />
            <ProgramsSection />
            <HeroSection
              fleetMachines={fleet}
              onViewMilestones={() => scrollToSection('milestones')}
              onSelectMachineForBooking={handleSelectMachineForBooking}
              onConfigureSeat={() => scrollToSection('contact')}
            />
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
          onPersistContent={handlePersistContent}
        />
      </div>
    </MotionConfig>
  );
}
