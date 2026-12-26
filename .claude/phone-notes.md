# Phone notes

## 2026-12-26: 3D scene, faster and re-lit
- Why: load fast on slow internet, look like claymation, and use Kidbash: Super Legend's colours.
- `art/hero3d/hero3d.js` is a new small renderer with no three.js. Colours are listed at the top. Clay is clay; steel, gold, glass, and slime are real materials. It moves at 12 poses a second.
- `art/hero3d/scene.bin` (98 KB) replaces `scene.glb` on the page. How to remake it: `art/hero3d/build/README.md`.
- `still-wide.webp` and `still-tall.webp` show until the live scene is ready.
- Never change the shapes or proportions of the user's models (no neck, no moved head). If the helmet looks wrong, fix the glass.
- `index.html` was edited directly, because `book/index.html` is not in this repo. MAC: copy these into `book/index.html` before the next build, or it will undo them: the `.scene` CSS, the `scene-still` div, `started`, and `loadScene()`. The two still-picture preload lines are in the head.
- Published to main on 2026-12-26 (the user said yes). Old files no longer used by the page: `art/hero3d/three/`, `wooden_lounge_512.hdr`. `scene.glb` is the source model, keep it.
- Later the same day: made the slime a bit darker because the user asked (slime light and tint numbers in `hero3d.js`). Remade both still pictures to match, and raised the versions in `index.html` (`hero3d.js?v=36`, stills `?v=2`).
- Later the same day: clicking bunsoootchi or the slime now starts a proper fight (the user asked). Both are written frame by frame in `art/hero3d/fight.js` (how to read it is at the top of that file). Click bunsoootchi: stab, slash, he gets headbutted, jumps on the slime, and backflips home. Click the slime: it rams him, spits goo twice, he slices it, then spins in. A click during a fight queues the next one.
- `scene.bin` was repacked so his head, arms, and legs, and the slime's eye and drops, can move on their own, and so their backs are there when they turn. No shape was changed. Only his clay body squashes in a fight, never the head, helmet, or blades.
- Fixed: on phones the text layer `.letter .pad` covered the scene, so taps never reached the fighters. MAC: also copy the new `.letter .pad` line in the CSS and the `fight.js` line in `loadScene()` into `book/index.html`.
