# lecture-deck

An HTML presentation engine for animated, narrated lectures. A deck is a folder of
plain HTML pages, one per section; every click is a step, and every step carries two
text channels: what is **said** (narration) and what is **shown** (a visual
description). From that one source you get the slide show, a presenter view, a
text-only accessible view, speech, and two PDFs (slides, and slides with narration).

Animated line art is a first-class citizen: `anim.js` (`window.DeckArt`) is the shell
for sequences whose drawings fade, tween and draw themselves click by click.

First written for the BioE 140L lectures in
[cloning-tutorials](https://github.com/UCB-BioE-Anderson-Lab/cloning-tutorials), and
split out so decks can live in any project.

## Try it

    bin/serve
    open http://127.0.0.1:8765/examples/demo/00-title.html

Arrow keys advance. **P** presenter view, **W** text channels, **S** speak, **G**
sections, **?** the rest.

## Use it in a project

    path/to/lecture-deck/bin/vendor <dir>            # copy the engine in
    path/to/lecture-deck/bin/vendor <dir> --check    # before a deploy: has it drifted?

`<dir>` gets `deck.js`, `deck.css`, `anim.js`, `style/` and `tools/`, plus
`lecture-deck.txt` naming the commit it came from. Put decks two levels below it
(`<dir>/<group>/<NN-deck>/`), since section pages load `../../deck.js`. The copies are
generated; edit them here. `style/palette.css` is the theme and is copied only when
the project has none, so a project can re-theme without the next vendor undoing it.

## Writing a deck

[`AUTHORING.txt`](AUTHORING.txt) is the manual: section files, builds, the two
channels, sequences, DeckArt, and the traps that render wrong without erroring.
[`examples/demo/`](examples/demo/) exercises all of it in three sections.

## Tools

`tools/` audits and prints a live deck in Chrome (`npm install` there once):

    node tools/check_section.js examples/demo 02-lineart.html /tmp/shots
    sh tools/make_pdf.sh examples/demo

They find decks through `tools/root.js`: `$DECK_ROOT`, else the one URL in
`tools/deck-root.txt` (a project's own file, never vendored over), else `bin/serve`.
`tools/trace_lineart.py` turns a PNG into slide-scale SVG line art via
[lineart-trace](https://github.com/UCB-BioE-Anderson-Lab/lineart-trace).
