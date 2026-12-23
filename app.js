// Daily Pick — โค้ดการทำงานของแอปทั้งหมด
/* ============================================================
   Daily Pick — ส่วนที่ 1
   โปรไฟล์ / สุ่มกิจกรรม / บันทึกออกกำลังกาย (MET) / XP เลเวล แรงก์ / Quest / สถิติ
   ข้อมูลทั้งหมดเก็บใน Local Storage ของเบราว์เซอร์
   ============================================================ */

/* ---------- 1) ข้อมูลตั้งต้น ---------- */

// หมวดหมู่กิจกรรม
const CATEGORIES = [
  { id: 'study', name: 'การเรียน' },
  { id: 'home', name: 'งานบ้าน' },
  { id: 'free', name: 'ยามว่าง' },
  { id: 'exercise', name: 'ออกกำลังกาย' },
  { id: 'health', name: 'ดูแลตัวเอง' },
];

// กิจกรรมตั้งต้นในแต่ละหมวด
const DEFAULT_ACTIVITIES = [
  { name: 'ทบทวนบทเรียนวันนี้ 20 นาที', cat: 'study' },
  { name: 'ทำการบ้านที่ใกล้ส่งที่สุด', cat: 'study' },
  { name: 'ฝึกคำศัพท์ภาษาอังกฤษ 10 คำ', cat: 'study' },
  { name: 'จดสรุปเนื้อหา 1 หน้า', cat: 'study' },
  { name: 'ล้างจาน', cat: 'home' },
  { name: 'จัดโต๊ะเรียน', cat: 'home' },
  { name: 'พับผ้า', cat: 'home' },
  { name: 'กวาดห้อง', cat: 'home' },
  { name: 'อ่านหนังสือที่ชอบ 15 นาที', cat: 'free' },
  { name: 'ฟังเพลงพร้อมยืดเหยียด', cat: 'free' },
  { name: 'วาดรูปเล่น', cat: 'free' },
  { name: 'เล่นดนตรี 15 นาที', cat: 'free' },
  { name: 'เดินเร็ว 20 นาที', cat: 'exercise' },
  { name: 'วิดพื้น 3 เซต', cat: 'exercise' },
  { name: 'Squat 3 เซต', cat: 'exercise' },
  { name: 'กระโดดเชือก 10 นาที', cat: 'exercise' },
  { name: 'ดื่มน้ำ 1 แก้วใหญ่', cat: 'health' },
  { name: 'นอนให้ได้ก่อน 4 ทุ่ม', cat: 'health' },
  { name: 'พักสายตาจากจอ 10 นาที', cat: 'health' },
  { name: 'กินผลไม้ 1 จาน', cat: 'health' },
];

// ประเภทการออกกำลังกาย ค่า MET อ้างอิง Compendium of Physical Activities (Ainsworth et al., 2011)
// cat = ประเภทตามแนวทาง WHO: aerobic (แอโรบิก) / strength (เสริมสร้างกล้ามเนื้อ) / flex (ยืดเหยียด)
const EXERCISES = [
  { id: 'walk', name: 'เดินเร็ว', met: 4.3, cat: 'aerobic' },
  { id: 'jog', name: 'วิ่งเหยาะ', met: 7.0, cat: 'aerobic' },
  { id: 'bike', name: 'ปั่นจักรยาน', met: 7.5, cat: 'aerobic' },
  { id: 'swim', name: 'ว่ายน้ำ', met: 6.0, cat: 'aerobic' },
  { id: 'rope', name: 'กระโดดเชือก', met: 11.8, cat: 'aerobic' },
  { id: 'badminton', name: 'แบดมินตัน', met: 5.5, cat: 'aerobic' },
  { id: 'basketball', name: 'บาสเกตบอล', met: 6.5, cat: 'aerobic' },
  { id: 'football', name: 'ฟุตบอล', met: 7.0, cat: 'aerobic' },
  { id: 'jack', name: 'Jumping Jack', met: 8.0, cat: 'aerobic' },
  { id: 'highknee', name: 'ยกเข่าสูง', met: 8.0, cat: 'aerobic' },
  { id: 'pushup', name: 'วิดพื้น', met: 8.0, cat: 'strength' },
  { id: 'situp', name: 'ซิทอัพ', met: 8.0, cat: 'strength' },
  { id: 'squat', name: 'Squat', met: 3.8, cat: 'strength' },
  { id: 'lunge', name: 'Lunge', met: 3.8, cat: 'strength' },
  { id: 'curl', name: 'ยกดัมเบล (Curl)', met: 3.5, cat: 'strength' },
  { id: 'plank', name: 'Plank', met: 3.8, cat: 'strength' },
  { id: 'yoga', name: 'โยคะ', met: 2.5, cat: 'flex' },
];
function exOf(id) {
  const ex = EXERCISES.find(e => e.id === id);
  if (ex) return ex;
  if (String(id).startsWith('lib:')) {     // ท่าจากคลัง: ค่า MET ตามสูตรของท่านั้น
    const key = id.slice(4), fam = CAM_LIB.get(key), f = CAM_FAMILY[fam];
    return { id, name: (state.libNames || {})[key] || libIdName(key), met: f && f.met || 3, cat: fam === 'still' ? 'flex' : fam === 'jump' || fam === 'burpee' || fam === 'punch' ? 'aerobic' : 'strength' };
  }
  return { id, name: id, met: 3, cat: 'aerobic' };
}


// ค่าสถานะ 4 ด้าน: คำนวณจากหน่วยทางการแพทย์ แล้วแปลงเป็นแต้มแบบเกม (ค่าเริ่มต้น 10)
const STATS = [
  { id: 'STR', name: 'พละกำลัง', rule: 'ครั้งที่ทำถึง ÷ 5 + Plank ทุก 30 วินาที' },
  { id: 'AGI', name: 'ความคล่องตัว', rule: 'MET-นาที ของกิจกรรมหนัก (≥ 6 MET) ÷ 40' },
  { id: 'END', name: 'ความอดทน', rule: 'MET-นาที ของแอโรบิกปานกลางขึ้นไป ÷ 40' },
  { id: 'VIT', name: 'พลังชีวิต', rule: 'วันที่ออกกำลังกาย × 2 + สัปดาห์ที่ผ่านเกณฑ์ WHO × 10' },
];
const STAT_BASE = 10;

// สรุปกิจกรรมตามเกณฑ์ WHO (2020) ในช่วงวันที่กำหนด
// อายุต่ำกว่า 18: แอโรบิกปานกลาง–หนัก เฉลี่ย 60 นาที/วัน (420 นาที/สัปดาห์) กิจกรรมหนัก ≥ 3 วัน และเสริมกล้ามเนื้อ ≥ 3 วัน
// อายุ 18 ขึ้นไป: ปานกลาง 150 นาที/สัปดาห์ (หนัก 1 นาที = ปานกลาง 2 นาที) และเสริมกล้ามเนื้อ ≥ 2 วัน
function whoWeek(fromK, toK) {
  const teen = !state.profile || state.profile.age < 18;
  const ws = state.workouts.filter(w => w.date >= fromK && w.date <= toK);
  let mvpa = 0, vig = 0;
  const vigDays = new Set(), strDays = new Set();
  ws.forEach(w => {
    const ex = exOf(w.exId);
    if (ex.met >= 3) mvpa += w.min;
    if (ex.met >= 6) { vig += w.min; vigDays.add(w.date); }
    if (ex.cat === 'strength') strDays.add(w.date);
  });
  const rows = teen ? [
    { name: 'แอโรบิกปานกลาง–หนัก', val: mvpa, goal: 420, unit: 'นาที' },
    { name: 'วันที่ทำกิจกรรมหนัก', val: vigDays.size, goal: 3, unit: 'วัน' },
    { name: 'วันที่เสริมสร้างกล้ามเนื้อ', val: strDays.size, goal: 3, unit: 'วัน' },
  ] : [
    { name: 'กิจกรรมปานกลาง (หนักนับ 2 เท่า)', val: mvpa + vig, goal: 150, unit: 'นาที' },
    { name: 'วันที่เสริมสร้างกล้ามเนื้อ', val: strDays.size, goal: 2, unit: 'วัน' },
  ];
  return { teen, rows, met: rows.every(r => r.val >= r.goal) };
}

function computeStats() {
  const pts = { STR: 0, AGI: 0, END: 0, VIT: 0 };
  const days = new Set(), weeks = new Set();
  state.workouts.forEach(w => {
    const ex = exOf(w.exId), metMin = ex.met * w.min;
    if (ex.cat === 'aerobic' && ex.met >= 3) pts.END += metMin / 40;
    if (ex.met >= 6) pts.AGI += metMin / 40;
    if (ex.cat === 'strength') pts.STR += (w.reps || 0) / 5 + (w.sec || 0) / 30 + (!w.reps && !w.sec ? w.min / 2 : 0);
    days.add(w.date); weeks.add(weekKey(fromKey(w.date)));
  });
  pts.VIT = days.size * 2;
  weeks.forEach(wk => { if (whoWeek(wk, dayKey(addDays(fromKey(wk), 6))).met) pts.VIT += 10; });
  const out = {};
  STATS.forEach(s => { out[s.id] = { value: STAT_BASE + Math.floor(pts[s.id]), frac: pts[s.id] % 1 }; });
  return out;
}

// ภารกิจ: check(ข้อมูลช่วงเวลา) คืนค่าความคืบหน้าปัจจุบัน
const DAILY_QUESTS = [
  { id: 'd1', name: 'ทำโจทย์ที่สุ่มได้ 1 ข้อ', goal: 1, xp: 20, unit: 'ข้อ', check: p => p.picks, go: 'pick' },
  { id: 'd5', name: 'ทำแผนฝึกวันนี้ให้ครบ', goal: 1, xp: 40, unit: 'วัน', check: p => p.planDays, go: 'plans' },
  { id: 'd2', name: 'ออกกำลังกายรวม 15 นาที', goal: 15, xp: 30, unit: 'นาที', check: p => p.minutes, go: 'plans' },
  { id: 'd3', name: 'ออกกำลังกาย 2 ประเภท', goal: 2, xp: 30, unit: 'ประเภท', check: p => p.types, go: 'plans' },
  { id: 'd4', name: 'ทำท่าผ่านกล้องให้ถึง 20 ครั้ง (ท่าใดก็ได้)', goal: 20, xp: 30, unit: 'ครั้ง', check: p => p.reps, go: 'camera' },
];
const WEEKLY_QUESTS = [
  { id: 'w1', name: 'ออกกำลังกายรวม 90 นาที', goal: 90, xp: 100, unit: 'นาที', check: p => p.minutes, go: 'plans' },
  { id: 'w4', name: 'ทำแผนครบ 3 วัน', goal: 3, xp: 80, unit: 'วัน', check: p => p.planDays, go: 'plans' },
  { id: 'w2', name: 'ทำโจทย์ที่สุ่มได้ 5 ข้อ', goal: 5, xp: 60, unit: 'ข้อ', check: p => p.picks, go: 'pick' },
  { id: 'w3', name: 'ออกกำลังกาย 4 วันในสัปดาห์', goal: 4, xp: 80, unit: 'วัน', check: p => p.days, go: 'plans' },
];

/* ---------- 2) จัดเก็บข้อมูล (Local Storage) ---------- */

const STORAGE_KEY = 'dailypick_v1';

function emptyState() {
  return {
    profile: null,                 // { name, weight, age }
    custom: [],                    // กิจกรรมที่ผู้ใช้เพิ่มเอง { name, cat }
    picks: [],                     // กิจกรรมสุ่มที่ทำแล้ว { date, name, cat }
    workouts: [],                  // { date, exId, min, kcal, reps?, src? }
    foods: [],                     // { date, name, portion, kcal, src: 'ai' | 'manual' }
    timer: null,                   // ตัวจับเวลาที่กำลังเดิน { exId, start, acc, running }
    bodyConsent: false,            // ยินยอมให้เก็บภาพร่างกายในเครื่อง
    xp: 0,                         // XP สะสมทั้งหมด
    hand: [],                      // ท่าที่กดนับเอง { date, exId, reps } เก็บเป็นประวัติ ไม่ได้ XP
    libNames: {},                  // ชื่อท่าจากคลังที่เคยฝึก { รหัสท่า: ชื่อ }
    claimed: {},                   // { 'd:2026-11-02:d1': true, 'w:2026-10-27:w1': true }
    gold: 0,                       // เงินในเกม ได้ครึ่งหนึ่งของ XP
    owned: [],                     // ของตกแต่งที่ซื้อแล้ว (ฉายา ธีม กรอบ)
    title: null, accent: 'blue', frame: null,
    banner: null, effect: null,    // แบนเนอร์และเอฟเฟกต์โปรไฟล์ที่ใช้อยู่
    bio: '', joined: null,         // ข้อความแนะนำตัว วันที่เริ่มใช้
    plan: null, planProgress: {},  // แผนฝึกที่ทำอยู่ และความคืบหน้าทุกแผน { done: [วันที่], run }
    purchases: [],                 // ประวัติการแลก { date, name, price }
    settings: defaultSettings(),
  };
}
function defaultSettings() {
  return { fxOn: true, fxInterval: 30, noMotion: false, camFacing: 'user', skeleton: true, camModel: 'full', skin: 'aurora', sfx: true };
}

// ทำให้ข้อมูลอยู่ในรูปที่โค้ดคาดไว้เสมอ (ใช้ตอนโหลดจากเครื่อง และตอนนำเข้าไฟล์สำรอง)
const isDayKey = x => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x);
const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
const finiteOr = (x, d) => (typeof x === 'number' && isFinite(x) ? x : d);
function normalizeState(raw) {
  const st = Object.assign(emptyState(), isObj(raw) ? raw : {});
  for (const k of ['custom', 'picks', 'workouts', 'foods', 'owned', 'purchases', 'trials', 'hand']) if (!Array.isArray(st[k])) st[k] = [];
  for (const k of ['claimed', 'planProgress', 'libNames']) if (!isObj(st[k])) st[k] = {};
  if (st.achv != null && !isObj(st.achv)) st.achv = {};
  st.settings = Object.assign(defaultSettings(), isObj(st.settings) ? st.settings : {});
  st.workouts = st.workouts.filter(w => isObj(w) && isDayKey(w.date) && typeof w.exId === 'string')
    .map(w => Object.assign(w, { min: finiteOr(w.min, 0), kcal: finiteOr(w.kcal, 0), reps: w.reps == null ? w.reps : finiteOr(w.reps, 0), sec: w.sec == null ? w.sec : finiteOr(w.sec, 0) }));
  st.picks = st.picks.filter(r => isObj(r) && isDayKey(r.date));
  st.purchases = st.purchases.filter(r => isObj(r) && isDayKey(r.date)).map(r => Object.assign(r, { name: String(r.name ?? ''), price: finiteOr(r.price, 0) }));
  st.foods = st.foods.filter(r => isObj(r) && isDayKey(r.date));
  st.owned = st.owned.filter(x => typeof x === 'string');
  st.hand = st.hand.filter(h => isObj(h) && isDayKey(h.date) && typeof h.exId === 'string' && Number.isInteger(h.reps) && h.reps > 0);
  Object.keys(st.libNames).forEach(k => { if (typeof st.libNames[k] !== 'string') delete st.libNames[k]; });
  st.trials = st.trials.filter(t => isObj(t) && typeof t.move === 'string');
  Object.keys(st.planProgress).forEach(id => {
    const pr = st.planProgress[id];
    if (!isObj(pr)) { delete st.planProgress[id]; return; }
    pr.done = Array.isArray(pr.done) ? pr.done.filter(isDayKey) : [];
    if (pr.run && !(isObj(pr.run) && Number.isInteger(pr.run.item) && Number.isInteger(pr.run.set) && Number.isInteger(pr.run.day))) pr.run = null;
  });
  if (st.lastBackup != null && !isDayKey(st.lastBackup)) st.lastBackup = null;
  if (st.joined != null && !isDayKey(st.joined)) st.joined = null;
  if (st.profile != null && !(isObj(st.profile) && typeof st.profile.name === 'string' && st.profile.name.trim())) st.profile = null;
  if (st.profile) { st.profile.weight = finiteOr(Number(st.profile.weight), 55); st.profile.age = finiteOr(Number(st.profile.age), 15); }
  st.xp = Math.max(0, finiteOr(st.xp, 0));
  st.gold = Math.max(0, finiteOr(st.gold, 0));
  if (typeof st.bio !== 'string') st.bio = '';
  if (st.lastCam != null && !(isObj(st.lastCam) && typeof st.lastCam.move === 'string')) st.lastCam = null;
  return st;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyState();
    return normalizeState(JSON.parse(raw));
  } catch (e) {
    return emptyState();   // เปิดในโหมดที่ใช้ Local Storage ไม่ได้ ให้ทำงานต่อแบบไม่บันทึก
  }
}

function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* บันทึกไม่ได้ ข้ามไป */ }
}

let state = loadState();
document.documentElement.dataset.skin = state.settings.skin || 'aurora';   // หน้าตาแอป: aurora (ม่วง-ขาว) | system (หน้าต่างระบบ)

/* ---------- 3) ฟังก์ชันช่วยเรื่องวันที่ ---------- */

// วันที่ตามเวลาเครื่อง รูปแบบ YYYY-MM-DD
function dayKey(d = new Date()) {
  const y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, '0'), dd = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${dd}`;
}
// วันจันทร์ของสัปดาห์นั้น ใช้เป็นรหัสสัปดาห์
function weekKey(d = new Date()) {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const shift = (x.getDay() + 6) % 7;   // จันทร์ = 0
  x.setDate(x.getDate() - shift);
  return dayKey(x);
}
// แปลง YYYY-MM-DD กลับเป็นวันที่ตามเวลาเครื่อง
function fromKey(k) { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); }
function addDays(d, n) { const x = new Date(d); x.setDate(x.getDate() + n); return x; }
const TH_DAYS = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'];
const TH_MONTHS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
function thaiDate(key) {
  const mt = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(key));
  if (!mt) return '';
  const y = Number(mt[1]), m = Number(mt[2]), d = Number(mt[3]);
  return `${d} ${TH_MONTHS[m - 1] || ''} ${y + 543}`;
}

/* ---------- 4) ระบบเลเวลและแรงก์ ---------- */

// XP ที่ต้องใช้เพื่อขึ้นจากเลเวล L ไป L+1 = 100 + (L-1) x 50
function xpNeeded(level) { return 100 + (level - 1) * 50; }

function levelInfo(totalXp) {
  let level = 1, rest = Number.isFinite(totalXp) && totalXp > 0 ? totalXp : 0;
  while (rest >= xpNeeded(level)) { rest -= xpNeeded(level); level++; }
  return { level, current: rest, need: xpNeeded(level) };
}

function rankOf(level) {
  if (level >= 30) return 'S';
  if (level >= 20) return 'A';
  if (level >= 15) return 'B';
  if (level >= 10) return 'C';
  if (level >= 5) return 'D';
  return 'E';
}

function addXp(amount, reason) {
  const before = levelInfo(state.xp).level;
  state.xp += amount;
  const g = Math.ceil(amount / 2);
  state.gold = (state.gold || 0) + g;
  const after = levelInfo(state.xp).level;
  if (after > before) showLevelUp(before, after);
  else toast(`+${amount} XP  +${g} G ${reason}`);
}

// สีของแรงก์แต่ละระดับ
const RANK_COLORS = { E: '#7A8494', D: '#3FB27D', C: '#4CC9FF', B: '#B388FF', A: '#FF8A3D', S: '#FFC83D' };
function paintRank(el, rank) { el.textContent = rank; el.style.background = RANK_COLORS[rank]; el.style.color = rank === 'E' ? '#fff' : '#06101C'; }

// หน้าต่างแจ้งเลเวลอัปเต็มจอ (ช่วงเวลาสำคัญของเกม)
function showLevelUp(from, to) {
  const r0 = rankOf(from), r1 = rankOf(to);
  $('lvup-from').textContent = 'Lv.' + from;
  $('lvup-to').textContent = 'Lv.' + to;
  $('lvup-rank').innerHTML = r1 !== r0 ? `เลื่อนแรงก์ใหม่ <b style="color:${RANK_COLORS[r1]}">${r1}</b>` : `แรงก์ปัจจุบัน ${r1} · อีก ${fmt(levelInfo(state.xp).need - levelInfo(state.xp).current)} XP ถึงเลเวลถัดไป`;
  if ($('lvup').hidden) { $('lvup').hidden = false; modalOpen($('lvup'), $('lvup-ok')); }
  juiceLevelUp();
}
function closeLvup() { if ($('lvup').hidden) return; $('lvup').hidden = true; modalClose($('lvup')); }
document.addEventListener('click', ev => { if (ev.target.id === 'lvup-ok' || ev.target.id === 'lvup') closeLvup(); });
document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && !$('lvup').hidden) closeLvup(); });

/* ---------- 5) สรุปข้อมูลตามช่วงเวลา (ใช้กับภารกิจและสถิติ) ---------- */

function summarize(fromKey, toKey) {
  const inRange = r => r.date >= fromKey && r.date <= toKey;
  const ws = state.workouts.filter(inRange);
  return {
    picks: state.picks.filter(r => inRange(r) && r.challenge).length,   // นับเฉพาะโจทย์ที่ระบบตรวจแล้ว
    planDays: Object.values(state.planProgress || {}).reduce((n, pr) => n + pr.done.filter(d => d >= fromKey && d <= toKey).length, 0),
    minutes: ws.reduce((s, w) => s + w.min, 0),
    kcal: ws.reduce((s, w) => s + w.kcal, 0),
    types: new Set(ws.map(w => w.exId)).size,
    days: new Set(ws.map(w => w.date)).size,
    reps: ws.reduce((s, w) => s + (w.reps || 0), 0),
    meals: state.foods.filter(inRange).length,
    intake: state.foods.filter(inRange).reduce((s, f) => s + f.kcal, 0),
  };
}

// จำนวนวันที่ออกกำลังกายติดต่อกันจนถึงวันนี้ (หรือถึงเมื่อวาน ถ้าวันนี้ยังไม่ได้ทำ)
function streak() {
  const days = new Set(state.workouts.map(w => w.date));
  let d = new Date();
  if (!days.has(dayKey(d))) d = addDays(d, -1);
  let n = 0;
  while (days.has(dayKey(d))) { n++; d = addDays(d, -1); }
  return n;
}

/* ---------- 6) ตัวช่วยหน้าจอ ---------- */

const $ = id => document.getElementById(id);
let toastTimer;
// ป้ายแจ้งเตือนอยู่ในหน้าเสมอ (ซ่อนด้วย data-off) เพื่อให้โปรแกรมอ่านหน้าจออ่านข้อความใหม่ได้ทุกครั้ง
function toast(msg) {
  const t = $('toast');
  clearTimeout(toastTimer);
  t.textContent = '';
  t.removeAttribute('data-off');
  requestAnimationFrame(() => { t.textContent = msg; });
  toastTimer = setTimeout(() => { t.setAttribute('data-off', ''); }, 2600);
}
// หน้าต่างซ้อน: ส่วนอื่นของหน้ากดไม่ได้ระหว่างเปิด โฟกัสอยู่ในหน้าต่าง และคืนโฟกัสเมื่อปิด
var modalStack = [];
function modalOpen(box, focusEl) {
  const off = [];
  for (let el = box; el && el !== document.body; el = el.parentElement)
    [...(el.parentElement ? el.parentElement.children : [])].forEach(sib => { if (sib !== el && !sib.inert && sib.tagName !== 'SCRIPT') { sib.inert = true; off.push(sib); } });
  modalStack.push({ box, off, ret: document.activeElement });
  if (focusEl) setTimeout(() => focusEl.isConnected && focusEl.focus(), 30);
}
function modalClose(box) {
  const i = modalStack.findIndex(m => m.box === box);
  if (i < 0) return;
  const m = modalStack.splice(i, 1)[0];
  m.off.forEach(el => { el.inert = false; });
  if (m.ret && m.ret.isConnected && document.contains(m.ret)) m.ret.focus({ preventScroll: true });
}
function showError(id, msg) { const e = $(id); e.textContent = msg; e.hidden = !msg; }
function escapeHtml(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function catName(id) { return (CATEGORIES.find(c => c.id === id) || {}).name || ''; }
const fmt = n => Math.round(n).toLocaleString('th-TH');

// ตรวจข้อมูลโปรไฟล์ คืนข้อความผิดพลาด หรือ '' ถ้าถูกต้อง
function validateProfile(name, weight, age) {
  if (!name.trim()) return 'กรุณากรอกชื่อเล่น';
  if (!(weight >= 20 && weight <= 200)) return 'น้ำหนักต้องอยู่ระหว่าง 20–200 กิโลกรัม';
  if (!(age >= 10 && age <= 80) || !Number.isInteger(age)) return 'อายุต้องเป็นจำนวนเต็มระหว่าง 10–80 ปี';
  return '';
}

/* ---------- 7) เปลี่ยนหน้า (ใช้ # ใน URL) ---------- */

const VIEWS = ['home', 'pick', 'workout', 'quest', 'stats', 'profile', 'body', 'shop', 'lab', 'nutrition', 'guide', 'settings', 'plans', 'plan', 'plans-run', 'library'];
let routeArg = null;   // ส่วนหลัง / ใน # เช่น #plan/fullbody
const HOOKS = [];                         // ฟังก์ชันวาดหน้าจอจากไฟล์อื่น (timer.js, pose.js, body.js, food.js)
const LEAVE_HOOKS = [];                   // เรียกเมื่อออกจากหน้า เช่น ปิดกล้อง
let currentView = 'home';
function route() {
  const [base, arg] = location.hash.slice(1).split('/');
  const name = VIEWS.includes(base) ? base : 'home';
  routeArg = arg || null;
  if (currentView !== name) LEAVE_HOOKS.forEach(f => f(currentView, name));
  currentView = name;
  VIEWS.forEach(v => { $('view-' + v).hidden = v !== name; });
  // เล่นแอนิเมชันเข้าหน้าใหม่ (ลบคลาสแล้วใส่กลับเพื่อเริ่มใหม่)
  const vw = $('view-' + name);
  const vh = vw.querySelector('h1, h2');
  document.title = (vh ? vh.textContent.trim() + ' · ' : '') + 'Daily Pick';
  vw.classList.remove('enter'); void vw.offsetWidth; vw.classList.add('enter');
  clearTimeout(vw._enterT); vw._enterT = setTimeout(() => vw.classList.remove('enter'), 900);
  document.querySelectorAll('.tabbar a').forEach(a => {
    const on = a.dataset.tab === name || (a.dataset.tab === 'plans' && ['plan', 'plans-run', 'workout', 'library'].includes(name));
    if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  render();
  window.scrollTo(0, 0);
}

/* ---------- 8) วาดหน้าจอทั้งหมดจากข้อมูล ---------- */

function render() {
  const p = state.profile;
  $('onboard').hidden = !!p || currentView === 'guide';   // อ่านคู่มือได้ก่อนตั้งค่าโปรไฟล์
  if (!p) { if (currentView === 'guide') renderGuide(); return; }

  const li = levelInfo(state.xp);
  const rank = rankOf(li.level);
  const pct = Math.round(li.current / li.need * 100) + '%';
  const today = dayKey();
  const sumToday = summarize(today, today);
  const doneDaily = DAILY_QUESTS.filter(q => q.check(sumToday) >= q.goal).length;

  // แถบบน
  document.documentElement.dataset.accent = state.accent || 'blue';
  document.documentElement.dataset.skin = state.settings.skin || 'aurora';
  $('top-gold').textContent = fmt(state.gold || 0);
  paintRank($('top-rank'), rank);
  $('top-level').textContent = 'Lv.' + li.level;

  // หน้าหลัก
  const now = new Date();
  $('home-avatar').textContent = p.name.trim().charAt(0).toUpperCase();
  $('home-avatar').parentElement.classList.toggle('has-deco', !!decoOf(state.frame));
  $('home-deco').innerHTML = decoSvg(state.frame);
  drawReset();
  $('home-name').textContent = p.name;
  $('home-level').textContent = li.level;
  paintRank($('home-rank'), rank);
  $('home-xpfill').style.width = pct;
  $('home-xptext').textContent = `${fmt(li.current)} / ${fmt(li.need)} XP`;
  $('home-streak').textContent = `ต่อเนื่อง ${streak()} วัน`;
  $('home-today').textContent = `วันนี้ ${fmt(sumToday.minutes)} นาที · ${fmt(sumToday.kcal)} กิโลแคลอรี`;
  $('home-qcount').textContent = `${doneDaily}/${DAILY_QUESTS.length}`;
  renderHomeNext(sumToday, today);
  renderHomeWeek();

  renderPick();
  renderQuests();
  renderStats();
  renderProfile(li, rank, pct);
  HOOKS.forEach(f => f());
}

/* ----- Daily Pick ----- */
/* ----- สุ่มโจทย์: มีเฉพาะโจทย์ที่ระบบตรวจได้ (กล้องหรือนับก้าว) ----- */
const CHALLENGES = [
  ['c1', 'strength', 'squat', 'reps', 15], ['c2', 'strength', 'squat', 'reps', 25], ['c3', 'strength', 'pushup', 'reps', 8],
  ['c4', 'strength', 'pushup', 'reps', 12], ['c5', 'strength', 'lunge', 'reps', 10], ['c6', 'strength', 'situp', 'reps', 12],
  ['c7', 'strength', 'situp', 'reps', 20], ['c8', 'strength', 'curl', 'reps', 12], ['c9', 'strength', 'plank', 'sec', 30],
  ['c10', 'strength', 'plank', 'sec', 45], ['c11', 'cardio', 'jack', 'reps', 25], ['c12', 'cardio', 'jack', 'reps', 40],
  ['c13', 'cardio', 'highknee', 'reps', 30], ['c14', 'cardio', 'rope', 'reps', 50], ['c15', 'cardio', 'rope', 'reps', 100],
  ['c16', 'cardio', 'walk', 'steps', 1000], ['c17', 'cardio', 'walk', 'steps', 1500], ['c18', 'cardio', 'jog', 'steps', 800],
].map(([id, cat, move, key, n]) => ({ id, cat, move, [key]: n }));
const PICK_CATS = [{ id: 'all', name: 'ทั้งหมด' }, { id: 'strength', name: 'กล้ามเนื้อ' }, { id: 'cardio', name: 'คาร์ดิโอ' }];
const challengeName = c => `${(EX_INFO[c.move] || {}).th || c.move} ${targetText(c)}`;
let pickCat = 'all';
let currentPick = null;     // โจทย์ที่สุ่มได้ล่าสุด
function rollChallenge(cat, prevId) {
  let pool = CHALLENGES.filter(c => cat === 'all' || c.cat === cat);
  if (pool.length > 1 && prevId) pool = pool.filter(c => c.id !== prevId);
  return pool[Math.floor(Math.random() * pool.length)];
}
function renderPick() {
  $('pick-cats').innerHTML = PICK_CATS.map(c =>
    `<button type="button" class="chip" data-cat="${c.id}" aria-pressed="${c.id === pickCat}">${c.name}</button>`).join('');
  $('pick-go').disabled = !currentPick;
  if (currentPick) {
    $('pick-result').textContent = challengeName(currentPick);
    $('pick-result-cat').textContent = currentPick.cat === 'cardio' ? 'คาร์ดิโอ' : 'กล้ามเนื้อ';
    const k = 'p:' + currentPick.id;
    if ($('pick-prev').dataset.k !== k) { $('pick-prev').dataset.k = k; $('pick-prev').innerHTML = exercisePreviewHtml(currentPick.move, currentPick); }
  }
}
// ขั้นตอนสุ่ม: รับหมวด → คัดกรอง → สุ่ม 1 โจทย์ (ไม่ซ้ำกับครั้งก่อน) → แสดงผลพร้อมตัวอย่างท่า
function rollPick() {
  const chosen = rollChallenge(pickCat, currentPick && currentPick.id);
  const card = $('pick-card');
  const finish = () => { card.classList.remove('rolling'); card.classList.add('has'); currentPick = chosen; renderPick(); juiceReveal(card); };
  if (motionOff()) return finish();
  card.classList.add('rolling'); $('btn-roll').disabled = true;
  let n = 0;
  const timer = setInterval(() => {
    $('pick-result').textContent = challengeName(CHALLENGES[Math.floor(Math.random() * CHALLENGES.length)]);
    sfx('tick', 1 + n * .06);
    if (++n >= 8) { clearInterval(timer); $('btn-roll').disabled = false; finish(); }
  }, 70);
}
function pickGoal(text) { $('wk-goal').hidden = !text; $('wk-goal').innerHTML = text || ''; }
function pickStart() {
  const c = currentPick;
  if (!c) return;
  const done = () => {
    state.picks.push({ date: dayKey(), name: challengeName(c), cat: 'exercise', challenge: c.id });
    const g0 = state.gold || 0;
    addXp(10, 'ทำโจทย์ที่สุ่มได้สำเร็จ');
    saveState(); pickGoal(''); render();
    juiceClaim(null, 10, g0);
    toast(`ทำโจทย์ "${challengeName(c)}" สำเร็จ`);
  };
  const abort = () => pickGoal('');
  pickGoal(`โจทย์: <b>${challengeName(c)}</b> · ทำครบรับ +10 XP`);
  if (c.steps) {
    trainingMode = 'steps'; location.hash = 'workout';
    stepsSetTarget({ steps: c.steps, kind: c.move, onDone: done, onAbort: abort });
  } else {
    trainingMode = 'camera'; location.hash = 'workout';
    setMove(c.move);
    camSetTarget({ reps: c.reps, sec: c.sec, onDone: done, onAbort: abort });
  }
}


// บันทึกการออกกำลังกาย 1 รายการ (ใช้ร่วมกันทั้งกล้องนับท่า และนับก้าว)
// extra = ข้อมูลเพิ่มจากกล้อง { partial, depth, sec }
function addWorkout(exId, min, reps, src, extra) {
  const ex = exOf(exId);
  const kcal = Math.round(ex.met * state.profile.weight * (min / 60) * 10) / 10;
  const rec = Object.assign({ date: dayKey(), exId, min, kcal, src: src || 'manual' }, extra || {});
  if (reps) rec.reps = reps;
  const before = computeStats();
  state.workouts.push(rec);
  // 1 นาที = 1 XP (สูงสุด 60) + 1 XP ทุก 5 ครั้ง + 1 XP ทุก 10 วินาทีที่ค้างท่า
  let xp = Math.min(min, 60) + Math.floor((reps || 0) / 5) + Math.floor((rec.sec || 0) / 10) + Math.floor((rec.steps || 0) / 100);
  addXp(xp, 'จากการออกกำลังกาย');
  const after = computeStats();
  const ups = STATS.filter(s => after[s.id].value > before[s.id].value).map(s => `${s.id} +${after[s.id].value - before[s.id].value}`);
  if (ups.length) setTimeout(() => toast('ค่าสถานะเพิ่ม: ' + ups.join('  ')), 2700);
  saveState(); render();
  return kcal;
}


/* ----- Quest ----- */
function questHtml(q, prog, key) {
  const val = Math.min(q.check(prog), q.goal);
  const done = val >= q.goal, claimed = !!state.claimed[key];
  const goLabel = GO_LABEL[q.go] || 'ไปทำ';
  const btn = claimed ? '<span>รับแล้ว</span>'
    : done ? `<button type="button" class="btn primary" data-claim="${key}" data-xp="${q.xp}">รับ XP</button>`
    : `<button type="button" class="btn" data-go="${q.go}">${goLabel} ›</button>`;
  return `<li class="quest ${done ? 'done' : ''} ${claimed ? 'claimed' : ''}">
    <span class="q-box" aria-hidden="true">${claimed ? '✓' : ''}</span><span class="q-body"><span class="q-name">${q.name}</span><span class="q-tag">+${Math.ceil(q.xp / 2)} G</span></span><span class="q-num"><b>${fmt(q.goal)}</b><span class="q-xp">+${q.xp} XP</span></span>
    <span class="q-bar"><i style="width:${Math.round(val / q.goal * 100)}%"></i></span>
    <span class="q-foot"><span>${fmt(val)} / ${fmt(q.goal)} ${q.unit}</span>${btn}</span></li>`;
}

function renderQuests() {
  const today = dayKey(), wk = weekKey();
  const dayProg = summarize(today, today);
  const weekProg = summarize(wk, dayKey(addDays(fromKey(wk), 6)));
  $('quest-daily').innerHTML = DAILY_QUESTS.map(q => homeQuestRow(q, dayProg, `d:${today}:${q.id}`, true)).join('');
  const cnt = (list, prog, pre) => `${list.filter(q => q.check(prog) >= q.goal).length}/${list.length}`;
  $('quest-dcount').textContent = cnt(DAILY_QUESTS, dayProg);
  $('quest-wcount').textContent = cnt(WEEKLY_QUESTS, weekProg);
  $('home-quests').innerHTML = DAILY_QUESTS.map(q => homeQuestRow(q, dayProg, `d:${today}:${q.id}`)).join('');
  $('quest-weekly').innerHTML = WEEKLY_QUESTS.map(q => homeQuestRow(q, weekProg, `w:${wk}:${q.id}`, true)).join('');
}

/* ----- หน้าหลัก: การ์ด "ทำต่อเลย" ภารกิจแบบย่อ และสัปดาห์นี้ ----- */
const GO_LABEL = { camera: 'เปิดกล้องนับท่า', pick: 'ไปสุ่มโจทย์', plans: 'ไปหน้าแผนฝึก' };

// แถวภารกิจแบบย่อ: แตะทั้งแถวเพื่อไปทำ ทำครบแล้วมีปุ่มรับ XP
function homeQuestRow(q, prog, key, detailed) {
  const val = Math.min(q.check(prog), q.goal), done = val >= q.goal, claimed = !!state.claimed[key];
  const extra = detailed ? `<span class="hq-detail">+${q.xp} XP · +${Math.ceil(q.xp / 2)} G</span><span class="hq-bar"><i style="width:${Math.round(val / q.goal * 100)}%"></i></span>` : '';
  const icon = claimed ? '<span class="hq-ic ok" aria-hidden="true">✓</span>' : `<span class="hq-ic ${done ? 'ready' : ''}" aria-hidden="true"></span>`;
  const right = claimed ? `<span class="hq-meta">+${q.xp}</span>`
    : done ? `<button type="button" class="btn primary hq-claim" data-claim="${key}" data-xp="${q.xp}">รับ ${q.xp} XP</button>`
    : `<span class="hq-meta">${fmt(val)}/${fmt(q.goal)}</span>`;
  const attrs = claimed || done ? '' : ` data-go="${q.go}" role="button" tabindex="0"`;
  return `<li class="hq-row ${claimed ? 'claimed' : ''}"${attrs}>${icon}<span class="hq-text"><span class="hq-name">${q.name}</span>${extra}</span>${right}</li>`;
}

// การ์ดเด่น: บอกว่าควรทำอะไรต่อ
function renderHomeNext(prog, today) {
  const items = DAILY_QUESTS.map(q => {
    const key = `d:${today}:${q.id}`, val = Math.min(q.check(prog), q.goal);
    return { q, key, val, done: val >= q.goal, claimed: !!state.claimed[key] };
  });
  const firstRun = !state.workouts.length && !state.picks.length;
  const ready = items.find(x => x.done && !x.claimed);
  const next = items.find(x => !x.done);
  const head = (label) => `<div class="nx-head"><span class="nx-label">${label}</span><span class="nx-reset">รีเซ็ตใน <b id="home-reset">--:--:--</b></span></div>`;
  let html;
  if (ready) {
    html = head('ภารกิจสำเร็จ') + `<p class="nx-title">${ready.q.name}</p>` +
      `<div class="nx-foot"><span>ได้ +${ready.q.xp} XP และ +${Math.ceil(ready.q.xp / 2)} G</span><button type="button" class="btn primary" data-claim="${ready.key}" data-xp="${ready.q.xp}">รับรางวัล</button></div>`;
  } else if (next) {
    const pct = Math.round(next.val / next.q.goal * 100);
    html = head(firstRun ? 'เริ่มภารกิจแรก' : 'ทำต่อเลย') + `<p class="nx-title">${next.q.name}</p>` +
      `<div class="nx-bar"><i style="width:${pct}%"></i></div>` +
      `<div class="nx-foot"><span>${fmt(next.val)} / ${fmt(next.q.goal)} ${next.q.unit} · +${next.q.xp} XP</span><button type="button" class="btn primary" data-go="${next.q.go}">${GO_LABEL[next.q.go]} ›</button></div>` +
      (firstRun ? '<p class="nx-hint">ใช้ครั้งแรก? <a href="#guide">อ่านคู่มือสั้น ๆ</a> ก่อนก็ได้</p>' : '');
  } else {
    html = head('ครบทุกภารกิจวันนี้แล้ว') + `<p class="nx-title">เก่งมาก พรุ่งนี้มีภารกิจใหม่รออยู่</p>` +
      `<div class="nx-foot"><span>อยากทำต่อ ลองสุ่มโจทย์เพิ่มได้</span><button type="button" class="btn" data-go="pick">สุ่มโจทย์ ›</button></div>`;
  }
  $('home-next').innerHTML = html;
  $('home-next').classList.toggle('all-done', !ready && !next);
  drawReset();
}

// 7 วันล่าสุดเทียบเกณฑ์ WHO (นับย้อนหลัง จึงไม่ว่างเปล่าในวันจันทร์)
function renderHomeWeek() {
  const who = whoWeek(dayKey(addDays(new Date(), -6)), dayKey());
  $('home-wk-state').textContent = who.met ? 'ผ่านแล้ว' : '';
  $('home-who').innerHTML = who.rows.map(r => `<div class="who-row ${r.val >= r.goal ? 'ok' : ''}"><div class="wr-top"><span>${r.name}</span><b>${fmt(r.val)} / ${fmt(r.goal)} ${r.unit}</b></div>` +
    `<div class="wr-bar"><i style="width:${Math.min(100, Math.round(r.val / r.goal * 100))}%"></i></div></div>`).join('');
}
// แถวภารกิจที่แตะได้ รองรับคีย์บอร์ดด้วย
document.addEventListener('keydown', ev => {
  const row = ev.target.closest && ev.target.closest('.hq-row[data-go]');
  if (row && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); goTo(row.dataset.go); }
});
document.addEventListener('click', ev => {
  const row = ev.target.closest('.hq-row[data-go]');
  if (row && !ev.target.closest('button')) goTo(row.dataset.go);
});

/* ----- Statistics ----- */
function renderStats() {
  const days = [];
  for (let i = 6; i >= 0; i--) days.push(dayKey(addDays(new Date(), -i)));
  const sum7 = summarize(days[0], days[6]);
  $('st-kcal').textContent = fmt(sum7.kcal);
  $('st-min').textContent = fmt(sum7.minutes);
  $('st-picks').textContent = fmt(sum7.picks);

  // กราฟแท่ง SVG: แกน Y ใช้สเกลเดียวกับความสูงแท่ง
  const vals = days.map(d => summarize(d, d).kcal);
  const max = Math.max(100, ...vals);
  const step = max <= 300 ? 100 : max <= 1000 ? 250 : 500;
  const top = Math.ceil(max / step) * step;
  const W = 340, H = 190, L = 40, B = 26, T = 12, plotH = H - B - T, bw = (W - L - 8) / 7;
  let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="พลังงานที่ใช้ 7 วันล่าสุด">`;
  for (let v = 0; v <= top; v += step) {
    const y = T + plotH - v / top * plotH;
    svg += `<line x1="${L}" x2="${W - 4}" y1="${y}" y2="${y}" stroke="var(--line)" stroke-width="1"/>` +
      `<text x="${L - 6}" y="${y + 4}" text-anchor="end" font-size="10" fill="var(--muted)" font-family="IBM Plex Mono, monospace">${v}</text>`;
  }
  vals.forEach((v, i) => {
    const h = v / top * plotH, x = L + 4 + i * bw, y = T + plotH - h;
    const d = fromKey(days[i]);
    const isToday = i === 6;
    svg += `<rect x="${x + 4}" y="${y}" width="${bw - 8}" height="${Math.max(h, 0)}" rx="4" fill="${isToday ? 'var(--gold)' : 'var(--field)'}"/>`;
    if (v > 0) svg += `<text x="${x + bw / 2}" y="${y - 4}" text-anchor="middle" font-size="10" fill="var(--ink)" font-family="IBM Plex Mono, monospace">${Math.round(v)}</text>`;
    svg += `<text x="${x + bw / 2}" y="${H - 8}" text-anchor="middle" font-size="11" fill="var(--muted)">${isToday ? 'วันนี้' : TH_DAYS[d.getDay()]}</text>`;
  });
  $('st-chart').innerHTML = svg + '</svg>';

  // ประวัติล่าสุด 10 รายการ
  const items = state.workouts.map(w => {
    const ex = exOf(w.exId);
    return { kind: 'ex', date: w.date, text: `${ex.name} ${w.reps ? w.reps + ' ครั้ง ' : ''}${w.depth ? '(ลึกเฉลี่ย ' + w.depth + '%) ' : ''}${w.sec ? w.sec + ' วินาที' : w.min + ' นาที'}`, meta: `−${fmt(w.kcal)} kcal` };
  }).concat(state.hand.map(h => ({ kind: 'ex', date: h.date, text: `${exOf(h.exId).name} ${h.reps} ครั้ง`, meta: 'นับเอง' })))
    .concat(state.picks.map(p => ({ kind: 'pick', date: p.date, text: p.name, meta: catName(p.cat) })))
    .sort((a, b) => b.date.localeCompare(a.date)).slice(0, 10);
  $('st-history').innerHTML = items.length
    ? items.map(it => `<li><span><span class="hk hk-${it.kind}">${it.kind === 'ex' ? 'ฝึก' : 'สุ่ม'}</span>${escapeHtml(it.text)}</span><span class="meta">${thaiDate(it.date)} · ${escapeHtml(it.meta)}</span></li>`).join('')
    : '<li class="empty">ยังไม่มีประวัติ</li>';
}

