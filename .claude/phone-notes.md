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
- Later the same day, published to main (the user said yes): faster loading (the user said the site took about a minute). Before, the page stayed blank until Google Fonts answered, and up to 23 files loaded at once.
  - Fonts are now our own trimmed copies in `art/fonts/`, so nothing on the page waits for another website. Ohaiyou's little mood labels (happy, calm, excited) used Nunito (not allowed), now Figtree.
  - The logo has smaller copies (`logo-sticker-800.webp`, `logo-sticker-1200.webp`), phones get `still-phone.webp`, and a tiny blurry scene is inside the page itself.
  - Pictures for the next pages wait until the first page is finished or someone turns a page (`quiet`, `nearby()`, and `rest` in the script).
  - Loading screen: `#load`, right at the top of the body. bunsoootchi bounces on the slime. It only appears if the page takes longer than .8 seconds.
  - MAC: all of this is in `index.html` only. The head changed too (it now closes before the big style block), so copy the whole new layout into `book/index.html` before building, and don't bring back the Google Fonts link.
  - If the 3D scene's look changes, remake `still-phone.webp` (1240 wide) along with the other two stills. The loader's two cutouts are inside `index.html`.
- Later the same day, NOT published yet (the user wants to see it first): a round attack button in the lower right of the 3D scene, because nothing told people they can click the fighters. It alternates the two fights and shows a cooldown until the fight ends. Clicking bunsoootchi or the slime still works.
  - `index.html`: the `.attack` styles, `addAttack()`, one line in `snapshot()` so the button's copy holds still on a turning page, and `aria-hidden` moved from the scene to its still picture so screen readers can reach the button.
  - `art/hero3d/hero3d.js` (now `?v=38`): `startHero` returns `{attack}`, and the scene box sends a `fight` event with the fight's length in seconds, or 0 when it ends.
  - With reduced motion on, there is no moving scene, so there is no button.
  - MAC: copy these `index.html` edits into `book/index.html` too.
