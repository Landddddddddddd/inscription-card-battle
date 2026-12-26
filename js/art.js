// Procedural SVG card art v3 — 每张卡都有独一无二的卡面。
// 设计目标：① 六个阵营各有专属场景/角饰/卡框色，卡组一眼可辨；② 每张卡由 cardId 哈希
// 生成专属色相、纹章、体征（角/纹路/姿态/光环），同原型也不再雷同；③ 原型按卡名与阵营语义推断，
// 不再让四百多张卡塌缩成 4 个默认生物。
//
// cardArt(card) -> an <svg> string that fills the .portrait box (viewBox 0 0 100 100).

/* =============================== color helpers =============================== */
function parse(h) { h = (h || '#888888').replace('#', ''); if (h.length === 3) h = h.split('').map((c) => c + c).join(''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
function clamp(x) { return Math.max(0, Math.min(255, Math.round(x))); }
function hx(n) { return clamp(n).toString(16).padStart(2, '0'); }
export function shade(hexc, f) {
  const [r, g, b] = parse(hexc);
  if (f >= 0) return '#' + hx(r + (255 - r) * f) + hx(g + (255 - g) * f) + hx(b + (255 - b) * f);
  const k = 1 + f; return '#' + hx(r * k) + hx(g * k) + hx(b * k);
}
function mix(a, b, t) { const A = parse(a), B = parse(b); return '#' + hx(A[0] + (B[0] - A[0]) * t) + hx(A[1] + (B[1] - A[1]) * t) + hx(A[2] + (B[2] - A[2]) * t); }
function seed(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0); }
function rng(s) { let x = s || 1; return () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return ((x >>> 0) % 1000) / 1000; }; }

function rgb2hsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  let h = 0, s = 0; const l = (mx + mn) / 2;
  if (mx !== mn) {
    const d = mx - mn;
    s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn);
    if (mx === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
    else if (mx === g) h = (b - r) / d / 6 + 1 / 3;
    else h = (r - g) / d / 6 + 2 / 3;
  }
  return [h, s, l];
}
function hsl2rgb(h, s, l) {
  const f = (p, q, t) => { t = (t + 1) % 1; if (t < 1 / 6) return p + (q - p) * 6 * t; if (t < 1 / 2) return q; if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6; return p; };
  if (s === 0) { const v = Math.round(l * 255); return [v, v, v]; }
  const q = l < .5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return [f(p, q, h + 1 / 3), f(p, q, h), f(p, q, h - 1 / 3)].map((v) => Math.round(v * 255));
}
/** Shift a hex colour's hue/sat/light — used to give each card its own tint. */
function hueShift(hexc, dh, ds, dl) {
  const [r, g, b] = parse(hexc);
  const [h, s, l] = rgb2hsl(r, g, b);
  const nh = (((h + dh / 360) % 1) + 1) % 1;
  const ns = Math.max(0, Math.min(1, s + (ds || 0)));
  const nl = Math.max(.07, Math.min(.9, l + (dl || 0)));
  const [R, G, B] = hsl2rgb(nh, ns, nl);
  return '#' + hx(R) + hx(G) + hx(B);
}

/* =============================== faction config =============================== */
const FAC = {
  blood:  { base: '#b5341f', eye: '#ff6a4a' },
  bone:   { base: '#9aa0a8', eye: '#9fe8ff' },
  energy: { base: '#3a8ad0', eye: '#7fe3ff' },
  gem:    { base: '#9a4ad0', eye: '#ffd07a' },
  sand:   { base: '#e0b03a', eye: '#ffe9a8' },
  morale: { base: '#b5651d', eye: '#ffb45a' },
};
function facOf(card) {
  const t = card.costType;
  if (t === 'gem' || t === 'mox') return 'gem';
  return FAC[t] ? t : 'blood';
}

/* =============================== archetype map =============================== */
// 手工覆盖（优先于关键词推断）：保留早期已调好的映射，并补上时砂 / 军威 / 神话卡的专属原型。
const MAP = {
  // BLOOD (beasts of the crimson woods)
  squirrel: { s: 'critter' }, stoat: { s: 'critter' }, raven: { s: 'bird' }, mole: { s: 'critter' },
  beaver: { s: 'critter' }, adder: { s: 'serpent' }, raccoon: { s: 'critter' }, opossum: { s: 'critter' },
  wolf: { s: 'beast' }, bullfrog: { s: 'frog' }, vulture: { s: 'bird' }, cougar: { s: 'beast' },
  dire_wolf: { s: 'beast' }, hound: { s: 'beast' }, skunk: { s: 'critter' }, great_white: { s: 'shark' },
  warthog: { s: 'beast' }, bear: { s: 'beast' }, wolf_cub: { s: 'critter' },
  // BONE (undead of the crypt)
  bone_pup: { s: 'skull' }, rat: { s: 'critter' }, cat: { s: 'critter' }, spider: { s: 'bug' },
  bat: { s: 'bird' }, skeleton: { s: 'skull' }, corpse: { s: 'skull' }, crab: { s: 'shell' },
  scorpion: { s: 'bug' }, zombie: { s: 'skull' }, black_widow: { s: 'bug' }, turtle: { s: 'shell' },
  bone_hound: { s: 'skull' }, geck: { s: 'serpent' },
  // ENERGY (machines of the lab)
  black_cat: { s: 'critter' }, magpie: { s: 'bird' }, fennec: { s: 'critter' },
  peacock: { s: 'bird' }, lynx: { s: 'beast' }, mantis: { s: 'bug' },
  falcon: { s: 'bird' }, ram: { s: 'beast' }, grey_jaguar: { s: 'beast' },
  eagle: { s: 'bird' }, bison: { s: 'beast' }, bull: { s: 'beast' },
  // MOX (crystal cavern dwellers)
  ruby_mox: { s: 'gem' }, emerald_mox: { s: 'gem' }, sapphire_mox: { s: 'gem' },
  imp: { s: 'demon' }, panther: { s: 'beast' }, python: { s: 'serpent' },
  demon: { s: 'demon' }, basilisk: { s: 'serpent' }, chimera: { s: 'demon' },
  golem: { s: 'golem' }, manticore: { s: 'beast' }, griffin: { s: 'bird' },
  phoenix: { s: 'bird', fire: 1 },
  // MYTHIC (premium) cards — use existing archetypes with premium visual treatment
  blood_titan:   { s: 'beast',   premium: 1 },
  vampire_queen: { s: 'demon',   premium: 1 },
  lich_king:     { s: 'skull',   premium: 1 },
  bone_dragon:   { s: 'skull',   premium: 1 },
  omega_core:    { s: 'golem',   premium: 1 },
  storm_harrier: { s: 'bird',    premium: 1 },
  archmage:      { s: 'demon',   premium: 1 },
  void_phantom:  { s: 'wisp',    premium: 1 },
  // SAND / MORALE standouts
  eternal_sand:       { s: 'gem',   premium: 1 },
  eternal_sandwraith: { s: 'wisp' },
  hourglass_titan:    { s: 'clock' },
  sundial_colossus:   { s: 'clock' },
  chronolord:         { s: 'clock' },
  sand_golem:         { s: 'golem' },
  war_elephant:       { s: 'beast' },
  avatar_of_war:      { s: 'soldier' },
};