/* ----- Profile ----- */
function renderProfile(li, rank, pct) {
  const p = state.profile;
  $('pf-name').textContent = p.name;
  $('pf-level').textContent = li.level;
  $('pf-rank').textContent = rank;
  if (rank !== 'E') { $('pf-rank').style.color = RANK_COLORS[rank]; $('pf-rank').style.borderColor = RANK_COLORS[rank]; } else { $('pf-rank').style.color = ''; $('pf-rank').style.borderColor = ''; }
  $('pf-xpfill').style.width = pct;
  $('pf-xptext').textContent = `${fmt(li.current)} / ${fmt(li.need)} XP`;
  $('pf-total').textContent = `รวม ${fmt(state.xp)} XP`;
  const st = computeStats();
  $('pf-status').innerHTML = STATS.map(s =>
    `<button type="button" class="stat-cell" aria-expanded="false" data-stat="${s.id}"><div class="sc-top"><b>${s.id}</b><strong>${st[s.id].value}</strong></div><span>${s.name}</span>` +
    `<div class="sc-bar"><i style="width:${Math.round(st[s.id].frac * 100)}%"></i></div><small>${s.rule}</small></button>`).join('');
  const t = SHOP_TITLES.find(x => x.id === state.title);
  $('pf-title').textContent = t ? `ฉายา: 「${t.name}」` : '';
  const wk = weekKey(), who = whoWeek(wk, dayKey(addDays(fromKey(wk), 6)));
  $('pf-who').innerHTML = `<div class="note">${who.teen ? 'เกณฑ์สำหรับอายุ 5–17 ปี' : 'เกณฑ์สำหรับอายุ 18 ปีขึ้นไป'} · ${who.met ? 'ผ่านเกณฑ์แล้ว (VIT +10)' : 'ยังไม่ผ่านเกณฑ์'}</div>` +
    who.rows.map(r => `<div class="who-row ${r.val >= r.goal ? 'ok' : ''}"><div class="wr-top"><span>${r.name}</span><b>${fmt(r.val)} / ${fmt(r.goal)} ${r.unit}</b></div>` +
      `<div class="wr-bar"><i style="width:${Math.min(100, Math.round(r.val / r.goal * 100))}%"></i></div></div>`).join('');
  // เติมค่าในฟอร์มเฉพาะตอนที่ผู้ใช้ไม่ได้กำลังพิมพ์อยู่
  if (!$('form-edit').contains(document.activeElement)) {
    $('ed-name').value = p.name; $('ed-weight').value = p.weight; $('ed-age').value = p.age;
  }
}

// ไปยังหน้าที่ภารกิจต้องใช้ (timer / camera ใช้หน้า Training)
function goTo(where) {
  if (where === 'timer' || where === 'camera' || where === 'steps') { trainingMode = where === 'steps' ? 'steps' : 'camera'; location.hash = 'workout'; }
  else location.hash = where;
}
let trainingMode = 'camera';   // โหมดหน้า Training: camera | steps

/* ---------- 9) ข้อมูลตัวอย่าง (ปุ่ม "ลองด้วยข้อมูลตัวอย่าง") ---------- */

function loadDemo() {
  const keep = state.settings;
  state = emptyState();
  if (keep) state.settings = keep;
  state.profile = { name: 'ตัวอย่าง', weight: 55, age: 17 };
  const plan = [['walk', 30], ['pushup', 15], ['jog', 20], ['badminton', 40], ['yoga', 20], ['rope', 10], ['bike', 25]];
  plan.forEach(([exId, min], i) => {
    const ex = EXERCISES.find(e => e.id === exId);
    const date = dayKey(addDays(new Date(), -(6 - i)));
    if (i === 6) return;   // วันนี้ยังว่าง ให้ลองฝึกเอง
    state.workouts.push({ date, exId, min, kcal: Math.round(ex.met * 55 * min / 60 * 10) / 10 });
  });
  const d2 = dayKey(addDays(new Date(), -2)), d1 = dayKey(addDays(new Date(), -1));
  state.workouts.push({ date: d2, exId: 'squat', min: 3, kcal: 10.5, reps: 25, partial: 3, depth: 104, src: 'camera' });
  state.workouts.push({ date: d1, exId: 'situp', min: 2, kcal: 14.7, reps: 18, partial: 2, depth: 98, src: 'camera' });
  state.workouts.push({ date: d1, exId: 'plank', min: 1, kcal: 3.5, sec: 60, src: 'camera' });
  state.gold = 5000;   // ให้ทดลองซื้อของในร้านได้หลายชิ้น
  state.plan = 'fullbody';
  state.planProgress = { fullbody: { done: [dayKey(addDays(new Date(), -3)), dayKey(addDays(new Date(), -1))], run: null } };
  [['c1', -3], ['c11', -2], ['c9', -1]]
    .forEach(([id, d]) => { const c = CHALLENGES.find(x => x.id === id); state.picks.push({ name: challengeName(c), cat: 'exercise', challenge: id, date: dayKey(addDays(new Date(), d)) }); });
  state.xp = 430;
  saveState();
  toast('โหลดข้อมูลตัวอย่างแล้ว');
}

/* ---------- 10) ผูกเหตุการณ์ปุ่มและฟอร์ม ---------- */

document.addEventListener('click', ev => {
  const t = ev.target.closest('button');
  if (!t) return;
  if (t.dataset.cat) { pickCat = t.dataset.cat; renderPick(); return; }
  if (t.dataset.go) { goTo(t.dataset.go); return; }
  if (t.dataset.claim) {
    if (state.claimed[t.dataset.claim]) return;
    state.claimed[t.dataset.claim] = true;
    const from = t.getBoundingClientRect(), g0 = state.gold || 0;
    addXp(Number(t.dataset.xp), 'จากภารกิจ');
    saveState(); render();
    juiceClaim(from, Number(t.dataset.xp), g0);
    if ($('lvup').hidden) {
      toast(`ได้รับ +${t.dataset.xp} XP · +${Math.ceil(Number(t.dataset.xp) / 2)} G`);
      const next = document.querySelector(`#view-${currentView} [data-claim]`) || document.querySelector(`#view-${currentView} h1`);
      if (next) { if (!next.matches('button')) next.tabIndex = -1; next.focus({ preventScroll: true }); }
    }
    return;
  }
});

$('btn-roll').addEventListener('click', rollPick);
$('pick-go').addEventListener('click', pickStart);


$('form-onboard').addEventListener('submit', ev => {
  ev.preventDefault();
  const name = $('ob-name').value, weight = Number($('ob-weight').value), age = Number($('ob-age').value);
  const msg = validateProfile(name, weight, age);
  showError('ob-err', msg);
  if (msg) return;
  state.profile = { name: name.trim(), weight, age };
  state.joined = dayKey();
  saveState(); route();
});
$('btn-demo').addEventListener('click', () => { loadDemo(); route(); });
$('btn-demo2').addEventListener('click', () => { loadDemo(); location.hash = 'home'; route(); });

$('form-edit').addEventListener('submit', ev => {
  ev.preventDefault();
  const name = $('ed-name').value, weight = Number($('ed-weight').value), age = Number($('ed-age').value);
  const msg = validateProfile(name, weight, age);
  showError('ed-err', msg);
  if (msg) return;
  state.profile = { name: name.trim(), weight, age };
  state.bio = $('ed-bio').value.trim().slice(0, 160);
  document.activeElement.blur();
  saveState(); render(); toast('บันทึกข้อมูลแล้ว');
});

$('btn-profile').addEventListener('click', () => { location.hash = 'profile'; });
$('btn-reset').addEventListener('click', () => { $('reset-confirm').hidden = false; });
$('btn-reset-no').addEventListener('click', () => { $('reset-confirm').hidden = true; });
$('btn-reset-yes').addEventListener('click', () => {
  state = emptyState(); saveState();
  try { indexedDB.deleteDatabase('dailypick'); } catch (e) { /* ไม่มีฐานข้อมูลภาพ */ }
  $('reset-confirm').hidden = true; currentPick = null;
  location.hash = 'home'; route();
});

window.addEventListener('hashchange', route);
// เรียกหลังโหลดทุกไฟล์ (ดู index.html)
function startApp() { route(); }

/* ============================================================
   สลับโหมดหน้า Training (กล้องนับท่า / นับก้าว)
   ไม่มีตัวจับเวลาหรือบันทึกเอง: XP มาจากสิ่งที่ระบบตรวจได้เท่านั้น
   ============================================================ */

let wakeLock = null;

function mmss(ms) {
  const sec = Math.floor(ms / 1000);
  const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), s = sec % 60;
  const pad = n => String(n).padStart(2, '0');
  return h ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

// ขอให้หน้าจอไม่ดับระหว่างฝึก (ถ้าเครื่องรองรับ)
async function keepAwake(on) {
  try {
    if (on && 'wakeLock' in navigator && !wakeLock) wakeLock = await navigator.wakeLock.request('screen');
    if (!on && wakeLock) { await wakeLock.release(); wakeLock = null; }
  } catch (e) { wakeLock = null; }
}


/* ---------- สลับโหมดหน้า Training ---------- */
function renderTrainingMode() {
  document.querySelectorAll('.seg-btn[data-mode]').forEach(b => b.setAttribute('aria-selected', b.dataset.mode === trainingMode));
  ['camera', 'steps'].forEach(m => { $('mode-' + m).hidden = m !== trainingMode; });
  if (trainingMode === 'steps' && !hasMotion()) spMsg('ใช้ได้บนมือถือที่มีเซนเซอร์เท่านั้น');
}
document.querySelectorAll('.seg-btn[data-mode]').forEach(b => b.addEventListener('click', () => {
  if (trainingMode === 'camera' && b.dataset.mode !== 'camera') stopPose();
  if (trainingMode === 'steps' && b.dataset.mode !== 'steps' && typeof stopSteps === 'function') stopSteps(false);
  trainingMode = b.dataset.mode; renderTrainingMode();
}));

HOOKS.push(renderTrainingMode);

/* ============================================================
   Training ผ่านกล้อง: ตรวจจับท่าทางด้วย MediaPipe Pose Landmarker
   แล้ววัดมุมข้อต่อเพื่อนับจำนวนครั้งและความลึกของแต่ละครั้ง รองรับ 8 ท่า
   ============================================================ */

// หมายเลขจุดสำคัญของร่างกายใน MediaPipe (ซ้าย/ขวา)
const LM = {
  shoulder: [11, 12], elbow: [13, 14], wrist: [15, 16],
  hip: [23, 24], knee: [25, 26], ankle: [27, 28],
};

/* ---------- ฟังก์ชันคำนวณ (ทดสอบแยกได้) ---------- */

// มุมที่จุด b ระหว่างเส้น b→a และ b→c (องศา 0–180)
function angleDeg(a, b, c) {
  const v1x = a.x - b.x, v1y = a.y - b.y, v2x = c.x - b.x, v2y = c.y - b.y;
  const dot = v1x * v2x + v1y * v2y;
  const len = Math.hypot(v1x, v1y) * Math.hypot(v2x, v2y);
  if (!len) return 180;
  return Math.acos(Math.max(-1, Math.min(1, dot / len))) * 180 / Math.PI;
}
const visOf = p => (p && p.visibility != null ? p.visibility : 1);
// ความชัดเฉลี่ยของจุดชุดหนึ่งในข้างที่กำหนด (0 = ซ้าย, 1 = ขวา)
function sideVis(lms, names, side) { return names.reduce((s, n) => s + visOf(lms[LM[n][side]]), 0) / names.length; }
function bestSide(lms, names) { return sideVis(lms, names, 0) >= sideVis(lms, names, 1) ? 0 : 1; }
function jointAngle(lms, names, side) { const [a, b, c] = names.map(n => lms[LM[n][side]]); return angleDeg(a, b, c); }

// เกณฑ์ของแต่ละท่า: rest = มุมตอนพัก, target = มุมที่ต้องทำให้ถึง (นับเป็นความลึก 100%)
// pts = ข้อต่อที่ใช้ (เลือกข้างที่กล้องเห็นชัด), both = วัดทั้งสองข้างแล้วใช้ข้างที่ทำมากกว่า
const MOVES = {
  pushup: { name: 'วิดพื้น', exId: 'pushup', rest: 155, target: 90, pts: ['shoulder', 'elbow', 'wrist'], more: 'ลงอีกนิด',
    howto: 'วางมือถือด้านข้าง ห่าง 2–3 เมตร ให้เห็นตั้งแต่ศีรษะถึงเท้า วัดจากมุมข้อศอก',
    check(lms, side) { return angleDeg(lms[LM.shoulder[side]], lms[LM.hip[side]], lms[LM.ankle[side]]) < 150 ? 'ลำตัวยังไม่ตรง ระวังสะโพกยกหรือตก' : ''; } },
  squat: { name: 'Squat', exId: 'squat', rest: 160, target: 100, pts: ['hip', 'knee', 'ankle'], more: 'ย่อลงอีกนิด',
    howto: 'ยืนด้านข้างกล้อง ให้เห็นสะโพก เข่า และข้อเท้า วัดจากมุมเข่า' },
  lunge: { name: 'Lunge', exId: 'lunge', rest: 160, target: 100, both: ['hip', 'knee', 'ankle'], more: 'ย่อเข่าลงอีกนิด',
    howto: 'ยืนด้านข้างกล้อง ก้าวขาไปข้างหน้าแล้วย่อลง สลับขาได้ วัดจากมุมเข่าข้างที่งอมากกว่า' },
  situp: { name: 'ซิทอัพ', exId: 'situp', rest: 115, target: 70, pts: ['shoulder', 'hip', 'knee'], more: 'ยกตัวขึ้นอีกนิด',
    howto: 'นอนด้านข้างกล้อง ชันเข่า แล้วยกตัวขึ้น วัดจากมุมสะโพก' },
  curl: { name: 'ยกดัมเบล', exId: 'curl', rest: 150, target: 55, pts: ['shoulder', 'elbow', 'wrist'], more: 'ยกขึ้นให้สุด',
    howto: 'ยืนด้านข้างกล้อง ใช้ดัมเบลหรือขวดน้ำ วัดจากมุมข้อศอก' },
  jack: { name: 'Jumping Jack', exId: 'jack', rest: 40, target: 140, arms: true, more: 'ยกแขนให้สูงกว่านี้',
    howto: 'หันหน้าเข้ากล้อง ให้เห็นทั้งตัว ยกแขนขึ้นเหนือศีรษะทุกครั้ง วัดจากมุมแขนกับลำตัว' },
  rope: { name: 'กระโดดเชือก', exId: 'rope', jump: true,
    howto: 'ตั้งมือถือไว้กับพื้นหรือโต๊ะ หันหน้าเข้ากล้อง ห่าง 2–3 เมตร ให้เห็นตั้งแต่ศีรษะถึงเท้า มีเชือกจริงหรือแกว่งข้อมือเปล่า ๆ ก็ได้ ระบบนับทุกครั้งที่เท้าลอยพ้นพื้นแล้วลงมา และวาดเชือกจำลองสีเขียวตามจังหวะ' },
  highknee: { name: 'ยกเข่าสูง', exId: 'highknee', rest: 160, target: 100, both: ['shoulder', 'hip', 'knee'], more: 'ยกเข่าให้สูงขึ้น',
    howto: 'หันข้างหรือหันหน้าเข้ากล้อง ยกเข่าสลับขา นับทุกครั้งที่ยกเข่า วัดจากมุมสะโพก' },
  plank: { name: 'Plank', exId: 'plank', hold: true, rest: 100, target: 160,
    howto: 'วางมือถือด้านข้าง ให้เห็นไหล่ สะโพก และข้อเท้า นับเฉพาะวินาทีที่ลำตัวตรง' },
};

/* ============================================================
   ข้อมูลท่า: วิธีทำ ข้อผิดพลาด รูปตัวอย่าง (free-exercise-db, Public Domain)
   ถ้ารูปโหลดไม่ได้ ใช้รูปเงาที่วาดเอง (moveSilhouette) แทน
   ============================================================ */
// รูปอยู่หลายที่ ถ้าที่แรกโหลดไม่ได้ (บางเครือข่ายบล็อก raw.githubusercontent.com) ลองที่ถัดไป
const IMG_HOSTS = [
  'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/',
  'https://cdn.jsdelivr.net/gh/yuhonas/free-exercise-db@main/exercises/',
  'https://yuhonas.github.io/free-exercise-db/exercises/',
];
let imgHost = 0;
try { imgHost = Math.min(IMG_HOSTS.length - 1, Number(localStorage.getItem('dailypick_imghost')) || 0); } catch (e) { /* ใช้ที่แรก */ }
// <img> ที่ลองหลายที่อัตโนมัติ: fail = ฟังก์ชันที่เรียกเมื่อลองครบทุกที่แล้ว
function fedbImg(rel, alt, cls, fail) {
  return `<img${cls ? ` class="${cls}"` : ''} src="${escapeHtml(IMG_HOSTS[imgHost] + rel)}" data-rel="${escapeHtml(rel)}" data-h="${imgHost}" data-tries="0" data-fail="${fail || ''}" alt="${alt || ''}" loading="lazy" onload="fedbOk(this)" onerror="fedbNext(this)">`;
}
function fedbOk(img) {
  const h = Number(img.dataset.h);
  if (h !== imgHost) { imgHost = h; try { localStorage.setItem('dailypick_imghost', h); } catch (e) { /* ไม่เป็นไร */ } }
}
function fedbNext(img) {
  const tries = Number(img.dataset.tries) + 1;
  if (tries < IMG_HOSTS.length) {
    const h = (Number(img.dataset.h) + 1) % IMG_HOSTS.length;
    img.dataset.tries = tries; img.dataset.h = h; img.src = IMG_HOSTS[h] + img.dataset.rel;
    return;
  }
  img.onerror = null;
  if (img.dataset.fail === 'sil') exImgFail(img); else img.remove();
}
const FEDB = IMG_HOSTS[0];
const FEDB_CREDIT = 'ภาพ: free-exercise-db (Public Domain / Unlicense)';
const exImgs = id => id ? [id + '/0.jpg', id + '/1.jpg'] : [];
const EX_INFO = {
  pushup: { th: 'วิดพื้น', src: 'Pushups',
    steps: ['วางมือกว้างกว่าไหล่เล็กน้อย เหยียดขาตรง ลำตัวเป็นเส้นตรงจากศีรษะถึงส้นเท้า', 'งอข้อศอกลดตัวลงจนข้อศอกงอประมาณ 90 องศา', 'ดันตัวขึ้นจนแขนเหยียดตรง', 'หายใจเข้าตอนลง หายใจออกตอนดันขึ้น'],
    mistakes: ['สะโพกตกหรือยกก้นสูง ทำให้ปวดหลัง', 'ลงไม่ถึง ข้อศอกงอแค่นิดเดียว'] },
  squat: { th: 'สควอท', src: 'Bodyweight_Squat',
    steps: ['ยืนเท้ากว้างเท่าไหล่ ปลายเท้าชี้ออกเล็กน้อย', 'ดันสะโพกไปด้านหลังแล้วย่อลงเหมือนนั่งเก้าอี้', 'ย่อจนเข่างอประมาณ 90–100 องศา หลังตรง', 'ดันส้นเท้ายืนขึ้นกลับท่าเริ่ม'],
    mistakes: ['เข่าบิดเข้าด้านใน', 'ยกส้นเท้าหรือก้มหลังมากเกินไป'] },
  lunge: { th: 'ลันจ์', src: 'Bodyweight_Walking_Lunge',
    steps: ['ยืนตรง มือเท้าเอว', 'ก้าวขาไปข้างหน้า 1 ก้าวยาว', 'ย่อตัวลงจนเข่าทั้งสองงอประมาณ 90 องศา', 'ดันเท้าหน้ากลับท่ายืน แล้วสลับขา'],
    mistakes: ['เข่าหน้าเลยปลายเท้ามากเกินไป', 'ลำตัวเอนไปข้างหน้า'] },
  situp: { th: 'ซิทอัพ', src: 'Sit-Up',
    steps: ['นอนหงาย ชันเข่า เท้าวางราบกับพื้น', 'วางมือแตะข้างศีรษะหรือไขว้ที่อก', 'ใช้หน้าท้องยกลำตัวขึ้นจนหลังพ้นพื้น', 'ค่อย ๆ ลดตัวลงกลับท่าเริ่ม'],
    mistakes: ['ใช้มือดึงคอขึ้น', 'เหวี่ยงตัวเร็ว ไม่ได้ใช้หน้าท้อง'] },
  curl: { th: 'ยกดัมเบล', src: 'Dumbbell_Bicep_Curl',
    steps: ['ยืนตรง ถือดัมเบลหรือขวดน้ำ แขนเหยียดข้างลำตัว', 'ล็อกข้อศอกไว้ข้างตัว งอแขนยกน้ำหนักขึ้นจนสุด', 'เกร็งค้างครู่หนึ่ง', 'ค่อย ๆ ลดลงจนแขนเหยียดตรง'],
    mistakes: ['เหวี่ยงตัวช่วยยก', 'ข้อศอกเลื่อนไปด้านหน้า'] },
  jack: { th: 'Jumping Jack', src: 'Star_Jump',
    steps: ['ยืนตรง เท้าชิด แขนแนบลำตัว', 'กระโดดกางขาออก พร้อมยกแขนขึ้นเหนือศีรษะ', 'กระโดดกลับท่าเดิม', 'ทำต่อเนื่องเป็นจังหวะ'],
    mistakes: ['ยกแขนไม่ถึงเหนือศีรษะ (ระบบจะไม่นับ)', 'ลงน้ำหนักที่ส้นเท้าแรง ๆ'] },
  rope: { th: 'กระโดดเชือก', src: 'Rope_Jumping',
    steps: ['ยืนตรง ข้อศอกแนบลำตัว จับปลายเชือกหรือทำท่าจับ', 'หมุนข้อมือเหวี่ยงเชือก', 'กระโดดให้เท้าพ้นพื้นเล็กน้อยด้วยปลายเท้า', 'ลงเบา ๆ ด้วยปลายเท้า หัวเข่างอเล็กน้อย'],
    mistakes: ['กระโดดสูงเกินไป เหนื่อยเร็ว', 'เหวี่ยงทั้งแขนแทนการหมุนข้อมือ'] },
  highknee: { th: 'ยกเข่าสูง', src: null,
    steps: ['ยืนตรง เท้ากว้างเท่าสะโพก', 'ยกเข่าขวาขึ้นให้สูงถึงระดับสะโพก', 'วางลงแล้วยกเข่าซ้ายสลับทันที', 'แกว่งแขนตามจังหวะเหมือนวิ่งอยู่กับที่'],
    mistakes: ['ยกเข่าต่ำกว่าสะโพก', 'เอนตัวไปด้านหลัง'] },
  plank: { th: 'Plank', src: 'Plank',
    steps: ['วางศอกใต้ไหล่ แขนท่อนล่างราบกับพื้น', 'เหยียดขาตรง ยันด้วยปลายเท้า', 'เกร็งหน้าท้อง ให้ลำตัวตรงตั้งแต่ศีรษะถึงส้นเท้า', 'ค้างไว้ หายใจตามปกติ'],
    mistakes: ['สะโพกตก', 'ยกก้นสูงเป็นภูเขา'] },
  walk: { th: 'เดินเร็ว', src: 'Walking_Treadmill',
    steps: ['เปิดหน้านับก้าว ถือมือถือหรือใส่กระเป๋ากางเกง', 'เดินด้วยจังหวะสม่ำเสมอ แกว่งแขนตามธรรมชาติ', 'ลำตัวตรง มองไปข้างหน้า', 'อย่าปิดหน้าจอ ระบบจะหยุดนับ'],
    mistakes: ['ถือมือถือนิ่ง ๆ แล้วเดินช้ามาก จนนับไม่ได้', 'ล็อกหน้าจอระหว่างเดิน'] },
  jog: { th: 'วิ่งเหยาะ', src: 'Jogging_Treadmill',
    steps: ['วอร์มอัพด้วยการเดินเร็ว 2–3 นาที', 'วิ่งเบา ๆ ลงเท้าด้วยกลางเท้า', 'งอแขนประมาณ 90 องศา แกว่งข้างลำตัว', 'หายใจเป็นจังหวะ คุยได้แต่ร้องเพลงไม่ได้'],
    mistakes: ['ก้าวยาวเกินไปจนลงส้นเท้าแรง', 'เกร็งไหล่และกำมือแน่น'] },
};
Object.values(EX_INFO).forEach(e => { e.img = exImgs(e.src); e.credit = e.src ? FEDB_CREDIT : 'ภาพวาดประกอบโดย Daily Pick'; });

/* ---------- รูปเงาท่าออกกำลังกาย (2 จังหวะ สลับไปมา) ---------- */
// ข้อต่อ: h ศีรษะ, n คอ, p สะโพก, k1/f1 เข่า/เท้า, k2/f2, e1/w1 ศอก/มือ, e2/w2
const ST = { h: [58, 20], n: [58, 32], p: [58, 62], k1: [61, 81], f1: [63, 100], k2: [55, 81], f2: [53, 100], e1: [62, 47], w1: [65, 61], e2: [55, 47], w2: [53, 61] };
const FR = { h: [60, 20], n: [60, 32], p: [60, 62], k1: [55, 81], f1: [53, 100], k2: [65, 81], f2: [67, 100], e1: [51, 46], w1: [49, 61], e2: [69, 46], w2: [71, 61] };
const pz = (base, o) => Object.assign({}, base, o);
const POSES = {
  squat: [ST, pz(ST, { h: [50, 42], n: [53, 53], p: [72, 74], k1: [52, 76], k2: [52, 76], f1: [60, 100], f2: [60, 100], e1: [41, 56], w1: [28, 56], e2: [41, 56], w2: [28, 56] })],
  pushup: [{ h: [22, 56], n: [30, 61], p: [66, 70], k1: [86, 77], k2: [86, 77], f1: [104, 84], f2: [104, 84], e1: [30, 73], w1: [30, 85], e2: [30, 73], w2: [30, 85] },
    { h: [22, 71], n: [30, 75], p: [66, 79], k1: [86, 82], k2: [86, 82], f1: [104, 85], f2: [104, 85], e1: [42, 73], w1: [30, 85], e2: [42, 73], w2: [30, 85] }],
  lunge: [ST, pz(ST, { h: [58, 38], n: [58, 50], p: [58, 77], k1: [77, 78], f1: [79, 100], k2: [47, 96], f2: [34, 100], e1: [58, 63], w1: [62, 76], e2: [58, 63], w2: [62, 76] })],
  situp: [{ h: [16, 85], n: [27, 85], p: [60, 85], k1: [76, 66], k2: [76, 66], f1: [92, 86], f2: [92, 86], e1: [24, 76], w1: [16, 78], e2: [24, 76], w2: [16, 78] },
    { h: [49, 50], n: [52, 61], p: [60, 85], k1: [76, 66], k2: [76, 66], f1: [92, 86], f2: [92, 86], e1: [44, 58], w1: [44, 50], e2: [44, 58], w2: [44, 50] }],
  curl: [ST, pz(ST, { w1: [72, 38], w2: [72, 38] })],
  jack: [pz(FR, { k1: [57, 81], f1: [56, 100], k2: [63, 81], f2: [64, 100], e1: [54, 47], w1: [53, 62], e2: [66, 47], w2: [67, 62] }),
    pz(FR, { k1: [49, 81], f1: [40, 100], k2: [71, 81], f2: [80, 100], e1: [46, 22], w1: [40, 8], e2: [74, 22], w2: [80, 8] })],
  rope: [pz(FR, { k1: [57, 81], f1: [56, 100], k2: [63, 81], f2: [64, 100], e1: [50, 46], w1: [44, 58], e2: [70, 46], w2: [76, 58] }),
    pz(FR, { h: [60, 12], n: [60, 24], p: [60, 54], k1: [57, 73], f1: [56, 90], k2: [63, 73], f2: [64, 90], e1: [50, 38], w1: [44, 50], e2: [70, 38], w2: [76, 50] })],
  highknee: [pz(FR, { k1: [50, 64], f1: [54, 82], e1: [50, 44], w1: [58, 36], e2: [70, 48], w2: [74, 62] }),
    pz(FR, { k2: [70, 64], f2: [66, 82], e2: [70, 44], w2: [62, 36], e1: [50, 48], w1: [46, 62] })],
  plank: [{ h: [22, 63], n: [30, 68], p: [66, 73], k1: [86, 78], k2: [86, 78], f1: [104, 84], f2: [104, 84], e1: [30, 84], w1: [44, 84], e2: [30, 84], w2: [44, 84] },
    { h: [22, 62], n: [30, 67], p: [66, 72], k1: [86, 78], k2: [86, 78], f1: [104, 84], f2: [104, 84], e1: [30, 84], w1: [44, 84], e2: [30, 84], w2: [44, 84] }],
  walk: [pz(ST, { k1: [64, 81], f1: [70, 100], k2: [54, 82], f2: [46, 100], e1: [53, 46], w1: [50, 59], e2: [63, 46], w2: [67, 58] }),
    pz(ST, { k2: [64, 81], f2: [70, 100], k1: [54, 82], f1: [46, 100], e2: [53, 46], w2: [50, 59], e1: [63, 46], w1: [67, 58] })],
  jog: [pz(ST, { h: [62, 22], n: [61, 33], k1: [72, 74], f1: [70, 92], k2: [52, 82], f2: [40, 96], e1: [50, 44], w1: [54, 34], e2: [68, 46], w2: [76, 40] }),
    pz(ST, { h: [62, 22], n: [61, 33], k2: [72, 74], f2: [70, 92], k1: [52, 82], f1: [40, 96], e2: [50, 44], w2: [54, 34], e1: [68, 46], w1: [76, 40] })],
};
function figureSvg(P, extra) {
  const L = (...pts) => 'M' + pts.map(k => P[k].join(' ')).join(' L');
  return `<path d="${L('n', 'p')} ${L('p', 'k1', 'f1')} ${L('p', 'k2', 'f2')} ${L('n', 'e1', 'w1')} ${L('n', 'e2', 'w2')}"/>` +
    `<circle cx="${P.h[0]}" cy="${P.h[1]}" r="8" class="fig-head"/>` + (extra ? extra(P) : '');
}
const SIL_EXTRA = {
  curl: P => `<rect x="${P.w1[0] - 7}" y="${P.w1[1] - 3}" width="14" height="6" rx="2" class="fig-acc"/>`,
  rope: P => `<path d="M${P.w1.join(' ')} Q60 ${P.f1[1] > 95 ? 136 : -40} ${P.w2.join(' ')}" class="fig-rope"/>`,
};
function moveSilhouette(id) {
  const poses = POSES[id] || POSES.squat;
  const x = SIL_EXTRA[id];
  return `<svg class="sil" viewBox="0 0 120 120" role="img" aria-label="ภาพประกอบท่า${(EX_INFO[id] || {}).th || ''}">` +
    `<line x1="6" y1="${id === 'rope' ? 100 : 101}" x2="114" y2="${id === 'rope' ? 100 : 101}" class="fig-floor"/>` +
    `<g class="fig fa">${figureSvg(poses[0], x)}</g><g class="fig fb">${figureSvg(poses[1], x)}</g></svg>`;
}
// รูปท่า: ใช้รูปถ่าย 2 รูป (สลับท่าเริ่ม/ท่าจบ) ถ้าโหลดไม่ได้เปลี่ยนเป็นรูปเงา
function exMediaHtml(id) {
  const e = EX_INFO[id];
  if (!e || !e.img.length) return `<div class="exp-media">${moveSilhouette(id)}</div>`;
  return `<div class="exp-media photo" data-sil="${id}">${fedbImg(e.img[0], e.th + ' ท่าเริ่ม', '', 'sil')}${fedbImg(e.img[1], e.th + ' ท่าจบ', 'b', 'sil')}</div>`;
}
function exImgFail(img) {
  const box = img.closest('.exp-media');
  if (!box || !box.classList.contains('photo')) return;
  box.classList.remove('photo'); box.innerHTML = moveSilhouette(box.dataset.sil);
  const cr = box.nextElementSibling;
  if (cr && cr.classList.contains('exp-credit')) cr.textContent = 'ภาพวาดประกอบ (โหลดรูปถ่ายไม่ได้)';
}
function targetText(t) {
  if (!t) return '';
  const one = t.reps ? `${fmt(t.reps)} ครั้ง` : t.sec ? `${t.sec} วินาที` : t.steps ? `${fmt(t.steps)} ก้าว` : '';
  return t.sets > 1 ? `${one} × ${t.sets} เซต` : one;
}
function exercisePreviewHtml(id, target) {
  const e = EX_INFO[id], m = MOVES[id];
  if (!e) return '';
  return `<div class="exp">${exMediaHtml(id)}<p class="exp-credit">${e.credit}</p>` +
    `<h2 class="exp-name">${e.th}</h2>` + (target ? `<p class="exp-target">เป้าหมาย <b>${targetText(target)}</b></p>` : '') +
    `<h3>วิธีทำ</h3><ol class="exp-steps">${e.steps.map(s => `<li>${s}</li>`).join('')}</ol>` +
    `<h3>ระวัง</h3><ul class="exp-miss">${e.mistakes.map(s => `<li>${s}</li>`).join('')}</ul>` +
    (m ? `<h3>วางกล้อง</h3><p class="exp-cam">${m.howto}</p>` : '') + '</div>';
}

