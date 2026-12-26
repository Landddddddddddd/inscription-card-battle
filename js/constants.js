// Shared card & rule definitions. Pure data — safe to import in both Node and the browser.

export const CONFIG = {
  LANES: 4,
  HAND_START: 4,
  DRAW_PER_TURN: 1,
  HAND_LIMIT: 10,
  WIN_SCALE: 6,          // unblocked attack points needed to tilt the scale to a win
  FIRST_HANDICAP: 1,     // 先手方（房主/你）开局天平 -1，作为先手优势的平衡修正
  ENERGY_CAP: 5,         // energy faction ramp cap: 1,2,3,4,5 then stays at 5
  ENERGY_RAMP_EVERY: 2,   // 旧整数取模爬升（每 N 个己方回合 +1）；仅当未设 ENERGY_RAMP_FRAC 时生效
  // 能量爬升 = 小数滴流：每回合累加本值，满 1 才 +1 能量上限（与骸骨 BONE_PER_TURN 同源）。
  // 0.5 与旧整数行为（ENERGY_RAMP_EVERY=2 → 0,1,1,2,2,3,3,4,4,5）完全等价。
  // 之所以改成小数：整数取模只能整档跳——每 2 回合 +1 能量仅 44%，每回合 +1 则飙到 83%，
  // 中间无档可停，无法把六阵营 spread 拉回 ≤10。
  // 实测响应：0.50→44.2% / 0.60→44.3% / 0.65→45.4% /[断崖] / 0.70→57.3% / 0.75→59.5% / 1.00→83%。
  // 断崖成因是「第 3 回合能否凑满 2 能量」——提前一回合拍出 2 费 3/3 双重打击（猞猁/螳螂）
  // 就会滚雪球。故取断崖前最高可用档 0.65（配合 BONE_PER_TURN=0.85，六阵营 spread ≈8.4pt）。
  // 2026-11-01 复核（时砂顶费 5→4 秒后）：0.65→45.3% / 0.67→53.4% / 0.68→52.3% / 0.69→54.6%，
  // 能量长期垫底（44–45%）是 spread 的另一半来源，故上调至 0.68（断崖 0.70 之前）。
  ENERGY_RAMP_FRAC: 0.68,
  BONE_CAP_MAX: 12,
  BONE_PER_TURN: 0.85,    // 骸骨兜底滴流（小数）：每回合累加，满 1 才 +1 骸骨。与死亡经济叠加后约 50%
                          // 胜率，仅防前期断档不叠加成洪流。0.75→0.85（+0.1）用于补回骸骨因每日新增
                          // 卡池稀释而下滑的胜率（45.3%→46.6%），六阵营 spread 降到 ≈8.4pt。
  BONE_DEATH_GAIN: 1,     // 骸骨阵营：己方单位「以任何方式死亡」（含 0 费易碎生物攻击后碎裂）每只 +1 骸骨
  BLOOD_PER_TURN: 0,      // 每回合无偿血肉 = 0（用户硬约束：血肉阵营不靠无偿发放，完全靠献祭已召唤单位来获得血肉）。pool 恒为 0，所有 blood 卡费用都由场上单位 bloodValue 支付。平衡由卡牌数值承担。
  // 时砂阵营：pl.seconds 即本回合「出牌时间」= 时砂专属的回合预算（真实倒计时，见 main.js 计时器）。
  // 它与全局菜单 turnTime 解耦——若直接等于菜单 10/20/30/60，时砂强弱会随设置八倍摆动（10s 废掉、
  // 60s 碾压），无法平衡。时砂的「资源」就是出牌倒计时本身（时间即资源、不可透支、不跨回合累计）。
  // 关键平衡：预算随己方回合数小幅爬升（BASE + 己方回合数×STEP，封顶 CAP），开局只有 BASE 秒、
  // 只够打砂砾级弱牌，从而与「能量阵营能量从 1 爬升」对齐——否则时砂每回合必有真打手戳空列推
  // 天平，「分数差 5 分」模式下 3 回合速胜、结构性碾压。爬升是「每回合归零重计的计划值」而非累计，
  // 仍满足用户「不跨回合累计」硬约束（时砂越战越从容，但每回合从 BASE 重新流）。
  SAND_BUDGET_BASE: 2,   // 时砂：第 1 个己方回合的「出牌时间」预算（秒）
  SAND_BUDGET_STEP: 1,   // 时砂：每次爬升 +1 秒
  SAND_BUDGET_CAP: 4,    // 时砂：预算封顶（秒）；与最高卡费(4秒)对齐，保证全部时砂牌都可打出；菜单 turnTime 仍决定其它阵营思考时限
  // 机制级平衡修正（2026-11-01）：上限由 5 秒降为 4 秒，原 11 张 5 秒牌全部降至 4 秒并同步削身材。
  // 依据：sand 的结构性优势是「出牌不献祭、不靠死亡/击杀积资源、顶费位能直接打出高费身材」，
  // 数值微调（削 9 张 + 补 energy 3 张）只换来 -2.2pt，说明瓶颈在顶费档而非单卡数值。
  // 降顶费后 sand 的收尾回合与其他阵营「4 费」对齐，5 秒位那批「5 费级身材」不再存在。
  // 时砂预算爬升同样用「小数滴流」：预算 = BASE + (己方回合数-1)×SAND_RAMP_FRAC，向下取整、封顶 CAP。
  // 实测秒数是「悬崖型」杠杆：每回合 +1（2,3,4,5,5…）时砂约 55%，每 2 回合 +1（2,3,3,4,4,5…）
  // 直接崩到 17.7%——因为本作强正反馈（落后一张牌→被吃→更落后）且秒数只能整秒跳。
  // 保留小数旋钮以便连续细调（1.0 = 每回合 +1；0.8 → 2,2,3,4,4,5…）。
  SAND_RAMP_FRAC: 1.0,
  // 时砂预算模式（2026-11-14 新增，O2 原型；默认 'turn' 保持原行为）：
  //   'turn'  = 原「随己方回合数自动爬升」：2,3,4,4…（无条件前置经济）
  //   'board' = 「与场上时砂单位数挂钩」：BASE + min(BOARD_BONUS_MAX, 场上时砂单位数)，夹在 [FLOOR, CAP]
  // 动机：无条件前置资源在「分差 5」短局中压过骸骨/军威的条件后置资源（双向平均 70%/63.5%）。
  // board 模式让「清掉时砂单位」直接压低其下回合预算，补上缺失的反制闭环；不触碰 SAND_RAMP_FRAC。
  SAND_BUDGET_MODE: 'turn',
  SAND_BOARD_BONUS_MAX: 2,   // board 模式：场上每 1 个时砂单位 +1 秒，最多 +2
  SAND_BUDGET_FLOOR: 2,      // board 模式：预算下限（防止被清场后塌陷成死循环）
  // 军威阵营：士气由「造成伤害」累积（交战打敌方单位给全额 + 尖刺反伤；天平直击给折减），
  // 跨回合累计、不重置（与血肉「不攒」相反，这是军威特色：前期攒后期爆发）。
  // 天平（取胜动作）伤害折减产士气——否则攻击天平既推胜利又滚经济会双重碾压（初版满额 88% 失衡）。
  // MORALE_CAP 防存量无限膨胀；MORALE_GAIN_PER_TURN_CAP 防交战单回合无上限雪球。开局 0、无无偿发放。
  MORALE_CAP: 10,
  MORALE_GAIN_PER_TURN_CAP: 6,
  // 天平（直击空列/飞行越界）伤害产士气的「折减系数」（分数累积，避免整数 floor 吞小伤害）：
  // 交战（打敌方单位）伤害给全额（1 伤=1 士气，忠实「打在对方卡牌上」），天平伤害只给本系数倍
  // （忠实「成为得分也攒士气」的意味但压到可平衡）。初版天平给满额导致 88% 失衡（攻击取胜动作
  // 既推胜利又滚经济双重碾压），故天平士气须是「稳定细水」而非爆发源。
  // 最终值 0.22 由平衡仿真扫参确定（PER=500：六阵营 spread 5.5pt，各阵营 48–54%）。
  // 2026-11-01 复核：曾试 0.24/0.26/0.28/0.34 四档，0.26 起军威即跳到 58%，0.34 飙到 65%
  // （同为悬崖型：整数取整吞掉小数后跨阈值），0.24 仅 +0.4pt 纯噪声，故维持 0.22 不动。
  // 2026-11-01 二次复核（时砂顶费降 4 秒后）：0.22 时军威 46.1%、0.235 时 46.1%（同一平台区），
  // 0.22~0.245 这一整段军威都在 45.7~47.8 之间小幅摆动，0.25 才跨阈值跳到 58.6%。
  // 2026-11-27 三次复核（极化设计标准上线后）：pairwise 口径下军威 42.7% 跌破 44 下限，0.235→0.244
  // 抬回 44.6%；0.245 与 0.243 差异在骰子噪声内（pairwise 不支持 REPEAT，单轮判定不可靠，
  // 最终以 balance_sim REPEAT=8 × perMatchup=200 = 19200 局/阵营验收）。0.244 离断崖 0.25 留 0.006 余量。
  MORALE_SCALE_RATE: 0.244,
  DECK_MIN: 5,           // deck builder constraints（0 费卡下限：卡组最少 5 张）
  DECK_MAX: 30,
  ZERO_COST_MAX: 15,     // 单张 0 费卡在卡组中的最多重复数（原上限 2，现放宽到 15）
};

// ============================================================================
// VANILLA STATS MODE (还原原版《Inscryption》数值 · 近似覆盖)
// 仅对有确凿原版数值出处、且本作明确同名/同型致敬的卡覆盖 atk/hp；
// 印记仅在本作存在与原版直接对应的实现时才覆盖（death_touch ↔ Touch of Death、
// double_strike ↔ Double Strike）。费用、costType、bloodValue(献祭1单位=2血)、
// 六阵营召唤机制一律沿用本作，故为「近似覆盖」而非完整 Act 1 复刻。
// 数值来源：Inscryption Act 1 卡表（灰机wiki Data:Card data.tabx / Fextralife /
// FictionUnits 卡费对照表）；dire_wolf、raccoon 出自 Kaycee's Mod。
// 只在 rules.vanillaStats=true 时由 engine.instantiate 应用，默认路径零影响。
// ============================================================================
export const VANILLA_STATS = {
  squirrel:  { atk: 0, hp: 1 },                             // 松鼠 0/1（本作已一致）
  stoat:     { atk: 1, hp: 3 },                             // 白鼬 1/3（本作 2/1）
  adder:     { atk: 1, hp: 1, sigils: ['death_touch'] },    // 蝰蛇 1/1 死神之触（本作 1/2 毒触）
  wolf:      { atk: 3, hp: 2 },                             // 狼 3/2（本作 2/2）
  bullfrog:  { atk: 1, hp: 2 },                             // 牛蛙 1/2（本作 3/2；原版「挡飞行」本作无对应印记）
  vulture:   { atk: 3, hp: 3 },                             // 秃鹫 3/3 空袭（本作 3/1）
  bear:      { atk: 4, hp: 6 },                             // 灰熊 4/6（本作 4/3）
  dire_wolf: { atk: 2, hp: 5, sigils: ['double_strike'] },  // 恐狼 2/5 双击（Kaycee's；本作 3/2 头狼）
  raccoon:   { atk: 1, hp: 1 },                             // 浣熊 1/1（Kaycee's；本作 2/1 断尾）
};
export const VANILLA_STATS_DESC =
  '致敬原版《Inscryption》的 9 张卡（松鼠/白鼬/蝰蛇/狼/牛蛙/秃鹫/熊/恐狼/浣熊）攻、血、对应印记对齐原版；' +
  '费用与本作六阵营召唤机制保持不变（献祭 1 单位 = 2 血），故为数值近似覆盖，非完整复刻。';

// ============================================================================
// CUSTOM MATCH RULES (自定义房间规则)
// A per-game "rules" object travels inside the game state, so both LAN peers
// and the renderer always agree on lanes / win target / draw count / deck scope.
// ============================================================================
export const RULE_OPTIONS = {
  lanes:       [3, 4, 5, 6, 7],            // board size (columns per side)
  winMode:     ['difference', 'absolute'],// 胜利方式：分数差 / 累计分数
  drawPerTurn: [1, 2, 3],                  // cards drawn at the start of each turn
  deckScope:   ['all', 'blood', 'bone', 'energy', 'mox', 'sand', 'morale'], // deck restriction
  vanillaStats: [false, true],            // 数值体系：本作平衡数值 / 原版 Inscryption 数值近似覆盖
};
// 胜利目标可自定义的上限（防止异常数值）。
export const WIN_SCALE_CAP = 200;
// 不同胜利方式提供不同的预设目标分；累计分数（absolute）模式允许更高的自定义数值。
export function winScaleOptions(mode) {
  return mode === 'absolute'
    ? [10, 15, 20, 30, 40, 50, 75, 100]
    : [3, 4, 5, 6, 8, 10, 12];
}
export const DEFAULT_RULES = { lanes: 4, winMode: 'difference', winScale: 5, drawPerTurn: 1, deckScope: 'all', vanillaStats: false };

// 胜利方式的默认目标分（可在规则面板自定义）。
export function defaultWinScaleFor(mode) { return mode === 'absolute' ? 10 : 5; }
export function winModeName(m) { return m === 'absolute' ? '累计分数' : '分数差'; }
export function winModeDesc(m) {
  return m === 'absolute'
    ? '双方各自累计「未阻挡攻击」分数，先达到目标分者获胜。'
    : '比拼双方分数差，先拉开到目标分差者获胜（拉锯更激烈，适合快节奏对局）。';
}

export const SCOPE_NAMES = { all: '不限阵营', blood: '仅血肉', bone: '仅骸骨', energy: '仅能量', mox: '仅魔石' };

// ============================================================================
// RANKED LADDER (排位赛)
// 6 阶（一阶最低 → 六阶最高），每阶分 下/中/上 三个小阶，共 18 个段位。
// 最高段位 = 六阶·上。胜 +晋级分，负 −晋级分；满 DIV_PROMOTE 升上一小阶、
// 归零则降下一小阶。仅限 PVP（同屏双人对战）。
// ============================================================================
export const RANK = {
  TIERS: 6,
  DIVS: 3,                       // 每阶 3 个小阶：下(0) / 中(1) / 上(2)
  DIVISIONS: ['下', '中', '上'],
  TIER_NAMES: ['', '一阶', '二阶', '三阶', '四阶', '五阶', '六阶'], // 索引 1..6
  TIER_COLORS: ['', '#9aa0a8', '#cd7f32', '#c0c0c0', '#e7b53a', '#4fd1c5', '#5aa6ff'],
  POINTS_WIN: 30,               // 每胜一场 +30 晋级分
  POINTS_LOSE: 30,              // 每负一场 −30 晋级分
  DIV_PROMOTE: 100,             // 小阶内满 100 分即晋级
};
export function rankLabel(rank) {
  const tier = Math.min(RANK.TIERS, Math.max(1, (rank && rank.tier) || 1));
  const div = Math.min(RANK.DIVS - 1, Math.max(0, (rank && rank.div) || 0));
  return `${RANK.TIER_NAMES[tier]}·${RANK.DIVISIONS[div]}`;
}
export function rankColor(tier) {
  tier = Math.min(RANK.TIERS, Math.max(1, tier || 1));
  return RANK.TIER_COLORS[tier];
}
export function rankIndex(rank) {
  const tier = Math.min(RANK.TIERS, Math.max(1, (rank && rank.tier) || 1));
  const div = Math.min(RANK.DIVS - 1, Math.max(0, (rank && rank.div) || 0));
  return (tier - 1) * RANK.DIVS + div; // 0 = 一阶·下 … 17 = 六阶·上
}
export function rankFromIndex(i) {
  i = Math.min(RANK.TIERS * RANK.DIVS - 1, Math.max(0, i | 0));
  return { tier: Math.floor(i / RANK.DIVS) + 1, div: i % RANK.DIVS, points: 0 };
}
export function isTopRank(rank) {
  return (rank && rank.tier >= RANK.TIERS && rank.div >= RANK.DIVS - 1);
}

// Clamp/normalize an arbitrary rules object to legal values (never throws).
export function normalizeRules(r) {
  const src = r && typeof r === 'object' ? r : {};
  const pick = (key, fallback) => {
    const v = Number(src[key]);
    return RULE_OPTIONS[key].includes(v) ? v : fallback;
  };
  const winMode = RULE_OPTIONS.winMode.includes(src.winMode) ? src.winMode : DEFAULT_RULES.winMode;
  // 胜利目标：允许 1~WIN_SCALE_CAP 之间的任意整数自定义（累计分数模式可设很高）。
  const wsRaw = Number(src.winScale);
  const winScale = (Number.isFinite(wsRaw) && Number.isInteger(wsRaw) && wsRaw >= 1 && wsRaw <= WIN_SCALE_CAP)
    ? wsRaw : defaultWinScaleFor(winMode);
  return {
    lanes: pick('lanes', DEFAULT_RULES.lanes),
    winMode,
    winScale,
    drawPerTurn: pick('drawPerTurn', DEFAULT_RULES.drawPerTurn),
    deckScope: RULE_OPTIONS.deckScope.includes(src.deckScope) ? src.deckScope : DEFAULT_RULES.deckScope,
    vanillaStats: src.vanillaStats === true || src.vanillaStats === 'true' || src.vanillaStats === 1,
  };
}

// Which faction a card belongs to, derived from its cost type.
export function factionOfCard(id) {
  const c = CARDS[id];
  if (!c) return null;
  return c.costType === 'gem' ? 'mox' : c.costType; // blood / bone / energy / mox
}

// 是否为「有费卡」：需要付出资源才能召唤，卡组中每张最多 1 份。
//   - 数值费用卡：cost > 0（血肉/骸骨/能量）
//   - 魔石法术卡：costType==='gem' 且需要特定宝石（gemCost 非空）——召唤受魔石限制，视为有费卡
// 真正的 0 费免费卡（cost===0 且无宝石要求，如魔石生物）才允许重复（上限 ZERO_COST_MAX）。
export function isCostedCard(id) {
  const c = CARDS[id];
  if (!c) return false;
  if (c.cost > 0) return true;
  if (c.costType === 'gem') return (c.gemCost || []).length > 0; // 需要特定魔石才能召唤
  return false;
}

// Does every card in `deck` satisfy the room's deck scope?
export function deckMatchesScope(deck, scope) {
  if (!scope || scope === 'all') return true;
  return (deck || []).every((id) => factionOfCard(id) === scope);
}

// Human-readable one-line summary, e.g. "场地5列 · 胜利·分数差5分 · 抽2张/轮 · 仅骸骨".
export function rulesSummary(r) {
  const rules = normalizeRules(r);
  const parts = [`场地${rules.lanes}列`, `胜利·${winModeName(rules.winMode)}${rules.winScale}分`, `抽${rules.drawPerTurn}张/轮`];
  if (rules.deckScope !== 'all') parts.push(SCOPE_NAMES[rules.deckScope]);
  if (rules.vanillaStats) parts.push('原版数值');
  return parts.join(' · ');
}

// Gem (魔石) colors for the Mox faction. A Mox creature on the board provides
// its color; Wizard cards require the matching gem(s) *present on the board*
// to be summoned (gems are a board-presence resource, not consumed on cast).
export const GEMS = {
  orange: { name: '橙', color: '#e67e22' },
  green:  { name: '绿', color: '#27ae60' },
  blue:   { name: '蓝', color: '#2980b9' },
};

// Sigil (ability) metadata. Codes used by CARDS below.
export const SIGILS = {
  airborne:      { name: '飞行', desc: '可越过地面阻挡直接攻击天平；仅能被飞行单位阻挡。' },
  double_strike:{ name: '连击', desc: '每次攻击造成两次伤害（攻击天平时也翻倍）。' },
  poison_touch:  { name: '毒触', desc: '攻击时额外造成 1 点伤害。' },
  sharp_quills:  { name: '尖刺', desc: '被攻击时，攻击它的单位受到 1 点伤害。' },
  undying:       { name: '不死', desc: '首次死亡时返回手牌，而非进入弃牌堆。' },
  loose_tail:    { name: '断尾', desc: '死亡时，随机获得一只松鼠到手牌。' },
  pack:          { name: '头狼', desc: '使相邻友方单位的攻击力 +1。' },
  burrower:      { name: '掘洞', desc: '可在己方空列之间移动（预留特性）。' },
  brittle:       { name: '易碎', desc: '攻击一次后立即死亡（碎裂）。' },
  death_touch:   { name: '致死', desc: '造成的任何伤害都会直接杀死目标（无视剩余生命）。' },
  armored:       { name: '厚甲', desc: '受到的伤害 −1（最低为 0）。' },
  frenzy:        { name: '狂热', desc: '每回合开始攻击力 +1（封顶 6）。越拖越凶。' },
  regen:         { name: '回复', desc: '每回合开始恢复 1 点生命（不超过上限）。持久消耗战核心。' },
};

