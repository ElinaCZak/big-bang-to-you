# Project brief for Claude Code

Read this whole file before every session. These rules apply to everything you build in this project. If a request from me ever conflicts with this file, point out the conflict and ask before going ahead.

## Who I am

- I'm Elina, an Honours Mathematics student at the University of Waterloo.
- I love space, physics, chemistry and biology, and I think about the origin of the universe constantly. This project is personal.
- My background: strong mathematics (calculus, linear algebra, proofs), **only high school physics and chemistry**, and first-year biology (genetics). Teach me the physics and chemistry as we go; never assume I already know it.
- I'm a visual learner. I understand things far better when I can see and manipulate them.
- My coding: Python, Racket, basic TypeScript/JavaScript, learning C++. I have built and deployed one serious TypeScript web app with Monte Carlo simulation, automated tests and CI.
- This project goes on my resume, LinkedIn and GitHub, and I'll be asked about it in interviews. I must be able to explain every line of it.

## What we're building

**From the Big Bang to You** — an interactive explorer of how the atoms in a human body came to exist, from the first seconds of the universe to the question of whether we are alone.

Six stages. **Each one must work and ship on its own.** If I stop after any stage, what exists is complete and worth showing.

**Build order (this order matters):**

1. **Stage 4 first — The periodic table of origins.** Every element coloured by where it was made: the Big Bang, dying low-mass stars, exploding massive stars, merging neutron stars, cosmic ray collisions. Click an element to see its story, how much of it is in a human body, and the source for that claim. This is the emotional centre of the project and the smallest thing worth publishing. Ship it before building anything else.
2. **Stage 1 — The first elements.** The universe expands and cools; hydrogen, helium and a trace of lithium form, and nothing heavier. Let me change the early conditions and see why the outcome is so constrained.
3. **Stage 2 — Stars as furnaces.** Set a star's mass and watch its life: how long it burns, what it fuses, how it ends. Show the main fusion chains and the energy released, and why iron is where fusion stops paying.
4. **Stage 3 — The scattering.** A 3D view of material thrown out by supernovae and neutron star mergers, enriching the gas that later forms new stars and planets.
5. **Stage 5 — Planets and chemistry.** How dust and gas gather into worlds, and where the chemistry relevant to life can occur. Treat the origin of life itself as an open scientific question, not a solved story.
6. **Stage 6 — Are we alone?** The Drake equation done honestly: the user enters a **range** (lowest, best guess, highest) for each term, and we run thousands of Monte Carlo simulations to produce a distribution of outcomes rather than a single number. Then show **which unknown term the answer depends on most**, and how much the final estimate would narrow if that one term were known. Explain plainly that the result reflects the user's own assumptions and nothing more.

A short timeline running through the whole site ties the stages together, with a sense of the enormous differences in scale between them.

## The mathematics and science

Wherever possible I want to **compute things, not just display them**. Explain the physics in plain language first, then the equation, then the code.

- Energy released by fusion from mass difference (E = mc²), and why binding energy peaks at iron.
- Rough stellar lifetime and luminosity scaling with mass, with the limits of those approximations stated.
- Expansion and cooling in the early universe, at the level my mathematics can follow.
- Habitable zone distance from a star's luminosity.
- Monte Carlo simulation with a **seeded random number generator** so results are reproducible, run in a **Web Worker** so the page never freezes. Reuse the approach from my previous project.
- For the Drake stage, use log-uniform ranges where terms span orders of magnitude, and explain why that choice matters.

**Where a real calculation is out of reach for my level, say so plainly in the code and on the page, and use cited published values instead of pretending to derive them.**

## Tests are required

Use Vitest. A feature is not done until it is tested. At minimum:

- The RNG with a fixed seed gives identical results every run.
- Unit conversions (solar masses, light years, parsecs, electron volts, kelvin) round-trip correctly.
- Fusion energy calculations match published values for known reactions within tolerance.
- Stellar lifetime scaling reproduces known reference values within tolerance.
- The Drake Monte Carlo reduces to the expected single answer when every range is a single point.
- Element abundance percentages in any pie or bar display sum to 100 after rounding.

