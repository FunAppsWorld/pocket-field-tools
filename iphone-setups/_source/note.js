const note = document.querySelector('.recipe-note');

if (note) {
  const copy = note.querySelector('[data-copy]');
  const inputs = [...note.querySelectorAll('input')];
  const editor = note.querySelector('textarea');
  const status = note.querySelector('.status');

  function formattedNote() {
    return [note.dataset.title, '', ...inputs.map(input => {
      const label = input.labels[0].textContent;
      return `${label}: ${input.value.trim() || input.placeholder}`;
    })].join('\n');
  }

  copy.addEventListener('click', async () => {
    const value = formattedNote();
    try {
      await navigator.clipboard.writeText(value);
      editor.hidden = true;
      status.textContent = 'Copied. Paste into Notes or Messages.';
    } catch {
      editor.value = value;
      editor.hidden = false;
      editor.focus();
      editor.select();
      status.textContent = 'The note is selected for copying.';
    }
  });
}

const visit = new URLSearchParams(location.search).get('via');
if (['pin', 'blog', 'social', 'directory'].includes(visit)) {
  document.querySelectorAll('a[data-campaign]').forEach(link => {
    const url = new URL(link.href);
    url.searchParams.set('ct', `${link.dataset.campaign}-${visit}`);
    link.href = url.href;
  });
}
