const UNGROUPED_INDUSTRY = Object.freeze({name: 'More', color: '#E8E1FF', background: '#231A3D'});

/**
 * Groups products by industry, in the industries' order, so the selector and
 * the previous/next arrows walk the same sequence. A product missing from every
 * industry still appears, in a final "More" group, instead of silently vanishing.
 */
export function groupProductsByIndustry(products, industries) {
  const bySlug = new Map(products.map(product => [product.slug, product]));
  const groups = industries
    .map(industry => ({...industry, products: industry.slugs.map(slug => bySlug.get(slug)).filter(Boolean)}))
    .filter(group => group.products.length > 0);
  const grouped = new Set(groups.flatMap(group => group.products.map(product => product.slug)));
  const ungrouped = products.filter(product => !grouped.has(product.slug));
  if (ungrouped.length) groups.push({...UNGROUPED_INDUSTRY, slugs: ungrouped.map(product => product.slug), products: ungrouped});
  return groups;
}

export function industryIndexOf(groups, slug) {
  return Math.max(0, groups.findIndex(group => group.products.some(product => product.slug === slug)));
}

// Leave vertical scrolling, small taps and multi-touch gestures to the browser.
export function swipeDirection(start, end) {
  if (!start || !end) return 0;
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  return Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.5
    ? (dx < 0 ? 1 : -1) : 0;
}
