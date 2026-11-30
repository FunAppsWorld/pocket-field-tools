(() => {
  'use strict';
  const root = document.querySelector('[data-model]');
  if (!root) return;
  const model = JSON.parse(document.getElementById('model').textContent);
  const page = new URL(document.querySelector('link[rel=canonical]').href);
  const appLink = document.getElementById('app');
  const app = root.querySelector('.task .eyebrow').textContent.trim();
  const appId = new URL(model.links.web).pathname.match(/id(\d+)/)[1];
  const title = root.querySelector('h1').textContent;
  const resultLabel = root.querySelector('.answer h2').textContent;
  const inputs = [...root.querySelectorAll('.num')];
  const feedback = document.getElementById('handoff-status');
  const manual = document.getElementById('handoff-text');
  const share = document.getElementById('result-share');
  const imageButton = document.getElementById('result-image');
  const embedButton = document.getElementById('embed-copy');
  const params = new URLSearchParams(location.search);
  const miniature = params.get('view') === 'mini';
  const valid = () => inputs.every(el => el.validity.valid && Number.isInteger(el.valueAsNumber));
  const values = () => inputs.map(el => el.valueAsNumber);
  function campaign(name) {
    const link = new URL(model.links.web);
    link.searchParams.set('ct', name);
    return link.href;
  }
  function applySource() {
    if (miniature) appLink.href = campaign('partner-widget');
    else if (params.get('ref') === 'worked-example') appLink.href = campaign('lesson-replay');
    else if (params.get('ref') === 'result' && /^#v=-?\d+,-?\d+,-?\d+$/.test(location.hash) && values().join(',') === location.hash.slice(3))
      appLink.href = campaign('shared-result');
  }
  function embedCode() {
    const url = new URL(page);
    url.searchParams.set('view', 'mini');
    if (document.getElementById('embed-values').checked) url.hash = 'v=' + values().join(',');
    const frame = document.createElement('iframe');
    frame.src = url.href;
    frame.title = title;
    frame.width = '100%';
    frame.height = '740';
    frame.loading = 'lazy';
    frame.style.border = '0';
    const link = document.createElement('a');
    link.href = page.href;
    link.textContent = title;
    return frame.outerHTML + '\n<p>' + link.outerHTML + '</p>';
  }
  function updateControls() {
    const good = valid();
    share.disabled = imageButton.disabled = !good;
    embedButton.disabled = document.getElementById('embed-values').checked && !good;
    manual.hidden = true;
    feedback.textContent = '';
  }
  async function copy(text, success) {
    try {
      await navigator.clipboard.writeText(text);
      feedback.textContent = success;
    } catch {
      manual.value = text;
      manual.hidden = false;
      manual.focus();
      manual.select();
      feedback.textContent = 'Select and copy the text below.';
    }
  }
  share.addEventListener('click', async () => {
    if (!valid()) return;
    const recipient = new URL(page);
    recipient.searchParams.set('ref', 'result');
    recipient.hash = 'v=' + values().join(',');
    const result = document.getElementById('answer').textContent + ' ' + model.resultUnit;
    const notes = inputs.map((el, i) => model.labels[i] + ': ' + el.value + ' ' + model.units[i]);
    const text = title + '\n' + resultLabel + ': ' + result + '\n' + notes.join('\n');
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({title, text, url:recipient.href});
        feedback.textContent = 'Your share sheet closed.';
        return;
      } catch (error) {
        if (error.name === 'AbortError') return;
      }
    }
    await copy(text + '\n' + recipient.href, 'Result and link copied. Paste them into a message.');
  });
  imageButton.addEventListener('click', async () => {
    if (!valid()) return;
    const snapshot = {title, app, resultLabel, result:document.getElementById('answer').textContent,
      unit:model.resultUnit, labels:model.labels, units:model.units, values:values()};
    try {
      const qrImage = new Image();
      qrImage.src = 'handoff/qr/' + appId + '-image.svg';
      await qrImage.decode();
      const canvas = window.makeNumberCard({...snapshot, qrImage});
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
      if (!blob) throw Error('Image unavailable');
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = page.pathname.split('/').pop().replace(/\.html$/, '-result.png');
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(link.href), 60000);
      feedback.textContent = 'Result image ready. Your browser can save or open the PNG.';
    } catch {
      feedback.textContent = 'The image could not be created. Use Share result to send the numbers and link.';
    }
  });
  embedButton.addEventListener('click', () => copy(embedCode(), 'Embed code copied, including a link to the full calculator.'));
  inputs.forEach(el => el.addEventListener('input', updateControls));
  document.getElementById('reset').addEventListener('click', updateControls);
  document.getElementById('embed-values').addEventListener('change', updateControls);
  window.addEventListener('hashchange', () => { applySource(); updateControls(); });
  if (miniature) {
    const expand = document.getElementById('full-calc');
    expand.hidden = false;
    expand.href = page.href + location.hash;
  }
  applySource();
  updateControls();
})();