// 关键词推断（顺序即优先级）：让全部卡牌都落到合适的原型，而不是一律退回默认生物。
// 规则顺序：专属物件/时间机械 → 动物形态 → 恶魔/傀儡 → 军职 → 泛亡灵 → 兽类。
// （动物在军职之前判定，避免 shield_antelope 这类「盾+羚羊」被误判成士兵；
//  亡灵在动物之后判定，避免 bone_snake 这类「骨+蛇」被抢成骷髅；兽类兜底。）
const SOLDIER_RE = /soldier|knight|guard|spear|pike|archer|bowman|warrior|berserker|champion|general|lancer|trooper|sergeant|vanguard|halberd|marshal|captain|shield|banner|drummer|piper|outrider|scout|medic|warden|sentry|legion|phalanx|gladiator|duelist|reaver|raider|marauder|pikeman|swordsman|axeman|footman|standard|flag|cleaver|ladderman|caltrop|chariot|drum|fife|herald/;
const ARCH_RULES = [
  [/mox|ruby|emerald|sapphire/, 'gem'],
  [/clock|gear|pendulum|spring|sundial|dial|escapement|hourglass|mainspring|wheel|chrono|second_hand|minute_hand|hour_hand|brass_automaton|brass_/, 'clock'],
  [/wisp|spirit|ghost|phantom|soul|shade|wraith|mote|mirage|sand_wisp|sand_mote/, 'wisp'],
  [/spider|beetle|mantis|bug|scorpion|bee|wasp|insect|widow|mite|_fly|larva|worm|centipede|locust|tick|crawler|grub|weevil|flea|aphid|(^|_)ant($|_)|(^|_)moth($|_)/, 'bug'],
  [/turtle|tortoise|crab|snail|shell|clam|slug/, 'shell'],
  [/shark|fish|whale|leviathan|kraken/, 'shark'],
  [/frog|toad/, 'frog'],
  [/snake|viper|adder|python|serpent|basilisk|geck|lizard|croc|salamander|newt|wyrm|drake|hydra|(^|_)eel($|_)/, 'serpent'],
  [/bird|raven|vulture|hawk|owl|falcon|eagle|kite|swallow|crow|roc|thrush|magpie|peacock|pigeon|seraph|harpy|gull|finch|skylark|wren|sparrow|heron|crane|stork|(^|_)bat($|_)|wing/, 'bird'],
  [/imp$|_imp|demon|fiend|devil|chimera|archmage|vampire|warlock|witch|succubus|incubus/, 'demon'],
  [/golem|titan|colossus|automaton|machine|_core|robot|construct|juggernaut/, 'golem'],
  // 能量阵营的「机械造物」：机偶 / 机甲 / 机兵 / 无人机 / 战车 / 炮械 → 机甲傀儡体
  [/_mech|_bot\b|_bot_|bot$|droid|drone|tank|core|battleship|cannon|gun$|_gun|crossbow|sentry|beacon|battery|cell$|_cell|grid|arc_|coil|tesla|volt|pulse|reactor|plasma|fusion|solar|magnet|flux|spiral|ratchet|pivot|anvil|turbo|capacitor|charge_|recharge|quench|glide|skimmer|armor_|bolt_|weaver|fin$|_fin|slug|jar|needle|glaive|blade_mech/, 'golem'],
  // 军威阵营的旗手与鼓乐手：独立原型，避免整阵营清一色持枪士兵
  [/banner|flag|standard/, 'banner'],
  [/drum|piper|fife|herald|horn_blower/, 'drummer'],
  [/wolf|hound|dog|bear|boar|lion|tiger|panther|cougar|lynx|jaguar|leopard|fox|jackal|hyena|deer|elk|stag|antelope|gazelle|(^|_)ram($|_)|goat|(^|_)ox($|_)|bull|bison|elephant|rhino|hippo|mammoth|beast|(^|_)cat($|_)|ferret|otter|badger|hedgehog|porcupine|skunk|warthog|mongoose|weasel|marten|mink|shrew|mole|beaver|rabbit|hare|mouse|(^|_)rat($|_)|squirrel|chipmunk|ape|monkey|gorilla|troll|ogre|yeti|minotaur|fawn|hog|doe|mule|donkey|horse|steed|mare|colt|pony/, 'beast'],
  [SOLDIER_RE, 'soldier'],
  [/skull|skeleton|zombie|corpse|lich|ghoul|necro|grave|tomb|bone_|death|dirge|mummy|gargoyle|curse/, 'skull'],
];
const FALLBACK = { blood: 'beast', bone: 'skull', energy: 'critter', gem: 'demon', sand: 'clock', morale: 'soldier' };

export function archetypeOf(card) {
  const conf = MAP[card.cardId];
  if (conf) return conf;
  const id = (card.cardId || '').toLowerCase();
  for (let i = 0; i < ARCH_RULES.length; i++) {
    if (ARCH_RULES[i][0].test(id)) return { s: ARCH_RULES[i][1] };
  }
  return { s: FALLBACK[facOf(card)] || 'critter' };
}

/* =============================== block geometry (for trait overlays) =============================== */
// top = 头顶锚点（放角/冠），body/br = 躯干中心与半径（放纹路），crest = 该原型是否适合长角。
const GEO = {
  beast:   { top: [82, 27], body: [47, 57], br: [24, 14], crest: 1 },
  critter: { top: [50, 24], body: [50, 62], br: [20, 17], crest: 1 },
  bird:    { top: [50, 25], body: [50, 56], br: [10, 16], crest: 1 },
  serpent: { top: [60, 15], body: [50, 66], br: [16, 8],  crest: 1 },
  bug:     { top: [50, 24], body: [50, 60], br: [16, 18], crest: 1 },
  skull:   { top: [50, 18], body: [50, 64], br: [19, 14], crest: 0 },
  shell:   { top: [72, 38], body: [50, 56], br: [26, 14], crest: 0 },
  frog:    { top: [50, 34], body: [50, 64], br: [24, 14], crest: 0 },
  shark:   { top: [50, 32], body: [48, 56], br: [28, 12], crest: 0 },
  demon:   { top: [50, 30], body: [50, 60], br: [20, 18], crest: 0 },
  golem:   { top: [50, 34], body: [50, 54], br: [18, 16], crest: 1 },
  gem:     { top: [50, 14], body: [50, 52], br: [16, 24], crest: 0 },
  soldier: { top: [50, 24], body: [50, 64], br: [17, 16], crest: 1 },
  banner:  { top: [50, 28], body: [46, 64], br: [15, 15], crest: 1 },
  drummer: { top: [50, 30], body: [45, 58], br: [14, 14], crest: 1 },
  clock:   { top: [50, 20], body: [50, 52], br: [20, 20], crest: 0 },
  wisp:    { top: [50, 30], body: [50, 56], br: [14, 22], crest: 0 },
};

