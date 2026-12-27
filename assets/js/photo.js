// Paints a 1080x1920 (9:16) picture of the tree, the ten gifts and the personal finale, ready to save or share.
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

  // A product photo if it can be drawn safely, otherwise the built-in drawing (null = use the emoji).
  const picture = async g => {
    if (g.image && location.protocol !== 'file:') {
      try {
        return await new Promise((done, fail) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => done(i); i.onerror = fail; i.src = g.image; });
      } catch (e) {}
    }
    return g.art ? load(sized(g.art, 240, 240)) : null;
  };

  // Splits text into centred lines no wider than `max`.
  const wrap = (g, text, max) => text.split(' ').reduce((lines, word) => {
    const last = lines[lines.length - 1], joined = last ? `${last} ${word}` : word;
    if (!last || g.measureText(joined).width <= max) lines[lines.length - 1] = joined;
    else lines.push(word);
    return lines;
  }, ['']);

  async function make({ tree, keepsake, luckLabel, name, heading, wish, brand, dir }) {
    try { await Promise.all(['700 64px Festive', '800 60px Nunito', '800 60px Vazirmatn'].map(f => document.fonts.load(f, name + heading + wish + keepsake.sentence + keepsake.joke + luckLabel + keepsake.gifts.map(x => x.short).join('')))); } catch (e) {}
    const c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = 1080; c.height = 1920;
    for (let x = 0; x < 1080; x += 60) { g.fillStyle = x / 60 % 2 ? '#4a2735' : '#3b1f2b'; g.fillRect(x, 0, 60, 1920); }
    const glow = (x, y, r, color) => {
      const grad = g.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, color); grad.addColorStop(1, 'transparent');
      g.fillStyle = grad; g.fillRect(0, 0, 1080, 1920);
    };
    const floor = g.createLinearGradient(0, 1080, 0, 1920);
    floor.addColorStop(0, '#6b3f26'); floor.addColorStop(1, '#3a2012');
    g.fillStyle = floor; g.fillRect(0, 1080, 1080, 840);
    g.fillStyle = '#8e2330'; g.strokeStyle = '#f4c45c'; g.lineWidth = 8;
    g.beginPath(); g.ellipse(540, 1130, 360, 55, 0, 0, 7); g.fill(); g.stroke();
    glow(540, 760, 560, '#ffd87a55');

    const x = 270, y = 370, w = 540, h = w * 440 / 300, unit = w / 300;
    g.drawImage(await load(litTree(tree)), x - 20 * unit, y - 20 * unit, 340 * unit, 480 * unit);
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
      g.beginPath(); g.arc(Math.random() * 1080, Math.random() * 1920, 1 + Math.random() * 3.5, 0, 7); g.fill();
    }
    g.direction = dir;
    const line = (text, ty, size, color, family) => {
      g.font = `${family === 'Festive' ? 700 : 800} ${size}px ${family}, Vazirmatn, sans-serif`;
      g.shadowColor = '#000c'; g.shadowBlur = 14; g.fillStyle = color;
      g.fillText(text, 540, ty, 1000); g.shadowBlur = 0;
    };
    // text that wraps and shrinks to stay within `rows` lines
    const block = (text, ty, size, color, rows) => {
      let lines;
      do { g.font = `800 ${size}px Nunito, Vazirmatn, sans-serif`; lines = wrap(g, text, 960); } while (lines.length > rows && --size > 18);
      lines.forEach((l, i) => line(l, ty + i * size * 1.3, size, color, 'Nunito'));
    };
    line(heading, 85, 66, '#f4c45c', 'Festive');
    line(`${keepsake.percent} ${luckLabel}`, 185, 76, '#fdf8ee', 'Nunito');
    block(keepsake.sentence, 275, 36, '#ffe9a6', 3);

    // the ten gifts, five to a row
    const pictures = await Promise.all(keepsake.gifts.map(picture));
    const boxArt = await Promise.all(keepsake.gifts.map(x => load(sized(Scene.box(x.box), 440, 440))));
    keepsake.gifts.forEach((gift, i) => {
      const row = Math.floor(i / 5), inRow = Math.min(5, keepsake.gifts.length - row * 5);
      let col = i % 5;
      if (dir === 'rtl') col = inRow - 1 - col;
      const cx = 540 + (col - (inRow - 1) / 2) * 204, top = 1205 + row * 250;
      g.drawImage(boxArt[i], cx - 80, top + 25, 160, 160);
      if (pictures[i]) g.drawImage(pictures[i], cx - 52, top, 104, 104);
      else {
        g.font = `${gift.emoji.length > 3 ? 60 : 82}px sans-serif`; g.fillStyle = '#fff';
        g.fillText(gift.emoji, cx, top + 55, 140);
      }
      g.fillStyle = '#fdf8ee'; g.beginPath(); g.roundRect ? g.roundRect(cx - 98, top + 180, 196, 62, 14) : g.rect(cx - 98, top + 180, 196, 62); g.fill();
      let size = 25, lines;
      do { g.font = `800 ${size}px Nunito, Vazirmatn, sans-serif`; lines = wrap(g, gift.short, 182); } while ((lines.length > 2 || lines.some(l => g.measureText(l).width > 182)) && --size > 14);
      g.fillStyle = '#2a1620';
      lines.forEach((l, n) => g.fillText(l, cx, top + 212 + (n - (lines.length - 1) / 2) * 26, 182));
    });

    block(keepsake.joke, 1718, 32, '#ffffff', 2);
    line(wish, 1825, 56, '#fdf8ee', 'Festive');
    line(brand, 1875, 28, '#f4c45c', 'Nunito');
    g.strokeStyle = '#f4c45c'; g.lineWidth = 10; g.strokeRect(20, 20, 1040, 1880);
    return new Promise(done => c.toBlob(done, 'image/png'));
  }
  return { make };
})();