// costType: 'blood' | 'bone' | 'energy' | 'gem'
//   - blood  阵营：献祭生物换血肉，花血肉召唤
//   - bone   阵营：生物死亡积累骸骨，花骸骨召唤
//   - energy 阵营：每回合稳定回能量
//   - mox    阵营：魔石体系。场上每有一只「魔石生物」即提供一种颜色的魔石（橙/绿/蓝），
//                  法术(Wizard)卡 costType='gem'，需场上存在对应颜色的魔石才能召唤
//                  （魔石生物一旦死亡，就失去该颜色的魔石）。魔石生物本身免费(0费)。
// bloodValue: how much blood a sacrifice of this creature yields (universal sacrifice currency)
export const CARDS = {
  // ===================== BLOOD（血肉）=====================
  // 0 费真·免费卡（零投入即可打出）：不应具备攻击，定位为铺场/祭品炮灰。
  // 注意：骸骨阵营的 0 费卡（bone_pup）豁免——其"费用"由死亡产骸骨偿还；
  // 魔石法术卡虽 cost:0，但需场上对应魔石才能召唤，并非免费，亦不受影响。
  squirrel:    { name: '松鼠',   atk: 0, hp: 1, cost: 0, costType: 'blood', sigils: [],                 bloodValue: 2, color: '#8a5a2b', glyph: '鼠' },
  stoat:       { name: '白鼬',   atk: 2, hp: 1, cost: 1, costType: 'blood', sigils: [],                 bloodValue: 2, color: '#d9d2c5', glyph: '鼬' },
  raven:       { name: '乌鸦',   atk: 1, hp: 1, cost: 1, costType: 'blood', sigils: ['airborne'],       bloodValue: 2, color: '#2b2b3a', glyph: '鸦' },
  mole:        { name: '鼹鼠',   atk: 1, hp: 1, cost: 1, costType: 'blood', sigils: ['undying'],        bloodValue: 2, color: '#5b4636', glyph: '鼹' },
  beaver:      { name: '河狸',   atk: 2, hp: 1, cost: 1, costType: 'blood', sigils: [],                 bloodValue: 2, color: '#6b4f2a', glyph: '狸' },
  adder:       { name: '蝰蛇',   atk: 1, hp: 2, cost: 1, costType: 'blood', sigils: ['poison_touch'],  bloodValue: 2, color: '#3b6b3b', glyph: '蛇' },
  raccoon:     { name: '浣熊',   atk: 2, hp: 1, cost: 1, costType: 'blood', sigils: ['loose_tail'],    bloodValue: 2, color: '#7a6a55', glyph: '浣' },
  opossum:     { name: '负鼠',   atk: 2, hp: 2, cost: 2, costType: 'blood', sigils: [],                 bloodValue: 2, color: '#7a6a55', glyph: '负' },
  wolf:        { name: '狼',     atk: 2, hp: 2, cost: 2, costType: 'blood', sigils: [],                 bloodValue: 2, color: '#6e6e6e', glyph: '狼' },
  bullfrog:    { name: '牛蛙',   atk: 3, hp: 2, cost: 2, costType: 'blood', sigils: [],                 bloodValue: 2, color: '#4a7a3a', glyph: '蛙' },
  vulture:     { name: '秃鹫',   atk: 3, hp: 1, cost: 2, costType: 'blood', sigils: ['airborne'],       bloodValue: 2, color: '#4a3a2a', glyph: '鹫' },
  cougar:      { name: '美洲狮', atk: 2, hp: 2, cost: 3, costType: 'blood', sigils: ['double_strike'],  bloodValue: 2, color: '#9a8a6a', glyph: '狮' },
  dire_wolf:   { name: '恐狼',   atk: 3, hp: 2, cost: 3, costType: 'blood', sigils: ['pack'],           bloodValue: 2, color: '#4a4a55', glyph: '恐' },
  hound:       { name: '猎犬',   atk: 3, hp: 3, cost: 3, costType: 'blood', sigils: [],                 bloodValue: 2, color: '#8a6a3a', glyph: '犬' },
  skunk:       { name: '臭鼬',   atk: 1, hp: 2, cost: 1, costType: 'blood', sigils: ['brittle'],        bloodValue: 2, color: '#2b2b2b', glyph: '臭' },
  great_white: { name: '大白鲨', atk: 3, hp: 2, cost: 3, costType: 'blood', sigils: ['sharp_quills'],   bloodValue: 2, color: '#c8d6e0', glyph: '鲨' },
  warthog:     { name: '疣猪',   atk: 3, hp: 2, cost: 3, costType: 'blood', sigils: [],                 bloodValue: 2, color: '#9a7a5a', glyph: '猪' },
  bear:        { name: '巨熊',   atk: 4, hp: 3, cost: 4, costType: 'blood', sigils: [],                 bloodValue: 2, color: '#5a4636', glyph: '熊' },
  wolf_cub:    { name: '狼崽',   atk: 2, hp: 1, cost: 1, costType: 'blood', sigils: [],                 bloodValue: 2, color: '#8a8a8a', glyph: '崽' },

  // 新增：印记演示卡（通用级，便于快速试玩）
  viper_king:  { name: '蝰王',   atk: 2, hp: 2, cost: 3, costType: 'blood', sigils: ['death_touch'],     bloodValue: 2, color: '#5a2a2a', glyph: '蝰' },

  // 新增普通卡（丰富卡池，配合"有费卡不可重复"规则提供更多可选单位）
  field_mouse: { name: '田鼠', atk: 2, hp: 1, cost: 1, costType: 'blood', sigils: [],                 bloodValue: 2, color: '#9a8a6a', glyph: '田' },
  toad:        { name: '蟾蜍', atk: 2, hp: 2, cost: 1, costType: 'blood', sigils: [],                 bloodValue: 2, color: '#4a7a3a', glyph: '蟾' },
  shrew:       { name: '鼩鼱', atk: 1, hp: 1, cost: 1, costType: 'blood', sigils: ['undying'],        bloodValue: 2, color: '#7a6a55', glyph: '鼩' },
  hawk:        { name: '苍鹰', atk: 1, hp: 2, cost: 1, costType: 'blood', sigils: ['airborne'],       bloodValue: 2, color: '#5a6a7a', glyph: '鹰' },
  ferret:      { name: '雪貂', atk: 2, hp: 2, cost: 2, costType: 'blood', sigils: [],                 bloodValue: 2, color: '#b8a890', glyph: '貂' },

  // 新增：印记演示卡（狂热 / 回复）
  warg:        { name: '战狼',   atk: 2, hp: 2, cost: 2, costType: 'blood', sigils: ['frenzy'],        bloodValue: 2, color: '#9a5a3a', glyph: '战' },
  rat_king:    { name: '鼠王',   atk: 1, hp: 3, cost: 2, costType: 'blood', sigils: ['regen'],         bloodValue: 2, color: '#8a7a6a', glyph: '王' },
  // 2026-11-01 修复重复 id：本卡原 id 为 `berserker`，与军威阵营的 `berserker`（狂战士 3 费 2/2）在
  // 同一对象字面量里撞键——后者字面位置靠后、静默覆盖了本卡，导致血肉阵营一直从血池里拿到一张
  // costType='morale' 的军威卡。现改名 `blood_berserker` 并同步 FACTIONS.blood 引用与稀有度表；
  // 军威那张保留 `berserker` 不变，因此运行时与既有存档（localStorage 里存的是 id 数组）行为不变。
  blood_berserker: { name: '血怒武士', atk: 3, hp: 2, cost: 3, costType: 'blood', sigils: ['frenzy','double_strike'], bloodValue: 2, color: '#b5241f', glyph: '怒' },

  // [daily 2026-08-09] 重甲獾
  armored_badger: { name: '重甲獾', atk: 2, hp: 1, cost: 2, costType: 'blood', sigils: ['armored'],        bloodValue: 2, color: '#6b5a4a', glyph: '獾' },

  // [daily 2026-08-12] 刺猬
  hedgehog:    { name: '刺猬', atk: 2, hp: 2, cost: 2, costType: 'blood', sigils: ['sharp_quills'],  bloodValue: 2, color: '#7a5a3a', glyph: '猬' },

  // [daily 2026-08-14] 豪猪
  porcupine:   { name: '豪猪', atk: 2, hp: 1, cost: 1, costType: 'blood', sigils: ['sharp_quills'],  bloodValue: 2, color: '#7a5a3a', glyph: '豪' },

  // [daily 2026-08-15] 水獭
  otter:       { name: '水獭', atk: 2, hp: 2, cost: 2, costType: 'blood', sigils: ['undying'],        bloodValue: 2, color: '#6b4f3a', glyph: '獭' },

  // [daily 2026-09-05] 火蝾螈
  fire_salamander: { name: '火蝾螈', atk: 1, hp: 1, cost: 1, costType: 'blood', sigils: ['regen'],         bloodValue: 2, color: '#c84a2a', glyph: '蝾' },

  // [daily 2026-08-31] 穿山甲（补跑；血肉首张「厚甲+尖刺」双防印记：低攻铁壁，磨血反伤）
  pangolin: { name: '穿山甲', atk: 1, hp: 2, cost: 2, costType: 'blood', sigils: ['armored','sharp_quills'], bloodValue: 2, color: '#8a7a5a', glyph: '鳞' },

  // [daily 2026-09-01] 巨鳄（补跑；4 费素白大怪，贴线 4/4 对齐装甲野牛）
  giant_croc: { name: '巨鳄', atk: 4, hp: 4, cost: 4, costType: 'blood', sigils: [], bloodValue: 2, color: '#5a7a5a', glyph: '鳄' },

  // [daily 2026-09-03] 灰獴（补跑；1 费毒触小猎手，1/1 略弱于蝰蛇的 1/2）
  mongoose: { name: '灰獴', atk: 1, hp: 1, cost: 1, costType: 'blood', sigils: ['poison_touch'], bloodValue: 2, color: '#a89a6a', glyph: '獴' },

  // [daily 2026-09-04] 鸢（补跑；2 费飞行 2/1，介于秃鹫与苍鹰之间）
  kite: { name: '鸢', atk: 2, hp: 1, cost: 2, costType: 'blood', sigils: ['airborne'], bloodValue: 2, color: '#7a6a5a', glyph: '鸢' },

  // [daily 2026-09-06] 群首（2 费头狼：2/2 换相邻 +1 攻，血肉阵营首张「pack」印记）
  pack_leader: { name: '群首', atk: 2, hp: 2, cost: 2, costType: 'blood', sigils: ['pack'], bloodValue: 2, color: '#7a5a3a', glyph: '首' },

  // [daily 2026-09-07] 血牙豕（补跑；3 费群居 3/3，血肉阵营中坚，与恐狼同费多 1 血）
  blood_boar: { name: '血牙豕', atk: 3, hp: 3, cost: 3, costType: 'blood', sigils: ['pack'], bloodValue: 2, color: '#8a4a3a', glyph: '豕' },

  // [daily 2026-09-09] 血翼蝠（补跑；2 费飞行 2/2，秃鹫 3/1 与苍鹰 1/2 之间取中）
  blood_bat: { name: '血翼蝠', atk: 2, hp: 2, cost: 2, costType: 'blood', sigils: ['airborne'], bloodValue: 2, color: '#6a3a4a', glyph: '翼' },

  // [daily 2026-09-11] 刺毛鼠（补跑；1 费尖刺 1/2，廉价挡位兼反伤）
  bristle_rat: { name: '刺毛鼠', atk: 1, hp: 2, cost: 1, costType: 'blood', sigils: ['sharp_quills'], bloodValue: 2, color: '#8a7a5a', glyph: '毛' },

  // [daily 2026-09-12] 血鹿（2 费 2/3 血量型，血肉阵营补一张无印记稳牌）
  sanguine_fawn: { name: '血鹿', atk: 2, hp: 3, cost: 2, costType: 'blood', sigils: [], bloodValue: 2, color: '#8a5a3a', glyph: '鹿' },
  // [daily 2026-09-14] 血角牛（3 费 3/2 厚甲冲锋，血肉阵营首张 armored 中费）
  gore_ox: { name: '血角牛', atk: 3, hp: 2, cost: 3, costType: 'blood', sigils: ['armored'], bloodValue: 2, color: '#7a4a2a', glyph: '角' },
  // [daily 2026-09-16] 血蛭（1 费 1/2 回复，比火蝾螈多 1 血的廉价回复祭品）
  blood_leech: { name: '血蛭', atk: 1, hp: 2, cost: 1, costType: 'blood', sigils: ['regen'], bloodValue: 2, color: '#6a3a4a', glyph: '蛭' },
  // [daily 2026-09-18] 髓魔（4 费 3/4 厚甲，血肉阵营高费坦克位）
  marrow_fiend: { name: '髓魔', atk: 5, hp: 5, cost: 4, costType: 'blood', sigils: ['armored'], bloodValue: 2, color: '#5a3a2a', glyph: '髓' },
  // [daily 2026-09-20] 棘鬃豕（2 费 2/3 尖刺反伤，刺猬的血量上位版）
  spinemane: { name: '棘鬃豕', atk: 3, hp: 3, cost: 2, costType: 'blood', sigils: ['sharp_quills'], bloodValue: 2, color: '#7a5a2a', glyph: '鬃' },
  // [daily 2026-09-22] 血鹫（3 费 3/2 飞行，秃鹫的成年版）
  blood_vulture: { name: '血鹫', atk: 3, hp: 2, cost: 3, costType: 'blood', sigils: ['airborne'], bloodValue: 2, color: '#6a2a2a', glyph: '鹗' },

  // [daily 2026-09-25] 赤狐（1 费 2/1 断尾，血肉阵营廉价骚扰位）
  red_fox: { name: '赤狐', atk: 2, hp: 1, cost: 1, costType: 'blood', sigils: ['loose_tail'], bloodValue: 2, color: '#a5582b', glyph: '赤' },
  // [daily 2026-09-27] 血枭（2 费 2/1 飞行，秃鹫的低攻变体）
  blood_owl: { name: '血枭', atk: 2, hp: 1, cost: 2, costType: 'blood', sigils: ['airborne'], bloodValue: 2, color: '#6b4f2a', glyph: '鸮' },
  // [daily 2026-09-29] 蛮荒巨蜥（3 费 2/4 厚甲，血肉阵营中费减伤墙）
  wild_lizard: { name: '蛮荒巨蜥', atk: 2, hp: 4, cost: 3, costType: 'blood', sigils: ['armored'], bloodValue: 2, color: '#3b6b3b', glyph: '蛮' },
  // [daily 2026-10-01] 血月巨狼（4 费 5/4 狂热，血肉阵营高费推天平位）
  bloodmoon_wolf: { name: '血月巨狼', atk: 4, hp: 4, cost: 4, costType: 'blood', sigils: ['frenzy'], bloodValue: 2, color: '#2b2b3a', glyph: '月' },

  // [daily 2026-10-03] 獠牙兽（3 费 3/3 连击，血肉阵营中费连击打手。原本是为补 `berserker`
  // 被同名键覆盖后的空缺而加；2026-11-01 撞键已修复为 blood_berserker，本卡按既有平衡保留不撤）
  tusk_beast: { name: '獠牙兽', atk: 3, hp: 3, cost: 3, costType: 'blood', sigils: ['double_strike'], bloodValue: 2, color: '#9a3a2a', glyph: '獠' },

  // [daily 2026-10-05] 疾风猞（2 费 2/3 飞行，血肉阵营首张 2/3 飞行挡位）
  gale_lynx: { name: '疾风猞', atk: 2, hp: 3, cost: 2, costType: 'blood', sigils: ['airborne'], bloodValue: 2, color: '#7a8a9a', glyph: '猞' },
  // [daily 2026-10-06] 铁背豕（4 费 3/4 厚甲，血肉阵营高费减伤墙）
  ironback_boar: { name: '铁背豕', atk: 3, hp: 4, cost: 4, costType: 'blood', sigils: ['armored'], bloodValue: 2, color: '#6a5a4a', glyph: '背' },

  // [daily 2026-10-13] 貉犬（2 费 2/3 头狼，血肉阵营群聚增益位）
  civet_dog: { name: '貉犬', atk: 2, hp: 3, cost: 2, costType: 'blood', sigils: ['pack'], bloodValue: 2, color: '#8a5a3a', glyph: '貉' },
  // [daily 2026-10-14] 麂兽（2 费 2/3 回复，血肉阵营续航型中位）
  muntjac: { name: '麂兽', atk: 2, hp: 3, cost: 2, costType: 'blood', sigils: ['regen'], bloodValue: 2, color: '#8a5a3a', glyph: '麂' },
  // [daily 2026-10-15] 狍鹿（3 费 3/3 厚甲，血肉阵营中费减伤墙）
  roe_deer: { name: '狍鹿', atk: 3, hp: 3, cost: 3, costType: 'blood', sigils: ['armored'], bloodValue: 2, color: '#7a4a2a', glyph: '狍' },
  // [daily 2026-10-09] 狂蹄兽（3 费 3/2 狂热，血肉阵营中费滚雪球位）
  frenzy_hoof: { name: '狂蹄兽', atk: 3, hp: 2, cost: 3, costType: 'blood', sigils: ['frenzy'], bloodValue: 2, color: '#a55a2a', glyph: '蹄' },

  // [daily 2026-10-17] 毒蝮（1 费 2/1 毒触，血肉阵营廉价毒打手，蝰蛇的攻击向变体）
  venom_viper: { name: '毒蝮', atk: 2, hp: 1, cost: 1, costType: 'blood', sigils: ['poison_touch'], bloodValue: 2, color: '#3b6b3b', glyph: '蝮' },

  // [daily 2026-10-20] 林獐（1 费 2/2 不死，血肉阵营廉价续航祭品）
  forest_zhang: { name: '林獐', atk: 2, hp: 2, cost: 1, costType: 'blood', sigils: ['undying'], bloodValue: 2, color: '#8a6a4a', glyph: '獐' },
  // [daily 2026-10-21] 血爪豺（3 费 3/2 连击，血肉阵营中费连击打手）
  blood_jackal: { name: '血爪豺', atk: 3, hp: 2, cost: 3, costType: 'blood', sigils: ['double_strike'], bloodValue: 2, color: '#9a4a2a', glyph: '豺' },
  // [daily 2026-10-22] 羚甲兽（2 费 3/3 厚甲，血肉阵营中费减伤墙）
  shield_antelope: { name: '羚甲兽', atk: 3, hp: 3, cost: 2, costType: 'blood', sigils: ['armored'], bloodValue: 2, color: '#7a5a3a', glyph: '羚' },
  // [daily 2026-10-24] 遁狼（2 费 3/2 断尾，血肉阵营廉价逃生位，贴线 bullfrog 3/2）
  evade_wolf: { name: '遁狼', atk: 3, hp: 2, cost: 2, costType: 'blood', sigils: ['loose_tail'], bloodValue: 2, color: '#8a4a3a', glyph: '遁' },
  // [daily 2026-10-25] 血燕（1 费 2/2 飞行，血肉阵营廉价飞行骚扰位，贴线 viper 攻击向变体的飞行版）
  blood_swallow: { name: '血燕', atk: 2, hp: 2, cost: 1, costType: 'blood', sigils: ['airborne'], bloodValue: 2, color: '#9a3a3a', glyph: '燕' },
  // [daily 2026-10-18] 石山羊（1 费 1/3 白板，血肉阵营廉价挡位，血鹿的低费防御变体）
  mountain_goat: { name: '石山羊', atk: 1, hp: 3, cost: 1, costType: 'blood', sigils: [], bloodValue: 2, color: '#8a8a7a', glyph: '羊' },

  // [daily 2026-10-28] 血润兽（3 费 3/3 回复，血肉阵营续航铁卫）
  sanguine_ox: { name: '血润兽', atk: 3, hp: 3, cost: 3, costType: 'blood', sigils: ['regen'], bloodValue: 2, color: '#9a4a2a', glyph: '润' },
  // [daily 2026-10-29] 原羚（2 费 3/3 群聚，血肉阵营中费增益位）
  plains_antelope: { name: '原羚', atk: 3, hp: 3, cost: 2, costType: 'blood', sigils: ['pack'], bloodValue: 2, color: '#7a5a3a', glyph: '原' },
  // [daily 2026-10-30] 铁兕（4 费 5/4 厚甲，血肉阵营高费推天平位）
  iron_si: { name: '铁兕', atk: 4, hp: 4, cost: 4, costType: 'blood', sigils: ['armored'], bloodValue: 2, color: '#5a3a2a', glyph: '兕' },

  // [daily 2026-10-31] 瘟犬（2 费 2/3 毒触，血肉阵营带毒防守位，毒触与献祭体系契合）
  plague_hound: { name: '瘟犬', atk: 2, hp: 3, cost: 2, costType: 'blood', sigils: ['poison_touch'], bloodValue: 2, color: '#8a3a2a', glyph: '瘟' },

  // [daily 2026-11-01] 棘刺野猪（3 费 3/4 尖刺，血肉阵营中费反伤墙，贴线 wild_lizard 减伤位但换尖刺）
  thornback_boar: { name: '棘刺野猪', atk: 3, hp: 4, cost: 3, costType: 'blood', sigils: ['sharp_quills'], bloodValue: 2, color: '#7a5a3a', glyph: '彘' },

  // [daily 2026-11-02] 赤鬃狼（1 费 2/2 狂热，血肉阵营廉价滚雪球打手，贴线 spark_hound 1费2/2狂热先例）
  crimson_mane: { name: '赤鬃狼', atk: 2, hp: 2, cost: 1, costType: 'blood', sigils: ['frenzy'], bloodValue: 2, color: '#a03a2a', glyph: '鬣' },

  // [daily 2026-11-04] 赤纹虎（2 费 3/3 断尾，血肉阵营中费逃生打手，贴线 crimson_mane 的攻击向升格版：更稳的身材换断尾脱险）
  sanguine_tiger: { name: '赤纹虎', atk: 3, hp: 3, cost: 2, costType: 'blood', sigils: ['loose_tail'], bloodValue: 2, color: '#a8402a', glyph: '虎' },

  // [daily 2026-11-05] 针毛猪（2 费 3/3 尖刺，血肉阵营中费反伤墙，贴线豪猪/刺毛鼠的攻击向升格版：把尖刺从 1 费廉价位提到中费稳身材）
  quill_boar: { name: '针毛猪', atk: 3, hp: 3, cost: 3, costType: 'blood', sigils: ['sharp_quills'], bloodValue: 2, color: '#8a5a2b', glyph: '麑' },

  // [daily 2026-11-06] 血棘兽（4 费 5/4 尖刺，血肉阵营高费反伤终结位，贴线「费4→5/4」，与髓魔 5/5 厚甲互换一格身板换尖刺）
  blood_thorn_beast: { name: '血棘兽', atk: 5, hp: 4, cost: 4, costType: 'blood', sigils: ['sharp_quills'], bloodValue: 2, color: '#7a3a2a', glyph: '犄' },

  // [daily 2026-11-08] 血虬（3 费 3/4 白板，血肉阵营高费坦克位，贴线「费3→3/4」曲线顶端，给一张能站住推天平的厚身中坚）
  blood_qiu: { name: '血虬', atk: 3, hp: 4, cost: 3, costType: 'blood', sigils: [], bloodValue: 2, color: '#9a4a2a', glyph: '虬' },

  // [daily 2026-11-10] 炎狼（1 费 2/2 飞行，血肉阵营廉价值场飞行骚扰，贴线 raven 1费1/1飞行与 hawk 1费1/2飞行的攻击升格版：更稳的身材换飞行压制）
  flame_wolf: { name: '炎狼', atk: 2, hp: 2, cost: 1, costType: 'blood', sigils: ['airborne'], bloodValue: 2, color: '#a8402a', glyph: '炎' },

  // [daily 2026-11-12] 刺脊豕（2 费 3/3 尖刺，血肉阵营中费反伤墙，贴线 quill_boar 3费3/3尖刺的下调费版：把反伤位提前到 2 费）
  spine_ridge_boar: { name: '刺脊豕', atk: 3, hp: 3, cost: 2, costType: 'blood', sigils: ['sharp_quills'], bloodValue: 2, color: '#8a5a2b', glyph: '脊' },

  // [daily 2026-11-13] 铁鳞兽（3 费 3/4 厚甲，血肉阵营中费铁壁坦克，贴线「费3→3/4」曲线，给一张能站住推天平的厚身中坚）
  iron_scale_beast: { name: '铁鳞兽', atk: 3, hp: 4, cost: 3, costType: 'blood', sigils: ['armored'], bloodValue: 2, color: '#7a5a2a', glyph: '麟' },

  // [daily 2026-11-14] 赤翼鹫（2 费 3/2 飞行，血肉阵营中费空中压制位，贴线「费2→3/hp2」曲线：用 1 血换飞行，补血肉中费段的越界直击手段）
  crimson_wing_roc: { name: '赤翼鹫', atk: 3, hp: 2, cost: 2, costType: 'blood', sigils: ['airborne'], bloodValue: 2, color: '#a8402a', glyph: '翎' },

  // [daily 2026-11-17] 燧鬣狼（2 费 3/2 狂热，血肉阵营中费滚雪球打手，贴线「费2→3/hp2-4」：用 1 血换狂热，靠留场每回合 +1 攻吃满压制）
  rend_mane_wolf: { name: '燧鬣狼', atk: 3, hp: 2, cost: 2, costType: 'blood', sigils: ['frenzy'], bloodValue: 2, color: '#a8402a', glyph: '燧' },

  // [daily 2026-11-18] 血堞兽（4 费 5/4 厚甲，血肉阵营高费终结位，贴线 blood_thorn_beast 5/4 的同身板换印记：尖刺换厚甲，做推天平的硬身板）
  blood_rampart_beast: { name: '血堞兽', atk: 5, hp: 4, cost: 4, costType: 'blood', sigils: ['armored'], bloodValue: 2, color: '#7a3a2a', glyph: '堞' },

  // [daily 2026-11-19] 赤麋兽（1 费 2/2 白板，血肉阵营廉价铺场位，贴线「费1→2/hp1-3」顶端：2 费 3/2 之下的稳定 2 血开局身板）
  blood_elk: { name: '赤麋兽', atk: 2, hp: 2, cost: 1, costType: 'blood', sigils: [], bloodValue: 2, color: '#9a4a2a', glyph: '麋' },

  // [daily 2026-11-21] 血垒兽（2 费 2/4 白板，血肉阵营中费肉盾位，贴线「费2→atk3/hp2-4」的防守向偏置：用 1 攻换 2 血；血肉已是最强阵营，故只给低攻高压的保守身板）
  blood_bulwark_beast: { name: '血垒兽', atk: 2, hp: 4, cost: 2, costType: 'blood', sigils: [], bloodValue: 2, color: '#8a3a2a', glyph: '垒' },

  // [daily 2026-11-24] 燔角兽（4 费 4/4 狂热，血肉阵营高费滚攻位，贴线「费4→5/4」之下取保守身板：血肉已是最强阵营，故用 4 攻换 1 点身材、把收益押在留场后的每回合 +1 攻）
  blaze_antler: { name: '燔角兽', atk: 4, hp: 4, cost: 4, costType: 'blood', sigils: ['frenzy'], bloodValue: 2, color: '#a8402a', glyph: '燔' },

  // [daily 2026-11-25] 血疣蜥（2 费 2/3 回复，血肉阵营中费续航位，贴线「费2→atk3/hp2-4」的防守向偏置：用 1 攻换 1 血与回复；血肉已是最强阵营，故取保守身板）
  blood_wart_newt: { name: '血疣蜥', atk: 2, hp: 3, cost: 2, costType: 'blood', sigils: ['regen'], bloodValue: 2, color: '#8a4a3a', glyph: '疣' },

  // [daily 2026-11-27] 泥鳝（2 费 3/2 白板，血肉阵营中费打手，贴线「费2→atk3/hp1-2」上沿：血肉偏强，故取不加血的中性身材）
  blood_mire_eel: { name: '泥鳝', atk: 3, hp: 2, cost: 2, costType: 'blood', sigils: [], bloodValue: 2, color: '#9a5a3a', glyph: '鳝' },

  // [daily 2026-11-29] 血螭（3 费 3/3 白板，血肉阵营中费均衡打手，贴线「费3→atk3/hp3-4」下沿：血肉已是最强阵营，故取不加血的中性身板、不配进攻印记）
  blood_chi: { name: '血螭', atk: 3, hp: 3, cost: 3, costType: 'blood', sigils: [], bloodValue: 2, color: '#8a5a3a', glyph: '螭' },

  // ===================== BONE（骸骨 · 亡灵墓地主题）=====================
  // 骸骨阵营的 0 费起手牌：免费铺场充当炮灰，死亡后即可积累骸骨（骸骨只从生物死亡获得）。
  bone_pup:    { name: '枯骨幼犬', atk: 1, hp: 1, cost: 0, costType: 'bone', sigils: ['brittle'],        bloodValue: 1, color: '#cfcabc', glyph: '骨' },
  rat:         { name: '瘟疫鼠',   atk: 1, hp: 1, cost: 1, costType: 'bone', sigils: [],                 bloodValue: 1, color: '#9a8a7a', glyph: '鼠' },
  cat:         { name: '墓园妖猫', atk: 1, hp: 1, cost: 1, costType: 'bone', sigils: [],                 bloodValue: 1, color: '#c9a96a', glyph: '猫' },
  spider:      { name: '墓穴蛛',   atk: 1, hp: 1, cost: 1, costType: 'bone', sigils: [],    bloodValue: 1, color: '#4a3a4a', glyph: '蜘' },
  bat:         { name: '骨翼蝠',   atk: 1, hp: 1, cost: 1, costType: 'bone', sigils: ['airborne'],       bloodValue: 1, color: '#3a2b3a', glyph: '蝠' },
  skeleton:    { name: '骷髅武士', atk: 2, hp: 2, cost: 2, costType: 'bone', sigils: [],                 bloodValue: 1, color: '#d8d8d0', glyph: '骷' },
  corpse:      { name: '腐尸',     atk: 1, hp: 3, cost: 2, costType: 'bone', sigils: [],                 bloodValue: 1, color: '#6a7a5a', glyph: '尸' },
  crab:        { name: '尸壳蟹',   atk: 1, hp: 2, cost: 2, costType: 'bone', sigils: ['sharp_quills'],  bloodValue: 1, color: '#c06a4a', glyph: '蟹' },
  scorpion:    { name: '毒骨蝎',   atk: 2, hp: 1, cost: 2, costType: 'bone', sigils: ['poison_touch'],  bloodValue: 1, color: '#a06a2a', glyph: '蝎' },
  zombie:      { name: '还魂僵尸', atk: 1, hp: 1, cost: 2, costType: 'bone', sigils: ['undying'],        bloodValue: 1, color: '#7a8a6a', glyph: '尸' },
  black_widow: { name: '幽冥寡妇', atk: 1, hp: 2, cost: 3, costType: 'bone', sigils: ['poison_touch'],  bloodValue: 1, color: '#2b1b2b', glyph: '蛛' },
  turtle:      { name: '朽甲龟',   atk: 1, hp: 4, cost: 3, costType: 'bone', sigils: [],                 bloodValue: 1, color: '#4a7a6a', glyph: '龟' },
  bone_hound:  { name: '骸骨猎犬', atk: 2, hp: 2, cost: 3, costType: 'bone', sigils: ['pack'],           bloodValue: 1, color: '#cfcabc', glyph: '骸' },
  geck:        { name: '墓行蜥',   atk: 2, hp: 2, cost: 4, costType: 'bone', sigils: [],                 bloodValue: 1, color: '#5a8a4a', glyph: '蜥' },

  // 新增普通卡
  lizard:      { name: '枯骨蜥', atk: 1, hp: 1, cost: 1, costType: 'bone', sigils: [],                 bloodValue: 1, color: '#7a8a5a', glyph: '蜥' },
  snail:       { name: '墓螺',   atk: 1, hp: 2, cost: 1, costType: 'bone', sigils: [],                 bloodValue: 1, color: '#9a8a7a', glyph: '螺' },
  moth:        { name: '尸蛾',   atk: 1, hp: 1, cost: 1, costType: 'bone', sigils: ['airborne'],       bloodValue: 1, color: '#6a5a6a', glyph: '蛾' },
  beetle:      { name: '甲虫',   atk: 1, hp: 2, cost: 1, costType: 'bone', sigils: [],                 bloodValue: 1, color: '#5a6a3a', glyph: '甲' },
  bonesnake:   { name: '骨蛇',   atk: 2, hp: 2, cost: 2, costType: 'bone', sigils: [],                 bloodValue: 1, color: '#8a9a7a', glyph: '蛇' },

  // 新增：印记演示卡（通用级）
  bone_warden: { name: '白骨守卫', atk: 2, hp: 4, cost: 3, costType: 'bone', sigils: ['armored'],        bloodValue: 1, color: '#d8d8d0', glyph: '卫' },

  // [daily 2026-08-09] 墓苔尸
  grave_moss:  { name: '墓苔尸',   atk: 1, hp: 3, cost: 2, costType: 'bone', sigils: ['regen'],          bloodValue: 1, color: '#6a8a5a', glyph: '苔' },

  // [daily 2026-08-12] 冢卫
  tomb_guard: { name: '冢卫',     atk: 1, hp: 3, cost: 2, costType: 'bone', sigils: ['armored'],        bloodValue: 1, color: '#9aa0a8', glyph: '冢' },

  // [daily 2026-08-14] 骨弓手
  bone_archer: { name: '骨弓手', atk: 1, hp: 2, cost: 2, costType: 'bone', sigils: ['airborne'],          bloodValue: 1, color: '#cfcabc', glyph: '弓' },

  // [daily 2026-08-30] 噬魂骨（骸骨阵营首张「致死」印记卡：任何伤害直接斩杀，脆身换血）
  soul_bone:  { name: '噬魂骨', atk: 2, hp: 2, cost: 3, costType: 'bone', sigils: ['death_touch'],         bloodValue: 1, color: '#cfcabc', glyph: '噬' },

  // [daily 2026-09-05] 哀号幽魂
  wailing_spirit: { name: '哀号幽魂', atk: 1, hp: 1, cost: 2, costType: 'bone', sigils: ['double_strike'],    bloodValue: 1, color: '#b8c0d8', glyph: '魂' },

  // [daily 2026-08-31] 食尸鬼（补跑；3 费素白 2/4，墓行军中坚）
  ghoul: { name: '食尸鬼', atk: 2, hp: 4, cost: 3, costType: 'bone', sigils: [], bloodValue: 1, color: '#6a7a6a', glyph: '煞' },

  // [daily 2026-09-02] 掘墓人（补跑；骸骨首张「断尾」：死亡送松鼠=续炮灰+骸骨经济）
  gravedigger: { name: '掘墓人', atk: 2, hp: 2, cost: 3, costType: 'bone', sigils: ['loose_tail'], bloodValue: 1, color: '#7a7a5a', glyph: '掘' },

  // [daily 2026-09-03] 食腐兽（补跑；骸骨首张「狂热」：1 攻起步逐回合滚大，1/3 撑到成长期）
  carrion_beast: { name: '食腐兽', atk: 1, hp: 3, cost: 2, costType: 'bone', sigils: ['frenzy'], bloodValue: 1, color: '#6a7a5a', glyph: '腐' },

  // [daily 2026-09-04] 恐惧骑士（补跑；4 费致死重骑，2/3 比 3 费噬魂骨多 1 血）
  dread_knight: { name: '恐惧骑士', atk: 2, hp: 3, cost: 4, costType: 'bone', sigils: ['death_touch'], bloodValue: 1, color: '#4a3a5a', glyph: '怖' },

  // [daily 2026-09-08] 墓穴熊（补跑；2 费 2/3 素白硬骨，骸骨阵营少见的厚身挡位，补其偏弱胜率）
  crypt_bear: { name: '墓穴熊', atk: 2, hp: 3, cost: 2, costType: 'bone', sigils: [], bloodValue: 1, color: '#8a8a7a', glyph: '穴' }, // [balance 2026-11-27] 2/2→2/3：骸骨前期被时砂压制，厚身挡位补 1 血

  // [daily 2026-09-10] 骨刃武士（补跑；3 费 3/3 素白，骸骨阵营同费最高攻，靠死亡经济补数量）
  bone_blade: { name: '骨刃武士', atk: 2, hp: 3, cost: 3, costType: 'bone', sigils: [], bloodValue: 1, color: '#bfb6a4', glyph: '刃' },

  // [daily 2026-09-12] 骨鸫（1 费 1/2 飞行，骸骨阵营廉价骚扰位）
  bone_thrush: { name: '骨鸫', atk: 1, hp: 1, cost: 1, costType: 'bone', sigils: ['airborne'], bloodValue: 1, color: '#8a8a7a', glyph: '鸫' },
  // [daily 2026-09-14] 地窟怪（2 费 1/3 剧毒，骸骨阵营首张带毒坦克）
  crypt_horror: { name: '地窟怪', atk: 1, hp: 2, cost: 2, costType: 'bone', sigils: ['poison_touch'], bloodValue: 1, color: '#6a5a7a', glyph: '窟' },
  // [daily 2026-09-16] 骸角兽（3 费 2/3 厚甲，骸骨阵营中费减伤位）
  osseous_ox: { name: '骸角兽', atk: 2, hp: 2, cost: 3, costType: 'bone', sigils: ['armored'], bloodValue: 1, color: '#7a7a6a', glyph: '髅' },
  // [daily 2026-09-18] 死炽灵（3 费 2/2 飞行，骸骨阵营首张中费飞行）
  necro_seraph: { name: '死炽灵', atk: 2, hp: 1, cost: 3, costType: 'bone', sigils: ['airborne'], bloodValue: 1, color: '#5a4a6a', glyph: '炽' },
  // [daily 2026-09-20] 骨孳鼠（1 费 1/1 群聚，骸骨阵营廉价铺场增益）
  bone_brood: { name: '骨孳鼠', atk: 1, hp: 1, cost: 1, costType: 'bone', sigils: ['pack'], bloodValue: 1, color: '#8a7a6a', glyph: '孳' },
  // [daily 2026-09-22] 织骨者（3 费 1/3 尖刺，尸壳蟹的血量上位版）
  crypt_weaver: { name: '织骨者', atk: 1, hp: 2, cost: 3, costType: 'bone', sigils: ['sharp_quills'], bloodValue: 1, color: '#6a6a5a', glyph: '织' },
  // [daily 2026-09-24] 巨冢像（4 费 3/4 白板巨物，骸骨阵营高费收尾位）
  tomb_titan: { name: '巨冢像', atk: 3, hp: 3, cost: 4, costType: 'bone', sigils: [], bloodValue: 1, color: '#5a5a4a', glyph: '茔' },

  // [daily 2026-09-25] 墓烛童（1 费 1/2 白板，骸骨阵营廉价铺场祭品）
  tomb_candle: { name: '墓烛童', atk: 1, hp: 2, cost: 1, costType: 'bone', sigils: [], bloodValue: 1, color: '#cfcabc', glyph: '烛' },
  // [daily 2026-09-27] 白骨掷矛手（2 费 1/3 尖刺，尸壳蟹的血量上位版）
  bone_spearman: { name: '白骨掷矛手', atk: 1, hp: 3, cost: 2, costType: 'bone', sigils: ['sharp_quills'], bloodValue: 1, color: '#c9a96a', glyph: '掷' },
  // [daily 2026-09-29] 骸骨巨像（3 费 3/3 白板，骸骨阵营中费主力位）
  bone_colossus: { name: '骸骨巨像', atk: 3, hp: 3, cost: 3, costType: 'bone', sigils: [], bloodValue: 1, color: '#9a8a7a', glyph: '尊' },
  // [daily 2026-10-01] 亡者挽歌者（4 费 3/4 白板，巨冢像的攻防互换版）
  death_dirge: { name: '亡者挽歌者', atk: 3, hp: 4, cost: 4, costType: 'bone', sigils: [], bloodValue: 1, color: '#4a3a4a', glyph: '挽' },

  // [daily 2026-10-03] 裂颅骷（2 费 2/2 易碎，骸骨阵营敢死队：一击即碎换骸骨经济）
  cracked_skull: { name: '裂颅骷', atk: 2, hp: 2, cost: 2, costType: 'bone', sigils: ['brittle'], bloodValue: 1, color: '#cfcabc', glyph: '裂' },

  // [daily 2026-10-04] 墓魇（1 费 1/2 断尾，骸骨阵营廉价生存型骚扰，被击杀可断尾逃生）
  grave_wraith: { name: '墓魇', atk: 1, hp: 2, cost: 1, costType: 'bone', sigils: ['loose_tail'], bloodValue: 1, color: '#9aa0a8', glyph: '魇' },

  // [daily 2026-10-05] 骨矛骑（2 费 3/1 易碎敢死队，一击即碎换骸骨经济）
  bone_lancer: { name: '骨矛骑', atk: 3, hp: 1, cost: 2, costType: 'bone', sigils: ['brittle'], bloodValue: 1, color: '#cfcabc', glyph: '矛' },

  // [daily 2026-10-13] 骨鼯（2 费 1/2 飞行，骸骨阵营廉价飞行骚扰）
  flying_squirrel: { name: '骨鼯', atk: 1, hp: 2, cost: 2, costType: 'bone', sigils: ['airborne'], bloodValue: 1, color: '#8a8a7a', glyph: '鼯' },
  // [daily 2026-10-14] 貘骸（3 费 3/3 白板，骸骨阵营中费主力位）
  tapir_bone: { name: '貘骸', atk: 3, hp: 3, cost: 3, costType: 'bone', sigils: [], bloodValue: 1, color: '#9a8a7a', glyph: '貘' },
  // [daily 2026-10-16] 貔骸（4 费 3/4 白板，骸骨阵营高费收尾位）
  pixiu_bone: { name: '貔骸', atk: 3, hp: 4, cost: 4, costType: 'bone', sigils: [], bloodValue: 1, color: '#5a5a4a', glyph: '貔' },
  // [daily 2026-10-10] 冥甲将（4 费 3/4 厚甲，骸骨阵营高费减伤墙）
  tomb_armor: { name: '冥甲将', atk: 3, hp: 4, cost: 4, costType: 'bone', sigils: ['armored'], bloodValue: 1, color: '#7a7a6a', glyph: '冥' },

  // [daily 2026-10-17] 腐生俑（3 费 2/3 回复，骸骨阵营续航坦克位）
  rot_construct: { name: '腐生俑', atk: 2, hp: 3, cost: 3, costType: 'bone', sigils: ['regen'], bloodValue: 1, color: '#6a7a6a', glyph: '俑' },

  // [daily 2026-10-20] 脆骨蛉（1 费 1/2 易碎，骸骨阵营廉价送死换骸骨）
  brittle_lacewing: { name: '脆骨蛉', atk: 1, hp: 2, cost: 1, costType: 'bone', sigils: ['brittle'], bloodValue: 1, color: '#cfcabc', glyph: '蛉' },
  // [daily 2026-10-21] 棺柩骑（2 费 2/2 连击，骸骨阵营廉价连击位）
  coffin_rider: { name: '棺柩骑', atk: 2, hp: 2, cost: 2, costType: 'bone', sigils: ['double_strike'], bloodValue: 1, color: '#9a8a7a', glyph: '棺' },
  // [daily 2026-10-23] 残碑卫（3 费 2/3 厚甲，骸骨阵营中费减伤墙）
  stele_ward: { name: '残碑卫', atk: 2, hp: 3, cost: 3, costType: 'bone', sigils: ['armored'], bloodValue: 1, color: '#7a7a6a', glyph: '碑' },
  // [daily 2026-10-24] 毒蛊（3 费 2/3 毒触，骸骨阵营带毒墙）
  venom_gu: { name: '毒蛊', atk: 2, hp: 3, cost: 3, costType: 'bone', sigils: ['poison_touch'], bloodValue: 1, color: '#5a7a3a', glyph: '蛊' },

  // [daily 2026-10-27] 棘骨卫（1 费 1/3 尖刺，骸骨阵营廉价反伤挡位）
  // 2026-11-01 平衡：2 费→1 费。骸骨在第 2 回合才有 1 骸骨（BONE_PER_TURN=0.85），1 费挡位让
  // 它把滴流立刻换成场上单位，而不是捏着牌空过——这是把骸骨从 43.8%（六阵营地板）拉回 47% 的关键。
  thorn_bone_ward: { name: '棘骨卫', atk: 1, hp: 3, cost: 1, costType: 'bone', sigils: ['sharp_quills'], bloodValue: 1, color: '#9a8a7a', glyph: '棘' },
  // [daily 2026-10-29] 双骨将（3 费 2/3 连击，骸骨阵营中费连击位）
  // 2026-11-01 平衡：4 费→3 费（同费档已有棺柩骑 2/2 连击，此处为「更高身材 +1 费」的稳定升级位）。
  twin_bone_general: { name: '双骨将', atk: 2, hp: 3, cost: 3, costType: 'bone', sigils: ['double_strike'], bloodValue: 1, color: '#7a7a6a', glyph: '将' },
  // [daily 2026-10-30] 碎骨刺（1 费 2/1 易碎，骸骨阵营敢死队：一击即碎换骸骨经济）
  // 2026-11-01 平衡：2 费→1 费（易碎自毁本身返还 1 骸骨，1 费档让「先落后再靠死亡经济翻」的
  // 骸骨曲线在前期不至于空过）。
  shatter_bone_spike: { name: '碎骨刺', atk: 2, hp: 1, cost: 1, costType: 'bone', sigils: ['brittle'], bloodValue: 1, color: '#cfcabc', glyph: '碎' },

  // [daily 2026-10-31] 唤骨魁（4 费 3/4 不灭，骸骨阵营高费复活终结位）
  bone_kui: { name: '唤骨魁', atk: 3, hp: 4, cost: 4, costType: 'bone', sigils: ['undying'], bloodValue: 1, color: '#5a4a5a', glyph: '魁' },

  // [daily 2026-11-02] 殓布僧（3 费 1/4 不灭，骸骨阵营低攻高血复活干扰位，贴线 bone_kui 不灭位但降攻提血）
  shroud_monk: { name: '殓布僧', atk: 1, hp: 4, cost: 3, costType: 'bone', sigils: ['undying'], bloodValue: 1, color: '#8a8a7a', glyph: '殓' },

  // [daily 2026-11-03] 墓鸦（4 费 2/3 致死，骸骨阵营高费定点清除位，贴线 soul_bone 致死位但增费提血）
  grave_crow: { name: '墓鸦', atk: 2, hp: 3, cost: 4, costType: 'bone', sigils: ['death_touch'], bloodValue: 1, color: '#6a6a5a', glyph: '鸹' },

  // [daily 2026-11-04] 骨冢卫（2 费 1/3 厚甲，骸骨阵营廉价减伤墙，送死返骸骨的同时拖延对手节奏）
  ossuary_guard: { name: '骨冢卫', atk: 1, hp: 3, cost: 2, costType: 'bone', sigils: ['armored'], bloodValue: 1, color: '#cfcabc', glyph: '龛' },

  // [daily 2026-11-06] 蚀骨蛆（2 费 2/2 毒触，骸骨阵营中费毒打手，贴线 crypt_horror 1/2 毒触的攻击升格版：骸骨长期地板，按「弱阵营给均值偏上」补一张能换血的单位）
  bone_grub: { name: '蚀骨蛆', atk: 2, hp: 2, cost: 2, costType: 'bone', sigils: ['poison_touch'], bloodValue: 1, color: '#7a7a5a', glyph: '蛆' },

  // [daily 2026-11-07] 腐铠骑士（2 费 2/3 白板，骸骨阵营首个 2 费 2/3 正身板——骸骨 2 费档此前最高只有 2/2 或 1/3，缺一张「能用骸骨滴流直接铺出还站得住」的中坚）
  corpse_knight: { name: '腐铠骑士', atk: 2, hp: 3, cost: 2, costType: 'bone', sigils: [], bloodValue: 1, color: '#7a8a6a', glyph: '冑' },

  // [daily 2026-11-08] 骨茸兽（2 费 2/3 回复，骸骨阵营续航中坚——弱阵营给高于均值卡：把 rot_construct 的回复身板下沉到 2 费，让骸骨靠死亡经济翻盘时有一张能反复站场的黏性单位）
  bone_rong: { name: '骨茸兽', atk: 2, hp: 3, cost: 2, costType: 'bone', sigils: ['regen'], bloodValue: 1, color: '#7a8a6a', glyph: '茸' },

  // [daily 2026-11-09] 噬髓蛆（1 费 1/2 死亡接触，骸骨阵营最廉价换血位——骸骨长期偏弱，按「弱阵营给均值偏上」给一张 1 费就能白换任意身材的单位）
  marrow_grub: { name: '噬髓蛆', atk: 1, hp: 2, cost: 1, costType: 'bone', sigils: ['death_touch'], bloodValue: 1, color: '#8a9a7a', glyph: '髓' },

  // [daily 2026-11-10] 骨翼蜂（1 费 1/1 飞行，骸骨阵营 0 费起手外的首个 1 费飞行，送死返骸骨同时压制对空）
  bone_wing_wasp: { name: '骨翼蜂', atk: 1, hp: 1, cost: 1, costType: 'bone', sigils: ['airborne'], bloodValue: 1, color: '#9a8a7a', glyph: '蜻' },

  // [daily 2026-11-11] 腐肉藤（2 费 2/2 回复，骸骨阵营续航位——弱阵营给高于均值卡：把 rot_construct 的回复身板以更低价位放回，靠死亡经济翻盘时有一张能反复站场的黏性单位）
  rot_vine: { name: '腐肉藤', atk: 2, hp: 2, cost: 2, costType: 'bone', sigils: ['regen'], bloodValue: 1, color: '#7a8a5a', glyph: '藤' },

  // [daily 2026-11-12] 双颚骨（2 费 2/2 连击，骸骨阵营中费连击打手，贴线 crypt_horror 系的攻击向升格版：骸骨长期地板，按「弱阵营给均值偏上」补一张能换血的单位）
  twin_jaw_bone: { name: '双颚骨', atk: 2, hp: 2, cost: 2, costType: 'bone', sigils: ['double_strike'], bloodValue: 1, color: '#9a8a7a', glyph: '颚' },

  // [daily 2026-11-14] 殓甲兽（3 费 2/4 厚甲，骸骨阵营中费黏场铁壁——骸骨偏弱，按「弱阵营给均值偏上」补一张能反复挡刀、死了还返骸骨的防守中坚）
  grave_plate_beast: { name: '殓甲兽', atk: 2, hp: 4, cost: 3, costType: 'bone', sigils: ['armored'], bloodValue: 1, color: '#8a8a7a', glyph: '柩' },

  // [daily 2026-11-17] 骨垣卫（3 费 2/4 尖刺，骸骨阵营中费反伤墙——骸骨偏弱且怕时砂快攻，按「弱阵营给均值偏上」给一张让攻击者自己出血的挡位）
  bone_ridge_guard: { name: '骨垣卫', atk: 2, hp: 4, cost: 3, costType: 'bone', sigils: ['sharp_quills'], bloodValue: 1, color: '#a8a89a', glyph: '垣' },

  // [daily 2026-11-18] 骸镞手（2 费 1/3 毒触，骸骨阵营中费换血位——1 攻打谁都是等价交换，靠毒触把对方高血单位换掉）
  bone_bolter: { name: '骸镞手', atk: 1, hp: 3, cost: 2, costType: 'bone', sigils: ['poison_touch'], bloodValue: 1, color: '#9a8a7a', glyph: '镞' },

  // [daily 2026-11-20] 骨镰卫（3 费 2/3 连击，骸骨阵营中费打手，贴线「费3→2/hp2-4」：骸骨长期地板，给一张四段输出的换血单位）
  bone_scythe_ward: { name: '骨镰卫', atk: 2, hp: 3, cost: 3, costType: 'bone', sigils: ['double_strike'], bloodValue: 1, color: '#c8c8bc', glyph: '镰' },

  // [daily 2026-11-21] 霾骨僧（3 费 2/4 毒触，骸骨阵营中费换血墙——骸骨长期偏弱，按「弱阵营给均值偏上」给一张 2 攻打谁都能换掉对方高血单位的毒触挡位）
  bone_miasma_monk: { name: '霾骨僧', atk: 2, hp: 4, cost: 3, costType: 'bone', sigils: ['poison_touch'], bloodValue: 1, color: '#7a8a7a', glyph: '霾' },

  // [daily 2026-11-22] 墓鹞（3 费 2/3 飞行，骸骨阵营中费空中压制——骸骨缺「无视地面阻挡直接推天平」的手段，贴线 bone_ridge_guard 同费档换飞行）
  tomb_harrier: { name: '墓鹞', atk: 2, hp: 3, cost: 3, costType: 'bone', sigils: ['airborne'], bloodValue: 1, color: '#a89a8a', glyph: '鹞' },

  // [daily 2026-11-23] 骸棘丛（2 费 2/2 尖刺，骸骨阵营廉价反伤位——骸骨长期偏弱，按「弱阵营给均值偏上」补一张 2 费就能反咬快攻的挡位；贴线「费2→2/hp1-3」）
  bone_bramble: { name: '骸棘丛', atk: 2, hp: 2, cost: 2, costType: 'bone', sigils: ['sharp_quills'], bloodValue: 1, color: '#a8a89a', glyph: '丛' },

  // [daily 2026-11-24] 冢灯（3 费 1/4 死亡接触，骸骨阵营中费换血墙——1 攻打谁都是等价交换，靠死亡接触吃掉对方高血单位；贴线「费3→atk1-2/hp2-4」的防守偏置）
  tomb_lamp: { name: '冢灯', atk: 1, hp: 4, cost: 3, costType: 'bone', sigils: ['death_touch'], bloodValue: 1, color: '#c9a96a', glyph: '灯' },

  // [daily 2026-11-25] 骸盾甲（4 费 2/3 厚甲，骸骨阵营高费铁壁——骸骨长期偏弱，按「弱阵营给均值偏上」给一张费4→2/3 的减伤挡位，比曲线 hp2 多 1 血）
  bone_shield_beetle: { name: '骸盾甲', atk: 2, hp: 3, cost: 4, costType: 'bone', sigils: ['armored'], bloodValue: 1, color: '#9a9a8a', glyph: '坚' },

  // ===================== ENERGY（能量 · 机械科技主题）=====================
  black_cat:   { name: '电池机偶', atk: 0, hp: 1, cost: 0, costType: 'energy', sigils: [],               bloodValue: 1, color: '#2b3b4b', glyph: '电' },
  magpie:      { name: '磁窃鸟',   atk: 2, hp: 1, cost: 1, costType: 'energy', sigils: [],               bloodValue: 1, color: '#3a3a4a', glyph: '磁' },
  fennec:      { name: '电路狐',   atk: 2, hp: 1, cost: 1, costType: 'energy', sigils: [],               bloodValue: 1, color: '#4a6a8a', glyph: '狐' },
  peacock:     { name: '雷达孔雀', atk: 1, hp: 3, cost: 1, costType: 'energy', sigils: [],               bloodValue: 1, color: '#2a6a9a', glyph: '雷' },
  lynx:        { name: '脉冲猞猁', atk: 3, hp: 3, cost: 2, costType: 'energy', sigils: ['double_strike'],bloodValue: 1, color: '#5a7a9a', glyph: '脉' },
  mantis:      { name: '机械螳螂', atk: 3, hp: 3, cost: 2, costType: 'energy', sigils: ['double_strike'],bloodValue: 1, color: '#4a8a7a', glyph: '械' },
  falcon:      { name: '喷射隼',   atk: 3, hp: 1, cost: 2, costType: 'energy', sigils: ['airborne'],       bloodValue: 1, color: '#5a6a8a', glyph: '隼' },
  ram:         { name: '液压撞羊', atk: 3, hp: 3, cost: 2, costType: 'energy', sigils: [],               bloodValue: 1, color: '#7a8a9a', glyph: '撞' },
  grey_jaguar: { name: '钢甲豹',   atk: 3, hp: 2, cost: 2, costType: 'energy', sigils: [],               bloodValue: 1, color: '#6a7a86', glyph: '钢' },
  eagle:       { name: '涡轮鹰',   atk: 3, hp: 3, cost: 3, costType: 'energy', sigils: ['airborne'],       bloodValue: 1, color: '#4a5a7a', glyph: '涡' },
  bison:       { name: '装甲野牛', atk: 4, hp: 4, cost: 4, costType: 'energy', sigils: [],               bloodValue: 1, color: '#5a6a76', glyph: '装' },
  bull:        { name: '蒸汽蛮牛', atk: 5, hp: 4, cost: 4, costType: 'energy', sigils: [],               bloodValue: 1, color: '#6a5a5a', glyph: '汽' },

  // 新增普通卡
  ant:         { name: '工蚁机', atk: 1, hp: 2, cost: 1, costType: 'energy', sigils: [],               bloodValue: 1, color: '#7a6a4a', glyph: '蚁' },
  cricket:     { name: '蟋蟀机', atk: 2, hp: 2, cost: 1, costType: 'energy', sigils: [],               bloodValue: 1, color: '#6a7a4a', glyph: '蟀' },
  sparrow:     { name: '麻雀机', atk: 1, hp: 2, cost: 1, costType: 'energy', sigils: ['airborne'],     bloodValue: 1, color: '#8a7a5a', glyph: '雀' },
  newt:        { name: '蝾螈机', atk: 2, hp: 3, cost: 1, costType: 'energy', sigils: [],               bloodValue: 1, color: '#4a8a6a', glyph: '螈' },
  weasel:      { name: '鼬鼠机', atk: 3, hp: 2, cost: 2, costType: 'energy', sigils: [],               bloodValue: 1, color: '#6a6a76', glyph: '鼬' },

  // 新增：印记演示卡（通用级）
  armor_tank:  { name: '装甲战车', atk: 3, hp: 4, cost: 3, costType: 'energy', sigils: ['armored'],     bloodValue: 1, color: '#6a7a86', glyph: '车' },

  // [daily 2026-08-09] 尖刺甲虫
  spike_beetle: { name: '尖刺甲虫', atk: 3, hp: 2, cost: 2, costType: 'energy', sigils: ['sharp_quills'],  bloodValue: 1, color: '#6a8a4a', glyph: '刺' },
  // [daily 2026-08-09] 自修机甲
  repair_mech: { name: '自修机甲', atk: 3, hp: 3, cost: 3, costType: 'energy', sigils: ['regen'],          bloodValue: 1, color: '#5a8a9a', glyph: '修' },

  // [daily 2026-08-14] 剧毒蜂
  venom_bee:   { name: '剧毒蜂', atk: 2, hp: 2, cost: 2, costType: 'energy', sigils: ['poison_touch'],     bloodValue: 1, color: '#4a8a3a', glyph: '蜂' },

  // [daily 2026-08-15] 齿轮犬
  gear_hound:  { name: '齿轮犬', atk: 2, hp: 2, cost: 2, costType: 'energy', sigils: ['frenzy'],            bloodValue: 1, color: '#5a7a9a', glyph: '齿' },

  // [daily 2026-08-30] 回响机（能量阵营首张「不死」印记卡：首次死亡返手牌，2 费 3/2 廉价钢板）
  echo_droid:  { name: '回响机', atk: 3, hp: 2, cost: 2, costType: 'energy', sigils: ['undying'],            bloodValue: 1, color: '#5a7a9a', glyph: '响' },

  // [daily 2026-09-05] 电弧无人机
  arc_drone:  { name: '电弧无人机', atk: 3, hp: 2, cost: 3, costType: 'energy', sigils: ['airborne'],         bloodValue: 1, color: '#5a8aba', glyph: '弧' },

  // [daily 2026-09-01] 蜂群机（补跑；能量首张「头狼」：3/2 换相邻 +1 攻）
  swarm_bot: { name: '蜂群机', atk: 3, hp: 2, cost: 2, costType: 'energy', sigils: ['pack'], bloodValue: 1, color: '#6a8a6a', glyph: '群' },

  // [daily 2026-09-02] 处决机（补跑；能量首张「致死」：2/4 斩杀铁卫）
  execution_droid: { name: '处决机', atk: 2, hp: 4, cost: 3, costType: 'energy', sigils: ['death_touch'], bloodValue: 1, color: '#5a6a8a', glyph: '决' },

  // [daily 2026-09-03] 自爆机（补跑；1 费易碎敢死队：2/2 打一炮即碎）
  boom_bot: { name: '自爆机', atk: 2, hp: 2, cost: 1, costType: 'energy', sigils: ['brittle'], bloodValue: 1, color: '#b56a3a', glyph: '爆' },

  // [daily 2026-09-06] 钢铠卫（2 费厚甲：3/2 减伤铁卫，能量阵营补一张廉价坦克）
  steel_warden: { name: '钢铠卫', atk: 3, hp: 2, cost: 2, costType: 'energy', sigils: ['armored'], bloodValue: 1, color: '#6a7a86', glyph: '铠' },

  // [daily 2026-09-07] 磁轨犀（补跑；2 费厚甲 3/3，能量阵营补强——该阵营卡池最大、随机组卡被稀释最重）
  rail_rhino: { name: '磁轨犀', atk: 3, hp: 3, cost: 2, costType: 'energy', sigils: ['armored'], bloodValue: 1, color: '#5a7a7a', glyph: '轨' },

  // [daily 2026-09-09] 重锤机兵（补跑；3 费 4/3 素白打手，压过涡轮鹰 3/3 一档）
  hammer_mech: { name: '重锤机兵', atk: 4, hp: 3, cost: 3, costType: 'energy', sigils: [], bloodValue: 1, color: '#7a6a5a', glyph: '锤' },

  // [daily 2026-09-11] 攻城机甲（补跑；4 费 5/5 素白巨物，能量阵营曲线顶端，给蒸汽蛮牛一个并列选项）
  siege_mech: { name: '铆钉兵', atk: 2, hp: 3, cost: 1, costType: 'energy', sigils: [], bloodValue: 1, color: '#6a6a7a', glyph: '攻' },

  // [daily 2026-09-12] 伏特兔（1 费 3/1 易碎，能量阵营 1 费爆发位；能量爬升慢，廉价可打之牌最有效）
  volt_hare: { name: '伏特兔', atk: 3, hp: 2, cost: 1, costType: 'energy', sigils: ['brittle'], bloodValue: 1, color: '#6a7a86', glyph: '伏' },
  // [daily 2026-09-14] 线圈蛇（2 费 2/3 剧毒，剧毒蜂的血量上位版）
  coil_serpent: { name: '线圈蛇', atk: 4, hp: 4, cost: 2, costType: 'energy', sigils: ['poison_touch'], bloodValue: 1, color: '#4a7a6a', glyph: '圈' },
  // [daily 2026-09-16] 特斯拉角羊（3 费 3/3 狂热，能量阵营滚雪球位）
  tesla_ram: { name: '特斯拉角羊', atk: 4, hp: 4, cost: 3, costType: 'energy', sigils: ['frenzy'], bloodValue: 1, color: '#7a8a9a', glyph: '斯' },
  // [daily 2026-09-18] 日能隼（2 费 2/2 飞行，喷射隼的均衡变体）
  solar_hawk: { name: '日能隼', atk: 3, hp: 3, cost: 2, costType: 'energy', sigils: ['airborne'], bloodValue: 1, color: '#8a8a5a', glyph: '晟' },
  // [daily 2026-09-20] 电网哨（3 费 2/4 厚甲，装甲战车的低攻高血变体）
  grid_sentinel: { name: '电网哨', atk: 4, hp: 4, cost: 3, costType: 'energy', sigils: ['armored'], bloodValue: 1, color: '#5a7a8a', glyph: '栅' },
  // [daily 2026-09-22] 聚变牛（4 费 4/3 白板，装甲野牛的攻防互换版）
  fusion_ox: { name: '聚变牛', atk: 5, hp: 5, cost: 4, costType: 'energy', sigils: [], bloodValue: 1, color: '#8a6a4a', glyph: '聚' },
  // [daily 2026-09-24] 脉冲螨（1 费 2/1 不朽，能量阵营廉价续航位）
  pulse_mite: { name: '脉冲螨', atk: 3, hp: 2, cost: 1, costType: 'energy', sigils: ['undying'], bloodValue: 1, color: '#6a8a7a', glyph: '螨' },

  // [daily 2026-09-25] 电容蟾（1 费 1/3 白板，能量阵营廉价挡位）
  cap_toad: { name: '电容蟾', atk: 1, hp: 3, cost: 1, costType: 'energy', sigils: [], bloodValue: 1, color: '#2a6a9a', glyph: '蓄' },
  // [daily 2026-09-27] 悬臂吊猿（2 费 3/3 白板，能量阵营中费主力位）
  crane_ape: { name: '悬臂吊猿', atk: 3, hp: 3, cost: 2, costType: 'energy', sigils: [], bloodValue: 1, color: '#5a7a9a', glyph: '猿' },
  // [daily 2026-09-29] 过载犀（3 费 4/3 狂热，特斯拉角羊的攻防互换版）
  overload_rhino: { name: '过载犀', atk: 4, hp: 3, cost: 3, costType: 'energy', sigils: ['frenzy'], bloodValue: 1, color: '#4a8a7a', glyph: '犀' },
  // [daily 2026-10-01] 等离子鲸（4 费 4/5 厚甲，能量阵营高费收尾位）
  plasma_whale: { name: '等离子鲸', atk: 4, hp: 5, cost: 4, costType: 'energy', sigils: ['armored'], bloodValue: 1, color: '#3a3a4a', glyph: '鲸' },

  // [daily 2026-10-03] 电刺蜂（2 费 2/2 连击，能量阵营补一张廉价连击位，低于 lynx/mantis 的 3/3 档）
  tesla_wasp: { name: '电刺蜂', atk: 2, hp: 2, cost: 2, costType: 'energy', sigils: ['double_strike'], bloodValue: 1, color: '#4a8a7a', glyph: '蜇' },

  // [daily 2026-10-04] 反应蠕虫（2 费 2/3 回复，能量阵营首张续航体型，每回合自愈 1 点）
  reactor_slug: { name: '反应蠕虫', atk: 2, hp: 3, cost: 2, costType: 'energy', sigils: ['regen'], bloodValue: 1, color: '#3a8ad0', glyph: '蠕' },

  // [daily 2026-10-05] 电羽雀（1 费 2/1 飞行，能量阵营廉价飞行骚扰）
  volt_sparrow: { name: '电羽雀', atk: 2, hp: 1, cost: 1, costType: 'energy', sigils: ['airborne'], bloodValue: 1, color: '#5a8aba', glyph: '羽' },
  // [daily 2026-10-06] 泰坦机兵（4 费 4/5 厚甲，能量阵营高费收尾铁卫）
  titan_mech: { name: '泰坦机兵', atk: 4, hp: 5, cost: 4, costType: 'energy', sigils: ['armored'], bloodValue: 1, color: '#6a7a86', glyph: '坦' },

  // [daily 2026-10-13] 晶机（3 费 3/3 白板，能量阵营中费均衡位）
  crystal_drone: { name: '晶机', atk: 3, hp: 3, cost: 3, costType: 'energy', sigils: [], bloodValue: 1, color: '#5a7a9a', glyph: '晶' },
  // [daily 2026-10-15] 铳兵（2 费 3/2 连击，能量阵营廉价连击打手）
  blitz_gun: { name: '铳兵', atk: 3, hp: 2, cost: 2, costType: 'energy', sigils: ['double_strike'], bloodValue: 1, color: '#6a7a86', glyph: '铳' },
  // [daily 2026-10-16] 钺机（4 费 5/4 白板，能量阵营曲线顶端打手）
  halberd_bot: { name: '钺机', atk: 5, hp: 4, cost: 4, costType: 'energy', sigils: [], bloodValue: 1, color: '#6a6a7a', glyph: '钺' },

  // [daily 2026-10-20] 电芯豚（1 费 2/2 白板，能量阵营廉价均衡位）
  cell_pig: { name: '电芯豚', atk: 2, hp: 2, cost: 1, costType: 'energy', sigils: [], bloodValue: 1, color: '#6a7a86', glyph: '豚' },
  // [daily 2026-10-22] 重装弩（3 费 3/4 厚甲，能量阵营中费铁卫）
  heavy_crossbow: { name: '重装弩', atk: 3, hp: 4, cost: 3, costType: 'energy', sigils: ['armored'], bloodValue: 1, color: '#5a7a86', glyph: '弩' },
  // [daily 2026-10-23] 战列舰（4 费 4/5 白板，能量阵营高费收尾位）
  battleship: { name: '战列舰', atk: 4, hp: 5, cost: 4, costType: 'energy', sigils: [], bloodValue: 1, color: '#5a6a76', glyph: '舰' },
  // [daily 2026-10-24] 炬机（4 费 4/4 回复，能量阵营高费续航铁卫）
  torch_bot: { name: '炬机', atk: 4, hp: 4, cost: 4, costType: 'energy', sigils: ['regen'], bloodValue: 1, color: '#7a6a5a', glyph: '炬' },
  // [daily 2026-10-25] 锯齿机兵（2 费 3/2 尖刺，能量阵营廉价反伤打手，低于 spike_beetle 的 3/2 同档但换印记）
  saw_mech: { name: '锯齿机兵', atk: 3, hp: 2, cost: 2, costType: 'energy', sigils: ['sharp_quills'], bloodValue: 1, color: '#6a7a6a', glyph: '锷' },
  // [daily 2026-10-19] 火花犬（1 费 2/1 狂热，能量阵营廉价滚雪球位，齿轮犬的低费版）
  spark_hound: { name: '火花犬', atk: 2, hp: 2, cost: 1, costType: 'energy', sigils: ['frenzy'], bloodValue: 1, color: '#b58a3a', glyph: '花' },

  // [daily 2026-10-27] 充能蛙（1 费 2/2 回复，能量阵营廉价续航位）
  charge_mech_frog: { name: '充能蛙', atk: 3, hp: 2, cost: 1, costType: 'energy', sigils: ['regen'], bloodValue: 1, color: '#2a8a6a', glyph: '蛙' },
  // [daily 2026-10-28] 装甲核心（3 费 3/3 厚甲，能量阵营中费铁卫）
  armor_core: { name: '装甲核心', atk: 4, hp: 3, cost: 3, costType: 'energy', sigils: ['armored'], bloodValue: 1, color: '#5a7a86', glyph: '核' },
  // [daily 2026-10-30] 窜鼠机（1 费 2/1 断尾，能量阵营廉价逃生位）
  flee_mech_mouse: { name: '窜鼠机', atk: 2, hp: 2, cost: 1, costType: 'energy', sigils: ['loose_tail'], bloodValue: 1, color: '#6a6a7a', glyph: '窜' },

  // [daily 2026-11-01] 毒针机（2 费 3/2 毒触，能量阵营首张「poison_touch」打手，贴线 blitz_gun 同费换印记）
  venom_needle_bot: { name: '毒针机', atk: 3, hp: 2, cost: 2, costType: 'energy', sigils: ['poison_touch'], bloodValue: 1, color: '#4a8a6a', glyph: '针' },

  // [daily 2026-11-02] 弹射螺机（2 费 3/2 断尾，能量阵营廉价逃生打手，贴线 evade_wolf 断尾位）
  bolt_thrower: { name: '弹射螺机', atk: 3, hp: 2, cost: 2, costType: 'energy', sigils: ['loose_tail'], bloodValue: 1, color: '#7a6a5a', glyph: '弹' },

  // [daily 2026-11-03] 陀螺卫（3 费 2/4 厚甲，能量阵营中费防御位，攻防互换对标 roe_deer 3/3 厚甲）
  gyro_guard: { name: '陀螺卫', atk: 2, hp: 4, cost: 3, costType: 'energy', sigils: ['armored'], bloodValue: 1, color: '#5a7a8a', glyph: '陀' },

  // [daily 2026-11-05] 铁幕机（2 费 2/3 厚甲，能量阵营廉价减伤墙，steel_warden 的攻击降档、血量升档版：把厚甲挡位拉到更低费以补前期节奏）
  bulwark_mech: { name: '铁幕机', atk: 2, hp: 3, cost: 2, costType: 'energy', sigils: ['armored'], bloodValue: 1, color: '#6a7a86', glyph: '蜓' },

  // [daily 2026-11-06] 哨戒蜂机（1 费 2/2 飞行，能量阵营廉价飞行骚扰位，贴线 newt 1费2/3 白板的飞行换 1 血；能量偏强故给中性强度）
  energy_sentry_bee: { name: '哨戒蜂机', atk: 2, hp: 2, cost: 1, costType: 'energy', sigils: ['airborne'], bloodValue: 1, color: '#4a7a9a', glyph: '哨' },

  // [daily 2026-11-07] 棱堡机（4 费 3/5 尖刺，能量阵营高费反伤墙，总属性 8 点低于战列舰 4/5 的 9 点，靠尖刺把「被围攻」转成收益；能量偏强故给保守身板）
  energy_bastion: { name: '棱堡机', atk: 3, hp: 5, cost: 4, costType: 'energy', sigils: ['sharp_quills'], bloodValue: 1, color: '#5a7a86', glyph: '堡' },

  // [daily 2026-11-08] 蚀电蜂（1 费 2/1 毒触，能量阵营廉价带毒骚扰——能量偏强故给保守身板：1 费打出即可能送掉，但毒触能延续交战收益）
  energy_shi: { name: '蚀电蜂', atk: 2, hp: 1, cost: 1, costType: 'energy', sigils: ['poison_touch'], bloodValue: 1, color: '#4a8a6a', glyph: '蚀' },

  // [daily 2026-11-09] 引弧针（1 费 1/2 双重打击，能量阵营最廉价二次打击位，贴线「费1→1/2」：能量历史偏强，故不加攻只给连击做换血交换）
  arc_needle: { name: '引弧针', atk: 1, hp: 2, cost: 1, costType: 'energy', sigils: ['double_strike'], bloodValue: 1, color: '#4a7a9a', glyph: '弧' },

  // [daily 2026-11-10] 蚀毒螺机（2 费 3/2 毒触，能量阵营中费带毒打手，贴线 venom_bee 2费2/2毒触的攻击升格版：能量偏强故给中性强度）
  venom_coil_mech: { name: '蚀毒螺机', atk: 3, hp: 2, cost: 2, costType: 'energy', sigils: ['poison_touch'], bloodValue: 1, color: '#4a8a3a', glyph: '蚣' },

  // [daily 2026-11-11] 翔翼机（1 费 2/1 飞行，能量阵营廉价飞行骚扰，贴线 volt_sparrow 1费2/1飞行的同身板：能量偏强故给保守强度）
  glide_drone: { name: '翔翼机', atk: 2, hp: 1, cost: 1, costType: 'energy', sigils: ['airborne'], bloodValue: 1, color: '#5a8aba', glyph: '翔' },

  // [daily 2026-11-13] 重装犀机（3 费 3/3 厚甲，能量阵营中费铁壁，贴线 roe_deer 3/3 厚甲：能量偏强故给中性强度）
  heavy_mantis_mech: { name: '重装犀机', atk: 3, hp: 3, cost: 3, costType: 'energy', sigils: ['armored'], bloodValue: 1, color: '#6a7a86', glyph: '螳' },

  // [daily 2026-11-14] 棘轮卫（3 费 3/3 尖刺，能量阵营中费反伤位，贴线「费3→3/3」曲线：能量历史偏强，故不加血只给尖刺做换血交换）
  ratchet_guard: { name: '棘轮卫', atk: 3, hp: 3, cost: 3, costType: 'energy', sigils: ['sharp_quills'], bloodValue: 1, color: '#5a7a86', glyph: '阀' },

  // [daily 2026-11-17] 熔断机兵（4 费 4/4 尖刺，能量阵营高费反伤位，贴线「费4→4-5/4」：能量偏强故取 4 攻不取 5 攻）
  fuse_mech: { name: '熔断机兵', atk: 4, hp: 4, cost: 4, costType: 'energy', sigils: ['sharp_quills'], bloodValue: 1, color: '#8a5a3a', glyph: '断' },

  // [daily 2026-11-19] 线圈猎犬（1 费 2/1 白板，能量阵营廉价开局位，贴线「费1→1-2/hp1-3」：能量偏强故只给裸身板不加印记）
  coil_hound: { name: '线圈猎犬', atk: 2, hp: 1, cost: 1, costType: 'energy', sigils: [], bloodValue: 1, color: '#5a7a9a', glyph: '匝' },

  // [daily 2026-11-20] 装甲信标（3 费 2/4 厚甲，能量阵营中费铁壁，贴线「费3→3/hp3」的防守向偏置：攻低 1 点换 1 血，做不抢节奏的挡位）
  armor_beacon: { name: '装甲信标', atk: 2, hp: 4, cost: 3, costType: 'energy', sigils: ['armored'], bloodValue: 1, color: '#6a7a86', glyph: '标' },

  // [daily 2026-11-21] 簧盾机（1 费 1/3 厚甲，能量阵营廉价减伤挡位，贴线「费1→1/hp1-3」：能量偏强，故给 1 攻的纯防守身板，补能量最缺的 1 费厚甲）
  spring_shield_mech: { name: '簧盾机', atk: 1, hp: 3, cost: 1, costType: 'energy', sigils: ['armored'], bloodValue: 1, color: '#5a7a8a', glyph: '簧' },

  // [daily 2026-11-22] 磁暴机（5 费 5/5 白板，能量阵营首个非 premium 顶费单位——能量 5 费档此前只有神话卡欧米伽核心，补齐顶费后给一张无印记的纯身材收尾位）
  magnet_storm_mech: { name: '磁暴机', atk: 5, hp: 5, cost: 5, costType: 'energy', sigils: [], bloodValue: 1, color: '#4a6a8a', glyph: '暴' },

  // [daily 2026-11-23] 冲锤机（3 费 4/2 白板，能量阵营中费突击位，贴线「费3→3/3」的攻防互换版：+1 攻换 −1 血；能量偏强故不加印记，做纯身材的玻璃炮）
  ram_drone: { name: '冲锤机', atk: 4, hp: 2, cost: 3, costType: 'energy', sigils: [], bloodValue: 1, color: '#5a7a86', glyph: '錾' },

  // [daily 2026-11-24] 铁砧机（4 费 4/4 厚甲，能量阵营高费铁壁，贴线「费4→4-5/4」取攻击下限换厚甲；能量偏强故不取 5 攻，做不抢节奏的挡位）
  anvil_mech: { name: '铁砧机', atk: 4, hp: 4, cost: 4, costType: 'energy', sigils: ['armored'], bloodValue: 1, color: '#6a7a86', glyph: '砧' },

  // [daily 2026-11-25] 电容卫（3 费 3/3 白板，能量阵营中费标准位，贴线「费3→3/3」：能量偏强故不加印记，做纯身材的节奏位）
  capacitor_guard: { name: '电容卫', atk: 3, hp: 3, cost: 3, costType: 'energy', sigils: [], bloodValue: 1, color: '#5a8a9a', glyph: '容' },

  // ===================== MOX（魔石）=====================
  // 魔石体系：魔石生物(ruby/emerald/sapphire) 免费上场，在场时提供对应颜色的魔石；
  // 其余法术卡 costType='gem'，需场上存在对应颜色的魔石才能召唤（召唤不消耗魔石，
  // 但魔石生物死亡即失去该颜色魔石）。cost 字段对 gem 卡无意义，统一填 0。
  ruby_mox:    { name: '红玉魔石', atk: 0, hp: 1, cost: 0, costType: 'gem', gemCost: [],                mox: 'orange', sigils: [],               bloodValue: 1, color: '#e67e22', glyph: '橙' },
  emerald_mox: { name: '翡翠魔石', atk: 0, hp: 1, cost: 0, costType: 'gem', gemCost: [],                mox: 'green',  sigils: [],               bloodValue: 1, color: '#27ae60', glyph: '绿' },
  sapphire_mox:{ name: '蓝宝魔石', atk: 0, hp: 1, cost: 0, costType: 'gem', gemCost: [],                mox: 'blue',   sigils: [],               bloodValue: 1, color: '#2980b9', glyph: '蓝' },
  imp:         { name: '炎晶小鬼', atk: 1, hp: 1, cost: 0, costType: 'gem', gemCost: ['orange'],              sigils: [],                bloodValue: 1, color: '#6a2a4a', glyph: '鬼' },
  panther:     { name: '暗影魔豹', atk: 2, hp: 1, cost: 0, costType: 'gem', gemCost: ['blue'],                sigils: ['double_strike'], bloodValue: 1, color: '#1a1a2a', glyph: '豹' },
  python:      { name: '翠鳞巨蟒', atk: 2, hp: 1, cost: 0, costType: 'gem', gemCost: ['green'],               sigils: [],                bloodValue: 1, color: '#2a5a3a', glyph: '蟒' },
  demon:       { name: '赤焰恶魔', atk: 2, hp: 1, cost: 0, costType: 'gem', gemCost: ['orange'],              sigils: ['poison_touch'],  bloodValue: 1, color: '#7a2a2a', glyph: '魔' },
  basilisk:    { name: '石化蛇怪', atk: 1, hp: 2, cost: 0, costType: 'gem', gemCost: ['green'],               sigils: ['poison_touch'],  bloodValue: 1, color: '#3a6a3a', glyph: '怪' },
  chimera:     { name: '奇美拉',   atk: 2, hp: 2, cost: 0, costType: 'gem', gemCost: ['green','blue'],        sigils: ['pack'],          bloodValue: 1, color: '#6a4a6a', glyph: '奇' },
  golem:       { name: '符文魔像', atk: 2, hp: 3, cost: 0, costType: 'gem', gemCost: ['orange','green'],      sigils: [],                bloodValue: 1, color: '#8a8a96', glyph: '像' },
  manticore:   { name: '蝎尾狮',   atk: 2, hp: 2, cost: 0, costType: 'gem', gemCost: ['orange','blue'],       sigils: ['double_strike'], bloodValue: 1, color: '#9a5a2a', glyph: '狮' },
  griffin:     { name: '苍空狮鹫', atk: 2, hp: 1, cost: 0, costType: 'gem', gemCost: ['blue'],                sigils: ['airborne'],       bloodValue: 1, color: '#caa84a', glyph: '鹫' },
  phoenix:     { name: '不灭凤凰', atk: 3, hp: 2, cost: 0, costType: 'gem', gemCost: ['green','orange','blue'], sigils: ['undying'],      bloodValue: 1, color: '#c85a2a', glyph: '凤' },
  // 新增普通法术卡（魔石卡均为 0 费，可重复）
  sprite:      { name: '焰灵',   atk: 1, hp: 1, cost: 0, costType: 'gem', gemCost: ['orange'],              sigils: [],                bloodValue: 1, color: '#e07a3a', glyph: '灵' },
  wisp:        { name: '翠灵',   atk: 1, hp: 2, cost: 0, costType: 'gem', gemCost: ['green'],               sigils: ['poison_touch'],  bloodValue: 1, color: '#3a9a5a', glyph: '翠' },
  breeze:      { name: '蓝息',   atk: 1, hp: 1, cost: 0, costType: 'gem', gemCost: ['blue'],                sigils: ['airborne'],       bloodValue: 1, color: '#4a8ad0', glyph: '息' },
  ember:       { name: '余烬',   atk: 2, hp: 1, cost: 0, costType: 'gem', gemCost: ['orange'],              sigils: ['brittle'],        bloodValue: 1, color: '#c85a2a', glyph: '烬' },

  // 新增：印记演示卡（通用级）
  soul_reaper: { name: '噬魂死神', atk: 2, hp: 1, cost: 0, costType: 'gem', gemCost: ['orange','green'],     sigils: ['death_touch'],   bloodValue: 1, color: '#7a2a4a', glyph: '死' },
  // [daily 2026-08-09] 冰晶刺客
  frost_assassin: { name: '冰晶刺客', atk: 2, hp: 1, cost: 0, costType: 'gem', gemCost: ['blue'],              sigils: ['sharp_quills'], bloodValue: 1, color: '#4a8ad0', glyph: '冰' },
  // [daily 2026-08-09] 石鳞卫
  stone_scale: { name: '石鳞卫',   atk: 1, hp: 3, cost: 0, costType: 'gem', gemCost: ['green'],               sigils: ['armored'],       bloodValue: 1, color: '#5a7a4a', glyph: '岩' },

  // [daily 2026-08-12] 霜灵
  frostling:  { name: '霜灵',     atk: 1, hp: 2, cost: 0, costType: 'gem', gemCost: ['blue'],                 sigils: ['frenzy'],        bloodValue: 1, color: '#4a8ad0', glyph: '霜' },

  // [daily 2026-08-15] 熔岩哨
  lava_sentinel: { name: '熔岩哨', atk: 1, hp: 2, cost: 0, costType: 'gem', gemCost: ['orange'],               sigils: ['regen'],         bloodValue: 1, color: '#e07a3a', glyph: '熔' },

  // [daily 2026-08-30] 苔绒精（魔石阵营首张「断尾」印记卡：死亡随机得一只松鼠；需绿魔石）
  moss_imp:    { name: '苔绒精', atk: 1, hp: 2, cost: 0, costType: 'gem', gemCost: ['green'],                 sigils: ['loose_tail'],    bloodValue: 1, color: '#3a9a5a', glyph: '绒' },

  // [daily 2026-08-31] 琥珀兽（补跑；需橙魔石，2/2 狂热滚攻）
  amber_beast: { name: '琥珀兽', atk: 2, hp: 2, cost: 0, costType: 'gem', gemCost: ['orange'],                 sigils: ['frenzy'],        bloodValue: 1, color: '#e0a03a', glyph: '琥' },

  // [daily 2026-09-01] 荆棘藤（补跑；需绿魔石，2/2 尖刺反伤藤蔓）
  thorn_vine:  { name: '荆棘藤', atk: 2, hp: 2, cost: 0, costType: 'gem', gemCost: ['green'],                  sigils: ['sharp_quills'],  bloodValue: 1, color: '#3a8a4a', glyph: '蔓' },

  // [daily 2026-09-02] 双生魔（补跑；需绿+蓝双魔石，2/2 连击）
  twin_fiend:  { name: '双生魔', atk: 2, hp: 2, cost: 0, costType: 'gem', gemCost: ['green','blue'],           sigils: ['double_strike'], bloodValue: 1, color: '#6a4a8a', glyph: '双' },

  // [daily 2026-09-04] 赤瞳魔（补跑；需橙魔石，1/1 致死+易碎：斩杀一次即碎，一次性处决）
  crimson_eye: { name: '赤瞳魔', atk: 1, hp: 1, cost: 0, costType: 'gem', gemCost: ['orange'],                 sigils: ['death_touch','brittle'], bloodValue: 1, color: '#c05a3a', glyph: '瞳' },

  // [daily 2026-09-06] 焰晶兽（需橙+蓝魔石，2/2 尖刺反伤，魔石阵营补一张双色尖刺）
  flame_shard: { name: '焰晶兽', atk: 2, hp: 2, cost: 0, costType: 'gem', gemCost: ['orange','blue'],           sigils: ['sharp_quills'], bloodValue: 1, color: '#d4582a', glyph: '焰' },

  // [daily 2026-09-08] 霜甲卫（补跑；需蓝魔石，1/3 厚甲挡位，魔石阵营补一张低攻铁卫）
  frost_ward: { name: '霜甲卫', atk: 2, hp: 2, cost: 0, costType: 'gem', gemCost: ['blue'],                     sigils: ['armored'], bloodValue: 1, color: '#6a8aba', glyph: '凌' },

  // [daily 2026-09-10] 苔鳞卫（补跑；需绿+蓝魔石，1/3 厚甲挡位，双色位里的廉价墙）
  moss_ward: { name: '苔鳞卫', atk: 2, hp: 3, cost: 0, costType: 'gem', gemCost: ['green','blue'],              sigils: ['armored'], bloodValue: 1, color: '#5a8a6a', glyph: '藓' },

  // [daily 2026-09-13] 琥珀灵（橙 1/3 厚甲，魔石阵营廉价墙位）
  amber_wisp: { name: '琥珀灵', atk: 3, hp: 3, cost: 0, costType: 'gem', gemCost: ['orange'],         sigils: ['armored'], bloodValue: 1, color: '#c98a2a', glyph: '珀' },
  // [daily 2026-09-15] 翡蛛（绿 1/2 致死，魔石阵营首张单绿致死）
  jade_spider: { name: '翡蛛', atk: 3, hp: 2, cost: 0, costType: 'gem', gemCost: ['green'],          sigils: ['death_touch'], bloodValue: 1, color: '#3a8a5a', glyph: '翡' },
  // [daily 2026-09-17] 钴枭（蓝 1/3 飞行，魔石阵营首张飞行墙）
  cobalt_owl: { name: '钴枭', atk: 3, hp: 3, cost: 0, costType: 'gem', gemCost: ['blue'],           sigils: ['airborne'], bloodValue: 1, color: '#3a5a9a', glyph: '钴' },
  // [daily 2026-09-19] 曜石豕（橙+绿 2/2 厚甲，符文魔像的减伤变体）
  obsidian_boar: { name: '曜石豕', atk: 4, hp: 4, cost: 0, costType: 'gem', gemCost: ['orange','green'], sigils: ['armored'], bloodValue: 1, color: '#7a4a2a', glyph: '曜' },
  // [daily 2026-09-21] 汐魔（绿+蓝 2/2 剧毒，奇美拉的带毒变体）
  tidal_fiend: { name: '汐魔', atk: 4, hp: 4, cost: 0, costType: 'gem', gemCost: ['green','blue'],   sigils: ['poison_touch'], bloodValue: 1, color: '#2a7a8a', glyph: '汐' },
  // [daily 2026-09-23] 焱犬（橙+蓝 2/2 狂热，蝎尾狮的狂热变体）
  ember_hound: { name: '焱犬', atk: 4, hp: 4, cost: 0, costType: 'gem', gemCost: ['orange','blue'],  sigils: ['frenzy'], bloodValue: 1, color: '#d45a2a', glyph: '焱' },
  // [daily 2026-09-24] 棱镜魔像（三色 3/3 白板，大法师之下的三色打手）
  prism_golem: { name: '棱镜魔像', atk: 6, hp: 6, cost: 0, costType: 'gem', gemCost: ['orange','green','blue'], sigils: [], bloodValue: 1, color: '#9a7aba', glyph: '棱' },

  // [daily 2026-09-26] 焰晶蜥（0 费 3/2 单橙石，魔石阵营单宝石高攻位）
  flame_lizard: { name: '焰晶蜥', atk: 3, hp: 2, cost: 0, costType: 'gem', gemCost: ['orange'], sigils: [], bloodValue: 1, color: '#e67e22', glyph: '烁' },
  // [daily 2026-09-28] 藤鞭树妖（0 费 1/3 回复 单绿石，魔石阵营续航墙）
  vine_wraith: { name: '藤鞭树妖', atk: 1, hp: 3, cost: 0, costType: 'gem', gemCost: ['green'], sigils: ['regen'], bloodValue: 1, color: '#27ae60', glyph: '妖' },
  // [daily 2026-09-30] 夕晶像（0 费 3/3 双石（橙蓝），魔石阵营双色主力位）
  dusk_idol: { name: '夕晶像', atk: 3, hp: 3, cost: 0, costType: 'gem', gemCost: ['orange','blue'], sigils: [], bloodValue: 1, color: '#6a2a4a', glyph: '夕' },
  // [daily 2026-10-02] 星穹元素（0 费 5/5 三石，棱镜魔像与不灭凤凰之间的档位）
  astral_elemental: { name: '星穹元素', atk: 5, hp: 5, cost: 0, costType: 'gem', gemCost: ['orange','green','blue'], sigils: [], bloodValue: 1, color: '#1a1a2a', glyph: '穹' },

  // [daily 2026-10-04] 霜蚺（0 费 2/3 单蓝石 厚甲，魔石阵营蓝系防御墙，需场上已有蓝魔石）
  frost_boa: { name: '霜蚺', atk: 2, hp: 3, cost: 0, costType: 'gem', gemCost: ['blue'], sigils: ['armored'], bloodValue: 1, color: '#2a6a9a', glyph: '蚺' },

  // [daily 2026-10-06] 翠甲卫（0 费 2/3 单绿石 厚甲，魔石阵营绿系防御墙，需场上已有绿魔石）
  jade_warden: { name: '翠甲卫', atk: 2, hp: 3, cost: 0, costType: 'gem', gemCost: ['green'], sigils: ['armored'], bloodValue: 1, color: '#3a8a5a', glyph: '甲' },

  // [daily 2026-10-14] 灼灵（0 费 单橙石 1/2 回复，魔石阵营橙系续航位）
  scorch_wisp: { name: '灼灵', atk: 1, hp: 2, cost: 0, costType: 'gem', gemCost: ['orange'], sigils: ['regen'], bloodValue: 1, color: '#e07a3a', glyph: '灼' },
  // [daily 2026-10-15] 霂灵（0 费 单绿石 2/1 断尾，魔石阵营绿系骚扰位）
  mist_sprite: { name: '霂灵', atk: 2, hp: 1, cost: 0, costType: 'gem', gemCost: ['green'], sigils: ['loose_tail'], bloodValue: 1, color: '#3a9a5a', glyph: '霂' },
  // [daily 2026-10-16] 霰像（0 费 单蓝石 1/3 厚甲，魔石阵营蓝系防御墙）
  hail_idol: { name: '霰像', atk: 1, hp: 3, cost: 0, costType: 'gem', gemCost: ['blue'], sigils: ['armored'], bloodValue: 1, color: '#2a6a9a', glyph: '霰' },
  // [daily 2026-10-07] 烈枪魔（0 费 单橙石 2/2 连击，魔石阵营橙系连击位）
  flame_lance: { name: '烈枪魔', atk: 2, hp: 2, cost: 0, costType: 'gem', gemCost: ['orange'], sigils: ['double_strike'], bloodValue: 1, color: '#d4582a', glyph: '枪' },
  // [daily 2026-10-08] 霜爪灵（0 费 单蓝石 2/2 狂热，魔石阵营蓝系滚攻位）
  frost_claw: { name: '霜爪灵', atk: 2, hp: 2, cost: 0, costType: 'gem', gemCost: ['blue'], sigils: ['frenzy'], bloodValue: 1, color: '#2a6a9a', glyph: '爪' },

  // ==========================================================================
  // [daily 2026-10-17] 潮汐兽（0 费 单蓝石 2/2 群聚，魔石阵营蓝系增益位）
  tide_beast: { name: '潮汐兽', atk: 2, hp: 2, cost: 0, costType: 'gem', gemCost: ['blue'], sigils: ['pack'], bloodValue: 1, color: '#2a6a9a', glyph: '潮' },

  // [daily 2026-10-21] 焰甲兽（0 费 单橙石 2/3 厚甲，魔石阵营橙系防御墙）
  flame_plate_beast: { name: '焰甲兽', atk: 2, hp: 3, cost: 0, costType: 'gem', gemCost: ['orange'], sigils: ['armored'], bloodValue: 1, color: '#e67e22', glyph: '燚' },
  // [daily 2026-10-22] 萃刃灵（0 费 单绿石 3/2 连击，魔石阵营绿系连击位）
  jade_blade_wisp: { name: '萃刃灵', atk: 3, hp: 2, cost: 0, costType: 'gem', gemCost: ['green'], sigils: ['double_strike'], bloodValue: 1, color: '#27ae60', glyph: '萃' },
  // [daily 2026-10-23] 瀚海卫（0 费 单蓝石 3/3 厚甲，魔石阵营蓝系铁卫，需场上已有蓝魔石）
  ocean_ward: { name: '瀚海卫', atk: 3, hp: 3, cost: 0, costType: 'gem', gemCost: ['blue'], sigils: ['armored'], bloodValue: 1, color: '#2980b9', glyph: '瀚' },
  // [daily 2026-10-25] 焰虺（0 费 单橙石 2/2 毒触，魔石阵营橙系毒打手，需场上已有橙魔石）
  ember_asp: { name: '焰虺', atk: 2, hp: 2, cost: 0, costType: 'gem', gemCost: ['orange'], sigils: ['poison_touch'], bloodValue: 1, color: '#e67e22', glyph: '虺' },

  // [daily 2026-10-27] 焰尾灵（0 费 单橙石 2/1 断尾，魔石阵营橙系骚扰位）
  flame_tail_wisp: { name: '焰尾灵', atk: 2, hp: 1, cost: 0, costType: 'gem', gemCost: ['orange'], sigils: ['loose_tail'], bloodValue: 1, color: '#e67e22', glyph: '尾' },
  // [daily 2026-10-28] 青焰兽（0 费 单绿石 2/2 狂热，魔石阵营绿系滚攻位）
  jade_flame_beast: { name: '青焰兽', atk: 2, hp: 2, cost: 0, costType: 'gem', gemCost: ['green'], sigils: ['frenzy'], bloodValue: 1, color: '#27ae60', glyph: '青' },
  // [daily 2026-10-29] 寒毒蛛（0 费 单蓝石 2/2 毒触，魔石阵营蓝系毒打手）
  frost_venom_spider: { name: '寒毒蛛', atk: 2, hp: 2, cost: 0, costType: 'gem', gemCost: ['blue'], sigils: ['poison_touch'], bloodValue: 1, color: '#2980b9', glyph: '蛛' },

  // [daily 2026-11-01] 霜镝卫（0 费 单蓝石 2/2 尖刺，魔石阵营蓝系反伤墙，需场上已有蓝魔石）
  frost_needle: { name: '霜镝卫', atk: 2, hp: 2, cost: 0, costType: 'gem', gemCost: ['blue'], sigils: ['sharp_quills'], bloodValue: 1, color: '#3a7ab0', glyph: '镝' },

  // [daily 2026-11-07] 霜尾鳐（0 费 单蓝石 2/3 断尾，魔石阵营蓝系逃生位，贴线 frost_boa 2/3 厚甲：同身板换「活下来」而非「少掉血」）
  frost_ray: { name: '霜尾鳐', atk: 2, hp: 3, cost: 0, costType: 'gem', gemCost: ['blue'], sigils: ['loose_tail'], bloodValue: 1, color: '#2a6a9a', glyph: '鳐' },

  // 时砂阵营（sand）：核心创新点 = 召唤方式——消耗「剩余出牌时间」(pl.seconds) 召唤，不可透支。
  // 单位数值曲线 1:1 镜像能量阵营（同费同级、攻防分布完全一致：1 费×7 / 2 费×9 /
  // 3 费×3 / 4 费×2 / 0 费×1），仅替换主题化的名字与印记，以保证「消耗秒数」这一
  // 新机制不会破坏六阵营整体平衡（时砂胜率与能量对齐，约 45-54%）。pl.seconds 每回合开局由
  // beginTurn 写入「爬升预算」= BASE + 己方回合数×STEP、封顶 CAP（默认 2/1/4 秒），真实流逝
  // + 出牌扣减都会消耗它，归零则回合结束——时间即资源、不跨回合累计（每回合从 BASE 重计）。
  // 成本曲线已压到 ≤ CAP(4秒)，保证每张牌在预算内可打出。
  sand_pebble:     { name: '砂砾',   atk: 0, hp: 1, cost: 2, costType: 'sand', sigils: [],                  bloodValue: 1, color: '#c2b280', glyph: '砾' },
  sand_apprentice: { name: '时砂学徒', atk: 1, hp: 1, cost: 4, costType: 'sand', sigils: [],                bloodValue: 1, color: '#d8c48a', glyph: '徒' },
  pendulum:        { name: '钟摆兽', atk: 2, hp: 2, cost: 3, costType: 'sand', sigils: ['sharp_quills'],  bloodValue: 1, color: '#c9a24a', glyph: '摆' },
  chrono_twin:     { name: '双刻兽', atk: 2, hp: 2, cost: 3, costType: 'sand', sigils: ['sharp_quills'],  bloodValue: 1, color: '#d0a84a', glyph: '孪' },
  sand_swift:      { name: '流沙隼', atk: 2, hp: 1, cost: 3, costType: 'sand', sigils: ['airborne'],        bloodValue: 1, color: '#c8b070', glyph: '隼' },
  gear_beetle:     { name: '齿甲',   atk: 2, hp: 2, cost: 3, costType: 'sand', sigils: ['sharp_quills'],    bloodValue: 1, color: '#9a8a4a', glyph: '甲' },
  sand_panther:    { name: '时影豹', atk: 2, hp: 2, cost: 3, costType: 'sand', sigils: [],                  bloodValue: 1, color: '#a98a4a', glyph: '影' },
  sand_wisp:       { name: '流沙精', atk: 1, hp: 2, cost: 3, costType: 'sand', sigils: ['poison_touch'],    bloodValue: 1, color: '#b59a4a', glyph: '沙' },
  clock_hound:     { name: '时犬',   atk: 1, hp: 2, cost: 3, costType: 'sand', sigils: ['frenzy'],          bloodValue: 1, color: '#a98a4a', glyph: '犬' },
  rewind_owl:      { name: '回溯枭', atk: 2, hp: 2, cost: 3, costType: 'sand', sigils: ['regen'],           bloodValue: 1, color: '#a9b0c0', glyph: '枭' },
  sand_eagle:      { name: '时涡鹰', atk: 2, hp: 2, cost: 4, costType: 'sand', sigils: ['airborne'],        bloodValue: 1, color: '#7fb0c0', glyph: '涡' },
  chrono_knight:    { name: '时之骑士', atk: 2, hp: 2, cost: 4, costType: 'sand', sigils: ['armored'],       bloodValue: 1, color: '#b8a85a', glyph: '骑' },
  sand_golem:      { name: '砂岩魔像', atk: 2, hp: 2, cost: 4, costType: 'sand', sigils: ['regen'],          bloodValue: 1, color: '#c8b070', glyph: '像' },
  hourglass_titan: { name: '沙漏泰坦', atk: 1, hp: 3, cost: 4, costType: 'sand', sigils: ['frenzy'],         bloodValue: 1, color: '#e0b03a', glyph: '泰' },
  chronolord:      { name: '时主',   atk: 1, hp: 3, cost: 4, costType: 'sand', sigils: ['undying','regen'], bloodValue: 1, color: '#d0b060', glyph: '主' },
  eternal_sand:    { name: '永恒之砂', atk: 2, hp: 3, cost: 4, costType: 'sand', sigils: ['regen','undying'], bloodValue: 1, color: '#ffd24a', glyph: '永', premium: true },

  // —— 机械 / 钟表 / 指针 主题卡（v0.7.0 新增，替换 8 张通用砂生物填充卡）——
  mainspring_mouse: { name: '发条鼠',   atk: 1, hp: 1, cost: 3, costType: 'sand', sigils: ['loose_tail'],    bloodValue: 1, color: '#b08d57', glyph: '鼠' },
  gear_fly:        { name: '齿轮蝇',   atk: 1, hp: 2, cost: 4, costType: 'sand', sigils: ['airborne'],       bloodValue: 1, color: '#9a8a4a', glyph: '蝇' },
  escapement:      { name: '擒纵轮',   atk: 1, hp: 2, cost: 3, costType: 'sand', sigils: [],                 bloodValue: 1, color: '#a8985a', glyph: '擒' },
  hairspring:      { name: '游丝',     atk: 1, hp: 3, cost: 4, costType: 'sand', sigils: ['regen'],          bloodValue: 1, color: '#c0c0d0', glyph: '丝' },
  second_hand:     { name: '秒针',     atk: 1, hp: 1, cost: 3, costType: 'sand', sigils: ['airborne'], bloodValue: 1, color: '#c9a24a', glyph: '秒' },
  hour_hand:       { name: '时针',     atk: 1, hp: 3, cost: 3, costType: 'sand', sigils: ['armored'],        bloodValue: 1, color: '#b8a85a', glyph: '时' },
  minute_hand:     { name: '分针',     atk: 2, hp: 3, cost: 4, costType: 'sand', sigils: ['sharp_quills'],   bloodValue: 1, color: '#c9a24a', glyph: '分' },
  brass_automaton: { name: '黄铜傀儡', atk: 2, hp: 3, cost: 4, costType: 'sand', sigils: [],                 bloodValue: 1, color: '#b08d57', glyph: '铜' },

  // [daily 2026-09-07] 沙钟螺（补跑；3 秒 1/3 慢速挡位，时砂阵营首张纯墙）
  sand_snail: { name: '沙钟螺', atk: 1, hp: 2, cost: 3, costType: 'sand', sigils: [],                       bloodValue: 1, color: '#c2b184', glyph: '钟' },

  // [daily 2026-09-09] 沙羽虫（补跑；4 秒飞行 2/2，齿轮蝇上位版）
  sand_moth: { name: '沙羽虫', atk: 1, hp: 2, cost: 4, costType: 'sand', sigils: ['airborne'],              bloodValue: 1, color: '#cbb27a', glyph: '羽' },

  // [daily 2026-09-11] 沙丘兽（补跑；4 秒 2/3 素白中坚，沙漏泰坦之下的平价选项）
  dune_beast: { name: '沙丘兽', atk: 2, hp: 3, cost: 4, costType: 'sand', sigils: [],                       bloodValue: 1, color: '#d2b478', glyph: '丘' },

  // [daily 2026-09-13] 沙蜱（2 秒 1/1 最廉价铺场位）
  sand_mite: { name: '沙蜱', atk: 1, hp: 1, cost: 2, costType: 'sand', sigils: [],                       bloodValue: 1, color: '#c2b184', glyph: '蜱' },
  // [daily 2026-09-15] 琉雀（3 秒 1/2 飞行，秒针的血量上位版）
  glass_finch: { name: '琉雀', atk: 1, hp: 2, cost: 3, costType: 'sand', sigils: ['airborne'],              bloodValue: 1, color: '#8ab0c0', glyph: '琉' },
  // [daily 2026-09-17] 盘犬（3 秒 2/1 白板，时影豹的低血变体）
  dial_hound: { name: '盘犬', atk: 2, hp: 1, cost: 3, costType: 'sand', sigils: [],                       bloodValue: 1, color: '#b08d57', glyph: '盘' },
  // [daily 2026-09-19] 锤卫（4 秒 1/3 厚甲，时针的升费版）
  pendulum_guard: { name: '锤卫', atk: 1, hp: 2, cost: 4, costType: 'sand', sigils: ['armored'],              bloodValue: 1, color: '#a08a6a', glyph: '砣' },
  // [daily 2026-09-21] 淤爬者（4 秒 2/2 白板，黄铜傀儡的低血变体）
  silt_crawler: { name: '淤爬者', atk: 1, hp: 2, cost: 4, costType: 'sand', sigils: [],                       bloodValue: 1, color: '#b0a080', glyph: '淤' },
  // [daily 2026-09-23] 劫甲（4 秒 2/2 厚甲，时之骑士的低配版）
  aeon_beetle: { name: '劫甲', atk: 2, hp: 2, cost: 4, costType: 'sand', sigils: ['armored'],              bloodValue: 1, color: '#8f7f5f', glyph: '劫' },

  // [daily 2026-09-26] 沙粒灵（2 秒 1/1 断尾，时砂阵营 2 秒铺场位）
  sand_mote: { name: '沙粒灵', atk: 1, hp: 1, cost: 2, costType: 'sand', sigils: ['loose_tail'], bloodValue: 1, color: '#d8c48a', glyph: '粒' },
  // [daily 2026-09-28] 漏刻（3 秒 2/2 白板，时砂阵营 3 秒均衡位）
  clepsydra: { name: '漏刻', atk: 2, hp: 2, cost: 3, costType: 'sand', sigils: [], bloodValue: 1, color: '#c9a24a', glyph: '漏' },
  // [daily 2026-09-30] 黄铜日晷（4 秒 2/2 回复，时砂阵营 4 秒续航位）
  brass_sundial: { name: '黄铜日晷', atk: 1, hp: 2, cost: 4, costType: 'sand', sigils: ['regen'], bloodValue: 1, color: '#b59a4a', glyph: '晷' },
  // [daily 2026-10-02] 蜃楼（4 秒 2/2 断尾，时砂阵营收尾位）
  mirage: { name: '蜃楼', atk: 2, hp: 2, cost: 4, costType: 'sand', sigils: ['loose_tail'], bloodValue: 1, color: '#9a8a4a', glyph: '蜃' },
  // [daily 2026-10-07] 砂棘（3 秒 2/2 尖刺，时砂阵营反伤挡位）
  sand_spike: { name: '砂棘', atk: 2, hp: 2, cost: 3, costType: 'sand', sigils: ['sharp_quills'], bloodValue: 1, color: '#c9a24a', glyph: '棘' },
  // [daily 2026-10-08] 砂隼（3 秒 2/1 飞行，时砂阵营飞行骚扰位）
  sand_skylark: { name: '砂隼', atk: 2, hp: 1, cost: 3, costType: 'sand', sigils: ['airborne'], bloodValue: 1, color: '#c8b070', glyph: '隼' },
  // [daily 2026-10-09] 砂岩卫（4 秒 2/2 厚甲，时砂阵营高费铁卫）
  sandstone_ward: { name: '砂岩卫', atk: 2, hp: 2, cost: 4, costType: 'sand', sigils: ['armored'], bloodValue: 1, color: '#b8a85a', glyph: '岩' },
  // [daily 2026-10-10] 时砂怒兽（3 秒 2/2 狂热，时砂阵营滚雪球位）
  chrono_fury: { name: '时砂怒兽', atk: 2, hp: 2, cost: 3, costType: 'sand', sigils: ['frenzy'], bloodValue: 1, color: '#e0b03a', glyph: '怒' },
  // [daily 2026-10-11] 砂砾精（2 秒 1/1 断尾，时砂阵营廉价铺场位）
  sand_grit: { name: '砂砾精', atk: 1, hp: 1, cost: 2, costType: 'sand', sigils: ['loose_tail'], bloodValue: 1, color: '#d8c48a', glyph: '砾' },
  // [daily 2026-10-11] 砂翼蛾（4 秒 1/2 飞行，时砂阵营飞行续航位）
  sand_wingmoth: { name: '砂翼蛾', atk: 1, hp: 2, cost: 4, costType: 'sand', sigils: ['airborne'], bloodValue: 1, color: '#9a8a4a', glyph: '翼' },
  // [daily 2026-10-12] 永恒沙魂（4 秒 2/2 不死，时砂阵营高费续航墙）
  eternal_sandwraith: { name: '永恒沙魂', atk: 2, hp: 2, cost: 4, costType: 'sand', sigils: ['undying'], bloodValue: 1, color: '#ffd24a', glyph: '魂' },

  // [daily 2026-10-26] 摆轮（3 秒 1/2 头狼，时砂阵营首张「pack」增益位，补齐印记轮换）
  balance_wheel: { name: '摆轮', atk: 1, hp: 1, cost: 3, costType: 'sand', sigils: ['pack'], bloodValue: 1, color: '#b59a4a', glyph: '轮' },
  // [daily 2026-10-26] 时刃（4 秒 2/2 连击，时砂阵营首张「double_strike」打手，贴线 minute_hand 同费档）
  chrono_blade: { name: '时刃', atk: 2, hp: 1, cost: 4, costType: 'sand', sigils: ['double_strike'], bloodValue: 1, color: '#c8b070', glyph: '刻' },
  // [daily 2026-10-18] 沙矛手（2 秒 2/1 白板，时砂阵营 2 秒进攻位）
  sand_spearman: { name: '沙矛手', atk: 1, hp: 1, cost: 2, costType: 'sand', sigils: [], bloodValue: 1, color: '#c9b47a', glyph: '矛' },
  // [daily 2026-10-19] 沙荆苗（2 秒 1/2 尖刺，时砂阵营 2 秒反伤炮灰）
  sand_thorn: { name: '沙荆苗', atk: 1, hp: 2, cost: 2, costType: 'sand', sigils: ['sharp_quills'], bloodValue: 1, color: '#a8a05a', glyph: '荆' },
  // [daily 2026-10-26] 时狡兔（3 秒 2/2 断尾，时砂阵营 3 秒逃生位）
  chrono_hare: { name: '时狡兔', atk: 1, hp: 2, cost: 3, costType: 'sand', sigils: ['loose_tail'], bloodValue: 1, color: '#c0a870', glyph: '兔' },
  // [daily 2026-10-28] 日晷巨像（4 秒 3/2 白板，时砂阵营 4 秒进攻位）
  sundial_colossus: { name: '日晷巨像', atk: 2, hp: 2, cost: 4, costType: 'sand', sigils: [], bloodValue: 1, color: '#b8a05a', glyph: '晷' },
  // [daily 2026-10-30] 沙蛹（3 秒 1/2 白板，时砂阵营挡位）
  // 2026-11-01 平衡：2 秒→3 秒。顶费降到 4 秒后，时砂唯一还留在 2 秒档的牌就是它；2 秒档意味着
  // 「第 1 回合就能白嫖一个挡位」，把 2 秒档整体收掉（时砂最低费改为 3 秒），前期节奏与其他阵营对齐。
  sand_larva: { name: '沙蛹', atk: 1, hp: 2, cost: 3, costType: 'sand', sigils: [], bloodValue: 1, color: '#c2b184', glyph: '蛹' },

  // ==========================================================================
  // 军威阵营（morale）：核心创新点 = 召唤方式——消耗「士气」召唤。士气由「交战造成
  // 伤害」累积（攻击敌方单位 +1/伤害、致死算满血、尖刺反伤同样产士气），跨回合累计、
  // 存量封顶 MORALE_CAP、单回合获取封顶 MORALE_GAIN_PER_TURN_CAP、开局 0、无无偿发放。
  // **攻击天平（直击空列/飞行越界）不再产士气**——初版含此导致 88% 失衡（攻击取胜动作
  // 既推胜利又滚经济双重碾压），改交战伤害后才平衡。用户要求「最廉价单位、费用相对高」，
  // 故身材压到廉价端（同费比其它阵营略弱），靠「打敌方单位即回本」的正反馈滚雪球。
  // 0费×1 / 1费×3 / 2费×6 / 3费×3 / 4费×3 + 1 付费神话。
  // [balance 2026-11-28] 战鼓手 1/1→1/2：开局必送的 0 费腿是军威 T1 唯一动作，+1 血提高首回合存活与士气启动率（v0.7.16 骸骨核心卡 +1 血先例：改高频旧卡有效、加新卡无效）
  war_drummer:      { name: '战鼓手',   atk: 1, hp: 2, cost: 0, costType: 'morale', sigils: [],                bloodValue: 1, color: '#c89a6a', glyph: '鼓' },
  // [balance 2026-11-28] 战笛手 1/1→2/1：brittle 位血量无意义，改攻提高单次冲击的伤害/士气收益
  war_piper:        { name: '战笛手',   atk: 2, hp: 1, cost: 1, costType: 'morale', sigils: ['brittle'],       bloodValue: 1, color: '#c09060', glyph: '笛' },
  outrider:         { name: '游骑',     atk: 2, hp: 1, cost: 1, costType: 'morale', sigils: [],                bloodValue: 1, color: '#b5754a', glyph: '骑' },
  scout_raven:      { name: '斥候鸦',   atk: 1, hp: 2, cost: 1, costType: 'morale', sigils: ['airborne'],      bloodValue: 1, color: '#9a8a6a', glyph: '鸦' },
  // [balance 2026-11-28] 矛兵 2/1→2/2：军威 1 费高频白板 +1 血，直击冷启动瓶颈（前两回合可上场牌的存活率）
  spearman:         { name: '矛兵',     atk: 2, hp: 2, cost: 1, costType: 'morale', sigils: [],                bloodValue: 1, color: '#b07040', glyph: '矛' },
  warhound:         { name: '战犬',     atk: 2, hp: 1, cost: 2, costType: 'morale', sigils: [],                bloodValue: 1, color: '#a85a2a', glyph: '犬' },
  pikeman:          { name: '长矛兵',   atk: 1, hp: 3, cost: 2, costType: 'morale', sigils: [],                bloodValue: 1, color: '#a05a30', glyph: '枪' },
  drummer_chief:    { name: '鼓长',     atk: 2, hp: 2, cost: 2, costType: 'morale', sigils: ['frenzy'],        bloodValue: 1, color: '#b06030', glyph: '帅' },
  shield_guard:     { name: '盾卫',     atk: 1, hp: 4, cost: 2, costType: 'morale', sigils: ['armored'],       bloodValue: 1, color: '#9a6a4a', glyph: '盾' },
  standard_bearer:   { name: '旗手',     atk: 2, hp: 2, cost: 2, costType: 'morale', sigils: ['pack'],          bloodValue: 1, color: '#a05028', glyph: '旗' },
  archer:           { name: '弩手',     atk: 2, hp: 1, cost: 2, costType: 'morale', sigils: [],                bloodValue: 1, color: '#b8682a', glyph: '弩' },
  knight_errant:    { name: '游侠骑士', atk: 3, hp: 2, cost: 3, costType: 'morale', sigils: ['armored'],       bloodValue: 1, color: '#9a4a1a', glyph: '侠' },
  berserker:        { name: '狂战士',   atk: 2, hp: 2, cost: 3, costType: 'morale', sigils: [],                bloodValue: 1, color: '#8a3a14', glyph: '狂' },
  champion:         { name: '冠军',     atk: 2, hp: 3, cost: 3, costType: 'morale', sigils: ['regen'],         bloodValue: 1, color: '#a05a2a', glyph: '冠' },
  lancer:           { name: '骑枪兵',   atk: 4, hp: 2, cost: 4, costType: 'morale', sigils: ['double_strike'], bloodValue: 1, color: '#7a3a14', glyph: '刺' },
  general:          { name: '将军',     atk: 3, hp: 3, cost: 4, costType: 'morale', sigils: [],                bloodValue: 1, color: '#6a2a10', glyph: '将' },
  war_elephant:    { name: '战象',     atk: 4, hp: 3, cost: 4, costType: 'morale', sigils: ['armored'],       bloodValue: 1, color: '#7a4a1a', glyph: '象' },
  avatar_of_war:    { name: '战神化身', atk: 5, hp: 5, cost: 5, costType: 'morale', sigils: ['regen','undying'],bloodValue: 2, color: '#d4a040', glyph: '神', premium: true },

  // [daily 2026-09-08] 突击兵（补跑；2 费 3/1 高攻脆皮，军威阵营补一张抢天平的快攻位）
  shock_trooper:   { name: '突击兵',   atk: 3, hp: 1, cost: 2, costType: 'morale', sigils: [],                bloodValue: 1, color: '#a84a20', glyph: '突' },

  // [daily 2026-09-10] 盾墙兵（补跑；3 费 2/4 厚身挡位，军威阵营补一张能站住换士气的墙）
  shield_wall:     { name: '盾墙兵',   atk: 2, hp: 4, cost: 3, costType: 'morale', sigils: [],                bloodValue: 1, color: '#8a5a3a', glyph: '墙' },

  // [daily 2026-09-13] 旄卫（1 费 1/2 回复，军威阵营廉价续航位）
  banner_guard: { name: '旄卫', atk: 1, hp: 2, cost: 1, costType: 'morale', sigils: ['regen'], bloodValue: 1, color: '#a08040', glyph: '旄' },
  // [daily 2026-09-15] 号角手（1 费 1/2 群聚，军威阵营首张 1 费增益）
  horn_blower: { name: '号角手', atk: 1, hp: 2, cost: 1, costType: 'morale', sigils: ['pack'], bloodValue: 1, color: '#b08a3a', glyph: '号' },
  // [daily 2026-09-17] 盾姬（2 费 2/2 厚甲，盾卫的攻防互换版）
  shield_maiden: { name: '盾姬', atk: 1, hp: 2, cost: 2, costType: 'morale', sigils: ['armored'], bloodValue: 1, color: '#8a7a5a', glyph: '姬' },
  // [daily 2026-09-19] 前锋（3 费 2/2 狂热，鼓长的升费版）
  vanguard: { name: '前锋', atk: 2, hp: 1, cost: 3, costType: 'morale', sigils: ['frenzy'], bloodValue: 1, color: '#c06030', glyph: '锋' },
  // [daily 2026-09-21] 战轺（4 费 3/2 飞行，军威阵营首张飞行高费）
  war_chariot: { name: '战轺', atk: 2, hp: 2, cost: 4, costType: 'morale', sigils: ['airborne'], bloodValue: 1, color: '#9a6a3a', glyph: '轼' },
  // [daily 2026-09-23] 老练军士（3 费 2/3 白板，盾墙兵的低血版）
  veteran_sergeant: { name: '老练军士', atk: 2, hp: 2, cost: 3, costType: 'morale', sigils: [], bloodValue: 1, color: '#7a6a4a', glyph: '练' },

  // ===================== 神话卡（premium / mythic）=====================
  // 仅可通过魂晶（付费货币）获取：暗夜卡包极低概率掉落 或 直购商店高价购买。
  // 设计原则：比同费用普通卡略强（+1 stat 或多一个印记），但有明确弱点（脆皮/高费/多宝石需求）。
  // 视觉特色：专属宇宙星云背景 + 金色光环 + 动画边框。
  // blood_titan: 比bear(5/4/4)多1攻1血+frenzy，但4费血肉需献祭2只单位。
  blood_titan:    { name: '血肉巨人', atk: 6, hp: 5, cost: 4, costType: 'blood', sigils: ['frenzy'],                bloodValue: 2, color: '#8a0a1a', glyph: '巨', premium: true },
  // vampire_queen: 比dire_wolf(3/3/3)多1血+双印记(回复+致死)，3费需1.5只献祭。
  vampire_queen:  { name: '吸血女王', atk: 3, hp: 4, cost: 3, costType: 'blood', sigils: ['regen','death_touch'],     bloodValue: 2, color: '#6a0a2a', glyph: '吸', premium: true },
  // lich_king: 4费骸骨（需4回合滴流），不死+回复极难杀，但攻击力偏低。
  lich_king:      { name: '巫妖之王', atk: 3, hp: 5, cost: 4, costType: 'bone',  sigils: ['regen','undying'],        bloodValue: 1, color: '#2a1a4a', glyph: '巫', premium: true },
  // bone_dragon: 4费骸骨，飞行+连击=8点直击天平，但3血很脆。
  bone_dragon:    { name: '骨龙',     atk: 4, hp: 3, cost: 4, costType: 'bone',  sigils: ['airborne','double_strike'],bloodValue: 1, color: '#d8d0c0', glyph: '龙', premium: true },
  // omega_core: 5费能量（满能才可出），铁桶+回复，终局终结者。
  omega_core:     { name: '欧米伽核心', atk: 5, hp: 5, cost: 5, costType: 'energy', sigils: ['armored','regen'],      bloodValue: 1, color: '#0a3a5a', glyph: 'Ω',  premium: true },
  // storm_harrier: 3费能量，飞行+连击=8点空袭，但2血极易被远程/法术清除。
  storm_harrier:  { name: '风暴鹞',   atk: 4, hp: 2, cost: 3, costType: 'energy', sigils: ['airborne','double_strike'],bloodValue: 1, color: '#2a6aaa', glyph: '风', premium: true },
  // archmage: 需三色全宝石，双印记(连击+回复)，终极魔石回报。
  archmage:       { name: '大法师',   atk: 4, hp: 4, cost: 0, costType: 'gem', gemCost: ['orange','green','blue'], sigils: ['double_strike','regen'], bloodValue: 1, color: '#6a2a8a', glyph: '法', premium: true },
  // void_phantom: 需2色宝石，飞行+致死，极难被地面单位处理。
  void_phantom:   { name: '虚空幻影', atk: 3, hp: 3, cost: 0, costType: 'gem', gemCost: ['orange','blue'],        sigils: ['airborne','death_touch'], bloodValue: 1, color: '#3a0a3a', glyph: '虚', premium: true },
  // [daily 2026-09-26] 炊烟兵（1 费 1/2 白板，军威阵营廉价铺场位）
  // [balance 2026-11-28] 炊烟兵 1/2→1/3：军威 1 费白板第二张 +1 血，与矛兵同批（均不配印记）
  cookfire_soldier: { name: '炊烟兵', atk: 1, hp: 3, cost: 1, costType: 'morale', sigils: [], bloodValue: 1, color: '#a85a2a', glyph: '炊' },
  // [daily 2026-09-28] 旗枪手（2 费 2/2 白板，军威阵营中费均衡位）
  banner_pikeman: { name: '旗枪手', atk: 2, hp: 2, cost: 2, costType: 'morale', sigils: [], bloodValue: 1, color: '#b07040', glyph: '旌' },
  // [daily 2026-09-30] 云梯兵（3 费 1/3 飞行，军威阵营飞行骚扰位）
  ladderman: { name: '云梯兵', atk: 1, hp: 3, cost: 3, costType: 'morale', sigils: ['airborne'], bloodValue: 1, color: '#9a8a6a', glyph: '梯' },
  // [daily 2026-10-02] 金鼓元帅（4 费 3/3 群聚，将军的增益变体）
  goldrum_marshal: { name: '金鼓元帅', atk: 3, hp: 3, cost: 4, costType: 'morale', sigils: ['pack'], bloodValue: 1, color: '#8a3a14', glyph: '钲' },
  // [daily 2026-10-07] 敢死兵（1 费 2/1 易碎，军威阵营抢天平快攻位）
  death_scout: { name: '敢死兵', atk: 2, hp: 1, cost: 1, costType: 'morale', sigils: ['brittle'], bloodValue: 1, color: '#c09060', glyph: '敢' },
  // [daily 2026-10-08] 旗卫（2 费 2/2 头狼，军威阵营群聚增益位）
  flag_warden: { name: '旗卫', atk: 2, hp: 2, cost: 2, costType: 'morale', sigils: ['pack'], bloodValue: 1, color: '#a05028', glyph: '旂' },
  // [daily 2026-10-09] 铁壁尉（3 费 2/3 厚甲，军威阵营减伤墙）
  iron_warden: { name: '铁壁尉', atk: 2, hp: 3, cost: 3, costType: 'morale', sigils: ['armored'], bloodValue: 1, color: '#8a5a3a', glyph: '尉' },
  // [daily 2026-10-10] 锐骑（2 费 3/1 连击，军威阵营抢攻位）
  sharp_lancer: { name: '锐骑', atk: 3, hp: 1, cost: 2, costType: 'morale', sigils: ['double_strike'], bloodValue: 1, color: '#7a3a14', glyph: '锐' },
  // [daily 2026-10-11] 医护兵（3 费 2/2 回复，军威阵营续航位）
  medic_soldier: { name: '医护兵', atk: 2, hp: 2, cost: 3, costType: 'morale', sigils: ['regen'], bloodValue: 1, color: '#a05a2a', glyph: '医' },
  // [daily 2026-10-12] 飞槊尉（4 费 3/3 飞行，军威阵营飞行高费位）
  flying_spear: { name: '飞槊尉', atk: 3, hp: 3, cost: 4, costType: 'morale', sigils: ['airborne'], bloodValue: 1, color: '#9a6a3a', glyph: '槊' },
  // [daily 2026-10-12] 盾牌兵（2 费 1/3 厚甲，军威阵营廉价墙）
  buckler_soldier: { name: '盾牌兵', atk: 1, hp: 3, cost: 2, costType: 'morale', sigils: ['armored'], bloodValue: 1, color: '#9a6a4a', glyph: '牌' },
  // [daily 2026-10-26] 毒旗手（2 费 1/2 毒触，军威阵营首张「poison_touch」带毒缠斗位，交战产士气与毒触天然契合）
  poison_banner: { name: '毒旗手', atk: 1, hp: 2, cost: 2, costType: 'morale', sigils: ['poison_touch'], bloodValue: 1, color: '#8a6a3a', glyph: '瘴' },
  // [daily 2026-10-18] 军鸽（2 费 2/1 飞行，军威阵营中费飞行骚扰位，斥候鸦的攻击向升费版）
  war_pigeon: { name: '军鸽', atk: 2, hp: 1, cost: 2, costType: 'morale', sigils: ['airborne'], bloodValue: 1, color: '#b0a090', glyph: '鸽' },
  // [daily 2026-10-19] 拒马（2 费 1/3 尖刺，军威阵营反伤挡位，营地工事主题）
  caltrop: { name: '拒马', atk: 1, hp: 3, cost: 2, costType: 'morale', sigils: ['sharp_quills'], bloodValue: 1, color: '#8a6a4a', glyph: '拒' },
  // [daily 2026-10-27] 塔盾兵（4 费 2/4 厚甲，军威阵营高费铁壁位，盾卫的升费版）
  tower_shield: { name: '塔盾兵', atk: 2, hp: 4, cost: 4, costType: 'morale', sigils: ['armored'], bloodValue: 1, color: '#7a5a3a', glyph: '塔' },
  // [daily 2026-10-29] 戟兵（3 费 3/2 白板，军威阵营中费打手，游侠骑士的无甲版）
  halberdier: { name: '戟兵', atk: 3, hp: 3, cost: 3, costType: 'morale', sigils: [], bloodValue: 1, color: '#a05a2a', glyph: '戟' },

  // ===== [balance 2026-11-14] 军威补强包（5 张）=====
  // 背景：军威卡池长期停在 42 张（血肉已 81 张），且 5 费只有 1 张 premium「战神化身」，
  // 4 费仅 7 张——顶费断层导致军威后期只能靠中费堆叠，胜率从 45.7% 缓降到 45.1%。
  // 本包按「补顶费 + 补曲线空档」设计，不引入新机制、不新增印记，全部沿用既有 sigil。
  // 边境哨兵（1 费 2/1 回复，军威廉价续航位；游骑 2/1 白板的+回复版）
  border_sentry: { name: '边境哨兵', atk: 2, hp: 1, cost: 1, costType: 'morale', sigils: ['regen'], bloodValue: 1, color: '#b07040', glyph: '境' },
  // 披甲旗手（2 费 2/2 厚甲，军威中费攻守兼备位；盾牌兵 1/3 的攻向变体）
  armored_bearer: { name: '披甲旗手', atk: 2, hp: 2, cost: 2, costType: 'morale', sigils: ['armored'], bloodValue: 1, color: '#9a6a4a', glyph: '披' },
  // 长枪队（3 费 3/3 尖刺，军威中费反伤打手；戟兵 3/3 白板的+尖刺版）
  spear_column: { name: '长枪队', atk: 3, hp: 3, cost: 3, costType: 'morale', sigils: ['sharp_quills'], bloodValue: 1, color: '#a84a20', glyph: '列' },
  // 旗阵长（4 费 4/4 群聚，军威高费主力；金鼓元帅 3/3 群聚的攻击向上位）
  phalanx_captain: { name: '旗阵长', atk: 4, hp: 4, cost: 4, costType: 'morale', sigils: ['pack'], bloodValue: 1, color: '#8a3a14', glyph: '阵' },
  // 重装旗督（5 费 4/5 厚甲，军威首个非 premium 顶费墙；填 5 费只有战神化身的断层）
  banner_lord: { name: '重装旗督', atk: 4, hp: 5, cost: 5, costType: 'morale', sigils: ['armored'], bloodValue: 2, color: '#7a3a14', glyph: '督' },
  // [daily 2026-11-09] 掌旗兵（2 费 2/3 群聚，军威阵营中费站场枢纽——军威胜率垫底，按「弱阵营给均值偏上」把旗卫的群聚身板上调一格）
  banner_bearer: { name: '掌旗兵', atk: 2, hp: 3, cost: 2, costType: 'morale', sigils: ['pack'], bloodValue: 1, color: '#a8481a', glyph: '纛' },

  // [daily 2026-10-31] 翠牙兽（0 费 单绿石 2/2 连击，魔石阵营绿系连击位）
  verdant_fang: { name: '翠牙兽', atk: 2, hp: 2, cost: 0, costType: 'gem', gemCost: ['green'], sigils: ['double_strike'], bloodValue: 1, color: '#2a7a4a', glyph: '牙' },

  // [daily 2026-11-03] 翠纹蟾（0 费 单绿石 1/3 毒触，魔石阵营绿系防守位，对标 venom_gu 攻防互换）
  jade_toad: { name: '翠纹蟾', atk: 1, hp: 3, cost: 0, costType: 'gem', gemCost: ['green'], sigils: ['poison_touch'], bloodValue: 1, color: '#2a7a4a', glyph: '纹' },

  // [daily 2026-11-04] 蓝晶牙（0 费 单蓝石 2/2 毒触，魔石阵营蓝系带毒打手，对标 demon 的橙系毒触位但换蓝石）
  sapphire_fang: { name: '蓝晶牙', atk: 2, hp: 2, cost: 0, costType: 'gem', gemCost: ['blue'], sigils: ['poison_touch'], bloodValue: 1, color: '#2a4a8a', glyph: '璋' },

  // [daily 2026-11-05] 焚甲兽（0 费 单橙石 2/2 厚甲，魔石阵营橙系防御墙，对标霜蚺/焰甲兽的厚甲位但换橙石，给橙魔石线补一张 2/2 挡位）
  ember_guard: { name: '焚甲兽', atk: 2, hp: 2, cost: 0, costType: 'gem', gemCost: ['orange'], sigils: ['armored'], bloodValue: 1, color: '#c85a2a', glyph: '焚' },

  // [daily 2026-11-11] 炎翼灵（0 费 单橙石 2/2 飞行，魔石阵营橙系飞行骚扰，需场上已有橙魔石）
  ember_wing_wisp: { name: '炎翼灵', atk: 2, hp: 2, cost: 0, costType: 'gem', gemCost: ['orange'], sigils: ['airborne'], bloodValue: 1, color: '#e67e22', glyph: '螽' },

  // [daily 2026-11-12] 翠颚兽（0 费 单绿石 2/3 连击，魔石阵营绿系连击位，需场上已有绿魔石）
  jade_jaw_beast: { name: '翠颚兽', atk: 2, hp: 3, cost: 0, costType: 'gem', gemCost: ['green'], sigils: ['double_strike'], bloodValue: 1, color: '#27ae60', glyph: '蜮' },

  // [daily 2026-11-13] 蓝铠灵（0 费 单蓝石 2/2 厚甲，魔石阵营蓝系防御墙，需场上已有蓝魔石）
  blue_plate_wisp: { name: '蓝铠灵', atk: 2, hp: 2, cost: 0, costType: 'gem', gemCost: ['blue'], sigils: ['armored'], bloodValue: 1, color: '#2980b9', glyph: '蛟' },

  // [daily 2026-11-18] 翠翎灵（0 费 单绿石 2/2 飞行，魔石阵营绿系空中骚扰，需场上已有绿魔石）
  jade_plume_wisp: { name: '翠翎灵', atk: 2, hp: 2, cost: 0, costType: 'gem', gemCost: ['green'], sigils: ['airborne'], bloodValue: 1, color: '#27ae60', glyph: '翩' },

  // [daily 2026-11-19] 蓝釉兽（0 费 单蓝石 2/3 白板，魔石阵营蓝系厚身白板位——蓝系此前只有带印记的 2/2，补一张靠身材站场的纯白板）
  sapphire_glaze_beast: { name: '蓝釉兽', atk: 2, hp: 3, cost: 0, costType: 'gem', gemCost: ['blue'], sigils: [], bloodValue: 1, color: '#2980b9', glyph: '釉' },

  // [daily 2026-11-20] 陶甲兽（0 费 单橙石 3/2 厚甲，魔石阵营橙系攻击向墙位，需场上已有橙魔石）
  clay_plate_beast: { name: '陶甲兽', atk: 3, hp: 2, cost: 0, costType: 'gem', gemCost: ['orange'], sigils: ['armored'], bloodValue: 1, color: '#c85a2a', glyph: '陶' },

  // [daily 2026-11-22] 翠磐兽（0 费 单绿石 3/3 白板，魔石阵营绿系纯身材位——绿系此前只有带印记的 2/3 或 3/2 连击，补一张靠身材站场的白板；需场上已有绿魔石）
  jade_crag_beast: { name: '翠磐兽', atk: 3, hp: 3, cost: 0, costType: 'gem', gemCost: ['green'], sigils: [], bloodValue: 1, color: '#27ae60', glyph: '磐' },

  // [daily 2026-11-23] 焰蕨灵（0 费 单橙石 2/2 尖刺，魔石阵营橙系反伤位，需场上已有橙魔石；贴线 mox 0 费 atk1-3/hp1-3、配 1 个印记）
  ember_fern: { name: '焰蕨灵', atk: 2, hp: 2, cost: 0, costType: 'gem', gemCost: ['orange'], sigils: ['sharp_quills'], bloodValue: 1, color: '#d4582a', glyph: '蕨' },

  // [daily 2026-11-26] 墓蜗（1 费 1/2 白板，骸骨阵营廉价铺场位——骸骨长期偏弱，按「弱阵营给均值偏上」在「费1→1/1」之上多给 1 血）
  grave_snail: { name: '墓蜗', atk: 1, hp: 2, cost: 1, costType: 'bone', sigils: [], bloodValue: 1, color: '#b0a89a', glyph: '蜗' },

  // [daily 2026-11-28] 骨爪鸮（3 费 3/3 狂热，骸骨阵营中费换血打手——骸骨长期偏弱，按「弱阵营给均值偏上」给一张攻防均衡的进攻位）
  bone_talon_bird: { name: '骨爪鸮', atk: 3, hp: 3, cost: 3, costType: 'bone', sigils: ['frenzy'], bloodValue: 1, color: '#9a8a6a', glyph: '鸮' },

  // [daily 2026-11-27] 骨冢（2 费 1/4 厚甲，骸骨阵营防御墙——骸骨 44.3% 偏弱，按「弱阵营给均值偏上」在「费2→1/3」上多给 1 血并配厚甲）
  bone_cairn: { name: '骨冢', atk: 1, hp: 4, cost: 2, costType: 'bone', sigils: ['armored'], bloodValue: 1, color: '#8a9a8a', glyph: '冢' },

  // [daily 2026-11-29] 冢蠹（2 费 2/3 白板，骸骨阵营廉价挡位——骸骨长期偏弱，按「弱阵营给均值偏上」在「费2→1-2/hp1-3」上沿给 2/3 的中位身板）
  tomb_grub_beetle: { name: '冢蠹', atk: 2, hp: 3, cost: 2, costType: 'bone', sigils: [], bloodValue: 1, color: '#8a8a7a', glyph: '蠹' },

  // [daily 2026-11-26] 掠空机（2 费 3/1 飞行，能量阵营廉价空中压制位，贴线「费2→atk3/hp1-3」下限：能量偏强故取 1 血换飞行越界）
  skimmer_mech: { name: '掠空机', atk: 3, hp: 1, cost: 2, costType: 'energy', sigils: ['airborne'], bloodValue: 1, color: '#4a7a9a', glyph: '掠' },

  // [daily 2026-11-28] 静电网蛛（2 费 1/3 死亡接触，能量阵营廉价处决位，贴线「费2→atk3/hp1-3」下限：能量偏强故取低攻换处决）
  static_weaver: { name: '静电网蛛', atk: 1, hp: 3, cost: 2, costType: 'energy', sigils: ['death_touch'], bloodValue: 1, color: '#3a5a7a', glyph: '蛛' },

  // [daily 2026-11-27] 蓄流罐（3 费 2/5 厚甲，能量阵营高血低速坦克——能量 52.6% 偏强，故攻低血高、不配进攻印记）
  flux_jar: { name: '蓄流罐', atk: 2, hp: 5, cost: 3, costType: 'energy', sigils: ['armored'], bloodValue: 1, color: '#5a6a8a', glyph: '罐' },

  // [daily 2026-11-26] 深渊蛸（0 费 单蓝石 2/2 死亡接触，魔石阵营蓝系处决位，需场上已有蓝魔石；贴线 mox 0 费 atk1-3/hp1-3、配 1 个印记）
  abyss_cuttle: { name: '深渊蛸', atk: 2, hp: 2, cost: 0, costType: 'gem', gemCost: ['blue'], sigils: ['death_touch'], bloodValue: 1, color: '#2a5a9a', glyph: '蛸' },

  // [daily 2026-11-28] 赤晶蛭（0 费 单橙石 2/1 狂热，魔石阵营橙系抢攻位，需场上已有橙魔石；贴线 mox 0 费 atk1-3/hp1-3、配 1 个印记）
  ruby_leech: { name: '赤晶蛭', atk: 2, hp: 1, cost: 0, costType: 'gem', gemCost: ['orange'], sigils: ['frenzy'], bloodValue: 1, color: '#c44a2a', glyph: '蛭' },

  // [daily 2026-11-29] 蓝鹦（0 费 单蓝石 2/3 回复，魔石阵营蓝系续航挡位，需场上已有蓝魔石；贴线 mox 0 费 atk1-3/hp1-3、配 1 个印记——低攻换回复避免进攻性超模）
  sapphire_parrot: { name: '蓝鹦', atk: 2, hp: 3, cost: 0, costType: 'gem', gemCost: ['blue'], sigils: ['regen'], bloodValue: 1, color: '#2a6a9a', glyph: '鹦' },

  // [daily 2026-12-01] 崖羚（2 费 3/2 断尾，血肉阵营中位偏下位——blood 52.7% 偏强，取费2 atk3/hp2 下限 + 1 印记，不加剧强势）
  cliff_antelope: { name: '崖羚', atk: 3, hp: 2, cost: 2, costType: 'blood', sigils: ['loose_tail'], bloodValue: 2, color: '#8a7a5a', glyph: '崖' },
  // [daily 2026-12-01] 瘠骨卫（2 费 2/3 回复，骸骨阵营均值偏上位——bone 47.2% 偏弱，按「弱阵营给均值偏上」在费2 atk1-2/hp1-3 上沿给 2/3 + 续航）
  lean_bone_guard: { name: '瘠骨卫', atk: 2, hp: 3, cost: 2, costType: 'bone', sigils: ['regen'], bloodValue: 1, color: '#9a9a8a', glyph: '瘠' },
  // [daily 2026-12-01] 弧戈机（2 费 3/3 尖刺，能量阵营中位偏上位——energy 50.0% 中性，取费2 atk3/hp1-3 上限并配反伤印记）
  arc_glaive: { name: '弧戈机', atk: 3, hp: 3, cost: 2, costType: 'energy', sigils: ['sharp_quills'], bloodValue: 1, color: '#4a6a9a', glyph: '戈' },

  // [daily 2026-12-02] 卜骨师（3 费 1/3 毒触，骸骨阵营远程消耗位——bone 偏弱，费3 atk1-2/hp2-4 取 1/3 + 毒触）
  bone_seer: { name: '卜骨师', atk: 1, hp: 3, cost: 3, costType: 'bone', sigils: ['poison_touch'], bloodValue: 1, color: '#8a8a9a', glyph: '卜' },
  // [daily 2026-12-02] 钢罴机（4 费 4/4 厚甲，能量阵营顶费墙——energy 中性，取费4 atk4-5/hp4 下限 + 厚甲）
  steel_bear_mech: { name: '钢罴机', atk: 4, hp: 4, cost: 4, costType: 'energy', sigils: ['armored'], bloodValue: 1, color: '#5a6a7a', glyph: '罴' },
  // [daily 2026-12-02] 蝣翼灵（0 费 单绿石 1/3 飞行，魔石阵营绿系低攻空中位——mox 53.1% 偏强，取低攻 1/3 + 飞行，避免进攻性超模）
  mayfly_wisp: { name: '蝣翼灵', atk: 1, hp: 3, cost: 0, costType: 'gem', gemCost: ['green'], sigils: ['airborne'], bloodValue: 1, color: '#2a8a5a', glyph: '蝣' },

  // [daily 2026-12-03] 貆獠犬（3 费 3/2 回复，血肉阵营中位偏下位——blood 偏强，费3 atk3/hp3-4 取低血 2 + 续航）
  tan_hound: { name: '貆獠犬', atk: 3, hp: 2, cost: 3, costType: 'blood', sigils: ['regen'], bloodValue: 2, color: '#9a7a5a', glyph: '貆' },
  // [daily 2026-12-03] 鹬骨僧（2 费 2/2 致死，骸骨阵营廉价处决位——bone 偏弱，费2 atk1-2/hp1-3 取 2/2 + 处决）
  snipe_monk: { name: '鹬骨僧', atk: 2, hp: 2, cost: 2, costType: 'bone', sigils: ['death_touch'], bloodValue: 1, color: '#9a8a7a', glyph: '鹬' },
  // [daily 2026-12-03] 蚌壳机（3 费 2/4 厚甲，能量阵营高血低速坦克——energy 中性，低攻高血换站场）
  clam_mech: { name: '蚌壳机', atk: 2, hp: 4, cost: 3, costType: 'energy', sigils: ['armored'], bloodValue: 1, color: '#4a7a8a', glyph: '蚌' },

  // [daily 2026-12-04] 蛎甲骸（3 费 2/4 厚甲，骸骨阵营防御墙——bone 偏弱，费3 atk1-2/hp2-4 取上限 2/4 + 厚甲）
  oyster_bone: { name: '蛎甲骸', atk: 2, hp: 4, cost: 3, costType: 'bone', sigils: ['armored'], bloodValue: 1, color: '#8a9a9a', glyph: '蛎' },
  // [daily 2026-12-04] 蚶刃机（3 费 4/2 尖刺，能量阵营高攻反伤位——energy 中性，高攻低血换反伤）
  razor_clam: { name: '蚶刃机', atk: 4, hp: 2, cost: 3, costType: 'energy', sigils: ['sharp_quills'], bloodValue: 1, color: '#6a7a9a', glyph: '蚶' },
  // [daily 2026-12-04] 貜石兽（0 费 单橙石 2/2 回复，魔石阵营橙系续航位——mox 偏强，取中位身材 + 续航，不给进攻印记）
  jue_beast: { name: '貜石兽', atk: 2, hp: 2, cost: 0, costType: 'gem', gemCost: ['orange'], sigils: ['regen'], bloodValue: 1, color: '#c86a2a', glyph: '貜' },

  // [daily 2026-12-05] 赤麝（2 费 2/3 白板，血肉阵营防守向中位——blood 52.8% 偏强，取费2 atk3/hp2-4 的攻击下限 + 1 血换稳健身材，不配进攻印记）
  crimson_musk_deer: { name: '赤麝', atk: 2, hp: 3, cost: 2, costType: 'blood', sigils: [], bloodValue: 2, color: '#8a5a3a', glyph: '麝' },
  // [daily 2026-12-05] 瘗魂犬（3 费 2/3 不死，骸骨阵营续航中坚——bone 46.4% 偏弱，取费3 atk1-2/hp2-4 上限身材 + 不死，死了返骸骨还能再站起来）
  buried_hound: { name: '瘗魂犬', atk: 2, hp: 3, cost: 3, costType: 'bone', sigils: ['undying'], bloodValue: 1, color: '#8a8a7a', glyph: '瘗' },
  // [daily 2026-12-05] 蓝璃蛾（0 费 单蓝石 2/2 断尾，魔石阵营蓝系骚扰位——mox 52.7% 偏强，取中位身材 + 防守型断尾，不给进攻印记）
  sapphire_glass_moth: { name: '蓝璃蛾', atk: 2, hp: 2, cost: 0, costType: 'gem', gemCost: ['blue'], sigils: ['loose_tail'], bloodValue: 1, color: '#2a6a9a', glyph: '璃' },

  // [daily 2026-11-30] 崖骨隼（2 费 2/3 飞行，骸骨阵营中上位空中位——bone 偏弱，费2 atk1-2/hp1-3 取上限 2/3 + 飞行，补站场与压制）
  cliff_bone_falcon: { name: '崖骨隼', atk: 2, hp: 3, cost: 2, costType: 'bone', sigils: ['airborne'], bloodValue: 1, color: '#9a9a86', glyph: '隼' },
  // [daily 2026-11-30] 畋猎犬（2 费 2/3 连击，血肉阵营中位偏下位——blood 偏强，取费2 atk2/hp3 下限身材 + 1 印记，不加剧强势）
  hunt_hound: { name: '畋猎犬', atk: 2, hp: 3, cost: 2, costType: 'blood', sigils: ['double_strike'], bloodValue: 1, color: '#8a5a42', glyph: '畋' },
  // [daily 2026-11-30] 旗阵长（2 费 2/3 群聚，军威阵营中上位站场位——morale 偏弱，费2 atk1-2/hp1-3 取上限 2/3 + 群聚，补协同）
  banner_chief: { name: '旗阵长', atk: 2, hp: 3, cost: 2, costType: 'morale', sigils: ['pack'], bloodValue: 1, color: '#a06a3a', glyph: '旗' },

  // [daily 2026-12-08] 赭岩羊（2 费 2/4 白板，血肉阵营防守向中位——blood 53.9% 偏强，取费2 atk3/hp2-4 的攻击下限 + 高血，不配进攻印记）
  blood_cliff_stag: { name: '赭岩羊', atk: 2, hp: 4, cost: 2, costType: 'blood', sigils: [], bloodValue: 2, color: '#8a6a4a', glyph: '赭' },
  // [daily 2026-12-08] 骨枷卫（2 费 2/3 连击，骸骨阵营中上位输出位——bone 47.3% 偏弱，按「弱阵营给均值偏上」在费2 atk1-2/hp1-3 上沿给连击）
  bone_flail_guard: { name: '骨枷卫', atk: 2, hp: 3, cost: 2, costType: 'bone', sigils: ['double_strike'], bloodValue: 1, color: '#9a8a7a', glyph: '枷' },
  // [daily 2026-12-08] 电弧鳍（1 费 2/2 白板，能量阵营廉价标准位——energy 48.6% 中性，贴线费1 atk1-2/hp1-3 取 2/2，不加印记）
  arc_fin: { name: '电弧鳍', atk: 2, hp: 2, cost: 1, costType: 'energy', sigils: [], bloodValue: 1, color: '#4a7a9a', glyph: '鳍' },

  // [daily 2026-12-09] 骨戟卫（3 费 2/4 尖刺，骸骨阵营中上位反伤墙——bone 偏弱，费3 atk1-2/hp2-4 取上限 + 尖刺）
  bone_halberdier: { name: '骨戟卫', atk: 2, hp: 4, cost: 3, costType: 'bone', sigils: ['sharp_quills'], bloodValue: 1, color: '#a09a8a', glyph: '殳' },
  // [daily 2026-12-09] 绕线卫（3 费 3/3 厚甲，能量阵营中位铁壁——energy 中性，贴线费3 3/3 + 防守印记，不加进攻性）
  coil_sentinel: { name: '绕线卫', atk: 3, hp: 3, cost: 3, costType: 'energy', sigils: ['armored'], bloodValue: 1, color: '#5a7a8a', glyph: '绕' },
  // [daily 2026-12-09] 翠蕈兽（0 费 单绿石 2/2 厚甲，魔石阵营绿系防守位——mox 51.8% 偏强，取中位身材 + 防守印记，不给进攻性）
  jade_fungus_beast: { name: '翠蕈兽', atk: 2, hp: 2, cost: 0, costType: 'gem', gemCost: ['green'], sigils: ['armored'], bloodValue: 1, color: '#3a8a5a', glyph: '蕈' },

  // [daily 2026-12-10] 聚能炮（4 费 5/4 白板，能量阵营高费收尾位——energy 中性，贴线费4 atk4-5/hp4 取上限，不加印记）
  fusion_cannon: { name: '聚能炮', atk: 5, hp: 4, cost: 4, costType: 'energy', sigils: [], bloodValue: 1, color: '#5a6a8a', glyph: '炮' },
  // [daily 2026-12-10] 焰棘甲（0 费 单橙石 2/2 尖刺，魔石阵营橙系反伤位——mox 偏强，取中位身材 + 防守印记）
  ember_quill_beast: { name: '焰棘甲', atk: 2, hp: 2, cost: 0, costType: 'gem', gemCost: ['orange'], sigils: ['sharp_quills'], bloodValue: 1, color: '#d46a2a', glyph: '熠' },
  // [daily 2026-12-10] 铁角羚（3 费 3/3 白板，血肉阵营中位标准位——blood 偏强，贴线费3 3/3 中性身材、不配进攻印记）
  iron_horn_antelope: { name: '铁角羚', atk: 3, hp: 3, cost: 3, costType: 'blood', sigils: [], bloodValue: 2, color: '#9a5a3a', glyph: '羱' },

  // [daily 2026-12-11] 蓝晶蚪（0 费 单蓝石 2/2 回复，魔石阵营蓝系续航位——mox 偏强，取中位身材 + 续航，不给进攻印记）
  sapphire_jelly: { name: '蓝晶蚪', atk: 2, hp: 2, cost: 0, costType: 'gem', gemCost: ['blue'], sigils: ['regen'], bloodValue: 1, color: '#2a6a9a', glyph: '蚪' },
  // [daily 2026-12-11] 血嶂兽（4 费 5/3 白板，血肉阵营高费玻璃炮——blood 偏强，取费4 atk5/hp4 上限但压低 1 血、不加印记）
  blood_crag_bear: { name: '血嶂兽', atk: 5, hp: 3, cost: 4, costType: 'blood', sigils: [], bloodValue: 2, color: '#8a4a3a', glyph: '嶂' },
  // [daily 2026-12-11] 永骸将（4 费 2/2 不死，骸骨阵营高费续航位——bone 偏弱，费4→2/2 配不死，死了返骸骨还能再站起来）
  bone_enduring_lord: { name: '永骸将', atk: 2, hp: 2, cost: 4, costType: 'bone', sigils: ['undying'], bloodValue: 1, color: '#8a8a9a', glyph: '髑' },

  // [daily 2026-12-12] 雪豕（2 费 2/4 白板，血肉阵营防守向中位——blood 54.0% 偏强，取费2 atk3/hp2-4 的攻击下限 + 高血，不配进攻印记）
  snow_boar: { name: '雪豕', atk: 2, hp: 4, cost: 2, costType: 'blood', sigils: [], bloodValue: 2, color: '#b0b8c0', glyph: '雪' },
  // [daily 2026-12-12] 苔藓骸（2 费 2/3 不死，骸骨阵营续航位——bone 45.9% 偏弱，费2 atk1-2/hp1-3 取上限 2/3 + 不死，死了返骸骨还能再站起来）
  moss_ossuary: { name: '苔藓骸', atk: 2, hp: 3, cost: 2, costType: 'bone', sigils: ['undying'], bloodValue: 1, color: '#7a8a6a', glyph: '菌' },
  // [daily 2026-12-12] 旋刃机（3 费 3/3 尖刺，能量阵营中位反伤位——energy 47.9% 中性，贴线费3 3/3 + 尖刺换站场）
  spiral_mech: { name: '旋刃机', atk: 3, hp: 3, cost: 3, costType: 'energy', sigils: ['sharp_quills'], bloodValue: 1, color: '#5a7a9a', glyph: '旋' },

  // [daily 2026-12-13] 墓锹卫（3 费 2/4 厚甲，骸骨阵营防御墙——bone 偏弱，费3 atk1-2/hp2-4 取上限 2/4 + 厚甲）
  grave_shovel: { name: '墓锹卫', atk: 2, hp: 4, cost: 3, costType: 'bone', sigils: ['armored'], bloodValue: 1, color: '#8a8a7a', glyph: '锹' },
  // [daily 2026-12-13] 涡轮卫（2 费 3/2 白板，能量阵营中位标准位——energy 中性，贴线费2 atk3/hp1-3 取 3/2，不加印记）
  turbo_guard: { name: '涡轮卫', atk: 3, hp: 2, cost: 2, costType: 'energy', sigils: [], bloodValue: 1, color: '#4a6a8a', glyph: '轴' },
  // [daily 2026-12-13] 琥珀龟（0 费 单橙石 2/2 厚甲，魔石阵营橙系防守位——mox 偏强，取中位身材 + 防守印记，不给进攻性）
  amber_turtle: { name: '琥珀龟', atk: 2, hp: 2, cost: 0, costType: 'gem', gemCost: ['orange'], sigils: ['armored'], bloodValue: 1, color: '#c88a3a', glyph: '瑁' },

  // [daily 2026-12-16] 岩皮兽（2 费 2/4 白板，血肉阵营防守向中位——blood 偏强，取费2 atk3/hp2-4 的攻击下限 + 高血，不配进攻印记）
  rockhide_beast: { name: '岩皮兽', atk: 2, hp: 4, cost: 2, costType: 'blood', sigils: [], bloodValue: 2, color: '#8b7355', glyph: '矿' },
  // [daily 2026-12-16] 白垩卫（2 费 2/3 厚甲，骸骨阵营中上位防御位——bone 偏弱，费2 atk1-2/hp1-3 取上限 + 厚甲）
  chalk_ward: { name: '白垩卫', atk: 2, hp: 3, cost: 2, costType: 'bone', sigils: ['armored'], bloodValue: 1, color: '#d8d2c0', glyph: '垩' },
  // [daily 2026-12-16] 回能机（3 费 3/3 回复，能量阵营中位续航——energy 中性，贴线费3 3/3 + 回复）
  recharge_mech: { name: '回能机', atk: 3, hp: 3, cost: 3, costType: 'energy', sigils: ['regen'], bloodValue: 1, color: '#3a9a8a', glyph: '循' },

  // [daily 2026-12-17] 翠雨灵（0 费 单绿石 1/3 飞行，魔石阵营绿系低攻空中位——mox 偏强，取低攻 1/3 + 飞行，避免进攻性超模）
  jade_rain_wisp: { name: '翠雨灵', atk: 1, hp: 3, cost: 0, costType: 'gem', gemCost: ['green'], sigils: ['airborne'], bloodValue: 1, color: '#4a9a6a', glyph: '霖' },
  // [daily 2026-12-17] 暮色狼（1 费 2/2 白板，血肉阵营廉价铺场位——blood 偏强，贴线费1 atk2/hp1-3 取 2/2 不加印记）
  dusk_wolf: { name: '暮色狼', atk: 2, hp: 2, cost: 1, costType: 'blood', sigils: [], bloodValue: 2, color: '#6b4a6a', glyph: '暮' },
  // [daily 2026-12-17] 腐骨僧（3 费 2/3 不死，骸骨阵营续航中坚——bone 偏弱，费3 atk1-2/hp2-4 取 2/3 + 不死，死了返骸骨还能再站起来）
  rot_bone_monk: { name: '腐骨僧', atk: 2, hp: 3, cost: 3, costType: 'bone', sigils: ['undying'], bloodValue: 1, color: '#7a8a5a', glyph: '僧' },

  // [daily 2026-12-18] 磁力机（2 费 3/2 尖刺，能量阵营中位反伤位——energy 中性，贴线费2 atk3/hp1-3 + 尖刺换反伤）
  magnet_mech: { name: '磁力机', atk: 3, hp: 2, cost: 2, costType: 'energy', sigils: ['sharp_quills'], bloodValue: 1, color: '#4a6a9a', glyph: '引' },
  // [daily 2026-12-18] 蓝纹灵（0 费 单蓝石 2/2 断尾，魔石阵营蓝系骚扰位——mox 偏强，取中位身材 + 防守型断尾，不给进攻印记）
  blue_vein_wisp: { name: '蓝纹灵', atk: 2, hp: 2, cost: 0, costType: 'gem', gemCost: ['blue'], sigils: ['loose_tail'], bloodValue: 1, color: '#3a6ab0', glyph: '渤' },
  // [daily 2026-12-18] 峰牛（4 费 5/4 白板，血肉阵营高费推天平位——blood 偏强，贴线费4 atk5/hp4 取上限但不加印记）
  peak_ox: { name: '峰牛', atk: 5, hp: 4, cost: 4, costType: 'blood', sigils: [], bloodValue: 2, color: '#a07a4a', glyph: '峰' },

  // [daily 2026-12-19] 冢翼卫（3 费 2/3 飞行，骸骨阵营中位空中位——bone 偏弱，费3 atk1-2/hp2-4 取 2/3 + 飞行）
  tomb_wing_keeper: { name: '冢翼卫', atk: 2, hp: 3, cost: 3, costType: 'bone', sigils: ['airborne'], bloodValue: 1, color: '#7a7a9a', glyph: '翙' },
  // [daily 2026-12-19] 裂甲机（4 费 5/4 厚甲，能量阵营高费终结墙——energy 中性，贴线费4 atk4-5/hp4 取上限 + 厚甲）
  rend_armor_mech: { name: '裂甲机', atk: 5, hp: 4, cost: 4, costType: 'energy', sigils: ['armored'], bloodValue: 1, color: '#5a6a7a', glyph: '锥' },
  // [daily 2026-12-19] 琥珀獾（0 费 单橙石 2/2 厚甲，魔石阵营橙系防守位——mox 偏强，取中位身材 + 防守印记，不给进攻性）
  amber_badger: { name: '琥珀獾', atk: 2, hp: 2, cost: 0, costType: 'gem', gemCost: ['orange'], sigils: ['armored'], bloodValue: 1, color: '#c8853a', glyph: '蜡' },

  // [daily 2026-12-14] 褐驹（1 费 2/2 白板，血肉阵营廉价铺场位——blood 偏强，贴线费1 atk2/hp1-3 取 2/2，不加进攻印记）
  blood_tawny_foal: { name: '褐驹', atk: 2, hp: 2, cost: 1, costType: 'blood', sigils: [], bloodValue: 2, color: '#8a5a3a', glyph: '驹' },
  // [daily 2026-12-14] 僵骨卫（2 费 2/2 不死，骸骨阵营续航位——bone 偏弱，费2 atk1-2/hp1-3 取上限 + 不死，死了返骸骨还能再站起来）
  stiffbone_ward: { name: '僵骨卫', atk: 2, hp: 2, cost: 2, costType: 'bone', sigils: ['undying'], bloodValue: 1, color: '#b8b2a0', glyph: '僵' },
  // [daily 2026-12-14] 枢轴机（2 费 3/2 尖刺，能量阵营中位反伤位——energy 中性，贴线费2 atk3/hp1-3 + 尖刺换反伤）
  pivot_mech: { name: '枢轴机', atk: 3, hp: 2, cost: 2, costType: 'energy', sigils: ['sharp_quills'], bloodValue: 1, color: '#3a7aba', glyph: '枢' },

  // [daily 2026-12-15] 墓碣卫（3 费 2/4 厚甲，骸骨阵营防御墙——bone 偏弱，费3 atk1-2/hp2-4 取上限 2/4 + 厚甲）
  tomb_stele_ward: { name: '墓碣卫', atk: 2, hp: 4, cost: 3, costType: 'bone', sigils: ['armored'], bloodValue: 1, color: '#9a9a8a', glyph: '碣' },
  // [daily 2026-12-15] 蓝泓灵（0 费 单蓝石 2/2 断尾，魔石阵营蓝系骚扰位——mox 偏强，取中位身材 + 防守型断尾，不给进攻印记）
  azure_deep_wisp: { name: '蓝泓灵', atk: 2, hp: 2, cost: 0, costType: 'gem', gemCost: ['blue'], sigils: ['loose_tail'], bloodValue: 1, color: '#3a6ab0', glyph: '泓' },
  // [daily 2026-12-15] 血罡兽（4 费 5/4 白板，血肉阵营高费推天平位——blood 偏强，贴线费4 atk5/hp4 取上限但不加印记）
  blood_crimson_fang: { name: '血罡兽', atk: 5, hp: 4, cost: 4, costType: 'blood', sigils: [], bloodValue: 2, color: '#9a2a2a', glyph: '罡' },

  // [daily 2026-12-20] 淬能机（3 费 3/3 回复，能量阵营中位续航——energy 中性，贴线费3 3/3 + 回复）
  quench_mech: { name: '淬能机', atk: 3, hp: 3, cost: 3, costType: 'energy', sigils: ['regen'], bloodValue: 1, color: '#3a9a9a', glyph: '淬' },
  // [daily 2026-12-20] 耆骸将（4 费 2/2 不死，骸骨阵营高费续航位——bone 偏弱，费4 atk2/hp2 配不死，死了返骸骨还能再站起来）
  aged_bone_lord: { name: '耆骸将', atk: 2, hp: 2, cost: 4, costType: 'bone', sigils: ['undying'], bloodValue: 1, color: '#8a8a7a', glyph: '耆' },
  // [daily 2026-12-20] 橙璟灵（0 费 单橙石 2/2 厚甲，魔石阵营橙系防守位——mox 偏强，取中位身材 + 防守印记，不给进攻性）
  amber_jade_wisp: { name: '橙璟灵', atk: 2, hp: 2, cost: 0, costType: 'gem', gemCost: ['orange'], sigils: ['armored'], bloodValue: 1, color: '#c88a3a', glyph: '璟' },

};

