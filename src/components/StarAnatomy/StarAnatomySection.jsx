import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play } from 'lucide-react';
import { STAR_LAYERS } from '../../data/starAnatomy';
import { useMotionPreference } from '../../hooks/useMotionPreference';
import StarAnatomyCanvas from './StarAnatomyCanvas';
import './StarAnatomySection.css';

export default function StarAnatomySection({ onPlayFormation }) {
  const [activeLayerId, setActiveLayerId] = useState(STAR_LAYERS[0].id);
  const { prefersReducedMotion } = useMotionPreference();

  const activeLayer =
    STAR_LAYERS.find((l) => l.id === activeLayerId) || STAR_LAYERS[0];

  return (
    <section id="star-anatomy" className="section-shell star-anatomy-section">
      <div className="section-header">
        <p className="section-kicker">05 — UNDERSTANDING A STAR</p>
        <h2 className="section-title">Inside a Stellar Engine</h2>
        <p className="section-lead">
          Select any layer in the 3D cutaway or below to explore how nuclear
          fusion in the core radiates outward to the corona.
        </p>
      </div>

      <div className="anatomy-stage glass-panel">
        <div className="anatomy-3d-col">
          <div className="anatomy-3d-viewport">
            <StarAnatomyCanvas
              activeLayerId={activeLayerId}
              onSelectLayer={setActiveLayerId}
              prefersReducedMotion={prefersReducedMotion}
            />
          </div>
          <button
            type="button"
            className="formation-process-btn"
            onClick={() =>
              onPlayFormation &&
              onPlayFormation({
                type: 'anatomy',
                name: 'Stellar Structure',
                activeLayerId,
              })
            }
          >
            <Play size={13} fill="currentColor" /> Formation Process
          </button>
        </div>

        <div className="anatomy-info-pane">
          <div className="anatomy-layer-list" role="tablist" aria-label="Star layers">
            {STAR_LAYERS.map((layer) => (
              <button
                key={layer.id}
                type="button"
                role="tab"
                aria-selected={layer.id === activeLayer.id}
                className={`anatomy-layer-btn ${
                  layer.id === activeLayer.id ? 'is-active' : ''
                }`}
                onClick={() => setActiveLayerId(layer.id)}
              >
                <span
                  className="star-chip-dot"
                  style={{ backgroundColor: layer.color }}
                />
                <span>{layer.name}</span>
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeLayer.id}
              className="anatomy-detail-card"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
            >
              <h3>{activeLayer.name}</h3>
              <div className="telemetry-stats">
                <div className="stat-box">
                  <span className="stat-label">Temperature</span>
                  <span className="stat-value">{activeLayer.temperature}</span>
                </div>
                <div className="stat-box">
                  <span className="stat-label">Region / Depth</span>
                  <span className="stat-value">{activeLayer.depth}</span>
                </div>
              </div>
              <p className="anatomy-desc">{activeLayer.description}</p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
