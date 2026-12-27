// Game flow: unwrap, reveal, keep the box under the tree, light the tree, celebrate.
(() => {
  const $ = id => document.getElementById(id);
  const room = $('room'), gift = $('gift'), card = $('card'), restart = $('restart');
  const goal = Math.max(1, Math.min(CONFIG.giftGoal, Scene.SLOTS.length, PRODUCTS.length));
  const rand = n => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };
  const wait = ms => new Promise(r => setTimeout(r, Effects.still ? 20 : ms));

  // Saved progress (works without it, for example in private windows).
  const KEY = 'santas-gift-room';
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  const valid = list => Array.isArray(list) ? list : [];
  const state = {
    lang: I18N[saved.lang] ? saved.lang : firstLanguage(),
    name: typeof saved.name === 'string' ? saved.name.slice(0, 20) : '',
    boxes: valid(saved.boxes).filter(b => Scene.PAPERS[b.p] && b.m >= 0 && b.m < 3).slice(0, goal),
    jokes: valid(saved.jokes).filter(i => i < I18N.en.jokes.length)
  };
  state.fills = saved.fills > 0 ? Math.floor(saved.fills) : 0;
  state.trip = saved.trip === true;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} };

  function firstLanguage() {
    if (I18N[CONFIG.defaultLanguage]) return CONFIG.defaultLanguage;
    const browser = (navigator.language || 'en').slice(0, 2);
    return I18N[browser] ? browser : 'en';
  }

  const random = () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296;
  const odds = item => item ? T().chance.replace('{p}', () => (Catalogue.rating(item) / 100).toLocaleString(T().locale, { style: 'percent' })) : '';
  const nameOf = p => p.trip ? T().tripName : p.name[state.lang];

  // Shuffle bag for jokes: none repeats until all have appeared.
  function draw(bag, size, avoid) {
    if (!bag.length) for (let i = 0; i < size; i++) bag.push(i);
    let k = rand(bag.length);
    if (bag[k] === avoid && bag.length > 1) k = (k + 1) % bag.length;
    return bag.splice(k, 1)[0];
  }

  let step = 0, busy = false, current = null, statusKey = 'start';

  /* ---------- language ---------- */
  const T = () => I18N[state.lang];
  const num = n => n.toLocaleString(T().locale, { useGrouping: false });
  const year = () => { const d = new Date(); return d.getMonth() >= 6 ? d.getFullYear() + 1 : d.getFullYear(); };
  const format = s => s.replace('{n}', num(state.boxes.length)).replace('{goal}', num(goal)).replace('{year}', num(year())).replace('{name}', () => state.name);

  function render() {
    const t = T();
    document.documentElement.lang = state.lang;
    document.documentElement.dir = t.dir;
    document.title = t.title;
    document.querySelectorAll('[data-i18n]').forEach(e => { e.textContent = format(t[e.dataset.i18n]); });
    document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === state.lang));
    $('status').textContent = format(t[statusKey]);
    $('counter').textContent = format(t.counter);
    gift.setAttribute('aria-label', t.giftLabel);
    $('nameInput').placeholder = t.namePlaceholder;
    renderPlate();
    document.querySelectorAll('#pile .mini').forEach((m, i) => m.setAttribute('aria-label', t.presentN.replace('{i}', num(i + 1))));
    closeTip();
    if (room.classList.contains('celebrating')) { renderKeepsake(); requestAnimationFrame(fitTree); }
    $('tree').setAttribute('aria-label', t.treeLabel);
    $('santa').setAttribute('aria-label', t.santaLabel);
    const sound = $('sound');
    sound.textContent = Effects.isMuted() ? t.soundOff : t.soundOn;
    sound.setAttribute('aria-label', Effects.isMuted() ? t.soundLabelOff : t.soundLabelOn);
    if (current) {
      const p = current.item || { name: { [state.lang]: t.empty } };
      $('productName').textContent = nameOf(p);
      $('odds').textContent = odds(current.item);
      $('productLink').querySelector('.cta').textContent = p.query ? t.search : t.view;
      $('productLink').querySelector('.cta').hidden = !current.item || !!p.trip;
      $('wildcard').hidden = !p.query;
      $('joke').textContent = t.jokes[current.joke];
      const pic = $('picture').firstElementChild;
      if (pic) pic.setAttribute(pic.tagName === 'IMG' ? 'alt' : 'aria-label', pic.tagName === 'IMG' ? nameOf(p) : t.illustration);
    }
  }
  const say = key => { statusKey = key; $('status').textContent = format(T()[key]); };

  function showProduct() {
    const mine = current, p = mine.item, holder = $('picture'), link = $('productLink');
    if (p && ART[p.art]) holder.innerHTML = `<svg viewBox="0 0 120 120" role="img">${ART[p.art]}</svg>`;
    else holder.innerHTML = `<span class="emoji" role="img">${p ? p.emoji : '🎅'}</span>`;
    if (p && p.image) {
      const img = new Image();
      img.onload = () => { if (mine === current) { holder.replaceChildren(img); render(); } };
      img.src = p.image;
    }
    if (p && !p.trip) {
      const url = new URL(p.asin ? `https://www.amazon.com/dp/${p.asin}` : 'https://www.amazon.com/s');
      if (p.query) url.searchParams.set('k', p.query);
      if (CONFIG.affiliateTag) url.searchParams.set('tag', CONFIG.affiliateTag);
      link.href = url.href;
    } else link.removeAttribute('href');
    render();
  }

  /* ---------- tree and collection ---------- */
  function place(box, i) {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'mini';
    el.tabIndex = -1;
    el.style.left = Scene.SLOTS[i][0] + '%';
    el.style.bottom = Scene.SLOTS[i][1] + '%';
    el.innerHTML = Scene.box(box, { peek: peekIcon(Catalogue.find(box.id)) });
    el.addEventListener('click', () => peek(el, box));
    if (box.id === 'northpole') el.dataset.legend = '';
    $('pile').append(el);
    return el;
  }
  function lightTree(fresh) {
    document.querySelectorAll('.treelight').forEach((l, i) => {
      l.classList.toggle('on', i < state.boxes.length);
      l.classList.toggle('fresh', fresh && i === state.boxes.length - 1);
    });
  }

  // The opened box closes up again and flies to its place under the tree.
  async function moveUnderTree(box, index) {
    const from = gift.getBoundingClientRect();
    const slot = place(box, index);
    slot.style.visibility = 'hidden';
    const to = slot.getBoundingClientRect();
    const flyer = document.createElement('div');
    flyer.innerHTML = Scene.box(box);
    flyer.style.cssText = `position:fixed;left:${from.left}px;top:${from.top}px;width:${from.width}px;height:${from.height}px;z-index:7;pointer-events:none;transform-origin:0 0`;
    flyer.firstElementChild.style.cssText = 'width:100%;height:100%;overflow:visible';
    document.body.append(flyer);
    gift.classList.add('gone');
    if (flyer.animate && !Effects.still) {
      const dx = to.left - from.left, dy = to.top - from.top, s = to.width / from.width;
      const lift = Math.min(from.height * .8, 140);
      await flyer.animate([
        { transform: 'none' },
        { transform: `translate(${dx * .45}px,${Math.min(0, dy) - lift}px) scale(${(1 + s) / 2}) rotate(-14deg)`, offset: .45 },
        { transform: `translate(${dx}px,${dy}px) scale(${s})` }
      ], { duration: 1300, easing: 'cubic-bezier(.45,.05,.35,1)', fill: 'forwards' }).finished.catch(() => {});
    }
    flyer.remove();
    slot.style.visibility = '';
  }

  /* ---------- the game ---------- */
  function newGift() {
    step = 0; current = null;
    room.classList.remove('revealed');
    card.hidden = true; restart.hidden = true;
    let p;
    do p = rand(Scene.PAPERS.length); while (state.boxes.length && p === state.boxes[state.boxes.length - 1].p);
    gift.box = { p, m: rand(3) };
    gift.innerHTML = Scene.box(gift.box, { extras: true });
    const side = rand(2) ? 1 : -1;
    gift.style.setProperty('--lx', side * rand(3) * 80 + 'px');
    gift.style.setProperty('--ly', -(110 + rand(90)) + 'px');
    gift.style.setProperty('--lr', side * (25 + rand(3) * 160) + 'deg');
    gift.className = 'arrive';
    gift.disabled = false;
    say('start');
    setTimeout(() => { if (step === 0 && !gift.classList.contains('gone')) gift.className = 'idle'; }, 750);
  }

  const animate = name => { gift.classList.remove('idle', 'arrive', 'shake', 'hop'); void gift.offsetWidth; gift.classList.add(name); };

  async function tap() {
    if (busy || current) return;
    busy = true; step++;
    if (step === 1) {
      animate('shake'); Effects.chime([523, 659]);
      await wait(400); gift.classList.add('untied'); say('step1');
    } else if (step === 2) {
      animate('hop'); gift.classList.add('stripped'); Effects.chime([587, 740]); say('step2');
      await wait(700);
    } else {
      await openGift();
    }
    busy = false;
  }

  async function openGift() {
    animate('shake');
    await wait(550);
    gift.classList.remove('shake');
    gift.classList.add('open', 'done');
    gift.disabled = true;
    Effects.chime([523, 659, 784, 1047, 1319]);
    Effects.confetti();
    $('santa').classList.add('cheer');

    // Record the win immediately so a refresh cannot lose it.
    const item = Catalogue.next(random, state.fills, state.trip);
    const joke = draw(state.jokes, I18N.en.jokes.length, -1);
    const index = state.boxes.length;
    gift.box.id = item ? item.id : '';
    gift.box.chance = item ? item.chance : 0;
    state.boxes.push(gift.box);
    if (state.boxes.length === goal) state.fills++;
    if (item && item.trip) state.trip = true;
    save();

    await wait(450);
    if (item && item.trip) await jackpot(gift.box);
    current = { item, joke, chance: gift.box.chance };
    room.classList.add('revealed');
    card.hidden = false;
    say('opened');
    showProduct();

    await wait(1100);
    gift.classList.remove('open', 'stripped', 'untied'); // lid and ribbon go back on
    await wait(900);
    await moveUnderTree(gift.box, index);
    lightTree(true);
    render();
    Effects.chime([880, 1175]);
    $('santa').classList.remove('cheer');
    if (state.boxes.length >= goal) { await wait(2200); finale(); }
    else restart.hidden = false;
  }

  /* ---------- the North Pole jackpot ---------- */
  function jackpot(box) {
    const layer = $('jackpot');
    $('jackpotBox').innerHTML = Scene.box(box);
    $('jackpotOdds').textContent = odds({ trip: true });
    layer.hidden = false;
    room.classList.add('jackpot');
    $('jackpotClose').focus();
    Effects.celebrate();
    Effects.chime([523, 659, 784, 1047, 784, 1047, 1319, 1568]);
    return new Promise(done => $('jackpotClose').addEventListener('click', () => {
      layer.hidden = true;
      room.classList.remove('jackpot');
      Effects.stop();
      done();
    }, { once: true }));
  }

  /* ---------- the celebration ---------- */
  const zone = $('treeZone');
  const wide = matchMedia('(min-aspect-ratio:5/4)'); // text and buttons move to the sides

  // Move the tree to the middle and make it as large as the free space allows.
  function fitTree() {
    if (!room.classList.contains('celebrating')) return;
    const W = room.clientWidth, H = room.clientHeight, w = zone.offsetWidth, h = zone.offsetHeight;
    const top = wide.matches ? 10 : $('greeting').offsetTop + $('greeting').offsetHeight + 6;
    const bottom = $('haul').offsetTop - 4; // the gifts sit directly under the tree
    const s = Math.max(.2, Math.min((bottom - top) / (h * 1.05), (wide.matches ? W * .48 : W - 12) / (w * 1.08)));
    zone.style.transform = `translate(${W / 2 - (zone.offsetLeft + w / 2)}px, ${bottom - (zone.offsetTop + h) - .04 * h * s}px) scale(${s})`;
  }
  addEventListener('resize', () => { closeTip(); fitTree(); });

  /* ---------- the personal keepsake: luck, sentence, joke and all the gifts ---------- */
  const keepsake = () => Keepsake.make(state.boxes, state.lang);
  function renderKeepsake() {
    const k = keepsake();
    $('luckValue').textContent = k.percent;
    $('sentence').textContent = k.sentence;
    $('quip').textContent = k.joke;
    $('haul').replaceChildren(...k.gifts.map(g => {
      const li = document.createElement('li'), el = document.createElement('button');
      el.type = 'button';
      el.className = 'mini';
      el.title = g.item ? nameOf(g.item) : T().empty;
      el.innerHTML = `<span class="art">${Scene.box(g.box, { peek: peekIcon(g.item) })}<span class="thing" aria-hidden="true">${g.art || g.emoji}</span></span><span class="tag"></span>`;
      el.querySelector('.tag').textContent = g.short;
      if (g.image) {
        const img = new Image();
        img.alt = '';
        img.onload = () => el.querySelector('.thing').replaceChildren(img);
        img.src = g.image;
      }
      if (g.item && g.item.trip) el.dataset.legend = '';
      el.addEventListener('click', () => peek(el, g.box));
      li.append(el);
      return li;
    }));
  }
  document.fonts.ready.then(() => requestAnimationFrame(fitTree));

  async function finale() {
    card.hidden = true; restart.hidden = true;
    gift.classList.add('gone');
    $('star').classList.add('lit');
    room.classList.remove('revealed');
    room.classList.add('celebrating');
    $('greeting').hidden = false; $('actions').hidden = false; $('haul').hidden = false;
    renderKeepsake();
    fitTree();
    Effects.celebrate();
    Effects.magic(zone);
    Effects.chime([523, 523, 659, 784, 659, 784, 1047]);
    await wait(2800);
    if (room.classList.contains('celebrating')) Effects.sparkle(room.clientWidth / 2, zone.getBoundingClientRect().top + 20, 60);
  }

  /* ---------- peeking into collected presents ---------- */
  const ICONS = { speaker: '🔊', orchid: '🌸', pot: '🍲', reader: '📖', camera: '📷', tumbler: '🥤', game: '🎲', phones: '🎧', crayons: '🖍️', plush: '🧸', massager: '💆', book: '📘' };
  function peekIcon(item) {
    if (!item) return '🎁';
    if (item.theme !== undefined) return THEMES[item.theme][0];
    return item.emoji || ICONS[item.art] || '🎁';
  }
  function linkFor(p) {
    const url = new URL(p.asin ? `https://www.amazon.com/dp/${p.asin}` : 'https://www.amazon.com/s');
    if (p.query) url.searchParams.set('k', p.query);
    if (CONFIG.affiliateTag) url.searchParams.set('tag', CONFIG.affiliateTag);
    return url.href;
  }

  let opened = null, tipTimer, lastStyle = -1;
  function closeTip() {
    clearTimeout(tipTimer);
    $('tip').hidden = true;
    if (opened) opened.classList.remove('peek', 'v0', 'v1', 'v2', 'v3', 'v4');
    opened = null;
  }
  function peek(el, box) {
    if (!room.classList.contains('celebrating')) return;
    const again = opened === el;
    closeTip();
    if (again) return;
    let style; do style = rand(5); while (style === lastStyle);
    lastStyle = style;
    opened = el;
    void el.offsetWidth;
    el.classList.add('peek', `v${style}`);
    const item = Catalogue.find(box.id), t = T();
    $('tipIcon').textContent = peekIcon(item);
    $('tipName').textContent = item ? nameOf(item) : t.empty;
    $('tipOdds').textContent = odds(item);
    $('tipLink').hidden = !item || !!item.trip;
    if (item && !item.trip) { $('tipLink').href = linkFor(item); $('tipLink').textContent = item.query ? t.search : t.view; }
    const tip = $('tip');
    tip.hidden = false;
    const r = el.getBoundingClientRect();
    tip.style.left = Math.max(8, Math.min(innerWidth - tip.offsetWidth - 8, r.left + r.width / 2 - tip.offsetWidth / 2)) + 'px';
    tip.style.top = Math.max(60, r.top - tip.offsetHeight - r.height * .2) + 'px';
    Effects.sparkle(r.left + r.width / 2, r.top + r.height * .4);
    Effects.chime([[784, 988], [659, 1047], [523, 784, 1047], [880, 660], [988, 1319]][style]);
    tipTimer = setTimeout(closeTip, 7000);
  }
  addEventListener('keydown', e => { if (e.key === 'Escape') { closeTip(); $('photoModal').hidden = true; } });
  room.addEventListener('click', e => { if (!e.target.closest('.mini, #tip')) closeTip(); });

  function reset() {
    Effects.stop();
    closeTip();
    room.classList.remove('celebrating');
    zone.style.transform = '';
    $('greeting').hidden = true; $('actions').hidden = true; $('haul').hidden = true;
    $('haul').replaceChildren();
    state.boxes = [];
    save();
    $('pile').replaceChildren();
    $('star').classList.remove('lit');
    lightTree(false);
    busy = false;
    newGift();
    render();
  }

  /* ---------- photo ---------- */
  let photoBlob = null, photoUrl = '';
  $('photo').addEventListener('click', async () => {
    const t = T();
    $('photo').disabled = true;
    closeTip();
    try {
      photoBlob = await Photo.make({ tree: $('tree'), keepsake: keepsake(), name: state.name, heading: format(t.treeOf), wish: format(t.finaleTitle), luckLabel: t.luck, brand: t.title, dir: t.dir });
      URL.revokeObjectURL(photoUrl);
      photoUrl = URL.createObjectURL(photoBlob);
      $('photoImage').src = photoUrl; $('photoImage').alt = format(t.treeOf);
      $('download').href = photoUrl;
      const file = new File([photoBlob], 'my-christmas-tree.png', { type: 'image/png' });
      $('share').hidden = !(navigator.canShare && navigator.canShare({ files: [file] }));
      $('share').onclick = () => navigator.share({ files: [file], title: format(t.treeOf) }).catch(() => {});
      $('photoModal').hidden = false;
      $('closePhoto').focus();
    } catch (e) { console.error(e); }
    $('photo').disabled = false;
  });
  $('closePhoto').addEventListener('click', () => { $('photoModal').hidden = true; });

  /* ---------- welcome and nameplate ---------- */
  function renderPlate() {
    const plate = $('nameplate');
    plate.hidden = !state.name;
    plate.innerHTML = state.name ? Scene.plate(state.name) : '';
    plate.setAttribute('aria-label', `${format(T().treeOf)}. ${T().rename}`);
  }
  const behind = ['gift', 'stage', 'treeZone', 'haul', 'actions'];
  function welcome() {
    closeTip();
    $('welcome').hidden = false;
    behind.forEach(id => { $(id).inert = true; });
    $('nameInput').value = state.name;
    $('nameError').hidden = true;
    $('nameInput').focus();
  }
  $('welcomeForm').addEventListener('submit', e => {
    e.preventDefault();
    const name = $('nameInput').value.replace(/\s+/g, ' ').trim();
    if (!name) { $('nameError').hidden = false; $('nameInput').focus(); return; }
    state.name = name;
    save();
    $('welcome').hidden = true;
    behind.forEach(id => { $(id).inert = false; });
    render();
    Effects.chime([523, 659, 784]);
    const r = $('nameplate').getBoundingClientRect();
    Effects.sparkle(r.left + r.width / 2, r.top + r.height / 2, 50);
    if (state.boxes.length >= goal && !room.classList.contains('celebrating')) finale();
  });
  $('nameplate').addEventListener('click', welcome);
  document.fonts.ready.then(renderPlate);

  /* ---------- start up ---------- */
  $('tree').innerHTML = Scene.tree(goal);
  $('hearth').innerHTML = Scene.hearth();
  const strip = $('stringLights');
  for (let i = 0; i < 20; i++) {
    const x = 15 + i * 30, t = (x % 150) / 150;
    strip.insertAdjacentHTML('beforeend', `<circle class="bulb" cx="${x}" cy="${13 + 84 * t * (1 - t)}" r="5" fill="${Scene.COLORS[i % 5]}" style="animation-delay:-${(i * .2) % 1.6}s"/>`);
  }

  gift.addEventListener('click', tap);
  restart.addEventListener('click', () => {
    if (state.boxes.length >= goal) return reset();
    newGift(); render(); gift.focus({ preventScroll: true });
  });
  $('playAgain').addEventListener('click', reset);
  $('sound').addEventListener('click', () => { Effects.toggle(); render(); });
  document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => { state.lang = b.dataset.lang; save(); render(); }));

  // Presents saved before boxes remembered their gift: match them to the latest gifts seen.
  const past = Catalogue.history().slice(-state.boxes.length);
  state.boxes.forEach((b, i) => { if (b.id === undefined) b.id = past[i - state.boxes.length + past.length] || ''; });
  state.boxes.forEach(place);
  lightTree(false);
  newGift();
  render();
  if (!state.name) welcome();
  else if (state.boxes.length >= goal) finale();
})();