/* ============================================================
   แผนฝึก: ทำตามทีละท่า วันละ 1 วันของแผน ข้ามวันไม่ได้
   สัปดาห์ละ 3 วัน ความยากเพิ่มสัปดาห์ละประมาณ 20%
   ============================================================ */
const WEEK_SCALE = [1, 1.2, 1.4];
function scaleItem(it, w) {
  const k = WEEK_SCALE[w] || 1, o = Object.assign({}, it);
  if (o.reps) o.reps = Math.round(o.reps * k);
  if (o.sec) o.sec = Math.round(o.sec * k / 5) * 5;
  if (o.steps) o.steps = Math.round(o.steps * k / 100) * 100;
  return o;
}
// แม่แบบ 3 วันต่อสัปดาห์ แล้วขยายเป็นทุกสัปดาห์
function buildDays(weeks, tpl) {
  const days = [];
  for (let w = 0; w < weeks; w++) tpl.forEach(d => days.push(d.map(it => scaleItem(it, w))));
  return days;
}
const I = (move, n, sets, key = 'reps') => ({ move, [key]: n, sets });
const PLANS = [
  { id: 'fullbody', name: 'ฟิตทั้งตัว', weeks: 3, level: 'มือใหม่', desc: 'ท่าพื้นฐานครบทั้งขา อก และแกนกลางลำตัว เหมาะกับคนเพิ่งเริ่ม', cover: 'Bodyweight_Squat/1.jpg',
    days: buildDays(3, [
      [I('squat', 10, 2), I('pushup', 6, 2), I('jack', 15, 2), I('plank', 20, 2, 'sec')],
      [I('squat', 12, 2), I('jack', 20, 2), I('pushup', 6, 2)],
      [I('pushup', 8, 2), I('squat', 10, 3), I('plank', 25, 2, 'sec')]]) },
  { id: 'burn', name: 'เผาผลาญไขมัน', weeks: 3, level: 'มือใหม่', desc: 'คาร์ดิโอต่อเนื่อง กระโดด ยกเข่า เดินและวิ่ง ใช้พลังงานสูง', cover: 'Rope_Jumping/0.jpg',
    days: buildDays(3, [
      [I('jack', 20, 2), I('highknee', 20, 2), I('rope', 30, 2)],
      [I('walk', 1000, 1, 'steps'), I('rope', 40, 2), I('jack', 20, 2)],
      [I('highknee', 24, 2), I('rope', 50, 2), I('jog', 800, 1, 'steps')]]) },
  { id: 'core', name: 'แกนกลางลำตัว', weeks: 2, level: 'มือใหม่', desc: 'หน้าท้องและหลังแข็งแรง ช่วยให้ทรงตัวดีและลดปวดหลัง', cover: 'Plank/0.jpg',
    days: buildDays(2, [
      [I('situp', 10, 2), I('plank', 20, 2, 'sec'), I('highknee', 20, 2)],
      [I('plank', 25, 2, 'sec'), I('situp', 12, 2), I('highknee', 20, 2)],
      [I('highknee', 24, 2), I('situp', 12, 2), I('plank', 30, 2, 'sec')]]) },
  { id: 'legs', name: 'ขาและสะโพก', weeks: 3, level: 'มือใหม่', desc: 'สควอทและลันจ์เสริมกล้ามเนื้อขา ช่วยให้วิ่งและกระโดดได้ดีขึ้น', cover: 'Bodyweight_Walking_Lunge/1.jpg',
    days: buildDays(3, [
      [I('squat', 12, 2), I('lunge', 8, 2), I('jack', 20, 2)],
      [I('lunge', 10, 2), I('squat', 15, 2), I('jack', 20, 2)],
      [I('squat', 12, 3), I('lunge', 8, 2), I('jack', 25, 2)]]) },
  { id: 'arms', name: 'แขนและอก', weeks: 3, level: 'มือใหม่', desc: 'วิดพื้นและยกดัมเบล (ใช้ขวดน้ำแทนได้) เสริมแขน อก และไหล่', cover: 'Pushups/0.jpg',
    days: buildDays(3, [
      [I('pushup', 6, 2), I('curl', 10, 2), I('plank', 20, 2, 'sec')],
      [I('curl', 12, 2), I('pushup', 8, 2), I('plank', 20, 2, 'sec')],
      [I('pushup', 8, 3), I('curl', 12, 2), I('plank', 25, 2, 'sec')]]) },
];
const planOf = id => PLANS.find(p => p.id === id) || null;
function planProg(id) {
  if (!state.planProgress) state.planProgress = {};
  return state.planProgress[id] || (state.planProgress[id] = { done: [], run: null });
}
function planStatus(id) {
  const pl = planOf(id), pr = planProg(id), today = dayKey();
  return { day: pr.done.length, total: pl.days.length, doneToday: pr.done.includes(today), finished: pr.done.length >= pl.days.length };
}
// ทำวันใหม่ได้เมื่อแผนยังไม่จบ และวันนี้ยังไม่ได้ทำแผนไหนครบ
function canStartPlanDay(id) {
  const st = planStatus(id), today = dayKey();
  if (st.finished) return false;
  return !Object.values(state.planProgress || {}).some(pr => pr.done.includes(today));
}
function startPlan(id) { if (planOf(id)) { state.plan = id; planProg(id); saveState(); } }
function completePlanDay(id) {
  const pr = planProg(id);
  pr.done.push(dayKey()); pr.run = null;
  addXp(30, 'ทำแผนฝึกครบวัน');
  saveState();
}
const planItemName = it => (EX_INFO[it.move] || {}).th || it.move;
const planDayMinutes = d => Math.max(5, Math.round(d.reduce((s, it) => s + it.sets * (it.reps ? it.reps * 3 : it.sec ? it.sec : it.steps / 1.8) + (it.sets - 1) * 30, 0) / 60));

// วัดมุมของท่าจากจุดร่างกาย คืน { angle, msg } (angle = null ถ้ามองไม่เห็น)
function measure(m, lms) {
  const hidden = { angle: null, msg: 'มองไม่เห็นข้อต่อ ขยับให้กล้องเห็นทั้งตัว' };
  if (m.arms) {
    const names = ['hip', 'shoulder', 'wrist'];
    if (sideVis(lms, names, 0) < 0.5 || sideVis(lms, names, 1) < 0.5) return { angle: null, msg: 'หันหน้าเข้ากล้อง ให้เห็นแขนทั้งสองข้าง' };
    return { angle: (jointAngle(lms, names, 0) + jointAngle(lms, names, 1)) / 2, msg: '' };
  }
  if (m.both) {
    const angles = [0, 1].filter(s => sideVis(lms, m.both, s) >= 0.5).map(s => jointAngle(lms, m.both, s));
    if (!angles.length) return hidden;
    return { angle: m.target < m.rest ? Math.min(...angles) : Math.max(...angles), msg: '' };
  }
  const side = bestSide(lms, m.pts);
  if (sideVis(lms, m.pts, side) < 0.5) return hidden;
  return { angle: jointAngle(lms, m.pts, side), msg: m.check ? m.check(lms, side) : '' };
}

// ตัวนับครั้ง: ความลึก (prog) 0 = ท่าพัก, 1 = ถึงเป้าหมาย
// เริ่มนับรอบเมื่อ prog ≥ 0.2 จบรอบเมื่อกลับมา ≤ 0.1
// ถึง 95% ขึ้นไป = นับ 1 ครั้ง (เผื่อค่าเฉลี่ยที่ทำให้ยอดต่ำลงเล็กน้อย), 50–94% = ครั้งที่ยังไม่สุด (ไม่นับ), ต่ำกว่า 50% = ถือว่าเป็นการขยับเล็กน้อย
function createCounter(m) {
  const dir = m.target < m.rest ? -1 : 1, span = Math.abs(m.target - m.rest);
  let recent = [], inRep = false, peak = 0, good = 0, partial = 0, depths = [], last = null;
  return {
    get good() { return good; },
    get partial() { return partial; },
    get last() { return last; },
    get avgDepth() { return depths.length ? Math.round(depths.reduce((s, x) => s + x, 0) / depths.length) : 0; },
    update(angle) {
      recent.push(angle);
      if (recent.length > 3) recent.shift();
      const a = recent.reduce((s, x) => s + x, 0) / recent.length;   // ค่าเฉลี่ย 3 เฟรม ลดการสั่น
      const prog = (a - m.rest) * dir / span;
      let event = null;
      if (!inRep && prog >= 0.2) { inRep = true; peak = prog; }
      if (inRep) {
        peak = Math.max(peak, prog);
        if (prog <= 0.1) {
          inRep = false;
          const d = Math.round(Math.min(peak, 1.5) * 100);
          if (peak >= 0.95) { good++; depths.push(d); last = d; event = 'good'; }
          else if (peak >= 0.5) { partial++; last = d; event = 'partial'; }
        }
      }
      return { prog, angle: a, event };
    },
  };
}

// ตัวนับกระโดด (กระโดดเชือก): ดูว่าสะโพกและข้อเท้าลอยสูงกว่าระดับพื้นเท่าไร
// ระดับพื้น = ตำแหน่งต่ำสุดของสะโพก/ข้อเท้าในช่วง 1.5 วินาทีล่าสุด
// ความสูง (lift) หารด้วยความยาวลำตัว (ไหล่–สะโพก) จึงไม่ขึ้นกับระยะห่างจากกล้อง
// ลอยเกิน 4% ของลำตัว = เริ่มกระโดด, กลับมาต่ำกว่า 1.5% = ลงพื้น นับ 1 ครั้ง
// กันนับซ้ำ: ห่างจากครั้งก่อนอย่างน้อย 0.2 วินาที และลอยไม่เกิน 0.9 วินาที
function createJump() {
  let hist = [], sm = [], inAir = false, peak = 0, good = 0, last = null;
  let takeoff = 0, lastLand = 0, first = 0, lastT = 0, intervals = [], heights = [];
  const avgY = (lms, a, b) => (lms[a].y + lms[b].y) / 2;
  const ground = (arr, k) => { const v = arr.map(h => h[k]).sort((x, y) => y - x); return v[Math.floor(v.length * 0.1)]; };
  return {
    get good() { return good; },
    get partial() { return 0; },
    get last() { return last; },
    get avgDepth() { return heights.length ? Math.round(heights.reduce((a, b) => a + b, 0) / heights.length) : 0; },
    get activeMs() { return first ? lastT - first : 0; },
    get period() {
      const r = intervals.slice(-6);
      return r.length ? Math.min(1000, Math.max(280, r.reduce((a, b) => a + b, 0) / r.length)) : 500;
    },
    get pace() { return Math.round(60000 / this.period); },
    get takeoff() { return takeoff; },
    get lastLand() { return lastLand; },
    get inAir() { return inAir; },
    update(lms, now) {
      const need = [11, 12, 23, 24, 27, 28];
      if (need.some(i => visOf(lms[i]) < 0.5)) return { prog: 0, msg: 'ถอยออกให้กล้องเห็นตั้งแต่ศีรษะถึงเท้า' };
      const hip = avgY(lms, 23, 24), ank = avgY(lms, 27, 28), torso = Math.abs(hip - avgY(lms, 11, 12)) || 0.2;
      hist.push({ t: now, hip, ank });
      while (hist.length && now - hist[0].t > 1500) hist.shift();
      if (hist.length < 8) return { prog: 0, msg: 'ยืนนิ่งสักครู่ให้ระบบหาระดับพื้น' };
      const raw = Math.min(ground(hist, 'hip') - hip, ground(hist, 'ank') - ank) / torso;
      sm.push(raw); if (sm.length > 2) sm.shift();
      const lift = sm.reduce((a, b) => a + b, 0) / sm.length;
      let event = null;
      if (!inAir && lift >= 0.04) { inAir = true; takeoff = now; peak = lift; }
      else if (inAir) {
        peak = Math.max(peak, lift);
        if (now - takeoff > 1200) inAir = false;          // ลอยนานผิดปกติ (เดินเข้าหากล้อง) ไม่นับ
        else if (lift <= 0.015) {
          inAir = false;
          const air = now - takeoff;
          if (air >= 60 && air <= 900 && now - lastLand >= 200) {
            if (lastLand && now - lastLand < 1500) intervals.push(now - lastLand);
            if (!first) first = takeoff;
            good++; lastT = now; lastLand = now;
            last = Math.round(peak * 100); heights.push(last); event = 'good';
          }
        }
      }
      return { prog: Math.max(0, lift) / 0.12, msg: '', event };
    },
  };
}

// วาดเชือกจำลอง: ปลายเชือกอยู่ที่ข้อมือ จุดต่ำสุดหมุนรอบตัว (ผ่านใต้เท้าตอนกระโดด ผ่านเหนือศีรษะครึ่งจังหวะถัดมา)
function drawRope(lms, canvas, c) {
  if (!lms || !c) return;
  const ctx = canvas.getContext('2d'), W = canvas.width, H = canvas.height;
  if (visOf(lms[15]) < 0.3 || visOf(lms[16]) < 0.3) return;
  const P = i => ({ x: lms[i].x * W, y: lms[i].y * H });
  const a = P(15), b = P(16);
  const feet = Math.max(...[27, 28, 29, 30, 31, 32].map(i => lms[i].y)) * H + H * 0.025;
  const head = lms[0].y * H - Math.abs(lms[11].y - lms[23].y) * H * 0.55;
  const hand = (a.y + b.y) / 2, now = performance.now();
  // หมุนตามจังหวะกระโดด: θ = π (ใต้เท้า) ตอนเริ่มลอย, θ = 0 (เหนือศีรษะ)
  const stopped = !c.lastLand || now - c.lastLand > c.period * 1.5 + 400;
  const th = stopped ? Math.PI : Math.PI + 2 * Math.PI * ((now - c.takeoff) / c.period);
  const cs = Math.cos(th);
  const ymid = cs < 0 ? hand + (feet - hand) * -cs : hand - (hand - head) * cs;
  const cy = (8 * ymid - a.y - b.y) / 6;
  const spread = Math.abs(b.x - a.x) * 0.22 + W * 0.01;
  const L = a.x < b.x ? a : b, R = a.x < b.x ? b : a;
  const front = Math.sin(th) > -0.05;   // ครึ่งที่อยู่ด้านหน้าลำตัว (รวมจังหวะผ่านใต้เท้า)
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#35D46A';
  ctx.globalAlpha = stopped || front ? 1 : 0.45;
  ctx.shadowColor = 'rgba(53,212,106,.8)'; ctx.shadowBlur = front ? W / 60 : 0;
  ctx.lineWidth = Math.max(3, W / (front ? 130 : 200));
  ctx.beginPath(); ctx.moveTo(L.x, L.y);
  ctx.bezierCurveTo(L.x - spread, cy, R.x + spread, cy, R.x, R.y);
  ctx.stroke();
  ctx.globalAlpha = 1; ctx.shadowBlur = 0; ctx.fillStyle = '#E6F1FF';
  [L, R].forEach(p => { ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(5, W / 110), 0, Math.PI * 2); ctx.fill(); });
  ctx.restore();
}
const ropeKcal = c => exOf(MOVES[pose.move].exId).met * state.profile.weight * c.activeMs / 3600000;

// ตัวจับเวลาค้างท่า (Plank): นับเฉพาะเวลาที่ลำตัวตรงและขนานพื้น
function createHold() {
  let ms = 0, total = 0, lastT = null;
  return {
    get ms() { return ms; },
    get total() { return total; },
    update(lms, now) {
      const pts = ['shoulder', 'hip', 'ankle'];
      const side = bestSide(lms, pts);
      const dt = lastT == null ? 0 : Math.min(250, now - lastT);
      lastT = now;
      total += dt;
      if (sideVis(lms, pts, side) < 0.5) return { prog: 0, msg: 'มองไม่เห็นไหล่ สะโพก หรือข้อเท้า' };
      const sh = lms[LM.shoulder[side]], hip = lms[LM.hip[side]], an = lms[LM.ankle[side]];
      const body = angleDeg(sh, hip, an);
      const flat = Math.abs(sh.y - an.y) < Math.abs(sh.x - an.x) * 0.6;
      const prog = (body - 100) / 60;
      if (!flat) return { prog, msg: 'ลงท่า Plank ให้ลำตัวขนานพื้น' };
      if (body < 160) {
        const lineY = sh.y + (an.y - sh.y) * ((hip.x - sh.x) / ((an.x - sh.x) || 1e-6));
        return { prog, msg: hip.y > lineY ? 'สะโพกตก ยกขึ้นเล็กน้อย' : 'สะโพกสูงไป ลดลงเล็กน้อย' };
      }
      ms += dt;
      return { prog, msg: 'ดีมาก ค้างไว้', ok: true };
    },
  };
}

/* ---------- ส่วนกล้องและการวาด ---------- */

const MP_VERSION = '0.10.14';
const MP_BUNDLE = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MP_VERSION}/vision_bundle.mjs`;
const MP_WASM = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MP_VERSION}/wasm`;
// โมเดลจับท่าทาง 3 ขนาด ยิ่งใหญ่ยิ่งละเอียด แต่โหลดนานและใช้เครื่องหนักกว่า
const MP_MODELS = ['lite', 'full', 'heavy'];
const mpModelUrl = k => `https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_${k}/float16/1/pose_landmarker_${k}.task`;
const MODEL_TH = { lite: 'เร็ว', full: 'แม่นยำ', heavy: 'ละเอียดสุด' };

let pose = { target: null, landmarker: null, stream: null, raf: 0, counter: null, move: 'pushup', facing: 'user', start: 0, loading: false, active: false, source: 'camera', url: null, lastTs: 0 };

// โหลดโมเดลตามที่ตั้งไว้ ถ้าโหลดไม่ได้หรือเครื่องเคยช้าเกินไป ใช้ตัวที่เล็กลงแทน
async function loadLandmarker() {
  const set = MP_MODELS.indexOf(state.settings.camModel), want = Math.min(set < 0 ? 1 : set, pose.maxModel ?? 2);
  if (pose.landmarker && pose.wanted === want) return pose.landmarker;
  const { FilesetResolver, PoseLandmarker } = await import(MP_BUNDLE);
  const fileset = await FilesetResolver.forVisionTasks(MP_WASM);
  let err = null;
  for (let k = want; k >= 0; k--) {
    for (const delegate of ['GPU', 'CPU']) {
      try {
        const next = await PoseLandmarker.createFromOptions(fileset, {
          baseOptions: { modelAssetPath: mpModelUrl(MP_MODELS[k]), delegate }, runningMode: 'VIDEO', numPoses: 1,
        });
        const old = pose.landmarker;
        pose.landmarker = next; pose.model = k; pose.wanted = want; pose.costs = [];
        if (old) old.close();
        return next;
      } catch (e) { err = e; }
    }
  }
  if (pose.landmarker) return pose.landmarker;
  throw err;
}
// วัดเวลาที่โมเดลใช้ต่อภาพ ถ้าเฉลี่ยเกิน 0.11 วินาที (ต่ำกว่า 9 ภาพ/วินาที) จะนับพลาดง่าย จึงสลับไปตัวที่เล็กลง
function watchModelSpeed(ms) {
  if (!pose.costs || !pose.model || pose.switching) return;
  pose.costs.push(ms);
  if (pose.costs.length < 30) return;
  const late = pose.costs.slice(10).sort((a, b) => a - b), mid = late[late.length >> 1];   // ไม่นับ 10 ภาพแรกที่เครื่องกำลังอุ่น
  pose.costs = [];
  if (mid <= 110) return;
  pose.switching = true;
  pose.maxModel = pose.model - 1;
  toast(`เครื่องตามไม่ทัน กำลังสลับเป็นโหมด${MODEL_TH[MP_MODELS[pose.maxModel]]}`);
  loadLandmarker().catch(() => { /* ใช้ตัวเดิมต่อ */ }).finally(() => { pose.switching = false; });
}

// เปิดกล้อง (ใช้ร่วมกับ Body Scan และ Food Scanner)
async function openCamera(video, facing) {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('nocam');
  const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
  video.srcObject = stream;
  await video.play();
  return stream;
}
function closeCamera(stream, video) {
  if (stream) stream.getTracks().forEach(t => t.stop());
  if (video) video.srcObject = null;
}
function cameraErrorText(e) {
  if (e && e.name === 'NotAllowedError') return 'ไม่ได้รับอนุญาตให้ใช้กล้อง เปิดสิทธิ์กล้องในการตั้งค่าเบราว์เซอร์ แล้วลองใหม่';
  if (e && e.message === 'nocam') return 'เบราว์เซอร์นี้ใช้กล้องไม่ได้ ต้องเปิดผ่านลิงก์ https';
  return 'เปิดกล้องไม่ได้ ลองปิดแอปอื่นที่ใช้กล้องอยู่ แล้วลองใหม่';
}

// ส่วนของร่างกาย แยกซ้ายขวาตามตัวคน: เส้นที่วาด จุดที่ต้องเห็น สี และตำแหน่งป้ายชื่อ
const BODY_PARTS = [
  { id: 'armL', name: 'แขนซ้าย', color: '#FF9A3D', lines: [[11, 13], [13, 15]], need: [11, 13, 15], tag: [13] },
  { id: 'armR', name: 'แขนขวา', color: '#38C6FF', lines: [[12, 14], [14, 16]], need: [12, 14, 16], tag: [14] },
  { id: 'handL', name: 'มือซ้าย', color: '#FF6B9A', lines: [[15, 17], [17, 19], [19, 15], [15, 21]], need: [15, 17, 19], tag: [19] },
  { id: 'handR', name: 'มือขวา', color: '#4FE3B4', lines: [[16, 18], [18, 20], [20, 16], [16, 22]], need: [16, 18, 20], tag: [20] },
  { id: 'legL', name: 'ขาซ้าย', color: '#FFD84A', lines: [[23, 25], [25, 27], [27, 29], [29, 31], [31, 27]], need: [23, 25, 27], tag: [25] },
  { id: 'legR', name: 'ขาขวา', color: '#BB94FF', lines: [[24, 26], [26, 28], [28, 30], [30, 32], [32, 28]], need: [24, 26, 28], tag: [26] },
];
// เห็นจุดนี้จริง = โมเดลมั่นใจพอ และจุดอยู่ในกรอบภาพ
const seenPt = q => !!q && visOf(q) >= 0.5 && q.x > -0.02 && q.x < 1.02 && q.y > -0.02 && q.y < 1.02;
const partSeen = (lms, part) => part.need.every(i => seenPt(lms[i]));
// ส่วนที่ท่านี้ใช้วัด: 'arm' หรือ 'leg'
function moveLimb(m) {
  if (m.still || m.exId === 'plank') return '';
  const pts = m.pts || m.both || [];
  return m.arms || ['elbow', 'arm', 'fly'].includes(m.joint) || pts.includes('elbow') ? 'arm' : 'leg';
}
// บอกเป็นคำพูดว่าไม่เห็นส่วนไหนและควรทำอย่างไร
function missingText(m, lms) {
  const limb = moveLimb(m);
  if (!limb) return '';
  const gone = ['L', 'R'].map(sd => BODY_PARTS.find(b => b.id === limb + sd)).filter(b => !partSeen(lms, b));
  if (!gone.length) return '';
  const what = gone.length === 2 ? (limb === 'arm' ? 'แขนทั้งสองข้าง' : 'ขาทั้งสองข้าง') : gone[0].name;
  return `กล้องไม่เห็น${what} ` + (limb === 'arm' ? 'ถอยออกหรือขยับให้แขนอยู่ในภาพ' : 'ถอยออกหรือเอียงกล้องลงให้เห็นถึงเท้า');
}
// แถบบอกสีของแต่ละส่วน และส่วนไหนที่กล้องเห็นอยู่ตอนนี้
let partsKey = '';
function renderParts(lms) {
  const on = BODY_PARTS.map(b => !!lms && partSeen(lms, b));
  const key = on.join();
  if (key === partsKey) return;
  partsKey = key;
  $('cam-parts').innerHTML = BODY_PARTS.map((b, i) =>
    `<li class="${on[i] ? 'on' : ''}"><i style="background:${b.color}"></i>${b.name}<span>${on[i] ? 'เห็น' : 'ไม่เห็น'}</span></li>`).join('');
}

function drawSkeleton(lms, canvas, video, good) {
  const ctx = canvas.getContext('2d');
  if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) { canvas.width = video.videoWidth; canvas.height = video.videoHeight; }
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  renderParts(lms);
  if (!lms || state.settings.skeleton === false) return;
  const W = canvas.width, H = canvas.height, base = Math.max(3, H / 190);
  const limb = moveLimb(MOVES[pose.move]), ok = i => seenPt(lms[i]);
  const line = (i, j) => { if (ok(i) && ok(j)) { ctx.beginPath(); ctx.moveTo(lms[i].x * W, lms[i].y * H); ctx.lineTo(lms[j].x * W, lms[j].y * H); ctx.stroke(); } };
  ctx.lineCap = 'round';
  // ลำตัว: สีขาว เปลี่ยนเป็นเขียวเมื่อทำถึงเกณฑ์
  ctx.lineWidth = base; ctx.strokeStyle = good ? '#35D46A' : '#FFFFFF';
  [[11, 12], [11, 23], [12, 24], [23, 24]].forEach(([i, j]) => line(i, j));
  BODY_PARTS.forEach(b => {
    const main = limb && b.id.startsWith(limb);       // ส่วนที่ท่านี้ใช้วัด วาดหนากว่า
    ctx.strokeStyle = ctx.fillStyle = b.color;
    ctx.lineWidth = b.id.startsWith('hand') ? base * 0.8 : main ? base * 1.9 : base;
    b.lines.forEach(([i, j]) => line(i, j));
    b.need.forEach(i => { if (ok(i)) { ctx.beginPath(); ctx.arc(lms[i].x * W, lms[i].y * H, ctx.lineWidth * 0.9, 0, Math.PI * 2); ctx.fill(); } });
  });
  // ป้ายชื่อ: กล้องหน้ากลับภาพซ้ายขวาด้วย CSS จึงต้องกลับตัวหนังสือคืนให้อ่านออก
  const flip = $('cam-stage').classList.contains('mirror'), fs = Math.max(13, H / 30), cx = (lms[11].x + lms[12].x) / 2 * W;
  ctx.font = `600 ${fs}px "IBM Plex Sans Thai", "Noto Sans Thai", sans-serif`;
  ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
  // ภาพถูกครอบให้พอดีกรอบ ป้ายต้องอยู่ในส่วนที่มองเห็นจริง
  const box = canvas.getBoundingClientRect(), k = Math.max(box.width / W, box.height / H) || 1;
  const mx = Math.max(0, (W - box.width / k) / 2) + 4, my = Math.max(0, (H - box.height / k) / 2) + 4;
  const used = [];
  BODY_PARTS.forEach(b => {
    if (!partSeen(lms, b)) return;
    const q = lms[b.tag[0]], tw = ctx.measureText(b.name).width + fs * 0.7, th = fs * 1.5;
    let x = q.x * W + (q.x * W >= cx ? 1 : -1) * (tw / 2 + base * 3), y = q.y * H;
    x = Math.min(W - mx - tw / 2, Math.max(mx + tw / 2, x));
    // ป้ายทับกันให้ขยับลง
    for (let n = 0; n < 6 && used.some(u => Math.abs(u.x - x) < (u.w + tw) / 2 && Math.abs(u.y - y) < th); n++) y += th * 1.05;
    y = Math.min(H - my - th / 2, Math.max(my + th / 2, y));
    used.push({ x, y, w: tw });
    ctx.save();
    ctx.translate(x, y); if (flip) ctx.scale(-1, 1);
    ctx.fillStyle = b.color; ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(-tw / 2, -th / 2, tw, th, fs * 0.35); else ctx.rect(-tw / 2, -th / 2, tw, th);
    ctx.fill();
    ctx.fillStyle = '#14102B'; ctx.fillText(b.name, 0, fs * 0.06);
    ctx.restore();
  });
}

// แสดงความลึกของท่า: แถบด้านขวาของภาพ (เส้นประ = 100%)
function showDepth(prog) {
  const p = Math.max(0, Math.min(1.2, prog || 0));
  const bar = $('cam-depth');
  bar.style.height = (p / 1.2 * 100) + '%';
  bar.classList.toggle('full', p >= 1);
  $('cam-angle').textContent = Math.round(p * 100) + '%';
}

function renderRepStats() {
  const m = MOVES[pose.move], c = pose.counter;
  if (!c) { $('cam-repstats').innerHTML = ''; return; }
  const box = (v, l) => `<div><b>${v}</b><span>${l}</span></div>`;
  if (m.jump) { $('cam-repstats').innerHTML = box(c.good, 'ครั้ง') + box(c.good > 1 ? c.pace : '–', 'ครั้ง/นาที') + box(ropeKcal(c).toFixed(1), 'kcal'); return; }
  if (m.swing) { $('cam-repstats').innerHTML = box(c.good, 'ครั้ง') + box(c.avgRange + '°', 'ช่วงขยับเฉลี่ย'); return; }
  $('cam-repstats').innerHTML = m.hold
    ? box(Math.round(c.ms / 1000) + ' วิ', m.still ? 'ค้างนิ่ง' : 'ท่าถูกต้อง') + box(Math.round(c.total / 1000) + ' วิ', 'เวลาทั้งหมด') + box((c.total ? Math.round(c.ms / c.total * 100) : 0) + '%', m.still ? 'อยู่นิ่ง' : 'ท่าตรง')
    : box(c.good, 'ครั้งที่ทำถึง') + box(c.partial, 'ยังไม่สุด') + box((c.avgDepth || 0) + '%', 'ความลึกเฉลี่ย');
}

// เป้าหมายของเซต (ใช้ในแผนฝึกและโจทย์สุ่ม): { reps | sec, onDone(result), onAbort() }
// ถึงเป้าแล้วบันทึกเซตนี้ทันทีและเริ่มนับเซตใหม่ โดยไม่ปิดกล้อง
function camDone() { const m = MOVES[pose.move], c = pose.counter; return !c ? 0 : m.hold ? Math.floor(c.ms / 1000) : c.good; }
function camShowTarget() {
  const t = pose.target;
  if (t) $('cam-count').textContent = `${camDone()}/${t.reps || t.sec}`;
}
function camSetTarget(t) { pose.target = t || null; camShowTarget(); }
function camRecordSet() {
  const m = MOVES[pose.move], c = pose.counter;
  const sec = m.jump ? Math.round(c.activeMs / 1000) : Math.round((Date.now() - pose.start) / 1000);
  const n0 = state.workouts.length;
  if (m.hold) addWorkout(m.exId, Math.max(1, Math.round(c.ms / 60000)), 0, 'camera', { sec: Math.floor(c.ms / 1000) });
  else if (m.jump) addWorkout(m.exId, Math.max(1, Math.round(sec / 60)), c.good, 'camera');
  else addWorkout(m.exId, Math.max(1, Math.round(sec / 60)), c.good, 'camera', m.swing ? {} : { partial: c.partial, depth: c.avgDepth });
  const w = state.workouts.length > n0 ? state.workouts[state.workouts.length - 1] : null;
  const res = { move: pose.move, reps: m.hold ? 0 : c.good, sec: m.hold ? Math.floor(c.ms / 1000) : sec, kcal: w ? w.kcal : 0 };
  resetSession();
  return res;
}
function handleLandmarks(lms) {
  const out = handleLandmarksInner(lms);
  const t = pose.target;
  if (t) {
    camShowTarget();
    if (camDone() >= (t.reps || t.sec)) { pose.target = null; const res = camRecordSet(); t.onDone(res); }
  }
  return out;
}
document.addEventListener('visibilitychange', () => { if (document.hidden && pose.active && pose.target) stopPose(); });

function handleLandmarksInner(lms) {
  const m = MOVES[pose.move], c = pose.counter;
  if (m.jump) {
    const r = c.update(lms, performance.now());
    showDepth(r.prog);
    $('cam-angle').textContent = ropeKcal(c).toFixed(1);
    $('cam-count').textContent = c.good;
    if (r.event) { $('cam-feedback').textContent = `ครั้งที่ ${c.good} ✓`; renderRepStats(); }
    else if (r.msg) $('cam-feedback').textContent = missingText(m, lms) || r.msg;
    return c.inAir;
  }
  if (m.hold) {
    const r = c.update(lms, performance.now());
    showDepth(r.prog);
    $('cam-count').textContent = Math.round(c.ms / 1000);
    $('cam-feedback').textContent = r.msg;
    renderRepStats();
    return !!r.ok;
  }
  if (m.swing) {
    const v = $('cam-video'), r = c.update(lms, performance.now(), v.videoWidth && v.videoHeight ? v.videoWidth / v.videoHeight : 1);
    showDepth(r.prog);
    $('cam-angle').textContent = r.angle == null ? '–' : Math.round(r.angle) + '°';
    $('cam-count').textContent = c.good;
    if (r.event) { $('cam-feedback').textContent = `ครั้งที่ ${c.good} ✓`; renderRepStats(); }
    else if (r.msg) $('cam-feedback').textContent = missingText(m, lms) || r.msg;
    return r.prog >= 1;
  }
  const r = measure(m, lms);
  if (r.angle == null) { $('cam-feedback').textContent = missingText(m, lms) || r.msg; return false; }
  const u = c.update(r.angle);
  showDepth(u.prog);
  $('cam-count').textContent = c.good;
  if (u.event === 'good') $('cam-feedback').textContent = `ครั้งที่ ${c.good} ✓ ทำถึง ${c.last}%`;
  else if (u.event === 'partial') $('cam-feedback').textContent = `ยังไม่สุด (${c.last}%) ไม่นับ ${m.more}`;
  else if (r.msg) $('cam-feedback').textContent = r.msg;
  if (u.event) renderRepStats();
  return u.prog >= 1;
}

