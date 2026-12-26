# Phone notes

## 2026-12-26: 3D scene, faster and re-lit
- Why: load fast on slow internet, look like claymation, and use Kidbash: Super Legend's colours.
- `art/hero3d/hero3d.js` is a new small renderer with no three.js. Colours are listed at the top. Clay is clay; steel, gold, glass, and slime are real materials. It moves at 12 poses a second.
- `art/hero3d/scene.bin` (98 KB) replaces `scene.glb` on the page. How to remake it: `art/hero3d/build/README.md`.
- `still-wide.webp` and `still-tall.webp` show until the live scene is ready.
- Never change the shapes or proportions of the user's models (no neck, no moved head). If the helmet looks wrong, fix the glass.
- `index.html` was edited directly, because `book/index.html` is not in this repo. MAC: copy these into `book/index.html` before the next build, or it will undo them: the `.scene` CSS, the `scene-still` div, `started`, and `loadScene()`. The two still-picture preload lines are in the head.
- Open: not published to main yet. Old files no longer used by the page: `art/hero3d/three/`, `wooden_lounge_512.hdr`. `scene.glb` is the source model, keep it.
- Later the same day: made the slime a bit darker because the user asked (slime light and tint numbers in `hero3d.js`). Remade both still pictures to match, and raised the versions in `index.html` (`hero3d.js?v=36`, stills `?v=2`).