/* =============================== faction scenes =============================== */
// Each returns a full-frame background <group> that establishes mood + place, seeded per card.
function sceneBlood(id, r) {
  const trees = [];
  for (let i = 0; i < 5; i++) { const x = 8 + i * 21 + r() * 6; const h = 30 + r() * 26; trees.push(`<path d="M${x.toFixed(1)},100 L${(x - 6).toFixed(1)},${(100 - h).toFixed(1)} L${x.toFixed(1)},${(100 - h - 8).toFixed(1)} L${(x + 6).toFixed(1)},${(100 - h).toFixed(1)} Z" fill="#1c0708" opacity=".85"/>`); }
  const mx = 34 + r() * 32, my = 22 + r() * 14;
  const embers = Array.from({ length: 5 }, () => `<circle cx="${(r() * 100).toFixed(1)}" cy="${(r() * 80).toFixed(1)}" r="${(0.5 + r() * 0.8).toFixed(1)}" fill="#ff8a5a" opacity="${(0.25 + r() * 0.4).toFixed(2)}"/>`).join('');
  return `
    <defs>
      <radialGradient id="sky${id}" cx="50%" cy="30%" r="80%">
        <stop offset="0%" stop-color="#7a1f22"/><stop offset="45%" stop-color="#4a1114"/><stop offset="100%" stop-color="#180405"/>
      </radialGradient>
    </defs>
    <rect width="100" height="100" fill="url(#sky${id})"/>
    <circle cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="17" fill="#c0392b" opacity=".35"/><circle cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="11" fill="#e05a3a" opacity=".4"/>
    ${trees.join('')}
    <ellipse cx="50" cy="97" rx="46" ry="9" fill="#2a0a0b"/>
    ${embers}`;
}
function sceneBone(id, r) {
  const stones = [];
  for (let i = 0; i < 4; i++) { const x = 14 + i * 24 + r() * 4; const h = 16 + r() * 12; stones.push(`<rect x="${(x - 5).toFixed(1)}" y="${(92 - h).toFixed(1)}" width="10" height="${h.toFixed(1)}" rx="4" fill="#20262b"/><rect x="${(x - 6).toFixed(1)}" y="${(92 - h - 4).toFixed(1)}" width="12" height="6" rx="3" fill="#20262b"/>`); }
  const mx = 36 + r() * 28, my = 26 + r() * 12;
  return `
    <defs>
      <radialGradient id="sky${id}" cx="50%" cy="34%" r="80%">
        <stop offset="0%" stop-color="#3c4a4a"/><stop offset="45%" stop-color="#232d30"/><stop offset="100%" stop-color="#0c1214"/>
      </radialGradient>
    </defs>
    <rect width="100" height="100" fill="url(#sky${id})"/>
    <path d="M18,60 Q50,10 82,60" fill="none" stroke="#0c1214" stroke-width="10" opacity=".6"/>
    <path d="M26,62 Q50,24 74,62" fill="none" stroke="#3a4a4a" stroke-width="2" opacity=".5"/>
    <circle cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="13" fill="#9fd7ff" opacity=".16"/>
    ${stones.join('')}
    <ellipse cx="50" cy="96" rx="46" ry="9" fill="#161d20"/>`;
}
function sceneEnergy(id, r) {
  const traces = [];
  for (let i = 0; i < 6; i++) { const y = 12 + i * 15; traces.push(`<path d="M0,${y} h${(20 + r() * 30).toFixed(1)} v${8} h${(20 + r() * 20).toFixed(1)}" fill="none" stroke="#0e3a44" stroke-width="1.4"/>`); }
  const nodes = [];
  for (let i = 0; i < 7; i++) nodes.push(`<circle cx="${(10 + r() * 80).toFixed(1)}" cy="${(10 + r() * 80).toFixed(1)}" r="1.5" fill="#39d6ff" opacity=".7"/>`);
  return `
    <defs>
      <linearGradient id="sky${id}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#0d2b33"/><stop offset="100%" stop-color="#04141a"/>
      </linearGradient>
    </defs>
    <rect width="100" height="100" fill="url(#sky${id})"/>
    <g opacity=".55">${traces.join('')}</g>
    ${nodes.join('')}
    <rect width="100" height="100" fill="none" stroke="#0a2027" stroke-width="2"/>`;
}
function sceneGem(id, r) {
  const shards = [];
  for (let i = 0; i < 5; i++) { const x = 6 + i * 22 + r() * 6; const h = 20 + r() * 30; const c = ['#e67e22', '#27ae60', '#2980b9', '#8e44ad'][Math.floor(r() * 4)]; shards.push(`<path d="M${x.toFixed(1)},100 L${(x - 5).toFixed(1)},${(100 - h * .6).toFixed(1)} L${x.toFixed(1)},${(100 - h).toFixed(1)} L${(x + 5).toFixed(1)},${(100 - h * .6).toFixed(1)} Z" fill="${c}" opacity=".5"/>`); }
  return `
    <defs>
      <radialGradient id="sky${id}" cx="50%" cy="36%" r="82%">
        <stop offset="0%" stop-color="#3a2255"/><stop offset="50%" stop-color="#241338"/><stop offset="100%" stop-color="#0e0819"/>
      </radialGradient>
    </defs>
    <rect width="100" height="100" fill="url(#sky${id})"/>
    ${shards.join('')}
    <g fill="#fff" opacity=".8"><circle cx="${(20 + r() * 10).toFixed(1)}" cy="22" r="1"/><circle cx="70" cy="18" r="1.3"/><circle cx="84" cy="${(40 + r() * 12).toFixed(1)}" r=".9"/><circle cx="16" cy="52" r=".9"/></g>
    <ellipse cx="50" cy="97" rx="46" ry="8" fill="#1a1030"/>`;
}
function sceneSand(id, r) {
  const dunes = [];
  const cols = ['#6b4a1e', '#7d5a25', '#9a7431'];
  for (let i = 0; i < 3; i++) {
    const y = 60 + i * 11;
    dunes.push(`<path d="M0,${y} q${(20 + r() * 10).toFixed(1)},-11 50,0 t50,0 V100 H0 Z" fill="${cols[i]}" opacity=".92"/>`);
  }
  const pillars = [];
  for (let i = 0; i < 3; i++) { const x = 10 + r() * 76; const h = 14 + r() * 16; pillars.push(`<rect x="${x.toFixed(1)}" y="${(88 - h).toFixed(1)}" width="6" height="${h.toFixed(1)}" fill="#3a2a12" opacity=".7"/><rect x="${(x - 1.5).toFixed(1)}" y="${(88 - h - 3).toFixed(1)}" width="9" height="3" fill="#3a2a12" opacity=".7"/>`); }
  const sx = 24 + r() * 52, sy = 20 + r() * 14;
  const motes = Array.from({ length: 6 }, () => `<circle cx="${(r() * 100).toFixed(1)}" cy="${(26 + r() * 62).toFixed(1)}" r="${(0.5 + r() * 0.8).toFixed(1)}" fill="#ffe9a8" opacity="${(0.25 + r() * 0.45).toFixed(2)}"/>`).join('');
  return `
    <defs>
      <linearGradient id="sky${id}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#5a3c12"/><stop offset="48%" stop-color="#c98a2b"/><stop offset="100%" stop-color="#f0c66a"/>
      </linearGradient>
      <radialGradient id="sun${id}" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#fff3c0"/><stop offset="55%" stop-color="#f7c14a" stop-opacity=".7"/><stop offset="100%" stop-color="#f7c14a" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="100" height="100" fill="url(#sky${id})"/>
    <circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="21" fill="url(#sun${id})"/>
    <circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="8" fill="#fff0b8" opacity=".95"/>
    ${pillars.join('')}
    ${dunes.join('')}
    ${motes}`;
}
function sceneMorale(id, r) {
  const banners = [];
  for (let i = 0; i < 4; i++) {
    const x = 8 + i * 24 + r() * 6; const h = 28 + r() * 16;
    banners.push(`<g><line x1="${x.toFixed(1)}" y1="100" x2="${x.toFixed(1)}" y2="${(100 - h).toFixed(1)}" stroke="#3a1e0c" stroke-width="2"/><path d="M${x.toFixed(1)},${(100 - h).toFixed(1)} l11,3.5 l-11,7.5z" fill="#c8401f" opacity=".9"/></g>`);
  }
  const fires = [];
  for (let i = 0; i < 3; i++) { const x = 14 + r() * 72; fires.push(`<circle cx="${x.toFixed(1)}" cy="${(82 + r() * 8).toFixed(1)}" r="${(2.2 + r() * 1.6).toFixed(1)}" fill="#ffb03a" opacity=".85"/>`); }
  const sparks = Array.from({ length: 6 }, () => `<circle cx="${(r() * 100).toFixed(1)}" cy="${(r() * 60).toFixed(1)}" r="${(0.5 + r() * 0.7).toFixed(1)}" fill="#ffcf7a" opacity="${(0.35 + r() * 0.4).toFixed(2)}"/>`).join('');
  const ridge = [];
  for (let i = 0; i < 5; i++) { const x = i * 25; const h = 30 + r() * 16; ridge.push(`<path d="M${x},70 L${x + 12},${(70 - h * 0.4).toFixed(1)} L${x + 25},70 Z" fill="#1c0d0a" opacity=".85"/>`); }
  return `
    <defs>
      <linearGradient id="sky${id}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#2a0f14"/><stop offset="48%" stop-color="#6e2a16"/><stop offset="100%" stop-color="#c26a24"/>
      </linearGradient>
    </defs>
    <rect width="100" height="100" fill="url(#sky${id})"/>
    ${ridge.join('')}
    ${banners.join('')}
    ${fires.join('')}
    <rect y="86" width="100" height="14" fill="#150a07" opacity=".9"/>
    ${sparks}`;
}
const SCENE = { blood: sceneBlood, bone: sceneBone, energy: sceneEnergy, gem: sceneGem, sand: sceneSand, morale: sceneMorale };

