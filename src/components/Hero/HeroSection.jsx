import { motion } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import './HeroSection.css';

export default function HeroSection({ onBeginExploring }) {
  const handleBeginExploring = () => {
    if (onBeginExploring) {
      onBeginExploring();
    }
  };

  return (
    <section id="hero" className="hero-section">
      {/* Subtle Nebula Clouds */}
      <div className="hero-nebula hero-nebula--purple" aria-hidden="true" />
      <div className="hero-nebula hero-nebula--blue" aria-hidden="true" />

      {/* Editorial Foreground */}
      <div className="hero-content">
        <motion.p
          className="hero-tagline"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          Every Star Has a Story. Every Constellation Has a Universe.
        </motion.p>

        <motion.h1
          className="hero-title"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
        >
          Stories Written in the Stars.
        </motion.h1>

        <motion.p
          className="hero-subtitle"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
        >
          Look beyond the ordinary. Discover the patterns, mysteries and stories
          hidden across the night sky.
        </motion.p>

        <motion.div
          className="hero-cta-wrap"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          <button
            type="button"
            className="pill-btn"
            onClick={handleBeginExploring}
          >
            <span>Begin Exploring</span>
            <ArrowDown size={15} />
          </button>
        </motion.div>
      </div>

      {/* Editorial Corner Markers */}
      <div className="hero-footer-bar" aria-hidden="true">
        <span>01 — THE NIGHT SKY</span>
        <span className="scroll-indicator">SCROLL TO EXPLORE</span>
      </div>
    </section>
  );
}