// Faction metadata + the card pool the deck builder offers for each faction.
export const FACTIONS = {
  blood: {
    key: 'blood', name: '血肉', res: 'blood', color: '#b5341f',
    desc: '每回合获得 1 点「当回合血肉」（不攒、回合开始重置，可单独召唤 1 费牌）。更高费用的血肉牌需在当回合血肉基础上，额外献祭场上已召唤的单位来支付。0 费牌可直接打出，作为铺场与祭品。',
    cards: ['squirrel','stoat','raven','mole','beaver','adder','raccoon','opossum','wolf','bullfrog','vulture','cougar','dire_wolf','hound','skunk','great_white','warthog','bear','wolf_cub','field_mouse','toad','shrew','hawk','ferret','viper_king','warg','rat_king','blood_berserker','armored_badger','hedgehog','porcupine','otter','fire_salamander','pangolin','giant_croc','mongoose','kite','pack_leader','blood_boar','blood_bat','bristle_rat','blood_titan','vampire_queen','sanguine_fawn','gore_ox','blood_leech','marrow_fiend','spinemane','blood_vulture','red_fox','blood_owl','wild_lizard','bloodmoon_wolf','tusk_beast','gale_lynx','ironback_boar','civet_dog','muntjac','roe_deer','frenzy_hoof','venom_viper','forest_zhang','blood_jackal','shield_antelope','evade_wolf','blood_swallow','sanguine_ox','plains_antelope','iron_si','mountain_goat','plague_hound','thornback_boar','crimson_mane','sanguine_tiger','quill_boar','blood_thorn_beast','blood_qiu','flame_wolf','spine_ridge_boar','iron_scale_beast','crimson_wing_roc','rend_mane_wolf','blood_rampart_beast','blood_elk','blood_bulwark_beast','blaze_antler','blood_wart_newt','blood_mire_eel','blood_chi','cliff_antelope','tan_hound','hunt_hound','crimson_musk_deer','blood_cliff_stag','iron_horn_antelope','blood_crag_bear','snow_boar','rockhide_beast','dusk_wolf','peak_ox','blood_tawny_foal','blood_crimson_fang'],
  },
  bone: {
    key: 'bone', name: '骸骨', res: 'bone', color: '#9aa0a8',
    desc: '亡灵墓地大军：你的生物「以任何方式死亡」（交战阵亡 / 0 费易碎生物攻击后碎裂 / 致死等）每只掉落 1 点骸骨，另有极轻的每回合墓地滴流（约 0.75，攒满 1 才 +1，仅防前期断档）。用骸骨召唤亡灵，用 0 费「枯骨幼犬」免费铺场、送死换骸骨。',
    cards: ['bone_pup','rat','cat','spider','bat','skeleton','corpse','crab','scorpion','zombie','black_widow','turtle','bone_hound','geck','lizard','snail','moth','beetle','bonesnake','bone_warden','grave_moss','tomb_guard','bone_archer','soul_bone','wailing_spirit','ghoul','gravedigger','carrion_beast','dread_knight','crypt_bear','bone_blade','lich_king','bone_dragon','bone_thrush','crypt_horror','osseous_ox','necro_seraph','bone_brood','crypt_weaver','tomb_titan','tomb_candle','bone_spearman','bone_colossus','death_dirge','cracked_skull','grave_wraith','bone_lancer','flying_squirrel','tapir_bone','pixiu_bone','tomb_armor','rot_construct','brittle_lacewing','coffin_rider','stele_ward','venom_gu','thorn_bone_ward','twin_bone_general','shatter_bone_spike','bone_kui','shroud_monk','grave_crow','ossuary_guard','bone_grub','corpse_knight','bone_rong','bone_wing_wasp','rot_vine','twin_jaw_bone','grave_plate_beast','marrow_grub','bone_ridge_guard','bone_bolter','bone_scythe_ward','bone_miasma_monk','tomb_harrier','bone_bramble','tomb_lamp','bone_shield_beetle','grave_snail','bone_cairn','bone_talon_bird','tomb_grub_beetle','lean_bone_guard','bone_seer','snipe_monk','oyster_bone','cliff_bone_falcon','buried_hound','bone_flail_guard','bone_halberdier','bone_enduring_lord','moss_ossuary','grave_shovel','chalk_ward','rot_bone_monk','tomb_wing_keeper','stiffbone_ward','tomb_stele_ward','aged_bone_lord'],
  },
  energy: {
    key: 'energy', name: '能量', res: 'energy', color: '#3a8ad0',
    desc: '机械军团：能量每回合从 1 点爬升至 6 点封顶、整回满，指挥钢铁与电路组成的战争机器。',
    cards: ['black_cat','magpie','fennec','peacock','lynx','mantis','falcon','ram','grey_jaguar','eagle','bison','bull','ant','cricket','sparrow','newt','weasel','armor_tank','spike_beetle','repair_mech','venom_bee','gear_hound','echo_droid','arc_drone','swarm_bot','execution_droid','boom_bot','steel_warden','rail_rhino','hammer_mech','siege_mech','omega_core','storm_harrier','volt_hare','coil_serpent','tesla_ram','solar_hawk','grid_sentinel','fusion_ox','pulse_mite','cap_toad','crane_ape','overload_rhino','plasma_whale','tesla_wasp','reactor_slug','volt_sparrow','titan_mech','crystal_drone','blitz_gun','halberd_bot','cell_pig','heavy_crossbow','battleship','torch_bot','saw_mech','charge_mech_frog','armor_core','flee_mech_mouse','spark_hound','venom_needle_bot','bolt_thrower','gyro_guard','bulwark_mech','energy_sentry_bee','energy_bastion','energy_shi','venom_coil_mech','glide_drone','heavy_mantis_mech','ratchet_guard','arc_needle','fuse_mech','coil_hound','armor_beacon','spring_shield_mech','magnet_storm_mech','ram_drone','anvil_mech','capacitor_guard','skimmer_mech','flux_jar','static_weaver','arc_glaive','steel_bear_mech','clam_mech','razor_clam','arc_fin','coil_sentinel','fusion_cannon','spiral_mech','turbo_guard','recharge_mech','magnet_mech','rend_armor_mech','pivot_mech','quench_mech'],
  },
  mox: {
    key: 'mox', name: '魔石', res: 'mox', color: '#9a4ad0',
    desc: '魔石体系：上场「魔石生物」(红玉/翡翠/蓝宝) 即可获得对应颜色的魔石。法术卡需要场上存在对应颜色的魔石才能召唤——魔石不消耗，但魔石生物一旦死亡就会失去该魔石。',
    cards: ['ruby_mox','emerald_mox','sapphire_mox','imp','panther','python','demon','basilisk','chimera','golem','manticore','griffin','phoenix','sprite','wisp','breeze','ember','soul_reaper','frost_assassin','stone_scale','frostling','lava_sentinel','moss_imp','amber_beast','thorn_vine','twin_fiend','crimson_eye','flame_shard','frost_ward','moss_ward','archmage','void_phantom','amber_wisp','jade_spider','cobalt_owl','obsidian_boar','tidal_fiend','ember_hound','prism_golem','flame_lizard','vine_wraith','dusk_idol','astral_elemental','frost_boa','jade_warden','scorch_wisp','mist_sprite','hail_idol','flame_lance','frost_claw','tide_beast','flame_plate_beast','jade_blade_wisp','ocean_ward','ember_asp','flame_tail_wisp','jade_flame_beast','frost_venom_spider','verdant_fang','frost_needle','jade_toad','sapphire_fang','ember_guard','frost_ray','ember_wing_wisp','jade_jaw_beast','blue_plate_wisp','jade_plume_wisp','sapphire_glaze_beast','clay_plate_beast','jade_crag_beast','ember_fern','abyss_cuttle','ruby_leech','sapphire_parrot','mayfly_wisp','jue_beast','sapphire_glass_moth','jade_fungus_beast','ember_quill_beast','sapphire_jelly','amber_turtle','jade_rain_wisp','blue_vein_wisp','amber_badger','azure_deep_wisp','amber_jade_wisp'],
  },
  sand: {
    key: 'sand', name: '时砂', res: 'sand', color: '#e0b03a',
    desc: '时间即是资源：每回合开局获得一份「出牌时间」预算，它随你的回合数小幅增长（首回合 2 秒，每多一个己方回合 +1 秒、封顶 4 秒）——它是你这一回合真实倒计时的时钟。真实流逝每过 1 秒就少 1 秒，出牌再额外扣掉该牌的「秒费」，归零则回合自动结束。卡牌以「秒」为费、不可透支（例如剩 3 秒打不出 4 秒的牌）。每回合归零重计、不跨回合累计（时砂越战越从容，但每回合从 2 秒重新流）。主题：时钟机械、指针（时针/分针/秒针）、齿轮、发条、擒纵、游丝、沙漏、流沙与时光生物。',
    cards: ['sand_apprentice','sand_pebble','pendulum','chrono_twin','sand_swift','gear_beetle','sand_panther','sand_wisp','clock_hound','rewind_owl','sand_eagle','chrono_knight','sand_golem','hourglass_titan','chronolord','mainspring_mouse','gear_fly','escapement','hairspring','second_hand','hour_hand','minute_hand','brass_automaton','sand_snail','sand_moth','dune_beast','sand_mite','glass_finch','dial_hound','pendulum_guard','silt_crawler','aeon_beetle','sand_mote','clepsydra','brass_sundial','mirage','sand_spike','sand_skylark','sandstone_ward','chrono_fury','sand_grit','sand_wingmoth','eternal_sand','eternal_sandwraith','balance_wheel','chrono_blade','sand_spearman','sand_thorn','chrono_hare','sundial_colossus','sand_larva'],
  },
  // === 占位阵营（即将推出）：预留第 6 / 7 / 8 阵营插槽，目前 cards 为空、comingSoon:true。
  // 具体内容（核心召唤机制 / 卡池 / 资源）以后填充；填好后删掉 comingSoon 并把 key 加进
  // balance_sim.mjs / balance_pairwise.mjs 的硬编码阵营数组即可纳入平衡。
  morale: {
    key: 'morale', name: '军威', res: 'morale', color: '#b5651d',
    desc: '军威以「士气」为资源：交战造成伤害（攻击敌方单位、含致死与尖刺反伤）给全额士气（1 伤=1 士气，受单回合获取上限）；攻击天平（直击空列/飞行越界）给折减系数 0.22 的士气（分数累积）。士气跨回合累计、存量封顶 10、单回合获取封顶 4、开局 0、无无偿发放。初版天平满额导致 88% 失衡（攻击取胜动作既推胜利又滚经济双重碾压），改折减后才平衡。士气卡消耗士气召唤——单位身材压到廉价端，靠「打敌方单位即回本」的正反馈滚雪球。',
    cards: ['war_drummer','war_piper','outrider','scout_raven','spearman','warhound','pikeman','drummer_chief','shield_guard','standard_bearer','archer','knight_errant','berserker','champion','lancer','general','war_elephant','shock_trooper','shield_wall','avatar_of_war','banner_guard','horn_blower','shield_maiden','vanguard','war_chariot','veteran_sergeant','cookfire_soldier','banner_pikeman','ladderman','goldrum_marshal','death_scout','flag_warden','iron_warden','sharp_lancer','medic_soldier','flying_spear','buckler_soldier','poison_banner','war_pigeon','caltrop','tower_shield','halberdier','border_sentry','armored_bearer','spear_column','phalanx_captain','banner_lord','banner_bearer','banner_chief'],
  },
  f7: {
    key: 'f7', name: '阵营七', res: 'tbd', color: '#8a7c94',
    desc: '即将推出（敬请期待）。',
    cards: [], comingSoon: true,
  },
  f8: {
    key: 'f8', name: '阵营八', res: 'tbd', color: '#7c9490',
    desc: '即将推出（敬请期待）。',
    cards: [], comingSoon: true,
  },
};