function poseLoop() {
  if (!pose.active) return;
  const video = $('cam-video');
  if (video.readyState >= 2 && !video.paused) {
    let ts = performance.now();
    if (ts <= pose.lastTs) ts = pose.lastTs + 1;     // MediaPipe ต้องการเวลาที่เพิ่มขึ้นเสมอ
    pose.lastTs = ts;
    const t0 = performance.now();
    const res = pose.landmarker.detectForVideo(video, ts);
    watchModelSpeed(performance.now() - t0);
    const lms = (res.landmarks || [])[0];
    if (lms) {
      const good = handleLandmarks(lms);
      drawSkeleton(lms, $('cam-canvas'), video, good);
      if (pose.move === 'rope') drawRope(lms, $('cam-canvas'), pose.counter);
      $('cam-msg').hidden = true;
    } else {
      drawSkeleton(null, $('cam-canvas'), video);
      $('cam-msg').hidden = false; $('cam-msg').textContent = 'ยังไม่เห็นตัวคน ถอยออกให้เห็นทั้งตัว';
    }
  }
  $('cam-time').textContent = pose.source === 'video' ? mmss(video.currentTime * 1000) : mmss(Date.now() - pose.start);
  if (pose.source === 'video' && video.ended) {
    pose.active = false;
    $('cam-msg').hidden = false;
    $('cam-msg').textContent = 'วิดีโอจบแล้ว กด "จบและบันทึก" เพื่อเก็บผล';
    return;
  }
  pose.raf = requestAnimationFrame(poseLoop);
}

function resetSession() {
  const m = MOVES[pose.move];
  pose.counter = m.still ? createStill() : m.swing ? createSwing(m) : m.hold ? createHold() : m.jump ? createJump() : createCounter(m);
  pose.start = Date.now();
  $('cam-count').textContent = '0'; $('cam-feedback').textContent = '';
  showDepth(0); renderRepStats();
}

function showRunning(on) {
  $('cam-stage').classList.toggle('idle', !on);
  $('cam-start').hidden = on; $('cam-videobtn').hidden = on;
  $('cam-flip').hidden = !on || pose.source !== 'camera';
  $('cam-finish').hidden = !on;
  $('cam-parts').hidden = !on;
}

async function startPose() {
  if (pose.loading) return;
  pose.loading = true;
  $('cam-start').disabled = true;
  $('cam-msg').hidden = false;
  try {
    $('cam-msg').textContent = 'กำลังเปิดกล้อง...';
    try { pose.stream = await openCamera($('cam-video'), pose.facing); }
    catch (e) { e.isCam = true; throw e; }
    $('cam-msg').textContent = 'กำลังโหลดโมเดลตรวจจับท่าทาง...';
    await loadLandmarker();
    pose.source = 'camera';
    $('cam-stage').classList.toggle('mirror', pose.facing === 'user');
    resetSession();
    $('cam-msg').textContent = 'จัดตำแหน่งให้กล้องเห็นทั้งตัว';
    showRunning(true);
    keepAwake(true);
    pose.active = true;
    poseLoop();
  } catch (e) {
    stopPose();
    $('cam-msg').hidden = false;
    $('cam-msg').textContent = e && e.isCam
      ? cameraErrorText(e) + ' หรือลอง "นับจากวิดีโอ" ที่ถ่ายไว้'
      : 'โหลดโมเดลตรวจจับท่าทางไม่ได้ ต้องเปิดแอปผ่านลิงก์ https และต่ออินเทอร์เน็ต';
  } finally {
    pose.loading = false; $('cam-start').disabled = false;
  }
}

// นับจากไฟล์วิดีโอที่ถ่ายไว้ (ใช้เมื่อเปิดกล้องสดไม่ได้)
async function startVideo(file) {
  if (pose.loading) return;
  pose.loading = true;
  stopPose();
  $('cam-msg').hidden = false;
  $('cam-msg').textContent = 'กำลังโหลดโมเดลตรวจจับท่าทาง...';
  try {
    await loadLandmarker();
  } catch (e) {
    $('cam-msg').textContent = 'โหลดโมเดลไม่ได้ ต้องเปิดแอปผ่านลิงก์ https และต่ออินเทอร์เน็ต';
    pose.loading = false;
    return;
  }
  const video = $('cam-video');
  pose.url = URL.createObjectURL(file);
  video.srcObject = null; video.src = pose.url; video.muted = true;
  try { await video.play(); } catch (e) { $('cam-msg').textContent = 'เปิดวิดีโอนี้ไม่ได้ ลองไฟล์อื่น'; pose.loading = false; return; }
  pose.source = 'video';
  $('cam-stage').classList.remove('mirror');
  resetSession();
  showRunning(true);
  pose.active = true; pose.loading = false;
  poseLoop();
}

function stopPose() {
  if (pose.target) { const t = pose.target; pose.target = null; if (t.onAbort) t.onAbort(); }
  pose.active = false;
  cancelAnimationFrame(pose.raf);
  const video = $('cam-video');
  closeCamera(pose.stream, video);
  pose.stream = null;
  if (pose.url) { video.pause(); video.removeAttribute('src'); video.load(); URL.revokeObjectURL(pose.url); pose.url = null; }
  showRunning(false);
  keepAwake(false);
}

function finishPose() {
  const m = MOVES[pose.move], c = pose.counter;
  if (!c) return;
  const video = $('cam-video');
  const sec = m.jump ? Math.round(c.activeMs / 1000) : pose.source === 'video' ? Math.round(video.currentTime || 0) : Math.round((Date.now() - pose.start) / 1000);
  stopPose();
  pose.counter = null;
  // เก็บผลล่าสุดไว้เติมในหน้า Test Log
  if (!m.lib) state.lastCam = { move: pose.move, counted: m.hold ? Math.round(c.ms / 1000) : c.good, partial: m.hold ? 0 : c.partial,
    depth: m.hold ? 0 : c.avgDepth, src: pose.source === 'video' ? 'วิดีโอ' : 'กล้องสด', date: dayKey() };
  saveState();
  if (m.jump) {
    if (c.good < 1) { toast('ยังไม่พบการกระโดด จึงไม่ได้บันทึก'); renderRepStats(); return; }
    addWorkout(m.exId, Math.max(1, Math.round(sec / 60)), c.good, 'camera');
    toast(`บันทึก ${m.name} ${c.good} ครั้ง ใน ${sec} วินาที`);
    renderRepStats(); return;
  }
  if (m.hold) {
    const hs = Math.round(c.ms / 1000);
    if (hs < 5) { toast('ค้างท่าได้ไม่ถึง 5 วินาที จึงไม่ได้บันทึก'); renderRepStats(); return; }
    addWorkout(m.exId, Math.max(1, Math.round(hs / 60)), 0, 'camera', { sec: hs });
    toast(`บันทึก ${m.name} ${hs} วินาที แล้ว`);
  } else {
    if (c.good < 1) { toast(m.swing ? 'กล้องยังนับไม่ได้สักครั้ง จึงไม่ได้บันทึก' : 'ยังไม่มีครั้งที่ทำถึง 100% จึงไม่ได้บันทึก'); renderRepStats(); return; }
    addWorkout(m.exId, Math.max(1, Math.round(sec / 60)), c.good, 'camera', m.swing ? {} : { partial: c.partial, depth: c.avgDepth });
    toast(`บันทึก ${m.name} ${c.good} ครั้ง${m.swing ? '' : ` (ลึกเฉลี่ย ${c.avgDepth}%)`}`);
  }
  renderRepStats();
}


/* ============================================================
   สูตรกลางของกล้องสำหรับคลังท่า (รอบ 1: ท่าน้ำหนักตัวและดัมเบล)
   ท่าที่ขยับแบบเดียวกันใช้สูตรเดียวกัน นับ 1 ครั้งเมื่อข้อต่อขยับไป แล้วกลับ เกิน amp องศา
   ไม่ได้ตรวจว่าฟอร์มถูกหรือไม่ ท่าจาก MOVES 9 ท่าเดิมยังใช้เกณฑ์เฉพาะของตัวเอง
   ============================================================ */
// จุด 3 จุดที่ใช้วัดมุม (จุดกลางคือข้อต่อ) ของข้างซ้ายและขวา
const SWING_JOINTS = {
  elbow: [[11, 13, 15], [12, 14, 16]], arm: [[23, 11, 13], [24, 12, 14]], fly: [[12, 11, 13], [11, 12, 14]],
  knee: [[23, 25, 27], [24, 26, 28]], hip: [[11, 23, 25], [12, 24, 26]], spread: [[24, 23, 27], [23, 24, 28]],
};
const CAM_FAMILY = {
  curl: { joint: 'elbow', amp: 45, met: 3.5, howto: 'ยืนหรือนั่งหันข้างให้กล้อง ให้เห็นไหล่ ข้อศอก และข้อมือ วัดจากการงอข้อศอก',
    ids: 'Alternate_Hammer_Curl Alternate_Incline_Dumbbell_Curl Concentration_Curls Cross_Body_Hammer_Curl Dumbbell_Alternate_Bicep_Curl ' +
      'Dumbbell_Prone_Incline_Curl Flexor_Incline_Dumbbell_Curls Hammer_Curls Incline_Dumbbell_Curl Incline_Hammer_Curls Incline_Inner_Biceps_Curl ' +
      'Lying_Supine_Dumbbell_Curl One_Arm_Dumbbell_Preacher_Curl Preacher_Hammer_Dumbbell_Curl Seated_Dumbbell_Curl Seated_Dumbbell_Inner_Biceps_Curl ' +
      'Standing_Concentration_Curl Standing_Dumbbell_Reverse_Curl Standing_Inner-Biceps_Curl Standing_One-Arm_Dumbbell_Curl_Over_Incline_Bench ' +
      'Two-Arm_Dumbbell_Preacher_Curl Zottman_Curl Zottman_Preacher_Curl' },
  press: { joint: 'elbow', amp: 40, met: 3.5, howto: 'หันหน้าหรือหันข้างเข้ากล้อง ให้เห็นแขนทั้งสองข้างตลอดช่วงที่ดัน วัดจากการงอและเหยียดข้อศอก',
    ids: 'Arnold_Dumbbell_Press Close-Grip_Dumbbell_Press Cuban_Press Decline_Dumbbell_Bench_Press Dumbbell_Bench_Press Dumbbell_Bench_Press_with_Neutral_Grip ' +
      'Dumbbell_Floor_Press Dumbbell_One-Arm_Shoulder_Press Dumbbell_Shoulder_Press Hammer_Grip_Incline_DB_Bench_Press ' +
      'Incline_Dumbbell_Bench_With_Palms_Facing_In Incline_Dumbbell_Press One_Arm_Dumbbell_Bench_Press Seated_Dumbbell_Press ' +
      'See-Saw_Press_Alternating_Side_Press Standing_Alternating_Dumbbell_Press Standing_Dumbbell_Press Standing_Palm-In_One-Arm_Dumbbell_Press ' +
      'Standing_Palms-In_Dumbbell_Press' },
  tri: { joint: 'elbow', amp: 40, met: 3.5, howto: 'หันข้างให้กล้อง ให้เห็นแขนข้างที่ทำทั้งท่อน วัดจากการงอและเหยียดข้อศอก',
    ids: 'Body-Up Body_Tricep_Press Decline_Dumbbell_Triceps_Extension Dumbbell_One-Arm_Triceps_Extension Dumbbell_Tricep_Extension_-Pronated_Grip ' +
      'Lying_Dumbbell_Tricep_Extension One_Arm_Pronated_Dumbbell_Triceps_Extension One_Arm_Supinated_Dumbbell_Triceps_Extension ' +
      'Seated_Bent-Over_One-Arm_Dumbbell_Triceps_Extension Seated_Bent-Over_Two-Arm_Dumbbell_Triceps_Extension Seated_Triceps_Press ' +
      'Standing_Bent-Over_One-Arm_Dumbbell_Triceps_Extension Standing_Bent-Over_Two-Arm_Dumbbell_Triceps_Extension Standing_Dumbbell_Triceps_Extension ' +
      'Standing_One-Arm_Dumbbell_Triceps_Extension Standing_Towel_Triceps_Extension Tate_Press Tricep_Dumbbell_Kickback' },
  push: { joint: 'elbow', amp: 40, met: 3.8, howto: 'วางมือถือด้านข้าง ห่าง 2–3 เมตร ให้เห็นไหล่ ข้อศอก และข้อมือ วัดจากการงอข้อศอก',
    ids: 'Bench_Dips Clock_Push-Up Close-Grip_Push-Up_off_of_a_Dumbbell Dips_-_Triceps_Version Handstand_Push-Ups Incline_Push-Up Incline_Push-Up_Close-Grip ' +
      'Incline_Push-Up_Medium Incline_Push-Up_Reverse_Grip Incline_Push-Up_Wide Isometric_Wipers Plyo_Push-up Push-Up_Wide Push-Ups_-_Close_Triceps_Position ' +
      'Push-Ups_With_Feet_Elevated Push_Up_to_Side_Plank Pushups_Close_and_Wide_Hand_Positions Single-Arm_Push-Up' },
  row: { joint: 'elbow', amp: 35, met: 3.8, howto: 'หันข้างหรือหันหน้าเข้ากล้อง ให้เห็นแขนข้างที่ดึงตลอด วัดจากการงอข้อศอก',
    ids: 'Bent_Over_Two-Dumbbell_Row Bent_Over_Two-Dumbbell_Row_With_Palms_In Chin-Up Dumbbell_Incline_Row Dumbbell_One-Arm_Upright_Row Dumbbell_Raise ' +
      'One-Arm_Dumbbell_Row Pullups Standing_Dumbbell_Upright_Row V-Bar_Pullup Wide-Grip_Rear_Pull-Up' },
  raise: { joint: 'arm', amp: 35, met: 3.5, howto: 'ยกแขนไปด้านข้างให้หันหน้าเข้ากล้อง ยกไปด้านหน้าให้หันข้าง ให้เห็นไหล่ สะโพก และข้อศอก วัดจากมุมแขนกับลำตัว',
    ids: 'Alternating_Deltoid_Raise Bent-Arm_Dumbbell_Pullover Dumbbell_Incline_Shoulder_Raise Dumbbell_Scaption Front_Dumbbell_Raise ' +
      'Front_Incline_Dumbbell_Raise Front_Two-Dumbbell_Raise Iron_Cross One-Arm_Incline_Lateral_Raise One-Arm_Side_Laterals Power_Partials ' +
      'Seated_Side_Lateral_Raise Side_Lateral_Raise Side_Laterals_to_Front_Raise Single_Dumbbell_Raise ' +
      'Standing_Dumbbell_Straight-Arm_Front_Delt_Raise_Above_Head Straight-Arm_Dumbbell_Pullover Vertical_Swing' },
  fly: { joint: 'fly', amp: 35, met: 3.5, howto: 'วางมือถือด้านปลายเท้าหรือด้านหน้า ให้เห็นไหล่และข้อศอกทั้งสองข้าง วัดจากการกางและหุบแขน',
    ids: 'Around_The_Worlds Bent_Over_Dumbbell_Rear_Delt_Raise_With_Head_On_Bench Decline_Dumbbell_Flyes Dumbbell_Flyes ' +
      'Dumbbell_Lying_One-Arm_Rear_Lateral_Raise Dumbbell_Lying_Rear_Lateral_Raise Incline_Dumbbell_Flyes Incline_Dumbbell_Flyes_-_With_A_Twist ' +
      'Lying_One-Arm_Lateral_Raise Lying_Rear_Delt_Raise One-Arm_Flat_Bench_Dumbbell_Flye Reverse_Flyes Reverse_Flyes_With_External_Rotation ' +
      'Seated_Bent-Over_Rear_Delt_Raise' },
  knee: { joint: 'knee', amp: 40, met: 3.8, howto: 'ยืนหันข้างให้กล้อง ให้เห็นสะโพก เข่า และข้อเท้า วัดจากการงอเข่า',
    ids: 'Dumbbell_Lunges Dumbbell_Rear_Lunge Dumbbell_Squat Dumbbell_Squat_To_A_Bench Dumbbell_Step_Ups Natural_Glute_Ham_Raise Plie_Dumbbell_Squat ' +
      'Split_Squat_with_Dumbbells' },
  situp: { joint: 'hip', amp: 25, met: 3.8, howto: 'วางมือถือด้านข้าง ให้เห็นไหล่ สะโพก และเข่า วัดจากการพับสะโพก',
    ids: '3_4_Sit-Up Bottoms_Up Butt-Ups Bent-Knee_Hip_Raise Cocoons Decline_Reverse_Crunch Flat_Bench_Leg_Pull-In Flat_Bench_Lying_Leg_Raise ' +
      'Gorilla_Chin_Crunch Hanging_Leg_Raise Hanging_Pike Jackknife_Sit-Up Janda_Sit-Up Leg_Pull-In Reverse_Crunch Seated_Flat_Bench_Leg_Pull-In ' +
      'Seated_Leg_Tucks Side_Jackknife' },
  crunch: { joint: 'hip', amp: 10, met: 2.8, howto: 'วางมือถือด้านข้างใกล้พอให้เห็นไหล่ สะโพก และเข่าชัด ท่านี้ขยับน้อย ให้ทำช้า ๆ และเต็มช่วง',
    ids: 'Cross-Body_Crunch Crunch_-_Hands_Overhead Crunch_-_Legs_On_Exercise_Ball Crunches Decline_Crunch Decline_Oblique_Crunch Oblique_Crunches ' +
      'Oblique_Crunches_-_On_The_Floor Toe_Touchers Tuck_Crunch Frog_Sit-Ups Hyperextensions_With_No_Hyperextension_Bench Leg_Lift' },
  legs: { joint: 'hip', amp: 25, met: 3.8, howto: 'หันข้างให้กล้อง ให้เห็นไหล่ สะโพก และเข่าทั้งสองข้าง นับทุกครั้งที่ขยับขาแต่ละข้าง',
    ids: 'Air_Bike Dead_Bug Elbow_to_Knee Flutter_Kicks Front_Leg_Raises Groiners Rear_Leg_Raises Scissor_Kick Spider_Crawl Step-up_with_Knee_Raise Wind_Sprints' },
  hinge: { joint: 'hip', amp: 25, met: 3.8, howto: 'หันข้างให้กล้อง ให้เห็นไหล่ สะโพก และเข่า วัดจากการพับและเหยียดสะโพก',
    ids: 'Butt_Lift_Bridge Dumbbell_Clean Glute_Kickback Inchworm Single_Leg_Glute_Bridge Stiff-Legged_Dumbbell_Deadlift' },
  spread: { joint: 'spread', amp: 15, met: 2.8, howto: 'หันหน้าเข้ากล้อง ให้เห็นสะโพกและข้อเท้าทั้งสองข้าง วัดจากการกางขา',
    ids: 'Side_Leg_Raises' },
  burpee: { joint: 'hip', amp: 40, met: 8.0, howto: 'วางมือถือด้านข้าง ห่าง 3 เมตร ให้เห็นทั้งตัวทั้งตอนยืนและตอนลงพื้น',
    ids: 'Burpees' },
  punch: { joint: 'elbow', amp: 40, met: 5.5, howto: 'หันเฉียงเข้ากล้อง ให้เห็นแขนทั้งสองข้าง นับทุกหมัดที่เหยียดแขนออก',
    ids: 'Shadow_Boxing' },
  jump: { jump: true, met: 8.0, howto: 'หันหน้าเข้ากล้อง ห่าง 2–3 เมตร ให้เห็นตั้งแต่ศีรษะถึงเท้า ยืนนิ่งสักครู่ก่อนเริ่ม นับทุกครั้งที่เท้าลอยพ้นพื้นแล้วลงมา',
    ids: 'Bench_Jump Dumbbell_Seated_Box_Jump Fast_Skipping Freehand_Jump_Squat Knee_Tuck_Jump Lateral_Bound Rocket_Jump Scissors_Jump Split_Jump ' +
      'Standing_Long_Jump Double_Leg_Butt_Kick Single_Leg_Butt_Kick' },
  still: { hold: true, still: true, met: 2.3, howto: 'จัดท่าให้กล้องเห็นไหล่และสะโพก แล้วค้างไว้ จับเวลาเฉพาะช่วงที่อยู่นิ่ง ระบบบอกไม่ได้ว่ายืดถูกจุดหรือไม่',
    ids: '90_90_Hamstring All_Fours_Quad_Stretch Isometric_Chest_Squeezes Isometric_Neck_Exercise_-_Front_And_Back Isometric_Neck_Exercise_-_Sides ' +
      'Lower_Back_Curl Lying_Crossover Lying_Glute Lying_Prone_Quadriceps Overhead_Triceps Seated_Biceps Seated_Front_Deltoid Seated_Glute Side_Bridge ' +
      'Stomach_Vacuum Superman' },
  hand: { hand: true,
    ids: 'Alternate_Heel_Touchers Calf_Raise_On_A_Dumbbell Dumbbell_Lying_Pronation Dumbbell_Lying_Supination Dumbbell_Seated_One-Leg_Calf_Raise Dumbbell_Shrug ' +
      'Dumbbell_Side_Bend External_Rotation Hip_Circles_prone Knee_Circles Middle_Back_Shrug Palms-Down_Dumbbell_Wrist_Curl_Over_A_Bench ' +
      'Palms-Up_Dumbbell_Wrist_Curl_Over_A_Bench Russian_Twist Seated_Dumbbell_Palms-Down_Wrist_Curl Seated_Dumbbell_Palms-Up_Wrist_Curl ' +
      'Seated_One-Arm_Dumbbell_Palms-Down_Wrist_Curl Seated_One-Arm_Dumbbell_Palms-Up_Wrist_Curl Spell_Caster Standing_Dumbbell_Calf_Raise ' +
      'Standing_Hip_Circles Wrist_Circles' },
};
// ท่าที่ลองกับรูปตัวอย่างแล้วกล้องอ่านไม่ออกหรือเห็นการขยับไม่ถึงเกณฑ์ จะเตือนผู้ใช้ก่อนเริ่ม
const CAM_HARD = new Set((
      'Concentration_Curls Flexor_Incline_Dumbbell_Curls Lying_Supine_Dumbbell_Curl Alternate_Hammer_Curl Alternate_Incline_Dumbbell_Curl ' +
      'Cross_Body_Hammer_Curl Dumbbell_Prone_Incline_Curl Standing_One-Arm_Dumbbell_Curl_Over_Incline_Bench Two-Arm_Dumbbell_Preacher_Curl ' +
      'Close-Grip_Dumbbell_Press Cuban_Press Dumbbell_Bench_Press One_Arm_Pronated_Dumbbell_Triceps_Extension One_Arm_Supinated_Dumbbell_Triceps_Extension ' +
      'Seated_Bent-Over_Two-Arm_Dumbbell_Triceps_Extension Standing_Bent-Over_Two-Arm_Dumbbell_Triceps_Extension Body-Up Decline_Dumbbell_Triceps_Extension ' +
      'Dumbbell_Tricep_Extension_-Pronated_Grip Tate_Press Clock_Push-Up Incline_Push-Up Isometric_Wipers Push-Ups_With_Feet_Elevated Dips_-_Triceps_Version ' +
      'Handstand_Push-Ups Single-Arm_Push-Up Wide-Grip_Rear_Pull-Up Dumbbell_Incline_Row Bent-Arm_Dumbbell_Pullover One-Arm_Incline_Lateral_Raise ' +
      'Dumbbell_Incline_Shoulder_Raise Front_Incline_Dumbbell_Raise Single_Dumbbell_Raise Straight-Arm_Dumbbell_Pullover Decline_Dumbbell_Flyes ' +
      'Dumbbell_Lying_Rear_Lateral_Raise One-Arm_Flat_Bench_Dumbbell_Flye 3_4_Sit-Up Butt-Ups Janda_Sit-Up Bottoms_Up Flat_Bench_Leg_Pull-In ' +
      'Gorilla_Chin_Crunch Hanging_Leg_Raise Hanging_Pike Jackknife_Sit-Up Leg_Pull-In Crunches Tuck_Crunch Frog_Sit-Ups ' +
      'Hyperextensions_With_No_Hyperextension_Bench Crunch_-_Legs_On_Exercise_Ball Step-up_with_Knee_Raise Burpees Shadow_Boxing Side_Jackknife Crunch_-_Hands_Overhead Rear_Leg_Raises').split(' '));
const CAM_LIB = new Map();   // รหัสท่าในคลัง → ชื่อสูตร
Object.entries(CAM_FAMILY).forEach(([k, f]) => f.ids.split(' ').forEach(id => CAM_LIB.set(id, k)));
const CAM_ALT = /Alternat|Cross_Body|See-Saw|Air_Bike|Dead_Bug|Elbow_to_Knee|Flutter|Groiners|Scissor_Kick|Spider|Step-up|Wind_Sprints|Shadow/;
const LIB_PREFIX = 'lib:';
const libIdName = id => id.replace(/_/g, ' ');

// มุมแบบมีทิศทาง ข้อต่อที่เหวี่ยงผ่านแนวตรงจะไม่ถูกนับเป็นสองรอบ และชดเชยสัดส่วนภาพ (พิกัดของ MediaPipe ถูกย่อให้กว้าง 1 สูง 1 เสมอ)
function swingAngle(lms, pts, aspect) {
  const [a, b, c] = pts.map(i => ({ x: lms[i].x * aspect, y: lms[i].y }));
  const ux = a.x - b.x, uy = a.y - b.y, vx = c.x - b.x, vy = c.y - b.y;
  return Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy) * 180 / Math.PI;   // มีทิศทาง −180 ถึง 180
}
// ตัวนับแบบไป–กลับ: ไม่ต้องรู้มุมเริ่มต้น จึงใช้ได้ทั้งยืน นั่ง และนอน
// ท่าทั่วไปยึดข้างที่ครบรอบก่อน แล้วย้ายไปอีกข้างเมื่อข้างเดิมหยุดไป (เช่นสลับแขน) จึงไม่นับซ้ำสองข้าง
// ท่าสลับข้าง (alt) นับทั้งสองข้าง ถ้าครบพร้อมกันภายใน 0.5 วินาทีถือเป็นครั้งเดียว
function createSwing(m) {
  const amp = m.amp, joints = SWING_JOINTS[m.joint];
  const side = () => ({ buf: [], dir: 0, first: 0, lo: 0, hi: 0, range: 0, last: -1e9, angle: null });
  const S = [side(), side()];
  let good = 0, lastAt = -1e9, lastSide = -1, period = 0, ranges = [], angle = null;
  // คืนช่วงองศาเมื่อครบ 1 รอบ (ไปแล้วกลับ) ไม่ครบคืน 0
  function step(s, raw, now) {
    if (s.angle != null) raw += 360 * Math.round((s.angle - raw) / 360);   // ต่อค่ามุมให้เนื่องกันเมื่อข้าม ±180
    s.buf.push(raw); if (s.buf.length > 5) s.buf.shift();
    const a = [...s.buf].sort((x, y) => x - y)[s.buf.length >> 1];   // ค่ากลาง 5 เฟรม ตัดค่าที่กระโดดผิดปกติ
    s.angle = a;
    if (s.buf.length < 5) { s.lo = s.hi = a; return 0; }
    if (!s.dir) {
      s.lo = Math.min(s.lo, a); s.hi = Math.max(s.hi, a);
      if (a - s.lo >= amp) { s.dir = s.first = 1; s.hi = a; }
      else if (s.hi - a >= amp) { s.dir = s.first = -1; s.lo = a; }
      return 0;
    }
    if (s.dir > 0 ? a > s.hi : a < s.lo) { if (s.dir > 0) s.hi = a; else s.lo = a; return 0; }
    const back = s.dir > 0 ? s.hi - a : a - s.lo;
    if (back < amp * 0.7) return 0;
    const range = s.hi - s.lo, done = s.dir === s.first;
    s.dir = -s.dir;
    if (s.dir > 0) s.hi = a; else s.lo = a;
    if (!done || now - s.last < 350) return 0;
    s.last = now;
    return range;
  }
  return {
    get good() { return good; }, get partial() { return 0; }, get avgDepth() { return 0; },
    get avgRange() { return ranges.length ? Math.round(ranges.reduce((x, y) => x + y, 0) / ranges.length) : 0; },
    update(lms, now, aspect) {
      let event = null, seen = false, prog = 0;
      joints.forEach((pts, i) => {
        if (pts.some(k => !lms[k]) || pts.reduce((n, k) => n + visOf(lms[k]), 0) / 3 < 0.5) return;
        seen = true;
        const s = S[i], range = step(s, swingAngle(lms, pts, aspect || 1), now);
        const pr = !s.dir ? (s.hi - s.lo) / amp : s.dir === s.first ? 1 : 0;
        if (pr >= prog) { prog = pr; const w = Math.abs(s.angle) % 360; angle = w > 180 ? 360 - w : w; }
        if (!range) return;
        if (lastSide >= 0 && lastSide !== i) {
          if (m.alt ? now - lastAt < 500 : now - S[lastSide].last < Math.max(2500, 1.6 * period)) return;
        } else if (lastSide === i) period = now - lastAt;
        good++; lastAt = now; lastSide = i; ranges.push(range); event = 'good';
      });
      return seen ? { prog, angle, event, msg: '' } : { prog: 0, angle: null, event: null, msg: 'มองไม่เห็นข้อต่อที่ใช้วัด ขยับกล้องหรือถอยออก' };
    },
  };
}
// ตัวจับเวลาค้างท่าทั่วไป: นับเมื่อเห็นไหล่กับสะโพกและตัวอยู่นิ่ง
function createStill() {
  let ms = 0, total = 0, lastT = null, hist = [];
  return {
    get ms() { return ms; }, get total() { return total; },
    update(lms, now) {
      const dt = lastT == null ? 0 : Math.min(250, now - lastT);
      lastT = now; total += dt;
      const sd = bestSide(lms, ['shoulder', 'hip']);
      if (sideVis(lms, ['shoulder', 'hip'], sd) < 0.5) { hist = []; return { prog: 0, msg: 'มองไม่เห็นไหล่หรือสะโพก' }; }
      const a = lms[LM.shoulder[sd]], b = lms[LM.hip[sd]];
      hist.push({ t: now, sd, v: [a.x, a.y, b.x, b.y] });
      hist = hist.filter(h => now - h.t <= 1000 && h.sd === sd);
      if (now - hist[0].t < 600) return { prog: 0.5, msg: 'จัดท่าแล้วอยู่นิ่ง' };
      const size = Math.hypot(a.x - b.x, a.y - b.y) || 0.2;
      const move = Math.max(...[0, 1, 2, 3].map(i => Math.max(...hist.map(h => h.v[i])) - Math.min(...hist.map(h => h.v[i])))) / size;
      if (move > 0.25) return { prog: 0.5, msg: 'ยังขยับอยู่ ค้างให้นิ่ง' };
      ms += dt;
      return { prog: 1, msg: 'กำลังจับเวลา ค้างไว้', ok: true };
    },
  };
}
// เพิ่มท่าจากคลังเข้า MOVES เมื่อเลือกฝึก (ซ่อนจากการวนรายการ เพื่อไม่ให้ไปโผล่ในปุ่มเลือกท่าและหน้าผลทดสอบ)
function libMove(id, name) {
  const f = CAM_FAMILY[CAM_LIB.get(id)];
  if (!f || f.hand) return null;
  const key = LIB_PREFIX + id;
  const m = { name: name || libIdName(id), exId: key, lib: true, howto: f.howto, met: f.met,
    hard: CAM_HARD.has(id), alt: CAM_ALT.test(id), jump: !!f.jump, hold: !!f.hold, still: !!f.still, swing: !!f.joint, joint: f.joint, amp: f.amp, more: '' };
  Object.defineProperty(MOVES, key, { value: m, enumerable: false, configurable: true });
  return key;
}

/* ---------- เลือกท่า ---------- */
function renderMoves() {
  $('cam-moves').innerHTML = Object.entries(MOVES).map(([id, m]) =>
    `<button type="button" class="chip" data-move="${id}" aria-pressed="${id === pose.move}">${m.name}</button>`).join('');
}
function setMove(move) {
  if (!MOVES[move]) return;
  pose.move = move;
  const m = MOVES[move];
  document.querySelectorAll('#cam-moves .chip').forEach(c => c.setAttribute('aria-pressed', c.dataset.move === move));
  $('cam-howto').textContent = m.howto;
  $('cam-count-lbl').textContent = m.hold ? 'วินาที' : 'ครั้ง';
  $('cam-now').hidden = !m.lib;
  $('cam-now').innerHTML = m.lib ? `<b>${escapeHtml(m.name)}</b> <em class="lib-cam try">ทดลอง</em>` +
    (m.hard ? '<span>กล้องเห็นท่านี้ยาก อาจนับพลาด ถ้านับไม่ขึ้นลองย้ายมุมกล้อง</span>' : '') : '';
  $('cam-lablink').hidden = !!m.lib;
  $('cam-note').textContent = m.still ? 'จับเวลาเฉพาะช่วงที่อยู่นิ่ง ไม่ได้ตรวจว่าท่าถูกหรือไม่' : m.lib ? 'นับเมื่อขยับไปแล้วกลับครบหนึ่งรอบ ไม่ได้ตรวจว่าฟอร์มถูกหรือไม่' : CAM_NOTE;
  $('cam-angle-lbl').textContent = m.swing ? 'มุมข้อต่อ' : m.still ? 'อยู่นิ่ง' : m.hold ? 'ลำตัวตรง' : m.jump ? 'kcal' : 'ความลึก';
  if (pose.active) resetSession();
}
const CAM_NOTE = $('cam-note').textContent;
renderMoves(); setMove(pose.move);

$('cam-moves').addEventListener('click', ev => { const c = ev.target.closest('[data-move]'); if (c) setMove(c.dataset.move); });
$('cam-start').addEventListener('click', startPose);
$('cam-file').addEventListener('change', ev => { const f = ev.target.files[0]; ev.target.value = ''; if (f) startVideo(f); });
$('cam-flip').addEventListener('click', async () => {
  pose.facing = pose.facing === 'user' ? 'environment' : 'user';
  closeCamera(pose.stream, $('cam-video'));
  try {
    pose.stream = await openCamera($('cam-video'), pose.facing);
    $('cam-stage').classList.toggle('mirror', pose.facing === 'user');
  } catch (e) { $('cam-msg').hidden = false; $('cam-msg').textContent = cameraErrorText(e); stopPose(); }
});
$('cam-finish').addEventListener('click', finishPose);

// ออกจากหน้า Training ให้ปิดกล้อง
LEAVE_HOOKS.push(from => { if (from === 'workout') stopPose(); });

/* ============================================================
   Body Scan: ถ่ายภาพร่างกาย เก็บใน IndexedDB (ในเครื่องเท่านั้น)
   และเปรียบเทียบภาพ 2 วันเคียงกัน
   ============================================================ */

/* ---------- IndexedDB: ฐานข้อมูลเก็บภาพในเบราว์เซอร์ ---------- */
const DB_NAME = 'dailypick', DB_STORE = 'bodyscans';

function openDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 2);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(DB_STORE)) db.createObjectStore(DB_STORE, { keyPath: 'id' });
      if (!db.objectStoreNames.contains('foodmodel')) db.createObjectStore('foodmodel', { keyPath: 'name' });   // ไฟล์โมเดลอาหาร
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function dbAll() {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const req = db.transaction(DB_STORE).objectStore(DB_STORE).getAll();
    req.onsuccess = () => resolve(req.result.sort((a, b) => a.id - b.id));
    req.onerror = () => reject(req.error);
  });
}
async function dbPut(item) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(DB_STORE, 'readwrite');
    tx.objectStore(DB_STORE).put(item);
    tx.oncomplete = resolve; tx.onerror = () => reject(tx.error);
  });
}
async function dbDelete(id) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(DB_STORE, 'readwrite');
    tx.objectStore(DB_STORE).delete(id);
    tx.oncomplete = resolve; tx.onerror = () => reject(tx.error);
  });
}

