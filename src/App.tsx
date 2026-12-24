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

export default function App() {
  const [selectedMachine, setSelectedMachine] = useState('INAC 3 Spec Maruti Esteem');
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [showIntro, setShowIntro] = useState(true);
  const [navLogoHidden, setNavLogoHidden] = useState(true);

  useEffect(() => {
    clearLegacyStorage();
  }, []);

  // Log 1 anonymous visit per browser session (safe under StrictMode & tab refreshes)
  useEffect(() => {
    try {
      if (sessionStorage.getItem('trimoorty_visit_logged')) return;
      sessionStorage.setItem('trimoorty_visit_logged', '1');
      let visitorId = localStorage.getItem('trimoorty_anon_vid');
      if (!visitorId) {
        visitorId =
          typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
            ? crypto.randomUUID()
            : `v-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
        localStorage.setItem('trimoorty_anon_vid', visitorId);
      }
      fetch('/api/analytics/visit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ visitorId }),
        keepalive: true,
      }).catch(() => {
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

  // Hydrate published edits from server so all site visitors see admin updates
  useEffect(() => {
    let cancelled = false;
    fetch('/api/content')
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            ok?: boolean;
            content?: {
              milestones?: SeasonMilestoneEntry[] | null;
              fleet?: RaceMachine[] | null;
              records?: OrbitalDialStep[] | null;
              about?: AboutContent | null;
            };
          } | null
        ) => {
          if (cancelled || !data?.ok || !data.content) return;
          if (Array.isArray(data.content.milestones) && data.content.milestones.length > 0) {
            setMilestones(data.content.milestones);
          }
          if (Array.isArray(data.content.fleet) && data.content.fleet.length > 0) {
            setFleet(data.content.fleet);
          }
          if (Array.isArray(data.content.records) && data.content.records.length > 0) {
            setDialSteps(data.content.records);
          }
          if (data.content.about && typeof data.content.about === 'object') {
            setAboutContent(data.content.about);
          }
        }
      )
      .catch(() => {
        // Fall back to local/default bundled data if server is unavailable
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handlePersistContent = useCallback(
    async (
      patch: {
        milestones?: SeasonMilestoneEntry[];
        fleet?: RaceMachine[];
        records?: OrbitalDialStep[];
        about?: AboutContent;
      },
      token: string | null
    ): Promise<{ ok: boolean; error?: string }> => {
      if (!token) return { ok: false, error: 'Sign in required to publish changes.' };
      try {
        const res = await fetch('/api/admin/content', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(patch),
        });
        const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
        if (!res.ok || !data.ok) {
          return { ok: false, error: data.error || 'Could not publish changes.' };
        }
        return { ok: true };
      } catch {
        return { ok: false, error: 'Unable to reach server to publish changes.' };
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
          onPersistContent={handlePersistContent}
        />
      </div>
    </MotionConfig>
  );
}
