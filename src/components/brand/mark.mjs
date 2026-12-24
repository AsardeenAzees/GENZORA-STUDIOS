// Paths share a 100 unit cap height. Draw the iris with six negative-space cuts.
export const z = 'M303 2H390L385 21 329 78H376L371 98H285L290 79 346 22H298Z';
const gen =
  'M95 24 77 36A29 29 0 1 0 78 62H52V43H102V53A50 50 0 1 1 95 24ZM112 2H181V22H134V40H176V59H134V78H182V98H112ZM194 98V2H214L259 61V2H281V98H261L216 39V98Z';
const r =
  'M500 2H543C587 2 591 51 564 65L588 98H561L541 69H522V98H500ZM522 22V49H541C561 49 561 22 541 22Z';
const a = 'M587 98 628 2H651L692 98H668L661 80H618L611 98ZM626 61H653L639 27Z';
const studios = [
  'M16 1H6C-1 1-1 10 6 10H11C18 10 18 19 11 19H0',
  'M0 1H18M9 1V20',
  'M0 0V11A8 8 0 0 0 16 11V0',
  'M0 1H7A9 9 0 0 1 7 19H0Z',
  'M6 0V20',
  'M9 1A9 9 0 1 0 9.1 1Z',
  'M16 1H6C-1 1-1 10 6 10H11C18 10 18 19 11 19H0',
];
export function wordmark({ mono = '', base = '#F5F3EE', lockup = true, optical = false } = {}) {
  const iris = Array.from(
    { length: 6 },
    (_, i) =>
      '<path transform="rotate(' +
      i * 60 +
      ' 438 50)" d="M438 0A50 50 0 0 1 479.6 22.2L438 22.2 420 32.6Z"/>',
  ).join('');
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Genzora Studios" viewBox="0 0 692 ' +
    (lockup ? 155 : 100) +
    '">' +
    '<path class="gen" fill="' +
    (mono || base) +
    '" d="' +
    gen +
    '"/>' +
    '<path class="zeal" fill="' +
    (mono || '#D3FF42') +
    '" d="' +
    z +
    '"/>' +
    '<g class="iris" fill="' +
    (mono || '#8C79FF') +
    '">' +
    iris +
    '<circle cx="438" cy="50" r="21" fill="none" stroke="' +
    (mono || '#8C79FF') +
    '" stroke-width="4"/>' +
    (optical
      ? '<path class="glint" d="M404 19 A46 46 0 0 1 452 6.2" stroke="#fff" stroke-width="3" fill="none" opacity="0"/>'
      : '') +
    '</g>' +
    '<path class="rhythm" fill-rule="evenodd" fill="' +
    (mono || '#FF725E') +
    '" d="' +
    r +
    '"/>' +
    '<path class="art" fill-rule="evenodd" fill="' +
    (mono || '#66D9FF') +
    '" d="' +
    a +
    '"/>' +
    (lockup
      ? '<g class="studios" stroke="' +
        (mono || base) +
        '" stroke-width="3.8" fill="none" transform="translate(182 125) scale(1.35)">' +
        studios
          .map((p, i) => '<path transform="translate(' + i * 38 + ' 0)" d="' + p + '"/>')
          .join('') +
        '</g>'
      : '') +
    '</svg>'
  );
}