// Ready-made decks (arrays of card ids), kept for quick-start / AI opponents.
// 规则：有费卡（含需特定魔石的魔石法术卡）每张限 1 张，0 费免费卡可重复（2 份）。
function deckCopies(id) { return isCostedCard(id) ? 1 : 2; }
// 神话卡不进入默认卡组（AI 和玩家初始牌组都不含 premium 卡）
const _nonPremium = (id) => !CARDS[id] || !CARDS[id].premium;
export const DECKS = {
  blood:  FACTIONS.blood.cards.filter(_nonPremium).flatMap((id) => Array(deckCopies(id)).fill(id)),
  bone:   FACTIONS.bone.cards.filter(_nonPremium).flatMap((id) => Array(deckCopies(id)).fill(id)),
  energy: FACTIONS.energy.cards.filter(_nonPremium).flatMap((id) => Array(deckCopies(id)).fill(id)),
  mox:    FACTIONS.mox.cards.filter(_nonPremium).flatMap((id) => Array(deckCopies(id)).fill(id)),
  sand:   FACTIONS.sand.cards.filter(_nonPremium).flatMap((id) => Array(deckCopies(id)).fill(id)),
  morale: FACTIONS.morale.cards.filter(_nonPremium).flatMap((id) => Array(deckCopies(id)).fill(id)),
};

