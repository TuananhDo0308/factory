const THEME_INIT_SCRIPT = `(function () {
  var root = document.documentElement;
  root.dataset.accent = "factory";
  root.dataset.corners = "medium";

  // Harmonized Factory light-neutral & XFB emerald green section accents
  var sections = [
    { a: "#1a7f48", s: "#125f35", b: "#e3f2e7", alt: "#27b066" },
    { a: "#27b066", s: "#125f35", b: "#eef4f0", alt: "#1a7f48" },
    { a: "#55c98a", s: "#125f35", b: "#e3f2e7", alt: "#27b066" },
    { a: "#1a7f48", s: "#125f35", b: "#f4f4f5", alt: "#27b066" },
    { a: "#55c98a", s: "#125f35", b: "#e3f2e7", alt: "#1a7f48" },
  ];

  for (var n = 0; n < sections.length; n++) {
    root.style.setProperty("--sa-" + n, sections[n].a);
    root.style.setProperty("--sas-" + n, sections[n].s);
    root.style.setProperty("--sab-" + n, sections[n].b);
    root.style.setProperty("--saa-" + n, sections[n].alt);
  }
})();`;

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />;
}