/* =============================== premium scene & overlay =============================== */
// Mythic cards get a cosmic nebula background with swirling energy, replacing
// the faction-specific scene. This makes them instantly recognizable.
function scenePremium(id, r) {
  const stars = [];
  for (let i = 0; i < 18; i++) {
    const x = r() * 100, y = r() * 100, sz = 0.5 + r() * 1.5;
    stars.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${sz.toFixed(1)}" fill="#fff" opacity="${(0.3 + r() * 0.6).toFixed(2)}"/>`);
  }
  const rays = [];
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI * 2 * i) / 6 + r() * 0.4;
    const x1 = 50 + Math.cos(a) * 20, y1 = 50 + Math.sin(a) * 20;
    const x2 = 50 + Math.cos(a) * 60, y2 = 50 + Math.sin(a) * 60;
    rays.push(`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#ffd15a" stroke-width="0.6" opacity="${(0.1 + r() * 0.15).toFixed(2)}"/>`);
  }
  return `
    <defs>
      <radialGradient id="psky${id}" cx="50%" cy="45%" r="85%">
        <stop offset="0%" stop-color="#5a1a3a"/><stop offset="30%" stop-color="#2a0a2a"/><stop offset="65%" stop-color="#1a0518"/><stop offset="100%" stop-color="#0a020e"/>
      </radialGradient>
      <radialGradient id="paur${id}" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="rgba(255,51,102,.4)"/><stop offset="50%" stop-color="rgba(255,180,58,.15)"/><stop offset="100%" stop-color="rgba(0,0,0,0)"/>
      </radialGradient>
    </defs>
    <rect width="100" height="100" fill="url(#psky${id})"/>
    ${stars.join('')}
    ${rays.join('')}
    <circle cx="50" cy="48" r="30" fill="url(#paur${id})"/>
    <ellipse cx="50" cy="96" rx="44" ry="8" fill="#0a020e"/>`;
}
function overlayPremium() {
  return `<g opacity=".95">
    <path d="M8,12 l2,5 l5,2 l-5,2 l-2,5 l-2,-5 l-5,-2 l5,-2z" fill="#ffd15a" opacity=".9"/>
    <path d="M88,14 l1.5,3.5 l3.5,1.5 l-3.5,1.5 l-1.5,3.5 l-1.5,-3.5 l-3.5,-1.5 l3.5,-1.5z" fill="#ff3366" opacity=".85"/>
    <circle cx="92" cy="80" r="1.8" fill="#ffd15a"/><circle cx="10" cy="70" r="1.2" fill="#ff3366" opacity=".7"/>
  </g>`;
}

/* =============================== shared defs =============================== */
function bodyDefs(id, pal) {
  return `
    <defs>
      <linearGradient id="bd${id}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${pal.light}"/><stop offset="55%" stop-color="${pal.base}"/><stop offset="100%" stop-color="${pal.dark}"/>
      </linearGradient>
      <radialGradient id="vig${id}" cx="50%" cy="44%" r="64%">
        <stop offset="52%" stop-color="rgba(0,0,0,0)"/><stop offset="100%" stop-color="rgba(0,0,0,0.55)"/>
      </radialGradient>
      <linearGradient id="rim${id}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="rgba(255,255,255,.5)"/><stop offset="100%" stop-color="rgba(255,255,255,0)"/>
      </linearGradient>
    </defs>`;
}
function vignette(id) { return `<rect width="100" height="100" fill="url(#vig${id})"/>`; }
function ground(pal) { return `<ellipse cx="50" cy="88" rx="30" ry="6" fill="rgba(0,0,0,0.35)"/>`; }
function dEye(x, y, r, glow) { return `<circle cx="${x}" cy="${y}" r="${r}" fill="${glow || '#fff'}"/><circle cx="${x}" cy="${y}" r="${r * 0.48}" fill="#111"/><circle cx="${x - r * .3}" cy="${y - r * .3}" r="${r * .22}" fill="#fff" opacity=".8"/>`; }

