import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play } from 'lucide-react';
import { CONSTELLATIONS } from '../../data/constellations';
import { useMotionPreference } from '../../hooks/useMotionPreference';
import RealisticConstellationMap from '../Common/RealisticConstellationMap';
import './StarsBehindSection.css';

export default function StarsBehindSection({ onPlayFormation }) {
  const [selectedConstellationId, setSelectedConstellationId] = useState(
    CONSTELLATIONS[0].id
  );
  const [selectedStarIndex, setSelectedStarIndex] = useState(0);
  const { prefersReducedMotion } = useMotionPreference();

  const activeConstellation =
    CONSTELLATIONS.find((c) => c.id === selectedConstellationId) ||
    CONSTELLATIONS[0];
  const activeStar =
    activeConstellation.stars[selectedStarIndex] ||
    activeConstellation.stars[0];

  const handleConstellationChange = (id) => {
    setSelectedConstellationId(id);
    setSelectedStarIndex(0);
  };

  return (
    <section id="stars-behind" className="section-shell stars-behind-section">
      <div className="section-header">
        <p className="section-kicker">03 — STORIES BEHIND THE STARS</p>
        <h2 className="section-title">Anatomy of a Constellation</h2>
        <p className="section-lead">
          Select a constellation and inspect any of its stars, or launch the
          full-sky Formation Process to watch it assemble across the cosmos.
        </p>
      </div>

      {/* Constellation Selector Pills */}
      <div className="constellation-tabs" role="tablist" aria-label="Select constellation">
        {CONSTELLATIONS.map((c) => (
          <button
            key={c.id}
            type="button"
            role="tab"
            aria-selected={c.id === activeConstellation.id}
            className={`constellation-tab ${
              c.id === activeConstellation.id ? 'is-active' : ''
            }`}
            onClick={() => handleConstellationChange(c.id)}
          >
            {c.name}
          </button>
        ))}
      </div>

      {/* Interactive Explorer Grid */}
      <div className="stars-behind-grid glass-panel">
        {/* Left: Static Realistic Star Map + Green Formation Process Button */}
        <div className="stars-behind-map-wrap">
          <div className="stars-behind-map">
            <RealisticConstellationMap
              stars={activeConstellation.stars}
              lines={activeConstellation.lines}
              seedKey={activeConstellation.id}
              animateFormation={false}
              activeStarIndex={selectedStarIndex}
              onSelectStar={setSelectedStarIndex}
              showLabels={true}
              interactive={true}
              prefersReducedMotion={prefersReducedMotion}
            />
          </div>
          <button
            type="button"
            className="formation-process-btn"
            onClick={() =>
              onPlayFormation &&
              onPlayFormation({
                name: activeConstellation.name,
                stars: activeConstellation.stars,
                lines: activeConstellation.lines,
                seedKey: activeConstellation.id,
                activeStarIndex: selectedStarIndex,
              })
            }
          >
            <Play size={13} fill="currentColor" /> Formation Process
          </button>
        </div>

        {/* Right: Star Telemetry */}
        <div className="stars-behind-telemetry">
          <div className="star-selector-row">
            {activeConstellation.stars.map((star, idx) => (
              <button
                key={star.name}
                type="button"
                className={`star-pill ${idx === selectedStarIndex ? 'is-active' : ''}`}
                onClick={() => setSelectedStarIndex(idx)}
              >
                <span
                  className="star-chip-dot"
                  style={{ backgroundColor: star.colorHex }}
                />
                {star.name}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeConstellation.id}-${activeStar.name}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="telemetry-card"
            >
              <div className="telemetry-header">
                <div>
                  <p className="telemetry-kicker">{activeConstellation.name}</p>
                  <h3>{activeStar.name}</h3>
                </div>
                <span
                  className="telemetry-color-orb"
                  style={{
                    backgroundColor: activeStar.colorHex,
                    boxShadow: `0 0 24px ${activeStar.colorHex}`,
                  }}
                />
              </div>

              <div className="telemetry-stats">
                <div className="stat-box">
                  <span className="stat-label">Distance from Earth</span>
                  <span className="stat-value">{activeStar.distance}</span>
                </div>
                <div className="stat-box">
                  <span className="stat-label">Temperature</span>
                  <span className="stat-value">{activeStar.temperature}</span>
                </div>
                <div className="stat-box">
                  <span className="stat-label">Colour</span>
                  <span className="stat-value">{activeStar.color}</span>
                </div>
                <div className="stat-box">
                  <span className="stat-label">Spectral Class</span>
                  <span className="stat-value">{activeStar.spectralClass}</span>
                </div>
                <div className="stat-box">
                  <span className="stat-label">Luminosity</span>
                  <span className="stat-value">{activeStar.luminosity}</span>
                </div>
                <div className="stat-box">
                  <span className="stat-label">Size vs. Sun</span>
                  <span className="stat-value">{activeStar.sizeVsSun}</span>
                </div>
              </div>

              <p className="telemetry-fact">{activeStar.fact}</p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
