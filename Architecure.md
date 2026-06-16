# 🎆 Demo Day — Architecture & Design Document
*A celebration site for Lakshya. Built with love.*

---

## Vision

A single-page, fully animated experience that opens like a night sky coming alive. It feels handmade, warm, and completely personal — not a template, not a portfolio piece. Someone made this specifically for one person. You feel that immediately.

The experience has a clear emotional arc:
**Celebration → Wonder → Love**

---

## Tech Stack

- **Single HTML file** — no frameworks, no build step, no dependencies except Google Fonts
- **Vanilla JS + Canvas API** — for fireworks and particles
- **CSS animations** — for stars falling, heart pulse, text fade
- **Google Fonts** — Playfair Display (display), DM Sans (body/utility)
- **Deployable** — drop on Netlify, Vercel, or GitHub Pages in under 2 minutes
- **Fully responsive** — works on phone and desktop, same experience

---

## File Structure

```
index.html        ← everything lives here, self-contained
```

That's it. One file.

---

## Design System

### Palette

```
--bg:           #050810   deep space black (hint of blue, not void black)
--gold:         #F5C84A   warm celebration gold
--rose:         #F07A8A   soft rose, used on heart pulse
--coral:        #F0855A   firework burst accent
--silver:       #C8D8F0   star and particle color
--text:         #F5EFE0   warm off-white, never pure white
--text-muted:   #8A9BB5   for "made with love", subtle elements
--halftone:     #C8D8F0   at 4% opacity overlay
```

### Typography

```
Display:  Playfair Display — italic, used for the note and "Lakshya" burst
Utility:  DM Sans — for "made with love" only, tiny, light weight
```

### Texture

A halftone dot pattern SVG overlaid at 4–5% opacity as a `background-image` on the body. Repeating dot grid, 6px spacing. Gives a vintage astronomy poster feel — analog warmth over digital animation.

```css
background-image: radial-gradient(circle, #C8D8F0 1px, transparent 1px);
background-size: 18px 18px;
opacity: 0.045;
```

---

## Animation Arc — Exact Sequence

### Phase 0 — Arrival (0s)
- Screen is `#050810`, completely dark
- Halftone texture already visible at 5% opacity
- Particle field already alive — 90 silver dust motes drifting slowly
- 1.2s pause, then Phase 1 begins

### Phase 1 — Fireworks (1.2s – 12s)
- 5 firework bursts, wordless — pure explosion + spark trails
- Each burst: random position in upper 60% of canvas
- Colors cycle: gold → coral → rose → gold → coral
- Sparks trail outward and fade with gravity
- Gap of ~1.5–2s between each burst (feels like real fireworks, not machine-gun)
- After 5th burst, 1s pause

### Phase 2 — Lakshya Burst (12s – 14s)
- 6th and final firework — the biggest one
- Explodes center-top of canvas
- Sparks are gold, larger than previous bursts
- As sparks fade, the name **"Lakshya"** fades in at the burst center
- Playfair Display italic, ~52px on desktop / 32px mobile
- Color: `#F5C84A` gold
- Stays on screen for 2.5s then gently fades out

### Phase 3 — Sky Settles (14s – 16s)
- No fireworks, particles still drifting
- Brief quiet moment — intentional breath before the next act

### Phase 4 — Stars Fall (16s – 24s)
- 28–32 individual stars fall from top of screen, one by one
- Each star: small silver `✦` or `•`, 3–5px
- They fall with slight horizontal drift — not perfectly vertical, feels organic
- They decelerate as they near their target position
- Target positions form a **heart shape** centered on screen
- Stars arrive and "click" into place with a tiny twinkle

### Phase 5 — Heart Pulse (24s – 26s)
- All stars now form the heart
- Heart glows: gold → rose → gold
- One slow, single pulse — like it's alive
- Scale: 1 → 1.06 → 1 over 1.8s
- Then settles. Heart stays visible but dims slightly.

