# lecture-deck

An HTML presentation engine for animated, narrated lectures: our own version of
PowerPoint, built from plain HTML, SVG and JavaScript.

> **Provenance.** This code is vibe-coded by Claude (Anthropic's model, working in
> Claude Code) and is under ongoing revision and maintenance by
> J. Christopher Anderson (JCA), UC Berkeley Bioengineering. Expect it to change.
> The rules in this README and in `AUTHORING.txt` are the current contract; when the
> code and those documents disagree, raise it rather than trusting either silently.

It serves the slides for the
[cloning-tutorials site](https://UCB-BioE-Anderson-Lab.github.io/cloning-tutorials/)
(the BioE 140L lectures are at
[/lectures/](https://UCB-BioE-Anderson-Lab.github.io/cloning-tutorials/lectures/)),
and for other projects that vendor it.

A deck is a folder of plain HTML pages, one per **section**. Every click is a
**step**, and every step carries two text channels: what is **said** (narration) and
what is **shown** (a visual description). From that one source you get the slide
show, a presenter view, a text-only accessible view, speech, and two PDFs (slides,
and slides with narration underneath). Animated line art is first-class:
`anim.js` (`window.DeckArt`) drives drawings that fade, tween and draw themselves
click by click. Nothing is compiled; any static file server serves a deck.

Beside the deck engine the repo holds one other teaching tool, vendored the same
way: **the review app** (`review.js`), which walks a course's exam-review question
bank and puts a single question on the projector at room type. See
[The review app](#the-review-app).

---

## Contents

1. [Quick start](#quick-start)
2. [Repository map](#repository-map)
3. [Writing a deck](#writing-a-deck)
4. [Animated sequences and DeckArt](#animated-sequences-and-deckart)
5. [Using the engine in another project](#using-the-engine-in-another-project)
6. [Changing styles](#changing-styles)
7. [Changing behaviour](#changing-behaviour)
8. [The colour scheme](#the-colour-scheme)
9. [The style guide](#the-style-guide)
10. [Tools: audit and PDF](#tools-audit-and-pdf)
11. [Presenting](#presenting)
12. [The review app](#the-review-app)
13. [Notes for an LLM working on this repo](#notes-for-an-llm-working-on-this-repo)

---

## Quick start

```bash
bin/serve                       # static server on http://127.0.0.1:8765/
open http://127.0.0.1:8765/examples/demo/00-title.html
```

Arrow keys advance. **P** presenter view, **W** text channels, **S** speak, **G**
section menu, **?** every key. `examples/demo/` is a complete three-section deck:
a title, a slide with builds, and an animated line-art sequence.

### Editing with live preview

```bash
bin/new-deck talks/01-my-talk "My Talk"     # a deck two levels below deck.js
bin/preview talks/01-my-talk                 # opens it; reloads on every save
bin/preview --status                         # running preview servers
bin/preview --stop                           # stop them
```

`bin/preview` takes a page or a deck directory, starts a loopback server for the
engine directory in the background (or reuses the one already running for it), opens
the browser, prints the URL and **returns**, so an agent can call it and keep editing.
The server injects a small live-reload script into the HTML it serves (never into the
files): on any save under the root the page reloads and returns to the click it was
showing. It works the same on a vendored copy, e.g.
`bin/preview ~/Documents/GitHub/cloning-tutorials/docs/lectures/140L/04-chassis`.

## Repository map

| Path | What it is |
|---|---|
| `deck.js` | The runtime. Injects the chrome (control bar, presenter panel, overlays, live regions), builds the step list, handles keys, modes, speech and section navigation. Defines `window.Deck`. |
| `deck.css` | Layout and type for slides and chrome. Imports `style/palette.css`. Slides are a fixed 1600x900 box scaled to fit. |
| `anim.js` | `window.DeckArt`, the shell for animated SVG sequences (scene, run, stroke, helpers). |
| `style/palette.css` | The theme: colour tokens as CSS custom properties, with the full derivation in its comments. |
| `style/guide.html` | The house style guide (open it in a browser). |
| `style/palette.pdf`, `style/_build_palette_pdf.py` | The palette demonstration sheet and the script that regenerates it. |
| `AUTHORING.txt` | The detailed authoring manual, including the traps that render wrong without erroring. Read it before writing slides. |
| `tools/` | Chrome-driven audit (`check_section.js`) and PDF export (`make_pdf.sh`, `pdf_capture.js`, `pdf_assemble.py`); `root.js` says where decks are served; `trace_lineart.py` turns a PNG into slide-scale SVG line art. |
| `bin/preview` | Live-reload preview: serve, open, return; `--status`, `--stop`. |
| `bin/new-deck` | Start a deck: `lecture.js`, a title page, `seq/`. |
| `bin/serve` | Plain static server for this repo, port 8765 (the tools' default root). |
| `c11-connector.json`, `sharables/`, `CLAUDE.md` | This repo as a C11 toolkit world: six capability records (`deck.preview`, `deck.new`, `deck.audit`, `deck.pdf`, `deck.vendor`, `review.app`) an installation that mounts it can find and run. `CLAUDE.md` is the generic toolkit router. |
| `bin/vendor` | Copies a tool set into another project; `--set deck` (the default) or `--set review`, `--check` reports drift. |
| `review.js`, `review.css` | The exam-review question browser: a course's question bank, one question at a time, with a presenter mode for the projector. Not a deck; see [The review app](#the-review-app). |
| `examples/demo/` | The worked example deck. |

## Writing a deck

### Layout of a deck

```
<engine-dir>/deck.js, deck.css, anim.js, style/      (this repo, or a vendored copy)
<engine-dir>/<group>/<NN-deck-name>/
    lecture.js            section order; the ONLY place order lives
    00-title.html         a section page
    01-something.html     a section page
    seq/*.js              animated sequences
    img/  assets/         figures; files a slide hands out
```

Section pages load the engine as `../../deck.js`, so **a deck folder sits exactly two
levels below the engine directory**. In this repo that is `examples/demo/`.

### lecture.js

```js
window.LECTURE = {
  title: "DNA Modification Enzymes",   // jump menu heading and PDF title
  course: "BioE 140L",                 // optional; used verbatim in the PDF title
  sections: [
    { file: "00-intro.html",         title: "Introduction",  kind: "lecture" },
    { file: "01-endonucleases.html", title: "Endonucleases", kind: "section" }
  ]
};
```

Prev/next across sections, the **G** menu and the PDF tools all read this list. To add
a section: create the page, add one line here. Nothing else.

### A section page (copy this)

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<title>Endonucleases &ndash; DNA Modification Enzymes</title>
<link rel="stylesheet" href="../../deck.css">
</head>
<body>

<article class="slide" data-bg="section">
  <h1>Endonucleases</h1>
  <template class="notes">Spoken narration for this slide.</template>
  <template class="desc">Section divider: Endonucleases.</template>
</article>

<article class="slide">
  <h1>Three kinds of cut</h1>
  <ul>
    <li data-build="1" data-note="Narration for click 1.">Blunt</li>
    <li data-build="2" data-note="Narration for click 2." data-desc="What click 2 shows.">5' overhang</li>
    <li data-build="3">3' overhang</li>
  </ul>
  <template class="notes">Narration for the slide's first step.</template>
  <template class="desc">A list of cut types that grows one line per click.</template>
</article>

<script src="../../deck.js" defer></script>
<script src="../../anim.js" defer></script>        <!-- only if a sequence uses DeckArt -->
<script src="lecture.js" defer></script>
<script src="seq/my-sequence.js" defer></script>   <!-- optional -->
</body>
</html>
```

**Script order matters:** `deck.js` first (defines `window.Deck`), then `anim.js`,
then `lecture.js`, then sequence files.

### Slide markup reference

| Markup | Effect |
|---|---|
| `<article class="slide">` | One slide. Authored in a 1600x900 coordinate box; padding 86 top, 110 sides, 70 bottom. |
| `data-bg="lecture"` | Blue title ground (white text). |
| `data-bg="section"` | Amber divider ground (black text). Omit `data-bg` for an ordinary white slide. These are the only two values. |
| `data-build="N"` on any child | Appears on click N. |
| `data-unbuild="N"` on any child | Fades out on click N (it keeps its space; to swap two things in place, stack them in one grid cell). |
| `data-note="..."` on a build element | Narration for that click. A click with none keeps the slide's narration. |
| `data-desc="..."` on a build element | Visual description for that click. |
| `data-note-add="..."` | Narration written for the deck, kept separate from verbatim source notes. |
| `<template class="notes">` | Slide narration (verbatim from a source deck, where there is one). |
| `<template class="notes-add">` | Slide narration written for the deck. |
| `<template class="desc">` | Slide visual description. Required on every slide. |
| `data-note-order="add-first"` on the article | Puts the added narration before the verbatim note. |
| `data-seq="name"` on the article | The slide is driven by a registered sequence (next section). |
| `<p class="src">` | Citation slot, pinned at the bottom. Provenance only; never a caveat. |
| `<ul class="tight">`, `<ul class="tighter">` | Denser bullets (26, 23). Supporting material only. |
| `class="btn"` | A button or download link on a slide. Never give a slide control an `id`. |

A URL inside a note is lifted out of the narration and shown under it as a link, so
speech never reads it aloud.

### The two channels, from JavaScript

```js
Deck.channels()        // {note, description} for the current step
Deck.steps()           // every step's channels, e.g. to pre-render audio
Deck.on(fn)            // fn(index, channels) on every step change; returns an unsubscribe
document.addEventListener("deck:step", e => e.detail)   // {index,total,section,note,description}
Deck.next(); Deck.prev(); Deck.goTo(i); Deck.index; Deck.length
Deck.setMode("slide" | "presenter" | "wcag"); Deck.toggleFullscreen()
```

## Animated sequences and DeckArt

A sequence owns one slide and supplies one frame per click. It registers itself:

```js
Deck.sequence("name", function(slide){
  // draw into slide, then:
  return {
    steps: [{note:"...", desc:"..."}, ...],   // one entry per click
    go: function(i, animated){ /* render step i; animated===false means jump */ }
  };
});
```

Most sequences want the same shell, which `anim.js` provides as `window.DeckArt`.
`examples/demo/seq/draw.js` is a complete example; copy it to start a new one.

```js
Deck.sequence("demo-draw", function(slide){
  const A = DeckArt, s = A.scene(slide);
  s.part("label", A.text(800, 330, "drawn, not pasted", 34, A.C.blue, 700));
  s.finish();                                   // captions go on top; call last
  const WAVE = "M220 520 C420 300 620 740 800 520 S1180 300 1380 520";
  const FRAMES = [
    { on:[],        s:{draw:0}, cap:"Empty",            note:"...", desc:"..." },
    { on:[],        s:{draw:1}, cap:"It draws itself",  note:"...", desc:"...", dur:1800 },
    { on:["label"], s:{draw:1}, cap:"A label fades in", note:"...", desc:"..." }
  ];
  return A.run(s, FRAMES, v => A.stroke(WAVE, v.draw, A.C.ink, 5));
});
```

**Frames.** `{ on, s, cap, call, note, desc, dur }`

- `on`: names of parts visible on this beat. Parts fade in and out.
- `s`: numbers, eased between beats and passed to the paint function as `v`.
- `cap`, `call`: the caption line under the drawing and a coloured second line.
  `<b>` and `<em>` work in both.
- `note`, `desc`: the two channels for this click.
- `dur`: milliseconds for the move into this beat (default 1300).

**Every frame must carry every `s` key that should still be on screen.** A missing key
counts as zero, so leaving one out of a later frame silently erases that drawing.

**DeckArt API**

| Member | Purpose |
|---|---|
| `scene(slide, capY?, callY?)` | Full-slide SVG shell. Returns `{svg, root, parts, dyn, add(node), part(name,node), finish(), show(on,f,animated)}`. |
| `run(scene, frames, paint)` | The driver. `paint(v, f)` returns the node for whatever changes shape; `v` is tweened, `f` is the target frame (read discrete things off `f`). Returns `{steps, go}` for `Deck.sequence`. Honours `prefers-reduced-motion`. |
| `stroke(d, u, col?, w?)` | Line art being drawn: `u` in 0..1 is how much of the path exists. |
| `el(name, attrs, text?)`, `path(d, col?, w?, dash?)`, `text(x, y, s, size, col?, weight?, anchor?)`, `grp(opacity?, transform?)` | SVG builders. Paths default to round caps and joins and no fill. |
| `C.ink`, `C.blue`, `C.verm`, `C.amber`, `C.muted`, `C.rule`, `C.paper` | Palette colours, read live from the `palette.css` custom properties. |
| `early(v)`, `late(v)`, `span(v, a, b)` | Split one beat's 0..1 into sub-windows: first half, second half, or `[a, b]`. |
| `ease`, `lerp`, `clamp`, `n2`, `pt(cx,cy,r,deg)`, `bez(P,t)`, `bezAng(P,t)` | Geometry and timing helpers. |
| `rich(s)` | Converts `<b>`/`<em>` to SVG tspans (setting them through innerHTML on SVG text silently drops the words). |

Subject-matter drawing kits (a plasmid, a tube, a polymerase) belong to the deck that
draws them and build on DeckArt. They do not go in `anim.js`.

## Using the engine in another project

The engine is **vendored**: copied into each project, same origin, so a lecture never
depends on a CDN or on this repo being reachable. A git submodule is not used because
it does not survive `mkdocs gh-deploy`.

```bash
git clone https://github.com/UCB-BioE-Anderson-Lab/lecture-deck ~/Documents/GitHub/lecture-deck
~/Documents/GitHub/lecture-deck/bin/vendor path/to/engine-dir           # copy in
~/Documents/GitHub/lecture-deck/bin/vendor path/to/engine-dir --check   # before a deploy
```

`vendor` carries one **set** at a time. `--set deck` is the default and is the slide
engine; `--set review` is the review app, into a directory of its own.

`vendor` copies `deck.js`, `deck.css`, `anim.js`, `style/guide.html` and the generic
tools, and writes `lecture-deck.txt` naming the commit. **The copies are generated:
edit them here and re-vendor, never in the project.** Two files belong to the project
and are never overwritten: `style/palette.css` (copied only when absent, so a project
can re-theme) and `tools/deck-root.txt` (where that project serves its decks).
`--check` exits 1 on drift and 0 when in sync.

cloning-tutorials wraps this as `docs/lectures/sync-engine.sh`, with its engine
directory at `docs/lectures` and its decks at `docs/lectures/140L/NN-name/`, and as
`docs/exam_review/sync-review.sh` for the review app.

## Changing styles

Decide first which of these you mean. They live in different files.

| You want to change | Edit | Effect |
|---|---|---|
| A colour, or a ground colour | `style/palette.css` (tokens only) | Every slide and every DeckArt drawing (DeckArt reads the tokens live), in every project using this palette. |
| One project's colours only | That project's own `style/palette.css` | That project only; `vendor` will not overwrite it. |
| Type sizes, spacing, slide layout, chrome | `deck.css`, here | Every deck, after re-vendoring. |
| One section's local styling | A `<style>` block in that section page | That page only. Never edit a vendored `deck.css` for a local need. |
| The fade rule for sequence parts | `anim.js` (`injectStyle`) | Every DeckArt sequence. |

Rules that hold whatever you change:

- **Never write a hex outside `palette.css`.** Use `var(--blue)` in CSS and `A.C.blue`
  in DeckArt. Grounds are named by role (`data-bg="section"`), never by colour, so the
  scheme can be repainted without touching a slide.
- Body type is 30 units in the 900-unit box; 23 is the floor. Strokes are at least 2.5.
- A new or changed colour must meet the contrast and greyscale rules in
  [the colour scheme](#the-colour-scheme). Measure it, update the table in
  `palette.css`'s comments, and regenerate `palette.pdf`
  (`cd style && python3 _build_palette_pdf.py`; needs reportlab).

## Changing behaviour

`deck.js` is one IIFE, top to bottom:

| Region | Functions | Change it to... |
|---|---|---|
| Public API | `window.Deck` | expose something new to sequences or other scripts |
| Where are we | `lecture`, `fileName`, `sectionIndex` | change how sections are found |
| Step list | `tpl`, `noteWith`, `splitRefs`, `buildSteps` | change what counts as a step, or how channels are read |
| Render | `paintStep`, `go`, `fit` | change what a step change does (classes `on`, `in`, `out`; the accessible name of the SVG) |
| Panel | `syncPanel` | change the presenter panel |
| Modes and full screen | `setMode`, `toggleFull`, `armFullscreenResume` | add a mode; state survives section changes through `sessionStorage` |
| Speech | `speak`, `setSpeak` | change the speech actuator |
| Jump menu | `buildJump` | change the G menu |
| Chrome | `injectChrome` | add a button or overlay (section pages contain no chrome) |
| Boot | the `DOMContentLoaded` handler | add a key binding (and add it to the help list in `injectChrome`) |

After any change to the engine:

1. Open `examples/demo/` through `bin/serve`: step through every section forward and
   back, try **P**, **W**, **G**, and check the console is clean.
2. Run `node tools/check_section.js examples/demo 02-lineart.html /tmp/shots` and look at
   the PNGs it writes.
3. Re-vendor into each project (`bin/vendor <dir>`) and step through that project's
   decks in a browser before pushing it.

Keep the accessibility contract intact: keyboard-only advancing (clicking the slide
never advances), nothing moving without an explicit advance, reduced motion jumping to
end states, and both channels mirrored into `aria-live` regions.

## The colour scheme

Four content colours, defined once in `style/palette.css`, chosen to survive
colour-vision deficiency **and** greyscale.

**Why these four.** WCAG specifies contrast ratios, not hues: 4.5:1 for body text and
3:1 for large text and for graphical objects such as diagram strokes. Hue is governed by
colour-vision deficiency: about 8% of men have a red-green deficiency, and under
dichromacy there is effectively one hue axis (blue against yellow) plus lightness. Red,
orange, yellow and green all collapse onto the yellow pole, so hue alone cannot separate
four colours. Lightness has to, and lightness is exactly what greyscale printing
preserves, so one constraint solves both. Black is 18.9:1 on white and the 3:1 floor
caps the lightest usable colour; four values spaced evenly in log luminance across that
span give the largest possible minimum separation, about 1.81:1 between every pair. Hue
was then chosen per step to reinforce the lightness difference.

| Rung | Token | Hex | On white | Greyscale vs next | Use |
|---|---|---|---|---|---|
| 0 | `--ink` | `#111111` | 18.9:1 | 1.84:1 | context, the unremarkable, body text |
| 1 | `--blue` | `#004373` | 10.2:1 | 1.81:1 | **the** thing to look at |
| 2 | `--vermillion` | `#ba3a13` | 5.7:1 | 1.81:1 | more attention, when blue is already in use |
| 3 | `--amber` | `#a99011` | 3.1:1 | n/a | most attention; reserved; strokes only, never small text |

Neutrals: `--paper #ffffff`, `--muted #767676` (4.5:1, the lightest legible grey),
`--rule #e2e2e2` (hairlines only, never text).

**It is an attention ladder, not a key.** A colour says how much something matters on
*this* slide, not what kind of thing it is. Never establish "blue means RNA". Start
everything at ink, promote exactly one thing to blue, reach vermillion only when blue is
taken on the same slide, and before reaching for amber check whether something coloured
should drop back to ink. A molecule changing colour as the focus moves to it is the
system working.

**Grounds** apply the same ladder to scope:

| Ground | Token | Meaning | Text |
|---|---|---|---|
| blue | `--ground-lecture` | a lecture opens | white (10.2:1) |
| amber | `--ground-section` | a section opens; the loudest thing in the deck | **black** (6.0:1); white on amber is 3.1:1 and fails |
| white | | ordinary content | black (18.9:1) |

**Known limitation.** Vermillion and amber both sit on the yellow pole, so to a viewer
with red-green deficiency they differ only in lightness. Never let those two alone carry
a distinction that matters; reinforce with position, label, line style or the
description channel (WCAG 1.4.1). Add `class="greyscale-preview"` to the root element to
see a slide as a monochrome viewer does. Full derivation and simulations:
`style/palette.pdf`.

## The style guide

`style/guide.html` is the house style, first written for the BioE 140L series. Open it
in a browser (it imports the real palette, so its swatches are the actual tokens). In
brief:

- **Conditions it designs for:** projected in a lit hall, read from the back row,
  colour-vision deficiency, rewatched at small size, printed in greyscale, read later
  without narration.
- **Principles, in priority order:** accuracy before beauty; one idea per slide; ink is
  expensive (no decoration, gradients, shadows or texture); emphasis is relative; motion
  must mean something.
- **Accessibility:** WCAG 2.2 AA throughout, AAA contrast for body text, a written
  description for every step, keyboard only, nothing moving on its own, reduced motion
  honoured.
- **Typography:** a slab serif for titles, a neutral sans for everything else, monospace
  only where alignment is semantic. Body 30, floor 23. Sentence case. Never centre body
  text.
- **Line and diagram style:** open line drawing, uniform strokes (3.0 primary, 2.4 to
  2.8 context, 2.5 minimum), round caps, no fills except a translucent enzyme envelope
  or a point mark. DNA: a 3' end takes a half barb, never a full arrow; two molecules
  never touch end to end; RNA is drawn as a wave.
- **Motion:** animate a change, never an arrival. 700 to 900 ms, up to 1200 for a
  composed reveal; ease in-out, no bounce; at most 6 steps per slide; every click
  carries narration or visible work.
- **Imagery:** no photographs. Line art is commissioned outline-only at 2000 px or more,
  vectorised (`tools/trace_lineart.py`, via lineart-trace) and recoloured to the
  palette; scene art sits at rung 0.
- **Descriptions** describe role, not pigment: "Section divider: Endonucleases", never
  "green slide".

It ends with a 12-point conformance checklist to run before a deck is done.

## Tools: audit and PDF

```bash
(cd tools && npm install)        # once; drives your installed Google Chrome
node tools/check_section.js examples/demo 02-lineart.html /tmp/shots
sh tools/make_pdf.sh examples/demo [outdir]                  # default outdir ~/Downloads
```

`check_section.js` renders every step settled and reports ink outside the content box,
fill, HTML entities leaking into the channels, and console errors, and writes a PNG per
step to look at. `make_pdf.sh` writes a slides PDF and a narrated PDF, one page per
click; its Python half needs `pypdf` and `reportlab`.

Both need the deck served. They find it through `tools/root.js`: `$DECK_ROOT`, else the
single URL line in `tools/deck-root.txt`, else `http://127.0.0.1:8765/` (`bin/serve`).
The deck argument is a path under that root.

## Presenting

Arrow keys, space or PageDown advance; clicking the slide never does. Use the browser's
own full screen (control-command-F on a Mac, F11 elsewhere) rather than the in-page
button, because page full screen is dropped on every section change. Presenter view,
text view, the timer and speech persist across sections.

| Key | Action |
|---|---|
| right, down, space, PageDown | next |
| left, up, PageUp | previous |
| Home / End | first / last step of this section |
| G | jump to a section |
| P | presenter view (notes, description, next slide, timer) |
| W | text-channel view |
| S | speak both channels |
| F or shift-Esc | full screen |
| Esc | close an overlay, leave full screen, back to the slide |
| ? | key list |

## The review app

`review.js` and `review.css` are the second thing this repo makes: a browser page
that walks a course's **exam-review question bank**. It is not a deck and shares no
code with `deck.js`; it is here because it is the same kind of thing — a tool a
course vendors and does not edit — and it is vendored by the same script.

**The split.** The app knows nothing about any course. It fetches two files relative
to the page that loads it and renders whatever is in them:

| File | What it holds |
|---|---|
| `./data/topics_flat.json` | the topics: `topic_slug`, `title`, `path` (the first element is the area), `scope` |
| `./data/question_bank.json` | `{ topic_slug: [ { slug, question, choices, answer, explanation } ] }` |

Those two files, the `index.html` that loads the app, and whatever the bank is
written from all belong to the **course** repository. In cloning-tutorials that is
`docs/exam_review/<course>/<exam>/`, and the course's page reaches the app with
`../../review.js`.

A page is the whole of it:

```html
<link rel="stylesheet" href="../../review.css" />
<div id="biocad-review-app"></div>
<script type="module" src="../../review.js"></script>
```

**Two views.** The **home view** is three columns — topics, the topic's scope, and
one question with its options — sized for reading at a desk. **Presenter mode** is
for showing a question to a room: full screen, projector type, question and options
on the left, explanation on the right, each scrolling on its own so a long
explanation never pushes the options off the bottom mid-answer.

| Key | |
|---|---|
| `1`–`9`, `0` | pick a topic |
| `N`, `P` | next / previous question |
| a letter | answer, and reveal the explanation |
| `F` | enter presenter mode (or the **Present** button) |
| `Esc` | leave it |
| `+`, `-` | size the type for the room; remembered |

The scale is one number, `--present-root`, set on `<html>`; every rem in
`review.css` follows it, so the question, the options and the explanation grow
together. Presenter mode asks the browser for full screen, and **leaving full screen
leaves presenter mode** — the browser swallows `Esc` to exit its own full screen, so
without that the page would strand in the room view with the chrome back.

`?selftest=1` loads the bank, asserts over it, and reports in the console.

## Notes for an LLM working on this repo

- **Read `AUTHORING.txt` before writing slides.** Its TRAPS section lists failures that
  render wrong without any error: entities in JS strings read aloud literally, SVG
  marker ids colliding across a deck, `id` attributes on slide controls (presenter view
  clones the next slide), grids needing `minmax(0,1fr)`, and others.
- **Edit the engine here, never a vendored copy.** A project's `deck.js` is generated,
  and `bin/vendor --check` will flag the edit as drift.
- **Every slide needs a `desc`, and every click needs narration or visible change.**
- **Colours come from tokens only.** No literal hex outside `palette.css`.
- **Verify in a browser, not by reading.** The defects that matter are positional and
  temporal; step through the deck, and use `check_section.js` and its PNGs.
- **Keep sequences honest:** every frame carries every `s` key still on screen, and
  `go(i, false)` must jump straight to the settled state (the PDF tools depend on it).
- **To watch your edits, run `bin/preview <deck>` once and keep editing**; the page
  follows. It returns immediately, so it is safe to call from a tool that waits.
- **C11:** if an installation mounts this repo, the five `deck.*` records in
  `sharables/` are the buttons (`c11 which "preview this deck"`, `c11 run deck.preview
  <deck>`). Each record's `examples` are run and compared, so keep them reproducing
  when you change a command's output; `notes` says how each one fails.

## Licence

MIT, matching lineart-trace. See [LICENSE](LICENSE).