/* =============================== creature drawers =============================== */
function beast(id, pal) {
  return `
    <g fill="url(#bd${id})" stroke="${pal.dark}" stroke-width="1.5" stroke-linejoin="round">
      <path d="M20,66 q-4,10 2,12 h4 q2,-6 -1,-12 z"/><path d="M74,66 q4,10 -2,12 h-4 q-2,-6 1,-12 z"/>
      <ellipse cx="47" cy="56" rx="27" ry="16"/>
      <path d="M28,64 q-3,9 3,11 h4 q2,-6 -1,-11 z"/><path d="M66,64 q3,9 -3,11 h-4 q-2,-6 1,-11 z"/>
      <path d="M70,52 q14,-3 16,-14 q1,8 -2,15 q6,4 5,12 q-9,4 -19,-2 z"/>
      <path d="M78,30 l6,-9 l1,10 z"/><path d="M85,31 l7,-7 l-1,10 z"/>
    </g>
    <path d="M24,48 q22,-10 44,0" stroke="url(#rim${id})" stroke-width="2.2" fill="none" opacity=".7"/>
    ${dEye(82, 40, 3, pal.eye)}
    <path d="M88,44 q4,1 5,4" stroke="${pal.dark}" stroke-width="1.4" fill="none"/>
    <path d="M18,58 q-6,2 -9,7 q7,0 11,-3 z" fill="url(#bd${id})" stroke="${pal.dark}" stroke-width="1.3"/>`;
}
function critter(id, pal) {
  return `
    <g fill="url(#bd${id})" stroke="${pal.dark}" stroke-width="1.5" stroke-linejoin="round">
      <ellipse cx="50" cy="62" rx="22" ry="20"/><circle cx="50" cy="40" r="16"/>
      <path d="M38,30 q-5,-12 2,-14 q4,3 4,12 z"/><path d="M62,30 q5,-12 -2,-14 q-4,3 -4,12 z"/>
      <path d="M70,66 q12,4 10,14 q-8,-1 -13,-8 z"/>
    </g>
    <path d="M40,32 q10,-6 20,0" stroke="url(#rim${id})" stroke-width="2" fill="none" opacity=".7"/>
    ${dEye(43, 40, 3.1, pal.eye)}${dEye(57, 40, 3.1, pal.eye)}
    <path d="M50,45 l-3,4 h6 z" fill="${pal.dark}"/>`;
}
function bird(id, pal, fire) {
  const wing = fire ? '#ff8a2a' : ('url(#bd' + id + ')');
  return `
    <g stroke="${pal.dark}" stroke-width="1.5" stroke-linejoin="round">
      <path d="M50,52 q-30,-20 -42,-6 q16,4 24,12 q-14,0 -20,8 q18,4 34,-2 z" fill="${wing}"/>
      <path d="M50,52 q30,-20 42,-6 q-16,4 -24,12 q14,0 20,8 q-18,4 -34,-2 z" fill="${wing}"/>
      <ellipse cx="50" cy="56" rx="11" ry="18" fill="url(#bd${id})"/>
      <circle cx="50" cy="34" r="9" fill="url(#bd${id})"/>
      <path d="M50,30 l-11,-3 l9,7 z" fill="${fire ? '#ffd15a' : pal.eye}"/>
    </g>
    <path d="M44,50 q6,-4 12,0" stroke="url(#rim${id})" stroke-width="1.6" fill="none" opacity=".6"/>
    ${dEye(48, 33, 2.6, '#fff')}
    ${fire ? '<path d="M50,74 q-6,10 0,18 q6,-8 0,-18z" fill="#ff5a1a" opacity=".85"/><path d="M40,70 q-4,7 1,12 q3,-6 -1,-12z" fill="#ffb03a" opacity=".7"/>' : ''}`;
}
function serpent(id, pal) {
  return `
    <g fill="none" stroke="${pal.dark}" stroke-width="15" stroke-linecap="round" opacity=".4"><path d="M22,82 q10,-18 30,-14 q22,4 22,-14 q0,-14 -14,-16"/></g>
    <g fill="none" stroke="url(#bd${id})" stroke-width="12.5" stroke-linecap="round"><path d="M22,82 q10,-18 30,-14 q22,4 22,-14 q0,-14 -14,-16"/></g>
    <g fill="none" stroke="rgba(255,255,255,.28)" stroke-width="2.5" stroke-linecap="round"><path d="M24,80 q10,-16 28,-13"/></g>
    <circle cx="60" cy="24" r="9.5" fill="url(#bd${id})" stroke="${pal.dark}" stroke-width="1.5"/>
    ${dEye(63, 22, 2.4, pal.eye)}
    <path d="M60,15 l-2,-8 l3,4 l2,-4 l-1,8z" fill="#c0392b"/>`;
}
function bug(id, pal) {
  const legs = [];
  for (let i = 0; i < 4; i++) { const y = 44 + i * 8; legs.push(`<path d="M40,${y} q-16,-4 -22,6"/><path d="M60,${y} q16,-4 22,6"/>`); }
  return `
    <g stroke="${pal.dark}" stroke-width="2.4" fill="none" stroke-linecap="round">${legs.join('')}</g>
    <g fill="url(#bd${id})" stroke="${pal.dark}" stroke-width="1.5">
      <ellipse cx="50" cy="60" rx="17" ry="20"/><circle cx="50" cy="36" r="12"/>
      <path d="M44,26 q-3,-10 -8,-12 M56,26 q3,-10 8,-12" stroke="${pal.dark}" stroke-width="2" fill="none"/>
    </g>
    <path d="M42,52 q8,-4 16,0" stroke="url(#rim${id})" stroke-width="1.6" fill="none" opacity=".6"/>
    ${dEye(45, 35, 3, pal.eye)}${dEye(55, 35, 3, pal.eye)}`;
}
function skull(id, pal) {
  return `
    <g fill="url(#bd${id})" stroke="${pal.dark}" stroke-width="1.5" stroke-linejoin="round">
      <path d="M30,42 q0,-24 20,-24 q20,0 20,24 q0,12 -6,17 l1,10 q-15,6 -30,0 l1,-10 q-6,-5 -6,-17z"/>
    </g>
    <circle cx="41" cy="44" r="6.5" fill="#0a0a0a"/><circle cx="59" cy="44" r="6.5" fill="#0a0a0a"/>
    <circle cx="41" cy="44" r="2.6" fill="${pal.eye}"/><circle cx="59" cy="44" r="2.6" fill="${pal.eye}"/>
    <path d="M50,52 l-3,7 h6 z" fill="#0a0a0a"/>
    <g stroke="${pal.dark}" stroke-width="1.3"><path d="M42,72 v8 M50,73 v8 M58,72 v8"/></g>
    <path d="M34,32 q16,-8 32,0" stroke="url(#rim${id})" stroke-width="2" fill="none" opacity=".6"/>`;
}
function shell(id, pal) {
  return `
    <g fill="url(#bd${id})" stroke="${pal.dark}" stroke-width="1.5" stroke-linejoin="round">
      <ellipse cx="34" cy="60" rx="9" ry="6"/><ellipse cx="66" cy="60" rx="9" ry="6"/>
      <circle cx="72" cy="46" r="8"/><path d="M22,58 a28,20 0 0 1 56,0 z"/>
    </g>
    <g fill="none" stroke="${pal.dark}" stroke-width="1.4" opacity=".7"><path d="M50,38 v20 M32,46 l6,12 M68,46 l-6,12 M28,54 h44"/></g>
    <path d="M28,50 a22,14 0 0 1 44,0" stroke="url(#rim${id})" stroke-width="2" fill="none" opacity=".5"/>
    ${dEye(74, 44, 2.4, pal.eye)}`;
}
function frog(id, pal) {
  return `
    <g fill="url(#bd${id})" stroke="${pal.dark}" stroke-width="1.5" stroke-linejoin="round">
      <ellipse cx="50" cy="62" rx="26" ry="18"/>
      <path d="M26,70 q-10,2 -12,10 q8,1 14,-4z"/><path d="M74,70 q10,2 12,10 q-8,1 -14,-4z"/>
      <circle cx="40" cy="44" r="9"/><circle cx="60" cy="44" r="9"/>
    </g>
    ${dEye(40, 43, 3.4, pal.eye)}${dEye(60, 43, 3.4, pal.eye)}
    <path d="M36,64 q14,8 28,0" stroke="${pal.dark}" stroke-width="1.6" fill="none"/>`;
}
function shark(id, pal) {
  return `
    <g fill="url(#bd${id})" stroke="${pal.dark}" stroke-width="1.5" stroke-linejoin="round">
      <path d="M14,58 q22,-22 60,-14 q14,3 16,8 q-10,4 -18,3 q6,6 4,14 q-10,-2 -14,-8 q-24,8 -48,-3 z"/>
      <path d="M46,34 l6,-16 l6,18 z"/>
    </g>
    <path d="M20,52 q26,-14 54,-8" stroke="url(#rim${id})" stroke-width="2" fill="none" opacity=".5"/>
    ${dEye(74, 50, 2.6, pal.eye)}
    <path d="M60,58 l6,3 l-6,2 l5,3 l-6,1" stroke="#fff" stroke-width="1.1" fill="none"/>`;
}
function demon(id, pal) {
  return `
    <g fill="url(#bd${id})" stroke="${pal.dark}" stroke-width="1.5" stroke-linejoin="round">
      <path d="M30,60 q0,-26 20,-26 q20,0 20,26 q0,10 -6,16 h-28 q-6,-6 -6,-16z"/>
      <path d="M30,44 l-8,-16 q10,4 12,14z"/><path d="M70,44 l8,-16 q-10,4 -12,14z"/>
      <path d="M34,76 q16,8 32,0 l-4,10 q-12,5 -24,0z"/>
    </g>
    <path d="M40,48 l8,3 l-8,3z" fill="${pal.eye}"/><path d="M60,48 l-8,3 l8,3z" fill="${pal.eye}"/>
    <g stroke="#fff" stroke-width="1.2"><path d="M42,66 l4,4 l4,-4 l4,4 l4,-4"/></g>
    <path d="M36,40 q14,-8 28,0" stroke="url(#rim${id})" stroke-width="2" fill="none" opacity=".55"/>`;
}
function golem(id, pal) {
  return `
    <g fill="url(#bd${id})" stroke="${pal.dark}" stroke-width="1.6" stroke-linejoin="round">
      <rect x="30" y="34" width="40" height="36" rx="6"/>
      <rect x="22" y="44" width="10" height="24" rx="4"/><rect x="68" y="44" width="10" height="24" rx="4"/>
      <rect x="34" y="70" width="12" height="14" rx="3"/><rect x="54" y="70" width="12" height="14" rx="3"/>
    </g>
    <rect x="40" y="44" width="8" height="8" rx="2" fill="${pal.eye}"/><rect x="52" y="44" width="8" height="8" rx="2" fill="${pal.eye}"/>
    <path d="M38,60 h24" stroke="${pal.dark}" stroke-width="2"/>
    <path d="M32,37 h36" stroke="url(#rim${id})" stroke-width="2" opacity=".5"/>`;
}
function gem(id, pal, col) {
  const c = col || pal.base;
  return `
    <defs><linearGradient id="gm${id}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${shade(c, .6)}"/><stop offset="50%" stop-color="${c}"/><stop offset="100%" stop-color="${shade(c, -.45)}"/>
    </linearGradient></defs>
    <g stroke="${shade(c, -.5)}" stroke-width="1.4" stroke-linejoin="round">
      <path d="M50,14 L76,40 L50,88 L24,40 Z" fill="url(#gm${id})"/>
      <path d="M50,14 L76,40 L50,50 Z" fill="${shade(c, .5)}" opacity=".95"/>
      <path d="M24,40 L50,50 L50,88 Z" fill="${shade(c, -.22)}"/>
      <path d="M24,40 L50,14 L50,50 Z" fill="${shade(c, .28)}"/>
    </g>
    <path d="M38,28 l5,8 l-8,-3z" fill="#fff" opacity=".9"/>
    <circle cx="66" cy="24" r="2.4" fill="#fff"/><circle cx="30" cy="60" r="1.7" fill="#fff"/>`;
}
function soldier(id, pal) {
  // 由卡牌哈希决定武器（长枪 / 战斧 / 长戟 / 旗枪），同阵营士兵不再千篇一律。
  const w = seed(id) % 4;
  const weapon = w === 0
    ? `<g stroke="${pal.dark}" stroke-width="2"><path d="M79,86 V18"/><path d="M79,18 l7,6 l-7,5z" fill="${pal.eye}"/></g>`
    : w === 1
      ? `<g stroke="${pal.dark}" stroke-width="2"><path d="M78,86 V30"/><path d="M78,22 l6,9 h-12z" fill="${shade(pal.base, .35)}"/></g>`
      : w === 2
        ? `<g stroke="${pal.dark}" stroke-width="2"><path d="M78,86 V22"/><path d="M66,26 q12,-10 24,0 q-6,-2 -12,0 q6,5 12,5 q-12,6 -24,-5z" fill="${shade(pal.base, .3)}"/></g>`
        : `<g stroke="${pal.dark}" stroke-width="2"><path d="M80,86 V16"/><path d="M80,16 l11,4 l-11,5z" fill="#c8401f"/></g>`;
  return `
    <g fill="url(#bd${id})" stroke="${pal.dark}" stroke-width="1.5" stroke-linejoin="round">
      <path d="M31,86 q2,-28 19,-32 q17,4 19,32 z"/>
      <path d="M33,52 q17,-9 34,0 l-5,9 h-24 z"/>
      <circle cx="50" cy="34" r="12"/>
      <path d="M38,35 h24 l-3,-7 h-18 z"/>
      <path d="M50,21 l-4,-10 h8 z"/>
    </g>
    <path d="M39,41 q11,5 22,0" stroke="${pal.dark}" stroke-width="2" fill="none"/>
    ${dEye(45, 36, 2.2, pal.eye)}${dEye(55, 36, 2.2, pal.eye)}
    ${weapon}
    <path d="M27,58 q-15,10 0,21 q5,-10 0,-21z" fill="url(#bd${id})" stroke="${pal.dark}" stroke-width="1.4"/>
    <path d="M50,58 v26" stroke="url(#rim${id})" stroke-width="2" opacity=".5"/>`;
}
function clock(id, pal) {
  const teeth = [];
  for (let i = 0; i < 8; i++) {
    const a = (Math.PI * 2 * i) / 8;
    const x1 = 50 + Math.cos(a) * 23, y1 = 52 + Math.sin(a) * 23, x2 = 50 + Math.cos(a) * 31, y2 = 52 + Math.sin(a) * 31;
    teeth.push(`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${pal.dark}" stroke-width="6"/>`);
  }
  return `
    <g stroke="${pal.dark}" stroke-width="6" stroke-linecap="round">${teeth.join('')}</g>
    <circle cx="50" cy="52" r="24" fill="url(#bd${id})" stroke="${pal.dark}" stroke-width="2"/>
    <circle cx="50" cy="52" r="18" fill="none" stroke="${pal.light}" stroke-width="1.2" opacity=".7"/>
    <g stroke="${pal.dark}" stroke-width="1.3"><line x1="50" y1="52" x2="50" y2="37"/><line x1="50" y1="52" x2="63" y2="57"/></g>
    <circle cx="50" cy="52" r="2.6" fill="${pal.eye}"/>
    ${dEye(42, 47, 2.2, pal.eye)}${dEye(58, 47, 2.2, pal.eye)}
    <path d="M50,80 q-8,8 0,15 q8,-7 0,-15z" fill="url(#bd${id})" stroke="${pal.dark}" stroke-width="1.4"/>`;
}
function wisp(id, pal) {
  return `
    <g fill="url(#bd${id})" stroke="${pal.dark}" stroke-width="1.5" stroke-linejoin="round">
      <path d="M50,12 q19,19 12,40 q-4,15 -12,21 q-8,-6 -12,-21 q-7,-21 12,-40z"/>
      <path d="M33,64 q-8,10 3,16 q8,4 14,-3 q6,7 14,3 q11,-6 3,-16 z" opacity=".85"/>
    </g>
    ${dEye(44, 46, 3, pal.eye)}${dEye(56, 46, 3, pal.eye)}
    <path d="M44,58 q6,4 12,0" stroke="${pal.dark}" stroke-width="1.6" fill="none"/>
    <circle cx="27" cy="30" r="1.8" fill="${pal.eye}" opacity=".8"/><circle cx="75" cy="26" r="1.3" fill="${pal.eye}" opacity=".7"/>`;
}
function banner(id, pal) {
  const r = rng(seed(id));
  const flagCol = ['#c8401f', '#e0b03a', '#2f6f9e', '#7a3fa0', '#c96a24'][Math.floor(r() * 5)];
  return `
    <g fill="url(#bd${id})" stroke="${pal.dark}" stroke-width="1.5" stroke-linejoin="round">
      <path d="M34,86 q2,-25 16,-29 q14,4 16,29 z"/>
      <path d="M35,54 q15,-8 30,0 l-4,8 h-22 z"/>
      <circle cx="50" cy="38" r="11"/>
      <path d="M39,39 h22 l-3,-6 h-16 z"/>
    </g>
    <path d="M42,45 q8,4 16,0" stroke="${pal.dark}" stroke-width="1.6" fill="none"/>
    ${dEye(45, 40, 2.1, pal.eye)}${dEye(55, 40, 2.1, pal.eye)}
    <g stroke="${pal.dark}" stroke-width="2"><path d="M80,88 V12"/></g>
    <path d="M80,14 q-18,2 -26,10 q16,4 26,-2z" fill="${flagCol}" stroke="${pal.dark}" stroke-width="1.2"/>
    <path d="M56,23 l4,-2 l-1,4z" fill="${pal.eye}" opacity=".9"/>
    <path d="M50,58 v26" stroke="url(#rim${id})" stroke-width="2" opacity=".5"/>`;
}
function drummer(id, pal) {
  return `
    <g fill="url(#bd${id})" stroke="${pal.dark}" stroke-width="1.5" stroke-linejoin="round">
      <path d="M34,84 q2,-22 16,-26 q14,4 16,26 z"/>
      <circle cx="50" cy="40" r="11"/>
      <path d="M39,41 h22 l-3,-6 h-16 z"/>
    </g>
    ${dEye(45, 42, 2.1, pal.eye)}${dEye(55, 42, 2.1, pal.eye)}
    <g stroke="${pal.dark}" stroke-width="1.5">
      <ellipse cx="50" cy="72" rx="17" ry="9" fill="url(#bd${id})"/>
      <path d="M33,72 v10 q17,8 34,0 v-10" fill="${shade(pal.base, .25)}"/>
    </g>
    <ellipse cx="50" cy="72" rx="17" ry="9" fill="none" stroke="${pal.eye}" stroke-width="1.2" opacity=".7"/>
    <g stroke="${pal.dark}" stroke-width="2" stroke-linecap="round"><path d="M36,60 l10,10"/><path d="M64,60 l-10,10"/></g>
    <g fill="none" stroke="${pal.eye}" stroke-width="1.2" opacity=".55"><path d="M22,34 q-4,6 0,12 M18,30 q-7,10 0,20"/><path d="M78,34 q4,6 0,12 M82,30 q7,10 0,20"/></g>`;
}
const DRAW = { beast, critter, bird, serpent, bug, skull, shell, frog, shark, demon, golem, gem, soldier, clock, wisp, banner, drummer };