// Build a default deck for a faction (each card x2, padded to a sane size).
export function defaultDeck(factionKey) {
  const f = FACTIONS[factionKey];
  if (!f) return DECKS.blood.slice();
  const out = [];
  for (const id of f.cards) {
    if (CARDS[id] && CARDS[id].premium) continue;   // 神话卡不进入默认卡组
    const n = isCostedCard(id) ? 1 : 2;   // 有费的卡（含需魔石的法术卡）每张限 1 张
    for (let i = 0; i < n; i++) out.push(id);
  }
  return out.slice(0, CONFIG.DECK_MAX);
}

export function getCard(id) { return CARDS[id]; }

// ============================================================================
// COLLECTION / RARITY / GACHA
// ============================================================================
// Rarity tiers drive gacha drop weights, dust (coin) refunds on duplicates,
// and card-frame colors. Higher rarity = rarer & shinier.
export const RARITY = {
  common: { key: 'common', name: '普通', color: '#9aa0a8', glow: 'rgba(154,160,168,.5)', weight: 62, dust: 15 },
  rare:   { key: 'rare',   name: '稀有', color: '#3a9ad0', glow: 'rgba(58,154,208,.65)', weight: 27, dust: 35 },
  epic:   { key: 'epic',   name: '史诗', color: '#a95ad0', glow: 'rgba(169,90,208,.7)',  weight: 9,  dust: 90 },
  legend: { key: 'legend', name: '传说', color: '#e0b03a', glow: 'rgba(224,176,58,.8)',  weight: 2,  dust: 220 },
  mythic: { key: 'mythic', name: '神话', color: '#ff3366', glow: 'rgba(255,51,102,.9)',  weight: 0,  dust: 500 },
  // mythic: weight=0 → 永不出现在普通包；仅暗夜包有极低概率；直购价格极高。
};
export const RARITY_ORDER = ['common', 'rare', 'epic', 'legend', 'mythic'];

