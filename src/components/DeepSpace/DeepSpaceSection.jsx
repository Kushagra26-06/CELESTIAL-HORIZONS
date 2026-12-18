import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play } from 'lucide-react';
import { DEEP_SPACE_OBJECTS } from '../../data/deepSpace';
import { useMotionPreference } from '../../hooks/useMotionPreference';
import DeepSpaceCanvas from './DeepSpaceCanvas';
import './DeepSpaceSection.css';

export default function DeepSpaceSection({ onPlayFormation }) {
  const [activeId, setActiveId] = useState(DEEP_SPACE_OBJECTS[0].id);
  const { prefersReducedMotion } = useMotionPreference();

  const active =
    DEEP_SPACE_OBJECTS.find((d) => d.id === activeId) || DEEP_SPACE_OBJECTS[0];

  return (
    <section id="deep-space" className="section-shell deep-space-section">
      <div className="section-header">
        <p className="section-kicker">07 — BEYOND THE CONSTELLATIONS</p>
        <h2 className="section-title">Deep Space Wonders</h2>
        <p className="section-lead">
          Beyond individual stars lie vast cosmic structures—stellar
          nurseries, ancient star clusters, supernova remnants, and entire
          island universes.
        </p>
      </div>

      <div className="deep-space-layout glass-panel">
        <div className="deep-space-list" role="tablist" aria-label="Deep space objects">
          {DEEP_SPACE_OBJECTS.map((obj) => (
            <button
              key={obj.id}
              type="button"
              role="tab"
              aria-selected={obj.id === active.id}
              className={`deep-space-item ${obj.id === active.id ? 'is-active' : ''}`}
              onClick={() => setActiveId(obj.id)}
            >
              <span
                className="star-chip-dot"
                style={{ backgroundColor: obj.color }}
              />
              <div>
                <strong>{obj.name}</strong>
                <span>{obj.category}</span>
              </div>
            </button>
          ))}
        </div>

        <div className="deep-space-viewer">
          <div className="deep-space-canvas-wrap">
            <DeepSpaceCanvas
              color={active.color}
              prefersReducedMotion={prefersReducedMotion}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="button"
              className="formation-process-btn"
              onClick={() =>
                onPlayFormation &&
                onPlayFormation({
                  type: 'deep-space',
                  name: active.name,
                  color: active.color,
                })
              }
            >
              <Play size={13} fill="currentColor" /> Formation Process
            </button>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              className="deep-space-info"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
            >
              <p className="telemetry-kicker">
                {active.category} • {active.scale}
              </p>
              <h3>{active.name}</h3>
              <p>{active.description}</p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