/* ---------- ย่อภาพก่อนเก็บ (ด้านยาวสุด 900 px) ---------- */
function toJpegBlob(source, sw, sh, mirror) {
  const scale = Math.min(1, 900 / Math.max(sw, sh));
  const c = document.createElement('canvas');
  c.width = Math.round(sw * scale); c.height = Math.round(sh * scale);
  const ctx = c.getContext('2d');
  if (mirror) { ctx.translate(c.width, 0); ctx.scale(-1, 1); }
  ctx.drawImage(source, 0, 0, c.width, c.height);
  return new Promise(res => c.toBlob(res, 'image/jpeg', 0.85));
}
function fileToImage(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

let bs = { stream: null, items: [], urls: {} };

function urlOf(item) {
  if (!bs.urls[item.id]) bs.urls[item.id] = URL.createObjectURL(item.blob);
  return bs.urls[item.id];
}

async function saveScan(blob) {
  const id = Date.now();
  await dbPut({ id, date: dayKey(), blob });
  // ได้ XP ครั้งแรกของวันเท่านั้น
  const key = 'body:' + dayKey();
  if (!state.claimed[key]) { state.claimed[key] = true; addXp(15, 'จาก Body Scan'); saveState(); }
  else toast('บันทึกภาพแล้ว');
  await loadScans();
}

async function loadScans() {
  try { bs.items = await dbAll(); } catch (e) { bs.items = []; $('bs-msg').textContent = 'เบราว์เซอร์นี้เก็บภาพไม่ได้ (อาจเป็นโหมดไม่ระบุตัวตน)'; }
  drawScans();
}

function drawScans() {
  const items = bs.items;
  const opts = items.map((it, i) => `<option value="${it.id}">ภาพที่ ${i + 1} · ${thaiDate(it.date)}</option>`).join('');
  const a = $('bs-a'), b = $('bs-b');
  const keepA = a.value, keepB = b.value;
  a.innerHTML = opts; b.innerHTML = opts;
  if (items.length) {
    // มีภาพเพิ่มหรือลด: ตั้งเป็นภาพแรกกับภาพล่าสุด ไม่งั้นคงค่าที่ผู้ใช้เลือกไว้
    const changed = bs.lastCount !== items.length;
    a.value = !changed && items.some(i => String(i.id) === keepA) ? keepA : items[0].id;
    b.value = !changed && items.some(i => String(i.id) === keepB) ? keepB : items[items.length - 1].id;
  }
  bs.lastCount = items.length;
  drawCompare();
  $('bs-gallery').innerHTML = items.length
    ? items.slice().reverse().map(it => `<figure><img src="${urlOf(it)}" alt="ภาพวันที่ ${thaiDate(it.date)}"><figcaption>${thaiDate(it.date)}<button type="button" class="del" data-bsdel="${it.id}">ลบ</button></figcaption></figure>`).join('')
    : '<p class="note">ยังไม่มีภาพ ถ่ายภาพแรกเพื่อเริ่มเปรียบเทียบ</p>';
  // ภาพล่าสุดจาง ๆ ช่วยจัดท่าให้ตรงกับครั้งก่อน
  const last = items[items.length - 1];
  const ghost = $('bs-ghost');
  if (last && $('bs-ghost-on').checked && bs.stream) { ghost.src = urlOf(last); ghost.hidden = false; } else ghost.hidden = true;
}

function drawCompare() {
  const A = bs.items.find(i => String(i.id) === $('bs-a').value);
  const B = bs.items.find(i => String(i.id) === $('bs-b').value);
  if (!A || !B || bs.items.length < 2) {
    $('bs-compare').innerHTML = '<p class="note">ต้องมีภาพอย่างน้อย 2 ภาพจึงเปรียบเทียบได้</p>';
    return;
  }
  const days = Math.round((fromKey(B.date) - fromKey(A.date)) / 86400000);
  $('bs-compare').innerHTML =
    `<figure><img src="${urlOf(A)}" alt="ภาพก่อน"><figcaption>ก่อน · ${thaiDate(A.date)}</figcaption></figure>` +
    `<figure><img src="${urlOf(B)}" alt="ภาพหลัง"><figcaption>หลัง · ${thaiDate(B.date)}</figcaption></figure>` +
    `<p class="note span2">ห่างกัน ${Math.abs(days)} วัน</p>`;
}

function renderBody() {
  $('bs-consent').hidden = !!state.bodyConsent;
  $('bs-main').hidden = !state.bodyConsent;
}

async function startBodyCam() {
  try {
    bs.stream = await openCamera($('bs-video'), 'user');
    $('view-body').querySelector('.stage').classList.add('mirror');
    $('bs-msg').hidden = true; $('bs-shot').hidden = false; $('bs-cam').hidden = true;
    drawScans();
  } catch (e) { $('bs-msg').hidden = false; $('bs-msg').textContent = 'เปิดกล้องสดไม่ได้ กดปุ่ม ถ่ายรูป หรือ เลือกรูป แทนได้เลย'; $('bs-cam').hidden = true; }
}
function stopBodyCam() {
  closeCamera(bs.stream, $('bs-video')); bs.stream = null;
  $('bs-shot').hidden = true; $('bs-cam').hidden = false; $('bs-ghost').hidden = true;
  $('view-body').querySelector('.stage').classList.remove('mirror');
}

$('bs-agree').addEventListener('click', () => { state.bodyConsent = true; saveState(); renderBody(); loadScans(); });
$('bs-cam').addEventListener('click', startBodyCam);
$('bs-shot').addEventListener('click', async () => {
  const v = $('bs-video');
  const blob = await toJpegBlob(v, v.videoWidth, v.videoHeight, true);
  stopBodyCam();
  $('bs-msg').hidden = false; $('bs-msg').textContent = 'บันทึกภาพแล้ว';
  await saveScan(blob);
});
async function onBodyFile(ev) {
  const f = ev.target.files[0];
  if (!f) return;
  try {
    const img = await fileToImage(f);
    await saveScan(await toJpegBlob(img, img.naturalWidth, img.naturalHeight, false));
  } catch (e) { toast('เปิดรูปนี้ไม่ได้ ลองเลือกรูปอื่น'); }
  ev.target.value = '';
}
$('bs-file').addEventListener('change', onBodyFile);
$('bs-capture').addEventListener('change', onBodyFile);
$('bs-ghost-on').addEventListener('change', drawScans);
$('bs-a').addEventListener('change', drawCompare);
$('bs-b').addEventListener('change', drawCompare);
document.addEventListener('click', async ev => {
  const b = ev.target.closest('[data-bsdel]');
  if (!b) return;
  await dbDelete(Number(b.dataset.bsdel));
  toast('ลบภาพแล้ว');
  await loadScans();
});

let bodyLoaded = false;
HOOKS.push(() => {
  renderBody();
  if (currentView === 'body' && state.bodyConsent && !bodyLoaded) { bodyLoaded = true; loadScans(); }
});
LEAVE_HOOKS.push(from => { if (from === 'body') stopBodyCam(); });

/* ============================================================
   โภชนาการ: คำนวณโปรตีนต่อวันจากน้ำหนักและอายุ
   อายุต่ำกว่า 18 ปี: 1.2–1.5 ก./กก./วัน (แนวทางสำหรับนักกีฬาวัยรุ่น)
   อายุ 18 ปีขึ้นไปที่ออกกำลังกาย: 1.4–2.0 ก./กก./วัน (ISSN, 2017)
   ต่อมื้อ: แบ่ง 3–4 มื้อ ห่างกันประมาณ 3–4 ชั่วโมง
   ============================================================ */
function proteinRange(weight, age) {
  const [lo, hi] = age < 18 ? [1.2, 1.5] : [1.4, 2.0];
  return { lo, hi, gLo: Math.round(weight * lo), gHi: Math.round(weight * hi) };
}
function renderNutrition() {
  const p = state.profile;
  if (!p) return;
  const r = proteinRange(p.weight, p.age);
  $('nu-w').textContent = p.weight;
  $('nu-range').textContent = `${r.gLo}–${r.gHi} กรัม`;
  $('nu-meal').textContent = `แบ่งกิน 3–4 มื้อ มื้อละประมาณ ${Math.round(r.gLo / 4)}–${Math.round(r.gHi / 3)} กรัม`;
  $('nu-basis').textContent = p.age < 18
    ? `คิดจาก ${r.lo}–${r.hi} กรัมต่อน้ำหนักตัว 1 กก. ซึ่งเป็นช่วงที่แนะนำสำหรับวัยรุ่นที่ออกกำลังกาย (อายุ ${p.age} ปี)`
    : `คิดจาก ${r.lo}–${r.hi} กรัมต่อน้ำหนักตัว 1 กก. ซึ่งเป็นช่วงที่แนะนำสำหรับผู้ที่ออกกำลังกายสม่ำเสมอ`;
}
// ปุ่มท่าฝึกในหน้าโภชนาการ: ไปหน้าฝึก โหมดกล้อง พร้อมเลือกท่าให้
document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-train]');
  if (!b) return;
  trainingMode = 'camera';
  setMove(b.dataset.train);
  location.hash = 'workout';
});

/* ---------- คู่มือ: ตารางที่ดึงจากค่าในแอปจริง จะได้ไม่ต้องแก้สองที่ ---------- */
function renderGuide() {
  if ($('gd-moves').rows.length) return;
  $('gd-moves').innerHTML = '<tr><th>ท่า</th><th>วิธีวางกล้องและสิ่งที่วัด</th></tr>' +
    Object.values(MOVES).map(m => `<tr><td>${m.name}</td><td class="wrap">${m.howto}</td></tr>`).join('');
  $('gd-stats').innerHTML = '<tr><th>ค่า</th><th>คำนวณจาก</th></tr>' +
    STATS.map(s => `<tr><td>${s.id} ${s.name}</td><td class="wrap">${s.rule}</td></tr>`).join('');
  $('gd-ranks').innerHTML = '<tr><th>แรงก์</th><th>เลเวล</th></tr>' +
    [['E', '1–4'], ['D', '5–9'], ['C', '10–14'], ['B', '15–19'], ['A', '20–29'], ['S', '30 ขึ้นไป']].map(([r, l]) => `<tr><td>${r}</td><td>${l}</td></tr>`).join('');
}
HOOKS.push(() => { if (currentView === 'nutrition') renderNutrition(); if (currentView === 'guide') renderGuide(); });

/* ---------- นับถอยหลังถึงเวลารีเซ็ตภารกิจประจำวัน (เที่ยงคืน) ---------- */
let resetDay = dayKey();
function drawReset() {
  const n = new Date();
  const end = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1);
  const sec = Math.max(0, Math.floor((end - n) / 1000));
  const pad = x => String(x).padStart(2, '0');
  const txt = `${pad(Math.floor(sec / 3600))}:${pad(Math.floor(sec % 3600 / 60))}:${pad(sec % 60)}`;
  const hr = document.getElementById('home-reset'); if (hr) hr.textContent = txt;
  const r = document.getElementById('sh-reset'); if (r) r.textContent = txt;
}
setInterval(() => {
  if (dayKey() !== resetDay) { resetDay = dayKey(); render(); }   // ข้ามวัน: รีเซ็ตภารกิจบนหน้าจอ
  else drawReset();
}, 1000);

/* ============================================================
   ร้านค้า (ของตกแต่งเท่านั้น): ใช้ Gold (ได้ครึ่งหนึ่งของ XP)
   แถว: Daily Shop (สุ่มใหม่ทุกวัน ลด 30%) / มาแรง / ขายดี / อีเวนต์ตามเทศกาล / ฉายา / ธีมสี
   ============================================================ */

// อีเวนต์ตามเทศกาล: แก้ชื่อ วันเริ่ม และวันจบได้ที่นี่
const EVENT = {
  id: 'xmas', name: 'เทศกาลคริสต์มาส', title: 'WINTER FEST',
  sub: 'หิมะแรกมาถึงแล้ว ของตกแต่งรุ่นพิเศษมีขายช่วงเทศกาลเท่านั้น',
  start: '2026-11-15', end: '2026-12-31',
};
function eventActive() { const t = dayKey(); return t >= EVENT.start && t <= EVENT.end; }
function eventDaysLeft() { return Math.max(0, Math.round((fromKey(EVENT.end) - fromKey(dayKey())) / 86400000) + 1); }

