// Svijetli ili tamni izgled. Sve boje su u src/index.css.
// Boja trake telefona (sat, baterija) mora biti ista kao --bg u index.css.
const BAR_COLOR = { light: "#f3f6f2", dark: "#111714" };

export function applyTheme(name) {
  document.documentElement.dataset.theme = name;
  document.querySelector('meta[name="theme-color"]').content = BAR_COLOR[name];
}
