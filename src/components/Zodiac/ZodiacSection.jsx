import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Info, Play } from 'lucide-react';
import { ZODIAC_CONSTELLATIONS } from '../../data/zodiac';
import { useMotionPreference } from '../../hooks/useMotionPreference';
import RealisticConstellationMap from '../Common/RealisticConstellationMap';
import './ZodiacSection.css';

export default function ZodiacSection({ onPlayFormation }) {
  const [activeId, setActiveId] = useState(ZODIAC_CONSTELLATIONS[0].id);
  const { prefersReducedMotion } = useMotionPreference();

  const active =
    ZODIAC_CONSTELLATIONS.find((z) => z.id === activeId) ||
    ZODIAC_CONSTELLATIONS[0];

  const mappedStars = useMemo(
    () =>
      active.stars.map(([x, y], idx) => ({
        x,
        y,
        name: idx === 0 ? active.brightestStar : '',
        colorHex: idx === 0 ? '#E9C878' : '#DCE8FF',
      })),
    [active]
  );

  return (
    <section id="zodiac" className="section-shell zodiac-section">
      <div className="section-header">
        <p className="section-kicker">06 — THE ZODIAC SKY</p>
        <h2 className="section-title">Path of the Ecliptic</h2>
        <p className="section-lead">
          The twelve astronomical zodiac constellations lie along the ecliptic—the
          apparent path the Sun traces across the celestial sphere over a year.
        </p>
      </div>

      {/* Astronomy vs Astrology Distinction */}
      <div className="zodiac-distinction glass-panel">
        <Info size={18} className="zodiac-distinction-icon" />
        <p>
          <strong>Astronomy vs. Astrology:</strong> Astronomically, zodiac
          constellations are <em>unequal-sized</em> regions of the sky defined by
          the IAU. Because Earth’s axis slowly wobbles (axial precession), the
          Sun’s actual transit dates today differ by roughly a month from
          ancient astrological sun-sign calendars.
        </p>
      </div>

      {/* 12 Zodiac Selector Grid */}
      <div className="zodiac-pills" role="tablist" aria-label="Zodiac constellations">
        {ZODIAC_CONSTELLATIONS.map((z) => (
          <button
            key={z.id}
            type="button"
            role="tab"
            aria-selected={z.id === active.id}
            className={`zodiac-pill ${z.id === active.id ? 'is-active' : ''}`}
            onClick={() => setActiveId(z.id)}
          >
            <span className="zodiac-symbol">{z.symbol}</span>
            <span>{z.name}</span>
          </button>
        ))}
      </div>

      {/* Active Zodiac Detail */}
      <AnimatePresence mode="wait">
        <motion.div
          key={active.id}
          className="zodiac-stage glass-panel"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.25 }}
        >
          <div className="zodiac-map-wrap">
            <div className="zodiac-map-box">
              <RealisticConstellationMap
                stars={mappedStars}
                lines={active.lines}
                seedKey={active.id}
                animateFormation={false}
                showLabels={true}
                interactive={false}
                prefersReducedMotion={prefersReducedMotion}
              />
            </div>
            <button
              type="button"
              className="formation-process-btn"
              onClick={() =>
                onPlayFormation &&
                onPlayFormation({
                  name: active.name,
                  stars: mappedStars,
                  lines: active.lines,
                  seedKey: active.id,
                })
              }
            >
              <Play size={13} fill="currentColor" /> Formation Process
            </button>
          </div>

          <div className="zodiac-info">
            <div className="zodiac-title-row">
              <span className="zodiac-large-symbol">{active.symbol}</span>
              <div>
                <p className="telemetry-kicker">
                  Sun Transit: {active.sunTransit}
                </p>
                <h3>{active.name}</h3>
              </div>
            </div>

            <div className="telemetry-stats" style={{ marginTop: '1.25rem' }}>
              <div className="stat-box">
                <span className="stat-label">Brightest Star</span>
                <span className="stat-value">{active.brightestStar}</span>
              </div>
              <div className="stat-box">
                <span className="stat-label">Astronomical Transit</span>
                <span className="stat-value">{active.sunTransit}</span>
              </div>
            </div>

            <p className="zodiac-text">
              <strong>Mythology:</strong> {active.mythology}
            </p>
            <p className="zodiac-text">
              <strong>Astronomical Fact:</strong> {active.fact}
            </p>
          </div>
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
