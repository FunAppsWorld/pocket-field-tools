
(() => {
  const config = {"id":"6829816144","slug":"sumthread","short":"Sumthread","codes":{"techtools":"iVBORw0KGgoAAAANSUhEUgAAAR8AAAEfAQAAAABQLP/gAAACKklEQVR42u2aPZKcMBCFv4apYqs2kG+guQnjk6G5GdxEEzqDTFtmeBsIZjezU7tRIgo6anX3+xEm/rjU8BfrDDqDzqB/OQhJMwCdcp82CLlPtnbSCECUNgd5ipJWYEoNEO/a2gIMR3r+7xRcAJhu9rvWxPP9Yf2ohjCD0f1y1S1LL9mFkLk3bVmuXmbB5dvz4/ZTz/flys3hzOy1QcgM1i0x90kfYQak4gsR5jgOtn7bnCAC+loZaAtRSdIcX+83D1Xw1QhrbYtWkkTrJQXSiFSISqYSMoOpVIZE8FMFtnaStNHtxz9Hpa0tXlIQx3ruoBXiOByzYM+LC1C0p4X5oAeD8bSYp0S72NUHL3jcaFWIUkM3x7usK8Ddl1LcABg2II6YpMwgeZkFyrC1UgZVKPhOlJykoBcQNA5aCblXhYlkjqqgF7tDsO6gWIJGtrY4sUyW65R4vgE0bVmuk+njDcDWzoFlcswCUwkaq0YYoS0v/8xLIyQgSNo1glYOuuyFIINVkigVKlck7iPBC0FGazfDAITcCzplBk8pUDoE41qp0dpJ47CLJh9KMVWpULXh+LKS3FTBvmYYrNZE3eSDHTbAYmZmb8QRmcXpBk/7wZR0+YjZh1I8bpN622XS3hbA4kQsM1kDIU8ylSoYu/lhVlmzC7F8YEAdCYeH5Mo7fMHgF08+5KOTe4TdJpzpk3aCvF8gOOIFAJUd7vK4fvPhINv5u9UZdAadQcAn9JpAhppa9ykAAAAASUVORK5CYII="}};
  const query = new URL(location.href).searchParams.get('utm_source');
  const publishers = {
    'appside.build': 'appside', 'www.appside.build': 'appside', 'play.appside.build': 'appside',
    'techtools.cz': 'techtools', 'www.techtools.cz': 'techtools',
    'lorikroo.com': 'lorikroo', 'www.lorikroo.com': 'lorikroo'
  };
  let referringHost = '';
  try { if (document.referrer) referringHost = new URL(document.referrer).hostname; } catch {}
  const source = Object.hasOwn(config.codes, query) ? query : publishers[referringHost];
  if (!source || !Object.hasOwn(config.codes, source)) return;
  const campaign = source + '-' + config.slug;
  const qr = 'data:image/png;base64,' + config.codes[source];
  const selector = 'a[href*="apps.apple.com/"]';
  function tagLink(link) {
    const url = new URL(link.href, document.baseURI);
    if (url.hostname !== 'apps.apple.com' || !url.pathname.endsWith('/id' + config.id)) return false;
    if (url.searchParams.get('ct') !== campaign || url.searchParams.get('pt') !== '129123876') {
      url.searchParams.set('ct', campaign);
      url.searchParams.set('pt', '129123876');
      url.searchParams.set('mt', '8');
      link.href = url.href;
    }
    return true;
  }
  function updateImage(img) {
    const alt = (img.alt || '').toLowerCase();
    if (!alt.includes(config.short.toLowerCase()) || !alt.includes('app store') || !/\b(?:qr|scan)\b/.test(alt)) return;
    if (img.getAttribute('src') !== qr) img.src = qr;
  }
  function inspect(node) {
    if (!(node instanceof Element)) return;
    if (node.matches(selector)) tagLink(node);
    if (node.matches('img')) updateImage(node);
    node.querySelectorAll(selector).forEach(tagLink);
    node.querySelectorAll('img[alt]').forEach(updateImage);
  }
  inspect(document.body);
  const banner = document.querySelector('meta[name="apple-itunes-app"]');
  if (banner && banner.content.includes('app-id='+config.id)) {
    const parts = banner.content.split(',').map(x => x.trim()).filter(x => !x.startsWith('affiliate-data='));
    parts.push('affiliate-data=pt=129123876&ct='+campaign+'&mt=8');
    banner.content = parts.join(', ');
  }
  const addScan = !document.querySelector('script[src*="iphone-scan/handoff"],img.vf-phone-qr');
  const existingCode = Array.from(document.images).some(img => img.getAttribute('src') === qr);
  if (addScan && !existingCode && matchMedia('(min-width: 720px) and (hover: hover)').matches) {
    const links = Array.from(document.querySelectorAll('main '+selector+', article '+selector));
    const target = links.find(link => tagLink(link)) || Array.from(document.querySelectorAll(selector)).find(tagLink);
    if (target) {
      const details = document.createElement('details');
      details.className = 'directory-phone-transfer';
      details.style.cssText = 'display:table;margin:.75rem 0;max-width:100%;text-align:left;';
      const summary = document.createElement('summary');
      summary.textContent = 'Scan to open '+config.short+' on iPhone';
      summary.style.cssText = 'cursor:pointer;font:inherit;text-decoration:underline;text-underline-offset:.2em';
      const code = document.createElement('img');
      code.src = qr;
      code.alt = 'QR code for '+config.short+' on the App Store';
      code.width = 180; code.height = 180;
      code.style.cssText = 'display:block;max-width:100%;height:auto;margin:.5rem 0;image-rendering:pixelated;';
      details.append(summary,code);target.after(details);
    }
  }
  new MutationObserver(records => {
    for (const record of records) {
      if (record.type === 'attributes') {
        if (record.target.matches(selector)) tagLink(record.target);
        else if (record.target.matches('img')) updateImage(record.target);
      } else record.addedNodes.forEach(inspect);
    }
  }).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['href','src','alt']});
})();

