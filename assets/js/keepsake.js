// Turns the exact set of collected gifts into the personal finale: luck, a sentence and a joke.
// The same gifts (in any order) always give the same result.
const Keepsake = (() => {
  // Short names for the real products, in the same order as PRODUCTS.
  const SHORT = {
    en: ['Echo Dot','LEGO Orchid','Instant Pot','Kindle','Instax camera','Stanley cup','CATAN','Sony XM5','Art case','Squishmallow cat','Massage gun','Atomic Habits','Yodeling pickle','Banana slicer','Screaming goat','Burrito blanket','Squatty Potty','Taco dino','Nessie ladle','Toilet light','Handerpants','T-Rex costume','Moon lamp'],
    fa: ['اکو دات','ارکیدهٔ لگو','زودپز','کیندل','دوربین اینستکس','لیوان استنلی','بازی کاتان','هدفون سونی','کیف نقاشی','گربهٔ عروسکی','ماساژور','کتاب عادت‌ها','خیارشور آوازخوان','موز خردکن','بز جیغ‌جیغو','پتوی نانی','زیرپایی توالت','دایناسور تاکو','ملاقهٔ هیولا','چراغ توالت','شورت دست','لباس تی‌رکس','چراغ ماه'],
    fr: ['Echo Dot','Orchidée LEGO','Instant Pot','Kindle','Appareil Instax','Gobelet Stanley','CATAN','Sony XM5','Mallette dessin','Chat Squishmallow','Pistolet massage','Atomic Habits','Cornichon yodel','Coupe-banane','Chèvre qui hurle','Plaid burrito','Tabouret WC','Porte-taco dino','Louche Nessie','Veilleuse WC','Slip à mains','Costume T-Rex','Lampe lune']
  };

  // For each price: the share of draws that give a cheaper gift (ties count half).
  let ranks;
  const rank = price => {
    if (!ranks) {
      const weights = new Map();
      Catalogue.all().forEach(g => weights.set(g.price, (weights.get(g.price) || 0) + 1 / g.price));
      const total = [...weights.values()].reduce((a, b) => a + b, 0);
      let below = 0; ranks = new Map();
      [...weights].sort((a, b) => a[0] - b[0]).forEach(([p, w]) => { ranks.set(p, (below + w / 2) / total); below += w; });
    }
    return ranks.has(price) ? ranks.get(price) : .5;
  };

  // Compares the average rarity of this haul with all possible hauls (normal curve), giving 1-99%.
  function luck(items) {
    if (items.some(g => g && g.trip)) return 100;
    const mean = items.reduce((t, g) => t + (g ? rank(g.price) : .5), 0) / items.length;
    const z = (mean - .5) / (.2887 / Math.sqrt(items.length));
    const k = 1 / (1 + .2316419 * Math.abs(z));
    const tail = Math.exp(-z * z / 2) * .39894 * k * (.31938 + k * (-.35656 + k * (1.78148 + k * (-1.82126 + k * 1.33027))));
    return Math.max(1, Math.min(99, Math.round(100 * (z > 0 ? 1 - tail : tail))));
  }

  const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };

  function shortName(item, lang) {
    if (!item) return '?';
    if (item.trip) return { en: 'North Pole trip', fa: 'سفر قطب شمال', fr: 'Voyage au pôle' }[lang];
    const i = PRODUCTS.findIndex(p => p.asin === item.asin);
    return i >= 0 && SHORT[lang][i] ? SHORT[lang][i] : item.name[lang];
  }
  const art = item => item && ART[item.art] ? `<svg viewBox="0 0 120 120">${ART[item.art]}</svg>` : '';

  function make(boxes, lang) {
    const items = boxes.map(b => Catalogue.find(b.id));
    const gifts = boxes.map((box, i) => {
      const item = items[i];
      return { box, item, short: shortName(item, lang), art: art(item), emoji: item ? item.emoji || '🎁' : '🎁', image: item && item.image };
    });
    const score = luck(items), t = I18N[lang];
    const seed = hash(boxes.map(b => b.id).sort().join('|'));
    // Feature two different gifts: which two depends on the combination.
    const sorted = [...gifts].sort((a, b) => String(a.box.id).localeCompare(String(b.box.id)));
    const n = sorted.length, i = seed % n, j = (i + 1 + (seed >>> 8) % Math.max(1, n - 1)) % n;
    const fill = s => s.replace('{a}', () => sorted[i].short).replace('{b}', () => sorted[j].short);
    const tier = t.fates[score >= 67 ? 2 : score >= 34 ? 1 : 0];
    return { gifts, luck: score, percent: (score / 100).toLocaleString(t.locale, { style: 'percent' }), sentence: fill(tier[(seed >>> 4) % tier.length]), joke: fill(t.quips[(seed >>> 12) % t.quips.length]) };
  }
  return { make };
})();
