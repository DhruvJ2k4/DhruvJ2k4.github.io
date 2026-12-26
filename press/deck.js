// Keep inbound links from older editions of the site useful.
if (location.pathname === "/") {
  const aliases = new Map(
    Object.entries({
      work: "#open",
      made: "#open",
      about: "#notes",
      lab: "#prints",
      guitar: "/work/guitar/",
      slide: "/work/guitar/#slide",
      prompts: "/work/squadwriter/",
      trades: "/work/market-data/",
      graph: "/work/ai-systems/",
      conversation: "/work/conversation-lab/",
      signs: "/lab/#signs",
      hat: "/lab/#hat",
      loans: "/lab/#loans",
      "print-pixels": "/sketches/pixels/",
      "print-research": "/sketches/research/",
      "print-logistic": "/sketches/logistic/",
      "print-queries": "/sketches/queries/",
      "print-words": "/lab/#hat",
      "print-letters": "/lab/#signs",
      "print-happy": "/lab/#happy",
      "print-lending": "/lab/#loans",
      "print-squadwriter": "/work/squadwriter/",
    }),
  );
  function resolve() {
    const dest = aliases.get(location.hash.slice(1));
    if (dest) location.replace(dest);
  }
  resolve();
  window.addEventListener("hashchange", resolve);
}
