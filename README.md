# Bunk Buddy — Kinetic 75% Attendance Studio (Level 1 - Task 2)

**Live Demo:** https://bunkbuddynivesh.netlify.app/

## Overview
**Bunk Buddy** is an interactive 75% attendance calculator and multi-subject semester tracker built for college students as part of the **Ascent Labs Web Development & Designing Internship**. Beyond computing live attendance percentages, it calculates the exact number of lectures you can safely skip—or must attend consecutively to recover—paired with real-time kinetic visuals.

## Tech Stack
- **HTML5:** Semantic bento-grid layout and accessible form controls
- **CSS3:** Ceramic Light & Carbon Dark theme system (`data-theme` CSS variables), Bento Grid responsive architecture, animated dual-layer SVG liquid waves, floating bubbles, and micro-interactions
- **Vanilla JavaScript:** Real-time attendance margin solver, strict input validation, smooth number interpolation (`requestAnimationFrame`), HTML5 Canvas confetti engine, and `localStorage` persistence

## Key Features Implemented
- **Instant 75% Attendance Engine:** Calculates live percentages, exact safe-bunk cushions ($\ge 75\%$), or consecutive recovery streaks ($< 75\%$) as you type or tap the `−` / `+` steppers
- **Animated Liquid Telemetry Tank:** Dual-layer SVG wave vessel that rises and morphs dynamically across Safe (Emerald), Warning (Amber), and Critical (Coral) states against an etched 75% threshold line
- **Visual Forecast Timeline:** Generates an animated lecture-by-lecture projection strip (`BUNK #1`, `ATTEND #1`, etc.)
- **Strict Input Validation:** Blocks negative numbers, decimals, zero total classes, or `attended > total` with an animated shake alert
- **Level-Up Multi-Subject Semester Board:** Save unlimited subjects, log lectures with one-click `+ Present` / `+ Bunk` buttons, track overall semester aggregate attendance, and persist all data automatically in `localStorage`
- **Studio Theme Switcher & Demo Presets:** Instant Light/Dark mode toggle, 1-click Safe/Danger demo presets, and a Canvas confetti burst when adding safe subjects

## Reflection
- **What I built:** A Bento-grid attendance analytics dashboard featuring a live liquid-fill vessel, strict input validation, visual class simulation timeline, and a persistent multi-subject tracker.
- **What broke:** Floating-point precision edge cases occasionally caused exact 75% boundary calculations to miscount safe bunks by 1, and duplicate DOM IDs initially stopped event listeners from binding properly; resolved by adding an epsilon (`1e-9`) guard to the `Math.floor`/`Math.ceil` formulas and keeping the HTML structure clean.
- **What I would do differently:** Add a customizable attendance threshold slider (e.g., 75%, 80%, or 85%) and a CSV/PDF export option for semester attendance summaries.