// A few explicit rarity overrides for signature cards; everything else is
// derived from cost / gem complexity below.
const RARITY_OVERRIDE = {
  squirrel: 'common', bone_pup: 'common',
  bear: 'legend', phoenix: 'legend', great_white: 'epic',
  cougar: 'epic', dire_wolf: 'epic', black_widow: 'epic', turtle: 'epic',
  // Ensure every faction has enough starter (common) cards for a 10-card deck:
  grey_jaguar: 'common',                       // energy: brings commons to 5 (x2 = 10)
  imp: 'common', python: 'common', griffin: 'common', // mox: 3 generators + 1 payoff per color
  // New sigil demo cards are common so they're immediately playable & testable:
  viper_king: 'common', bone_warden: 'common', armor_tank: 'common', soul_reaper: 'common',
  // blood_berserker 是 3 费卡，按下方默认公式会判成 epic（图鉴标紫 + 抽卡按史诗计价），
  // 但它与改名前的 `berserker` 是同一张基础卡，故显式钉回 common 以保持经济与展示不变。
  warg: 'common', rat_king: 'common', berserker: 'common', blood_berserker: 'common',
  // Mythic (premium) cards — only obtainable via Soul Crystals (魂晶)
  blood_titan: 'mythic', vampire_queen: 'mythic',
  lich_king: 'mythic', bone_dragon: 'mythic',
  omega_core: 'mythic', storm_harrier: 'mythic',
  archmage: 'mythic', void_phantom: 'mythic',
};

