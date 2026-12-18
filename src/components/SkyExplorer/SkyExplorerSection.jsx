import { useState, useMemo, useRef } from 'react';
import { ChevronDown, ZoomIn, ZoomOut, RotateCcw, Eye, EyeOff, Compass } from 'lucide-react';
import { CONSTELLATIONS } from '../../data/constellations';
import { FEATURED_STARS } from '../../data/featuredStars';
import { ZODIAC_CONSTELLATIONS } from '../../data/zodiac';
import { useMotionPreference } from '../../hooks/useMotionPreference';
import RealisticConstellationMap from '../Common/RealisticConstellationMap';
import Star3DCanvas from '../MeetStars/Star3DCanvas';
import './SkyExplorerSection.css';

// Distribute constellations across a 1000x600 virtual sky canvas
const SKY_LAYOUT = [
  { id: 'orion', offsetX: 120, offsetY: 160, scale: 1.8 },
  { id: 'ursa-major', offsetX: 380, offsetY: 80, scale: 1.9 },
  { id: 'ursa-minor', offsetX: 620, offsetY: 60, scale: 1.6 },
  { id: 'cassiopeia', offsetX: 780, offsetY: 140, scale: 1.7 },
  { id: 'scorpius', offsetX: 180, offsetY: 380, scale: 1.8 },
  { id: 'leo', offsetX: 460, offsetY: 340, scale: 1.7 },
  { id: 'cygnus', offsetX: 700, offsetY: 360, scale: 1.8 },
  { id: 'andromeda', offsetX: 840, offsetY: 320, scale: 1.5 },
];

