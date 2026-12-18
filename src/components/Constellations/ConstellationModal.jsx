import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, MapPin, Sparkles, BookOpen, Play } from 'lucide-react';
import RealisticConstellationMap from '../Common/RealisticConstellationMap';
import { useMotionPreference } from '../../hooks/useMotionPreference';

export default function ConstellationModal({
  constellation,
  onClose,
  onPlayFormation,
}) {
  const { prefersReducedMotion } = useMotionPreference();
  const [selectedStarIdx, setSelectedStarIdx] = useState(null);

  useEffect(() => {
    setSelectedStarIdx(null);
  }, [constellation?.id]);

  useEffect(() => {
    if (!constellation) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [constellation, onClose]);

  const activeStar =
    constellation && selectedStarIdx !== null
      ? constellation.stars[selectedStarIdx]
      : null;

  return (
    <AnimatePresence>
      {constellation && (
        <motion.div
          className="constellation-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="constellation-modal glass-panel"
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-constellation-title"
          >
            <button
              type="button"
              className="modal-close-btn"
              onClick={onClose}
              aria-label="Close constellation details"
            >
              <X size={20} />
            </button>

            <div className="modal-grid">
              <div className="modal-map-pane">
                <div className="modal-svg">
                  <RealisticConstellationMap
                    stars={constellation.stars}
                    lines={constellation.lines}
                    seedKey={constellation.id}
                    animateFormation={false}
                    activeStarIndex={selectedStarIdx}
                    onSelectStar={setSelectedStarIdx}
                    showLabels={true}
                    interactive={true}
                    prefersReducedMotion={prefersReducedMotion}
                  />
                </div>
                <div className="modal-map-footer">
                  <span className="modal-source">Source: {constellation.source}</span>
                  <button
                    type="button"
                    className="formation-process-btn"
                    onClick={() =>
                      onPlayFormation({
                        name: constellation.name,
                        stars: constellation.stars,
                        lines: constellation.lines,
                        seedKey: constellation.id,
                        activeStarIndex: selectedStarIdx,
                      })
                    }
                  >
                    <Play size={13} fill="currentColor" /> Formation Process
                  </button>
                </div>
              </div>

              <div className="modal-info-pane">
                <p className="modal-kicker">{constellation.latinName}</p>
                <h2 id="modal-constellation-title">{constellation.name}</h2>

                <div className="modal-meta-row">
                  <span>
                    <MapPin size={14} /> {constellation.skyLocation}
                  </span>
                  <span>Best Viewed: {constellation.bestViewed}</span>
                </div>

                <div className="modal-block">
                  <h4>
                    <BookOpen size={15} /> History & Mythology
                  </h4>
                  <p>{constellation.mythology}</p>
                </div>

                <div className="modal-block">
                  <h4>
                    <Sparkles size={15} /> Astronomical Facts
                  </h4>
                  <ul>
                    {constellation.astronomicalFacts.map((fact, idx) => (
                      <li key={idx}>{fact}</li>
                    ))}
                  </ul>
                </div>

                <div className="modal-block">
                  <h4>Notable Stars</h4>
                  <div className="modal-star-chips">
                    {constellation.stars.map((star, idx) => (
                      <button
                        key={star.name}
                        type="button"
                        className={`star-chip star-chip-btn ${
                          selectedStarIdx === idx ? 'is-active' : ''
                        }`}
                        onClick={() => setSelectedStarIdx(idx)}
                      >
                        <span
                          className="star-chip-dot"
                          style={{ backgroundColor: star.colorHex }}
                        />
                        {star.name}
                      </button>
                    ))}
                  </div>

                  {activeStar && (
                    <div className="modal-star-detail">
                      <div className="modal-star-detail-head">
                        <strong>{activeStar.name}</strong>
                        <span>
                          {activeStar.distance} • {activeStar.temperature} •{' '}
                          {activeStar.spectralClass}
                        </span>
                      </div>
                      <p>{activeStar.fact}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