/* =============================== per-card traits =============================== */
// Deterministic per-card feature vector from the cardId hash — guarantees every card
// looks different even when two cards share an archetype.
function traitsOf(h) {
  return {
    flip: (h & 1) === 1,
    tilt: (((h >>> 1) & 7) - 3.5) * 1.3,       // -4.55° .. +4.55°
    crest: (h >>> 5) & 3,                      // 0 none · 1 horns · 2 antlers · 3 crown
    back: (h >>> 7) & 3,                       // 0 none · 1 aura ring · 2 motion arcs · 3 sparks
    pattern: (h >>> 9) % 5,                    // 0 none · 1 stripes · 2 spots · 3 scales · 4 zigzag
    emblem: (h >>> 13) & 3,                    // back emblem shape
    aura: ((h >>> 18) & 1) === 1,
  };
}

function backEmblem(h, pal) {
  const shape = (h >>> 13) & 3;
  const r = 26 + ((h >>> 24) % 8);
  const rot = (h >>> 27) % 360;
  const col = pal.light;
  let inner;
  if (shape === 0) inner = `<circle cx="50" cy="54" r="${r}" fill="none" stroke="${col}" stroke-width="1.4"/>`;
  else if (shape === 1) inner = `<path d="M50,${54 - r} L${50 + r},54 L50,${54 + r} L${50 - r},54 Z" fill="none" stroke="${col}" stroke-width="1.4"/>`;
  else if (shape === 2) inner = `<path d="M${50 + r},54 ${(50 + r / 2).toFixed(1)},${(54 + r * .87).toFixed(1)} ${(50 - r / 2).toFixed(1)},${(54 + r * .87).toFixed(1)} ${50 - r},54 ${(50 - r / 2).toFixed(1)},${(54 - r * .87).toFixed(1)} ${(50 + r / 2).toFixed(1)},${(54 - r * .87).toFixed(1)} Z" fill="none" stroke="${col}" stroke-width="1.4"/>`;
  else inner = `<circle cx="50" cy="54" r="${r}" fill="${col}" opacity=".1"/><circle cx="50" cy="54" r="${r}" fill="none" stroke="${col}" stroke-width="1.2" stroke-dasharray="3 3"/>`;
  return `<g transform="rotate(${rot} 50 54)" opacity=".22">${inner}</g>`;
}