export default function SkyExplorerSection() {
  const { prefersReducedMotion } = useMotionPreference();
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [showLines, setShowLines] = useState(true);
  const [viewMode, setViewMode] = useState('focused'); // 'focused' | 'full-sky'
  const [selectedKey, setSelectedKey] = useState('constellation:orion');
  const [selectedItem, setSelectedItem] = useState({
    type: 'constellation',
    data: CONSTELLATIONS[0],
  });

  const isDragging = useRef(false);
  const dragStart = useRef({ x: 0, y: 0 });

  // Unified catalog of every star & constellation across the website
  const catalog = useMemo(() => {
    const map = new Map();

    CONSTELLATIONS.forEach((c) => {
      map.set(`constellation:${c.id}`, {
        type: 'constellation',
        data: c,
      });
      c.stars.forEach((s) => {
        map.set(`star:${c.id}:${s.name}`, {
          type: 'star',
          data: s,
          parent: c.name,
        });
      });
    });

    FEATURED_STARS.forEach((fs) => {
      map.set(`featured:${fs.id}`, {
        type: 'featured',
        data: fs,
      });
    });

    ZODIAC_CONSTELLATIONS.forEach((z) => {
      map.set(`zodiac:${z.id}`, {
        type: 'zodiac',
        data: z,
      });
    });

    return map;
  }, []);

  // Background field stars for Full Sky mode
  const bgStars = useMemo(() => {
    const arr = [];
    for (let i = 0; i < 180; i++) {
      arr.push({
        x: (i * 137.5) % 1000,
        y: (i * 293.3) % 600,
        r: (i % 3) * 0.45 + 0.5,
        opacity: ((i % 5) + 2) * 0.14,
      });
    }
    return arr;
  }, []);

  const handleDropdownChange = (e) => {
    const key = e.target.value;
    setSelectedKey(key);
    const entry = catalog.get(key);
    if (entry) {
      setSelectedItem(entry);
      setViewMode('focused');
    }
  };

  const handlePointerDown = (e) => {
    isDragging.current = true;
    dragStart.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
  };

  const handlePointerMove = (e) => {
    if (!isDragging.current) return;
    setPan({
      x: e.clientX - dragStart.current.x,
      y: e.clientY - dragStart.current.y,
    });
  };

  const handlePointerUp = () => {
    isDragging.current = false;
  };

  const resetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  // Prepare live structure data for focused mode
  const zodiacStars = useMemo(() => {
    if (selectedItem.type !== 'zodiac') return [];
    return selectedItem.data.stars.map(([x, y], idx) => ({
      x,
      y,
      name: idx === 0 ? selectedItem.data.brightestStar : '',
      colorHex: idx === 0 ? '#E9C878' : '#DCE8FF',
    }));
  }, [selectedItem]);

  const star3DData = useMemo(() => {
    if (selectedItem.type === 'featured') {
      return selectedItem.data;
    }
    if (selectedItem.type === 'star') {
      return {
        colorHex: selectedItem.data.colorHex || '#DCEBFF',
        glowHex: selectedItem.data.colorHex || '#8FB8FF',
      };
    }
    return null;
  }, [selectedItem]);

  return (
    <section id="sky-explorer" className="section-shell sky-explorer-section">
      <div className="section-header">
        <p className="section-kicker">08 — INTERACTIVE SKY EXPLORER</p>
        <h2 className="section-title">Virtual Planetarium</h2>
        <p className="section-lead">
          Select any star or constellation from the sky catalog dropdown to
          view its live moving celestial structure, or switch to the Full Sky
          map to pan and zoom.
        </p>
      </div>

      <div className="explorer-container glass-panel">
        {/* Top Toolbar */}
        <div className="explorer-toolbar">
          <div className="explorer-dropdown-wrap">
            <select
              className="explorer-dropdown"
              value={selectedKey}
              onChange={handleDropdownChange}
              aria-label="Select any star or constellation"
            >
              <optgroup label="Constellations">
                {CONSTELLATIONS.map((c) => (
                  <option key={`c-${c.id}`} value={`constellation:${c.id}`}>
                    ★ {c.name} (Constellation)
                  </option>
                ))}
              </optgroup>

              <optgroup label="Featured Stars">
                {FEATURED_STARS.map((fs) => (
                  <option key={`f-${fs.id}`} value={`featured:${fs.id}`}>
                    ✦ {fs.name} — {fs.constellation}
                  </option>
                ))}
              </optgroup>

              {CONSTELLATIONS.map((c) => (
                <optgroup key={`grp-${c.id}`} label={`${c.name} Stars`}>
                  {c.stars.map((s) => (
                    <option
                      key={`s-${c.id}-${s.name}`}
                      value={`star:${c.id}:${s.name}`}
                    >
                      • {s.name} ({c.name})
                    </option>
                  ))}
                </optgroup>
              ))}

              <optgroup label="Zodiac Constellations & Brightest Stars">
                {ZODIAC_CONSTELLATIONS.map((z) => (
                  <option key={`z-${z.id}`} value={`zodiac:${z.id}`}>
                    {z.symbol} {z.name} — {z.brightestStar}
                  </option>
                ))}
              </optgroup>
            </select>
            <ChevronDown size={16} className="dropdown-chevron" />
          </div>

          <div className="explorer-controls">
            <button
              type="button"
              className={`explorer-btn ${viewMode === 'full-sky' ? 'is-active' : ''}`}
              onClick={() =>
                setViewMode((m) => (m === 'focused' ? 'full-sky' : 'focused'))
              }
              title="Toggle between focused live structure and full sky map"
            >
              <Compass size={15} />
              <span>{viewMode === 'focused' ? 'Full Sky Map' : 'Focused View'}</span>
            </button>

            {viewMode === 'full-sky' && (
              <>
                <button
                  type="button"
                  className="explorer-btn"
                  onClick={() => setShowLines((v) => !v)}
                  title="Toggle constellation lines"
                >
                  {showLines ? <Eye size={15} /> : <EyeOff size={15} />}
                  <span>{showLines ? 'Lines On' : 'Lines Off'}</span>
                </button>
                <button
                  type="button"
                  className="explorer-btn"
                  onClick={() => setZoom((z) => Math.min(2.4, +(z + 0.25).toFixed(2)))}
                  aria-label="Zoom in"
                >
                  <ZoomIn size={15} />
                </button>
                <button
                  type="button"
                  className="explorer-btn"
                  onClick={() => setZoom((z) => Math.max(0.7, +(z - 0.25).toFixed(2)))}
                  aria-label="Zoom out"
                >
                  <ZoomOut size={15} />
                </button>
                <button
                  type="button"
                  className="explorer-btn"
                  onClick={resetView}
                  aria-label="Reset view"
                >
                  <RotateCcw size={15} />
                </button>
              </>
            )}
          </div>
        </div>

        {/* Main Viewport + Info Panel */}
        <div className="explorer-body">
          {viewMode === 'focused' ? (
            <div className="explorer-live-box">
              {(selectedItem.type === 'constellation' ||
                selectedItem.type === 'zodiac') && (
                <div
                  key={selectedKey}
                  className={`explorer-live-drift ${
                    prefersReducedMotion ? '' : 'is-floating'
                  }`}
                >
                  <RealisticConstellationMap
                    stars={
                      selectedItem.type === 'constellation'
                        ? selectedItem.data.stars
                        : zodiacStars
                    }
                    lines={selectedItem.data.lines}
                    seedKey={selectedKey}
                    animateFormation={true}
                    formationDurationMs={4500}
                    formationKey={selectedKey}
                    showLabels={true}
                    interactive={selectedItem.type === 'constellation'}
                    onSelectStar={
                      selectedItem.type === 'constellation'
                        ? (idx) => {
                            const s = selectedItem.data.stars[idx];
                            if (s) {
                              setSelectedKey(`star:${selectedItem.data.id}:${s.name}`);
                              setSelectedItem({
                                type: 'star',
                                data: s,
                                parent: selectedItem.data.name,
                              });
                            }
                          }
                        : undefined
                    }
                    prefersReducedMotion={prefersReducedMotion}
                  />
                </div>
              )}

              {(selectedItem.type === 'star' ||
                selectedItem.type === 'featured') &&
                star3DData && (
                  <div className="explorer-live-3d" key={selectedKey}>
                    <Star3DCanvas
                      star={star3DData}
                      prefersReducedMotion={prefersReducedMotion}
                    />
                  </div>
                )}
            </div>
          ) : (
            <div
              className="explorer-canvas"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
            >
              <svg
                viewBox="0 0 1000 600"
                className="explorer-svg"
                style={{
                  transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                }}
              >
                {bgStars.map((s, i) => (
                  <circle
                    key={i}
                    cx={s.x}
                    cy={s.y}
                    r={s.r}
                    fill="#F1F2FF"
                    opacity={s.opacity}
                  />
                ))}

                {SKY_LAYOUT.map((layout) => {
                  const c = CONSTELLATIONS.find((item) => item.id === layout.id);
                  if (!c) return null;

                  return (
                    <g key={c.id}>
                      {showLines &&
                        c.lines.map(([a, b], idx) => {
                          const sA = c.stars[a];
                          const sB = c.stars[b];
                          if (!sA || !sB) return null;
                          return (
                            <line
                              key={idx}
                              x1={layout.offsetX + sA.x * layout.scale}
                              y1={layout.offsetY + sA.y * layout.scale}
                              x2={layout.offsetX + sB.x * layout.scale}
                              y2={layout.offsetY + sB.y * layout.scale}
                              stroke="rgba(233, 200, 120, 0.48)"
                              strokeWidth="1.2"
                              strokeDasharray="3 4"
                            />
                          );
                        })}

                      <text
                        x={layout.offsetX + 45 * layout.scale}
                        y={layout.offsetY + 92 * layout.scale}
                        fill="#F1F2FF"
                        fontSize="11"
                        fontFamily="var(--font-display)"
                        letterSpacing="2"
                        className="explorer-label"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedKey(`constellation:${c.id}`);
                          setSelectedItem({ type: 'constellation', data: c });
                          setViewMode('focused');
                        }}
                      >
                        {c.name.toUpperCase()}
                      </text>

                      {c.stars.map((star) => (
                        <circle
                          key={star.name}
                          cx={layout.offsetX + star.x * layout.scale}
                          cy={layout.offsetY + star.y * layout.scale}
                          r={3.5}
                          fill={star.colorHex}
                          className="explorer-star"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedKey(`star:${c.id}:${star.name}`);
                            setSelectedItem({
                              type: 'star',
                              data: star,
                              parent: c.name,
                            });
                            setViewMode('focused');
                          }}
                        />
                      ))}
                    </g>
                  );
                })}
              </svg>
            </div>
          )}

          {/* Info Panel */}
          <aside className="explorer-info">
            {selectedItem.type === 'constellation' && (
              <>
                <p className="telemetry-kicker">Constellation</p>
                <h3>{selectedItem.data.name}</h3>
                <p className="explorer-info-sub">{selectedItem.data.skyLocation}</p>
                <p className="explorer-info-desc">{selectedItem.data.mythology}</p>
                <p className="explorer-info-fact">
                  {selectedItem.data.astronomicalFacts[0]}
                </p>
              </>
            )}

            {selectedItem.type === 'star' && (
              <>
                <p className="telemetry-kicker">Star in {selectedItem.parent}</p>
                <h3>{selectedItem.data.name}</h3>
                <div className="telemetry-stats" style={{ marginTop: '1rem' }}>
                  <div className="stat-box">
                    <span className="stat-label">Distance</span>
                    <span className="stat-value">{selectedItem.data.distance}</span>
                  </div>
                  <div className="stat-box">
                    <span className="stat-label">Temperature</span>
                    <span className="stat-value">{selectedItem.data.temperature}</span>
                  </div>
                  <div className="stat-box">
                    <span className="stat-label">Spectral Class</span>
                    <span className="stat-value">{selectedItem.data.spectralClass}</span>
                  </div>
                  <div className="stat-box">
                    <span className="stat-label">Luminosity</span>
                    <span className="stat-value">{selectedItem.data.luminosity}</span>
                  </div>
                </div>
                <p className="explorer-info-desc">{selectedItem.data.fact}</p>
              </>
            )}

            {selectedItem.type === 'featured' && (
              <>
                <p className="telemetry-kicker">
                  Featured Star • {selectedItem.data.constellation}
                </p>
                <h3>{selectedItem.data.name}</h3>
                <div className="telemetry-stats" style={{ marginTop: '1rem' }}>
                  <div className="stat-box">
                    <span className="stat-label">Distance</span>
                    <span className="stat-value">{selectedItem.data.distance}</span>
                  </div>
                  <div className="stat-box">
                    <span className="stat-label">Temperature</span>
                    <span className="stat-value">{selectedItem.data.temperature}</span>
                  </div>
                  <div className="stat-box">
                    <span className="stat-label">Spectral Class</span>
                    <span className="stat-value">{selectedItem.data.spectralClass}</span>
                  </div>
                  <div className="stat-box">
                    <span className="stat-label">Radius</span>
                    <span className="stat-value">{selectedItem.data.radius}</span>
                  </div>
                </div>
                <p className="explorer-info-desc">{selectedItem.data.summary}</p>
              </>
            )}

            {selectedItem.type === 'zodiac' && (
              <>
                <p className="telemetry-kicker">
                  Zodiac Constellation • {selectedItem.data.sunTransit}
                </p>
                <h3>
                  {selectedItem.data.symbol} {selectedItem.data.name}
                </h3>
                <p className="explorer-info-sub">
                  Brightest Star: {selectedItem.data.brightestStar}
                </p>
                <p className="explorer-info-desc">{selectedItem.data.mythology}</p>
                <p className="explorer-info-fact">{selectedItem.data.fact}</p>
              </>
            )}
          </aside>
        </div>
      </div>
    </section>
  );
}