export function rarityOf(id) {
  if (RARITY_OVERRIDE[id]) return RARITY_OVERRIDE[id];
  const c = CARDS[id];
  if (!c) return 'common';
  if (c.costType === 'gem') {
    if (c.mox) return 'common';                 // Mox generator creatures are basic
    const n = (c.gemCost || []).length;
    return n >= 3 ? 'legend' : n === 2 ? 'epic' : 'rare';
  }
  const cost = c.cost || 0;
  return cost >= 4 ? 'legend' : cost >= 3 ? 'epic' : cost >= 2 ? 'rare' : 'common';
}

export function allCardIds() { return Object.keys(CARDS); }

// Cards a brand-new player owns for free: every "common" tier card, so each
// faction has enough basics to build a starter deck immediately. Everything
// rarer starts LOCKED and must be earned through card packs.
//
// 注：时砂阵营的卡牌因为 costType 是 'sand'（按默认 rarity 推断公式 cost≥2=rare），
// 一张 common 都没有 → 旧实现下"全是 common"的策略会让时砂玩家一张也组不出。
// 因此把 "每个阵营的非付费 non-premium 卡" 都视为基础卡池一并解锁（每个阵营都保留
// 几张有费 1-3 费的常用生物，足够开局组一套完整卡组；神话 premium 卡仍只能魂晶抽到）。
export function starterUnlocked() {
  const base = new Set(allCardIds().filter((id) => rarityOf(id) === 'common'));
  for (const fk of Object.keys(FACTIONS)) {
    for (const id of FACTIONS[fk].cards) {
      const c = CARDS[id];
      if (!c || c.premium) continue;
      base.add(id);
    }
  }
  return [...base];
}

// Migrate an old profile so a faction that was added AFTER the profile was first
// saved still has its non-premium basics in `unlocked`. Call from profile.js#normalize
// when loading any existing save (idempotent: uses Set semantics).
export function defaultUnlockedForAllFactions() {
  const out = new Set();
  for (const fk of Object.keys(FACTIONS)) {
    for (const id of FACTIONS[fk].cards) {
      const c = CARDS[id];
      if (!c || c.premium) continue;
      out.add(id);
    }
  }
  return out;
}

// Card pack economy.
export const PACK = {
  cost: 100,          // coins per pack
  startCoins: 800,    // coins a new profile begins with
  winReward: 120,     // coins for winning a match
  loseReward: 40,     // consolation coins
  residualDupChance: 0,    // 0 = 图鉴未集齐前绝不重复（始终从"未拥有"卡池抽取）；集齐后才会必然重复并按稀有度返还金币
};

// ============================================================================
// PREMIUM CURRENCY: 魂晶 (Soul Crystals 💎)
// ============================================================================
// 魂晶是充值获得的付费货币。金币是免费游戏货币（对战获取）。
// 魂晶用途：① 暗夜卡包（保底稀有+，更高史诗/传说概率）
//           ② 直购指定卡牌（跳过随机，按稀有度定价）
//           ③ 兑换金币（1 魂晶 = 25 金币）

// 暗夜卡包：魂晶购买，掉率大幅优于普通包（保底 rare+）
// mythic 卡仅通过暗夜包极低概率掉落或直购获得，普通包永不出。
export const GEM_PACK = {
  cost: 30,           // 魂晶 per pack
  // 掉率权重：common 被压制，epic/legend 大幅提升，mythic 极低概率
  weights: { common: 20, rare: 38, epic: 26, legend: 12, mythic: 4 },
  // 保底机制：最低稀有度 = rare（不会出 common）
  minRarity: 'rare',
  residualDupChance: 0,   // 同普通包：图鉴未集齐前不重复
};

// 直购商店：按稀有度定价（魂晶）
export const CARD_SHOP_PRICES = {
  common: 5,
  rare: 15,
  epic: 40,
  legend: 100,
  mythic: 200,   // 神话卡直购价格极高
};

// 充值档位（模拟支付，无真实交易）
export const RECHARGE_PACKAGES = [
  { id: 'r6',   price: 6,   gems: 60,   bonus: 0,   label: '入门' },
  { id: 'r30',  price: 30,  gems: 300,  bonus: 30,  label: '日常' },
  { id: 'r98',  price: 98,  gems: 980,  bonus: 150, label: '超值' },
  { id: 'r328', price: 328, gems: 3280, bonus: 600, label: '豪礼' },
];

// 魂晶兑换金币
export const GEM_EXCHANGE = {
  rate: 25,           // 1 魂晶 = 25 金币
  minGems: 1,         // 最低兑换 1 魂晶
};

