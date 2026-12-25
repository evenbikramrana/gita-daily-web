// The Gita Daily story card (1080×1920), drawn on a canvas in the browser.
// Shared by the verse pages ("Share as image") and the quote generator, so a
// card looks the same wherever it was made.
//
//   GDQuoteCard.draw({ ref, take, sanskrit, lang, tr, by })  -> <canvas>
//   GDQuoteCard.share({ ref, take, sanskrit, lang, tr, by, url, onShared, onDone })
// tr/by (optional): the full translation and its translator, shown under the Sanskrit
// at the largest size that fits above the footer.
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
    // Everything sits inside the middle 1080×1350 (4:5) band: Facebook and Instagram feeds crop a
    // 9:16 image to 4:5 from the centre, which used to cut off the footer. Stories still show it all.
    var TOP = (H - 1350) / 2, BOT = TOP + 1350;
    c.width = W; c.height = H;
    var x = c.getContext('2d');
    var take = o.take || '';
    x.fillStyle = '#17130d'; x.fillRect(0, 0, W, H);
    var g = x.createRadialGradient(W * 0.85, 0, 0, W * 0.85, 0, 900);
    g.addColorStop(0, 'rgba(229,115,31,0.35)'); g.addColorStop(1, 'rgba(229,115,31,0)');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    // Lotus mark
    x.save(); x.translate(P, TOP + 10); x.scale(1.4, 1.4);
    x.fillStyle = '#4E8F86';
    x.fill(new Path2D('M50 78 C36 60 30 42 22 46 C26 64 38 74 50 78 Z'));
    x.fill(new Path2D('M50 78 C64 60 70 42 78 46 C74 64 62 74 50 78 Z'));
    x.fillStyle = '#E5731F';
    x.fill(new Path2D('M50 78 C42 56 44 34 50 26 C56 34 58 56 50 78 Z'));
    x.restore();
    x.textBaseline = 'top';
    // Reference
    x.fillStyle = '#E5731F'; x.font = '700 38px ' + sans;
    x.fillText('BHAGAVAD GITA · ' + o.ref, P, TOP + 170);
    // Takeaway
    var isDeva = o.lang && o.lang !== 'en';
    var size = take.length > 90 ? 62 : take.length > 60 ? 72 : 80;
    x.fillStyle = '#f7efe0'; x.font = (isDeva ? '600 ' : '700 ') + size + 'px ' + (isDeva ? deva : sans);
    var lh = size * (isDeva ? 1.55 : 1.2), y = TOP + 245;
    wrap(x, take, W - P * 2).forEach(function (ln) { x.fillText(ln, P, y); y += lh; });
    // Sanskrit, then the full translation (optional). Long verses: shrink the Sanskrit first so the
    // translation fits whole at a readable size; if it still can't, trim it with "…" (never a stub).
    var maxW = W - P * 2, bottom = BOT - 250, by = o.tr && o.by ? '— ' + o.by : '';
    var saParts = String(o.sanskrit || '').split(/\n+/).map(function (p) { return p.replace(/[|।॥]\s*$/, '').trim(); }).filter(Boolean);
    var trFont = function (px) { return '400 ' + px + 'px ' + (isDeva ? deva : sans); };
    function saLines(px) { x.font = '500 ' + px + 'px ' + deva; var out = []; saParts.forEach(function (p) { out = out.concat(wrap(x, p, maxW)); }); return out; }
    function trFit(top) {
      // largest translation size (44 → 30) that fits between top and bottom
      for (var px = 44; px >= 30; px -= 2) {
        x.font = trFont(px); var tl = px * (isDeva ? 1.6 : 1.4), ls = wrap(x, o.tr, maxW);
        if (top + 70 + ls.length * tl + (by ? 60 : 0) <= bottom) return { px: px, lh: tl, lines: ls, whole: true };
      }
      x.font = trFont(30); var l30 = 30 * (isDeva ? 1.6 : 1.4);
      return { px: 30, lh: l30, lines: wrap(x, o.tr, maxW), whole: false };
    }
    var SA = [[46, 80], [40, 68], [34, 58]], sa, tr, saTop = y + 70;
    for (var k = 0; k < SA.length; k++) {
      sa = { px: SA[k][0], lh: SA[k][1], lines: saLines(SA[k][0]) };
      if (!o.tr) break;
      tr = trFit(saTop + sa.lines.length * sa.lh);
      if (tr.whole) break;
    }
    y = saTop;
    x.fillStyle = 'rgba(247,239,224,0.72)'; x.font = '500 ' + sa.px + 'px ' + deva;
    sa.lines.forEach(function (ln) { if (y < BOT - 280) { x.fillText(ln, P, y); y += sa.lh; } });
    if (o.tr && tr) {
      y += 40;
      var room = Math.floor((bottom - y - 30 - (by ? 60 : 0)) / tr.lh);
      if (room >= 3 || (tr.whole && room >= tr.lines.length)) {
        var lines = tr.lines;
        x.font = trFont(tr.px);
        if (lines.length > room) {
          lines = lines.slice(0, room);
          var last = lines[room - 1];
          while (last && x.measureText(last + ' …').width > maxW) last = last.replace(/\s*\S+$/, '');
          lines[room - 1] = last + ' …';
        }
        x.fillStyle = 'rgba(229,115,31,0.55)'; x.fillRect(P, y, 60, 4);
        y += 30;
        x.fillStyle = 'rgba(247,239,224,0.88)';
        lines.forEach(function (ln) { x.fillText(ln, P, y); y += tr.lh; });
        if (by) { x.fillStyle = 'rgba(247,239,224,0.55)'; x.font = '500 32px ' + sans; x.fillText(by, P, y + 14); }
      }
    }
    // Footer
    x.fillStyle = 'rgba(247,239,224,0.18)'; x.fillRect(P, BOT - 215, W - P * 2, 2);
    x.fillStyle = '#f7efe0'; x.font = '700 48px ' + sans; x.fillText('Gita Daily', P, BOT - 180);
    // Every shared image points people to the app: Play is searchable by name, and a link or
    // QR wouldn't work on a phone screen (you can't tap or scan someone's status).
    var FOOT = {
      en: ['Free app: search “Gita Daily” on Google Play', 'or read free at gitadaily.org'],
      hi: ['मुफ़्त ऐप: Google Play पर “Gita Daily” खोजें', 'या gitadaily.org पर मुफ़्त पढ़ें'],
      ne: ['निःशुल्क एप: Google Play मा “Gita Daily” खोज्नुहोस्', 'वा gitadaily.org मा निःशुल्क पढ्नुहोस्'],
    };
    var ft = FOOT[o.lang] || FOOT.en, ftFont = '500 34px "Bricolage Grotesque", "Noto Serif Devanagari", "Nirmala UI", sans-serif';
    x.fillStyle = 'rgba(247,239,224,0.85)'; x.font = ftFont; x.fillText(ft[0], P, BOT - 118);
    x.fillStyle = 'rgba(247,239,224,0.6)'; x.fillText(ft[1], P, BOT - 70);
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
          // The link that travels with the image is tagged, so GA shows visits from shared cards.
          var link = o.url ? o.url + (o.url.indexOf('?') < 0 ? '?' : '&') + 'utm_source=share_image&utm_medium=social&utm_campaign=verse-card' : '';
          navigator.share({ files: [file], title: 'Bhagavad Gita ' + o.ref, text: link })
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
