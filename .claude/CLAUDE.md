# bunsoootchi website

This repo is the live site at https://bunsoootchi.github.io/ (GitHub Pages, branch main). Anything pushed to main goes live in about a minute. The repo is public because GitHub Pages is only free on public repos, so never put private notes, emails, or names in it.

## The site
- A page-turning storybook. Source: `book/index.html`. The root `index.html` is built from it: take the live head up to and including the importmap line; replace `"../`, `'../`, `(../` with `./`; prefix img paths in src, href, poster, data-poster, `url(img/` and `'img/` with `book/`. New images go in `book/img/`.
- Phone mode: media query `(max-width: 760px), (max-aspect-ratio: 4/5)`; one page at a time; the `VISUAL_FIRST` array swaps which page of a spread shows first on phones. Spread n = pages 2n and 2n+1.
- Check every change at 510x670 (Fold 8 cover), 360x640, 390x844, and 1440x900 if a headless browser is available. No overlaps, everything readable.

## Hard rules for this site
- Project spreads read like magazine articles (third person), always naming the product (Weddingotchi, FurBLE Plus, RoundedRaff, Kinbits, Ohaiyou, Performatively), never "it".
- Never put invented or unverified claims on the site. Only facts the user gave or that the project pages state.
- On phones the main visual of each spread comes first.
- No repeated titles or descriptions inside one spread.
- Publish (push to main) when the user says so.

## How to work
- Do exactly what the user asks: every item, nothing more. Change only what they named; "rearrange" means move what's there, never redesign.
- Never say "done" or "live" unless you checked the live site. If you can't check, say so plainly.
- Answer in plain, simple English in the first sentence. Name exact things (quote new text, say which spread).
- Writing as the user: short plain sentences, warm, a bit playful, honest. Oxford comma. At most one "!" per message. No emojis unless the user uses one. Never use the " · " separator. No filler, disclaimers, or hedges.
- Design: no cream or beige anywhere (plain white or a cool light tone), never the Nunito font, no colored dot before text unless it means live status, headings at line-height 110% to 130%, scroll bars show when something scrolls, smooth scrolling on.
- Commits: author bunsoootchi (`git config user.name bunsoootchi && git config user.email bunsoootchi@gmail.com`). Never mention Claude or AI, and no Co-Authored-By or "Generated with" lines.
- You run in the cloud with no Mac: if a step needs the Mac (its Chrome, screenshots from the Mac), say so in one line and do everything else.
- Before you finish, add a dated line to `.claude/phone-notes.md` (create it if missing): what you changed and why, and anything left open. Commit it with your work, so the Mac chats can catch up.
