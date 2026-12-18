import { useState } from 'react';
import { Sparkles, Menu, X } from 'lucide-react';
import './Navbar.css';

const NAV_ITEMS = [
  { id: 'hero', label: 'Home' },
  { id: 'constellations', label: 'Constellations' },
  { id: 'stars-behind', label: 'Star Stories' },
  { id: 'stars', label: 'Stars' },
  { id: 'star-anatomy', label: 'Anatomy' },
  { id: 'zodiac', label: 'Zodiac' },
  { id: 'deep-space', label: 'Deep Space' },
  { id: 'sky-explorer', label: 'Explorer' },
];

export default function Navbar({ currentPage, onNavigate }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (id) => {
    setMobileOpen(false);
    onNavigate(id);
  };

  return (
    <header className="floating-nav-wrapper is-scrolled">
      <nav className="floating-nav glass-panel" aria-label="Primary Navigation">
        <button
          type="button"
          className="nav-brand"
          onClick={() => handleSelect('hero')}
          aria-label="Celestial Horizons Home"
        >
          <Sparkles size={16} className="nav-brand-icon" />
          <span>CELESTIAL HORIZONS</span>
        </button>

        <ul className="nav-links">
          {NAV_ITEMS.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                className={`nav-link ${currentPage === item.id ? 'is-active' : ''}`}
                onClick={() => handleSelect(item.id)}
              >
                {item.label}
              </button>
            </li>
          ))}
        </ul>

        <button
          type="button"
          className="nav-mobile-toggle"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </nav>

      {mobileOpen && (
        <div className="nav-mobile-drawer glass-panel">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`nav-mobile-link ${currentPage === item.id ? 'is-active' : ''}`}
              onClick={() => handleSelect(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </header>
  );
}
