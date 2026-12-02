// Tells the voice agent which section the visitor is looking at.

const SECTION_LABELS = {
  hero: "Hero / intro",
  services: "Verticals",
  portfolio: "Products",
  labs: "Labs",
  "industry-solutions": "Industry Solutions",
  process: "Consulting",
  team: "About",
  testimonials: "Testimonials",
  contact: "Contact",
};

/** The section currently filling most of the viewport, plus scroll progress. */
export function getCurrentView() {
  const vh = window.innerHeight || document.documentElement.clientHeight;
  let bestId = null;
  let bestArea = 0;
  for (const id of Object.keys(SECTION_LABELS)) {
    const el = document.getElementById(id);
    if (!el) continue;
    const r = el.getBoundingClientRect();
    const visible = Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0));
    if (visible > bestArea) {
      bestArea = visible;
      bestId = id;
    }
  }
  const doc = document.documentElement;
  const scrollPct = Math.round(
    (window.scrollY / Math.max(1, doc.scrollHeight - vh)) * 100
  );
  return {
    id: bestId,
    label: bestId ? SECTION_LABELS[bestId] : "the page",
    scrollPct: Math.min(100, Math.max(0, scrollPct)),
  };
}
