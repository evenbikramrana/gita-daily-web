// The Gita Daily story card (1080×1920), drawn on a canvas in the browser.
// Shared by the verse pages ("Share as image") and the quote generator, so a
// card looks the same wherever it was made.
//
//   GDQuoteCard.draw({ ref, take, sanskrit, lang })  -> <canvas>
//   GDQuoteCard.share({ ref, take, sanskrit, lang, url, onShared, onDone })
(function () {
  var sans = '"Bricolage Grotesque", system-ui, sans-serif';
  var deva = '"Noto Serif Devanagari", "Nirmala UI", serif';

  function wrap(ctx, text, maxW) {
    var words = String(text).split(/\s+/), lines = [], line = '';
    words.forEach(function (w) {
      var test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; } else { line = test; }
    });
    if (line) lines.push(line);
    return lines;
  }

  function draw(o) {
    var W = 1080, H = 1920, P = 110, c = document.createElement('canvas');
    c.width = W; c.height = H;
    var x = c.getContext('2d');
    var take = o.take || '';
    x.fillStyle = '#17130d'; x.fillRect(0, 0, W, H);
    var g = x.createRadialGradient(W * 0.85, 0, 0, W * 0.85, 0, 900);
    g.addColorStop(0, 'rgba(229,115,31,0.35)'); g.addColorStop(1, 'rgba(229,115,31,0)');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    // Lotus mark
    x.save(); x.translate(P, 200); x.scale(1.4, 1.4);
    x.fillStyle = '#4E8F86';
    x.fill(new Path2D('M50 78 C36 60 30 42 22 46 C26 64 38 74 50 78 Z'));
    x.fill(new Path2D('M50 78 C64 60 70 42 78 46 C74 64 62 74 50 78 Z'));
    x.fillStyle = '#E5731F';
    x.fill(new Path2D('M50 78 C42 56 44 34 50 26 C56 34 58 56 50 78 Z'));
    x.restore();
    x.textBaseline = 'top';
    // Reference
    x.fillStyle = '#E5731F'; x.font = '700 38px ' + sans;
    x.fillText('BHAGAVAD GITA · ' + o.ref, P, 400);
    // Takeaway
    var isDeva = o.lang && o.lang !== 'en';
    var size = take.length > 90 ? 70 : 84;
    x.fillStyle = '#f7efe0'; x.font = (isDeva ? '600 ' : '700 ') + size + 'px ' + (isDeva ? deva : sans);
    var lh = size * (isDeva ? 1.55 : 1.2), y = 490;
    wrap(x, take, W - P * 2).forEach(function (ln) { x.fillText(ln, P, y); y += lh; });
    // Sanskrit
    y += 70;
    x.fillStyle = 'rgba(247,239,224,0.72)'; x.font = '500 46px ' + deva;
    String(o.sanskrit || '').split(/\n+/).forEach(function (part) {
      wrap(x, part.replace(/[|।॥]\s*$/, '').trim(), W - P * 2).forEach(function (ln) {
        if (y < H - 330) { x.fillText(ln, P, y); y += 80; }
      });
    });
    // Footer
    x.fillStyle = 'rgba(247,239,224,0.18)'; x.fillRect(P, H - 250, W - P * 2, 2);
    x.fillStyle = '#f7efe0'; x.font = '700 48px ' + sans; x.fillText('Gita Daily', P, H - 210);
    x.fillStyle = 'rgba(247,239,224,0.72)'; x.font = '500 38px ' + sans;
    x.fillText('Read the whole Gita free · gitadaily.org', P, H - 145);
    return c;
  }

  function fontsReady() {
    return document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  }

  // Share the card as an image on phones and tablets; on computers, download it. (Windows and Mac
  // browsers also offer a share sheet, but it has no "Save", so people couldn't get the image.)
  function share(o) {
    fontsReady().then(function () {
      draw(o).toBlob(function (blob) {
        if (o.onDone) o.onDone();
        if (!blob) return;
        var name = 'gita-' + String(o.ref).replace('.', '-') + '.png';
        var file = null;
        try { file = new File([blob], name, { type: 'image/png' }); } catch (e) {}
        var desktop = document.documentElement.getAttribute('data-os') === 'desktop' && !(window.matchMedia && matchMedia('(pointer: coarse)').matches);
        if (!desktop && file && navigator.canShare && navigator.canShare({ files: [file] })) {
          navigator.share({ files: [file], title: 'Bhagavad Gita ' + o.ref, text: o.url })
            .then(function () { if (o.onShared) o.onShared('share'); }, function () {});
        } else {
          var a = document.createElement('a');
          a.href = URL.createObjectURL(blob); a.download = name;
          document.body.appendChild(a); a.click(); a.remove();
          setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
          if (o.onShared) o.onShared('download');
        }
      }, 'image/png');
    });
  }

  window.GDQuoteCard = { draw: draw, share: share, fontsReady: fontsReady };
})();
