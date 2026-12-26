// Paints a 1080x1350 (4:5) picture of the finished tree, ready to save or share.
const Photo = (() => {
  const load = svg => new Promise((done, fail) => {
    const img = new Image();
    img.onload = () => done(img); img.onerror = fail;
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  });
  const sized = (svg, w, h) => svg.replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" `);

  // The on-screen tree is styled by CSS, so write the lit state into a copy.
  function litTree(tree) {
    const t = tree.cloneNode(true);
    t.querySelectorAll('.treelight').forEach(l => {
      l.querySelector('.lamp').setAttribute('fill', l.style.getPropertyValue('--c'));
      l.querySelector('.halo').setAttribute('opacity', '.45');
    });
    t.querySelector('#star').setAttribute('fill', '#ffe27a');
    t.removeAttribute('id');
    t.setAttribute('viewBox', '-20 -20 340 480');
    t.setAttribute('width', 1020); t.setAttribute('height', 1440);
    return new XMLSerializer().serializeToString(t);
  }

  async function make({ tree, boxes, name, heading, wish, brand, dir }) {
    try { await Promise.all(['700 64px Festive', '800 60px Nunito', '800 60px Vazirmatn'].map(f => document.fonts.load(f, name + heading + wish))); } catch (e) {}
    const c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = 1080; c.height = 1350;
    for (let x = 0; x < 1080; x += 60) { g.fillStyle = x / 60 % 2 ? '#4a2735' : '#3b1f2b'; g.fillRect(x, 0, 60, 1350); }
    const glow = (x, y, r, color) => {
      const grad = g.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, color); grad.addColorStop(1, 'transparent');
      g.fillStyle = grad; g.fillRect(0, 0, 1080, 1350);
    };
    const floor = g.createLinearGradient(0, 1040, 0, 1350);
    floor.addColorStop(0, '#6b3f26'); floor.addColorStop(1, '#3a2012');
    g.fillStyle = floor; g.fillRect(0, 1040, 1080, 310);
    g.fillStyle = '#8e2330'; g.strokeStyle = '#f4c45c'; g.lineWidth = 8;
    g.beginPath(); g.ellipse(540, 1130, 450, 80, 0, 0, 7); g.fill(); g.stroke();
    glow(540, 620, 560, '#ffd87a55');

    const x = 200, y = 165, w = 680, h = w * 440 / 300, unit = w / 300;
    g.drawImage(await load(litTree(tree)), x - 20 * unit, y - 20 * unit, 340 * unit, 480 * unit);
    const images = await Promise.all(boxes.map(b => load(sized(Scene.box(b), 440, 440))));
    images.forEach((img, i) => {
      const [left, bottom] = Scene.SLOTS[i], s = w * .21;
      g.drawImage(img, x + left / 100 * w, y + h - bottom / 100 * h - s, s, s);
    });

    // nameplate beside the star
    const pw = w * .46, px = x + w * .57, py = y + h * .035, k = pw / 240;
    g.drawImage(await load(Scene.plate()), px, py, pw, 120 * k);
    let size = 40 * k;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.direction = /[\u0590-\u08FF]/.test(name) ? 'rtl' : 'ltr';
    g.font = `800 ${size}px Nunito, Vazirmatn, sans-serif`;
    size = Math.min(size, size * 188 * k / Math.max(1, g.measureText(name).width));
    g.font = `800 ${size}px Nunito, Vazirmatn, sans-serif`;
    [[1.8, '#f6d3a0'], [-1.2, '#2b1206'], [0, '#4f260c']].forEach(([dy, color]) => { g.fillStyle = color; g.fillText(name, px + 120 * k, py + (72 + dy) * k); });

    for (let i = 0; i < 260; i++) {
      g.fillStyle = `rgba(255,255,255,${.25 + Math.random() * .6})`;
      g.beginPath(); g.arc(Math.random() * 1080, Math.random() * 1350, 1 + Math.random() * 3.5, 0, 7); g.fill();
    }
    g.direction = dir;
    const line = (text, ty, size, color, family) => {
      g.font = `${family === 'Festive' ? 700 : 800} ${size}px ${family}, Vazirmatn, sans-serif`;
      g.shadowColor = '#000c'; g.shadowBlur = 14; g.fillStyle = color;
      g.fillText(text, 540, ty, 1000); g.shadowBlur = 0;
    };
    line(heading, 85, 66, '#f4c45c', 'Festive');
    line(wish, 1250, 62, '#fdf8ee', 'Festive');
    line(brand, 1315, 30, '#f4c45c', 'Nunito');
    g.strokeStyle = '#f4c45c'; g.lineWidth = 10; g.strokeRect(20, 20, 1040, 1310);
    return new Promise(done => c.toBlob(done, 'image/png'));
  }
  return { make };
})();
