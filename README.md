<div align="center">

# ✦ CELESTIAL HORIZONS ✦

### *Stories Written in the Stars.*

**Every Star Has a Story. Every Constellation Has a Universe.**

An immersive, cinematic 3D astronomy experience built with React, Three.js, React Three Fiber, GSAP, and Framer Motion — designed to feel like a live digital planetarium.

---

![React](https://img.shields.io/badge/React-18.3.1-61DAFB?style=flat-square&logo=react&logoColor=white&labelColor=02040d)
![Vite](https://img.shields.io/badge/Vite-6.0.5-646CFF?style=flat-square&logo=vite&logoColor=white&labelColor=02040d)
![Three.js](https://img.shields.io/badge/Three.js-0.170.0-FFFFFF?style=flat-square&logo=threedotjs&logoColor=white&labelColor=02040d)
![R3F](https://img.shields.io/badge/React_Three_Fiber-8.17.10-E9C878?style=flat-square&labelColor=02040d)
![GSAP](https://img.shields.io/badge/GSAP-3.12.5-88CE02?style=flat-square&logo=greensock&logoColor=white&labelColor=02040d)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-11.15.0-9274E8?style=flat-square&logo=framer&logoColor=white&labelColor=02040d)

</div>

---

## 🎯 Purpose

**Celestial Horizons** transforms astronomy from static textbook diagrams into an interactive, visual journey across the night sky. Visitors can watch constellations ignite step by step, inspect real-time boiling 3D stars, explore a NASA-style stepped cutaway of a star's interior, and see how deep-space structures assemble in 3D space.

---

## 🌌 Live Space Atmosphere

Across every page, **Celestial Horizons** renders a steady, persistent 3D live-wallpaper sky (`src/components/Background/LiveSpaceBackground.jsx`):

- **Procedural Milky Way Dust Band:** Custom fBm GLSL shader rendering a faint diagonal galactic band with dark dust lanes.
- **GLSL Twinkling Starfield & Hero Stars:** Thousands of pinpoint stars with blackbody-inspired colors and per-star scintillation shaders, tuned so foreground formations stay crisp.
- **Tapered Meteors & Distant Comets:** 10 staggered falling meteors with feathered tails plus slow drifting comets with glowing icy comas and ion tails.
- **Orbital Satellites:** 3D metallic satellites with illuminated solar arrays gliding through space.
- **Accessibility & Performance:** Respects `prefers-reduced-motion` and scales particle counts for lower-power devices.

---

## 🔭 Pages & Features

1. **Home (`#hero`)**
   - Full-screen editorial landing experience with subtle nebula clouds, live 3D starfield, and **Begin Exploring** navigation.
2. **Constellations (`#constellations`)**
   - Interactive star maps for **Orion, Ursa Major, Ursa Minor, Cassiopeia, Scorpius, Leo, Cygnus, and Andromeda**.
   - Optical pinpoint stars with 4-point diffraction spikes, shiny dotted constellation lines, and collision-free star labels.
   - Detailed modals featuring sky coordinates, mythology, NASA/IAU astronomical facts, clickable star chips, and a **Formation Process** launcher.
3. **Star Stories (`#stars-behind`)**
   - Interactive constellation and star telemetry explorer displaying **Distance from Earth, Temperature, Colour, Spectral Class, Luminosity, Size vs. Sun**, and scientific facts.
4. **Stars (`#stars`)**
   - Interactive, rotatable 3D star models powered by a real-time **GLSL boiling plasma shader** with stellar limb-darkening and Fresnel rim glow for **Sirius, Betelgeuse, Rigel, Polaris, Vega, and Arcturus**.
5. **Anatomy (`#star-anatomy`)**
   - **NASA-style opaque stepped 3D cutaway** of a star's interior and atmosphere (**Core, Radiative Zone, Convective Zone, Photosphere, Chromosphere, Corona**) with distinct astrophysical colors, plasma textures, interactive layer highlighting, and a 10-second 3D layer-assembly **Formation Process**.
6. **Zodiac (`#zodiac`)**
   - All **12 astronomical zodiac constellations** (*Aries* through *Pisces*) along the ecliptic, with star maps, Sun transit dates, mythology, and a clear explanation of **Astronomy vs. Astrology**.
7. **Deep Space (`#deep-space`)**
   - Six distinct 3D particle geometries: **The Milky Way** (barred spiral), **Nebulae** (layered ionized gas pockets), **Open Star Clusters**, **Globular Clusters** (dense spherical core), **External Galaxies** (4-arm spiral), and **Supernova Remnants** (expanding shockwave shell), each with a 10-second circular swirl-to-form **Formation Process**.
8. **Explorer (`#sky-explorer`)**
   - Virtual planetarium featuring a categorized **Star & Constellation Dropdown** covering every object on the site, live moving 3D/constellation focused previews, and a **Full Sky Map** mode with white constellation labels, pan, zoom, and toggleable constellation lines.

### ✦ Full-Sky Formation Process (~10 Seconds)
Clicking the green **Formation Process** button on Constellations, Star Stories, Anatomy, Zodiac, or Deep Space hides page panels while keeping the live 3D space background active, animating the selected structure step-by-step over ~10 seconds before automatically returning to the page.

---

## 🛠️ Tech Stack

| Technology | Purpose |
| :--- | :--- |
| **React 18 + Vite 6** | Component architecture & fast dev/build pipeline |
| **Three.js + `@react-three/fiber` + `@react-three/drei`** | 3D starfields, GLSL plasma & Milky Way shaders, satellites, stepped 3D cutaway & deep-space geometries |
| **GSAP** | Animation sequencing & scroll utilities |
| **Framer Motion** | Modal, telemetry, and overlay transitions |
| **Lucide React** | Minimalist astronomy & UI iconography |
| **CSS Custom Properties** | Deep-space midnight palette (`#02040d`, `#070e24`, `#e9c878`, `#9274e8`), glassmorphism, and responsive layouts |

---

## 📁 Project Structure

```text
├── .gitignore
├── index.html
├── package.json
├── vite.config.js
├── open-site.bat                        # Windows one-click launcher
└── src/
    ├── App.jsx                          # Page router & FormationOverlay controller
    ├── main.jsx
    ├── styles/
    │   ├── tokens.css                   # Deep-space color & typography tokens
    │   └── global.css                   # Glassmorphism, buttons & layout utilities
    ├── hooks/
    │   └── useMotionPreference.js       # Reduced-motion & device-tier detection
    ├── utils/
    │   └── spaceTextures.js             # Procedural star sprites, meteor tails & plasma textures
    ├── data/
    │   ├── constellations.js            # 8 constellations + star telemetry (NASA/IAU)
    │   ├── featuredStars.js             # Individual 3D star profiles
    │   ├── starAnatomy.js               # 6 stellar interior & atmospheric layers
    │   ├── zodiac.js                    # 12 ecliptic zodiac constellations
    │   └── deepSpace.js                 # Deep-space object catalog
    └── components/
        ├── Background/LiveSpaceBackground.jsx
        ├── Common/
        │   ├── RealisticConstellationMap.jsx
        │   └── FormationOverlay.jsx
        ├── Navbar/Navbar.jsx
        ├── Hero/HeroSection.jsx
        ├── Constellations/
        ├── StarsBehind/
        ├── MeetStars/
        ├── StarAnatomy/
        ├── Zodiac/
        ├── DeepSpace/
        └── SkyExplorer/
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** (v18+ recommended) and **npm**

### Installation & Development

```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/<your-repo-name>.git
cd <your-repo-name>

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Or on Windows, simply double-click **`open-site.bat`** to start the dev server and open `http://localhost:5173/` automatically.

### Production Build

```bash
npm run build
npm run preview
```

---

## 📡 Astronomical Data Attribution

All constellation boundaries, stellar classifications, distances, temperatures, and solar structure data are based on publicly available astronomical resources from **NASA**, the **International Astronomical Union (IAU)**, and **ESA (Gaia / Hipparcos)**.

---

<div align="center">

*“Somewhere, something incredible is waiting to be known.”*

</div>
