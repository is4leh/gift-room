// Falling snow, confetti, fireworks and bell sounds.
const Effects = (() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const snow = document.getElementById('snow'), fx = document.getElementById('fx');
  const C = Scene.COLORS;
  let bits = [], rockets = 0, prev = 0;

  function fit(c) {
    const d = Math.min(devicePixelRatio || 1, 2);
    c.width = c.clientWidth * d; c.height = c.clientHeight * d;
    c.getContext('2d').setTransform(d, 0, 0, d, 0, 0);
  }
  const resize = () => { fit(snow); fit(fx); };
  addEventListener('resize', resize); resize();

  const count = Math.min(150, Math.round(innerWidth * innerHeight / 6000));
  const flakes = Array.from({ length: count }, () => ({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 2.8, p: Math.random() * 7 }));

  function confetti(x = .5, y = .65, n = 120) {
    if (still) return;
    const shape = Math.floor(Math.random() * 3), w = fx.clientWidth, h = fx.clientHeight;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.283, s = 2 + Math.random() * 9;
      bits.push({ x: w * x, y: h * y, vx: Math.cos(a) * s * .8, vy: Math.sin(a) * s - 6, g: .18, c: C[i % 5], k: shape, r: 3 + Math.random() * 5, life: 100 + Math.random() * 60, a });
    }
  }

  function firework() {
    const x = (.1 + Math.random() * .8) * fx.clientWidth, y = (.08 + Math.random() * .45) * fx.clientHeight;
    const c = C[Math.floor(Math.random() * 5)];
    for (let i = 0; i < 70; i++) {
      const a = i / 70 * 6.283, s = 2 + Math.random() * 4;
      bits.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: .05, c, k: 1, r: 3, life: 55 + Math.random() * 35, a });
    }
  }

  let timers = [];
  function celebrate() {
    stop();
    if (still) return;
    for (let i = 0; i < 24; i++) timers.push(setTimeout(() => { firework(); if (i % 6 === 0) confetti(.5, .4, 90); }, i * 420));
  }
  function stop() { timers.forEach(clearTimeout); timers = []; clearInterval(dust); bits = []; }

  // A small puff of stars at a point on screen.
  function sparkle(x, y, n = 22) {
    if (still) return;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.283, s = 1 + Math.random() * 3.5;
      bits.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 2, g: .08, c: C[i % 5], k: 2, r: 2 + Math.random() * 3, life: 35 + Math.random() * 25, a });
    }
  }
  // Golden dust drifting up around an element.
  let dust;
  function magic(el) {
    clearInterval(dust);
    if (still) return;
    dust = setInterval(() => {
      if (document.hidden) return;
      const r = el.getBoundingClientRect();
      for (let i = 0; i < 3; i++) bits.push({ x: r.left + Math.random() * r.width, y: r.top + Math.random() * r.height, vx: (Math.random() - .5) * .6, vy: -.4 - Math.random(), g: 0, c: i ? '#ffe9a6' : '#ffffff', k: 2, r: 1.5 + Math.random() * 3, life: 60 + Math.random() * 40, a: 0 });
    }, 110);
  }

  function tick(now) {
    const k = Math.min((now - prev) / 16.7, 3); prev = now;
    let g = snow.getContext('2d'), w = snow.clientWidth, h = snow.clientHeight;
    g.clearRect(0, 0, w, h); g.fillStyle = '#ffffffcc';
    for (const f of flakes) {
      f.y += f.r * .0006 * k; f.p += .012 * k;
      if (f.y > 1.02) { f.y = -.02; f.x = Math.random(); }
      g.beginPath(); g.arc(f.x * w + Math.sin(f.p) * 14, f.y * h, f.r, 0, 7); g.fill();
    }
    g = fx.getContext('2d'); g.clearRect(0, 0, fx.clientWidth, fx.clientHeight);
    bits = bits.filter(b => (b.life -= k) > 0);
    for (const b of bits) {
      b.vy += b.g * k; b.vx *= .985; b.x += b.vx * k; b.y += b.vy * k; b.a += .15 * k;
      g.save(); g.translate(b.x, b.y); g.rotate(b.a); g.globalAlpha = Math.max(0, Math.min(1, b.life / 30)); g.fillStyle = b.c; g.beginPath();
      if (b.k === 0) g.rect(-b.r, -b.r / 2, b.r * 2, b.r);
      else if (b.k === 1) g.arc(0, 0, b.r * .7, 0, 7);
      else for (let i = 0; i < 10; i++) { const q = i % 2 ? b.r * .5 : b.r * 1.3; g.lineTo(Math.cos(i * .628) * q, Math.sin(i * .628) * q); }
      g.fill(); g.restore();
    }
    requestAnimationFrame(tick);
  }
  if (!still) requestAnimationFrame(tick);

  // Bells are synthesised, so there are no audio files to load.
  let ac, muted = false;
  function chime(notes) {
    // Browsers only allow sound after the visitor has tapped or typed.
    if (muted || (navigator.userActivation && !navigator.userActivation.hasBeenActive)) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume();
      notes.forEach((f, i) => {
        const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * .11;
        o.type = 'triangle'; o.frequency.value = f;
        g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .5);
        o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + .5);
      });
    } catch (e) { /* sound is optional */ }
  }

  return { still, confetti, celebrate, sparkle, magic, stop, chime, toggle: () => (muted = !muted), isMuted: () => muted };
})();
