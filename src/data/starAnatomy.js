// Internal structure of a main-sequence star (Section 5: Understanding a Star)
// Sources: NASA Solar Dynamics Observatory / Heliophysics

export const STAR_LAYERS = [
  {
    id: 'core',
    name: 'Core',
    radius: 0.55,
    color: '#FFF6D6',
    temperature: '~15,000,000 K',
    depth: 'Innermost 25% of radius',
    description:
      'The nuclear furnace of the star. Extreme pressure and temperature fuse hydrogen nuclei into helium, releasing the immense energy that powers the star.',
  },
  {
    id: 'radiative',
    name: 'Radiative Zone',
    radius: 0.95,
    color: '#FFD166',
    temperature: '7,000,000 K → 2,000,000 K',
    depth: '25% to 70% of radius',
    description:
      'Energy travels outward as photons, bouncing between densely packed plasma particles. A single photon can take over 100,000 years to cross this zone.',
  },
  {
    id: 'convective',
    name: 'Convective Zone',
    radius: 1.35,
    color: '#F77F00',
    temperature: '2,000,000 K → 5,700 K',
    depth: '70% to 100% of radius',
    description:
      'Hot plasma rises toward the surface, cools, and sinks back down in giant churning convection cells, carrying heat to the photosphere.',
  },
  {
    id: 'photosphere',
    name: 'Photosphere',
    radius: 1.52,
    color: '#FF9E2C',
    temperature: '~5,778 K',
    depth: '~400 km thick',
    description:
      'The visible "surface" of the star where light finally escapes into space. Sunspots and granulation patterns appear here.',
  },
  {
    id: 'chromosphere',
    name: 'Chromosphere',
    radius: 1.66,
    color: '#E63946',
    temperature: '4,000 K → 20,000 K',
    depth: '~2,000 km thick',
    description:
      'A thin, reddish-glowing atmospheric layer above the photosphere, visible during total solar eclipses and home to towering solar spicules.',
  },
  {
    id: 'corona',
    name: 'Corona',
    radius: 1.88,
    color: '#9274E8',
    temperature: '1,000,000+ K',
    depth: 'Extends millions of km into space',
    description:
      'The outermost, tenuous plasma atmosphere of the star. Paradoxically much hotter than the surface below, it streams outward as the solar wind.',
  },
];
