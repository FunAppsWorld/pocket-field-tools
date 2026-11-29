(function () {
  'use strict';
  function gcd(a, b) {
    while (b) [a, b] = [b, a % b];
    return a;
  }
  function compare(a, b, priority) {
    if (b === null) return -1;
    const primary = priority === 'cost' ? a.cents - b.cents : a.quantity - b.quantity;
    const secondary = priority === 'cost' ? a.quantity - b.quantity : a.cents - b.cents;
    return primary || secondary || (a.a + a.b - b.a - b.b) || (b.a - a.a);
  }

  // Quantities are hundredths of a label unit. Prices are integer cents.
  function baskets(need, home, packs) {
    const required = Math.max(0, need - home);
    if (!required) {
      const empty = { a: 0, b: 0, quantity: 0, cents: 0 };
      return { cheap: empty, fit: empty };
    }
    const [a, b] = packs;
    const unitPriceOrder = a.price * b.size - b.price * a.size;
    const bestUnit = unitPriceOrder < 0 || (unitPriceOrder === 0 && a.size >= b.size) ? 0 : 1;
    const other = 1 - bestUnit;
    // A full common multiple of the other pack can always be exchanged for
    // the better unit-price pack without worsening either result.
    const maxOther = Math.min(Math.ceil(required / packs[other].size),
      packs[bestUnit].size / gcd(a.size, b.size) - 1);
    const maxBest = Math.ceil(required / packs[bestUnit].size);
    const enumerate = maxBest < maxOther ? bestUnit : other;
    const limit = enumerate === bestUnit ? maxBest : maxOther;
    const enumerated = packs[enumerate], fill = packs[1 - enumerate];
    let cheap = null, fit = null;
    for (let i = 0; i <= limit; i++) {
      const j = Math.max(0, Math.ceil((required - i * enumerated.size) / fill.size));
      const result = {
        a: enumerate === 0 ? i : j, b: enumerate === 0 ? j : i,
        quantity: i * enumerated.size + j * fill.size,
        cents: i * enumerated.price + j * fill.price
      };
      if (compare(result, cheap, 'cost') < 0) cheap = result;
      if (compare(result, fit, 'quantity') < 0) fit = result;
    }
    return { cheap, fit };
  }
  function makeFragment(plan, priority) {
    const parts = [plan.unit, plan.currency, priority, plan.need, plan.home,
      plan.packs[0].size, plan.packs[0].price, plan.packs[1].size, plan.packs[1].price];
    return '#basket-v1=' + parts.join('.');
  }
  function readFragment(hash) {
    if (hash.length > 110 || !hash.startsWith('#basket-v1=')) return null;
    const parts = hash.slice('#basket-v1='.length).split('.');
    const [unit, currency, priority] = parts;
    if (parts.length !== 9 || !['g','mL','oz','pieces'].includes(unit) ||
        !['CAD','USD','GBP','EUR'].includes(currency) || !['cheap','fit'].includes(priority)) return null;
    const digits = parts.slice(3);
    if (digits.some(n => !/^(0|[1-9][0-9]{0,8})$/.test(n))) return null;
    const [need, home, asize, acost, bsize, bcost] = digits.map(Number);
    const amounts = [need, home, asize, bsize];
    if (!need || !asize || !bsize || amounts.some(n => n > 100000000) ||
        acost > 10000000 || bcost > 10000000 ||
        (unit === 'pieces' && amounts.some(n => n % 100 !== 0))) return null;
    return {unit, currency, priority, need, home, asize, acost, bsize, bcost};
  }
  const api = {baskets, makeFragment, readFragment};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else window.groceryPacks = api;
})();
