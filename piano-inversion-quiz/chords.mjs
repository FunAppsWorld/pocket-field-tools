const chords = [
  ['C major', 48, ['C','E','G'], 4], ['D minor', 50, ['D','F','A'], 3],
  ['E minor', 52, ['E','G','B'], 3], ['F major', 53, ['F','A','C'], 4],
  ['G major', 55, ['G','B','D'], 4], ['A minor', 57, ['A','C','E'], 3],
  ['D major', 50, ['D','F♯','A'], 4], ['A major', 57, ['A','C♯','E'], 4],
  ['B minor', 59, ['B','D','F♯'], 3], ['E major', 52, ['E','G♯','B'], 4],
  ['B♭ major', 58, ['B♭','D','F'], 4], ['G minor', 55, ['G','B♭','D'], 3],
  ['C minor', 48, ['C','E♭','G'], 3], ['F minor', 53, ['F','A♭','C'], 3],
  ['E♭ major', 51, ['E♭','G','B♭'], 4], ['F♯ minor', 54, ['F♯','A','C♯'], 3]
];

export const positions = ['Root position', 'First inversion', 'Second inversion'];
export const degrees = ['root', 'third', 'fifth'];
export function validDay(value) {
  if (!/^\d{4}-\d\d-\d\d$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00Z');
  return Number.isFinite(+date) && date.toISOString().slice(0,10) === value;
}
export function getVoicing(chord, inversion) {
  const [name, base, spellings, third] = chord;
  const pitches = [base, base + third, base + 7];
  const notes = [0,1,2].map(step => {
    const index = (inversion + step) % 3;
    const midi = pitches[index] + (inversion + step >= 3 ? 12 : 0);
    return {name: spellings[index], midi, octave: Math.floor(midi/12)-1};
  });
  return {name, notes, inversion, spellings};
}
export function makeSet(day) {
  let seed = 2166136261;
  for (const char of day) seed = Math.imul(seed ^ char.charCodeAt(0), 16777619);
  function shuffle(values) {
    const list = [...values];
    for (let i=list.length-1; i>0; i--) {
      seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
      const j = Math.floor((seed / 4294967296) * (i+1));
      [list[i],list[j]] = [list[j],list[i]];
    }
    return list;
  }
  const pool = shuffle(chords);
  return shuffle([0,0,1,1,2,2]).map((inversion, i) => ({chord: pool[i], inversion}));
}
export const exampleChord = chords[0];