// ===================== 更新日志（产品内可见，最新在前）=====================
// 每日新增卡牌自动化会在头部追加当日条目；手动重大改动也写在这里。
export const CHANGELOG = [
  {
    version: 'v0.7.19',
    date: '2026-12-27',
    title: '卡面外观 v3：六阵营专属卡框 + 每张卡独一无二的程序化立绘',
    items: [
      '问题：旧版卡面只有 4 套场景（时砂、军威没有专属场景，直接套用血肉的红色树林），且 486 张卡里只有约 60 张有手工原型映射，其余按阵营统一落到一个默认生物——能量 45 张、时砂 30 张、军威 40 多张几乎同一张脸，卡组没有区分度与特色。',
      '六阵营场景与角饰：art.js 重写场景层，新增时砂（落日/沙丘/遗迹石柱/沙尘）与军威（战旗/火堆/壁垒剪影/火星）专属场景与角饰，六阵营各有独立场景基调与配色锚点；每张卡的日/月位置、树/碑/旗/石柱、粒子都由 cardId 哈希扰动，同阵营内也不重样。',
      '每张卡独一无二：由 cardId 哈希派生专属色相（色相 ±14°、饱和 ±10%、明度 ±6%）、专属几何纹章（3–6 边形 + 内点 + 轴线）、专属体征（角/饰羽/光环/动作弧/躯干纹路：条纹·斑点·鳞纹·折线）、镜像与倾斜姿态、唯一 SVG 渐变 id；全 486 张卡的 SVG 哈希两两不同。',
      '原型语义化：保留原有手工映射，新增关键词推断并扩充到 15 个原型（新增士兵 soldier / 钟表 clock / 幽灵 wisp / 旗手 banner / 鼓手 drummer）——能量机甲类 → 机甲傀儡（约 53 张），时砂钟表类 → 钟表（约 30 张），军威 → 士兵 / 旗手 / 鼓手；修正 eel / horn / bat / moth 等子串误判（钢铠卫不再变蛇、战列舰不再变鸟、荆棘藤不再变士兵）。',
      '卡框与徽章：ui.js 的战场卡、卡组卡、收藏卡、开包卡统一加 data-faction；style.css 新增六阵营专属立绘内环、卡名浅色、立绘底沿阵营细条（不覆盖稀有度边框），并补齐军威/时砂的费用徽章配色（此前 morale 费用徽章没有任何样式）。',
      '验证：486/486 张卡面 SVG 唯一且无 undefined/NaN；node --check art.js / ui.js / constants.js 通过；用真实 style.css 渲染六阵营各 10 张与 17 张放大卡目视复核，阵营色带与卡面差异可辨。',
    ],
  },
  {
    version: 'v0.7.18',
    date: '2026-12-26',
    title: '新增「原版数值模式」：致敬《Inscryption》的 9 张卡数值近似覆盖',
    items: [
      '动机：本作为六阵营平衡对早期致敬卡的攻/血/印记做了系统性调整（如白鼬 1/3→2/1、狼 3/2→2/2、熊 4/6→4/3、秃鹫 8骨3/3→2血3/1、蝰蛇 死神之触→毒触），已偏离《Inscryption》原版数值。为保留已调好的六阵营平衡，新增独立可切换模式而非原地改卡池。',
      '范围（用户拍板「数值近似覆盖」）：保留六阵营与全部 486 张卡池，只对 9 张有确凿原版数值出处的致敬卡覆盖 atk/hp 及有直接对应实现的印记——松鼠 0/1、白鼬 1→1/3、蝰蛇 1/1+致死、狼 3/2、牛蛙 1/2、秃鹫 3/3、灰熊 4/6、恐狼 2/5+双击、浣熊 1/1（后两张出自 Kaycee\'s Mod）。牛蛙原版「挡飞行」、浣熊原版「拾荒者」本作无对应印记，仅对齐数值。',
      '边界：费用、costType、bloodValue（献祭 1 单位 = 2 血）、六阵营召唤机制与经济滴流一律沿用本作，故为「近似覆盖」而非完整 Act 1 复刻；完整复刻需独立卡池与献祭值=1 体系，留作后续方向。',
      '实现：constants.js 新增 VANILLA_STATS / VANILLA_STATS_DESC 与 rules.vanillaStats 布尔开关（默认 false）；engine.js 的 instantiate(cardId, vanilla) 按标志覆盖，6 条实例化路径（抽牌/起手 0 费保障/魔石·时砂·军威启动牌/断尾送松鼠）统一走 inst(state, cardId)；主菜单加「📜 原版数值模式」快捷入口，规则面板加「📜 数值体系」切换行，玩法说明与对局模式标签同步显示。开关随 state.rules 自动同步到 AI 与联机双方。',
      '验证：486 张卡默认路径数值/印记 100% 与 CARDS 一致（零影响）；9 张覆盖卡费用与献祭值不变、其余 477 张零影响；40 局 createGame 共 324 次覆盖卡实例全部为原版数值；平衡回归 balance_sim 500 normal spread 7.8pt（PASS），33 个 JS 文件模块导入零缺失。',
    ],
  },
  {
    version: 'v0.7.17',
    date: '2026-11-28',
    title: '平衡收敛：军威四张 0-1 费核心卡贴线 +1，极化标准严格口径双达标',
    items: [
      '背景：每日加卡（11-26~11-28 六张）令血肉/魔石均胜率上行，零和挤压把军威压出「极化设计标准」① 门槛——balance_pairwise 严格口径 43.4%（-6.6pt）、balance_sim 日常口径 43.5%（-6.5pt），两口径罕见地同时 FAIL（此前两口径有 1~2pt 系统差）。',
      '路线选择：v0.7.15 实测已证明「给军威加新卡」无效（5 张卡仅 +0.2pt，新卡稀释池子、出场率低）；v0.7.16 证明「改高频旧卡身材」有效（骸骨 3 张 2 费 +1 血 = +1.8pt）。本次沿用后者：只动出场率最高的 0-1 费卡，直击军威冷启动瓶颈（前两回合可上场牌的存活率），不稀释池子、不送资源、不违反「开局 0 士气」硬约束。',
      '四张调整（均不配新印记）：战鼓手 0费 1/1→1/2（开局必送，T1 唯一动作）；战笛手 1费 1/1→2/1（brittle 位血量无意义，改攻提高单次冲击的士气收益）；矛兵 1费 2/1→2/2；炊烟兵 1费 1/2→1/3。',
      '验收一（balance_pairwise 1000 局/对阵，严格口径）：血 54.3 / 魔 53.0 / 砂 50.6 / 能 50.4 / 军 46.3 / 骨 45.4，spread 8.9pt；最大单对阵骸骨↔时砂 31.8% = 18.3pt。①②双 PASS。',
      '验收二（balance_sim REPEAT=5 × 200 = 12000 局/阵营，按 v0.7.16 确立的大样本方法论）：血 52.5 / 魔 53.1 / 军 47.8 / 骨 46.3 / 能 50.2 / 砂 50.2，spread 6.8pt（调整前 11.0）；最差单对阵时砂↔骸骨 67% = 17pt。①②双 PASS 且留有余量，无过冲（军威距 +6 上限很远）。',
      '方法论沉淀：对弱阵营的数值修正，「改高频核心卡」远比「加新卡」高效——出场率是放大器。后续每日加卡若再触发零和挤压，优先回改强阵营出场率 top 卡，而非继续堆新卡。',
    ],
  },
  {
    version: 'v0.7.16',
    date: '2026-11-27',
    title: '平衡收敛：军威折减 0.235→0.244 + 骸骨 2 费三卡 +1 血，极化标准双达标',
    items: [
      '背景：「极化设计标准」（v0.7.15 后引入）要求 ① 各阵营均胜率 50±6pt、② 任一单对阵偏离 50% ≤20pt。pairwise 口径实测当时①②双 FAIL：军威 42.7%（-7.3）、骸骨↔时砂 28.8/71.2（21.3pt）。',
      '军威：MORALE_SCALE_RATE 0.235→0.244。仍在 0.22~0.245 平台区内（0.25 是跳到 58.6% 的断崖），把军威从 42.7% 抬回 44.6%（19200 局/阵营）。',
      '骸骨：骷髅武士 2/1→2/2、骨蛇 2/1→2/2、墓穴熊 2/2→2/3。骸骨前期被时砂压制是 21.3pt 偏离的根源之一，2 费段 +1 血不加印记，骸骨 44.5→46.3%。',
      '验收（balance_sim REPEAT=8 × perMatchup=200 = 19200 局/阵营）：① 六阵营 血53.8 / 骨46.3 / 能51.4 / 魔52.4 / 砂51.5 / 军44.6，spread 9.2pt ≤12 PASS；② 最差单对为骸骨↔时砂 70/30 = 20.0pt，恰好 ≤20 PASS（压线，后续加卡需复查此对位）。',
      '方法论备注：balance_pairwise.mjs 不支持 REPEAT，单轮判定带 ±1.5pt 骰子噪声，曾造成 ②在 18.9/20.3 间反复翻转的假象；验收一律以 balance_sim REPEAT≥5 为准。',
      '时砂 board 预算模式原型（O2）经三种参数组合实测均不达标（时砂 35~67% 两极跳变，无稳定中档），保持默认关闭（SAND_BUDGET_MODE=\'turn\'）。',
    ],
  },
  {
    version: 'v0.7.15',
    date: '2026-11-14',
    title: '军威补强包：5 张新卡，补上 5 费顶费断层',
    items: [
      '卡池结构问题：军威阵营卡池长期停在 42 张（同期血肉已 81 张），且费用曲线头重脚轻——5 费只有 1 张 premium「战神化身」，4 费仅 7 张，大量对局只能靠 2~3 费单位堆叠收尾。',
      '新增 5 张，全部沿用既有印记、不引入新机制：边境哨兵（1 费 2/1 回复）、披甲旗手（2 费 2/2 厚甲）、长枪队（3 费 3/3 尖刺）、旗阵长（4 费 4/4 群聚）、重装旗督（5 费 4/5 厚甲，军威首个非 premium 顶费单位）。军威卡池 42→48 张。',
      '设计口径：每张都贴着同费既有卡做「+1 印记或攻防互换」，不打破阵营内部曲线；重装旗督 5 费 4/5 厚甲对比 premium 的 5/5 回复+不灭，强度与稀有度都留了明显差距。',
      '实测结论（重要且反直觉）：加完这 5 张，军威胜率只从 45.1% 变成 45.3%，在仿真噪声内。原因是军威的瓶颈不在牌库而在士气经济——士气只能靠「造成伤害」累积，卡再强也要先付得起。加牌解决的是「可玩内容少」，不是「胜率低」。',
      '全局平衡：3 轮 × 每对位 200 局，单轮 spread 7.0 / 7.9 / 9.0，均值 7.4pt，仍在 ≤10pt 容差内；六阵营 血肉 51.4% / 骸骨 46.5% / 能量 52.7% / 魔石 52.1% / 时砂 52.0% / 军威 45.3%。',
      '未动士气参数：MORALE_SCALE_RATE 0.22~0.245 是同一平台区（军威 45.7~47.8%），0.25 直接跳到 58.6%，属于悬崖型杠杆，不在本次调整范围。',
    ],
  },
  {
    version: 'v0.7.14',
    date: '2026-11-05',
    title: '修复永恒之砂（eternal_sand）没进时砂卡池',
    items: [
      '缺陷本质：神话卡 `eternal_sand`（永恒之砂，时砂 4 费 2/3 再生+不灭）在 CARDS 里有完整定义、在 art.js 里也有 premium 视觉配置，但 `FACTIONS.sand.cards` 的 id 列表里从来没有它。全库 10 张 premium 卡里，其余 9 张都在各自阵营卡池内，只有它是孤儿。',
      '实际后果：时砂阵营的组卡界面永远筛不出这张卡，AI 也永远不会选它——也就是说它虽然写在卡表里、图鉴里查得到，但对战里从来不存在。',
      '成因推测：v0.7.12 的「时砂顶费 5 秒→4 秒」改造中，11 张 5 秒卡逐张降档并整体重写了沙阵营卡池那一行，这一张在重写时被漏掉（同批其余 10 张均在池内）。',
      '修复方式：把 `eternal_sand` 补进 `FACTIONS.sand.cards`，位置放在 `eternal_sandwraith` 之前，让「永恒之砂 / 永恒沙魂」两张永恒系卡相邻。不动数值、不动稀有度、不动印记。',
      '平衡影响：沙池 50→51 张，稀释作用极小。3 轮 × 每对位 200 局实测：单轮 spread 7.4 / 7.4 / 8.0，均值 7.4pt，时砂 53.0%，六阵营 51.8~53.9 与 45.4~45.9 两簇，仍在 ≤10pt 容差内，无需配平。',
      '顺带建立的守卫：新增「孤儿卡扫描」——遍历 CARDS 全量 id 与所有 FACTIONS 卡池并集求差，任何不在任何池内的卡都报警。这条正是本 bug 的根症状，修复前命中 1 张，修复后为 0。',
    ],
  },
  {
    version: 'v0.7.13',
    date: '2026-11-01',
    title: '修复 berserker 重复 id（血肉卡组里一直混着一张军威卡）',
    items: [
      '缺陷本质：CARDS 是单个对象字面量，`berserker` 这个键被定义了两次——血肉版（狂战士 3 费 3/2 狂热+连击，bloodValue 2，第 265 行）与军威版（狂战士 3 费 2/2 白板，bloodValue 1，第 870 行）。JS 对象字面量遇到重复键是「后者静默覆盖前者」，不报错、不告警，所以血肉那张从上线起就从未生效过。',
      '实际后果（比「看不见」更糟）：FACTIONS.blood.cards 里引用的 `berserker` 解析到的是军威版，也就是说血肉阵营的卡池里长期挂着一张 costType=\'morale\' 的军威卡——组卡界面能选、能上场，但它吃的是军威规则。',
      '修复方式：血肉那张改名为 `blood_berserker`、中文名改「血怒武士」（避免与军威的「狂战士」重名）、glyph 改「怒」；同步更新 FACTIONS.blood.cards 引用与 RARITY_OVERRIDE。军威那张保留 `berserker` 原 id 不变。之所以让军威这张保留原名，是因为覆盖关系里它才是运行时实际生效的那个——这样修复后运行时表现与所有既有存档（localStorage 里存的是 id 数组）完全一致，不会让任何人的卡组里凭空少一张卡或换成另一张。',
      '稀有度：`blood_berserker` 是 3 费卡，按 rarityOf 的默认公式会判成 epic（图鉴标紫、抽卡按史诗计价），而它与改名前的 `berserker` 是同一张基础卡，故在 RARITY_OVERRIDE 里显式钉回 common，保持经济与展示不变。',
      '平衡影响（血肉卡池终于拿到真正的 3/2 狂热+连击而非 3 费 2/2 白板）：blood 50.2% → 51.4%。修复后复测（normal，perMatchup=400 × 5 轮，共 72000 局）：spread 7.3pt（单轮 7.0 / 7.6 / 7.6 / 7.9 / 8.7，最大 8.7 ≤10），六阵营 血肉 51.4% / 骸骨 46.7% / 能量 52.6% / 魔石 50.6% / 时砂 53.0% / 军威 45.7%——仍在达标区间，无需额外配平。',
      '回归校验（22 项全过）：CARDS 内 346 个键无重复；六阵营引用无悬空 id；新增「各阵营卡组无跨阵营 costType 串味」检查（修复前此项会命中 blood↔berserker(morale)，现为 none）；全库 346 张卡中文名唯一；全部卡牌 sigils 均存在；两张卡稀有度均为 common 且在新号基础解锁池内。',
      '顺带记录：`獠牙兽`（2026-10-03 每日卡）当初就是为了补这个「被覆盖的空缺」才加的 3 费 3/3 连击。撞键修复后本可撤掉，但它在平衡链路里已存在多轮、撤掉会动 blood 曲线，故保留不动，仅订正其注释里的因果描述。',
    ],
  },
  {
    version: 'v0.7.12',
    date: '2026-11-01',
    title: '增量平衡：军威/骸骨补强，spread 10.3 → 7.9pt（六阵营全部落 45–55%）',
    items: [
      '本轮在上一条（v0.7.11 时砂顶费 5→4 秒 + 能量爬升 0.68）基础上收尾：以 d5bb800 为新基线，disk 实测 spread 10.3pt（PER=200）尚未达 ≤10，且地板从时砂换成了骸骨（43.8%，被时砂 151% / 军威 82% / 能量 79% 三向压制）。',
      '军威：MORALE_SCALE_RATE 0.22 → 0.235。0.22~0.245 这段是同一平台区（军威 45.7~47.8%），0.25 才跨阈值跳到 58.6%，故取平台上沿并把军威从地板抬进区间，离断崖留 0.015 余量。',
      '骸骨（均为 10-27~10-30 新卡，仅动费用、不动身材）：棘骨卫 2 费→1 费、碎骨刺 2 费→1 费、双骨将 4 费→3 费。骸骨第 2 回合才靠 BONE_PER_TURN=0.85 拿到 1 骸骨，1 费挡位让它能立刻把滴流换成场上单位而不是空过——这是把骸骨 43.8% → 47.7% 的唯一有效杠杆（实测：骸骨 3 张卡「全废」或「各 +1 属性」对胜率影响 <0.5pt，只有降费有效）。',
      '时砂（10-30 新卡）：沙蛹 2 秒→3 秒。顶费降到 4 秒后它成了时砂唯一留在 2 秒档的牌，「第 1 回合白嫖挡位」让时砂前期仍快半拍；收掉 2 秒档后时砂 54.1% → 52.8%。',
      '平衡仿真（normal，perMatchup=200 × 3 轮，共 21600 局）：基线 10.3pt → 最终 7.9pt（三轮 7.9 / 8.1 / 8.0，单轮最大 8.1 ≤10；另 perMatchup=400 × 2 轮复核 6.7 / 6.9，合计 6.3pt）。六阵营均值：血肉 50.4% / 骸骨 47.6% / 能量 51.9% / 魔石 51.9% / 时砂 53.0% / 军威 45.1%（全部落在 45–55%）。整体链路：每日加卡前的 13.3pt → v0.7.11 的 10.3pt → 本轮 7.9pt。',
      '仿真工具：balance_sim.mjs 支持 REPEAT=N（多轮取均值，抹掉骰子噪声）与 MORALE_SCALE_RATE / ENERGY_RAMP_FRAC / BONE_PER_TURN / SAND_RAMP_FRAC / SAND_BUDGET_* 的 env 覆盖，仅在 env 存在时生效、默认行为不变。',
      '已知残留：时砂 vs 骸骨 146%/54% 是结构性对位（时砂「出牌不献祭、不靠积累」天克骸骨「先落后再靠死亡经济翻」），单靠数值无法磨平，但对全局 spread 已不再是瓶颈。悬崖型杠杆实测汇总：SAND_RAMP_FRAC 1.0→0.95 时砂 58.9%→33.8%、ENERGY_RAMP_FRAC 0.65→0.68 能量 44.8%→52.8%（0.667 即跨档）、BONE_PER_TURN 0.85~0.99 全在 46% 而 1.0 直接 68%（第 1 回合有没有骸骨）、MORALE_GAIN_PER_TURN_CAP / MORALE_CAP 任何微调都把军威翻到 65%。',
    ],
  },
  {
    version: 'v0.7.11',
    date: '2026-11-01',
    title: '机制级平衡：时砂顶费 5 秒→4 秒（11 张 5 秒卡全部降档）+ 能量爬升上调',
    items: [
      '时砂机制：SAND_BUDGET_CAP 5→4（预算曲线 2,3,4,4,4…）。出牌时间上限即顶费，此后时砂不再存在「5 秒位」——收尾回合与其他阵营的 4 费对齐。',
      '原 11 张 5 秒卡全部降到 4 秒并同步削身材（合计约 −12 点属性）：时涡鹰 2/3→2/2（飞行）、时之骑士 2/3→2/2（厚甲）、砂岩魔像 2/3→2/2（回复）、沙漏泰坦 2/3→1/3（狂热）、时主 2/3→1/3（不死+回复）、永恒之砂 4/6→2/3（回复+不死）、沙丘兽 3/2→2/3（改为耐久向白板）、劫甲 2/2 保持（厚甲）、蜃楼 2/3→2/2（断尾）、砂岩卫 2/3→2/2（厚甲）、永恒沙魂 2/3→2/2（不死）。',
      '能量：ENERGY_RAMP_FRAC 0.65→0.68（仍是断崖 0.70 之前的最高可用档）。能量长期是六阵营地板（44–45%），是 spread 的另一半来源。',
      '平衡仿真（normal，perMatchup=400 × 5 轮 ≈ 12 万局）：spread 13.8pt → 11.6pt；时砂 58.6% → 55.9%、能量 44.8% → 52.7%、骸骨 46.6% → 44.3%、血肉 51.4% → 50.5%、魔石 52.1% → 51.0%、军威 46.5% → 45.5%。',
      '未达 ≤10pt 的剩余差距集中在单组对阵：时砂 vs 骸骨 157%/43%。时砂的优势不是单卡数值（削 3 张顶档卡攻击仅 −0.2pt），而是「出牌不献祭、不靠死亡/击杀积资源」对「需积累资源」阵营的结构性压制；再把时砂整体攻−1 会让它直接崩到 24%，故本轮不继续压。',
      '同时记录一条实测悬崖表（供后续调参参考）：时砂预算封顶 CAP=2→10.3% / 3→54.8% / 4→61.4% / 5→59.6% / 6→60.9%；预算爬升系数 ≥1.0 为 58.9%，一旦 <1.0 就崩到 33–34%——秒数只能整秒跳，1.0 与 0.9 之间没有中间档。军威士气折减系数 0.22→0.24 无变化、0.26 起跳到 58%、0.34 达 65%，同样是悬崖。',
    ],
  },
  {
    version: 'v0.7.10',
    date: '2026-10-30',
    title: '每日卡牌补跑：10-18/19 + 10-26~30（26 张，六阵营）',
    items: [
      '补跑 2026-10-18/19（各 3 张）与 10-26~30（各 4 张），共 26 张新卡，全部同步 FACTIONS 卡池（无孤儿卡）。',
      '血肉：石山羊 / 血润兽 / 原羚 / 铁兕；骸骨：棘骨卫 / 双骨将 / 碎骨刺；能量：火花犬 / 充能蛙 / 装甲核心 / 窜鼠机；魔石：焰尾灵 / 青焰兽 / 寒毒蛛；时砂：摆轮 / 时刃 / 沙矛手 / 沙荆苗 / 时狡兔 / 日晷巨像 / 沙蛹；军威：毒旗手 / 军鸽 / 拒马 / 塔盾兵 / 戟兵。',
      '本次重点补足时砂（+7）与军威（+5）长期未扩的卡池，并补齐 pack / double_strike / poison_touch / loose_tail 等印记位。',
      '平衡仿真（normal，perMatchup=40，1440 局）：spread 14.8pt，与加卡前基线 15.2pt 基本持平（blood 53.3 / bone 46.7 / energy 44.0 / mox 48.1 / sand 58.8 / morale 49.2）；能量偏低、时砂偏高属加卡前既有结构问题，非本批引入。',
    ],
  },
  {
    version: 'v0.7.9',
    date: '2026-09-05',
    title: '时砂改为真实出牌倒计时 + 每日新增卡牌',
    items: [
      '时砂(sand)机制重写——「召唤方式」从「恒定秒能预算」改为「真实出牌倒计时」：每回合开局获得一份出牌时间预算（BASE 2 / 每多一个己方回合 +1 / 封顶 CAP 5 秒），它随真实时间每秒流逝、出牌再额外扣对应秒费、归零则回合自动结束（时间即资源、不可透支、不跨回合累计）。',
      '修复此前结构性 OP：旧模型每回合恒定给足秒数，时砂必能每回合打出真打手戳空列推天平，在「分数差 5 分」模式下约 3 回合速胜、胜率 90%+。新模型让时砂前几回合只够打砂砾级弱牌（与能量阵营能量从 1 爬升对齐），六阵营无头仿真（PER=500）spread 7.5pt（≤10），时砂 54.0% 与能量同档，不再碾压。',
      '全链路接入：engine 的 beginTurn 按爬升预算写入 pl.seconds、playCard sand 分支校验；main.js 计时器驱动 pl.seconds 真实衰减、顶栏显示「出牌 Xs」、归零 autoEndTurn；ui.js 移除独立的「剩余秒数」资源条（时砂资源即时钟）；balance_sim 参数覆盖改为 SAND_BUDGET_CAP/STEP/BASE 并加 turnTime。',
      '每日新增卡牌（2026-09-05）：血肉「火蝾螈」(1/1 · 1 血肉 · 回复)、骸骨「哀号幽魂」(1/1 · 2 骸骨 · 双重打击)、能量「电弧无人机」(3/2 · 3 能量 · 飞行)，六阵营卡池各 +1、平衡无显著偏移。',
      '资源爬升改为「小数滴流」并重校六阵营平衡——能量/时砂的爬升原是整数取模，只能整档跳（能量每 2 回合 +1 仅 44%、每回合 +1 飙到 83%，中间无档可停；时砂每回合 +1 约 55%、每 2 回合 +1 崩到 17.7%）。改为每回合累加小数、满 1 才 +1（与骸骨 BONE_PER_TURN 同源）：ENERGY_RAMP_FRAC=0.65（取「第 3 回合凑满 2 能量」断崖前最高档）、BONE_PER_TURN 0.75→0.85、SAND_RAMP_FRAC=1.0 不变。最终六阵营 normal（PER=500×2 复跑）spread 8.7pt（≤10）。',
      '已知事项：困难难度下骸骨偏高（补跑 09-07~09-11 后为 62.8%，hard spread 20pt），系每日加卡提交遗留、与本次改动无关（基线对照 17.1–17.3pt 一致）。骨在 hard/normal 间差异极大（62.8% vs 48.0%），单一全局数值无法同时修正，需 AI 难度维度单独处理。',
    ],
  },
  {
    version: 'v0.7.8',
    date: '2026-08-17',
    title: '第六阵营「军威」：造成伤害即攒士气',
    items: [
      '新阵营「军威(morale)」上线——第六套独立召唤方式：消耗「士气」召唤，士气由「交战造成伤害」累积（攻击敌方单位、含致死算满血、尖刺反伤），跨回合累计、存量封顶 10、单回合获取封顶 4、开局 0、无无偿发放。',
      '与现有五套召唤方式排他（血肉献祭 / 骸骨死亡 / 能量爬升 / 魔石存在 / 时砂秒数），是第六种：打敌方单位即资源。前期靠 0 费战鼓手造成伤害攒士气启动，中后期靠廉价高性价比单位滚雪球。',
      '18 张军威卡（0费×1 / 1费×3 / 2费×6 / 3费×3 / 4费×3 + 1 张付费神话「战神化身」），主题=军阵/战鼓/旌旗/战兽；单位身材压到廉价端（同费比其它阵营略弱）。',
      '引擎：pl.morale 字段、playCard morale 分支、fight() 累积士气（实际交战伤害、致死算满血、尖刺反伤同样产全额）、resolveAttacks() 天平伤害按 MORALE_SCALE_RATE=0.22 折减累积（分数累积 moraleScaleFrac，避免攻击取胜动作既推胜利又滚经济双重碾压——初版天平满额导致 88% 失衡，改折减后六阵营 spread 5.5pt）、beginTurn 重置单回合获取计数、addMorale 按获取上限截断；开局 ensureMoraleStarterInHand 送战鼓手。',
      '全链路接入：ai canAfford / ui canPlayCard+成本角标「气」+资源条+阵营卡 / main 顶栏士气+resDescShort / profile collection 自动含 / balance_sim+pairwise 阵营数组加 morale。平衡仿真调参至 spread≤10。',
    ],
  },
  {
    version: 'v0.7.7',
    date: '2026-08-17',
    title: '预留「八大阵营」框架空位',
    items: [
      '在 FACTIONS 中新增第 6/7/8 阵营的占位插槽（f6 / f7 / f8），cards 为空、标记 comingSoon:true，仅预留数据结构，不实现机制与卡池。',
      '组卡器 / 收藏页 / 玩法说明均显示「即将推出」灰槽；教程选阵营与所有「能开战」的入口已过滤 comingSoon，占位阵营不会被选中开战，也不进入平衡仿真（平衡脚本为各自硬编码的阵营数组）。',
      '将来要落地某阵营时：填好该占位的 name / color / 资源机制 / cards，删掉 comingSoon，并把 key 加进 balance_sim.mjs 与 balance_pairwise.mjs 的阵营数组即可。',
    ],
  },
  {
    version: 'v0.7.6',
    date: '2026-08-16',
    title: '时砂阵营终于能玩了（修复基础卡池解锁 + 老存档迁移）',
    items: [
      '修时砂阵营"卡组数量永远是 0、根本开不了战"的根因：starterUnlocked 此前只解锁所有 common 卡，而时砂阵营按 rarity 推断公式全部是 rare+（一张 common 都没有），导致老存档与新玩家的收藏里 22 张时砂卡全是 🔒。',
      'constants.js#starterUnlocked 改为「每个阵营的 non-premium 卡都视为基础卡」一并解锁，让所有玩家（血/骨/能/魔/砂）都能立即组出一套像样的卡组。神话卡（premium）仍只能魂晶抽到，经济原则不破。',
      'profile.js#normalize 增加轻量迁移：加载任何存档时把 defaultUnlockedForAllFactions 并入 unlocked（idempotent / Set 去重）。老玩家这次刷新页面就能直接进时砂组卡器；同时这段迁移也是「未来再新增阵营时，自动给老用户补基础卡」的通用模板。',
    ],
  },
  {
    version: 'v0.7.5',
    date: '2026-08-16',
    title: '时砂开局即送「新手牌」',
    items: [
      '新增时砂新手牌「时砂学徒」（1-1 / 2 秒费 / 时砂生物，主题：初入时间的学徒），并加入时砂卡池与默认卡组。',
      '对齐魔石阵营的「开局即送」机制：新增 ensureSandStarterInHand，对时砂玩家保证开局手牌里必有一张时砂学徒（即使牌库是别的阵营也会直接送一张）。它像其它 2 秒费时砂牌一样第 1-2 回合因秒能不足而灰显，第 3 回合金能到 2 时即可打出，保证时砂永不缺可发展的时砂生物。数值经无头仿真校准：五阵营 spread 3.2pt（≤10），时砂不再偏强。',
    ],
  },
  {
    version: 'v0.7.4',
    date: '2026-08-16',
    title: '对战内可折叠「键位小抄」浮窗',
    items: [
      '新增对战内键位小抄浮窗：按 <b>K</b> 或反引号 <b>`</b> 随时呼出 / 收起（也可点控制区「⌨ 键位」按钮）。浮窗读取当前生效键位（含自定义后绑定），紧凑列出战斗全部快捷键：选/放牌、移动光标、结束回合、1-4 指定列、取消、投降、求和、6 个表情。',
      '小抄浮窗与「⚙ 键位设置」同源（共用 keybinds），改键后小抄同步更新；对局结束后仍可呼出查看。玩法说明「六、键盘操作」节也补注了 K / ` 呼出小抄的提示。',
    ],
  },
  {
    version: 'v0.7.3',
    date: '2026-08-16',
    title: '玩法说明接入键位一览 · 表情音效',
    items: [
      '「玩法说明」新增「六、键盘操作（可自定义）」节：动态读取当前生效键位（含你自定义后的绑定），分「对战界面 / 组卡界面」两张表展示全部快捷键与 WASD 主轴说明，并提示输入框打字不误触、设置里按任意键重绑。',
      '表情新增专属音效（emote）：发送任意表情时播放短促上扬提示音，不再复用 click；线上对局音效仅本地播放、不影响转发。',
    ],
  },
  {
    version: 'v0.7.2',
    date: '2026-08-16',
    title: '自定义键位（WASD 为主轴）+ 表情系统 + 组卡 Shift±5 快捷',
    items: [
      '新增「⚙ 键位设置」（主菜单入口）：战斗 / 组卡两套上下文的全部动作均可重绑，点「修改」后按任意键即生效，Esc 取消本次重绑，「恢复默认键位」一键回退；改动即时存入本机浏览器（localStorage），下次自动生效。',
      '广泛应用 WASD：战斗中 A/D（含 ←/→）移动光标（未选牌移手牌、选中后移列），W 选牌 / 在光标列放牌，S/Esc 取消；组卡中 WASD 移动卡牌焦点。',
      '战斗可绑动作：移动光标、选牌/放牌、结束回合、1-4 指定列出牌、投降（F）、求和（P）、以及 6 个表情（默认 Q/E/R/T/G/H）。数字 1-9 仍作为内置快捷（未选牌直接选该张、选中后在 1-4 列打出）。',
      '新增表情系统：战斗界面 6 个表情按钮（👍😂😡🙏🔥💀），点击或按键发送，发送方一侧浮层弹出；线上 P2P 对局会实时转发给对方（房主=A / 挑战者=B）。',
      '组卡新增「选卡组快捷」：Shift + → 给焦点卡 +5、Shift + ← 给焦点卡 −5（默认绑定，可在键位设置中改）；另有 =/− 增减 1，Enter/空格 确定并开始，Esc 返回菜单；组卡界面卡牌焦点以金色描边高亮。',
    ],
  },
  {
    version: 'v0.7.1',
    date: '2026-08-16',
    title: '机制：牌库抽干不循环 · 双方出完即平局 · 新增投降与求和',
    items: [
      '卡牌出完了就是出完了：移除弃牌堆洗回牌库的循环抽牌，牌库抽干即止，不再摸牌、也没有疲劳 buff/debuff。',
      '平局判定：当双方「手牌与牌库皆空」且天平与场面连续一轮（A 回合开始快照）无变化——包括双方单位都只向天平平推、分数差永远拉不开的真·僵局——判平局。',
      '新增「投降」：认输即对方直接获胜（仅自己回合可发起，有二次确认）。',
      '新增「求和」：申请平局，每方一局仅可申请 1 次；对方可选择「接受（平局）」或「拒绝（继续）」。拒绝后对方仍可在其唯一一次机会内反申请。单机模式下 AI 会根据天平形势自动回应（落后/平局接受、领先拒绝）。',
      '无头仿真五阵营（PER=500，抽干机制下）：spread 2.9pt（≤10 达标），且对局平均回合数大幅缩短、稳定终止无死循环。',
    ],
  },
  {
    version: 'v0.7.0',
    date: '2026-08-16',
    title: '时砂新增机械 / 钟表 / 指针主题卡（同数量替换填充卡，规模与平衡不变）',
    items: [
      '新增 8 张机械/钟表/指针风格时砂卡：发条鼠（断尾·2/1）、齿轮蝇（飞行·1/2）、擒纵轮（2/2）、游丝（回复·1/3）、秒针（连击·2/1）、时针（重甲·2/3）、分针（尖刺·3/3）、黄铜傀儡（3/3）。主题覆盖发条、齿轮、擒纵、游丝、时钟三针（时/分/秒）、黄铜傀儡。',
      '采用「同数量替换」保持平衡：移除 8 张最通用的砂生物填充卡（时蜥/刻狐/刻雀/时鹡/砂蚁/砂蟀/时蛾/沙岩撞兽），新卡进默认牌组，牌库规模仍 22 张（23 张含 0 费砂砾×2），数值曲线与能量 1:1 镜像不变。',
      '无头仿真五阵营（PER=500）：在替换后重新跑，spread 仍 ≤5（详见提交说明），时砂强度未因新印记组合失稳。',
    ],
  },
  {
    version: 'v0.6.9',
    date: '2026-08-16',
    title: '纯数值平衡重调（仅改 atk/hp，不动机制/印记/费用）',
    items: [
      '思路：偏强阵营只能靠削其数值来压、偏弱阵营靠其对手被削后被间接抬升（单卡微调对本阵营胜率仅约 0.1pt，故采用「成批削强」而非加卡救弱）。',
      '削 blood（原 55.9% 最高）：stoat/beaver/raccoon 2/2→2/1、wolf 3/2→2/2、bullfrog/great_white/warthog 3/3→3/2、ferret/cougar/warg/otter 3/2·2/3→2/2、hound 3/4→3/3、viper_king 3/2→2/2、bear 5/4→4/3、rat_king 1/4→1/3、hedgehog 2/3→2/2、armored_badger 2/2→2/1。',
      '削 mox（原 52.0% 次高，全免费单位隐性过强）：panther/python/demon/griffin/soul_reaper/frost_assassin 2/2→2/1、manticore/chimera 3/2·2/3→2/2、basilisk 2/2→1/2、phoenix 3/3→3/2、golem 2/5→2/3、bone_hound 2/3→2/2。',
      '无头仿真五阵营（PER=500，12500 局）：blood 49.1% / mox 50.4% / energy 50.0% / sand 49.3% / bone 51.0%，spread 1.9pt（基线 9.1pt），五阵营全部落在 49–51%、均值≈50%，为历史最紧。配对矩阵离对角值由基线 75–125 收窄至 88–112。',
    ],
  },
  {
    version: 'v0.6.8',
    date: '2026-08-16',
    title: '机制调整：血肉可占献祭格 · 骸骨改为死亡掉落 · 时砂倒计时归位',
    items: [
      '血肉：打出有费血肉牌时，可把新单位直接放在「刚被献祭的格子」上（与其它阵营统一：放在刚腾出的那一列）。选好祭品且血肉够后，该列显示「取代此格 ▲」虚线提示。',
      '骸骨：资源计算改为「以任何方式死亡的卡牌数」——己方单位阵亡 / 0 费易碎生物攻击后碎裂 / 致死等，每只掉落 1 点骸骨（BONE_DEATH_GAIN=1）；同时去掉每回合无偿滴流，仅保留极轻的兜底累加（约 0.75/回合），避免与死亡经济叠加成洪流。死亡处新增「💀 +1🦴」骨片迸发特效 + 音效。',
      '时砂：剩余秒数资源统一显示在顶部资源条（与其它阵营召唤条件同位置）；顶栏「⏱」则统一为真实 20 秒回合倒计时（所有阵营一致）。修复了此前 UI 中时砂预算被真实计时器覆盖的 bug。',
      '无头仿真五阵营（PER=500）：blood 54.9% / bone 48.6% / energy 47.2% / mox 52.1% / sand 47.1%，spread 7.8pt（≤10），平衡达标。',
    ],
  },
  {
    version: 'v0.6.7',
    date: '2026-08-16',
    title: '每回合时限硬编码为 20 秒 · 菜单按钮加可见选中态',
    items: [
      '「每回合时限（PvP/PvE）」不再可调：移除关闭/10s/20s/30s/60s 选项按钮，统一硬编码为 20 秒（原选关闭/10s/30s/60s 的旧存档将被强制拉回 20 秒）。',
      '修复菜单中「AI 难度」「人机出牌速度」按钮没有任何可见选中态的 bug——现在选中的按钮会以金色高亮 + 描边发光显示，一眼可辨当前所选项。',
    ],
  },
  {
    version: 'v0.6.6',
    date: '2026-08-16',
    title: '组卡组支持多套保存（我的卡组）',
    items: [
      '组卡界面新增「我的卡组」管理条：可命名保存多套卡组，下拉切换读取、另存为、删除，全部存于本地（localStorage）跨局保留。',
      '「确定并开始」时会自动把当前卡组存入「我的卡组」（覆盖同名/同内容或新建），下次进组卡界面默认高亮上次的卡组。',
      '旧版「最后使用卡组」会自动迁移为「默认卡组」第一条，已有存档无缝兼容。',
    ],
  },
  {
    version: 'v0.6.5',
    date: '2026-08-16',
    title: '新阵营「时砂」——消耗剩余秒数召唤',
    items: [
      '新增第 5 阵营「时砂」：召唤方式 = 消耗「剩余秒数」，卡牌以「秒」为费，不可透支（剩余不足无法打出，例如剩 4 秒打不出 5 秒的牌）。',
      '秒能预算与能量阵营同构地爬升：每回合开始重置，首回合 0、之后每 2 个己方回合 +1、封顶 5（无无偿经济、无额外成长，全靠当回合秒数铺场）。',
      '配套 22 张时砂卡，单位数值曲线 1:1 镜像能量阵营（1 费×7 / 2 费×9 / 3 费×3 / 4 费×2 / 0 费×1），主题改为时钟/沙漏/流沙与时光生物，含飞行/毒触/尖刺/连击/厚甲/不死/回复/狂热等印记。',
      '平衡结果：无头仿真五阵营全交叉（每对位 300~500 局）显示时砂胜率约 47%，与能量（约 47%）同档，五阵营 spread 降至约 8pt（目标 ≤10），不再偏强或偏弱。',
      '出牌界面成本角标显示「N秒」；组卡/收藏/玩法说明/教程/对手 AI 均已接入该阵营。',
    ],
  },
  {
    version: 'v0.6.4',
    date: '2026-08-16',
    title: '人机出牌速度可调 · PvP/PvE 每回合出牌时限',
    items: [
      '新增「人机出牌速度」设置（菜单）：慢 / 正常 / 快 / 瞬发，控制对手（AI）出牌演示节奏。',
      '新增「每回合时限」设置（菜单，默认 20s，可关 / 10s / 20s / 30s / 60s）：PvP 与 PvE 每方每回合倒计时，时间到自动结束回合；剩余 ≤5s 时计时器变红脉动提醒。',
      '人机不思考、直接按顺序打牌：对手回合按设定速度逐步演示（瞬发即 0ms 一口气打出），不占用思考时间；计时器只对人类玩家的回合生效。',
      '教程模式不启用计时器，避免打扰学习；同屏双人 / 排位交接时计时器随当前行动方重置。',
    ],
  },
  {
    version: 'v0.6.3',
    date: '2026-08-16',
    title: '对手出牌分步演示（PvE 可看清）',
    items: [
      'AI（对手）出牌改为逐步演示：每出一张牌间隔约 0.78 秒（简单难度 0.56 秒），玩家能逐步看清对手的每一步操作，不再一瞬间全部打出。',
      '对手每打出一张牌，该单位会以金色脉冲高亮（ai-just），并在顶部状态栏显示「对手打出「卡名」」，配合召唤光柱演出，出牌动作一目了然。',
      '内部重构：AI 决策与执行分离为生成器（aiTurnPlan），无头平衡仿真仍走一次性接口（aiTakeTurn / runAITurn），行为完全不变。',
    ],
  },
  {
    version: 'v0.6.2',
    date: '2026-08-16',
    title: '战斗演出 · 卡面剪影 · 引导动画',
    items: [
      '战斗演出升级：召唤时从列中心冲出光能柱；单位死亡改为碎片四散的碎裂动画；血肉献祭时播放红色血光上涌的血祭特效（与献祭音效对齐）。',
      '打击反馈增强：连击（double_strike）触发金色「双击!」爆点与屏幕强震动；致死（death_touch）触发紫色「即死!」；尖刺反伤飘「反伤」提示；天平重击显示 ×2。',
      '卡面独特剪影：每张卡在共用基础造型之上，依据印记（飞行加翼、连击/高攻加角、尖刺加刺、厚甲加甲片、致死红眼、毒触毒滴、再生光环）与费用（高费加华丽尾）叠加差异化轮廓，并由卡牌 ID 决定轻微姿态倾斜，同造型的卡也各不相同。',
      '新手引导动画化：教程的「出牌」步指向手牌区、「结束回合」步指向对应按钮，目标元素金色脉冲高亮 + 动态箭头浮动引导；交互步遮罩背景更淡，保证目标清晰可见。',
    ],
  },
  {
    version: 'v0.6.1',
    date: '2026-08-16',
    title: '观感打磨与手感修正',
    items: [
      '修复手牌 Bug：移除了「所有手牌每次重渲染都重弹入场动画」的全局规则，改为仅新抽到的牌才播入场动画。此前每次选牌 / 切换回合整手牌都会反复跳一下，观感廉价。',
      '棋盘上敌方单位不再显示手型光标（不能点），仅己方可操作的手牌 / 献祭目标保持手型。',
      '轮到玩家出牌时，回合标签（轮到：xxx）改为金色呼吸高亮，强化「该你出牌了」的提示。',
      '新增非战斗加血反馈：regen 等导致的生命提升会在单位上方飘出绿色「+N♥」，与挨打时的红色「-N」飘字呼应。',
    ],
  },
  {
    version: 'v0.6.0',
    date: '2026-08-15',
    title: '键盘交互（战斗界面全键盘操作）',
    items: [
      '战斗界面新增完整键盘操作：数字 1-9 选中手牌；选中牌后按 1-4 或 Q/W/E/R 在对应列出牌（空列）或献祭（己方单位列）；方向键 ←→ 移动手牌 / 列光标；空格 / Enter 结束回合（无选牌时）或在列光标打出（有选牌时）；Esc 取消选牌 / 献祭。',
      '手牌左上角显示键盘序号角标，战场列号在选中牌时高亮为「出牌（金）/ 献祭（红）」目标，并新增底部键盘操作提示条，键位一目了然。',
      '鼠标点击操作完全保留，键盘与鼠标可任意混用。',
    ],
  },
  {
    version: 'v0.5.3',
    date: '2026-08-15',
    title: '在线联机 · 健壮性与可达性',
    items: [
      '线上联机（P2P）新增「信令自动降级」：若 PeerJS 信令服务不可用，自动切换到「邀请码」模式（纯 WebRTC + 公共 STUN，无需任何服务器），联网成功率大幅提升。',
      '本地联机（运行 node server.js 的权威转发）新增网络异常兜底：服务器未运行 / 房间无效时，给出清晰指引而非静默失败。',
      '主菜单新增「联机模式说明 / 服务器状态探测」：非本机部署时提示线上联机为点对点；本机部署时实时检测 server.js 是否在运行。',
    ],
  },
  {
    version: 'v0.5.2',
    date: '2026-08-15',
    title: '界面布局设置（可选紧凑模式）',
    items: [
      '新增「界面布局」开关（主菜单 🎚 按钮，设置里可调）：标准（默认）/ 紧凑。',
      '紧凑布局：选择模式菜单改为三列网格铺开；组卡界面改为「左侧阵营栏 + 右侧卡牌」真双栏（阵营栏吸顶，卡牌区独立滚动）。',
      '布局偏好随账号持久化，重新进入自动恢复；默认仍为标准布局。',
    ],
  },
  {
    version: 'v0.5.1',
    date: '2026-08-12',
    title: '排位赛 · 线上 P2P',
    items: [
      '排位赛新增「线上 P2P 对战」：双方各用自己设备与账号，房主创建房间、对方输入房间号/邀请码加入，WebRTC 直连（无需服务器）。',
      '双方段位各自独立结算——房主=玩家A、挑战者=玩家B，各自按胜负升降自己的段位，互不干扰。',
      '支持两种连接方式：一键房号（PeerJS 信令）与「邀请码」模式（原始 WebRTC + 公共 STUN，摆脱对信令服务器的依赖）。',
      '排位房主邀请链接使用 ?rjoin= 参数，对方打开即进入排位加入流程；同屏双人入口仍保留。',
    ],
  },
  {
    version: 'v0.5.0',
    date: '2026-08-12',
    title: '排位赛（PVP 段位）',
    items: [
      '新增「排位赛」模式，仅限 PVP（同屏双人对战），菜单新增入口。',
      '段位体系：共六阶（一阶最低 → 六阶最高），每阶分下 / 中 / 上三个小阶，共 18 个段位。',
      '胜 +30 晋级分、负 −30 晋级分；小阶内满 100 分晋级上一阶，归零则降级；封顶六阶·上、封底一阶·下。',
      '主菜单顶栏实时显示当前段位；排位赛界面含段位徽章、晋级进度条与排位战绩。',
    ],
  },
  {
    version: 'v0.4.0',
    date: '2026-08-11',
    title: '神话卡牌与付费货币',
    items: [
      '新增付费货币「魂晶」(💎)：充值获取，用于暗夜卡包、直购卡牌、兑换金币。',
      '新增「神话」稀有度——8 张高级卡牌（血肉巨人 / 吸血女王 / 巫妖之王 / 骨龙 / 欧米伽核心 / 风暴鹞 / 大法师 / 虚空幻影），仅可通过魂晶获取。',
      '神话卡牌拥有专属宇宙星云背景、金色光环与动画边框，强度略高于同费普通卡但有明确弱点。',
      '暗夜卡包新增 4% 神话掉率；直购商店神话卡定价 200 💎。',
      '手机端全面适配：5 个响应式断点 + 触屏优化。',
    ],
  },
  {
    version: 'v0.3.0',
    date: '2026-08-09',
    title: '内容扩展与更名',
    items: [
      '产品正式更名为「邪刻」。',
      '上线「每日新增卡牌」：现已加入 重甲獾 / 尖刺甲虫 / 冰晶刺客 三张新卡，之后每天持续扩充。',
      '新增本更新日志，记录每次重要改动。',
      '2026-08-09 每日新增：墓苔尸 / 自修机甲 / 石鳞卫',
      '2026-08-12 每日新增：刺猬 / 冢卫 / 霜灵',
      '2026-08-14 每日新增：豪猪 / 骨弓手 / 剧毒蜂',
      '2026-08-15 每日新增：水獭 / 齿轮犬 / 熔岩哨',
      '2026-08-30 每日新增：噬魂骨 / 回响机 / 苔绒精',
      '2026-08-31 每日新增（补跑 08-31~09-04）：穿山甲 / 食尸鬼 / 琥珀兽',
      '2026-09-01 每日新增（补跑）：巨鳄 / 蜂群机 / 荆棘藤',
      '2026-09-02 每日新增（补跑）：掘墓人 / 处决机 / 双生魔',
      '2026-09-03 每日新增（补跑）：灰獴 / 食腐兽 / 自爆机',
      '2026-09-04 每日新增（补跑）：鸢 / 恐惧骑士 / 赤瞳魔',
      '2026-09-05 每日新增：火蝾螈 / 哀号幽魂 / 电弧无人机',
      '2026-09-06 每日新增：群首 / 钢铠卫 / 焰晶兽',
      '2026-09-07 每日新增（补跑）：磁轨犀 / 沙钟螺 / 血牙豕',
      '2026-09-08 每日新增（补跑）：墓穴熊 / 霜甲卫 / 突击兵',
      '2026-09-09 每日新增（补跑）：重锤机兵 / 沙羽虫 / 血翼蝠',
      '2026-09-10 每日新增（补跑）：骨刃武士 / 苔鳞卫 / 盾墙兵',
      '2026-09-11 每日新增（补跑）：铆钉兵 / 沙丘兽 / 刺毛鼠',
      '2026-09-12 每日新增（补跑）：血鹿 / 骨鸫 / 伏特兔',
      '2026-09-13 每日新增（补跑）：琥珀灵 / 沙蜱 / 旄卫',
      '2026-09-14 每日新增（补跑）：地窟怪 / 线圈蛇 / 血角牛',
      '2026-09-15 每日新增（补跑）：翡蛛 / 琉雀 / 号角手',
      '2026-09-16 每日新增（补跑）：骸角兽 / 特斯拉角羊 / 血蛭',
      '2026-09-17 每日新增（补跑）：钴枭 / 盘犬 / 盾姬',
      '2026-09-18 每日新增（补跑）：死炽灵 / 日能隼 / 髓魔',
      '2026-09-19 每日新增（补跑）：曜石豕 / 锤卫 / 前锋',
      '2026-09-20 每日新增（补跑）：骨孳鼠 / 电网哨 / 棘鬃豕',
      '2026-09-21 每日新增（补跑）：汐魔 / 淤爬者 / 战轺',
      '2026-09-22 每日新增（补跑）：织骨者 / 聚变牛 / 血鹫',
      '2026-09-23 每日新增（补跑）：焱犬 / 劫甲 / 老练军士',
      '2026-09-24 每日新增：巨冢像 / 脉冲螨 / 棱镜魔像',
      '2026-09-25 每日新增（补跑）：赤狐 / 墓烛童 / 电容蟾',
      '2026-09-26 每日新增（补跑）：焰晶蜥 / 沙粒灵 / 炊烟兵',
      '2026-09-27 每日新增（补跑）：血枭 / 白骨掷矛手 / 悬臂吊猿',
      '2026-09-28 每日新增（补跑）：藤鞭树妖 / 漏刻 / 旗枪手',
      '2026-09-29 每日新增（补跑）：蛮荒巨蜥 / 骸骨巨像 / 过载犀',
      '2026-09-30 每日新增（补跑）：夕晶像 / 黄铜日晷 / 云梯兵',
      '2026-10-01 每日新增（补跑）：血月巨狼 / 亡者挽歌者 / 等离子鲸',
      '2026-10-02 每日新增（补跑）：星穹元素 / 蜃楼 / 金鼓元帅',
      '2026-10-03 每日新增：獠牙兽 / 裂颅骷 / 电刺蜂',
      '2026-10-04 每日新增：霜蚺 / 墓魇 / 反应蠕虫',
      '2026-10-05 每日新增（补跑）：疾风猞 / 骨矛骑 / 电羽雀',
      '2026-10-06 每日新增：翠甲卫 / 铁背豕 / 泰坦机兵',
      '2026-10-13 每日新增（补跑）：貉犬 / 骨鼯 / 晶机',
      '2026-10-14 每日新增（补跑）：灼灵 / 麂兽 / 貘骸',
      '2026-10-15 每日新增（补跑）：铳兵 / 霂灵 / 狍鹿',
      '2026-10-16 每日新增：貔骸 / 钺机 / 霰像',
      '2026-10-07 每日新增（补跑）：砂棘 / 敢死兵 / 烈枪魔',
      '2026-10-08 每日新增（补跑）：砂隼 / 旗卫 / 霜爪灵',
      '2026-10-09 每日新增（补跑）：砂岩卫 / 铁壁尉 / 狂蹄兽',
      '2026-10-10 每日新增（补跑）：时砂怒兽 / 锐骑 / 冥甲将',
      '2026-10-11 每日新增（补跑）：砂砾精 / 砂翼蛾 / 医护兵',
      '2026-10-12 每日新增（补跑）：永恒沙魂 / 飞槊尉 / 盾牌兵',
      '2026-10-17 每日新增：毒蝮 / 腐生俑 / 潮汐兽',
      '2026-10-18 每日新增（补跑）：沙矛手 / 军鸽 / 石山羊',
      '2026-10-19 每日新增（补跑）：沙荆苗 / 拒马 / 火花犬',
      '2026-10-20 每日新增（补跑）：林獐 / 脆骨蛉 / 电芯豚',
      '2026-10-21 每日新增（补跑）：血爪豺 / 棺柩骑 / 焰甲兽',
      '2026-10-22 每日新增（补跑）：羚甲兽 / 重装弩 / 萃刃灵',
      '2026-10-23 每日新增：残碑卫 / 战列舰 / 瀚海卫',
      '2026-10-24 每日新增：遁狼 / 毒蛊 / 炬机',
      '2026-10-25 每日新增：血燕 / 锯齿机兵 / 焰虺',
      '2026-10-26 每日新增（补跑）：摆轮 / 时刃 / 毒旗手 / 时狡兔',
      '2026-10-27 每日新增（补跑）：棘骨卫 / 充能蛙 / 焰尾灵 / 塔盾兵',
      '2026-10-28 每日新增（补跑）：血润兽 / 装甲核心 / 青焰兽 / 日晷巨像',
      '2026-10-29 每日新增（补跑）：原羚 / 双骨将 / 寒毒蛛 / 戟兵',
      '2026-10-30 每日新增：铁兕 / 碎骨刺 / 窜鼠机 / 沙蛹',
      '2026-10-31 每日新增：瘟犬 / 唤骨魁 / 翠牙兽',
      '2026-11-01 每日新增：棘刺野猪 / 毒针机 / 霜镝卫',
      '2026-11-02 每日新增（补跑）：赤鬃狼 / 殓布僧 / 弹射螺机',
      '2026-11-03 每日新增：翠纹蟾 / 墓鸦 / 陀螺卫',
      '2026-11-04 每日新增：赤纹虎 / 骨冢卫 / 蓝晶牙',
      '2026-11-05 每日新增：针毛猪 / 铁幕机 / 焚甲兽',
      '2026-11-06 每日新增（补跑）：血棘兽 / 蚀骨蛆 / 哨戒蜂机',
      '2026-11-07 每日新增：腐铠骑士 / 棱堡机 / 霜尾鳐',
      '2026-11-08 每日新增：血虬 / 骨茸兽 / 蚀电蜂',
      '2026-11-10 每日新增（补跑）：炎狼 / 骨翼蜂 / 蚀毒螺机',
      '2026-11-11 每日新增（补跑）：腐肉藤 / 翔翼机 / 炎翼灵',
      '2026-11-12 每日新增（补跑）：刺脊豕 / 双颚骨 / 翠颚兽',
      '2026-11-13 每日新增：铁鳞兽 / 重装犀机 / 蓝铠灵',
      '2026-11-14 每日新增：赤翼鹫 / 殓甲兽 / 棘轮卫',
      '2026-11-17 每日新增（补跑）：燧鬣狼 / 骨垣卫 / 熔断机兵',
      '2026-11-18 每日新增（补跑）：血堞兽 / 骸镞手 / 翠翎灵',
      '2026-11-19 每日新增（补跑）：赤麋兽 / 线圈猎犬 / 蓝釉兽',
      '2026-11-20 每日新增：骨镰卫 / 装甲信标 / 陶甲兽',
      '2026-11-21 每日新增（补跑）：血垒兽 / 霾骨僧 / 簧盾机',
      '2026-11-22 每日新增：墓鹞 / 磁暴机 / 翠磐兽',
      '2026-11-23 每日新增（补跑）：骸棘丛 / 冲锤机 / 焰蕨灵',
      '2026-11-24 每日新增：燔角兽 / 冢灯 / 铁砧机',
      '2026-11-25 每日新增（补跑）：血疣蜥 / 骸盾甲 / 电容卫',
      '2026-11-26 每日新增：墓蜗 / 掠空机 / 深渊蛸',
      '2026-11-27 每日新增（补跑）：泥鳝 / 骨冢 / 蓄流罐',
      '2026-11-28 每日新增（补跑）：骨爪鸮 / 静电网蛛 / 赤晶蛭',
      '2026-11-29 每日新增：血螭 / 冢蠹 / 蓝鹦',
      '2026-12-01 每日新增（补跑）：崖羚 / 瘠骨卫 / 弧戈机',
      '2026-12-02 每日新增（补跑）：卜骨师 / 钢罴机 / 蝣翼灵',
      '2026-12-03 每日新增（补跑）：貆獠犬 / 鹬骨僧 / 蚌壳机',
      '2026-12-04 每日新增：蛎甲骸 / 蚶刃机 / 貜石兽',
      '2026-12-05 每日新增：赤麝 / 瘗魂犬 / 蓝璃蛾',
      '2026-12-08 每日新增（补跑）：赭岩羊 / 骨枷卫 / 电弧鳍',
      '2026-12-09 每日新增（补跑）：骨戟卫 / 绕线卫 / 翠蕈兽',
      '2026-12-10 每日新增（补跑）：聚能炮 / 焰棘甲 / 铁角羚',
      '2026-12-11 每日新增：蓝晶蚪 / 血嶂兽 / 永骸将',
      '2026-12-12 每日新增（补跑）：雪豕 / 苔藓骸 / 旋刃机',
      '2026-12-13 每日新增：墓锹卫 / 涡轮卫 / 琥珀龟',
      '2026-12-16 每日新增（补跑）：岩皮兽 / 白垩卫 / 回能机',
      '2026-12-17 每日新增（补跑）：翠雨灵 / 暮色狼 / 腐骨僧',
      '2026-12-18 每日新增（补跑）：磁力机 / 蓝纹灵 / 峰牛',
      '2026-12-19 每日新增：冢翼卫 / 裂甲机 / 琥珀獾',
      '2026-12-14 每日新增（补跑）：褐驹 / 僵骨卫 / 枢轴机',
      '2026-12-15 每日新增（补跑）：墓碣卫 / 蓝泓灵 / 血罡兽',
      '2026-12-20 每日新增：淬能机 / 耆骸将 / 橙璟灵',
    ],
  },
  {
    version: 'v0.2.0',
    date: '2026-08-02',
    title: '平衡重做与修复',
    items: [
      '重做血肉机制：移除无偿发放的血肉，献祭产出可在本回合内保留并滚雪球铺场，血肉阵营强度回归正常。',
      '修复 0 攻击力卡牌（如松鼠）误触发「-0」攻击特效与扑击动画的问题。',
      '四阵营胜率校准至约 50%（普通 / 困难难度胜率差 spread ≤ 10）。',
      '部署至公网，可分享链接直接试玩。',
    ],
  },
  {
    version: 'v0.1.0',
    date: '初版',
    title: '核心玩法上线',
    items: [
      '四阵营（血肉 / 骸骨 / 能量 / 魔石），各自独立的资源与召唤方式。',
      '单机对战 AI（简单 / 普通 / 困难）、本地联机、同屏双人。',
      '新手教程、卡牌图鉴、抽卡开包、自由组卡。',
      '像素风渲染、音效、天平胜负机制，以及多种印记（飞行 / 连击 / 毒触 / 尖刺 / 不死 / 断尾 / 头狼 / 易碎 等）。',
    ],
  },
];
