/* A worked sequence on DeckArt: a stroke that draws itself, a part that
   fades in, and a shape that moves, each on its own click.  Copy this
   file to start a new one. */
Deck.sequence("demo-draw", function(slide){
  const A = DeckArt, s = A.scene(slide);
  const WAVE = "M220 520 C420 300 620 740 800 520 S1180 300 1380 520";

  const ends = A.el("g", {});
  ends.appendChild(A.text(220, 590, "start", 26, A.C.muted));
  ends.appendChild(A.text(1380, 590, "end", 26, A.C.muted));
  s.part("ends", ends);
  s.part("label", A.text(800, 330, "drawn, not pasted", 34, A.C.blue, 700));
  s.finish();

  const FR = [
    { on:[], s:{draw:0, ball:0},
      cap:"An empty stage",
      note:"Each click of a sequence is a frame. This one is empty.",
      desc:"A blank slide under its title." },
    { on:["ends"], s:{draw:1, ball:0}, dur:1800,
      cap:"A stroke draws itself",
      note:"The draw value tweens from zero to one, and the stroke grows with it.",
      desc:"A wave line draws itself from left to right, with start and end labelled." },
    { on:["ends", "label"], s:{draw:1, ball:0},
      cap:"A part fades in",
      call:"parts come and go; numbers tween",
      note:"A named part fades in. Note that the draw key is still one here: a frame that left it out would erase the wave.",
      desc:"The words drawn, not pasted fade in above the wave." },
    { on:["ends", "label"], s:{draw:1, ball:1}, dur:2200,
      cap:"Something moves along it",
      note:"A dot rides the curve, its position read off the same tweened numbers.",
      desc:"A vermillion dot travels along the wave from start to end." }
  ];

  return A.run(s, FR, function(v){
    const g = A.el("g", {});
    g.appendChild(A.stroke(WAVE, v.draw, A.C.ink, 5));
    if (v.ball > 0){
      /* the wave is two cubics; ride the first then the second */
      const P1 = [[220,520],[420,300],[620,740],[800,520]];
      const P2 = [[800,520],[980,300],[1180,300],[1380,520]];
      const q = v.ball < 0.5 ? A.bez(P1, v.ball*2) : A.bez(P2, v.ball*2 - 1);
      g.appendChild(A.el("circle", {cx:A.n2(q[0]), cy:A.n2(q[1]), r:16, fill:A.C.verm}));
    }
    return g;
  });
});
