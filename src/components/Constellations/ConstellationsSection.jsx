import { useState } from 'react';
import { CONSTELLATIONS } from '../../data/constellations';
import { useMotionPreference } from '../../hooks/useMotionPreference';
import ConstellationCard from './ConstellationCard';
import ConstellationModal from './ConstellationModal';
import './Constellations.css';

export default function ConstellationsSection({ onPlayFormation }) {
  const [selected, setSelected] = useState(null);
  const { prefersReducedMotion } = useMotionPreference();

  const handleStartFormation = (target) => {
    setSelected(null);
    if (onPlayFormation) {
      onPlayFormation(target);
    }
  };

  return (
    <section id="constellations" className="section-shell constellations-section">
      <div className="section-header">
        <p className="section-kicker">02 — DISCOVER THE CONSTELLATIONS</p>
        <h2 className="section-title">Patterns Across the Dark</h2>
        <p className="section-lead">
          Explore the iconic constellations of the night sky. Select any
          constellation to uncover its mythology, stars, and watch its live
          formation process.
        </p>
      </div>

      <div className="constellations-grid">
        {CONSTELLATIONS.map((constellation) => (
          <ConstellationCard
            key={constellation.id}
            constellation={constellation}
            onSelect={setSelected}
            prefersReducedMotion={prefersReducedMotion}
          />
        ))}
      </div>

      <ConstellationModal
        constellation={selected}
        onClose={() => setSelected(null)}
        onPlayFormation={handleStartFormation}
      />
    </section>
  );
}