function crestOverlay(t, geo, pal) {
  if (!geo.crest || !t.crest) return '';
  const [tx, ty] = geo.top;
  if (t.crest === 1) {
    return `<g fill="${shade(pal.base, .2)}" stroke="${pal.dark}" stroke-width="1"><path d="M${tx - 6},${ty} q-4,-9 -8,-11 q2,8 3,12z"/><path d="M${tx + 6},${ty} q4,-9 8,-11 q-2,8 -3,12z"/></g>`;
  }
  if (t.crest === 2) {
    return `<g fill="none" stroke="${pal.dark}" stroke-width="1.6" stroke-linecap="round"><path d="M${tx},${ty} v-8"/><path d="M${tx},${ty - 3} l-6,-6 M${tx},${ty - 3} l6,-6 M${tx},${ty - 6} l-4,-5 M${tx},${ty - 6} l4,-5"/></g>`;
  }
  return `<g fill="none" stroke="${pal.eye}" stroke-width="1.8" stroke-linecap="round" opacity=".9"><path d="M${tx - 5},${ty + 1} q-2,-5 -4,-7"/><path d="M${tx},${ty + 1} v-9"/><path d="M${tx + 5},${ty + 1} q2,-5 4,-7"/></g>`;
}

const PATTERN_OFFSETS = [[-.6, -.15], [0, -.45], [.55, .05], [-.25, .4], [.25, -.1], [0, .15], [-.45, .35], [.5, .4]];

function patternOverlay(t, geo, pal) {
  if (!t.pattern) return '';
  const [cx, cy] = geo.body;
  const [rx, ry] = geo.br;
  if (t.pattern === 1) {
    const out = [];
    for (let i = -2; i <= 2; i++) {
      const x = cx + i * rx * 0.42;
      out.push(`<path d="M${x.toFixed(1)},${(cy - ry * .7).toFixed(1)} q${(3 + i).toFixed(1)},${(ry * .7).toFixed(1)} 0,${(ry * 1.4).toFixed(1)}" stroke="${pal.dark}" stroke-width="2.1" fill="none" opacity=".4"/>`);
    }
    return out.join('');
  }
  if (t.pattern === 2) {
    return `<g fill="${pal.dark}" opacity=".38">${PATTERN_OFFSETS.map(([dx, dy]) => `<circle cx="${(cx + dx * rx).toFixed(1)}" cy="${(cy + dy * ry).toFixed(1)}" r="${(1.6 + Math.abs(dx) * 1.6).toFixed(1)}"/>`).join('')}</g>`;
  }
  if (t.pattern === 3) {
    const out = [];
    for (let i = -1; i <= 1; i++) {
      const y = cy + i * ry * 0.5;
      out.push(`<path d="M${(cx - rx).toFixed(1)},${y.toFixed(1)} q${rx.toFixed(1)},${(ry * .5).toFixed(1)} ${(rx * 2).toFixed(1)},0" stroke="${pal.dark}" stroke-width="1.5" fill="none" opacity=".38"/>`);
    }
    return out.join('');
  }
  return `<path d="M${(cx - rx).toFixed(1)},${cy} l${(rx * .5).toFixed(1)},${(-ry * .7).toFixed(1)} l${(rx * .5).toFixed(1)},${(ry * .7).toFixed(1)} l${(rx * .5).toFixed(1)},${(-ry * .7).toFixed(1)} l${(rx * .5).toFixed(1)},${(ry * .7).toFixed(1)}" stroke="${pal.dark}" stroke-width="1.8" fill="none" opacity=".4"/>`;
}

function backFlourish(t, pal) {
  if (t.back === 0) return '';
  if (t.back === 1) return `<ellipse cx="50" cy="54" rx="38" ry="40" fill="none" stroke="${pal.light}" stroke-width="1.2" opacity=".3"/>`;
  if (t.back === 2) return `<g fill="none" stroke="${pal.light}" stroke-width="1.6" opacity=".35" stroke-linecap="round"><path d="M14,78 q6,-16 2,-30"/><path d="M86,78 q-6,-16 -2,-30"/></g>`;
  return `<g fill="${pal.eye}" opacity=".6"><circle cx="24" cy="22" r="1.5"/><circle cx="79" cy="30" r="1.2"/><circle cx="86" cy="18" r=".9"/></g>`;
}

// 每张卡的专属纹章：由 cardId 哈希决定的唯一几何符印（顶点数 / 旋转 / 内点 / 轴线均变化）。
function runeSeal(h, pal) {
  const r = rng((h ^ 0x9e3779b9) >>> 0);
  const cx = 14, cy = 14;
  const n = 3 + (h % 4);                      // 3..6 vertices
  const rot = ((h >>> 3) % 360) * Math.PI / 180;
  const rad = 4.4 + ((h >>> 11) % 3) * 0.8;
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = rot + (Math.PI * 2 * i) / n;
    pts.push(`${(cx + Math.cos(a) * rad).toFixed(1)},${(cy + Math.sin(a) * rad).toFixed(1)}`);
  }
  let inner = `<polygon points="${pts.join(' ')}" fill="none" stroke="${pal.light}" stroke-width="1.1" opacity=".85"/>`;
  const dots = 1 + ((h >>> 17) % 3);
  for (let i = 0; i < dots; i++) {
    const a = rot + r() * Math.PI * 2;
    const rr = 1.2 + r() * 2.4;
    inner += `<circle cx="${(cx + Math.cos(a) * rr).toFixed(1)}" cy="${(cy + Math.sin(a) * rr).toFixed(1)}" r="${(0.45 + r() * 0.55).toFixed(1)}" fill="${pal.eye}" opacity=".9"/>`;
  }
  if ((h >>> 20) & 1) inner += `<line x1="${(cx - rad).toFixed(1)}" y1="${cy}" x2="${(cx + rad).toFixed(1)}" y2="${cy}" stroke="${pal.light}" stroke-width=".7" opacity=".7"/>`;
  return `<g opacity=".9">${inner}</g>`;
}

