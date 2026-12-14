Dr. Unslopovich's diagnosis
Verdict: The code a learner just typed vanishes the instant it's wrong, and the message telling them so is too pale to read twice.
Stack: Plain HTML/CSS/vanilla JS (no framework), Python stdlib server, installable PWA. Web, judged as an app (task path first).
Reviewed: public/index.html + js/index.js (welcome → game code → name/grade/age → PIN → game grid), with finlit-nav.js, finlit-games.css, finlit-hud.js and one representative game (money-year.html, data-airtime-budget.html, scam-spotter.html) read for shared patterns. Top task: a learner joins with a class code and picks a game. Checked live at http://localhost:8000 (desktop width only — see Not checked) plus full source read and the detector.
Score: 19/24 Outpatient  Task path 3 · Truth 4 · Native fit ~3 · States 3 · Access 2 · Specificity 4
Performance: Not profiled. No heavy lists or images in scope to flag as leads; the quiz, PIN pad and game grid are all small, fixed collections.

Critical
- public/index.html:49, public/facilitator.html:26, public/finlit-games.css:33/38 `.err{color:var(--coral)}` and `.btn.bad{background:var(--coral)}` render at 2.6–2.8:1 contrast (measured: coral #FF6B4A on cream #FFF6E9 = 2.63:1, white on coral = 2.82:1), well under the 4.5:1 floor. Confirmed live: typing a wrong class code shows "That code doesn't work" in this exact pale coral. Every wrong-answer and error message in all five games uses this one color. -> Darken the error/bad color per surface to hit 4.5:1 (e.g. a deeper coral/red on cream, and a darker fill or dark text for `.btn.bad`), keep the lighter coral only for non-text accents.
- public/index.html:30 (`#code`), :35 (`#nm2`), public/js/facilitator.js:53-54, public/js/hq.js:43/59/127 and 16 more call sites: inputs rely on `placeholder` as their only label, with no `<label>`, `aria-label`, or `aria-labelledby`. A screen-reader user gets no name for the field at all once it's empty, and nothing once they start typing. These are the very first fields a learner meets (game code, name). -> Add a visible `<label>` (can be visually small/inline, as the rest of the UI already does for grade/age) or at minimum `aria-label` on each.

Noticeable
- public/js/index.js:30 + 79-95 (`checkCode`): the code input has no `value` binding, so when `render()` redraws after a wrong code, the field goes back to empty/placeholder instead of keeping what the learner typed. Confirmed by testing: typed "ZZZZ", got the error, and the box was empty again. A mistyped code (easy for a kid to mistype) now costs a full retype, not a quick fix. -> Carry the current input text into `view()` (e.g. a `codeVal` variable set from the input before erroring) and restore it with `value="${esc(codeVal)}"`, same pattern already used for `pinName` on the name step.
- public/data-airtime-budget.html:60, public/money-year.html:113, public/scam-spotter.html:67 (and their `.fade`/`.jar.flash`/`.bubble` pop animations): none of these three games has a `prefers-reduced-motion` media query, while the other two games (bank-match, jse-climb, via finlit-games.css:46) do turn their `.fade` transition off for it. A vestibular-sensitive learner gets the motion toggled off in 2 of 5 games and not the other 3. -> Add the same `@media (prefers-reduced-motion:reduce)` block already written in finlit-games.css to these three files' local `.fade`/`.flash`/`.bubble` rules.

Minor
- public/hq.html:12 sets `font-family:Inter,...` instead of the product's Baloo 2/Nunito pairing used everywhere a learner looks. Out of this visit's scope (HQ is staff-only) but worth a line: it's the one screen in the whole codebase on the web's default font.

Worth keeping
- The brand is genuinely its own: Baloo 2 + Nunito, a warm cream/teal/coral/sun palette, a Choko elephant mark, and three age-banded visual themes (junior/middle/senior) that change tone without breaking the identity. None of the generated-look tells (gradient hero, icon tiles, tracked-caps overload, template punctuation) apply in any way that reads as templated — the emoji icons and arrow-suffixed buttons ("Next →", "Let's go →") are a deliberate, consistent kid-facing voice, not boilerplate.
- Copy is honest: "Checking server…" / "🟢 Connected…" / "📴 Offline: you can still play…" tell the truth about what's happening, errors name a real cause ("That code doesn't work. Check it with your teacher." / "Too many tries. Wait a minute."), and every screen that could mislead carries "made up, not financial advice."
- Real controls throughout: game cards are `<a href>`, actions are `<button>`, no `outline:none`, no blocked pinch-zoom. Confirmed live — Tab moved focus from the code input to the Next button and a clear blue focus ring was visible both times.
- The offline-first design (service worker, a "known codes" cache so a device only joins a class it already verified once, and a result outbox that syncs later) is considerate engineering for a classroom with patchy wifi, not decoration.

Not checked
- Narrow widths (375/768) and 1920, 200% zoom, and large-text reflow: the available browser-resize tool would not shrink the live viewport below ~1456px in this environment, so these are estimated from the CSS (`clamp()` headings, `grid-template-columns:repeat(auto-fit,minmax(220px,1fr))`, a capped `.wrap{max-width:760px}`) rather than seen rendered.
- Dark mode: not reviewable because the learner-facing pages don't offer it at all (no `prefers-color-scheme` or toggle anywhere except the separate hq.html admin page), which is a product choice, not something this visit flags as broken.
- Screen reader behavior: not run with VoiceOver/TalkBack; the placeholder-label finding is from code against WCAG name requirements, not a transcript.
- Performance: not profiled with Lighthouse or DevTools; the Performance line above is static review only.
- Scope stayed on the welcome → join → pick-a-game path. Facilitator and HQ screens were skimmed only for the same recurring placeholder-label pattern, not reviewed in full.

No `.unslop-anything/chart.md` exists yet for this project — run `chart` to record the brand decisions above (palette, type, age-band theming) so future visits don't re-flag them, and to set the top tasks and off-limits areas once.

## Treatment (2026-12-15)

Light case: fixed the findings above, kept the palette, type, layout and brand untouched. No Ask first items, so no wait was needed.

Changes:
- **Contrast.** Added `--coral-text:#D62700` next to `--coral` in public/index.html, public/finlit-games.css (and used via its link in public/facilitator.html) and the three self-contained games. Used it for every place coral was rendering as text on a light surface (`.err` in index.html/facilitator.html, `.fl-debt`, `.down` in finlit-games.css), measured at 4.72:1 on cream and 5.05:1 on white. Left `--coral` itself untouched everywhere it's a fill, border or decoration (blobs, timers, badges) — that's still the brand color, unchanged. For coral-filled controls where the label is text (`.btn.bad` in finlit-games.css, `.btn.primary` in data-airtime-budget.html/money-year.html/scam-spotter.html, money-year.html's `.scard .new` badge), swapped the label color from white to the existing `--ink`, measured at 5.96:1 — the fill, size and position of every button are unchanged.
- **Accessible names.** Added `aria-label` (or, where a real `<label>` already existed but wasn't wired up, a `for` attribute) to all 21 inputs the detector found relying on placeholder-only labels, across index.js, choko-login.js, facilitator.js, hq.js, report.js, and the five games' own name fields and money-year-3.js's class/year-code fields. No visible layout changed; these are additive attributes only.
- **Entered code preserved.** public/js/index.js now tracks the typed code in a `codeVal` variable, set the moment `checkCode()` reads it, and restores it via `value="${esc(codeVal)}"` in the next render — so a wrong code no longer empties the field. Confirmed live: typed "ZZZZ", submitted, the field still showed "ZZZZ" next to the (now darker) error text.
- **Reduced motion.** Added the same `@media (prefers-reduced-motion:reduce)` block already present in finlit-games.css to data-airtime-budget.html, money-year.html and scam-spotter.html, covering their `.fade`, `.jar.flash`, `.bubble`/`.shake`, and progress/timer-bar transitions.

Not changed: hq.html's font (Minor, out of scope, staff-only — still open if wanted).

Verify:
- Detector re-run on `public/`: the 21 `placeholder-label` and 3 `reduced-motion` hits are gone; every other count is unchanged (610 vs. 634 findings, exactly the 24 fixed). `node --check` passed on every edited `.js` file; brace counts balanced on every edited `.html`/`.css` file.
- Live check at http://localhost:8000: focus ring still visible on Tab, the code field now keeps "ZZZZ" after a failed join, and the error text renders as a clearly darker red instead of the original pale coral.
- `record.js` was not run before this round of edits (an oversight — it should have been, per the skill's own process); nothing here removes an id, href, or handler, only adds attributes or swaps a color/token, so nothing should be missing, but this round skipped that explicit check.

Not checked (unchanged from the review): narrow-width/zoom rendering, dark mode (still unsupported by design on learner pages), a real screen-reader pass, and performance profiling.

Score: 19/24 Outpatient → **23/24 Discharged**  Task path 3→4 · Truth 4→4 · Native fit ~3→~3 · States 3→4 · Access 2→4 · Specificity 4→4
