import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCw } from 'lucide-react';
import { FEATURED_STARS } from '../../data/featuredStars';
import { useMotionPreference } from '../../hooks/useMotionPreference';
import Star3DCanvas from './Star3DCanvas';
import './MeetStarsSection.css';

export default function MeetStarsSection() {
  const [activeId, setActiveId] = useState(FEATURED_STARS[0].id);
  const { prefersReducedMotion } = useMotionPreference();

  const activeStar =
    FEATURED_STARS.find((s) => s.id === activeId) || FEATURED_STARS[0];

  return (
    <section id="stars" className="section-shell meet-stars-section">
      <div className="section-header">
        <p className="section-kicker">04 — MEET THE STARS</p>
        <h2 className="section-title">Giants of the Cosmos</h2>
        <p className="section-lead">
          From blazing blue supergiants to ancient orange giants, drag to
          rotate and inspect six of the most remarkable stars visible from Earth.
        </p>
      </div>

      <div className="meet-stars-selector" role="tablist" aria-label="Featured stars">
        {FEATURED_STARS.map((star) => (
          <button
            key={star.id}
            type="button"
            role="tab"
            aria-selected={star.id === activeStar.id}
            className={`constellation-tab ${
              star.id === activeStar.id ? 'is-active' : ''
            }`}
            onClick={() => setActiveId(star.id)}
          >
            {star.name}
          </button>
        ))}
      </div>

      <div className="meet-stars-stage glass-panel">
        <div className="star-3d-viewport">
          <Star3DCanvas
            star={activeStar}
            prefersReducedMotion={prefersReducedMotion}
          />
          <span className="drag-hint">
            <RotateCw size={13} /> Drag to rotate 3D star
          </span>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeStar.id}
            className="star-profile-pane"
            initial={{ opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -14 }}
            transition={{ duration: 0.3 }}
          >
            <p className="telemetry-kicker">
              {activeStar.designation} • {activeStar.constellation}
            </p>
            <h3>{activeStar.name}</h3>
            <p className="star-profile-summary">{activeStar.summary}</p>

            <div className="telemetry-stats">
              <div className="stat-box">
                <span className="stat-label">Distance</span>
                <span className="stat-value">{activeStar.distance}</span>
              </div>
              <div className="stat-box">
                <span className="stat-label">Temperature</span>
                <span className="stat-value">{activeStar.temperature}</span>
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
                <span className="stat-label">Radius</span>
                <span className="stat-value">{activeStar.radius}</span>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