### Phase 6 — The Note (26s – 38s)
- Heart fades to 30% opacity, becomes background
- Note appears in the center, word by word
- Playfair Display italic, warm off-white
- Each word fades in with a 120ms gap
- Line breaks preserved exactly as written
- Full note:

```
Lessgooo, Demo Day is finally done.
I've been looking forward to saying that for so long.

I'm really proud of you. Not because of today specifically,
but because I've seen how much work, energy and work
you've put into everything leading up to it.
Getting to watch you go through all of it
has honestly been really special.
You always give things your all,
and it's one of the things I admire most about you.

I'm just very, very proud of you.
Love you pilkusiiiii
```

### Phase 7 — Made With Love (38s+)
- After note is fully visible, 2s pause
- `"made with love ♥"` fades in at very bottom of screen
- DM Sans, 11px, `--text-muted` color
- Stays forever

---

## Canvas & Particle System

### Particle Field
```
count:      90 particles
size:       1–2.5px random
opacity:    0.15–0.45 random per particle
speed:      very slow — 0.1–0.3px per frame
direction:  random, each particle has its own vector
behavior:   wrap around edges (not bounce)
color:      --silver (#C8D8F0)
```

### Firework System
```
Each burst:
  - explosion origin: random x in 20–80% width, random y in 15–55% height
  - particle count: 80–110 per burst
  - particle speed: 2–6px initial, gravity: 0.06 per frame
  - fade: opacity decreases from 1 → 0 over 1.8s
  - trail: each spark leaves 3 ghost positions behind it
  - colors: varies by burst number (gold, coral, rose cycles)

Lakshya burst:
  - origin: center-top (50% x, 25% y)
  - particle count: 140 (bigger)
  - all particles: gold (#F5C84A)
  - "Lakshya" text fades in at origin after 0.4s
```

### Heart Constellation
```
Heart formula (parametric):
  x = 16 sin³(t)
  y = 13 cos(t) − 5 cos(2t) − 2 cos(3t) − cos(4t)

Scale to ~220px tall on desktop, ~160px on mobile
Center: 50% x, 48% y
Star count: 30 points sampled along the curve
Each star starts at random top-of-screen position,
animates to its heart coordinate over 0.8–1.4s (staggered)
Uses CSS transition or JS lerp
```

---

## Responsive Behavior

| Element | Desktop | Mobile |
|---|---|---|
| "Lakshya" text | 52px | 30px |
| Note text | 20px | 16px |
| Heart size | 220px tall | 150px tall |
| Firework spread | Full canvas | Full canvas |
| "made with love" | 11px | 11px |

---

## Whimsy Details (don't skip these)

- Stars have a tiny random `rotate` animation while falling — they spin slightly as they drop
- Each star twinkles once when it lands (opacity flicker, 200ms)
- The particle field has 3–4 slightly larger particles (4px) that drift slower — feels like cosmic dust vs fine particles
- The note's last line `"Love you pilkusiiiii"` — give it a beat of extra delay before it appears. Let the rest of the note land first.
- Cursor on desktop: `cursor: default` everywhere — no pointer, this isn't interactive. It's a gift, not an app.
- No loading spinner, no scroll, no buttons. It just starts.

---

## Deployment

1. Save as `index.html`
2. Go to [netlify.com/drop](https://netlify.com/drop)
3. Drag and drop the file
4. Get a URL in 10 seconds
5. Send to Lakshya

---

## What Makes This Not Boring

- The halftone texture makes it feel printed and handmade, not digital-generic
- Playfair italic on a dark background reads romantic, not corporate
- The "Lakshya" firework burst is personal and unexpected — not a word like "brilliant", his actual name in the sky
- The heart is made of stars, not drawn — it earns its shape
- The note appears word by word so he actually reads it slowly
- "made with love" is so small it feels like a secret

---

*Hand this doc to Claude Code. It has everything it needs.*