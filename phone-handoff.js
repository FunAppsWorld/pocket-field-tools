(() => {
  const panel = document.querySelector('.phone-handoff');
  if (!panel) return;
  const details = panel.querySelector('.phone-route');
  const status = details.querySelector('.phone-status');
  const codes = details.querySelector('.phone-codes');
  const relay = details.querySelector('.phone-relay');
  const buttons = details.querySelector('.phone-route-buttons');
  const manual = details.querySelector('.phone-manual');
  const label = details.querySelector('.phone-app-name').textContent;
  const regions = [['us', 'U.S.'], ['ca', 'Canada']];

  async function scanCodes() {
    if (!details.open || codes.childElementCount || codes.dataset.loading) return;
    codes.dataset.loading = 'true';
    try {
      const response = await fetch(details.dataset.qrSource);
      if (!response.ok) throw Error('QR image file missing');
      const pair = (await response.json())[details.dataset.appleId];
      const cards = regions.map(([region, title]) => {
        const figure = document.createElement('figure');
        const image = new Image(124, 124);
        image.alt = 'Scan to open ' + label + ' in the ' + (region === 'ca' ? 'Canadian' : title) + ' App Store';
        image.src = 'data:image/png;base64,' + pair[region];
        const caption = document.createElement('figcaption');
        caption.textContent = title;
        figure.append(image, caption);
        return figure;
      });
      codes.replaceChildren(...cards);
      relay.hidden = true;
    } catch {
      relay.hidden = false;
    } finally {
      delete codes.dataset.loading;
    }
  }

  for (const [region, title] of regions) {
    const destination = new URL(panel.querySelector('[data-store][href*="/' + region + '/"]').href);
    destination.searchParams.set('ct', 'fw-handoff-share-' + region);
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = 'Copy ' + title + ' link';
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(destination.href);
        manual.hidden = true;
        status.textContent = title + ' link copied.';
      } catch {
        manual.value = destination.href;
        manual.hidden = false;
        manual.focus();
        manual.select();
        status.textContent = 'The ' + title + ' link is selected for copying.';
      }
    });
    buttons.append(button);
  }
  details.addEventListener('toggle', scanCodes);
  scanCodes();
})();
