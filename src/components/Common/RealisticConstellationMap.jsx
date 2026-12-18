import { useEffect, useMemo, useState, useId } from 'react';
import './RealisticConstellationMap.css';

// Deterministic micro-starfield for deep-sky realism inside each map box
function generateFieldStars(seedStr, count = 48) {
  let seed = 0;
  for (let i = 0; i < seedStr.length; i++) {
    seed = (seed * 31 + seedStr.charCodeAt(i)) % 100000;
  }
  const stars = [];
  for (let i = 0; i < count; i++) {
    seed = (seed * 16807) % 2147483647;
    const x = (seed % 960) / 10 + 2;
    seed = (seed * 16807) % 2147483647;
    const y = (seed % 960) / 10 + 2;
    seed = (seed * 16807) % 2147483647;
    const r = 0.14 + (seed % 30) / 100;
    const opacity = 0.18 + (seed % 45) / 100;
    stars.push({ x, y, r, opacity, delay: (i % 7) * 0.45 });
  }
  return stars;
}

// Compute non-overlapping label positions for every star
function computeLabelPlacements(stars) {
  const placed = [];
  return stars.map((star, idx) => {
    // Candidate offsets: right, left, above, below, top-right, bottom-left, top-left, bottom-right
    const candidates = [
      { dx: 3.4, dy: 0.9, anchor: 'start' },
      { dx: -3.4, dy: 0.9, anchor: 'end' },
      { dx: 0, dy: -4.2, anchor: 'middle' },
      { dx: 0, dy: 5.2, anchor: 'middle' },
      { dx: 3.2, dy: -3.4, anchor: 'start' },
      { dx: -3.2, dy: 4.5, anchor: 'end' },
      { dx: -3.2, dy: -3.4, anchor: 'end' },
      { dx: 3.2, dy: 4.5, anchor: 'start' },
    ];

    const nameLen = (star.name || '').length;
    const approxWidth = Math.max(8, nameLen * 1.45);

    let best = candidates[0];
    let bestScore = -Infinity;

    for (const cand of candidates) {
      const lx = star.x + cand.dx;
      const ly = star.y + cand.dy;
      const boxLeft =
        cand.anchor === 'start'
          ? lx
          : cand.anchor === 'end'
          ? lx - approxWidth
          : lx - approxWidth / 2;
      const boxRight = boxLeft + approxWidth;

      let score = 0;

      // Penalize going outside viewBox [2, 98]
      if (boxLeft < 2 || boxRight > 98 || ly < 5 || ly > 96) {
        score -= 100;
      }

      // Penalize proximity to any star dot
      for (let sIdx = 0; sIdx < stars.length; sIdx++) {
        const s = stars[sIdx];
        const distY = Math.abs(ly - s.y);
        const distX =
          s.x < boxLeft ? boxLeft - s.x : s.x > boxRight ? s.x - boxRight : 0;
        const d = Math.hypot(distX, distY);
        if (d < 4.5) score -= (5 - d) * 12;
      }

      // Penalize overlap with already-placed labels
      for (const prev of placed) {
        const overlapX = Math.max(
          0,
          Math.min(boxRight, prev.right) - Math.max(boxLeft, prev.left) + 2
        );
        const overlapY = Math.max(0, 4.4 - Math.abs(ly - prev.y));
        if (overlapX > 0 && overlapY > 0) {
          score -= overlapX * overlapY * 15;
        }
      }

      if (score > bestScore) {
        bestScore = score;
        best = cand;
      }
    }

    const lx = star.x + best.dx;
    const ly = star.y + best.dy;
    const left =
      best.anchor === 'start'
        ? lx
        : best.anchor === 'end'
        ? lx - approxWidth
        : lx - approxWidth / 2;
    placed.push({ left, right: left + approxWidth, y: ly, idx });

    return best;
  });
}

/**
 * Renders a realistic star map with pinpoint optical stars, diffraction spikes,
 * shiny dotted lines, and optional slow step-by-step live formation.
 */