/* ---------- ตัวช่วยวาด SVG (พิกัด 0–120 จุดศูนย์กลาง 60,60 รูปโปรไฟล์รัศมีประมาณ 43) ---------- */
const DC = 60;
let decoUid = 0;
const f1 = v => v.toFixed(1);
const tr = (x, y, deg = 0, sc = 1) => `transform="translate(${f1(x)},${f1(y)}) rotate(${Math.round(deg)}) scale(${sc})"`;
const polar = (r, deg) => [DC + r * Math.cos(deg * Math.PI / 180), DC + r * Math.sin(deg * Math.PI / 180)];
function around(n, r, f, off = -90) { let s = ''; for (let i = 0; i < n; i++) { const d = off + i * 360 / n; const [x, y] = polar(r, d); s += f(x, y, d, i); } return s; }
function along(n, r, a0, a1, f) { let s = ''; for (let i = 0; i < n; i++) { const d = a0 + (a1 - a0) * i / (n - 1); const [x, y] = polar(r, d); s += f(x, y, d, i); } return s; }
function arc(r, a0, a1) { const p = a => polar(r, a).map(f1).join(','); return `M${p(a0)} A${r},${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${p(a1)}`; }
function wavy(r, amp, k, ph = 0) { let d = ''; for (let i = 0; i <= 180; i++) { const a = i / 180 * 2 * Math.PI, rr = r + amp * Math.sin(k * a + ph); d += (i ? 'L' : 'M') + f1(DC + rr * Math.cos(a)) + ',' + f1(DC + rr * Math.sin(a)); } return d + 'Z'; }
const ring = (r, color, w = 2, extra = '') => `<circle cx="60" cy="60" r="${r}" fill="none" stroke="${color}" stroke-width="${w}" ${extra}/>`;
const grad = (id, stops, x2 = 1, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map((c, i) => `<stop offset="${i / (stops.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const FLAME = 'M0,-11 C5,-4 6,3 0,6 C-6,3 -5,-4 0,-11Z';
const star4 = s => `M0,${-s} L${f1(s * .28)},${f1(-s * .28)} L${s},0 L${f1(s * .28)},${f1(s * .28)} L0,${s} L${f1(-s * .28)},${f1(s * .28)} L${-s},0 L${f1(-s * .28)},${f1(-s * .28)}Z`;
const HEART = 'M0,4 C-8,-2 -6,-9 0,-5 C6,-9 8,-2 0,4Z';
const flower = (x, y, s, c) => `<g ${tr(x, y, 0, s)}>${[0, 72, 144, 216, 288].map(r => `<ellipse cx="0" cy="-4.4" rx="3" ry="4.6" fill="${c}" transform="rotate(${r})"/>`).join('')}<circle r="1.8" fill="#FFD54F"/></g>`;
const flake = (x, y, s) => `<g ${tr(x, y, 0, s)} stroke="#E3F2FD" stroke-width="1.3" stroke-linecap="round">${[0, 60, 120].map(r => `<g transform="rotate(${r})"><line x1="0" y1="-6" x2="0" y2="6"/><line x1="0" y1="-4" x2="-2" y2="-6"/><line x1="0" y1="-4" x2="2" y2="-6"/><line x1="0" y1="4" x2="-2" y2="6"/><line x1="0" y1="4" x2="2" y2="6"/></g>`).join('')}</g>`;
const giftBox = (x, y, w, c, rc) => `<g ${tr(x, y)}><rect x="${-w / 2}" y="${-w / 2}" width="${w}" height="${w}" rx="2" fill="${c}"/><rect x="-1.5" y="${-w / 2}" width="3" height="${w}" fill="${rc}"/><rect x="${-w / 2}" y="-1.5" width="${w}" height="3" fill="${rc}"/><path d="M0,${-w / 2} C-6,${-w / 2 - 7} -8,${-w / 2 - 1} 0,${-w / 2} C8,${-w / 2 - 1} 6,${-w / 2 - 7} 0,${-w / 2}Z" fill="${rc}"/></g>`;

/* ---------- ของตกแต่งรูปโปรไฟล์ (ออกแบบเอง) ---------- */
const DECOS = [
  { id: 'flame', name: 'วงไฟผู้กล้า', desc: 'เผาผลาญทุกแคลอรีที่ขวางหน้า', price: 200,
    svg: u => `<defs>${grad(u, ['#FFE082', '#FF8F00', '#D84315'])}</defs><path d="${arc(48, -70, 230)}" stroke="url(#${u})" stroke-width="5" fill="none" stroke-linecap="round"/>` +
      along(8, 51, -60, 220, (x, y, d, i) => `<path d="${FLAME}" fill="url(#${u})" ${tr(x, y, d + 90, 0.7 + (i % 3) * 0.2)}/>`) },
  { id: 'shadow', name: 'เงามืด', desc: 'พลังจากเงาที่ซ่อนอยู่ในตัวคุณ', price: 400,
    svg: () => `<g class="dspin">${ring(49, '#B388FF', 2.5, 'stroke-dasharray="10 6"')}</g>${ring(54, '#7C4DFF', 1, 'opacity=".6"')}` +
      around(5, 54, (x, y) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="5" fill="#7C4DFF" opacity=".35"/><circle cx="${f1(x)}" cy="${f1(y)}" r="2.6" fill="#E1D0FF"/>`) },
  { id: 'crown', name: 'มงกุฎราชันย์', desc: 'สำหรับผู้ที่ขึ้นถึงแรงก์ D แล้ว', price: 800,
    need: () => levelInfo(state.xp).level >= 5, needText: 'ต้องถึง Lv.5 (แรงก์ D)',
    svg: u => `<defs>${grad(u, ['#FFF59D', '#FFC107', '#FF8F00'])}</defs>${ring(48, `url(#${u})`, 4)}` +
      `<g transform="translate(60,13)"><path d="M-16,7 L-16,-5 L-8,1 L0,-11 L8,1 L16,-5 L16,7Z" fill="url(#${u})" stroke="#8D6E00" stroke-width="1"/>` +
      `<circle cx="0" cy="-11" r="2.4" fill="#E53935"/><circle cx="-16" cy="-5" r="1.9" fill="#42A5F5"/><circle cx="16" cy="-5" r="1.9" fill="#42A5F5"/><circle cx="0" cy="2" r="2.2" fill="#E53935"/></g>` },
  { id: 'lightning', name: 'สายฟ้าฟาด', desc: 'เร็วจนกล้องจับภาพแทบไม่ทัน', price: 350,
    svg: () => ring(48, '#4FC3F7', 2, 'opacity=".7"') +
      around(4, 51, (x, y, d) => `<path d="M-3,-14 L4,-3 L-1,-2 L3,12 L-5,0 L0,-1Z" fill="#E1F5FE" stroke="#29B6F6" stroke-width="1.2" ${tr(x, y, d + 110)}/>`, -45) +
      around(12, 55, (x, y) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="1.2" fill="#B3E5FC"/>`) },
  { id: 'sakura', name: 'ซากุระบาน', desc: 'ผลิบานทุกครั้งที่ไม่ยอมแพ้', price: 300,
    svg: () => `<path d="${arc(49, 120, 330)}" stroke="#6D4C41" stroke-width="2.5" fill="none" stroke-linecap="round"/>` +
      along(6, 49, 130, 320, (x, y, d, i) => flower(x, y, i % 2 ? 0.9 : 1.2, i % 2 ? '#F8BBD0' : '#F48FB1')) },
  { id: 'ocean', name: 'คลื่นทะเล', desc: 'สดชื่นเหมือนว่ายน้ำตอนเช้า', price: 250,
    svg: () => `<path d="${wavy(49, 2.5, 10)}" stroke="#29B6F6" stroke-width="3" fill="none"/><path d="${wavy(54, 2, 10, Math.PI)}" stroke="#81D4FA" stroke-width="2" fill="none" opacity=".7"/>` +
      around(6, 57, (x, y, d, i) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${1.4 + (i % 3) * .6}" fill="none" stroke="#B3E5FC" stroke-width="1"/>`, -60) },
  { id: 'stars', name: 'ดาวโคจร', desc: 'หมุนรอบตัวคุณเหมือนดาวเคราะห์', price: 300,
    svg: () => ring(50, '#FFF59D', 1, 'opacity=".5" stroke-dasharray="2 4"') +
      `<g class="dspin slow">${around(8, 50, (x, y, d, i) => `<path d="${star4(i % 2 ? 3 : 5.5)}" fill="${i % 3 ? '#FFF59D' : '#FFFFFF'}" ${tr(x, y)}/>`)}</g>` },
  { id: 'vine', name: 'เถาวัลย์พงไพร', desc: 'เติบโตอย่างช้า ๆ แต่ไม่เคยหยุด', price: 250,
    svg: () => `<path d="${wavy(48, 2, 6)}" stroke="#558B2F" stroke-width="2.5" fill="none"/>` +
      around(12, 49, (x, y, d, i) => `<ellipse rx="2.6" ry="6" fill="${i % 2 ? '#7CB342' : '#9CCC65'}" ${tr(x, y, d + (i % 2 ? 40 : -40))}/>`) },
  { id: 'crystal', name: 'คริสตัลน้ำแข็ง', desc: 'เย็นเฉียบ แต่ใจยังร้อนแรง', price: 450,
    svg: () => ring(46, '#26C6DA', 1, 'opacity=".5"') +
      around(12, 51, (x, y, d, i) => `<path d="M0,-${i % 2 ? 6 : 9} L3.5,0 L0,${i % 2 ? 6 : 9} L-3.5,0Z" fill="${i % 2 ? '#4DD0E1' : '#80DEEA'}" stroke="#E0F7FA" stroke-width=".8" ${tr(x, y, d + 90)}/>`) },
  { id: 'halo', name: 'วงแหวนแสง', desc: 'ส่องสว่างทุกวันที่ออกกำลังกาย', price: 350,
    svg: () => `<ellipse cx="60" cy="12" rx="24" ry="6.5" fill="none" stroke="#FFD54F" stroke-width="7" opacity=".3"/><ellipse cx="60" cy="12" rx="24" ry="6.5" fill="none" stroke="#FFF8E1" stroke-width="3"/>` +
      ring(49, '#FFE082', 1.2, 'opacity=".6"') + [[22, 40, 4], [100, 46, 3], [96, 92, 4.5], [24, 90, 3]].map(([x, y, s]) => `<path d="${star4(s)}" fill="#FFF8E1" ${tr(x, y)}/>`).join('') },
  { id: 'dumbbell', name: 'ดัมเบลทองคำ', desc: 'ของรางวัลสำหรับสายยกเหล็ก', price: 400,
    svg: u => `<defs>${grad(u, ['#FFF59D', '#FFB300'])}</defs>${ring(48, `url(#${u})`, 2.5)}<g transform="translate(93,93) rotate(-45)"><rect x="-14" y="-1.8" width="28" height="3.6" rx="1.8" fill="#CFD8DC"/>` +
      `<rect x="-15" y="-8" width="5" height="16" rx="1.5" fill="url(#${u})"/><rect x="-20" y="-6" width="4" height="12" rx="1.5" fill="url(#${u})"/><rect x="10" y="-8" width="5" height="16" rx="1.5" fill="url(#${u})"/><rect x="16" y="-6" width="4" height="12" rx="1.5" fill="url(#${u})"/></g>` },
  { id: 'medal', name: 'เหรียญแชมป์', desc: 'ได้มาด้วยหยาดเหงื่อล้วน ๆ', price: 300,
    svg: u => `<defs>${grad(u, ['#FFF59D', '#FFB300'])}</defs><path d="${arc(48, 190, 350)}" stroke="#E53935" stroke-width="4" fill="none"/><path d="${arc(48, 190, 350)}" stroke="#1E88E5" stroke-width="1.5" fill="none"/>` +
      `<g transform="translate(26,94)"><path d="M-6,-16 L0,-6 L6,-16" stroke="#E53935" stroke-width="4" fill="none"/><circle r="10" fill="url(#${u})" stroke="#8D6E00"/><circle r="6.5" fill="#FFB300"/><path d="${star4(4.5)}" fill="#FFF8E1"/></g>` },
  { id: 'heartbeat', name: 'ชีพจรนักสู้', desc: 'หัวใจเต้นแรงทุกครั้งที่ออกกำลัง', price: 350,
    svg: () => { let d = ''; const sp = [0, 0, -3, -3, 9, 9, -6, -6, 2, 0];
      for (let deg = 0; deg <= 360; deg++) { const l = deg % 90; const r = 49 + (l < 10 ? sp[l] : 0); const [x, y] = polar(r, deg - 90); d += (deg ? 'L' : 'M') + f1(x) + ',' + f1(y); }
      return `<path d="${d}" stroke="#FF4D6D" stroke-width="2" fill="none" stroke-linejoin="round"/><path d="${HEART}" fill="#FF4D6D" ${tr(60, 9, 0, 1.4)}/>`; } },
  { id: 'neon', name: 'นีออนไซเบอร์', desc: 'ระบบอัปเกรดเป็นเวอร์ชันล่าสุด', price: 450,
    svg: () => `<g class="dspin">${[0, 1, 2, 3, 4, 5].map(i => `<path d="${arc(49, i * 60 + 6, i * 60 + 50)}" stroke="${i % 2 ? '#FF4FD8' : '#4CC9FF'}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`).join('')}</g>` +
      ring(55, '#4CC9FF', .8, 'opacity=".5" stroke-dasharray="1 5"') },
  { id: 'moon', name: 'จันทร์เสี้ยว', desc: 'สำหรับนักล่ายามค่ำคืน', price: 250,
    svg: () => ring(48, '#9FA8DA', 1.5, 'opacity=".7"') + `<path d="M0,-12 A12,12 0 1,0 0,12 A9,12 0 1,1 0,-12Z" fill="#FFF59D" ${tr(24, 22, 30)}/>` +
      along(5, 53, 10, 160, (x, y, d, i) => `<path d="${star4(i % 2 ? 2.2 : 3.4)}" fill="#E8EAF6" ${tr(x, y)}/>`) },
  { id: 'sun', name: 'ตะวันรุ่ง', desc: 'พลังงานเต็มเปี่ยมตั้งแต่เช้า', price: 300,
    svg: () => ring(48, '#FFCA28', 3) + around(16, 53, (x, y, d, i) => `<path d="M0,-6 L2.6,1 L-2.6,1Z" fill="${i % 2 ? '#FFB300' : '#FFD54F'}" ${tr(x, y, d + 90)}/>`) },
  // ----- อีเวนต์คริสต์มาส -----
  { id: 'wreath', name: 'พวงหรีดคริสต์มาส', desc: 'ประดับหัวใจให้อบอุ่นในฤดูหนาว', price: 400, event: true,
    svg: () => around(36, 49, (x, y, d, i) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${i % 3 ? 4.2 : 5}" fill="${['#2E7D32', '#388E3C', '#1B5E20'][i % 3]}"/>`) +
      around(9, 51, (x, y) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="2" fill="#E53935"/>`, -70) +
      `<g transform="translate(60,107)"><path d="M0,0 L-12,-7 L-12,7Z" fill="#D32F2F"/><path d="M0,0 L12,-7 L12,7Z" fill="#D32F2F"/><path d="M-2,1 L-7,11 M2,1 L7,11" stroke="#C62828" stroke-width="3"/><circle r="3" fill="#B71C1C"/></g>` },
  { id: 'snow', name: 'เกล็ดหิมะ', desc: 'หิมะแรกของฤดูหนาวมาเยือน', price: 300, event: true,
    svg: () => ring(49, '#E3F2FD', 1.2, 'opacity=".6" stroke-dasharray="1 4"') + `<g class="dspin slow">${around(8, 51, (x, y, d, i) => flake(x, y, i % 2 ? .65 : 1))}</g>` },
  { id: 'lights', name: 'ไฟประดับ', desc: 'ส่องประกายไปกับเพลงคริสต์มาส', price: 350, event: true,
    svg: () => `<path d="${wavy(50, 2, 8)}" stroke="#1B5E20" stroke-width="1.5" fill="none"/>` +
      around(16, 50, (x, y, d, i) => `<ellipse rx="2.6" ry="4" fill="${['#FF5252', '#FFD740', '#69F0AE', '#40C4FF'][i % 4]}" class="tw tw${i % 3}" ${tr(x, y, d + 90)}/>`) },
  { id: 'santa', name: 'หมวกซานต้า', desc: 'โฮ่ โฮ่ โฮ่! ถึงเวลาแจกของขวัญ', price: 450, event: true,
    svg: () => ring(48, '#EF9A9A', 1.5, 'opacity=".5"') + `<g transform="translate(76,22) rotate(22)"><path d="M-18,6 Q-12,-18 8,-20 Q22,-18 24,-6 L14,6Z" fill="#D32F2F"/>` +
      `<rect x="-22" y="3" width="40" height="9" rx="4.5" fill="#FAFAFA"/><circle cx="24" cy="-6" r="5" fill="#FAFAFA"/></g>` },
  { id: 'candy', name: 'ลูกกวาดลายทาง', desc: 'หวานนะ แต่ไม่นับแคลอรี', price: 300, event: true,
    svg: () => ring(49, '#FAFAFA', 5) + `<g class="dspin slow">${ring(49, '#E53935', 5, 'stroke-dasharray="6 6"')}</g>` +
      `<g transform="translate(95,88) rotate(20)"><path d="M0,14 L0,-6 A6,6 0 0,1 12,-6" stroke="#FAFAFA" stroke-width="4.5" fill="none" stroke-linecap="round"/><path d="M0,14 L0,-6 A6,6 0 0,1 12,-6" stroke="#E53935" stroke-width="4.5" fill="none" stroke-dasharray="3 3"/></g>` },
  { id: 'gift', name: 'กองของขวัญ', desc: 'ลองเดาดูว่าข้างในคืออะไร', price: 500, event: true,
    svg: () => ring(48, '#FFD54F', 1.2, 'stroke-dasharray="3 3"') + giftBox(22, 98, 16, '#D32F2F', '#FFD54F') + giftBox(38, 106, 11, '#2E7D32', '#FAFAFA') + giftBox(98, 98, 14, '#1E88E5', '#FAFAFA') },
];
const decoOf = id => DECOS.find(d => d.id === id);
function decoSvg(id) {
  const d = decoOf(id);
  if (!d) return '';
  return `<svg viewBox="0 0 120 120" aria-hidden="true">${d.svg('dg' + (++decoUid))}</svg>`;
}

const SHOP_TITLES = [
  { id: 't1', name: 'ผู้ตื่นรู้', price: 100, desc: 'ฉายาแรกของผู้เริ่มต้น' },
  { id: 't2', name: 'นักล่าแห่งรุ่งอรุณ', price: 300, desc: 'สำหรับคนที่ออกกำลังกายสม่ำเสมอ' },
  { id: 't3', name: 'ผู้ไม่ยอมแพ้', price: 500, desc: 'ปลดล็อกเมื่อมีสตรีค 7 วัน', need: () => streak() >= 7, needText: 'ต้องมีสตรีค 7 วัน' },
  { id: 't4', name: 'ราชันย์แห่งสนาม', price: 1000, desc: 'ปลดล็อกเมื่อถึงแรงก์ C', need: () => levelInfo(state.xp).level >= 10, needText: 'ต้องถึง Lv.10 (แรงก์ C)' },
  { id: 'tx', name: 'ผู้มาเยือนจากขั้วโลกเหนือ', price: 350, desc: 'ฉายาพิเศษช่วงเทศกาลคริสต์มาส', event: true },
];
const SHOP_THEMES = [
  { id: 'blue', name: 'ฟ้าระบบ', price: 0, color: '#4CC9FF', desc: 'ธีมเริ่มต้นของระบบ' },
  { id: 'purple', name: 'ม่วงเงา', price: 300, color: '#B388FF', desc: 'ลึกลับและสงบนิ่ง' },
  { id: 'red', name: 'แดงประตูมิติ', price: 300, color: '#FF5C7A', desc: 'ร้อนแรงพร้อมลุย' },
  { id: 'gold', name: 'ทองราชันย์', price: 600, color: '#FFC83D', desc: 'หรูหราสมฐานะ' },
];
// แถวคัดสรร (แอปไม่มีเซิร์ฟเวอร์นับยอดขายจริง จึงกำหนดรายการไว้เอง)
const TRENDING = ['neon', 'lightning', 'heartbeat', 'sakura', 'halo'];
const BESTSELLER = ['flame', 'stars', 'dumbbell', 'crown', 'vine'];
const DAILY_COUNT = 5, DAILY_OFF = 0.3;

// สุ่มรายการ Daily Shop แบบเดิมทั้งวัน (ใช้วันที่เป็นค่าเริ่มสุ่ม)
function dailyKeys(key = dayKey()) {
  let h = 2166136261;
  for (const c of 'dp' + key) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  const rnd = () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return (h >>> 0) / 4294967296; };
  const pool = DECOS.filter(d => !d.event && !d.need).map(d => 'deco:' + d.id)
    .concat(BANNERS.filter(b => !b.event).map(b => 'banner:' + b.id), EFFECTS.filter(e => !e.event).map(e => 'effect:' + e.id));
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  return pool.slice(0, DAILY_COUNT);
}

/* ---------- ข้อมูลสินค้าแบบรวม (deco / title / theme) ---------- */
const KIND = {
  deco: { find: id => decoOf(id), own: 'frame_', field: 'frame', label: 'ของตกแต่งรูปโปรไฟล์', buy: '' },
  title: { find: id => SHOP_TITLES.find(t => t.id === id), own: '', field: 'title', label: 'ฉายา', buy: 'ฉายา ' },
  theme: { find: id => SHOP_THEMES.find(t => t.id === id), own: 'theme_', field: 'accent', label: 'ธีมสี', buy: 'ธีม' },
  banner: { find: id => bannerOf(id), own: 'banner_', field: 'banner', label: 'แบนเนอร์โปรไฟล์', buy: 'แบนเนอร์ ' },
  effect: { find: id => effectOf(id), own: 'effect_', field: 'effect', label: 'เอฟเฟกต์โปรไฟล์', buy: 'เอฟเฟกต์ ' },
};
function shopItem(key) {
  const [kind, id] = key.split(':');
  const K = KIND[kind];
  const src = K && K.find(id);
  if (!src) return null;
  const ownKey = K.own + id;
  const owned = (kind === 'theme' && src.price === 0) || state.owned.includes(ownKey);
  const using = kind === 'theme' ? (state.accent || 'blue') === id : state[K.field] === id;
  const daily = dailyKeys().includes(key);
  const basePrice = src.price;
  const price = daily ? Math.round(src.price * (1 - DAILY_OFF) / 10) * 10 : src.price;
  const locked = !!(src.need && !src.need());
  const expired = !!(src.event && !eventActive());
  return Object.assign({}, src, { key, kind, id, ownKey, owned, using, daily, basePrice, price, locked, expired });
}

// การ์ดโปรไฟล์ขนาดย่อ ใช้แสดงตัวอย่างแบนเนอร์และเอฟเฟกต์
function miniProfile(it, big) {
  const initial = state.profile ? escapeHtml(state.profile.name.trim().charAt(0).toUpperCase()) : 'P';
  const bn = it.kind === 'banner' ? it.id : (bannerOf(state.banner) ? state.banner : null);
  const name = state.profile ? escapeHtml(state.profile.name) : 'Player';
  return `<div class="mpf ${big ? 'big' : ''}"><div class="mp-bn">${bannerSvg(bn)}</div>` +
    `<div class="av-wrap mp-av"><span class="av">${initial}</span>${state.frame ? `<div class="deco">${decoSvg(state.frame)}</div>` : ''}</div>` +
    `<div class="mp-lines"><b>${name}</b><i></i><i class="s"></i></div>` +
    (it.kind === 'effect' ? `<canvas class="mp-fx" data-fx="${it.id}" aria-hidden="true"></canvas>` : '') + '</div>';
}

function avatarHtml(it, big) {
  if (it.kind === 'banner' || it.kind === 'effect') return miniProfile(it, big);
  const initial = state.profile ? escapeHtml(state.profile.name.trim().charAt(0).toUpperCase()) : 'P';
  const deco = it.kind === 'deco' ? it.id : state.frame;
  const color = it.kind === 'theme' ? it.color : null;
  return `<div class="av-wrap ${big ? 'big' : ''}"><span class="av" ${color ? `style="background:${color};color:#03101F"` : ''}>${initial}</span>${deco ? `<div class="deco">${decoSvg(deco)}</div>` : ''}</div>` +
    (it.kind === 'title' ? `<div class="sc-title">「${escapeHtml(it.name)}」</div>` : '') +
    (it.kind === 'theme' ? `<div class="sc-swatch"><i style="background:${it.color}"></i><i style="background:${it.color};opacity:.55"></i><i style="background:${it.color};opacity:.25"></i></div>` : '');
}

function priceHtml(it) {
  if (it.using) return '<span class="sc-own">ใช้อยู่</span>';
  if (it.owned) return '<span class="sc-own">มีแล้ว</span>';
  if (it.locked) return `<span class="sc-lock">🔒 ${it.needText}</span>`;
  return `${it.daily ? `<s>◆ ${fmt(it.basePrice)}</s>` : ''}<b>◆ ${fmt(it.price)} G</b>`;
}

function cardHtml(key, badge) {
  const it = shopItem(key);
  if (!it) return '';
  return `<button type="button" class="scard ${it.using ? 'using' : ''}" data-open="${key}">` +
    `<div class="sc-prev k-${it.kind} ${it.event ? 'ev' : ''} ${it.kind === 'banner' || it.kind === 'effect' ? 'pf' : ''}">${avatarHtml(it)}${badge ? `<span class="sc-badge ${badge.cls}">${badge.text}</span>` : ''}</div>` +
    `<div class="sc-body"><b class="sc-name">${escapeHtml(it.kind === 'title' ? '「' + it.name + '」' : it.name)}</b><span class="sc-desc">${escapeHtml(it.desc || '')}</span><span class="sc-price">${priceHtml(it)}</span></div></button>`;
}

function sectionHtml(title, right, keys, badge) {
  if (!keys.length) return '';
  return `<div class="ssec"><div class="shead"><h2>${title}</h2>${right || ''}</div><div class="srow">${keys.map(k => cardHtml(k, badge && badge(k))).join('')}</div></div>`;
}

function renderShop() {
  $('sh-gold').textContent = fmt(state.gold || 0);
  const ev = eventActive();
  $('sh-banner').hidden = !ev;
  if (ev) $('sh-banner').innerHTML = `<div class="eb-snow" aria-hidden="true"></div><span class="eb-tag">EVENT · ${EVENT.name}</span>` +
    `<h2 class="eb-title">${EVENT.title}</h2><p class="eb-sub">${EVENT.sub}</p><span class="eb-left">เหลืออีก ${eventDaysLeft()} วัน</span>`;

  const html = [
    sectionHtml('ร้านประจำวัน', `<span class="shead-r">รีเซ็ตใน <b id="sh-reset">--:--:--</b></span>`, dailyKeys(), () => ({ cls: 'off', text: `-${DAILY_OFF * 100}%` })),
    sectionHtml('มาแรง', '<span class="shead-r">ของใหม่ล่าสุด</span>', ['effect:sakura', 'banner:neon'].concat(TRENDING.map(id => 'deco:' + id)), () => ({ cls: 'new', text: 'NEW' })),
    sectionHtml('ขายดี', '<span class="shead-r">ยอดนิยมตลอดกาล</span>', BESTSELLER.map(id => 'deco:' + id), () => ({ cls: 'hot', text: 'HOT' })),
    ev ? sectionHtml(EVENT.name, `<span class="shead-r">ถึง ${thaiDate(EVENT.end)}</span>`,
      BANNERS.filter(b => b.event).map(b => 'banner:' + b.id).concat(EFFECTS.filter(e => e.event).map(e => 'effect:' + e.id),
        DECOS.filter(d => d.event).map(d => 'deco:' + d.id), SHOP_TITLES.filter(t => t.event).map(t => 'title:' + t.id)), () => ({ cls: 'ev', text: 'LIMITED' })) : '',
    sectionHtml('เอฟเฟกต์โปรไฟล์', '<span class="shead-r">ขยับบนการ์ดและทุกหน้า</span>', EFFECTS.filter(e => !e.event).map(e => 'effect:' + e.id)),
    sectionHtml('แบนเนอร์โปรไฟล์', '<span class="shead-r">ภาพหัวการ์ดโปรไฟล์</span>', BANNERS.filter(b => !b.event).map(b => 'banner:' + b.id)),
    sectionHtml('ฉายา', '', SHOP_TITLES.filter(t => !t.event).map(t => 'title:' + t.id)),
    sectionHtml('ธีมสี', '', SHOP_THEMES.map(t => 'theme:' + t.id)),
    sectionHtml('ของสะสมของฉัน', '<span class="shead-r">แตะเพื่อใช้หรือถอด</span>',
      EFFECTS.filter(e => state.owned.includes('effect_' + e.id)).map(e => 'effect:' + e.id).concat(
        BANNERS.filter(b => state.owned.includes('banner_' + b.id)).map(b => 'banner:' + b.id),
        DECOS.filter(d => state.owned.includes('frame_' + d.id)).map(d => 'deco:' + d.id), SHOP_TITLES.filter(t => state.owned.includes(t.id)).map(t => 'title:' + t.id))),
  ].join('');
  $('sh-sections').innerHTML = html;
  // ภาพนิ่งของเอฟเฟกต์บนการ์ด (วาดเฉพาะตอนเปิดหน้าร้าน)
  if (currentView === 'shop') $('sh-sections').querySelectorAll('canvas[data-fx]').forEach(c => runFx(c.dataset.fx, c, { still: true }));
  drawReset();

  $('sh-history').innerHTML = state.purchases.length
    ? state.purchases.slice(0, 10).map(p => `<li><span>${escapeHtml(p.name)}</span><span class="meta">${thaiDate(p.date)} · −${fmt(p.price)} G</span></li>`).join('')
    : '<li class="empty">ยังไม่เคยแลก</li>';
  if (sheetKey) drawSheet();
}

/* ---------- หน้าต่างดูตัวอย่าง (แตะการ์ดเพื่อเปิด) ---------- */
let sheetKey = null, sheetFx = null;
function drawSheet() {
  const it = shopItem(sheetKey);
  if (!it) return closeSheet();
  $('sheet-prev').className = 'sheet-prev' + (it.event ? ' ev' : '');
  $('sheet-prev').innerHTML = avatarHtml(it, true);
  if (sheetFx) { sheetFx.stop(); sheetFx = null; }
  const fxc = $('sheet-prev').querySelector('canvas[data-fx]');
  if (fxc) sheetFx = motionOff() ? (runFx(fxc.dataset.fx, fxc, { still: true }), null) : runFx(fxc.dataset.fx, fxc, { loop: true });
  $('sheet-name').textContent = it.kind === 'title' ? `「${it.name}」` : it.name;
  $('sheet-desc').textContent = it.desc || '';
  const meta = [];
  meta.push(KIND[it.kind].label);
  if (it.kind === 'effect') meta.push(`เล่นบนการ์ดโปรไฟล์ และทุกหน้าทุก ${state.settings.fxInterval} วินาที`);
  if (it.daily) meta.push(`ลดราคา ${DAILY_OFF * 100}% ใน Daily Shop วันนี้`);
  if (it.event) meta.push(it.expired ? 'หมดช่วงอีเวนต์แล้ว' : `อีเวนต์${EVENT.name} ถึง ${thaiDate(EVENT.end)}`);
  $('sheet-meta').textContent = meta.join(' · ');
  const kind = it.kind;
  let btn;
  if (it.using) btn = kind === 'theme' ? '<button type="button" class="btn" disabled>ใช้อยู่</button>' : `<button type="button" class="btn" data-equip="${kind}:">ถอดออก</button>`;
  else if (it.owned) btn = `<button type="button" class="btn primary" data-equip="${kind}:${it.id}">ใช้เลย</button>`;
  else if (it.locked) btn = `<button type="button" class="btn" disabled>🔒 ${it.needText}</button>`;
  else if (it.expired) btn = '<button type="button" class="btn" disabled>หมดช่วงอีเวนต์</button>';
  else {
    const enough = (state.gold || 0) >= it.price;
    btn = `<button type="button" class="btn primary" data-buy="${it.key}" ${enough ? '' : 'disabled'}>${enough ? `ซื้อ ◆ ${fmt(it.price)} G` : `Gold ไม่พอ (ขาด ${fmt(it.price - (state.gold || 0))} G)`}</button>`;
  }
  $('sheet-btns').innerHTML = btn + '<button type="button" class="btn" data-close>ปิด</button>';
  if ($('sheet').contains(document.activeElement) === false && !$('sheet').hidden) { const b = $('sheet-btns').querySelector('button:not(:disabled)') || $('sheet-btns').querySelector('button'); if (b) b.focus({ preventScroll: true }); }
}
function openSheet(key) { const wasOpen = !!sheetKey; sheetKey = key; $('sheet').hidden = false; if (!wasOpen) modalOpen($('sheet'), null); drawSheet(); }
function closeSheet() { const was = sheetKey; sheetKey = null; $('sheet').hidden = true; if (sheetFx) { sheetFx.stop(); sheetFx = null; } if (was) modalClose($('sheet')); }

function spend(price, name) {
  if ((state.gold || 0) < price) { toast(`Gold ไม่พอ ขาดอีก ${fmt(price - (state.gold || 0))} G`); return false; }
  state.gold -= price;
  state.purchases.unshift({ date: dayKey(), name, price });
  if (state.purchases.length > 50) state.purchases.length = 50;
  return true;
}

document.addEventListener('click', ev => {
  if (ev.target.id === 'sheet' || ev.target.closest('[data-close]')) { closeSheet(); return; }
  const o = ev.target.closest('[data-open]');
  if (o) { openSheet(o.dataset.open); return; }
  const b = ev.target.closest('[data-buy],[data-equip]');
  if (!b) return;
  if (b.dataset.buy) {
    const it = shopItem(b.dataset.buy);
    if (!it || it.owned || it.locked || it.expired) return;
    const label = KIND[it.kind].buy + it.name;
    if (!spend(it.price, label)) return;
    state.owned.push(it.ownKey);
    state[KIND[it.kind].field] = it.id;
    toast(`ได้รับ ${label} และใช้งานแล้ว`);
    if (it.kind === 'effect') { saveState(); playGlobalFx(true); }
  } else {
    const [kind, id] = b.dataset.equip.split(':');
    if (kind === 'theme') state.accent = id || 'blue';
    else if (KIND[kind]) state[KIND[kind].field] = id || null;
    if (kind === 'effect' && id) { saveState(); playGlobalFx(true); }
  }
  saveState(); render();
});
document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && sheetKey) closeSheet(); });
LEAVE_HOOKS.push(from => { if (from === 'shop') closeSheet(); });

HOOKS.push(renderShop);

// หน้าสถานะ: แตะช่องค่าสถานะเพื่อเปิด/ปิดวิธีคิด (จำสถานะไว้ระหว่างวาดหน้าใหม่)
const openStats = new Set();
document.addEventListener('click', ev => {
  const c = ev.target.closest('.stat-cell[data-stat]');
  if (!c) return;
  const id = c.dataset.stat;
  if (openStats.has(id)) openStats.delete(id); else openStats.add(id);
  c.setAttribute('aria-expanded', openStats.has(id));
});
HOOKS.push(() => document.querySelectorAll('.stat-cell[data-stat]').forEach(c => c.setAttribute('aria-expanded', openStats.has(c.dataset.stat))));




/* ============================================================
   แบนเนอร์และเอฟเฟกต์โปรไฟล์ (วาดเองทั้งหมด ไม่ใช้ภาพจากภายนอก)
   - แบนเนอร์: SVG ขนาด 360×120 ขยับด้วย CSS animation
   - เอฟเฟกต์: อนุภาคบน canvas เล่นในการ์ดโปรไฟล์ และบนทุกหน้าตามเวลาที่ตั้งไว้
   ============================================================ */
const BANNERS = [
  { id: 'dusk', name: 'ฟ้ายามเย็น', price: 250, desc: 'พระอาทิตย์ตกหลังเนิน เมฆลอยช้า ๆ' },
  { id: 'night', name: 'คืนดาวพราว', price: 300, desc: 'ดาวกะพริบเหนือภูเขา' },
  { id: 'ocean', name: 'คลื่นทะเล', price: 300, desc: 'คลื่นซัดไม่หยุด' },
  { id: 'track', name: 'ลู่วิ่งยามเช้า', price: 350, desc: 'เส้นลู่วิ่งเคลื่อนเข้าหาตัว' },
  { id: 'neon', name: 'เมืองนีออน', price: 450, desc: 'เมืองกลางคืนกับพื้นตารางเรืองแสง' },
  { id: 'aurora', name: 'แสงเหนือ', price: 500, desc: 'ม่านแสงพลิ้วเหนือป่าสน' },
  { id: 'village', name: 'หมู่บ้านหิมะ', price: 400, desc: 'หิมะตกเหนือหมู่บ้านช่วงเทศกาล', event: true },
];
const EFFECTS = [
  { id: 'sakura', name: 'กลีบซากุระ', price: 400, desc: 'กลีบดอกไม้ปลิวลงมาเบา ๆ' },
  { id: 'sparkle', name: 'ประกายดาว', price: 350, desc: 'ประกายระยิบระยับทั่วจอ' },
  { id: 'bubbles', name: 'ฟองอากาศ', price: 300, desc: 'ฟองลอยขึ้นจากด้านล่าง' },
  { id: 'embers', name: 'ประกายไฟ', price: 450, desc: 'สะเก็ดไฟลอยขึ้นเหมือนเพิ่งฝึกเสร็จ' },
  { id: 'confetti', name: 'กระดาษสี', price: 400, desc: 'ฉลองทุกครั้งที่เปิดแอป' },
  { id: 'meteor', name: 'ฝนดาวตก', price: 550, desc: 'ดาวตกพาดผ่านเป็นระยะ' },
  { id: 'snow', name: 'หิมะแรก', price: 380, desc: 'หิมะโปรยลงมาช่วงเทศกาล', event: true },
];
const bannerOf = id => BANNERS.find(b => b.id === id) || null;
const effectOf = id => EFFECTS.find(e => e.id === id) || null;

/* ---------- แบนเนอร์ SVG ---------- */
let bnUid = 0;
// คลื่นยาว 720 (ซ้ำทุก 90) เลื่อนไป 360 แล้ววนต่อได้ไม่สะดุด
function wavePath(y, amp) {
  let d = `M0 ${y}`;
  for (let x = 0; x < 720; x += 90) d += ` Q${x + 22.5} ${y - amp} ${x + 45} ${y} T${x + 90} ${y}`;
  return d + ' V120 H0Z';
}
// จุดสุ่มแบบคงที่ (ภาพเหมือนเดิมทุกครั้ง)
function seeded(n, seed) {
  let s = seed;
  const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  return Array.from({ length: n }, () => [r(), r(), r()]);
}
function bannerSvg(id) {
  const u = 'bn' + (++bnUid);
  const open = `<svg class="bn" viewBox="0 0 360 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true">`;
  let s = '';
  if (id === 'dusk') {
    s = `<defs><linearGradient id="${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2B1650"/><stop offset=".6" stop-color="#C2456B"/><stop offset="1" stop-color="#FF9F5A"/></linearGradient></defs>` +
      `<rect width="360" height="120" fill="url(#${u})"/><circle cx="246" cy="96" r="30" fill="#FFD27A" opacity=".92"/>` +
      `<g class="drift" fill="#FFB8A6" opacity=".55"><ellipse cx="70" cy="34" rx="34" ry="8"/><ellipse cx="96" cy="28" rx="20" ry="8"/><ellipse cx="290" cy="46" rx="30" ry="6"/><ellipse cx="180" cy="20" rx="22" ry="5"/></g>` +
      `<path d="M0 120 V98 Q60 82 120 96 T240 92 T360 94 V120Z" fill="#2A1438"/><path d="M0 120 V108 Q90 96 180 106 T360 104 V120Z" fill="#170A22"/>`;
  } else if (id === 'night') {
    s = `<defs><linearGradient id="${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#040A22"/><stop offset="1" stop-color="#1A2C5E"/></linearGradient></defs>` +
      `<rect width="360" height="120" fill="url(#${u})"/>` +
      seeded(30, 7).map(([a, b, c], i) => `<circle class="tw" style="animation-delay:-${(c * 3).toFixed(2)}s" cx="${(a * 360).toFixed(1)}" cy="${(b * 78).toFixed(1)}" r="${(0.6 + c * 1.1).toFixed(2)}" fill="#fff"/>`).join('') +
      `<mask id="${u}m"><rect width="360" height="120" fill="#fff"/><circle cx="236" cy="26" r="12" fill="#000"/></mask><circle cx="230" cy="30" r="14" fill="#F4F1D8" mask="url(#${u}m)"/>` +
      `<path d="M0 120 V92 L46 64 L84 88 L130 52 L182 92 L226 70 L268 94 L318 60 L360 86 V120Z" fill="#0A1230"/>`;
  } else if (id === 'ocean') {
    s = `<defs><linearGradient id="${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0D3F78"/><stop offset="1" stop-color="#43B3E8"/></linearGradient></defs>` +
      `<rect width="360" height="120" fill="url(#${u})"/><circle cx="80" cy="40" r="18" fill="#FFF2C4" opacity=".85"/>` +
      `<path class="wave b" d="${wavePath(66, 5)}" fill="#2C86C9" opacity=".8"/>` +
      `<path class="wave" d="${wavePath(80, 7)}" fill="#1A64A8"/>` +
      `<path class="wave b" d="${wavePath(96, 6)}" fill="#0F4682"/>`;
  } else if (id === 'track') {
    const lanes = [-40, 40, 120, 200, 280, 360, 440].map(x => `<line x1="${x}" y1="120" x2="${180 + (x - 180) * 0.12}" y2="46"/>`).join('');
    s = `<defs><linearGradient id="${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9ED8F0"/><stop offset="1" stop-color="#FFE3B0"/></linearGradient></defs>` +
      `<rect width="360" height="120" fill="url(#${u})"/><circle cx="270" cy="34" r="16" fill="#FFF6D8"/>` +
      `<rect y="46" width="360" height="74" fill="#2E8B4A"/><path d="M-60 120 L170 46 L190 46 L420 120Z" fill="#C4553A"/>` +
      `<g stroke="#FBE9E2" stroke-width="1.6" opacity=".9">${lanes}</g>` +
      `<g class="dash" stroke="#fff" stroke-width="2" stroke-dasharray="10 12"><line x1="80" y1="120" x2="168" y2="46"/><line x1="280" y1="120" x2="192" y2="46"/></g>`;
  } else if (id === 'neon') {
    const city = seeded(14, 3).map(([a, b], i) => { const w = 18 + a * 14, h = 18 + b * 34, x = i * 26 - 4; return `<rect x="${x.toFixed(1)}" y="${(78 - h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}"/>`; }).join('');
    const vlines = [-200, -120, -40, 40, 120, 200, 280, 360, 440, 520].map(x => `<line x1="${x}" y1="120" x2="${180 + (x - 180) * 0.18}" y2="78"/>`).join('');
    s = `<defs><linearGradient id="${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#12062A"/><stop offset="1" stop-color="#3A0F5C"/></linearGradient>` +
      `<linearGradient id="${u}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD36B"/><stop offset="1" stop-color="#FF4FD8"/></linearGradient>` +
      `<clipPath id="${u}c"><rect y="78" width="360" height="42"/></clipPath></defs>` +
      `<rect width="360" height="120" fill="url(#${u})"/><circle cx="180" cy="62" r="34" fill="url(#${u}s)"/>` +
      `<g fill="#3A0F5C"><rect y="58" width="360" height="3"/><rect y="66" width="360" height="4"/><rect y="74" width="360" height="5"/></g>` +
      `<g fill="#1A0A33">${city}</g><rect y="78" width="360" height="42" fill="#12062A"/>` +
      `<g clip-path="url(#${u}c)" stroke="#FF4FD8" stroke-width="1" opacity=".75"><g class="grid">${[78, 92, 106, 120].map(y => `<line x1="0" y1="${y}" x2="360" y2="${y}"/>`).join('')}<line x1="0" y1="64" x2="360" y2="64"/></g>${vlines}</g>` +
      `<line x1="0" y1="78" x2="360" y2="78" stroke="#4CC9FF" stroke-width="1.5"/>`;
  } else if (id === 'aurora') {
    s = `<defs><linearGradient id="${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#020814"/><stop offset="1" stop-color="#0A2236"/></linearGradient>` +
      `<linearGradient id="${u}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5BFFB0" stop-opacity="0"/><stop offset=".5" stop-color="#5BFFB0" stop-opacity=".7"/><stop offset="1" stop-color="#5BFFB0" stop-opacity="0"/></linearGradient>` +
      `<linearGradient id="${u}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B388FF" stop-opacity="0"/><stop offset=".5" stop-color="#7FD8FF" stop-opacity=".55"/><stop offset="1" stop-color="#7FD8FF" stop-opacity="0"/></linearGradient></defs>` +
      `<rect width="360" height="120" fill="url(#${u})"/>` +
      seeded(16, 11).map(([a, b]) => `<circle cx="${(a * 360).toFixed(1)}" cy="${(b * 60).toFixed(1)}" r=".8" fill="#fff" opacity=".7"/>`).join('') +
      `<path class="aur" d="M-20 70 C60 10 120 60 190 26 S320 40 380 10 L380 50 C320 80 260 54 190 70 S60 90 -20 100Z" fill="url(#${u}a)"/>` +
      `<path class="aur b" d="M-20 50 C80 20 140 70 220 40 S330 60 380 30 L380 60 C320 86 240 70 200 80 S60 80 -20 80Z" fill="url(#${u}b)"/>` +
      `<g fill="#03101C">${seeded(18, 5).map(([a, b], i) => { const x = i * 21, h = 16 + b * 18; return `<path d="M${x} 120 L${x + 9} ${120 - h} L${x + 18} 120Z"/>`; }).join('')}<rect y="112" width="360" height="8"/></g>`;
  } else if (id === 'village') {
    const flakes = seeded(26, 13).map(([a, b, c]) => { const x = (a * 360).toFixed(1), y = b * 120, r = (0.8 + c * 1.2).toFixed(2); return `<circle cx="${x}" cy="${y.toFixed(1)}" r="${r}"/><circle cx="${x}" cy="${(y + 120).toFixed(1)}" r="${r}"/>`; }).join('');
    const house = (x, w, h, roof) => `<rect x="${x}" y="${100 - h}" width="${w}" height="${h}" fill="#2A3A5C"/><path d="M${x - 4} ${100 - h} L${x + w / 2} ${100 - h - w * 0.55} L${x + w + 4} ${100 - h}Z" fill="${roof}"/>` +
      `<path d="M${x - 4} ${100 - h} L${x + w / 2} ${100 - h - w * 0.55} L${x + w + 4} ${100 - h}" fill="none" stroke="#EAF2FF" stroke-width="3"/>` +
      `<rect x="${x + w * 0.25}" y="${100 - h * 0.7}" width="${w * 0.22}" height="${h * 0.3}" fill="#FFD36B"/><rect x="${x + w * 0.58}" y="${100 - h * 0.7}" width="${w * 0.22}" height="${h * 0.3}" fill="#FFD36B"/>`;
    const tree = x => `<path d="M${x} 102 L${x + 9} 76 L${x + 18} 102Z" fill="#1F5A3A"/><path d="M${x + 3} 88 L${x + 9} 72 L${x + 15} 88Z" fill="#2E7D4F"/>`;
    s = `<defs><linearGradient id="${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0B1A33"/><stop offset="1" stop-color="#284B78"/></linearGradient></defs>` +
      `<rect width="360" height="120" fill="url(#${u})"/><circle cx="62" cy="30" r="12" fill="#F4F1D8" opacity=".9"/>` +
      house(40, 40, 30, '#9B2F2F') + tree(96) + house(130, 54, 38, '#2E5E3A') + tree(200) + tree(222) + house(256, 44, 28, '#9B2F2F') + tree(318) +
      `<path d="M0 120 V100 Q90 92 180 100 T360 98 V120Z" fill="#EAF2FF"/>` +
      `<g class="snow" fill="#fff" opacity=".9">${flakes}</g>`;
  } else {
    // ยังไม่ได้ใส่แบนเนอร์: ใช้สีของธีม
    return `<div class="bn bn-plain"></div>`;
  }
  return open + s + '</svg>';
}

/* ---------- เอฟเฟกต์อนุภาค (canvas) ---------- */
const RR = (a, b) => a + Math.random() * (b - a);
const pickOne = a => a[Math.floor(Math.random() * a.length)];
function fxStar(c, s) {
  c.beginPath();
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, r = k % 2 ? s * 0.28 : s; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  c.closePath();
}
// rate = จำนวนต่อวินาทีเมื่อกว้าง 360 px
const FX = {
  sakura: {
    rate: 5,
    spawn: (w, h) => ({ x: RR(-30, w), y: -12, vx: RR(12, 34), vy: RR(28, 52), s: RR(4, 7), rot: RR(0, 6.3), vr: RR(-2, 2), ph: RR(0, 6.3), life: 30, c: pickOne(['#FFC1D9', '#FFD6E5', '#FF9EC4']) }),
    move(p, dt) { p.ph += dt * 2; p.x += (p.vx + Math.sin(p.ph) * 18) * dt; p.y += p.vy * dt; p.rot += p.vr * dt; },
    draw(c, p) {
      c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.scale(1, 0.4 + Math.abs(Math.cos(p.ph * 0.7)) * 0.6);
      c.fillStyle = p.c; c.beginPath(); c.moveTo(0, -p.s); c.quadraticCurveTo(p.s, -p.s * 0.1, 0, p.s); c.quadraticCurveTo(-p.s, -p.s * 0.1, 0, -p.s); c.fill(); c.restore();
    },
  },
  sparkle: {
    rate: 9,
    spawn: (w, h) => ({ x: RR(0, w), y: RR(0, h), vx: 0, vy: RR(-6, 0), s: RR(4, 9), life: RR(0.7, 1.4), c: pickOne(['#FFF4C2', '#BDEBFF', '#FFFFFF']) }),
    move(p, dt) { p.y += p.vy * dt; },
    draw(c, p) {
      const a = Math.sin(Math.PI * p.age / p.life);
      c.save(); c.globalAlpha = a; c.translate(p.x, p.y); c.rotate(p.age); c.scale(a, a); c.fillStyle = p.c; fxStar(c, p.s); c.fill(); c.restore();
    },
  },
  bubbles: {
    rate: 5,
    spawn: (w, h) => ({ x: RR(0, w), y: h + 10, vx: 0, vy: -RR(22, 50), r: RR(3, 9), ph: RR(0, 6.3), life: 40 }),
    move(p, dt) { p.ph += dt * 2.4; p.x += Math.sin(p.ph) * 12 * dt; p.y += p.vy * dt; },
    draw(c, p) {
      c.beginPath(); c.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      c.fillStyle = 'rgba(170,230,255,.12)'; c.fill(); c.lineWidth = 1.2; c.strokeStyle = 'rgba(170,230,255,.75)'; c.stroke();
      c.beginPath(); c.arc(p.x - p.r * 0.35, p.y - p.r * 0.35, p.r * 0.25, 0, Math.PI * 2); c.fillStyle = 'rgba(255,255,255,.8)'; c.fill();
    },
  },
  embers: {
    rate: 12,
    spawn: (w, h) => ({ x: RR(0, w), y: h + 4, vx: RR(-10, 10), vy: -RR(40, 85), r: RR(1.2, 2.8), ph: RR(0, 6.3), life: RR(1.6, 3.2), c: pickOne(['#FFB347', '#FF7A3D', '#FFD36B']) }),
    move(p, dt) { p.ph += dt * 6; p.x += (p.vx + Math.sin(p.ph) * 8) * dt; p.y += p.vy * dt; },
    draw(c, p) {
      const a = (1 - p.age / p.life) * (0.75 + Math.sin(p.ph * 2) * 0.25);
      c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = p.c;
      c.globalAlpha = a * 0.22; c.beginPath(); c.arc(p.x, p.y, p.r * 3.2, 0, Math.PI * 2); c.fill();
      c.globalAlpha = a; c.beginPath(); c.arc(p.x, p.y, p.r, 0, Math.PI * 2); c.fill(); c.restore();
    },
  },
  confetti: {
    rate: 16,
    spawn: (w, h) => ({ x: RR(0, w), y: -10, vx: RR(-25, 25), vy: RR(70, 120), w: RR(4, 7), h: RR(7, 11), rot: RR(0, 6.3), vr: RR(-6, 6), life: 30, c: pickOne(['#4CC9FF', '#FFC83D', '#FF5C7A', '#B388FF', '#5BE49B']) }),
    move(p, dt) { p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; },
    draw(c, p) { c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.scale(1, Math.cos(p.age * 7 + p.rot)); c.fillStyle = p.c; c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); c.restore(); },
  },
  meteor: {
    rate: 1.6,
    spawn: (w, h) => ({ x: RR(w * 0.3, w + 40), y: RR(-20, h * 0.35), vx: -RR(240, 320), vy: RR(120, 170), len: RR(50, 90), life: RR(0.8, 1.2) }),
    move(p, dt) { p.x += p.vx * dt; p.y += p.vy * dt; },
    draw(c, p) {
      const a = Math.sin(Math.PI * p.age / p.life), v = Math.hypot(p.vx, p.vy);
      const tx = p.x - p.vx / v * p.len, ty = p.y - p.vy / v * p.len;
      const g = c.createLinearGradient(p.x, p.y, tx, ty);
      g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(160,220,255,0)');
      c.strokeStyle = g; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(tx, ty); c.stroke();
      c.fillStyle = `rgba(255,255,255,${a})`; c.beginPath(); c.arc(p.x, p.y, 1.8, 0, Math.PI * 2); c.fill();
    },
  },
  snow: {
    rate: 14,
    spawn: (w, h) => ({ x: RR(-10, w + 10), y: -6, vx: 0, vy: RR(18, 42), r: RR(1.2, 3.2), ph: RR(0, 6.3), life: 40 }),
    move(p, dt) { p.ph += dt * 1.6; p.x += Math.sin(p.ph) * 14 * dt; p.y += p.vy * dt; },
    draw(c, p) { c.fillStyle = 'rgba(255,255,255,.88)'; c.beginPath(); c.arc(p.x, p.y, p.r, 0, Math.PI * 2); c.fill(); },
  },
};

function fxSize(cv) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = cv.clientWidth || 240, h = cv.clientHeight || 140;
  const W = Math.round(w * dpr), H = Math.round(h * dpr);
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  return { w, h, dpr };
}
// เล่นเอฟเฟกต์ id บน canvas: { dur: วินาทีที่ปล่อยอนุภาค, loop: วนไม่หยุด, still: วาดภาพนิ่งภาพเดียว, density, onEnd }
function runFx(id, cv, o = {}) {
  const P = FX[id];
  if (!P || !cv) return null;
  const ctx = cv.getContext('2d');
  let parts = [], acc = 0, t = 0, last = 0, raf = 0, stopped = false;
  const dur = o.dur || 5, dens = o.density || 1;
  const step = (dt, w, h, spawning) => {
    if (spawning) {
      acc += dt * P.rate * dens * Math.max(0.6, w / 360);
      while (acc >= 1) { acc -= 1; const p = P.spawn(w, h); p.age = 0; parts.push(p); }
    }
    parts = parts.filter(p => { p.age += dt; P.move(p, dt); return p.age < p.life && p.y > -60 && p.y < h + 60 && p.x > -90 && p.x < w + 90; });
  };
  const draw = (w, h, dpr) => { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h); parts.forEach(p => P.draw(ctx, p)); };
  if (o.still) {
    const { w, h, dpr } = fxSize(cv);
    for (let i = 0; i < 150; i++) step(1 / 30, w, h, true);
    draw(w, h, dpr);
    return null;
  }
  const ctl = {
    stop() { stopped = true; cancelAnimationFrame(raf); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); },
  };
  const frame = ts => {
    if (stopped) return;
    const dt = last ? Math.min(0.05, (ts - last) / 1000) : 1 / 60;
    last = ts; t += dt;
    const { w, h, dpr } = fxSize(cv);
    step(dt, w, h, o.loop || t < dur);
    draw(w, h, dpr);
    if (!o.loop && t >= dur && !parts.length) { ctl.stop(); if (o.onEnd) o.onEnd(); return; }
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return ctl;
}

/* ---------- ตัวตั้งเวลาเล่นเอฟเฟกต์บนทุกหน้า ---------- */
const motionOff = () => !!(state.settings && state.settings.noMotion) || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let fxTimer = 0, globalFx = null, cardFx = null;
function playGlobalFx(force) {
  if (globalFx) { globalFx.stop(); globalFx = null; }
  const s = state.settings;
  if (!state.profile || !effectOf(state.effect) || motionOff()) return false;
  if (!force && (!s.fxOn || document.hidden || pose.active)) return false;
  globalFx = runFx(state.effect, $('fx-layer'), { dur: 5, density: 0.8, onEnd: () => { globalFx = null; } });
  return true;
}
function scheduleFx() {
  clearTimeout(fxTimer);
  const sec = Number(state.settings.fxInterval) || 30;
  fxTimer = setTimeout(() => { playGlobalFx(false); scheduleFx(); }, sec * 1000);
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { if (globalFx) { globalFx.stop(); globalFx = null; } clearTimeout(fxTimer); }
  else scheduleFx();
});
// เอฟเฟกต์ในการ์ดโปรไฟล์: เล่นเมื่อเปิดหน้า หรือแตะแบนเนอร์
function playCardFx() {
  if (cardFx) { cardFx.stop(); cardFx = null; }
  if (!effectOf(state.effect) || motionOff()) return;
  cardFx = runFx(state.effect, $('pc-fx'), { dur: 5, onEnd: () => { cardFx = null; } });
}
LEAVE_HOOKS.push((from, to) => {
  if (from === 'profile' && cardFx) { cardFx.stop(); cardFx = null; }
  if (to === 'profile') setTimeout(playCardFx, 300);
});
$('pc-banner').addEventListener('click', playCardFx);
$('pc-banner').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); playCardFx(); } });
if (state.settings) pose.facing = state.settings.camFacing || 'user';

/* ---------- การ์ดโปรไฟล์ (หน้าสถานะ) ---------- */
function setOnce(el, key, html) { if (el.dataset.k !== key) { el.dataset.k = key; el.innerHTML = html; } }
function renderProfileCard() {
  const p = state.profile;
  if (!p) return;
  if (!state.joined) {
    const dates = state.workouts.map(w => w.date).concat(state.picks.map(x => x.date)).sort();
    state.joined = dates[0] || dayKey(); saveState();
  }
  const li = levelInfo(state.xp), rank = rankOf(li.level);
  setOnce($('pc-banner'), 'b:' + (state.banner || ''), bannerSvg(bannerOf(state.banner) ? state.banner : null));
  setOnce($('pc-avw'), 'a:' + (state.frame || '') + p.name.charAt(0),
    `<span class="av">${escapeHtml(p.name.trim().charAt(0).toUpperCase())}</span>${decoOf(state.frame) ? `<div class="deco">${decoSvg(state.frame)}</div>` : ''}`);
  const wk = weekKey(), who = whoWeek(wk, dayKey(addDays(fromKey(wk), 6))), st = streak();
  $('pc-badges').innerHTML = `<span class="pb pb-rank" title="แรงก์ ${rank}" style="--c:${RANK_COLORS[rank]}">${rank}</span><span class="pb" title="เลเวล">Lv.${li.level}</span>` +
    (st > 0 ? `<span class="pb" title="ออกกำลังกายต่อเนื่อง">ต่อเนื่อง ${st} วัน</span>` : '') +
    (who.met ? '<span class="pb ok" title="ผ่านเกณฑ์ WHO สัปดาห์นี้">WHO ✓</span>' : '');
  $('pc-name').textContent = p.name;
  const t = SHOP_TITLES.find(x => x.id === state.title);
  $('pc-sub').textContent = (t ? `「${t.name}」 · ` : '') + `ผู้เล่นแรงก์ ${rank}`;
  $('pc-bio').textContent = state.bio || 'ยังไม่ได้เขียนแนะนำตัว แตะ "แก้ไขโปรไฟล์" เพื่อเพิ่ม';
  $('pc-bio').classList.toggle('empty', !state.bio);
  $('pc-since').textContent = thaiDate(state.joined);
  const fx = effectOf(state.effect), bn = bannerOf(state.banner);
  $('pc-gear').textContent = [bn ? 'แบนเนอร์ ' + bn.name : '', fx ? 'เอฟเฟกต์ ' + fx.name : ''].filter(Boolean).join(' · ') || 'ยังไม่ได้ใส่แบนเนอร์และเอฟเฟกต์';
}
HOOKS.push(renderProfileCard);

/* ---------- หน้าตั้งค่า ---------- */
function renderSettings() {
  const s = state.settings;
  $('set-fx').checked = !!s.fxOn;
  $('set-fxint').value = String(s.fxInterval);
  $('set-nomotion').checked = !!s.noMotion;
  $('set-facing').value = s.camFacing;
  $('set-cammodel').value = MP_MODELS.includes(s.camModel) ? s.camModel : 'full';
  $('set-skel').checked = s.skeleton !== false;
  $('set-sfx').checked = s.sfx !== false;
  renderBackup(); renderInstall();
  $('set-gold').textContent = fmt(state.gold || 0);
  const fx = effectOf(state.effect);
  $('set-fxname').innerHTML = fx ? `ใช้อยู่: <b>${escapeHtml(fx.name)}</b>` : 'ยังไม่ได้ใส่เอฟเฟกต์ · <a href="#shop">ไปร้านค้า</a>';
  $('set-fxtest').disabled = !fx;
  $('set-fxint').disabled = $('set-fx').disabled = !!s.noMotion;
  $('set-themes').innerHTML = SHOP_THEMES.filter(t => t.price === 0 || state.owned.includes('theme_' + t.id)).map(t =>
    `<button type="button" class="theme-pick" data-equip="theme:${t.id}" aria-pressed="${(state.accent || 'blue') === t.id}"><i style="background:${t.color}"></i>${t.name}</button>`).join('') +
    `<a class="theme-pick more" href="#shop">ธีมอื่นในร้านค้า</a>`;
  if (!$('form-edit').contains(document.activeElement)) $('ed-bio').value = state.bio || '';
  $('set-skins').querySelectorAll('[data-skin]').forEach(b => b.setAttribute('aria-pressed', b.dataset.skin === (s.skin || 'aurora')));
  document.documentElement.classList.toggle('no-motion', !!s.noMotion);
}
HOOKS.push(renderSettings);
function setSetting(k, v) { state.settings[k] = v; saveState(); scheduleFx(); render(); }
$('set-fx').addEventListener('change', e => setSetting('fxOn', e.target.checked));
$('set-fxint').addEventListener('change', e => setSetting('fxInterval', Number(e.target.value)));
$('set-nomotion').addEventListener('change', e => { setSetting('noMotion', e.target.checked); if (e.target.checked && globalFx) { globalFx.stop(); globalFx = null; } });
$('set-facing').addEventListener('change', e => { pose.facing = e.target.value; setSetting('camFacing', e.target.value); });
$('set-cammodel').addEventListener('change', e => { pose.maxModel = null; setSetting('camModel', e.target.value); });
$('set-skel').addEventListener('change', e => setSetting('skeleton', e.target.checked));
$('set-sfx').addEventListener('change', e => setSetting('sfx', e.target.checked));
$('set-skins').addEventListener('click', e => { const b = e.target.closest('[data-skin]'); if (b) setSetting('skin', b.dataset.skin); });
$('set-fxtest').addEventListener('click', () => { if (!playGlobalFx(true)) toast(motionOff() ? 'ปิดการเคลื่อนไหวอยู่ จึงไม่เล่นเอฟเฟกต์' : 'ยังไม่ได้ใส่เอฟเฟกต์'); });
$('btn-gold').addEventListener('click', () => { state.gold = (state.gold || 0) + 5000; saveState(); render(); toast('เพิ่ม 5,000 G สำหรับทดลองแล้ว'); });
scheduleFx();

/* ============================================================
   นับก้าว (เดิน/วิ่ง) ด้วยเซนเซอร์ความเร่งของมือถือ
   ขนาดความเร่ง → กรองความถี่ต่ำ → หายอดคลื่นที่สูงกว่าแรงโน้มถ่วง 1.2 m/s²
   กันโกง: ต้องเป็นจังหวะสม่ำเสมอ 1.3–3.5 ก้าว/วินาที ติดกัน 8 ก้าวก่อนเริ่มนับ
   และระหว่างก้าวต้องมีหุบคลื่น 1 ครั้งพอดี (การเขย่าเร็ว ๆ จะมีหลายหุบ จึงไม่นับ)
   ============================================================ */
function createStepCounter() {
  let f = null, g = null, d1 = 0, d2 = 0, t1 = 0, lastPeak = -1e9, valleys = 0, high = false;
  let buf = [], accepted = false, steps = 0, activeMs = 0;
  const MIN_I = 285, LO = 286, HI = 770;
  const median = a => { const s = a.slice().sort((x, y) => x - y); return s[s.length >> 1]; };
  const reset = () => { buf = []; accepted = false; };
  function onPeak(t) {
    const dt = t - lastPeak, oneValley = valleys === 1;
    lastPeak = t; valleys = 0;
    if (dt > 2000 || dt < LO || dt > HI || !oneValley) { reset(); return; }
    if (accepted) {
      const m = median(buf);
      if (Math.abs(dt - m) > m * 0.35) { reset(); return; }
      buf.push(dt); if (buf.length > 8) buf.shift();
      steps++; activeMs += dt; return;
    }
    buf.push(dt);
    if (buf.length > 8) buf.shift();
    if (buf.length === 8) {
      const m = median(buf);
      if (buf.every(x => Math.abs(x - m) <= m * 0.35)) { accepted = true; steps += 9; activeMs += buf.reduce((a, b) => a + b, 0); }
    }
  }
  return {
    get steps() { return steps; },
    get activeMs() { return activeMs; },
    get cadence() { return activeMs ? steps / (activeMs / 1000) : 0; },
    get kind() { return this.cadence >= 2.5 ? 'jog' : 'walk'; },
    push(t, ax, ay, az) {
      const m = Math.sqrt(ax * ax + ay * ay + az * az);
      if (f === null) { f = m; g = m; }
      f += 0.2 * (m - f); g += 0.02 * (m - g);
      const d = f - g;
      if (high && d < -0.4) { high = false; valleys++; }
      if (!high && d > 0.4) high = true;
      if (d1 > d2 && d1 >= d && d1 > 1.2 && t1 - lastPeak >= MIN_I) onPeak(t1);
      d2 = d1; d1 = d; t1 = t;
    },
  };
}

let steps = { on: false, counter: null, start: 0, target: null, iv: 0, got: false, saved: 0 };
const hasMotion = () => typeof window.DeviceMotionEvent !== 'undefined';
function spMsg(t) { $('sp-msg').textContent = t || ''; }
function drawSteps() {
  const c = steps.counter, n = c ? c.steps : 0;
  $('sp-count').textContent = steps.target ? `${fmt(n)}/${fmt(steps.target.steps)}` : fmt(n);
  const ms = c ? c.activeMs : 0;
  $('sp-time').textContent = mmss(ms);
  const kind = c && n ? c.kind : (steps.target && steps.target.kind) || 'walk';
  $('sp-kind').textContent = n ? (kind === 'jog' ? 'วิ่ง' : 'เดิน') + ` · ${c.cadence.toFixed(1)} ก้าว/วินาที` : 'รอจังหวะก้าว';
  $('sp-kcal').textContent = state.profile ? (exOf(kind).met * state.profile.weight * ms / 3600000).toFixed(1) : '0.0';
  $('sp-start').hidden = steps.on;
  $('sp-start').textContent = c && n ? 'นับต่อ' : 'เริ่มนับก้าว';
  $('sp-finish').hidden = !(steps.on || n) || !!steps.target;
}
function stepsFeed(t, ax, ay, az) {
  if (!steps.on || !steps.counter) return;
  steps.got = true;
  steps.counter.push(t, ax, ay, az);
  const tg = steps.target;
  if (tg && steps.counter.steps >= tg.steps) {
    steps.target = null;
    const res = stepsRecord();
    stopSteps(false);
    tg.onDone(res);
  }
}
function onMotion(e) {
  const a = e.accelerationIncludingGravity;
  if (!a || a.x == null) return;
  stepsFeed(e.timeStamp || performance.now(), a.x, a.y, a.z);
}
async function startSteps() {
  if (steps.on) return;
  if (!hasMotion()) { spMsg('ใช้ได้บนมือถือที่มีเซนเซอร์เท่านั้น'); return; }
  if (typeof DeviceMotionEvent.requestPermission === 'function') {
    let r = 'denied';
    try { r = await DeviceMotionEvent.requestPermission(); } catch (e) { r = 'denied'; }
    if (r !== 'granted') { spMsg('ไม่ได้รับอนุญาตให้ใช้เซนเซอร์การเคลื่อนไหว เปิดได้ที่ การตั้งค่า > Safari > การเคลื่อนไหวและการวางแนว'); return; }
  }
  if (!steps.counter) { steps.counter = createStepCounter(); steps.start = Date.now(); }
  steps.on = true; steps.got = false;
  window.addEventListener('devicemotion', onMotion);
  keepAwake(true);
  spMsg('ถือมือถือหรือใส่กระเป๋ากางเกงแล้วเดินได้เลย อย่าปิดหน้าจอ');
  clearInterval(steps.iv);
  steps.iv = setInterval(drawSteps, 500);
  setTimeout(() => { if (steps.on && !steps.got) spMsg('ไม่พบข้อมูลจากเซนเซอร์ ใช้ได้บนมือถือที่มีเซนเซอร์เท่านั้น'); }, 2500);
  drawSteps();
}
// บันทึกผล (ต้องมีอย่างน้อย 20 ก้าว) คืน { steps, kcal, reps: 0 }
function stepsRecord() {
  const c = steps.counter;
  if (!c || c.steps < 20) return { steps: c ? c.steps : 0, kcal: 0, reps: 0 };
  const n0 = state.workouts.length;
  addWorkout(c.kind, Math.max(1, Math.round(c.activeMs / 60000)), 0, 'steps', { steps: c.steps });
  const w = state.workouts.length > n0 ? state.workouts[state.workouts.length - 1] : null;
  const res = { steps: c.steps, kcal: w ? w.kcal : 0, reps: 0 };
  steps.counter = null;
  return res;
}
// หยุดนับ: save = บันทึกผลในโหมดฝึกอิสระ / ถ้ามีเป้าหมายแต่ยังไม่ถึง ถือว่ายกเลิก
function stopSteps(save) {
  window.removeEventListener('devicemotion', onMotion);
  clearInterval(steps.iv);
  const wasOn = steps.on;
  steps.on = false;
  if (steps.target) { const t = steps.target; steps.target = null; steps.counter = null; if (t.onAbort) t.onAbort(); }
  if (save) {
    const c = steps.counter;
    if (!c || c.steps < 20) toast('ยังเดินไม่ถึง 20 ก้าว จึงไม่ได้บันทึก');
    else { const r = stepsRecord(); toast(`บันทึก${r.steps ? ' ' + fmt(r.steps) + ' ก้าว' : ''} แล้ว`); }
  }
  if (wasOn) keepAwake(false);
  if (document.getElementById('sp-count')) drawSteps();
}
function stepsSetTarget(t) { steps.target = t || null; steps.counter = null; drawSteps(); }
document.addEventListener('visibilitychange', () => {
  if (document.hidden && steps.on) {
    const hadTarget = !!steps.target;
    window.removeEventListener('devicemotion', onMotion); steps.on = false; clearInterval(steps.iv);
    if (hadTarget) stopSteps(false);
    spMsg('หน้าจอดับหรือสลับแอป จึงหยุดนับ กด "นับต่อ" เพื่อเดินต่อ');
  }
});
$('sp-start').addEventListener('click', startSteps);
$('sp-finish').addEventListener('click', () => stopSteps(true));
LEAVE_HOOKS.push(from => { if (from === 'workout' && steps.on) stopSteps(false); });
HOOKS.push(() => {
  if (currentView !== 'workout' || trainingMode !== 'steps') return;
  if (!hasMotion()) spMsg('ใช้ได้บนมือถือที่มีเซนเซอร์เท่านั้น');
  drawSteps();
});

/* ============================================================
   คลังท่า: free-exercise-db (Public Domain / Unlicense) ภาษาอังกฤษ
   ใช้ดูเป็นความรู้ ไม่ให้ XP ยกเว้นท่าที่กล้องนับได้ (กดไปฝึกอิสระ)
   เก็บแคชในเครื่อง 7 วัน
   ============================================================ */
const FEDB_JSONS = ['https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json', 'https://cdn.jsdelivr.net/gh/yuhonas/free-exercise-db@main/dist/exercises.json'];
try { localStorage.removeItem('dailypick_fedb'); } catch (e) { /* แคชรุ่นเก่าที่ลิงก์รูปผิด */ }
const LIB_KEY = 'dailypick_fedb2', LIB_TTL = 7 * 86400000;
const FEDB_TO_MOVE = Object.fromEntries(Object.entries(EX_INFO).filter(([k, e]) => e.src && MOVES[k]).map(([k, e]) => [e.src, k]));
FEDB_TO_MOVE.Jumping_Jacks = 'jack';
const LIB_CATS = { all: 'ทั้งหมด', cam: 'ใช้กล้องได้', strength: 'เวทเทรนนิ่ง', cardio: 'คาร์ดิโอ', plyometrics: 'กระโดด', stretching: 'ยืดเหยียด', powerlifting: 'พาวเวอร์ลิฟติ้ง', 'olympic weightlifting': 'ยกน้ำหนักโอลิมปิก', strongman: 'สตรองแมน' };
let lib = { items: null, loading: false, err: false, cat: 'all', q: '', shown: 40 };
async function loadLibrary(force) {
  if (!force) {
    try {
      const c = JSON.parse(localStorage.getItem(LIB_KEY) || 'null');
      if (c && Date.now() - c.at < LIB_TTL && c.items && c.items.length) return c.items.map(x => Object.assign(x, { camMove: FEDB_TO_MOVE[x.id] || null }));
    } catch (e) { /* แคชเสีย โหลดใหม่ */ }
  }
  let raw = null;
  for (const url of FEDB_JSONS) {
    try { const r = await fetch(url); if (r.ok) { raw = await r.json(); break; } } catch (e) { /* ลองที่ถัดไป */ }
  }
  if (!raw) throw new Error('โหลดคลังท่าไม่ได้');
  const items = raw.map(x => ({ id: x.id, name: x.name, category: x.category, level: x.level, equipment: x.equipment || '',
    muscles: x.primaryMuscles || [], images: x.images || [], /* ที่อยู่ย่อ เติม FEDB ตอนแสดง */ desc: x.instructions || [], camMove: FEDB_TO_MOVE[x.id] || null }));
  try { localStorage.setItem(LIB_KEY, JSON.stringify({ at: Date.now(), items })); } catch (e) { /* พื้นที่ไม่พอ ใช้ต่อแบบไม่แคช */ }
  return items;
}
/* ---------- ภาษาไทยของคลังท่า: แปลชื่อและคำแนะนำในตัว ไม่ต้องใช้ไฟล์เสริม ---------- */
const MUSCLE_TH = { abdominals: 'หน้าท้อง', hamstrings: 'ต้นขาด้านหลัง', calves: 'น่อง', shoulders: 'ไหล่', adductors: 'ต้นขาด้านใน', glutes: 'กล้ามเนื้อก้น',
  quadriceps: 'ต้นขาด้านหน้า', biceps: 'ต้นแขนด้านหน้า', forearms: 'แขนท่อนล่าง', abductors: 'สะโพกด้านข้าง', triceps: 'ต้นแขนด้านหลัง', chest: 'อก',
  'lower back': 'หลังส่วนล่าง', traps: 'บ่า', 'middle back': 'หลังส่วนกลาง', lats: 'กล้ามเนื้อปีกหลัง', neck: 'คอ' };
const EQUIP_TH = { 'foam roll': 'โฟมโรลเลอร์', cable: 'เคเบิล', 'exercise ball': 'ลูกบอลออกกำลังกาย', kettlebells: 'เคตเทิลเบล', 'medicine ball': 'เมดิซินบอล',
  'e-z curl bar': 'บาร์ EZ', bands: 'ยางยืด', other: 'อื่น ๆ', dumbbell: 'ดัมเบล', barbell: 'บาร์เบล', machine: 'เครื่องออกกำลังกาย', 'body only': 'ไม่ใช้อุปกรณ์' };
const LEVEL_TH = { beginner: 'มือใหม่', intermediate: 'ระดับกลาง', expert: 'ระดับสูง' };
const LIB_CATS_EN = { all: 'All', cam: 'Camera', strength: 'Strength', cardio: 'Cardio', plyometrics: 'Plyometrics', stretching: 'Stretching', powerlifting: 'Powerlifting', 'olympic weightlifting': 'Olympic weightlifting', strongman: 'Strongman' };
try { lib.lang = localStorage.getItem('dailypick_liblang') || 'th'; } catch (e) { lib.lang = 'th'; }
const LIB_TR_CACHE = 'dailypick_thai_translations_v1';
let libTrCache = {};
try { libTrCache = JSON.parse(localStorage.getItem(LIB_TR_CACHE) || '{}') || {}; } catch (e) { libTrCache = {}; }
function saveLibTrCache() {
  try { localStorage.setItem(LIB_TR_CACHE, JSON.stringify(libTrCache)); } catch (e) { /* ใช้งานต่อได้แม้บันทึกแคชไม่ได้ */ }
}
async function translateToThai(value) {
  const source = String(value || '').trim();
  if (!source || /[ก-๙]/.test(source)) return source;
  if (Object.prototype.hasOwnProperty.call(libTrCache, source)) return libTrCache[source];
  try {
    const url = 'https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=th&dt=t&q=' + encodeURIComponent(source);
    const response = await fetch(url);
    if (!response.ok) throw new Error('translation unavailable');
    const data = await response.json();
    const translated = Array.isArray(data?.[0]) ? data[0].map(part => part?.[0] || '').join('').trim() : '';
    if (!translated) throw new Error('empty translation');
    libTrCache[source] = translated;
    saveLibTrCache();
    return translated;
  } catch (e) {
    return source;
  }
}
function thOf(x) { return lib.lang === 'th' ? libTrCache[x.name] || null : null; }
const libName = x => lib.lang === 'th' ? (thOf(x) || x.name) : x.name;
const libMuscles = x => lib.lang === 'th' ? x.muscles.map(m => MUSCLE_TH[m] || m) : x.muscles;
async function translateVisibleLibrary() {
  if (lib.lang !== 'th' || !lib.items || currentView !== 'library') return;
  const visible = libFiltered().slice(0, lib.shown);
  let index = 0;
  const workers = Array.from({ length: 4 }, async () => {
    while (index < visible.length) {
      const item = visible[index++];
      if (!libTrCache[item.name]) await translateToThai(item.name);
    }
  });
  await Promise.all(workers);
  if (currentView === 'library' && lib.lang === 'th') renderLibrary(false);
}
// ท่านี้ฝึกแบบไหนได้: 'move' = 9 ท่าเดิม, 'count' / 'time' = สูตรกลาง, 'hand' = กดนับเอง, '' = ยังไม่รองรับ
function libMode(x) {
  if (x.camMove) return 'move';
  const k = CAM_LIB.get(x.id);
  return !k ? '' : k === 'hand' ? 'hand' : k === 'still' ? 'time' : 'count';
}
const LIB_RANK = { move: 3, count: 2, time: 2, hand: 1, '': 0 };
const libBadge = x => ({ move: x.camMove && `<em class="lib-cam">นับด้วยกล้องได้ · ${EX_INFO[x.camMove].th}</em>`,
  count: '<em class="lib-cam try">กล้องนับ · ทดลอง</em>', time: '<em class="lib-cam try">กล้องจับเวลา · ทดลอง</em>',
  hand: '<em class="lib-cam hand">กดนับเอง</em>' }[libMode(x)] || '');
function libAction(x) {
  const md = libMode(x);
  if (md === 'move') return `<button type="button" class="btn primary" id="lib-train" data-move="${x.camMove}">ฝึกท่านี้ (นับด้วยกล้อง) ›</button>`;
  if (md === 'count' || md === 'time') return `<button type="button" class="btn primary" id="lib-train" data-libmove="${escapeHtml(x.id)}">ฝึกท่านี้ (${md === 'time' ? 'กล้องจับเวลา' : 'กล้องนับ'}) ›</button>` +
    `<p class="note">${CAM_HARD.has(x.id) ? 'กล้องเห็นท่านี้ยาก อาจนับพลาด' : 'โหมดทดลอง กล้องนับการขยับ แต่ไม่ได้ตรวจว่าฟอร์มถูกหรือไม่'}</p>`;
  if (md === 'hand') return '<div class="hand-box"><p class="note">กล้องจับท่านี้ไม่ได้ เพราะขยับน้อยหรือหมุนอยู่กับที่ กดนับเองได้ เก็บไว้ในประวัติแต่ไม่ได้ XP</p>' +
    '<div class="hand-row"><button type="button" class="btn" id="hand-minus" aria-label="ลบ 1 ครั้ง">−1</button><b id="hand-n" aria-live="polite">0</b>' +
    '<button type="button" class="btn primary" id="hand-plus" aria-label="เพิ่ม 1 ครั้ง">+1</button></div>' +
    `<button type="button" class="btn" id="hand-save" data-id="${escapeHtml(x.id)}">บันทึกลงประวัติ</button></div>`;
  return '<p class="note">ท่านี้ใช้ดูเป็นความรู้ กล้องยังนับไม่ได้ จึงไม่มี XP</p>';
}
// จำชื่อที่แสดงตอนฝึกไว้ใช้ในหน้าประวัติ
function rememberLibName(x) { state.libNames[x.id] = libName(x); }
function handClick(t) {
  const n = $('hand-n');
  if (!n) return false;
  const v = Number(n.textContent) || 0;
  if (t.closest('#hand-plus')) { n.textContent = Math.min(999, v + 1); return true; }
  if (t.closest('#hand-minus')) { n.textContent = Math.max(0, v - 1); return true; }
  const sv = t.closest('#hand-save');
  if (!sv) return false;
  if (!v) { toast('กด +1 ก่อนบันทึก'); return true; }
  const x = lib.items.find(i => i.id === sv.dataset.id);
  rememberLibName(x);
  state.hand.push({ date: dayKey(), exId: LIB_PREFIX + x.id, reps: v });
  saveState(); closeLib(); render(); toast(`บันทึก ${libName(x)} ${v} ครั้ง ลงประวัติแล้ว`);
  return true;
}
function libFiltered() {
  const q = lib.q.trim().toLowerCase();
  const hit = x => x.name.toLowerCase().includes(q) || x.muscles.some(m => m.includes(q) || (MUSCLE_TH[m] || '').includes(q)) ||
    (libTrCache[x.name] && libTrCache[x.name].toLowerCase().includes(q)) || (x.camMove && EX_INFO[x.camMove].th.includes(q));
  return (lib.items || []).filter(x => (lib.cat === 'all' || (lib.cat === 'cam' ? LIB_RANK[libMode(x)] > 1 : x.category === lib.cat)) && (!q || hit(x)))
    .sort((a, b) => LIB_RANK[libMode(b)] - LIB_RANK[libMode(a)]);
}
const LIB_CREDIT = 'Public Domain (Unlicense) · free-exercise-db';
function libCard(x) {
  return `<button type="button" class="lib-card" data-lib="${escapeHtml(x.id)}">` +
    `<div class="lib-img">${x.images[0] ? fedbImg(x.images[0]) : ''}</div>` +
    `<div class="lib-info"><b>${escapeHtml(libName(x))}</b>${lib.lang === 'th' ? `<i class="lib-en">${escapeHtml(x.name)}</i>` : ''}<span>${escapeHtml(libMuscles(x).join(', '))}</span>` +
    libBadge(x) +
    `<small>${LIB_CREDIT}</small></div></button>`;
}
function renderLibrary(translate = true) {
  $('lib-lang').querySelectorAll('[data-liblang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.liblang === lib.lang));
  $('lib-cats').innerHTML = Object.entries(lib.lang === 'th' ? LIB_CATS : LIB_CATS_EN).map(([k, v]) => `<button type="button" class="chip" data-libcat="${k}" aria-pressed="${k === lib.cat}">${v}</button>`).join('');
  $('lib-q').placeholder = lib.lang === 'th' ? 'ค้นหาชื่อท่าหรือกล้ามเนื้อ เช่น สควอท, อก, squat' : 'Search exercises or muscles, e.g. squat, chest';
  if (!lib.items) {
    $('lib-list').innerHTML = '';
    $('lib-msg').innerHTML = lib.err ? 'ต้องต่ออินเทอร์เน็ตเพื่อโหลดคลังท่า <button type="button" class="btn" id="lib-retry">ลองใหม่</button>' : 'กำลังโหลดคลังท่า...';
    if (!lib.loading && !lib.err) libLoad(false);
    return;
  }
  const list = libFiltered();
  $('lib-msg').textContent = lib.lang === 'th' ? `${fmt(list.length)} ท่า · กำลังแสดงภาษาไทย` : `${fmt(list.length)} exercises`;
  $('lib-list').innerHTML = list.slice(0, lib.shown).map(libCard).join('');
  $('lib-more').hidden = list.length <= lib.shown;
  if (translate && lib.lang === 'th') translateVisibleLibrary();
}
async function libLoad(force) {
  lib.loading = true; lib.err = false;
  try { lib.items = await loadLibrary(force); }
  catch (e) { lib.err = true; }
  lib.loading = false;
  if (currentView === 'library') renderLibrary();
}
function openLib(id) {
  const x = (lib.items || []).find(i => i.id === id);
  if (!x) return;
  const detailName = libName(x);
  const detailSteps = lib.lang === 'th' ? ['กำลังแปลคำแนะนำ…'] : x.desc;
  $('lib-detail').innerHTML = `<div class="lib-dbox" role="dialog" aria-modal="true" aria-label="${escapeHtml(detailName)}">` +
    `<div class="lib-dimgs">${x.images.map(u => fedbImg(u)).join('')}</div>` +
    `<h2>${escapeHtml(detailName)}</h2>${lib.lang === 'th' ? `<p class="lib-en">${escapeHtml(x.name)}</p>` : ''}` +
    `<p class="pl-meta">${escapeHtml((lib.lang === 'th' ? [LIB_CATS[x.category], LEVEL_TH[x.level], EQUIP_TH[x.equipment]] : [LIB_CATS_EN[x.category], x.level, x.equipment]).filter(Boolean).join(' · '))}</p>` +
    `<p class="note">${lib.lang === 'th' ? 'กล้ามเนื้อหลัก' : 'Primary muscles'}: ${escapeHtml(libMuscles(x).join(', ') || '-')}</p>` +
    `<ol class="exp-steps" id="lib-steps">${detailSteps.map(d => `<li>${escapeHtml(d)}</li>`).join('')}</ol>` +
    `<p class="exp-credit">${LIB_CREDIT}</p>` +
    libAction(x) +
    `<button type="button" class="btn" id="lib-close">ปิด</button></div>`;
  $('lib-detail').hidden = false;
  modalOpen($('lib-detail'), $('lib-close'));
  if (lib.lang === 'th') {
    Promise.all(x.desc.map(d => translateToThai(d))).then(steps => {
      if (!$('lib-detail').hidden && $('lib-steps')) $('lib-steps').innerHTML = steps.map(d => `<li>${escapeHtml(d)}</li>`).join('');
    });
  }
}
function closeLib() { if ($('lib-detail').hidden) return; $('lib-detail').hidden = true; modalClose($('lib-detail')); }
document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && !$('lib-detail').hidden) closeLib(); });
document.addEventListener('click', ev => {
  const t = ev.target;
  if (t.closest('#lib-retry')) { lib.err = false; renderLibrary(); libLoad(true); return; }
  const cat = t.closest('[data-libcat]');
  if (cat) { lib.cat = cat.dataset.libcat; lib.shown = 40; renderLibrary(); return; }
  if (t.closest('#lib-more')) { lib.shown += 40; renderLibrary(); return; }
  const lg = t.closest('[data-liblang]');
  if (lg) { lib.lang = lg.dataset.liblang; try { localStorage.setItem('dailypick_liblang', lib.lang); } catch (e) { /* ไม่เป็นไร */ } renderLibrary(); return; }
  const card = t.closest('.lib-card');
  if (card) { openLib(card.dataset.lib); return; }
  if (handClick(t)) return;
  if (t.closest('#lib-train')) {
    const d = t.closest('#lib-train').dataset;
    let mv = d.move;
    if (d.libmove) { const x = lib.items.find(i => i.id === d.libmove); rememberLibName(x); saveState(); mv = libMove(x.id, libName(x)); }
    closeLib(); trainingMode = 'camera'; location.hash = 'workout'; setMove(mv); return; }
  if (t.closest('#lib-close') || t.id === 'lib-detail') closeLib();
});
$('lib-q').addEventListener('input', ev => { lib.q = ev.target.value; lib.shown = 40; renderLibrary(); });
LEAVE_HOOKS.push(from => { if (from === 'library') closeLib(); });
HOOKS.push(() => { if (currentView === 'library') renderLibrary(); });

/* ============================================================
   หน้าแผนฝึก: รายการแผน / รายละเอียดแผน / ทำตามทีละท่า
   ลำดับในวัน: ดูตัวอย่างท่า → กล้องนับ (ถึงเป้าแล้วจบเซตเอง) → พัก 30 วินาที → เซตหรือท่าถัดไป → สรุป
   เริ่มกดครั้งแรกครั้งเดียว หลังจากนั้นเดินต่อเอง เพราะผู้ใช้ยืนห่างกล้อง 2–3 เมตร
   ============================================================ */
const REST_SEC = 30;
const coverHtml = pl => `<div class="exp-media photo plc-img" data-sil="${pl.days[0][0].move}">${fedbImg(pl.cover, '', '', 'sil')}</div>`;
function planCardHtml(pl) {
  const st = planStatus(pl.id), cur = state.plan === pl.id;
  return `<button type="button" class="plan-card ${cur ? 'cur' : ''}" data-plan="${pl.id}">${coverHtml(pl)}` +
    `<div class="plc-info"><b>${pl.name}</b><span>${pl.weeks} สัปดาห์ · ${pl.level}</span>` +
    (st.day ? `<div class="plc-bar"><i style="width:${Math.round(st.day / st.total * 100)}%"></i></div>` : '') + `</div>` +
    (cur ? '<span class="plc-tag">กำลังทำ</span>' : st.finished ? '<span class="plc-tag ok">จบแล้ว</span>' : '') + `</button>`;
}
function todayPlanBox(compact) {
  const pl = planOf(state.plan);
  if (!pl) return '';
  const st = planStatus(pl.id), day = pl.days[Math.min(st.day, st.total - 1)];
  const info = st.finished ? 'จบแผนแล้ว เลือกแผนใหม่ได้เลย' : st.doneToday ? 'วันนี้ทำครบแล้ว พรุ่งนี้มาต่อวันที่ ' + (st.day + 1)
    : !canStartPlanDay(pl.id) ? 'วันนี้ทำแผนอื่นครบแล้ว' : `วันที่ ${st.day + 1}/${st.total} · ${day.length} ท่า · ประมาณ ${planDayMinutes(day)} นาที`;
  const can = canStartPlanDay(pl.id);
  return `<div class="plan-today"><div><span class="pt-label">แผนวันนี้</span><b>${pl.name}</b><span class="pt-info">${info}</span>` +
    `<div class="plc-bar"><i style="width:${Math.round(st.day / st.total * 100)}%"></i></div></div>` +
    (can ? `<a class="btn primary" ${compact ? '' : 'id="pl-today"'} href="#plans-run">ฝึกวันนี้ ›</a>` : `<a class="btn" href="#plan/${pl.id}">ดูแผน</a>`) + '</div>';
}
function renderPlans() {
  $('pl-current').innerHTML = todayPlanBox(false);
  $('pl-grid').innerHTML = PLANS.map(planCardHtml).join('');
}
function renderPlanDetail() {
  const pl = planOf(routeArg) || PLANS[0], st = planStatus(pl.id), cur = state.plan === pl.id;
  const can = cur && canStartPlanDay(pl.id);
  $('pl-detail').innerHTML = `${coverHtml(pl)}<h1 class="title pl-name">${pl.name}</h1>` +
    `<p class="pl-meta">${pl.weeks} สัปดาห์ · สัปดาห์ละ 3 วัน · ${pl.level}</p><p class="lead">${pl.desc}</p>` +
    (cur ? (can ? '<a class="btn primary" id="pl-go" href="#plans-run">ฝึกวันนี้ ›</a>' : `<p class="note">${st.finished ? 'จบแผนนี้แล้ว' : 'วันนี้ทำแผนครบแล้ว กลับมาพรุ่งนี้'}</p>`)
      : `<button type="button" class="btn primary" id="pl-start" data-plan-start="${pl.id}">${st.day ? 'ทำแผนนี้ต่อ' : 'เริ่มแผนนี้'}</button>`) +
    `<h2 class="sec">ตารางฝึก</h2><ol class="pl-days" id="pl-days">` +
    pl.days.map((d, i) => {
      const done = i < st.day, now = cur && i === st.day && !st.finished;
      return `<li class="${done ? 'done' : now ? 'now' : ''}"><span class="pd-n">${done ? '✓' : i + 1}</span><div><b>วันที่ ${i + 1}${now ? ' · วันนี้' : ''}</b>` +
        `<span>${d.map(it => `${planItemName(it)} ${targetText(it)}`).join(' · ')}</span></div></li>`;
    }).join('') + '</ol>';
}

/* ---------- ทำตามแผนทีละท่า ---------- */
let run = null, restIv = 0;
const stageHome = { parent: null, next: null };
function mountStage(on) {
  const stg = $('cam-stage'), fb = $('cam-feedback'), sp = $('sp-box');
  if (!stageHome.parent) { stageHome.parent = stg.parentNode; stageHome.next = stg.nextSibling; }
  if (on) { $('run-cam').append(stg, fb, sp); }
  else if (stg.parentNode !== stageHome.parent) {
    stageHome.parent.insertBefore(fb, stageHome.next); stageHome.parent.insertBefore(stg, fb);
    $('mode-steps').prepend(sp);
    stg.hidden = false; fb.hidden = false; sp.hidden = false;
  }
}
function enterRun() {
  const pl = planOf(state.plan);
  if (!pl) { run = null; return; }
  const st = planStatus(pl.id);
  if (run && run.planId === pl.id && run.day === st.day && run.phase !== 'summary' && !st.doneToday) return;
  if (run && run.phase === 'summary') return;
  if (st.finished || !canStartPlanDay(pl.id)) { run = null; return; }
  const pr = planProg(pl.id), today = dayKey();
  const saved = pr.run && pr.run.date === today && pr.run.day === st.day ? pr.run : null;
  run = { planId: pl.id, day: st.day, date: today, items: pl.days[st.day], item: saved && Number.isInteger(saved.item) ? saved.item : 0, set: saved && Number.isInteger(saved.set) ? saved.set : 0,
    phase: 'preview', totals: { reps: 0, sec: 0, kcal: 0, sets: 0 }, rest: 0 };
}
function runSave() { planProg(run.planId).run = { date: run.date, day: run.day, item: run.item, set: run.set }; saveState(); }
function runItem() { return run.items[run.item]; }
function runHead() {
  const pl = planOf(run.planId), it = runItem();
  const dots = run.items.map((x, i) => `<i class="${i < run.item ? 'd' : i === run.item ? 'n' : ''}"></i>`).join('');
  return `<div class="rh-top"><a href="#plan/${pl.id}" class="rh-back" aria-label="ออก">‹</a><span>${pl.name} · วันที่ ${run.day + 1}/${pl.days.length}</span></div>` +
    `<div class="rh-dots">${dots}</div>` +
    (it ? `<p class="rh-now">ท่า ${run.item + 1}/${run.items.length} · <b>${planItemName(it)}</b> · เซต ${run.set + 1}/${it.sets}</p>` : '');
}
function drawRun() {
  const head = $('run-head'), body = $('run-content');
  $('run-cam').hidden = true; $('run-stopbox').hidden = true;
  if (!run) {
    const pl = planOf(state.plan);
    head.innerHTML = '';
    body.innerHTML = !pl ? '<p class="lead">ยังไม่ได้เลือกแผน</p><a class="btn primary" href="#plans">เลือกแผนฝึก</a>'
      : `<div class="run-msg"><b>${planStatus(pl.id).finished ? 'จบแผนนี้แล้ว' : 'วันนี้ทำแผนครบแล้ว'}</b><p>กลับมาทำวันถัดไปพรุ่งนี้ ระหว่างนี้ฝึกอิสระหรือสุ่มโจทย์ได้</p>` +
        '<a class="btn" href="#plans">กลับหน้าแผน</a></div>';
    return;
  }
  const it = runItem();
  if (run.phase === 'summary') {
    const t = run.totals;
    head.innerHTML = '';
    body.innerHTML = `<div class="run-sum" id="run-summary"><span class="rs-tag">เสร็จแล้ว</span><h2>ทำครบวันที่ ${run.day + 1}</h2>` +
      `<div class="rs-grid"><div><b>${t.sets}</b><span>เซต</span></div><div><b>${fmt(t.reps)}</b><span>ครั้ง</span></div><div><b>${fmt(t.kcal)}</b><span>kcal</span></div></div>` +
      `<p>ได้โบนัสทำแผนครบวัน <b>+30 XP</b> และ XP จากทุกเซตแล้ว</p><a class="btn primary" href="#plans">กลับหน้าแผน</a><a class="btn" href="#home">หน้าหลัก</a></div>`;
    return;
  }
  head.innerHTML = runHead();
  if (run.phase === 'preview') {
    body.innerHTML = exercisePreviewHtml(it.move, it) +
      `<div class="run-actions"><button type="button" class="btn primary" id="run-begin">เริ่มเซต ${run.set + 1}/${it.sets}</button></div>` +
      '<p class="note">เริ่มครั้งแรกแล้วระบบจะเดินต่อเอง ถึงเป้าแล้วจบเซต พัก 30 วินาที แล้วไปต่อ ไม่ต้องกลับมากดที่มือถือ</p>';
  } else if (run.phase === 'active') {
    const st = isStepItem(it);
    $('cam-stage').hidden = st; $('cam-feedback').hidden = st; $('sp-box').hidden = !st;
    $('run-cam').hidden = false;
    body.innerHTML = st ? `<p class="run-goal">เป้า <b>${fmt(it.steps)} ก้าว</b> · ถือมือถือหรือใส่กระเป๋าแล้ว${it.move === 'jog' ? 'วิ่ง' : 'เดิน'}</p>`
      : `<p class="run-goal">เป้า <b>${targetText({ reps: it.reps, sec: it.sec })}</b> · กล้องนับให้อัตโนมัติ</p>`;
  } else if (run.phase === 'rest') {
    const nx = runItem();
    body.innerHTML = `<div class="run-rest"><span>พัก</span><b id="run-rest">${run.rest}</b><span>วินาที</span>` +
      `<button type="button" class="btn" id="run-skip">ข้ามการพัก ›</button></div>` +
      `<p class="rh-next">ถัดไป: <b>${planItemName(nx)}</b> เซต ${run.set + 1}/${nx.sets} · ${targetText({ reps: nx.reps, sec: nx.sec, steps: nx.steps })}</p>` +
      (run.set === 0 ? exercisePreviewHtml(nx.move, nx) : '');
  }
  $('run-stopbox').hidden = run.phase !== 'active';
}
const isStepItem = it => it.move === 'walk' || it.move === 'jog';
function runBegin() {
  const it = runItem();
  run.phase = 'active';
  if (isStepItem(it)) {
    drawRun();
    if (typeof stepsSetTarget === 'function') stepsSetTarget({ steps: it.steps, kind: it.move, onDone: runSetDone, onAbort: runAbort });
    return;
  }
  setMove(it.move);
  if (pose.active) resetSession();
  camSetTarget({ reps: it.reps, sec: it.sec, onDone: runSetDone, onAbort: runAbort });
  drawRun();
}
function runSetDone(res) {
  if (!run) return;
  const it = runItem();
  run.totals.sets++; run.totals.reps += res.reps || res.steps || 0; run.totals.kcal += res.kcal || 0;
  run.set++;
  if (run.set >= it.sets) { run.item++; run.set = 0; }
  if (run.item >= run.items.length) {
    run.phase = 'summary';
    stopPose(); if (typeof stopSteps === 'function') stopSteps(false);
    completePlanDay(run.planId);
    render();
    return;
  }
  runSave();
  run.phase = 'rest'; run.rest = REST_SEC;
  clearInterval(restIv);
  restIv = setInterval(() => {
    if (!run || run.phase !== 'rest') return clearInterval(restIv);
    run.rest--;
    const el = document.getElementById('run-rest');
    if (el) el.textContent = run.rest;
    if (run.rest <= 0) { clearInterval(restIv); runAfterRest(); }
  }, 1000);
  drawRun();
}
function runAfterRest() {
  clearInterval(restIv);
  // กล้องยังเปิดอยู่: เดินต่อเองโดยไม่ต้องกด / ถ้ากล้องปิดหรือเป็นท่านับก้าว ให้กดเริ่มเอง
  if (pose.active && !isStepItem(runItem())) runBegin();
  else { run.phase = 'preview'; drawRun(); }
}
function runAbort() {
  if (!run || run.phase === 'summary') return;
  run.phase = 'preview';
  runSave();
  toast('หยุดกลางเซต เซตนี้ไม่ถูกนับ');
  if (currentView === 'plans-run') drawRun();
}
document.addEventListener('click', ev => {
  if (ev.target.closest('#run-begin')) runBegin();
  else if (ev.target.closest('#run-skip')) runAfterRest();
  else if (ev.target.closest('#run-stop')) { stopPose(); if (typeof stopSteps === 'function') stopSteps(false); }
  else if (ev.target.closest('[data-plan-start]')) { startPlan(ev.target.closest('[data-plan-start]').dataset.planStart); render(); }
  else if (ev.target.closest('.plan-card')) location.hash = 'plan/' + ev.target.closest('.plan-card').dataset.plan;
});
LEAVE_HOOKS.push((from, to) => {
  if (from === 'plans-run') {
    clearInterval(restIv);
    if (run && run.phase === 'rest') { run.phase = 'preview'; }
    stopPose(); if (typeof stopSteps === 'function') stopSteps(false);
    mountStage(false);
    if (run && run.phase === 'summary') run = null;
  }
  if (to === 'plans-run') { mountStage(true); enterRun(); }
});
HOOKS.push(() => {
  if (currentView === 'plans') renderPlans();
  else if (currentView === 'plan') renderPlanDetail();
  else if (currentView === 'plans-run') drawRun();
  const hp = $('home-plan');
  hp.innerHTML = todayPlanBox(true) || `<div class="plan-today"><div><span class="pt-label">แผนฝึก</span><b>ยังไม่ได้เลือกแผน</b><span class="pt-info">มี 5 แผนสำหรับมือใหม่ พร้อมตัวอย่างท่า</span></div><a class="btn" href="#plans">เลือกแผน ›</a></div>`;
});
if (location.search.includes('test')) {
  window._planTest = { finishSet() { const t = pose.target; if (t) { pose.target = null; t.onDone({ move: pose.move, reps: t.reps || 0, sec: t.sec || 0, kcal: 0 }); } } };
}

/* ============================================================
   Test Log: บันทึกผลทดสอบความแม่นยำ สำหรับบทที่ 4
   กล้อง: ความแม่นยำ = (1 − |ระบบนับได้ − ทำจริง| ÷ ทำจริง) × 100 (ต่ำสุด 0)
   อาหาร: ความแม่นยำ = จำนวนครั้งที่ทายถูก ÷ จำนวนครั้งที่ทดสอบ × 100
   ============================================================ */
const camAcc = t => Math.max(0, (1 - Math.abs(t.counted - t.actual) / t.actual) * 100);
const accClass = a => a >= 90 ? 'acc-good' : a >= 70 ? 'acc-mid' : 'acc-low';
const pct1 = x => (Math.round(x * 10) / 10).toFixed(1);

function camSummary() {
  const trials = (state.trials || []).filter(t => MOVES[t.move]);
  const rows = Object.keys(MOVES).map(id => {
    const ts = trials.filter(t => t.move === id);
    if (!ts.length) return null;
    const actual = ts.reduce((s, t) => s + (Number(t.actual) || 0), 0), counted = ts.reduce((s, t) => s + (Number(t.counted) || 0), 0);
    return { name: MOVES[id].name, unit: MOVES[id].hold ? 'วินาที' : 'ครั้ง', n: ts.length, actual, counted,
      mae: ts.reduce((s, t) => s + Math.abs(t.counted - t.actual), 0) / ts.length,
      acc: ts.reduce((s, t) => s + camAcc(t), 0) / ts.length };
  }).filter(Boolean);
  const all = trials.length ? { n: trials.length, acc: trials.reduce((s, t) => s + camAcc(t), 0) / trials.length } : null;
  return { rows, all };
}

function renderLab() {
  $('lab-formula').textContent = 'สูตร: ความแม่นยำ (%) = (1 − |ระบบนับได้ − ทำจริง| ÷ ทำจริง) × 100 ถ้าต่ำกว่า 0 ให้เป็น 0 ค่าเฉลี่ยคิดจากทุกครั้งที่ทดสอบ ส่วน Plank ใช้หน่วยวินาที (จับเวลาจริงด้วยนาฬิกา)';

  // ---- กล้อง ----
  const sel = $('tr-move');
  if (!sel.options.length) sel.innerHTML = Object.entries(MOVES).map(([id, m]) => `<option value="${id}">${m.name}</option>`).join('');
  const hold = MOVES[sel.value] && MOVES[sel.value].hold;
  $('tr-actual-lbl').textContent = hold ? 'จับเวลาจริง (วินาที)' : 'ทำจริง (ครั้ง)';
  $('tr-counted-lbl').textContent = hold ? 'ระบบนับได้ (วินาที)' : 'ระบบนับได้ (ครั้ง)';
  const lc = state.lastCam && MOVES[state.lastCam.move] ? state.lastCam : null;
  $('lab-last').innerHTML = lc
    ? `<p>ผลจากกล้องล่าสุด: <b>${MOVES[lc.move].name}</b> ระบบนับได้ <b>${Number(lc.counted) || 0}</b> ${MOVES[lc.move].hold ? 'วินาที' : 'ครั้ง'}${lc.partial ? ` (ยังไม่สุด ${Number(lc.partial) || 0} ครั้ง)` : ''} · ${escapeHtml(lc.src)} · ${thaiDate(lc.date)}</p><button type="button" class="btn" id="lab-fill">ใช้ผลนี้กรอกฟอร์ม</button>`
    : '<p class="note">วิธีทดสอบ: ไปที่ Training → กล้องนับท่า ให้ผู้ทดสอบทำท่าตามจำนวนที่กำหนด แล้วกดจบและบันทึก จากนั้นกลับมาหน้านี้ ผลที่ระบบนับได้จะขึ้นให้กดกรอกอัตโนมัติ</p>';

  const cs = camSummary();
  $('lab-cam-table').innerHTML = `<tr><th>ท่า</th><th>แม่นยำ (%)</th><th>ทดสอบ</th><th>ทำจริงรวม</th><th>ระบบนับรวม</th><th>คลาดเฉลี่ย</th></tr>` +
    (cs.rows.length ? cs.rows.map(r => `<tr><td>${r.name}</td><td class="${accClass(r.acc)}">${pct1(r.acc)}</td><td>${r.n}</td><td>${r.actual} ${r.unit}</td><td>${r.counted} ${r.unit}</td><td>${pct1(r.mae)}</td></tr>`).join('') +
      `<tr class="total"><td>รวมทุกท่า</td><td>${pct1(cs.all.acc)}</td><td>${cs.all.n}</td><td></td><td></td><td></td></tr>`
    : '<tr><td colspan="6" class="empty">ยังไม่มีผลทดสอบ</td></tr>');
  const trials = state.trials || [];
  $('lab-cam-list').innerHTML = trials.length
    ? trials.map((t, i) => ({ t, i })).filter(({ t }) => MOVES[t.move]).reverse().map(({ t, i }) => `<li><span>${MOVES[t.move].name} · ${escapeHtml(t.tester)} <span class="meta">${escapeHtml(t.view)} · แสง${escapeHtml(t.light)} · ${escapeHtml(t.src)}</span></span><span class="meta">จริง ${Number(t.actual) || 0} / นับ ${Number(t.counted) || 0} · <b class="${accClass(camAcc(t))}">${pct1(camAcc(t))}%</b> <button type="button" class="del" data-trdel="${i}">ลบ</button></span></li>`).join('')
    : '<li class="empty">ยังไม่มีผลทดสอบ</li>';

}

// ตารางแบบคั่นด้วยแท็บ วางใน Word หรือ Google Docs แล้วกลายเป็นตาราง
function tsv(rows) { return rows.map(r => r.join('\t')).join('\n'); }
async function copyText(text) {
  const box = $('lab-copybox');
  box.value = text;
  try { await navigator.clipboard.writeText(text); box.hidden = true; toast('คัดลอกแล้ว วางในเล่มรายงานได้เลย'); }
  catch (e) { box.hidden = false; box.focus(); box.select(); toast('คัดลอกอัตโนมัติไม่ได้ กดค้างที่กล่องข้อความแล้วเลือกคัดลอก'); }
}

$('tr-move').addEventListener('change', renderLab);
$('form-trial').addEventListener('submit', ev => {
  ev.preventDefault();
  const actual = Number($('tr-actual').value), counted = Number($('tr-counted').value);
  if (!(actual >= 1 && actual <= 999) || !Number.isInteger(actual)) return showError('tr-err', 'จำนวนที่ทำจริงต้องเป็นจำนวนเต็ม 1–999');
  if ($('tr-counted').value === '' || !(counted >= 0 && counted <= 999) || !Number.isInteger(counted)) return showError('tr-err', 'จำนวนที่ระบบนับได้ต้องเป็นจำนวนเต็ม 0–999');
  showError('tr-err', '');
  state.trials = state.trials || [];
  state.trials.push({ date: dayKey(), move: $('tr-move').value, tester: $('tr-tester').value.trim() || 'ไม่ระบุ',
    view: $('tr-view').value, light: $('tr-light').value, src: $('tr-src').value, actual, counted });
  $('tr-actual').value = ''; $('tr-counted').value = '';
  saveState(); renderLab(); toast('บันทึกผลทดสอบแล้ว');
});

document.addEventListener('click', ev => {
  const b = ev.target.closest('button');
  if (!b) return;
  if (b.id === 'lab-fill' && state.lastCam) {
    const lc = state.lastCam;
    $('tr-move').value = lc.move; $('tr-counted').value = lc.counted; $('tr-src').value = lc.src;
    renderLab(); $('tr-actual').focus(); return;
  }
  if (b.dataset.trdel !== undefined) { state.trials.splice(Number(b.dataset.trdel), 1); saveState(); renderLab(); return; }
  if (b.id === 'lab-copy-cam') {
    const cs = camSummary();
    if (!cs.rows.length) return toast('ยังไม่มีผลทดสอบ');
    copyText(tsv([['ท่า', 'จำนวนครั้งที่ทดสอบ', 'ทำจริงรวม', 'ระบบนับได้รวม', 'ค่าคลาดเคลื่อนเฉลี่ย', 'ความแม่นยำเฉลี่ย (%)']]
      .concat(cs.rows.map(r => [r.name, r.n, `${r.actual} ${r.unit}`, `${r.counted} ${r.unit}`, pct1(r.mae), pct1(r.acc)]))
      .concat([['รวมทุกท่า', cs.all.n, '', '', '', pct1(cs.all.acc)]])));
  }
  if (b.id === 'lab-copy-cam-all') {
    const ts = state.trials || [];
    if (!ts.length) return toast('ยังไม่มีผลทดสอบ');
    copyText(tsv([['ครั้งที่', 'วันที่', 'ผู้ทดสอบ', 'ท่า', 'มุมกล้อง', 'แสง', 'แหล่งภาพ', 'ทำจริง', 'ระบบนับได้', 'ความแม่นยำ (%)']]
      .concat(ts.map((t, i) => [i + 1, thaiDate(t.date), t.tester, MOVES[t.move].name, t.view, t.light, t.src, t.actual, t.counted, pct1(camAcc(t))]))));
  }
});
HOOKS.push(() => { if (currentView === 'lab') renderLab(); });


/* ===================================================================
   เอฟเฟกต์ตอบสนอง (juice): อนุภาค ตัวเลขลอย เหรียญวิ่งเข้ากระเป๋า เสียงสั้น
   ใช้แคนวาสแยกของตัวเอง ไม่ยุ่งกับเอฟเฟกต์โปรไฟล์ เคารพการปิดแอนิเมชัน
   =================================================================== */
const juiceCv = document.createElement('canvas');
juiceCv.id = 'juice'; juiceCv.setAttribute('aria-hidden', 'true');
document.body.appendChild(juiceCv);
const jctx = juiceCv.getContext('2d');
const jParts = [], jCoins = [];
let jRun = false, jLast = 0;
function jResize() { const d = Math.min(2, devicePixelRatio || 1); juiceCv.width = innerWidth * d; juiceCv.height = innerHeight * d; jctx.setTransform(d, 0, 0, d, 0, 0); }
addEventListener('resize', jResize); jResize();
function hexRgb(h) { h = (h || '').trim().replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h, 16); return isNaN(n) ? '108,59,240' : `${n >> 16 & 255},${n >> 8 & 255},${n & 255}`; }
const jField = () => hexRgb(getComputedStyle(document.documentElement).getPropertyValue('--field'));
function jStart() { if (!jRun) { jRun = true; jLast = performance.now(); requestAnimationFrame(jLoop); } }
function jLoop(t) {
  const dt = Math.min(50, t - jLast); jLast = t; const k60 = dt / 16.7;
  jctx.clearRect(0, 0, innerWidth, innerHeight);
  jctx.globalCompositeOperation = 'lighter';
  for (let i = jParts.length - 1; i >= 0; i--) {
    const p = jParts[i]; p.life -= dt;
    if (p.life <= 0) { jParts.splice(i, 1); continue; }
    p.vy += p.g * k60; p.vx *= .985; p.vy *= .985; p.x += p.vx * k60; p.y += p.vy * k60; p.rot += p.vr * k60;
    const k = p.life / p.max;
    jctx.fillStyle = `rgba(${p.c},${Math.min(1, k * 1.4)})`;
    if (p.shape === 'rect') { jctx.save(); jctx.translate(p.x, p.y); jctx.rotate(p.rot); jctx.fillRect(-p.s, -p.s * .45, p.s * 2, p.s * .9); jctx.restore(); }
    else if (p.shape === 'star') { jctx.save(); jctx.translate(p.x, p.y); jctx.rotate(p.rot); const r = p.s * (.6 + k * .6); jctx.beginPath(); for (let j = 0; j < 4; j++) { const a = j * Math.PI / 2; jctx.lineTo(Math.cos(a) * r * 2, Math.sin(a) * r * 2); jctx.lineTo(Math.cos(a + Math.PI / 4) * r * .5, Math.sin(a + Math.PI / 4) * r * .5); } jctx.closePath(); jctx.fill(); jctx.restore(); }
    else if (p.shape === 'ring') { jctx.strokeStyle = `rgba(${p.c},${k * .8})`; jctx.lineWidth = 3 * k; jctx.beginPath(); jctx.arc(p.x, p.y, p.s + (1 - k) * p.grow, 0, Math.PI * 2); jctx.stroke(); }
    else { jctx.beginPath(); jctx.arc(p.x, p.y, p.s * k, 0, Math.PI * 2); jctx.fill(); }
  }
  jctx.globalCompositeOperation = 'source-over';
  // เหรียญบินโค้งเข้าหากระเป๋า Gold
  for (let i = jCoins.length - 1; i >= 0; i--) {
    const c = jCoins[i]; c.t += dt;
    if (c.t < 0) continue;
    const u = Math.min(1, c.t / c.dur), e = u * u * (3 - 2 * u);
    const x = (1 - e) * (1 - e) * c.x0 + 2 * (1 - e) * e * c.cx + e * e * c.x1;
    const y = (1 - e) * (1 - e) * c.y0 + 2 * (1 - e) * e * c.cy + e * e * c.y1;
    const r = 6 * (1 - u * .35);
    jctx.save(); jctx.translate(x, y); jctx.rotate(Math.PI / 4);
    jctx.fillStyle = '#F5A524'; jctx.fillRect(-r, -r, r * 2, r * 2);
    jctx.fillStyle = '#FFE08A'; jctx.fillRect(-r * .45, -r * .45, r * .9, r * .9);
    jctx.restore();
    if (u >= 1) { jCoins.splice(i, 1); c.onHit && c.onHit(); }
  }
  if (jParts.length || jCoins.length) requestAnimationFrame(jLoop); else { jRun = false; jctx.clearRect(0, 0, innerWidth, innerHeight); }
}
function jBurst(x, y, o = {}) {
  const { n = 20, c = jField(), sp = 5, life = 650, s = 3.5, g = .12, shape = 'dot' } = o;
  for (let i = 0; i < n && jParts.length < 320; i++) {
    const a = Math.random() * Math.PI * 2, v = sp * (.35 + Math.random());
    jParts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up || 0), life: life * (.6 + Math.random() * .6), max: life, s: s * (.5 + Math.random()), c, g, shape, rot: Math.random() * 6, vr: (Math.random() - .5) * .3 });
  }
  jStart();
}
function jRing(x, y, c, grow = 60) { jParts.push({ x, y, vx: 0, vy: 0, g: 0, life: 380, max: 380, s: 8, grow, c, shape: 'ring', rot: 0, vr: 0 }); jStart(); }

// ตัวเลขลอย (+XP / +G)
function popNum(x, y, text, cls) {
  if (motionOff()) return;
  const n = document.createElement('div');
  n.className = 'jnum ' + (cls || ''); n.textContent = text;
  n.style.left = x + 'px'; n.style.top = y + 'px';
  document.body.appendChild(n);
  n.animate([
    { transform: 'translate(-50%,0) scale(.5)', opacity: 0 },
    { transform: 'translate(-50%,-18px) scale(1.15)', opacity: 1, offset: .22 },
    { transform: 'translate(-50%,-26px) scale(1)', opacity: 1, offset: .6 },
    { transform: 'translate(-50%,-56px) scale(.95)', opacity: 0 }
  ], { duration: 1100, easing: 'cubic-bezier(.2,.8,.2,1)' }).onfinish = () => n.remove();
}
// นับเลขขึ้น
function countUp(el, from, to, ms = 650) {
  if (!el || from === to) return;
  const t0 = performance.now();
  (function f(t) { const u = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - u, 3); el.textContent = fmt(Math.round(from + (to - from) * e)); if (u < 1) requestAnimationFrame(f); })(t0);
}
function bump(el, cls = 'jbump') { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }

// เสียงสังเคราะห์สั้น ๆ ไม่ใช้ไฟล์
let jAc = null;
function sfx(kind, pitch = 1) {
  if (state.settings && state.settings.sfx === false) return;
  try {
    jAc = jAc || new (window.AudioContext || window.webkitAudioContext)();
    if (jAc.state === 'suspended') jAc.resume();
    const now = jAc.currentTime;
    const tone = (f, at, dur, type = 'sine', vol = .05) => {
      const o = jAc.createOscillator(), g = jAc.createGain();
      o.type = type; o.frequency.setValueAtTime(f * pitch * (.97 + Math.random() * .06), now + at);
      g.gain.setValueAtTime(0, now + at); g.gain.linearRampToValueAtTime(vol, now + at + .012);
      g.gain.exponentialRampToValueAtTime(.0001, now + at + dur);
      o.connect(g).connect(jAc.destination); o.start(now + at); o.stop(now + at + dur + .02);
    };
    if (kind === 'tick') tone(880, 0, .05, 'triangle', .025);
    else if (kind === 'coin') { tone(988, 0, .09, 'triangle', .04); tone(1319, .07, .16, 'triangle', .04); }
    else if (kind === 'claim') { tone(523, 0, .12); tone(659, .08, .12); tone(784, .16, .22); }
    else if (kind === 'reveal') { tone(392, 0, .08, 'triangle', .04); tone(784, .06, .2, 'sine', .05); }
    else if (kind === 'level') { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .09, .35, 'sine', .05)); tone(1568, .42, .5, 'triangle', .03); }
  } catch (e) { /* เบราว์เซอร์ไม่รองรับเสียง */ }
}

// รับรางวัล: ประกายจากปุ่ม ตัวเลขลอย เหรียญวิ่งเข้ากระเป๋า แล้วนับเลข Gold ขึ้น
function juiceClaim(rect, xp, g0) {
  const gold = Math.ceil(xp / 2), chip = document.querySelector('.topbar .gold-chip'), top = $('top-gold');
  const g1 = state.gold || 0;
  sfx('claim');
  const cx = rect ? rect.left + rect.width / 2 : innerWidth / 2, cy = rect ? rect.top + rect.height / 2 : innerHeight * .45;
  popNum(cx - 26, cy - 8, `+${xp} XP`, 'xp');
  popNum(cx + 34, cy + 6, `+${gold} G`, 'g');
  bump(document.querySelector('.hero .xpbar'), 'jglow');
  if (motionOff()) { return; }
  jRing(cx, cy, jField(), 46);
  jBurst(cx, cy, { n: 18, sp: 5, life: 600, s: 3, up: 1.5 });
  jBurst(cx, cy, { n: 8, c: '255,139,199', sp: 4, life: 700, s: 3.2, shape: 'star', g: .05 });
  if (top) top.textContent = fmt(g0);
  if (!chip) { countUp(top, g0, g1); return; }
  const cr = chip.getBoundingClientRect(), tx = cr.left + 18, ty = cr.top + cr.height / 2;
  const nC = Math.min(8, 3 + Math.round(gold / 5));
  let landed = 0;
  for (let i = 0; i < nC; i++) {
    jCoins.push({ t: -i * 55, dur: 560 + Math.random() * 120, x0: cx + (Math.random() - .5) * 30, y0: cy + (Math.random() - .5) * 16,
      cx: (cx + tx) / 2 + (Math.random() - .5) * 120, cy: Math.min(cy, ty) - 60 - Math.random() * 60, x1: tx, y1: ty,
      onHit: () => { landed++; sfx('coin', 1 + landed * .04); bump(chip); if (landed === 1) countUp(top, g0, g1, 520); jBurst(tx, ty, { n: 4, c: '245,165,36', sp: 2.5, life: 320, s: 2.2, g: .02 }); } });
  }
  jStart();
}
// เลเวลอัป: แสงหมุนด้านหลัง ระเบิดกระดาษสี เสียงคอร์ดขึ้น
function juiceLevelUp() {
  sfx('level');
  if (motionOff()) return;
  const cx = innerWidth / 2, cy = innerHeight * .42;
  setTimeout(() => {
    jRing(cx, cy, '255,255,255', 140);
    const cols = ['255,214,243', '196,181,255', '255,224,138', '255,255,255', '139,92,246'];
    for (let i = 0; i < 5; i++) jBurst(cx, cy, { n: 16, c: cols[i], sp: 8, life: 1400, s: 4.5, g: .16, shape: 'rect', up: 3 });
    jBurst(cx, cy, { n: 14, c: '255,255,255', sp: 6, life: 900, s: 3, shape: 'star', g: 0 });
  }, 120);
}
// เปิดผลการสุ่ม: การ์ดเด้ง ประกายเล็ก ๆ
function juiceReveal(card) {
  sfx('reveal');
  bump(card, 'jpop');
  if (motionOff() || !card) return;
  const r = card.getBoundingClientRect();
  jBurst(r.left + r.width / 2, r.top + r.height / 2, { n: 14, sp: 5, life: 600, s: 3, shape: 'star', g: .02 });
}

/* ===================================================================
   เหรียญตรา (Achievements): ตรวจจากข้อมูลออกกำลังกายจริง ได้ Gold เป็นรางวัล
   =================================================================== */
const ACH_ICONS = {
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18"/>',
  dumbbell: '<path d="M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12"/>',
  flame: '<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5.5 1.5 1.5 2.3 2.5 2.5-.7-2.7-.2-5.6.5-8z"/>',
  timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M10 2h4"/>',
  dice: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M9 9h.01M15 15h.01M15 9h.01M9 15h.01" stroke-width="3"/>',
  map: '<path d="M4 6l5-2 6 2 5-2v14l-5 2-6-2-5 2z"/><path d="M9 4v14M15 6v14"/>',
  crown: '<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>',
  bag: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  shoe: '<path d="M3 16c0-3 1-6 3-8l3 3 3-1 4 3c2 1 5 1 5 3v2H3z"/>',
  hold: '<path d="M4 15h16M6 15l2-6h8l2 6"/><circle cx="12" cy="6" r="2"/>',
};
const sumReps = f => state.workouts.filter(f).reduce((n, w) => n + (w.reps || 0), 0);
function bestStreak() {
  const days = [...new Set(state.workouts.map(w => w.date))].sort();
  let best = 0, run = 0, prev = null;
  days.forEach(d => { run = prev && dayKey(addDays(fromKey(prev), 1)) === d ? run + 1 : 1; best = Math.max(best, run); prev = d; });
  return best;
}
const planDaysDone = () => Object.values(state.planProgress || {}).reduce((n, pr) => n + (pr.done || []).length, 0);
// tier: 1 ทองแดง 2 เงิน 3 ทอง (มีผลกับสีและ Gold ที่ได้)
const ACHIEVEMENTS = [
  { id: 'first', name: 'ก้าวแรก', desc: 'ออกกำลังกายครั้งแรก', icon: 'spark', tier: 1, goal: 1, val: () => state.workouts.length },
  { id: 'reps100', name: 'ร้อยครั้งแรก', desc: 'ทำท่ารวมครบ 100 ครั้ง', icon: 'dumbbell', tier: 1, goal: 100, val: () => sumReps(w => w.src === 'camera') },
  { id: 'reps1000', name: 'พันครั้ง', desc: 'ทำท่ารวมครบ 1,000 ครั้ง', icon: 'dumbbell', tier: 3, goal: 1000, val: () => sumReps(w => w.src === 'camera') },
  { id: 'squat100', name: 'ขาเหล็ก', desc: 'สควอทรวม 100 ครั้ง', icon: 'dumbbell', tier: 2, goal: 100, val: () => sumReps(w => w.exId === 'squat') },
  { id: 'plank5', name: 'แกนกลางมั่นคง', desc: 'ค้างแพลงก์รวม 5 นาที', icon: 'hold', tier: 2, goal: 300, unit: 'วินาที', val: () => state.workouts.filter(w => w.exId === 'plank').reduce((n, w) => n + (w.sec || 0), 0) },
  { id: 'streak3', name: 'ติดเป็นนิสัย', desc: 'ออกกำลังกาย 3 วันติด', icon: 'flame', tier: 1, goal: 3, unit: 'วัน', val: bestStreak },
  { id: 'streak7', name: 'ครบสัปดาห์', desc: 'ออกกำลังกาย 7 วันติด', icon: 'flame', tier: 2, goal: 7, unit: 'วัน', val: bestStreak },
  { id: 'streak30', name: 'ไฟไม่มอด', desc: 'ออกกำลังกาย 30 วันติด', icon: 'flame', tier: 3, goal: 30, unit: 'วัน', val: bestStreak },
  { id: 'min300', name: 'สะสมเวลา', desc: 'ออกกำลังกายรวม 300 นาที', icon: 'timer', tier: 2, goal: 300, unit: 'นาที', val: () => state.workouts.reduce((n, w) => n + (w.min || 0), 0) },
  { id: 'steps10k', name: 'นักเดิน', desc: 'เดินหรือวิ่งรวม 10,000 ก้าว', icon: 'shoe', tier: 2, goal: 10000, unit: 'ก้าว', val: () => state.workouts.filter(w => w.exId === 'walk' || w.exId === 'jog').reduce((n, w) => n + (Number(w.steps) || 0), 0) },
  { id: 'pick10', name: 'นักเสี่ยงดวง', desc: 'ทำโจทย์ที่สุ่มได้ 10 ข้อ', icon: 'dice', tier: 1, goal: 10, unit: 'ข้อ', val: () => state.picks.filter(r => r.challenge).length },
  { id: 'plan7', name: 'มีวินัย', desc: 'ฝึกตามแผนครบ 7 วัน', icon: 'map', tier: 2, goal: 7, unit: 'วัน', val: planDaysDone },
  { id: 'planDone', name: 'จบหลักสูตร', desc: 'ฝึกจบแผนครบ 1 แผน', icon: 'map', tier: 3, goal: 1, unit: 'แผน', val: () => PLANS.filter(pl => planStatus(pl.id).finished).length },
  { id: 'quest20', name: 'นักล่าภารกิจ', desc: 'รับรางวัลภารกิจ 20 ครั้ง', icon: 'flag', tier: 2, goal: 20, unit: 'ครั้ง', val: () => Object.keys(state.claimed || {}).length },
  { id: 'lv5', name: 'แรงก์ D', desc: 'ถึงเลเวล 5', icon: 'crown', tier: 1, goal: 5, unit: 'เลเวล', val: () => levelInfo(state.xp).level },
  { id: 'lv10', name: 'แรงก์ C', desc: 'ถึงเลเวล 10', icon: 'crown', tier: 3, goal: 10, unit: 'เลเวล', val: () => levelInfo(state.xp).level },
  { id: 'shop1', name: 'นักสะสม', desc: 'แลกของตกแต่งชิ้นแรก', icon: 'bag', tier: 1, goal: 1, unit: 'ชิ้น', val: () => (state.purchases || []).length },
];
const ACH_GOLD = { 1: 30, 2: 60, 3: 120 };
const ACH_TIER = { 1: 'ทองแดง', 2: 'เงิน', 3: 'ทอง' };
const achIcon = (k, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ACH_ICONS[k] || ACH_ICONS.spark}</svg>`;
let achQueue = [], achShowing = false;

// ตรวจว่ามีเหรียญใหม่ไหม ครั้งแรกที่ระบบนี้เริ่มทำงาน ปลดล็อกของเดิมแบบเงียบ ๆ (ไม่แจก Gold ย้อนหลัง)
function checkAchievements() {
  if (!state.profile) return;
  const first = !state.achv;
  state.achv = state.achv || {};
  const fresh = [];
  ACHIEVEMENTS.forEach(a => {
    if (state.achv[a.id]) return;
    let v = 0; try { v = a.val(); } catch (e) { v = 0; }
    if (v >= a.goal) { state.achv[a.id] = dayKey(); if (!first) fresh.push(a); }
  });
  if (first || fresh.length) saveState();
  if (!fresh.length) return;
  fresh.forEach(a => { state.gold = (state.gold || 0) + ACH_GOLD[a.tier]; });
  if (fresh.length && $('top-gold')) $('top-gold').textContent = fmt(state.gold);
  saveState();
  achQueue.push(...fresh);
  if (!achShowing) showNextAch();
}
function showNextAch() {
  const a = achQueue.shift();
  if (!a) { achShowing = false; if (typeof render === 'function') render(); return; }
  achShowing = true;
  const el = document.createElement('div');
  el.className = `ach-pop t${a.tier}`; el.setAttribute('aria-hidden', 'true');
  toast(`ปลดล็อกเหรียญตรา ${a.name} · +${ACH_GOLD[a.tier]} G`);
  el.innerHTML = `<span class="ach-medal t${a.tier}">${achIcon(a.icon)}</span><span class="ap-text"><small>ปลดล็อกเหรียญตรา${ACH_TIER[a.tier]}</small><b>${escapeHtml(a.name)}</b><em>${escapeHtml(a.desc)} · +${ACH_GOLD[a.tier]} G</em></span>`;
  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add('in'));
  setTimeout(() => {
    sfx('level', a.tier === 3 ? 1 : 1.25);
    if (!motionOff()) {
      const r = el.querySelector('.ach-medal').getBoundingClientRect();
      const col = a.tier === 3 ? '255,200,80' : a.tier === 2 ? '200,210,235' : '230,150,100';
      jRing(r.left + r.width / 2, r.top + r.height / 2, col, 50);
      jBurst(r.left + r.width / 2, r.top + r.height / 2, { n: 16, c: col, sp: 5, life: 800, s: 3, shape: 'star', g: .04 });
    }
  }, 260);
  setTimeout(() => { el.classList.remove('in'); setTimeout(() => { el.remove(); showNextAch(); }, 350); }, 3000);
}
function renderAchievements() {
  if (!$('pf-ach')) return;
  const got = state.achv || {};
  const n = ACHIEVEMENTS.filter(a => got[a.id]).length;
  $('ach-count').textContent = `${n} / ${ACHIEVEMENTS.length}`;
  const order = ACHIEVEMENTS.slice().sort((x, y) => (got[y.id] ? 1 : 0) - (got[x.id] ? 1 : 0));
  $('pf-ach').innerHTML = order.map(a => {
    const ok = !!got[a.id];
    let v = 0; try { v = a.val(); } catch (e) { v = 0; }
    const pct = Math.min(100, Math.round(v / a.goal * 100));
    return `<div class="ach ${ok ? 'ok' : ''}" title="${escapeHtml(a.desc)}">` +
      `<span class="ach-medal t${a.tier}">${achIcon(a.icon)}</span>` +
      `<b>${escapeHtml(a.name)}</b><span class="ach-desc">${escapeHtml(a.desc)}</span>` +
      (ok ? `<span class="ach-date">ได้เมื่อ ${thaiDate(got[a.id])}</span>`
          : `<span class="ach-bar"><i style="width:${pct}%"></i></span><span class="ach-prog">${fmt(Math.min(v, a.goal))} / ${fmt(a.goal)}${a.unit ? ' ' + a.unit : ''}</span>`) +
      `</div>`;
  }).join('');
}

/* ===================================================================
   สำรองและกู้คืนข้อมูล (ไฟล์ JSON)
   =================================================================== */
function renderBackup() {
  if (!$('bk-info')) return;
  const last = state.lastBackup;
  $('bk-info').innerHTML = last
    ? `สำรองล่าสุด <b>${thaiDate(last)}</b> · มีประวัติ ${fmt(state.workouts.length)} รายการ`
    : `ยังไม่เคยสำรองข้อมูล · ข้อมูลเก็บอยู่ในเบราว์เซอร์นี้เท่านั้น ถ้าล้างเบราว์เซอร์ข้อมูลจะหาย`;
}
$('btn-export').addEventListener('click', () => {
  state.lastBackup = dayKey(); saveState();
  const data = { app: 'dailypick', version: 1, exported: new Date().toISOString(), state };
  const blob = new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `dailypick-backup-${dayKey()}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  renderBackup(); toast('บันทึกไฟล์สำรองแล้ว');
});
let pendingImport = null;
$('btn-import').addEventListener('click', () => $('bk-file').click());
$('bk-file').addEventListener('change', async e => {
  const f = e.target.files && e.target.files[0];
  e.target.value = '';
  if (!f) return;
  try {
    const data = JSON.parse(await f.text());
    const st = data && data.app === 'dailypick' ? data.state : null;
    if (!st || typeof st !== 'object' || !Array.isArray(st.workouts) || !Number.isFinite(st.xp) || st.xp < 0) throw new Error('bad');
    pendingImport = st;
    const name = st.profile && st.profile.name ? st.profile.name : 'ไม่มีชื่อ';
    const lv = levelInfo(st.xp).level;
    $('import-msg').innerHTML = `ไฟล์นี้เป็นข้อมูลของ <b>${escapeHtml(name)}</b> · Lv.${lv} · ประวัติ ${fmt(st.workouts.length)} รายการ<br>ข้อมูลปัจจุบันในเครื่องนี้จะถูกแทนที่ทั้งหมด`;
    $('import-confirm').hidden = false;
    $('btn-import-no').focus();
  } catch (err) {
    pendingImport = null; $('import-confirm').hidden = true;
    toast('ไฟล์นี้ไม่ใช่ไฟล์สำรองของ Daily Pick');
  }
});
$('btn-import-no').addEventListener('click', () => { pendingImport = null; $('import-confirm').hidden = true; });
$('btn-import-yes').addEventListener('click', () => {
  if (!pendingImport) return;
  state = normalizeState(pendingImport); saveState(); pendingImport = null;
  $('import-confirm').hidden = true; currentPick = null;
  toast('นำเข้าข้อมูลเรียบร้อย'); location.hash = 'home'; route();
});

/* ===================================================================
   ติดตั้งเป็นแอป (PWA): service worker + ปุ่มติดตั้ง
   =================================================================== */
// var และ function เพื่อให้ใช้ได้ตั้งแต่การวาดหน้าจอครั้งแรก (ก่อนสคริปต์ส่วนนี้ทำงาน)
var installEvt = null;
function isStandalone() { return window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; }
function isIOS() { return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
function renderInstall() {
  if (!$('install-box')) return;
  const ios = isIOS();
  if (isStandalone()) {
    $('install-title').textContent = 'ติดตั้งแล้ว';
    $('install-msg').textContent = 'กำลังเปิดแบบแอป ใช้งานได้แม้ไม่มีอินเทอร์เน็ต';
    $('btn-install').hidden = true; $('install-ios').hidden = true; return;
  }
  $('btn-install').hidden = !installEvt;
  $('install-ios').hidden = !(ios && !installEvt);
  if (!installEvt && !ios) $('install-msg').textContent = 'เปิดเมนูของเบราว์เซอร์ (⋮) แล้วเลือก "ติดตั้งแอป" หรือ "เพิ่มลงในหน้าจอหลัก"';
}
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; renderInstall(); });
addEventListener('appinstalled', () => { installEvt = null; toast('ติดตั้ง Daily Pick แล้ว'); renderInstall(); });
$('btn-install').addEventListener('click', async () => {
  if (!installEvt) return;
  installEvt.prompt();
  try { await installEvt.userChoice; } catch (e) { /* ผู้ใช้ปิดหน้าต่าง */ }
  installEvt = null; renderInstall();
});
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
  addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => { /* เปิดในที่ที่ใช้ service worker ไม่ได้ เช่นตัวอย่างใน Claude */ }); });
}

// เพิ่มการวาดเหรียญตราและตรวจปลดล็อกทุกครั้งที่หน้าจอวาดใหม่
const renderBase = render;
render = function () {
  renderBase();
  try { if (state.profile) { checkAchievements(); renderAchievements(); } } catch (e) { /* ไม่ให้เหรียญตราทำหน้าจอพัง */ }
};
startApp();
