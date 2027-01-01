// Applies the chosen theme before the page is painted, and again when another tab changes it. Load it in <head>, without
// async or defer: <script src="look.js" data-key="my-app"></script>. The choice is kept in the browser as my-app-theme and my-app-mode.
(() => {
  const root = document.documentElement;
  const key = document.currentScript?.dataset.key ?? "helium";
  root.dataset.look = key;
  const apply = () => {
    for (const kind of ["theme", "mode"]) {
      const chosen = localStorage.getItem(`${key}-${kind}`);
      if (chosen) root.dataset[kind] = chosen;
      else delete root.dataset[kind];
    }
  };
  apply();
  addEventListener("storage", apply);
})();
