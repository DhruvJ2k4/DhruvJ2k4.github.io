// Run after the demos have added their links. Keep fragment navigation local.
(() => {
  const desktop = matchMedia("(pointer: fine)");
  function updateLinks() {
    for (const link of document.querySelectorAll("a[href]")) {
      const url = new URL(link.href);
      if (!["http:", "https:"].includes(url.protocol) || link.hasAttribute("download")) continue;
      if (url.origin === location.origin && url.pathname === location.pathname &&
          url.search === location.search) continue;
      if (desktop.matches) {
        link.target = "_blank";
        link.relList.add("noopener");
      } else {
        link.removeAttribute("target");
      }
    }
  }
  updateLinks();
  desktop.addEventListener("change", updateLinks);
})();
