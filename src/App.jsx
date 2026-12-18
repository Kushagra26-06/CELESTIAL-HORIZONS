import { useState, useEffect, useCallback } from 'react';
import { AnimatePresence } from 'framer-motion';
import Navbar from './components/Navbar/Navbar';
import LiveSpaceBackground from './components/Background/LiveSpaceBackground';
import FormationOverlay from './components/Common/FormationOverlay';
import HeroSection from './components/Hero/HeroSection';
import ConstellationsSection from './components/Constellations/ConstellationsSection';
import StarsBehindSection from './components/StarsBehind/StarsBehindSection';
import MeetStarsSection from './components/MeetStars/MeetStarsSection';
import StarAnatomySection from './components/StarAnatomy/StarAnatomySection';
import ZodiacSection from './components/Zodiac/ZodiacSection';
import DeepSpaceSection from './components/DeepSpace/DeepSpaceSection';
import SkyExplorerSection from './components/SkyExplorer/SkyExplorerSection';

const VALID_PAGES = [
  'hero',
  'constellations',
  'stars-behind',
  'stars',
  'star-anatomy',
  'zodiac',
  'deep-space',
  'sky-explorer',
];

function getInitialPage() {
  const hash = window.location.hash.replace('#', '');
  return VALID_PAGES.includes(hash) ? hash : 'hero';
}

export default function App() {
  const [currentPage, setCurrentPage] = useState(getInitialPage);
  const [formationTarget, setFormationTarget] = useState(null);

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      if (VALID_PAGES.includes(hash)) {
        setCurrentPage(hash);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (pageId) => {
    setCurrentPage(pageId);
    window.location.hash = pageId;
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handlePlayFormation = useCallback((target) => {
    setFormationTarget(target);
  }, []);

  const handleCompleteFormation = useCallback(() => {
    setFormationTarget(null);
  }, []);

  const isForming = Boolean(formationTarget);

  return (
    <div className="app-root">
      <LiveSpaceBackground />

      {!isForming && (
        <>
          <Navbar currentPage={currentPage} onNavigate={navigate} />
          <main style={{ position: 'relative', zIndex: 1 }}>
            {currentPage === 'hero' && (
              <HeroSection onBeginExploring={() => navigate('constellations')} />
            )}
            {currentPage === 'constellations' && (
              <ConstellationsSection onPlayFormation={handlePlayFormation} />
            )}
            {currentPage === 'stars-behind' && (
              <StarsBehindSection onPlayFormation={handlePlayFormation} />
            )}
            {currentPage === 'stars' && <MeetStarsSection />}
            {currentPage === 'star-anatomy' && (
              <StarAnatomySection onPlayFormation={handlePlayFormation} />
            )}
            {currentPage === 'zodiac' && (
              <ZodiacSection onPlayFormation={handlePlayFormation} />
            )}
            {currentPage === 'deep-space' && (
              <DeepSpaceSection onPlayFormation={handlePlayFormation} />
            )}
            {currentPage === 'sky-explorer' && <SkyExplorerSection />}
          </main>
        </>
      )}

      <AnimatePresence>
        {isForming && (
          <FormationOverlay
            target={formationTarget}
            onComplete={handleCompleteFormation}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
