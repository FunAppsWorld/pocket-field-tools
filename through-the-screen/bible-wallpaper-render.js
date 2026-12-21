/* Original FORGED cue wallpaper artwork. No image or font requests. */
(function () {
  'use strict';
  const W = 1170, H = 2532, CX = W / 2, TOP = 790, BOTTOM = 2090;
  const THEMES = {
    ember: { top: '#191613', bottom: '#100e0d', middle: '#241811', ink: '#fff2e3', soft: '#edc5a6', accent: '#ff9c68', glow: 'rgba(231,112,60,.20)', line: 'rgba(255,157,104,.21)' },
    slate: { top: '#151c24', bottom: '#101419', middle: '#1c2b35', ink: '#f4f8fa', soft: '#b8d3de', accent: '#9fe0ed', glow: 'rgba(93,170,190,.20)', line: 'rgba(141,214,230,.21)' }
  };
  const text = (s, fallback) => String(s ?? '').trim().replace(/\s+/g, ' ') || fallback;
  function breakLines(ctx, s, width) {
    const lines = [];
    let line = '';
    for (const word of s.split(' ')) {
      const next = line ? line + ' ' + word : word;
      if (ctx.measureText(next).width <= width) {
        line = next;
      } else {
        if (line) lines.push(line);
        line = word;
        if (ctx.measureText(word).width > width) return null;
      }
    }
    if (line) lines.push(line);
    return lines;
  }
  function drawForgedWallpaper(canvas, title, cue, ref, theme) {
    if (!canvas || typeof canvas.getContext !== 'function') return null;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    const palette = THEMES[String(theme ?? '').toLowerCase() === 'slate' ? 'slate' : 'ember'];
    const cleanTitle = text(title, 'Scripture cue');
    const cleanCue = text(cue, 'Make room for one quiet moment.');
    const cleanRef = text(ref, '');
    canvas.width = W; canvas.height = H;

    const bg = ctx.createLinearGradient(0, 0, W * .62, H);
    bg.addColorStop(0, palette.top); bg.addColorStop(.54, palette.middle); bg.addColorStop(1, palette.bottom);
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    const aura = ctx.createRadialGradient(CX, 1395, 20, CX, 1395, 650);
    aura.addColorStop(0, palette.glow); aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = aura; ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.beginPath(); ctx.rect(0, TOP, W, BOTTOM - TOP); ctx.clip();
    ctx.lineWidth = 1.5; ctx.strokeStyle = palette.line;
    for (let i = 0; i < 4; i++) {
      const x = 495 + i * 68, y = 585 + i * 68;
      ctx.beginPath();
      ctx.moveTo(CX, 1300 - y); ctx.lineTo(CX + x, 1300); ctx.lineTo(CX, 1300 + y); ctx.lineTo(CX - x, 1300);
      ctx.closePath(); ctx.stroke();
    }
    ctx.restore();

    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const font = size => '750 ' + size + 'px system-ui, sans-serif';
    let lines, size = 118;
    for (; size >= 36; size -= 2) {
      ctx.font = font(size);
      lines = breakLines(ctx, cleanCue, 890);
      if (lines && lines.length <= 5 && lines.length * size * 1.11 <= 570) break;
      lines = null;
    }
    if (!lines) return null;
    const advance = size * 1.11;
    const cueTop = 1318 - ((lines.length - 1) * advance / 2);
    const cueBottom = cueTop + (lines.length - 1) * advance;

    ctx.fillStyle = palette.accent; ctx.font = '700 37px system-ui, sans-serif';
    ctx.fillText(cleanTitle.toUpperCase(), CX, cueTop - 148, 884);
    ctx.fillRect(CX - 32, cueTop - 106, 64, 3);
    ctx.fillStyle = palette.ink; ctx.font = font(size);
    lines.forEach((line, i) => ctx.fillText(line, CX, cueTop + i * advance, 890));
    if (cleanRef) {
      ctx.fillStyle = palette.soft; ctx.font = '600 43px system-ui, sans-serif';
      ctx.fillText(cleanRef, CX, cueBottom + 138, 890);
    }
    return { width: W, height: H, lines, fontSize: size, textTop: cueTop - 168, textBottom: cueBottom + (cleanRef ? 163 : size / 2) };
  }
  window.drawForgedWallpaper = drawForgedWallpaper;
})();