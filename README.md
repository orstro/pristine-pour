# Pristine Pour — demo website

A clean, Apple-inspired one-page site for **Pristine Pour** (specialty coffee
roasters, Icon Tower, Prishtinë), written in Albanian. Built as a **sales
prototype** you can send to the café.

**Brand site only — no online shop.** The focus is white space, big tight
type, large photography and subtle motion. No frameworks, no build step, no
dependencies.

```
pristine-pour/
├── index.html          → all content (Albanian)
├── styles.css          → design system + every animation
├── script.js           → nav, tabs, reveals, counters, parallax, form
├── assets/             → photos + Blender renders (see assets/README.txt)
├── blender/
│   ├── build_scene.py  → generates the 3D images (Cycles)
│   └── pristine-pour-scene.blend
├── README.md           → this file
└── PITCH.md            → outreach messages + pricing (Albanian)
```

---

## 1. How to view it

**Quickest:** double-click `index.html`.

**Recommended:** run a tiny local server from the `pristine-pour` folder:

```powershell
python -m http.server 5500
```

Then open <http://localhost:5500>.

---

## 2. Design & motion

The look is deliberately **light and quiet**: white background, near-black
ink, one warm coffee accent, `Inter`, large rounded imagery, soft shadows.

Motion is CSS + a little vanilla JS (no video):

- scroll reveals with staggered delays
- animated counters (100%, 14 ditë, 3)
- roast meters that fill on scroll
- hero image settles in on load
- card / gallery hover zoom
- brew tabs (V60, French Press, Espresso, Moka)
- mobile menu, sticky blurred nav, newsletter form + toast

### Motion toggle

The nav has a **lightning button** (`#motionToggle`). It turns animations on or
off and remembers the choice in `localStorage` under `pp-motion` (`"on"` /
`"off"`). The class is applied to `<html>` (`motion-on` / `motion-off`) by an
inline script *before* CSS loads, so there is no flash.

> The demo ships with motion **on** by default. This also means it still
> animates when the operating system has "reduce motion" enabled — useful for
> showing the prototype on any machine. Visitors who prefer calm can press the
> lightning button.

Content is gated behind a `.js` class: if JavaScript ever fails, everything is
still visible instead of blank.

---

## 3. Assets — Blender renders + real photos

Two kinds of images live in `assets/`:

| File | Used for | Source |
| --- | --- | --- |
| `3d-hero.jpg` | Hero (16:9) | **Blender / Cycles render** |
| `3d-portrait.jpg` | Brewing split section (8:9) | **Blender / Cycles render** |
| `3d-bag.jpg` | Etiopia product card | **Blender / Cycles render** |
| `3d-beans.jpg` | Kolumbia product card | **Blender / Cycles render** |
| `3d-brew.jpg` | Pristine Blend card (V60) | **Blender / Cycles render** |
| `3d-latte.jpg` | Gallery (top-down cup) | **Blender / Cycles render** |
| `3d-pour.jpg` | Gallery (kettle pouring) | **Blender / Cycles render** |
| `hero.jpg` | Photo fallback | CC0 photo |
| `bag.jpg` | Photo fallback | CC0 photo |
| `beans.jpg` | Gallery | CC0 photo |
| `latte.jpg` | Photo fallback | CC0 photo |
| `pourover.jpg` | Photo fallback | CC0 photo |
| `interior.jpg` | Gallery — big tile | CC0 photo |
| `barista.jpg` | Gallery | CC0 photo |

The photographs are **CC0 / public domain** (sourced via the Openverse API and
StockSnap), so they are safe to use in a pitch. Swap in the café's own photos
before the final sale — that is what makes it feel truly theirs.

Every `<img>` has explicit `width`/`height` so layout never jumps while
loading, and lazy images stay hidden until their section is near.

---

## 4. Customize it

- **Colors / fonts:** the `:root` variables at the top of `styles.css`.
- **Text:** everything is in `index.html`, in Albanian.
- **Contact details:** search `index.html` for:
  - `+383 49 525 338`, `tel:+38349525338`, `wa.me/38349525338`
  - `@pristinepour` / `instagram.com/pristinepour` ← replace with the real handle
  - the Google Maps `src` (currently `Icon Tower Prishtina`)
- **Menu / roast cards:** the "Kokrrat" section — edit names, tasting notes and
  `data-level="30/60/88"` on each roast meter.
- **Demo label:** the footer shows `Koncept demo · dizajn & zhvillim`. Remove it
  (or put your own contact there) once the site is sold.

---

## 5. Publish it (so you can send a real link)

A live link converts far better than a file:

1. **Netlify Drop (fastest, free):** <https://app.netlify.com/drop> → drag the
   whole `pristine-pour` folder. You get a URL like
   `pristine-pour-demo.netlify.app` in seconds.
2. **Vercel:** `vercel` inside the folder, or drag-and-drop in the dashboard.
3. **GitHub Pages:** push the folder to a repo and enable Pages.

Buy a proper domain later (e.g. `pristinepour.com`) — that is part of what the
client pays for.

---

## 6. Re-rendering the 3D images (Blender)

`blender/build_scene.py` builds the whole studio set from scratch — ceramic
cup, saucer, crema, beans (with seam groove), a printed coffee bag, a V60
dripper on a carafe and a gooseneck kettle — then renders **seven** images into
`assets/`. Nothing external is required (no HDRIs, no textures, no add-ons).

This machine uses a **portable Blender 4.5 LTS** (nothing installed globally):

```powershell
$blender = "C:\Users\PC\AppData\Local\Temp\opencode\blender-dl\blender-4.5.17\blender-4.5.17-windows-x64\blender.exe"

# fast low-res preview (a few seconds per frame)
$env:PP_PREVIEW = "1"
& $blender -b --python ".\blender\build_scene.py"

# final quality
Remove-Item Env:PP_PREVIEW
& $blender -b --python ".\blender\build_scene.py"
```

Outputs: `assets/3d-hero.jpg` (2400×1350), `assets/3d-portrait.jpg`
(1200×1350), `assets/3d-bag.jpg` (1200×1260), `assets/3d-beans.jpg`
(1200×1260), `assets/3d-brew.jpg` (1200×1260), `assets/3d-latte.jpg`
(1200×1200), `assets/3d-pour.jpg` (1200×1500). The scene is also saved as
`blender/pristine-pour-scene.blend` so you can open it in the UI and tweak it.
A full run takes a few minutes on CPU; `PP_PREVIEW=1` renders everything in
about 15 seconds so you can check composition quickly.

If you later install Blender normally, just replace the `$blender` path with
`blender` — the script is version-agnostic (4.2+).

---

## 7. Reuse for the other cafés (10-minute reskin)

1. Copy the `pristine-pour` folder → rename (e.g. `cafe-de-lame`).
2. Change name/logo text, phone, address, Instagram and hours in `index.html`.
3. Swap the palette in `styles.css` `:root` if you want a different feel.
4. Replace the Kokrrat section with their menu (smoothies for Takeaway, cakes
   for Bake&Cake, …).
5. Redeploy to Netlify Drop.

Repeatable productized service — see `PITCH.md` for pricing and messages.
