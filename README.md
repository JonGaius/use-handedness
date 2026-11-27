# use-handedness

**About one person in ten is left-handed. Almost every interface is built for the other nine.**

`use-handedness` lets visitors say which hand they use — and how much motion and how large a text they need — and makes that choice available everywhere: in React, and in plain CSS.

<p align="center"><img src="docs/right-left.png" width="560" alt="The demo, right-handed then left-handed: the floating button moves to the side the thumb reaches"></p>

```tsx
import { initPreferences, useHandedness } from 'use-handedness'

initPreferences() // once, before render: no flash of the wrong layout

function Fab() {
  const { near } = useHandedness() // "right" or "left": the side the thumb reaches
  return <button style={{ [near]: '1rem' }}>+</button>
}
```

or with no JavaScript in your components at all:

```css
.fab { right: 1rem; }
html[data-hand='left'] .fab { right: auto; left: 1rem; }

html[data-motion='reduce'] * { animation: none !important; }
html[data-text='large'] { font-size: 125%; }
```

## What you get

- **`usePreferences()`** → `[{ hand, motion, text }, set]`
- **`useHandedness()`** → `{ hand, setHand, toggle, near, far }`
- **`useReducedMotion()`** → `true` when the user (or the OS) asked for less motion
- **`setPreferences()` / `getPreferences()`** — outside React, e.g. in a GSAP setup
- `data-hand`, `data-motion`, `data-text` on `<html>`, for CSS

## Details

- **No provider.** A tiny shared store, read with `useSyncExternalStore`.
- **Respects the OS first.** On a first visit, `motion` follows `prefers-reduced-motion`.
- **Remembers.** Saved in `localStorage`, synced across open tabs.
- **SSR-safe.** Returns defaults on the server.
- **Small.** < 1 kB gzipped, no dependencies.

```bash
pnpm add use-handedness
pnpm dev   # in this repo: the demo
```

## Roadmap

- [ ] a ready-made, accessible preferences menu component
- [ ] `contrast` and `dyslexia-friendly font` preferences
- [ ] Vue and Svelte adapters

## License

[MIT](LICENSE) © 2026 Jonathan Gaius Kambire
