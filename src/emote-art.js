// The characters behind the emotes: our own drawing of a film fan with a red headband and floating hands.
// Each is an SVG whose parts are moved by the keyframes in emotes.css. Without them it is a finished still.
const INK = '#33040f';
const RED = '#a3122f';
const line = `stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"`;
const path = (d, fill = 'none', extra = '') => `<path d="${d}" fill="${fill}" ${line} ${extra}/>`;
const group = (name, ...parts) => `<g class="${name}">${parts.join('')}</g>`;

const face = `<circle cx="60" cy="62" r="35" fill="#ffc226" ${line}/><path d="M30 76a35 35 0 0 0 60 0a38 38 0 0 1-60 0Z" fill="#f29d1f"/>`;
const band = path('M92 40l15-7-3 11 9 6-16 0Z', RED) + path('M27 49Q60 34 93 49L89 38Q60 12 31 38Z', RED);
const cheeks = '<g fill="#f2703d" opacity=".55"><circle cx="37" cy="74" r="6"/><circle cx="83" cy="74" r="6"/></g>';
const dots = `<g fill="${INK}"><ellipse cx="47" cy="61" rx="4.5" ry="6"/><ellipse cx="73" cy="61" rx="4.5" ry="6"/></g>`;
const shut = path('M39 63q8-9 16 0M65 63q8-9 16 0'); // laughing or content
const tight = path('M40 57l13 6-13 5M80 57l-13 6 13 5');
const wide = `<g fill="#fff" ${line}><circle cx="46" cy="60" r="9"/><circle cx="74" cy="60" r="9"/></g>`;
const smile = path('M46 78q14 12 28 0');
const grin = path('M43 73h34q-3 19-17 19t-17-19Z', '#7a0b23') + '<path d="M50 88q10-7 20 0-10 7-20 0Z" fill="#ff7f7f"/>';
const wail = path('M44 90q16-22 32 0Z', '#7a0b23');
const head = (...parts) => group('head', face, ...parts, band);
const at = (x, y, inner, turn = 0) => `<g transform="translate(${x} ${y}) rotate(${turn})">${inner}</g>`;
const fist = path('M-10-5q0-7 7-7h7q8 0 8 8v5q0 9-10 9h-3q-9 0-9-9Z', '#ffc226') + path('M-3-11v7M4-11v7');
const palm = path('M-9 10q-5-8-3-20 1-5 5-2 1-8 6-5 5-4 7 2 5-1 5 5v10q0 10-10 12-6 1-10-2Z', '#ffc226');
const drop = '<path d="M0-8q8 10 0 15q-8-5 0-15Z" fill="#48b7e8"/>';
const star = '<path d="M0-9l2.6 6.4L9 0 2.6 2.6 0 9-2.6 2.6-9 0-2.6-2.6Z" fill="#ffc226" stroke="#33040f" stroke-width="2"/>';

