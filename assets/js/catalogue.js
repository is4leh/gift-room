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
  const priced = (list, prices) => list.map((g, i) => ({ ...g, price: prices[g.object ?? i] }));
  const trip = { id: 'northpole', trip: true, emoji: '🎅' };
  const all = () => [priced(real(), PRICES.products), priced(oddities(), PRICES.oddities), priced(combos(), PRICES.objects)].flat();
  // Cheaper gifts are likelier: weight = 1 / price.
  const weight = g => 1 / g.price;
  const oddities = () => ODDITIES.map(([emoji, en, fa, fr], i) => ({ id: 'o' + i, query: en, emoji, name: { en: cap(en), fa, fr } }));
  const combos = () => THEMES.flatMap(([te, ten, tfa, tfr], t) => OBJECTS.map(([oe, oen, ofa, ofr], o) => ({
    id: `c${t}-${o}`, query: `${ten} ${oen}`, emoji: te + oe, theme: t, object: o,
    name: { en: cap(`${ten} ${oen}`), fa: `${ofa} با طرح ${tfa}`, fr: `${ofr}, thème ${tfr}` }
  })));

  const total = PRODUCTS.length + ODDITIES.length + THEMES.length * OBJECTS.length;
  // Simple 1-100 rating shown to players: draw weight compared with the cheapest gift (= 100).
  const rating = g => {
    if (g.trip) return 1;
    const v = 100 * Math.min(...Object.values(PRICES).flat()) / g.price;
    return Math.max(1, v < 10 ? Math.round(v) : Math.round(v / 5) * 5);
  };

  // One draw. `chance` is the exact probability of the returned gift in this draw.
  // Returns null only when every single gift has been shown.
  function next(random, fills = 0, hasTrip = false) {
    const tripChance = !hasTrip && fills >= TRIP.fillsNeeded ? TRIP.chance : 0;
    if (random() < tripChance) return { ...trip, chance: tripChance };
    const done = seen();
    const pool = all().filter(g => !done.has(g.id));
    if (!pool.length) return null;
    const sum = pool.reduce((t, g) => t + weight(g), 0);
    let r = random() * sum, k = 0;
    while (k < pool.length - 1 && r >= weight(pool[k])) r -= weight(pool[k++]);
    const gift = pool[k];
    remember(gift.id);
    return { ...gift, chance: (1 - tripChance) * weight(gift) / sum };
  }
  const find = id => id === trip.id ? trip : all().find(g => g.id === id);
  const history = () => [...seen()];
  return { next, find, history, all, rating, total };
})();
