/* SPDX-License-Identifier: GPL-2.0-or-later */
(() => {
  'use strict';

  const operations = {
    Add: (a, b) => a + b,
    Sub: (a, b) => a - b,
    Mult: (a, b) => a * b,
    Div: (a, b) => a / b,
    neg: a => -a,
    ABS: Math.abs,
    MIN: Math.min,
    MAX: Math.max,
    INT: Math.floor,
    MOD: (a, b) => a - b * Math.floor(a / b),
    ROUND: (x, n) => Math.sign(x) * Math.round((Math.abs(x) + Number.EPSILON) * 10 ** n) / 10 ** n
  };

  function evaluate(tree, inputs) {
    if (typeof tree === 'number') return tree;
    if (typeof tree === 'string') return inputs['ABC'.indexOf(tree)];
    const [name, ...children] = tree;
    return operations[name](...children.map(child => evaluate(child, inputs)));
  }

  function format(value, unit) {
    const locale = document.documentElement.lang || undefined;
    const money = unit === '$/hour';
    const digits = money ? {minimumFractionDigits: 2, maximumFractionDigits: 2} : {maximumFractionDigits: 3};
    const number = value.toLocaleString(locale, digits);
    if (money) return `$${number}/hour`;
    if (unit === '#') return `#${number}`;
    return unit === '%' ? `${number}%` : `${number} ${unit}`.trim();
  }

  for (const panel of document.querySelectorAll('.hla-fc-inputs[data-tree]')) {
    const tree = JSON.parse(panel.dataset.tree);
    const inputs = Array.from(panel.querySelectorAll('input[type=number]'));
    const result = panel.querySelector('output');
    panel.hidden = false;
    panel.addEventListener('input', () => {
      let error = '';
      for (const input of inputs) {
        const valid = input.validity.valid && Number.isInteger(input.valueAsNumber);
        input.setAttribute('aria-invalid', String(!valid));
        if (!valid && !error) error = `${input.labels[0].textContent.trim()} needs a whole number from ${input.min} to ${input.max}.`;
      }
      if (error) {
        result.textContent = error;
        return;
      }
      const value = evaluate(tree, inputs.map(input => input.valueAsNumber));
      const unit = Math.abs(value) === 1 ? panel.dataset.singularUnit || panel.dataset.unit : panel.dataset.unit;
      result.textContent = Number.isFinite(value) ? format(value, unit) : 'These values have no finite result.';
    });
  }
})();
