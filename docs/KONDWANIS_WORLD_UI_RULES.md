# Kondwani's World — interface quality rules

Applies to the portfolio's public-facing UI and future refinements.

## Product principle
The website is a portfolio, not an animation showcase. A visitor should understand who Kondwani is, see his work, and reach a section without learning a novel interface. Six colored-liquid vials are a visual alternative to the persistent, accessible section links. The scene remains still until a real interaction occurs.

## Composition
- One typographic focal point: “Kondwani’s World.”
- One instruction: “Pick a vial to analyze it.”
- One visual composition: six vials, a pipette, a microscope, and a slide.
- Keep the name “Kondwani Levy Phiri” in the sidebar and immediate résumé access in the toolbar.
- Use the existing EB Garamond/Instrument Sans pairing, parchment, charcoal and sage palette. Do not introduce another font or a new color system.
- No floating cells, unnecessary progress rings, duplicate hero cards, excessive gradient/glow, glassmorphism, decorative skeletons, fake macOS traffic lights, or dense text on the opening page.
- Align objects on a clear grid. Use whitespace instead of extra boxes and dividing lines.
- At narrow widths, use two rows of three readable, keyboard- and touch-operable specimens rather than tiny six-column labels.

## Motion: intentional, not performative
The user supplied a video called “Ai instructions.mp4” featuring ten interaction patterns. It is a reference for craft, **not** a list of effects to add.
- **Press/squash response:** A very small pressed-scale response on vials communicates activation.
- **Button-to-progress handoff:** Once a vial is chosen, the single instruction becomes “Analyzing [section]…” and the pipette transition begins. No blocking spinner or new panel is added.
- **Origin-aware transition:** The microscope reveal begins from the eyepiece's measured on-screen coordinates rather than always opening from the screen center.
- Avoid decorative magnetic cursor movement, gratuitous tilt, unrelated heart animations, expanding search widgets, and menus that have no real role in this portfolio.
- Hover transitions <= 200 ms; forward navigation approximately 2.5–3.5 s, with a shorter mobile variant. Reduced-motion users use normal links without choreography.
- Never hide or delay page content merely to show an effect. Always provide standard links for direct navigation, browser history and keyboard use.
- An animation must clean up on unmount and must never lock navigation indefinitely.

## Engineering and review
- Maintain existing Research, About, Experience, Leadership, Journal, Extras, Spotify, chess, Court Vision, résumé viewer and Studio without fabrication or database changes.
- Make changes on the dedicated feature branch. Do not modify main, the current V3 reference branch, production secrets or database schema.
- Confirm TypeScript, Next.js prerendering, mobile navigation, focus, touch targets, reduced motion and route history before considering merge.
- Re-check the rendered UI at mobile and desktop widths. Source review alone does not prove layout quality.