export default function RealisticConstellationMap({
  stars = [],
  lines = [],
  seedKey = 'sky',
  animateFormation = false,
  formationDurationMs = 7200,
  formationKey = '',
  activeStarIndex = null,
  onSelectStar = null,
  showLabels = true,
  interactive = true,
  transparentBg = false,
  prefersReducedMotion = false,
  className = '',
}) {
  const uid = useId().replace(/:/g, '');
  const shouldAnimate = animateFormation && !prefersReducedMotion;

  const [visibleStars, setVisibleStars] = useState(
    shouldAnimate ? 0 : stars.length
  );
  const [visibleLines, setVisibleLines] = useState(
    shouldAnimate ? 0 : lines.length
  );

  const fieldStars = useMemo(
    () => generateFieldStars(seedKey, 52),
    [seedKey]
  );

  const labelPlacements = useMemo(
    () => computeLabelPlacements(stars),
    [stars]
  );

  useEffect(() => {
    if (!shouldAnimate) {
      setVisibleStars(stars.length);
      setVisibleLines(lines.length);
      return;
    }

    setVisibleStars(0);
    setVisibleLines(0);

    const timers = [];
    const totalStars = Math.max(stars.length, 1);
    const totalLines = Math.max(lines.length, 1);

    // Split 7.2s cleanly: first ~42% stars ignite one-by-one, next ~58% dotted lines connect
    const starsPhaseMs = formationDurationMs * 0.42;
    const linesPhaseMs = formationDurationMs * 0.58;
    const starStepMs = starsPhaseMs / totalStars;
    const lineStepMs = linesPhaseMs / totalLines;

    stars.forEach((_, idx) => {
      timers.push(
        setTimeout(() => {
          setVisibleStars((prev) => Math.max(prev, idx + 1));
        }, 250 + idx * starStepMs)
      );
    });

    lines.forEach((_, idx) => {
      timers.push(
        setTimeout(() => {
          setVisibleLines((prev) => Math.max(prev, idx + 1));
        }, 250 + starsPhaseMs + idx * lineStepMs)
      );
    });

    return () => timers.forEach(clearTimeout);
  }, [
    shouldAnimate,
    formationKey,
    formationDurationMs,
    stars.length,
    lines.length,
  ]);

  return (
    <svg
      viewBox="0 0 100 100"
      className={`realistic-sky-svg ${transparentBg ? 'is-transparent-bg' : ''} ${className}`}
      aria-hidden={!interactive}
    >
      <defs>
        <filter id={`glow-${uid}`} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="0.9" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        {stars.map((star, idx) => (
          <radialGradient id={`star-grad-${uid}-${idx}`} key={idx}>
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
            <stop
              offset="28%"
              stopColor={star.colorHex || '#DCE8FF'}
              stopOpacity="0.9"
            />
            <stop
              offset="65%"
              stopColor={star.colorHex || '#9BB8FF'}
              stopOpacity="0.24"
            />
            <stop offset="100%" stopColor="#02040d" stopOpacity="0" />
          </radialGradient>
        ))}
      </defs>

      {/* Deep-sky micro-stars */}
      <g className="field-stars-layer">
        {fieldStars.map((fs, i) => (
          <circle
            key={i}
            cx={fs.x}
            cy={fs.y}
            r={fs.r}
            fill="#DCE8FF"
            opacity={fs.opacity}
            className={prefersReducedMotion ? '' : 'field-star-twinkle'}
            style={{ animationDelay: `${fs.delay}s` }}
          />
        ))}
      </g>

      {/* Shiny dotted connecting lines */}
      <g className="constellation-lines-layer">
        {lines.map(([a, b], idx) => {
          const sA = stars[a];
          const sB = stars[b];
          if (!sA || !sB) return null;

          const isDrawn = idx < visibleLines;
          const isConnectedToActive =
            activeStarIndex !== null &&
            (a === activeStarIndex || b === activeStarIndex);

          return (
            <g
              key={`${a}-${b}-${idx}`}
              className={`dotted-segment ${isDrawn ? 'is-drawn' : ''} ${
                isConnectedToActive ? 'is-highlighted' : ''
              }`}
            >
              <line
                x1={sA.x}
                y1={sA.y}
                x2={sB.x}
                y2={sB.y}
                className="dotted-line-glow"
                filter={`url(#glow-${uid})`}
              />
              <line
                x1={sA.x}
                y1={sA.y}
                x2={sB.x}
                y2={sB.y}
                className="dotted-line-core"
              />
            </g>
          );
        })}
      </g>

      {/* Realistic Pinpoint Stars */}
      <g className="constellation-stars-layer">
        {stars.map((star, idx) => {
          const isIgnited = idx < visibleStars;
          const isSelected = activeStarIndex === idx;
          const labelPos = labelPlacements[idx] || {
            dx: 3.2,
            dy: 1,
            anchor: 'start',
          };
          const haloRadius = isSelected ? 5.6 : idx === 0 ? 4.4 : 3.4;

          return (
            <g
              key={star.name || idx}
              className={`realistic-star-node ${isIgnited ? 'is-ignited' : ''} ${
                isSelected ? 'is-selected' : ''
              } ${interactive && onSelectStar ? 'is-clickable' : ''}`}
              onClick={
                interactive && onSelectStar
                  ? (e) => {
                      e.stopPropagation();
                      onSelectStar(idx);
                    }
                  : undefined
              }
              role={interactive && onSelectStar ? 'button' : undefined}
              tabIndex={interactive && onSelectStar ? 0 : undefined}
              aria-label={
                interactive && onSelectStar ? `Select ${star.name}` : undefined
              }
              onKeyDown={
                interactive && onSelectStar
                  ? (e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectStar(idx);
                      }
                    }
                  : undefined
              }
            >
              {shouldAnimate && (
                <circle
                  cx={star.x}
                  cy={star.y}
                  r={haloRadius * 1.15}
                  fill="none"
                  stroke={star.colorHex || '#E9C878'}
                  strokeWidth="0.25"
                  className="star-ignite-ring"
                />
              )}

              <circle
                cx={star.x}
                cy={star.y}
                r={haloRadius}
                fill={`url(#star-grad-${uid}-${idx})`}
              />

              <line
                x1={star.x - (isSelected ? 4.2 : 2.8)}
                y1={star.y}
                x2={star.x + (isSelected ? 4.2 : 2.8)}
                y2={star.y}
                stroke={star.colorHex || '#FFFFFF'}
                strokeWidth="0.22"
                opacity="0.7"
              />
              <line
                x1={star.x}
                y1={star.y - (isSelected ? 4.2 : 2.8)}
                x2={star.x}
                y2={star.y + (isSelected ? 4.2 : 2.8)}
                stroke={star.colorHex || '#FFFFFF'}
                strokeWidth="0.22"
                opacity="0.7"
              />

              <circle
                cx={star.x}
                cy={star.y}
                r={isSelected ? 1.05 : idx === 0 ? 0.9 : 0.72}
                fill="#FFFFFF"
              />

              {isSelected && (
                <circle
                  cx={star.x}
                  cy={star.y}
                  r={4.6}
                  fill="none"
                  stroke="#E9C878"
                  strokeWidth="0.35"
                  strokeDasharray="1.2 1.2"
                  className="star-reticle"
                />
              )}

              {showLabels && star.name && (
                <text
                  x={star.x + labelPos.dx}
                  y={star.y + labelPos.dy}
                  textAnchor={labelPos.anchor}
                  className={`realistic-star-label ${
                    isSelected ? 'is-selected' : ''
                  }`}
                >
                  {star.name}
                </text>
              )}
            </g>
          );
        })}
      </g>
    </svg>
  );
}
