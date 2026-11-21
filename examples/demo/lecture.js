/* Section order for the demo deck.  This is the one place order lives:
   deck.js reads it for prev/next and the G menu, and the PDF tools read
   it for the section list.  kind: lecture | section colours the menu key. */
window.LECTURE = {
  title: "lecture-deck demo",
  course: "",
  sections: [
    { file: "00-title.html",   title: "Title",            kind: "lecture" },
    { file: "01-builds.html",  title: "Builds",           kind: "section" },
    { file: "02-lineart.html", title: "Line art in motion", kind: "section" }
  ]
};