/* =============================== sigil-driven overlay =============================== */
// 让同一原型的卡也因「印记」产生不同的轮廓/姿态差异：
// 飞行加翼、连击/高攻加角、尖刺加刺、厚甲加甲片、致死红眼、毒触毒滴、再生光环、高费加尾。
function variantOverlay(card, pal, id) {
  const sig = new Set(card.sigils || []);
  const r = rng(seed(card.cardId + 'v2'));
  let out = '';
  if (sig.has('airborne')) {
    out += `<g fill="url(#bd${id})" stroke="${pal.dark}" stroke-width="1.1" opacity=".9">
      <path d="M50,54 q-27,-15 -41,-5 q15,3 23,11 q-13,0 -19,7 q16,3 28,-3z"/>
      <path d="M50,54 q27,-15 41,-5 q-15,3 -23,11 q13,0 19,7 q-16,3 -28,-3z"/></g>`;
  }
  if (sig.has('double_strike') || (card.atk || 0) >= 4) {
    out += `<g fill="${shade(pal.base, .25)}" stroke="${pal.dark}" stroke-width="1">
      <path d="M41,30 l-4,-13 l7,8 l3,-10 l3,11z"/><path d="M59,30 l4,-13 l-7,8 l-3,-10 l-3,11z"/></g>`;
  }
  if (sig.has('sharp_quills')) {
    out += `<g stroke="${shade(pal.base, .35)}" stroke-width="1.6" stroke-linecap="round" opacity=".9">
      <path d="M28,42 l-9,-5 M28,52 l-10,-1 M72,42 l9,-5 M72,52 l10,-1 M50,28 l0,-10"/></g>`;
  }
  if (sig.has('armored')) {
    out += `<g fill="${shade(pal.base, .3)}" stroke="${pal.dark}" stroke-width="1" opacity=".9">
      <path d="M27,54 q7,-9 13,-3 q-2,7 -13,7z"/><path d="M73,54 q-7,-9 -13,-3 q2,7 13,7z"/></g>`;
  }
  if (sig.has('death_touch')) out += `<g fill="#ff2d55" opacity=".95"><circle cx="43" cy="40" r="3"/><circle cx="57" cy="40" r="3"/></g>`;
  if (sig.has('poison_touch')) out += `<path d="M50,53 q-3,6 0,11 q3,-5 0,-11z" fill="#7CFC00" opacity=".8"/>`;
  if (sig.has('regen') || sig.has('undying')) out += `<ellipse cx="50" cy="52" rx="40" ry="42" fill="none" stroke="#8ad98a" stroke-width="1.3" opacity=".38"/>`;
  if ((card.cost || 0) >= 3) out += `<path d="M50,90 q${6 + (r() * 6 | 0)},9 ${3 + (r() * 12 | 0)},17" fill="none" stroke="${pal.dark}" stroke-width="3" stroke-linecap="round" opacity=".65"/>`;
  return out;
}

/* =============================== faction overlays =============================== */
function overlayBlood() { return `<g opacity=".85"><path d="M6,8 q6,3 8,9 M12,6 q4,4 5,9 M18,6 q3,4 3,8" stroke="#e05a3a" stroke-width="1.4" fill="none" opacity=".7"/><path d="M50,0 q-2,6 1,10 q3,-4 -1,-10z" fill="#c0392b" opacity=".6"/></g>`; }
function overlayBone() { return `<g stroke="#cfe8f2" stroke-width="1.2" opacity=".6" fill="none"><path d="M4,14 q6,-3 6,-9 M96,14 q-6,-3 -6,-9"/></g><g fill="#dfeef4" opacity=".7"><circle cx="8" cy="8" r="1.5"/><circle cx="92" cy="8" r="1.5"/></g>`; }
function overlayEnergy() { return `<g opacity=".95"><circle cx="22" cy="22" r="9" fill="rgba(6,18,24,.6)" stroke="#39d6ff" stroke-width="1.3"/><path d="M23,15 l-6,10 h5 l-2,8 l7,-11 h-5 z" fill="#eafcff" stroke="#39d6ff" stroke-width=".6"/></g><g stroke="#39d6ff" stroke-width="1" opacity=".5"><path d="M0,50 h10 M90,50 h10"/></g>`; }
function overlayGem() { return `<g fill="#fff" opacity=".95"><path d="M78,18 l1.8,4.4 l4.4,1.8 l-4.4,1.8 l-1.8,4.4 l-1.8,-4.4 l-4.4,-1.8 l4.4,-1.8z"/></g><g fill="#fff" opacity=".7"><circle cx="20" cy="70" r="1.2"/><circle cx="86" cy="64" r="1"/></g>`; }
function overlaySand() { return `<g opacity=".9"><path d="M84,10 l1.6,4 l4,1.6 l-4,1.6 l-1.6,4 l-1.6,-4 l-4,-1.6 l4,-1.6z" fill="#ffe9a8"/><circle cx="12" cy="82" r="1.3" fill="#ffe9a8" opacity=".7"/><path d="M4,76 h10 M6,80 h6" stroke="#ffe9a8" stroke-width=".8" opacity=".55"/></g>`; }
function overlayMorale() { return `<g opacity=".9"><path d="M7,9 l11,3.5 l-11,7.5z" fill="#c8401f" opacity=".85"/><path d="M7,9 v13" stroke="#ffcf7a" stroke-width="1" opacity=".8"/><circle cx="90" cy="14" r="2" fill="#ffcf7a" opacity=".6"/><path d="M84,22 l2,4 l-2,4 l-2,-4z" fill="#ffcf7a" opacity=".55"/></g>`; }
const OVERLAY = { blood: overlayBlood, bone: overlayBone, energy: overlayEnergy, gem: overlayGem, sand: overlaySand, morale: overlayMorale };

/* =============================== palette =============================== */
// 阵营基色只作「色系锚点」；每张卡再由哈希做色相/饱和/明度偏移，得到专属色。
function palette(card, h) {
  const fk = facOf(card);
  const f = FAC[fk];
  const raw = card.color || f.base;
  const dh = ((h >>> 8) % 29) - 14;        // -14 .. +14 deg
  const ds = (((h >>> 13) % 21) - 10) / 100;
  const dl = (((h >>> 18) % 13) - 6) / 100;
  const base = hueShift(raw, dh, ds, dl);
  const eye = mix(f.eye, hueShift(raw, 18, .1, .12), 0.35);
  return { base, light: shade(base, .42), mid: shade(base, .12), dark: shade(base, -.55), eye, fac: fk };
}

/* =============================== public API =============================== */
export function cardArt(card) {
  if (!card) return '';
  const fac = facOf(card);
  const conf = archetypeOf(card);
  const isPremium = !!(conf.premium || card.premium);
  const key = card.cardId || 'x';
  const h = seed(key);
  const s = h;
  const id = key + '_' + (s % 9999);
  const pal = palette(card, h);
  const traits = traitsOf(h);
  const geo = GEO[conf.s] || GEO.critter;
  const drawer = DRAW[conf.s] || critter;

  let body;
  if (conf.s === 'gem') {
    const gemCol = { orange: '#e67e22', green: '#27ae60', blue: '#2980b9' }[card.mox] || pal.base;
    body = drawer(id, pal, gemCol);
  } else {
    body = drawer(id, pal, conf.fire ? 1 : 0);
  }

  // Premium cards: use cosmic scene + golden overlay instead of faction-specific ones.
  const scene = isPremium ? scenePremium(id, rng(s ^ 0x9e3779b9)) : (SCENE[fac] || sceneBlood)(id, rng(s ^ 0x9e3779b9));
  const overlay = isPremium ? overlayPremium() : (OVERLAY[fac] || overlayBlood)();
  const variant = variantOverlay(card, pal, id);
  const bodyWrap = `<g transform="rotate(${traits.tilt.toFixed(2)} 50 55)${traits.flip ? ' translate(100 0) scale(-1 1)' : ''}">${body}</g>`;

  return `<svg class="cardart${isPremium ? ' premium-art' : ''}" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    ${bodyDefs(id, pal)}
    ${scene}
    ${ground(pal)}
    ${backEmblem(h, pal)}
    ${traits.aura ? `<ellipse cx="50" cy="54" rx="41" ry="43" fill="${pal.light}" opacity=".06"/>` : ''}
    ${backFlourish(traits, pal)}
    ${bodyWrap}
    ${patternOverlay(traits, geo, pal)}
    ${crestOverlay(traits, geo, pal)}
    ${variant}
    ${overlay}
    ${runeSeal(h, pal)}
    ${vignette(id)}
  </svg>`;
}