const ART = {
  // A flat hand drawn slowly under the chin, chin up, flames behind.
  mass: [group('flames', path('M22 92Q2 62 20 34q3 13 10 15 1-26 30-40-2 14 10 22 8-6 8-14 28 26 24 52 8-2 8-8 8 22-12 34Z', '#ff7a1f')),
    head(path('M37 52l17 5M83 52l-17 5'), `<g fill="${INK}"><path d="M41 60h12q-1 8-6 8t-6-8ZM67 60h12q-1 8-6 8t-6-8Z"/></g>`, path('M48 80q14 5 24-5')),
    group('sweep', path('M34 97q2-7 10-7h25q18 0 18 6t-18 6l-20 4q-14 1-15-9Z', '#ffc226') + path('M58 97h16'))],
  // Kicking in step with thumbs in the braces.
  naatu: [group('dance',
    group('leg-a', path('M51 88L36 104') + path('M38 99l-13 6 4 7 15-6Z', INK)),
    group('leg-b', path('M69 88L84 104') + path('M82 99l13 6-4 7-15-6Z', INK)),
    path('M44 62h32l3 27H41Z', '#fff6e0') + path('M52 62v27M68 62v27', 'none', 'style="stroke:#a3122f"'),
    path('M45 66L30 77l20 1M75 66l15 11-20 1'),
    `<g transform="translate(19.5 -8) scale(.675)">${face}${shut}${grin}${band}</g>`)],
  // Both fists pumping, confetti everywhere.
  balayya: [group('confetti', '<g stroke-width="5" stroke-linecap="round"><path d="M20 14l4 6M50 6l-2 7" stroke="#0d6f73"/><path d="M98 12l-5 6M74 8l3 6" stroke="#a3122f"/><path d="M8 38l6 3M112 34l-6 4" stroke="#f29d1f"/></g>'),
    head(shut, grin, cheeks), group('fist-a', at(17, 58, fist, -12)), group('fist-b', at(103, 58, fist, 12))],
  // Hit so hard that the world spins.
  mindblock: [group('head', face,
    ...[46, 74].map((x) => `<g transform="translate(${x} 61)"><circle r="10" fill="#fff" ${line}/><path class="spiral" d="M0 0q3-3 4 1t-5 4-5-7 8-4" fill="none" stroke="${INK}" stroke-width="2.5"/></g>`),
    path('M44 84q5-7 10 0t10 0 11-1'), band),
    group('orbit', at(60, 10, star), at(21, 30, star), at(99, 30, star))],
  // Starry eyes and slow, amazed applause.
  kiraak: [group('twinkle', at(14, 26, star), at(106, 24, star), at(60, 8, star)),
    head(...[46, 74].map((x) => at(x, 60, `<g transform="scale(1.35)">${star.replace('#ffc226', '#fff')}</g>`)), path('M52 78q8-5 16 0 0 12-8 12t-8-12Z', '#7a0b23'), cheeks),
    group('clap-a', at(38, 100, palm, 22)), group('clap-b', at(82, 100, `<g transform="scale(-1 1)">${palm}</g>`, -22))],
  // A palm lands on the face and stays there.
  flop: [head(path('M38 51l15 4M82 51l-15 4'), tight, path('M48 88q12-10 24 0')), group('sweat', at(99, 34, drop)),
    group('palm', at(56, 58, `<g transform="scale(1.4)">${palm}</g>`, -14))],
  // Moved to tears by someone just like you.
  hint: [group('heart', path('M97 32q-14-10-10-18 5-7 10 1 5-8 10-1 4 8-10 18Z', '#d81e5b')),
    head(path('M38 50q7-6 14-2M82 50q-7-6-14-2'), dots, '<g fill="#fff"><circle cx="49" cy="58" r="2"/><circle cx="75" cy="58" r="2"/></g>', path('M49 80q11 9 22 0')),
    group('tear', at(39, 78, drop)), group('point', at(24, 98, fist, -25), path('M22 87q-3-13 3-13t4 13', '#ffc226')), group('chest', at(74, 101, palm, -70))],
  // Decided. The glasses come down and that is that.
  commit: [head(path('M40 60h12M68 60h12'), path('M48 80q13 7 24-3')),
    group('shades', path('M31 53h58l-3 11q-2 8-12 8-9 0-12-13h-4q-3 13-12 13-10 0-12-8Z', INK), '<path d="M40 58l5 8M70 58l5 8" stroke="#fff" stroke-width="3" stroke-linecap="round"/>'),
    group('thump', at(92, 99, fist, -8))],
  // Laughing until it hurts.
  comedy: [head(shut, path('M40 71h40q-3 22-20 22T40 71Z', '#7a0b23'), '<path d="M43 73h34l-2 5H45Z" fill="#fff"/><path d="M49 88q11-8 22 0-11 8-22 0Z" fill="#ff7f7f"/>'),
    group('fly-a', at(20, 62, drop, 40)), group('fly-b', at(100, 62, drop, -40)), group('slap', at(98, 100, palm, 60))],
  // Full waterworks.
  ayyo: [head(path('M36 54l15-5M84 54l-15-5'), path('M39 62h15M66 62h15'), wail),
    group('stream', '<path d="M42 65h10v37q-5 6-10 0ZM68 65h10v37q-5 6-10 0Z" fill="#48b7e8"/><path class="flow" d="M47 66v36M73 66v36" stroke="#d3f1ff" stroke-width="4" stroke-linecap="round" stroke-dasharray="7 11"/>'),
    group('hand-a', at(17, 76, palm, -15)), group('hand-b', at(103, 76, `<g transform="scale(-1 1)">${palm}</g>`, 15))],
  // Palms together and a deep bow.
  dandam: [group('rays', '<g stroke="#f29d1f" stroke-width="5" stroke-linecap="round"><path d="M60 4v9M29 12l5 8M91 12l-5 8M9 36l9 4M111 36l-9 4"/></g>'),
    group('bow', head(shut, smile, cheeks), path('M60 73q-9 9-10 25l-2 9h24l-2-9q-1-16-10-25Z', '#ffc226') + path('M60 76v26') + path('M47 104h26v8H47Z', RED))],
  // Popcorn, while the others sort it out.
  interval: [head(dots, group('chew', path('M52 80q8 7 16 0'))), group('tub', path('M66 84h40l-6 32H72Z', '#fff6e0') + path('M79 85l2 30M93 85l-2 30', 'none', `style="stroke:${RED};stroke-width:6"`),
    ...[[70, 82], [80, 77], [91, 77], [101, 82]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#fff" stroke="${INK}" stroke-width="3"/>`)),
    group('feed', at(40, 100, fist, -10), `<circle cx="46" cy="85" r="6" fill="#fff" stroke="${INK}" stroke-width="3"/>`)],
};

export function drawEmote(id) {
  const box = document.createElement('i');
  box.className = `emote-art art-${id}`;
  box.setAttribute('aria-hidden', 'true');
  box.innerHTML = `<svg viewBox="0 0 120 120">${ART[id].join('')}</svg>`; // our own drawing, no outside text
  return box;
}
