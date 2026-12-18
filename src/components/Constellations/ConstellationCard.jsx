import RealisticConstellationMap from '../Common/RealisticConstellationMap';

export default function ConstellationCard({
  constellation,
  onSelect,
  prefersReducedMotion,
}) {
  return (
    <button
      type="button"
      className="constellation-card glass-panel"
      onClick={() => onSelect(constellation)}
      aria-label={`Explore ${constellation.name} constellation`}
    >
      <div className="constellation-svg-wrap">
        <RealisticConstellationMap
          stars={constellation.stars}
          lines={constellation.lines}
          seedKey={constellation.id}
          formationKey={constellation.id}
          showLabels={false}
          interactive={false}
          prefersReducedMotion={prefersReducedMotion}
        />
      </div>

      <div className="constellation-card-meta">
        <h3>{constellation.name}</h3>
        <p>{constellation.skyLocation.split('(')[0].trim()}</p>
        <span className="constellation-card-cta">Inspect Star Map →</span>
      </div>
    </button>
  );
}
