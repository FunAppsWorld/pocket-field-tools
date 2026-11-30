(() => {
  'use strict';

  const width = 1080;
  const margin = 72;
  const contentWidth = width - 2 * margin;
  const ink = '#132d40';
  const lime = '#d8f79d';
  const paper = '#faf9f2';
  const muted = '#405966';
  const sans = '"Segoe UI", -apple-system, BlinkMacSystemFont, Arial, sans-serif';
  const serif = 'Georgia, "Times New Roman", serif';

  function wrap(ctx, text, available) {
    const lines = [];
    let current = '';
    for (const word of String(text ?? '').trim().split(/\s+/u)) {
      if (!word) continue;
      const candidate = current ? current + ' ' + word : word;
      if (ctx.measureText(candidate).width <= available) {
        current = candidate;
        continue;
      }
      if (current) lines.push(current);
      current = '';
      for (const character of word) {
        if (current && ctx.measureText(current + character).width > available) {
          lines.push(current);
          current = '';
        }
        current += character;
      }
    }
    if (current || !lines.length) lines.push(current);
    return lines;
  }

  function textBlock(ctx, text, font, step, available, color) {
    ctx.font = font;
    const lines = wrap(ctx, text, available);
    return {
      height: lines.length * step,
      draw(x, y, align = 'left') {
        ctx.fillStyle = color;
        ctx.font = font;
        ctx.textAlign = align;
        ctx.textBaseline = 'top';
        lines.forEach((line, index) => ctx.fillText(line, x, y + index * step));
        ctx.textAlign = 'left';
      }
    };
  }

  const numberText = value => typeof value === 'number'
    ? value.toLocaleString('en-US', { maximumFractionDigits: 3 })
    : String(value ?? '');

  window.makeNumberCard = ({title, app, resultLabel, result, unit, labels, units, values, qrImage}) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const titleBlock = textBlock(ctx, title, 'normal 66px ' + serif, 77, contentWidth - 6, ink);
    const resultWidth = contentWidth - 84;
    const resultHeading = textBlock(ctx, resultLabel, '600 31px ' + sans, 42, resultWidth, '#dbe5e9');
    const numeric = numberText(result);
    let digitSize = 112;
    ctx.font = '700 ' + digitSize + 'px ' + sans;
    while (digitSize > 46 && ctx.measureText(numeric).width > resultWidth) {
      digitSize -= 2;
      ctx.font = '700 ' + digitSize + 'px ' + sans;
    }
    const resultValue = textBlock(ctx, numeric, ctx.font, digitSize + 12, resultWidth, lime);
    const resultUnit = textBlock(ctx, unit, '600 34px ' + sans, 46, resultWidth, '#ffffff');
    const inputs = labels.map((label, index) => {
      const value = [numberText(values[index]), units[index]].filter(v => v !== '' && v != null).join(' ');
      const nameBlock = textBlock(ctx, label, '500 33px ' + sans, 45, 577, ink);
      const valueBlock = textBlock(ctx, value, '700 35px ' + sans, 46, 315, ink);
      return {nameBlock, valueBlock, height: 36 + Math.max(nameBlock.height, valueBlock.height)};
    });
    const sourceSize = Number(qrImage.naturalWidth || qrImage.width);
    const qrSize = sourceSize > 0 && sourceSize < 300
      ? sourceSize * Math.max(1, Math.floor(300 / sourceSize)) : 300;
    const appBlock = textBlock(ctx, app, '600 53px ' + sans, 63, contentWidth - qrSize - 68, ink);
    const titleY = 149;
    const panelY = titleY + titleBlock.height + 35;
    const panelHeight = 83 + resultHeading.height + resultValue.height + resultUnit.height;
    const tableY = panelY + panelHeight + 49;
    const tableEnd = tableY + 61 + inputs.reduce((sum, row) => sum + row.height, 0);
    const footerY = tableEnd + 48;
    const footerHeight = Math.max(qrSize, appBlock.height + 120) + 92;
    canvas.width = width;
    canvas.height = footerY + footerHeight;
    canvas.setAttribute('aria-label', title + '. ' + resultLabel + ': ' + numeric + ' ' + unit + '. ' + app + ' on the App Store.');

    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, width, canvas.height);
    ctx.fillStyle = ink;
    ctx.fillRect(0, 0, width, 92);
    ctx.fillStyle = lime;
    ctx.fillRect(margin, 27, 37, 37);
    ctx.fillStyle = ink;
    ctx.fillRect(margin + 16, 27, 5, 37);
    ctx.fillRect(margin, 43, 37, 5);
    textBlock(ctx, 'Number Studio', '700 35px ' + sans, 42, 510, '#ffffff').draw(margin + 56, 22);
    textBlock(ctx, 'Honest Little Apps', '500 26px ' + sans, 35, 350, '#dbe5e9').draw(width - margin, 31, 'right');
    titleBlock.draw(margin, titleY);

    ctx.fillStyle = ink;
    ctx.fillRect(margin, panelY, contentWidth, panelHeight);
    ctx.fillStyle = lime;
    ctx.fillRect(margin, panelY, 8, panelHeight);
    const x = margin + 42;
    resultHeading.draw(x, panelY + 32);
    resultValue.draw(x, panelY + 47 + resultHeading.height);
    resultUnit.draw(x, panelY + 46 + resultHeading.height + resultValue.height);

    textBlock(ctx, 'Numbers used', '700 29px ' + sans, 40, 500, muted).draw(margin, tableY);
    let rowY = tableY + 61;
    for (const row of inputs) {
      ctx.fillStyle = '#bcc6c1';
      ctx.fillRect(margin, rowY - 8, contentWidth, 2);
      row.nameBlock.draw(margin, rowY + 10);
      row.valueBlock.draw(width - margin, rowY + 10, 'right');
      rowY += row.height;
    }

    ctx.fillStyle = '#ddecdf';
    ctx.fillRect(0, footerY, width, footerHeight);
    const appY = footerY + Math.floor((footerHeight - appBlock.height - 96) / 2);
    textBlock(ctx, 'APP STORE', '700 24px ' + sans, 31, 430, muted).draw(margin, appY);
    appBlock.draw(margin, appY + 39);
    textBlock(ctx, 'Scan to open on iPhone', '500 27px ' + sans, 35, contentWidth - qrSize - 66, ink)
      .draw(margin, appY + appBlock.height + 54);
    const qrX = width - margin - qrSize;
    const qrY = footerY + Math.floor((footerHeight - qrSize) / 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(qrX, qrY, qrSize, qrSize);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(qrImage, qrX, qrY, qrSize, qrSize);
    return canvas;
  };
})();
