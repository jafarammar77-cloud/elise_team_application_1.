---
name: "ELISE"
description: "A student-led community turning medical knowledge into meaningful action."
colors:
  background: "#f9fdff"
  foreground: "#123c58"
  card: "#ffffff"
  card-foreground: "#123c58"
  popover: "#ffffff"
  popover-foreground: "#123c58"
  primary: "#0875b1"
  primary-foreground: "#ffffff"
  secondary: "#e6f6ff"
  secondary-foreground: "#123c58"
  muted: "#e6f6ff"
  muted-foreground: "#47677a"
  accent: "#dff4ff"
  accent-foreground: "#123c58"
  destructive: "#b32935"
  border: "#bbdce9"
  input: "#bbdce9"
  ring: "#0875b1"
  sidebar-ring: "oklch(0.708 0 0)"
  sidebar-border: "oklch(0.922 0 0)"
  sidebar-accent-foreground: "oklch(0.205 0 0)"
  sidebar-accent: "oklch(0.97 0 0)"
  sidebar-primary-foreground: "oklch(0.985 0 0)"
  sidebar-primary: "oklch(0.205 0 0)"
typography:
  display:
    fontFamily: "\"Fredoka Variable\", sans-serif"
  body:
    fontFamily: "Nunito"
rounded:
  sm: "calc(var(--radius) * 0.6)"
  md: "calc(var(--radius) * 0.8)"
  lg: "0.625rem"
  xl: "calc(var(--radius) * 1.4)"
  2xl: "calc(var(--radius) * 1.8)"
  3xl: "calc(var(--radius) * 2.2)"
  4xl: "calc(var(--radius) * 2.6)"
---

<!-- Generated from .project/DESIGN_SYSTEM.md + app/globals.css by the engine. Tokens above are normative and mirror the CSS; edit the CSS and DESIGN_SYSTEM.md, not this file. -->

## Overview

ELISE’s sky-blue student poster translated into an inviting website, with white window frames, playful stars and original photographs.

## Colors

- Sky blue: #48b5f0
- Deep blue: #0875b1
- Ink: #123c58
- Paper: #ffffff
- Pale blue: #e6f6ff

Declared in `globals.css` as `--color-*` and mirrored in the frontmatter. Use the token, never a raw hex.

## Typography

- Headings: Fredoka
- Body: Nunito

- Display: `"Fredoka Variable", sans-serif`
- Body: `Nunito`

## Layout

Rounded frames and controls, spacious layouts, white window outlines, and a subtle poster grid.

## Shapes

Radii: `sm` calc(var(--radius) * 0.6), `md` calc(var(--radius) * 0.8), `lg` 0.625rem, `xl` calc(var(--radius) * 1.4), `2xl` calc(var(--radius) * 1.8), `3xl` calc(var(--radius) * 2.2), `4xl` calc(var(--radius) * 2.6)

## Do's and Don'ts

- Voice: Friendly, student-led, welcoming and direct.

- Do load faces through Fontsource, never the next/font/google loader.
- Don't introduce a colour or radius that isn't a token above.
- Don't use gradient text, or a purple/violet gradient as the brand signal.
- Don't use bounce or elastic easing; real objects decelerate smoothly.
