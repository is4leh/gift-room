// Picks a gift that this browser has never been shown.
const Catalogue = (() => {
  const KEY = 'santas-gift-room-seen';
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  let memory = []; // used if storage is blocked

  const seen = () => {
    try { memory = [...new Set([...memory, ...(JSON.parse(localStorage.getItem(KEY)) || [])])]; } catch (e) {}
    return new Set(memory);
  };
  const remember = id => {
    memory.push(id);
    try { localStorage.setItem(KEY, JSON.stringify(memory)); } catch (e) {}
  };

  const real = () => PRODUCTS.map(p => ({ id: p.asin, asin: p.asin, name: p.name, art: p.art, emoji: p.emoji, image: p.image }));
  const oddities = () => ODDITIES.map(([emoji, en, fa, fr], i) => ({ id: 'o' + i, query: en, emoji, name: { en: cap(en), fa, fr } }));
  const combos = () => THEMES.flatMap(([te, ten, tfa, tfr], t) => OBJECTS.map(([oe, oen, ofa, ofr], o) => ({
    id: `c${t}-${o}`, query: `${ten} ${oen}`, emoji: te + oe, theme: t, object: o,
    name: { en: cap(`${ten} ${oen}`), fa: `${ofa} با طرح ${tfa}`, fr: `${ofr}, thème ${tfr}` }
  })));

  const total = PRODUCTS.length + ODDITIES.length + THEMES.length * OBJECTS.length;
  let last = {};

  // Returns null only when every single gift has been shown.
  function next(rand) {
    const done = seen();
    const pools = [real(), oddities(), combos()].map(list => list.filter(g => !done.has(g.id)));
    if (!pools.some(p => p.length)) return null;
    // Mix: mostly real products and one-off oddities, with combinations for endless variety.
    const weights = [45, 30, 25].map((w, i) => pools[i].length ? w : 0);
    let r = rand(weights.reduce((a, b) => a + b)), k = 0;
    while (r >= weights[k]) r -= weights[k++];
    let pool = pools[k];
    if (k === 2) { // avoid the same theme or object twice in a row
      const fresh = pool.filter(g => g.theme !== last.theme && g.object !== last.object);
      if (fresh.length) pool = fresh;
    }
    last = pool[rand(pool.length)];
    remember(last.id);
    return last;
  }
  const find = id => [real(), oddities(), combos()].flat().find(g => g.id === id);
  const history = () => [...seen()];
  return { next, find, history, total };
})();
