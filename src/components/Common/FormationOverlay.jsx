import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import RealisticConstellationMap from '../Common/RealisticConstellationMap';
import DeepSpaceCanvas from '../DeepSpace/DeepSpaceCanvas';
import StarAnatomyCanvas from '../StarAnatomy/StarAnatomyCanvas';
import { useMotionPreference } from '../../hooks/useMotionPreference';
import './FormationOverlay.css';

const FORMATION_MS = 9500;
const TOTAL_DURATION_MS = 10500;

export default function FormationOverlay({ target, onComplete }) {
  const { prefersReducedMotion } = useMotionPreference();

  useEffect(() => {
    if (!target) return;
    const timer = setTimeout(() => {
      onComplete();
    }, TOTAL_DURATION_MS);

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onComplete();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [target, onComplete]);

  if (!target) return null;

  const isDeepSpace = target.type === 'deep-space';
  const isAnatomy = target.type === 'anatomy';

  return (
    <motion.div
      className="formation-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45 }}
      role="dialog"
      aria-modal="true"
      aria-label={`${target.name} Formation Process`}
    >
      <button
        type="button"
        className="formation-exit-btn"
        onClick={onComplete}
        aria-label="Return to page"
      >
        <X size={18} />
        <span>Return</span>
      </button>

      <div className="formation-header">
        <p className="formation-kicker">LIVE CELESTIAL FORMATION</p>
        <h2>{target.name}</h2>
      </div>

      <div className={`formation-stage ${isDeepSpace || isAnatomy ? 'is-3d' : ''}`}>
        {isDeepSpace ? (
          <DeepSpaceCanvas
            objectId={target.objectId}
            color={target.color}
            isForming={true}
            prefersReducedMotion={prefersReducedMotion}
          />
        ) : isAnatomy ? (
          <StarAnatomyCanvas
            activeLayerId={target.activeLayerId}
            isForming={true}
            prefersReducedMotion={prefersReducedMotion}
          />
        ) : (
          <RealisticConstellationMap
            stars={target.stars}
            lines={target.lines}
            seedKey={target.seedKey || target.name}
            animateFormation={true}
            formationDurationMs={FORMATION_MS}
            formationKey={`${target.name}-${Date.now()}`}
            activeStarIndex={target.activeStarIndex ?? null}
            showLabels={true}
            interactive={false}
            transparentBg={true}
            prefersReducedMotion={prefersReducedMotion}
          />
        )}
      </div>

      <div className="formation-progress-wrap">
        <div className="formation-progress-track">
          <div
            className="formation-progress-fill"
            style={{ animationDuration: `${TOTAL_DURATION_MS}ms` }}
          />
        </div>
        <p className="formation-status">
          {isDeepSpace
            ? 'Particles swirling into cosmic structure...'
            : isAnatomy
            ? 'Assembling stellar layers from core to corona...'
            : 'Igniting stars & connecting celestial lines...'}
        </p>
      </div>
    </motion.div>
  );
}