## Tech stack

- Vite + TypeScript, deployed as a static site on GitHub Pages. **No backend server.**
- 3D: **Three.js** (MIT licence). I write renderers from scratch in a separate C++ project; here I want to ship. But comment clearly where rotation, projection and camera are set up, and relate it to doing it by hand.
- Charts: Observable Plot or D3. Mathematics rendering: KaTeX. Tests: Vitest. Accessibility: axe-core and Lighthouse.
- Git from day one, small commits, clear messages.

## Design

Serious, beautiful and scientific. Think a museum exhibit or a well-made science documentary, not a startup landing page.

**Never use:** gradients as decoration, glassmorphism, bubbly rounded cards, heavy drop shadows, emoji, sparkle icons, vague marketing slogans, or default Inter everywhere.

**Do use:**
- A dark background is allowed here and suits the subject, but keep it restrained: deep near-black, not a purple space-wallpaper gradient. Text contrast must still pass accessibility checks.
- A serif for headings, a clean sans for body, monospace with tabular figures for numbers. Self-host all fonts under the SIL Open Font License. **Never load fonts or anything else from an outside server.**
- Colour used as data, not decoration. Element origin colours must be colourblind-safe and always paired with a label or pattern.
- Plain, exact, unhyped language. Awe comes from the real facts, not from adjectives.
- Scale communicated honestly: when something cannot be drawn to scale, say so on the page.

## Legal and safety rules (non-negotiable)

- **Every scientific claim, number and image must come from a reputable, cited source with a working link that you have verified.** If you cannot verify it, leave it out. Never invent a figure, a date or a percentage. This matters more here than anywhere else, because the whole value of the project is that it is trustworthy.
- **Distinguish three things clearly on the page:** settled science, active scientific debate, and this model's simplifications. The origin of life and most Drake equation terms belong firmly in the second and third categories.
- **No images, data or text copied from NASA, ESA or anywhere else without checking the specific licence for that specific item** and crediting it as required. Many space images are freely usable but not all are, and credit lines are usually mandatory. Prefer generating visuals from data ourselves.
- **Data licensing:** only use datasets whose licence permits reuse. State the source and licence on the page and in THIRD_PARTY_NOTICES.
- Only permissively licensed libraries (MIT, BSD, Apache 2.0, ISC). Add an MIT LICENSE for my own code.
- **No accounts, no backend, no analytics, no tracking, no cookies, no third-party scripts.** Everything runs in the user's browser. Add a short Privacy page saying so.
- Add an **About and limitations** page explaining what the models assume and where they break down, written in plain language. Being honest about uncertainty is part of the work.

## Accessibility (WCAG 2.2 AA, non-negotiable)

3D and animation are the hard parts. Every 3D or animated view must have:
- A **2D or static alternative** with the same information, switchable with a clearly labelled button.
- A **plain-language text description** of what is being shown.
- The **underlying numbers in a table** the user can open.

Also: full keyboard control, including rotating 3D views with arrow keys; visible focus outlines; real labels on every control; text contrast at least 4.5:1; respect `prefers-reduced-motion` with no autoplay and a step control instead; works at 200% zoom and on phones; an Accessibility Statement page with a contact email.

## How to work with me

- **Teach me as we build.** Explain the physics and chemistry in plain language before the equations. I want to understand it, not just ship it.
- Work in **meaningful chunks**: finish a whole feature or stage, then stop and show me. Don't quiz me, and don't stop after every tiny step.
- At each stop, give me a short plain-language explanation (5 to 10 lines) of what the code does and the key ideas, so I can explain it in an interview.
- Ask me questions only when you genuinely need a decision from me.
- Comment the code clearly, especially the science and the mathematics.
- Commit after each working feature with a clear message.
- Keep a **DEVLOG.md**: what we built, what I learned, what's next.
- Write a **README.md** covering what it does, the science and mathematics behind each stage, how to run and test it, the accessibility approach, every data source with its licence, and the limitations.
- Tell me honestly when something is hard, uncertain or beyond what we can model properly. Never claim a feature works if it isn't tested, and never state a scientific fact you could not verify.
