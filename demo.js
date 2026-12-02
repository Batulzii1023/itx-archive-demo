/*
 * Өмнөговь аймгийн ИТХ — Цахим архив · ДЕМО
 * Сервергүй, бүх өгөгдөл энэ браузерт (localStorage). Файл хаашаа ч илгээгдэхгүй.
 * Жинхэнэ систем: https://github.com/Batulzii1023/itx-archive
 */
(() => {
  'use strict';

  // ---------- Тогтмол (жинхэнэ системийн src/sections.js-тэй ижил) ----------
  const SECTIONS = [
    { key: 'members', folder: '01_Гишүүд', label: 'Гишүүдийн архив', desc: 'Гишүүн бүрийн хувийн хавтас', icon: 'users', perUser: true, monthly: true },
    { key: 'meetings', folder: '02_Хурал_хуралдаан', label: 'Хуралдааны архив', desc: 'Тогтоол, протокол, хурлын зураг бичлэг', icon: 'calendar', datedTopic: true },
    { key: 'office', folder: '03_Тамгын_газар', label: 'Албан бичиг', desc: 'Тайлан, гэрээ, ирсэн явсан бичиг', icon: 'doc' },
    { key: 'media', folder: '04_Медиа', label: 'Зураг, бичлэг', desc: 'Төрлөөр нь автоматаар ангилна', icon: 'image', monthly: true, byType: true },
    { key: 'archive', folder: '05_Архив', label: 'Өмнөх оны архив', desc: 'Хаагдсан он', icon: 'box' },
    { key: 'public', folder: '06_Нийтийн', label: 'Нийтийн сан', desc: 'Дүрэм журам, загвар маягт', icon: 'book' },
  ];
  const MEDIA = { image: 'Зураг', video: 'Бичлэг', other: 'Бусад' };
  const LEVEL_NAME = { 0: '—', 1: 'Унших', 2: 'Бичих', 3: 'Удирдах' };
  const LEVEL_HELP = { 1: 'Харах, татах', 2: 'Унших + файл оруулах, фолдер үүсгэх, өөрийн оруулсныг устгах', 3: 'Бичих + бусдын файл, фолдерыг устгах' };
  const SCOPE_LABEL = { all: '', own: 'өөрийн хавтас', others: 'бусдын хавтас' };
  const sectionByKey = (k) => SECTIONS.find((s) => s.key === k) || null;
  const scopesOf = (s) => (s.perUser ? ['own', 'others'] : ['all']);
  const matrixRows = () => SECTIONS.flatMap((s) => scopesOf(s).map((scope) => ({ section: s, scope })));

  const ROLES0 = [
    { key: 'chair', name: 'Дарга', description: 'ИТХ-ын дарга, удирдлага', has_folder: 1, builtin: 1 },
    { key: 'member', name: 'Гишүүн', description: 'ИТХ-ын төлөөлөгч', has_folder: 1, builtin: 1 },
    { key: 'staff', name: 'Ажилтан', description: 'Тамгын газрын ажилтан', builtin: 1 },
    { key: 'archivist', name: 'Архивч', description: 'Архив, хэвлэл мэдээллийн ажилтан', builtin: 1 },
    { key: 'admin', name: 'IT админ', description: 'Систем, хэрэглэгч, эрх удирдана', is_admin: 1, require_2fa: 1, builtin: 1 },
  ];
  const PERMS0 = {
    members: { own: { chair: 3, member: 3 }, others: { chair: 1 } },
    meetings: { all: { chair: 3, member: 1, staff: 3, archivist: 1 } },
    office: { all: { chair: 1, staff: 3, archivist: 1 } },
    media: { all: { chair: 1, member: 1, staff: 3, archivist: 3 } },
    archive: { all: { chair: 1, member: 1, staff: 1, archivist: 3 } },
    public: { all: { chair: 3, member: 1, staff: 3, archivist: 1 } },
  };

  // ---------- Огноо ----------
  const pad = (n) => String(n).padStart(2, '0');
  const now = new Date();
  const Y = now.getFullYear();
  const M = now.getMonth() + 1;
  const isoDay = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const today = isoDay(now);
  const daysAgo = (n, h = 10) => {
    const d = new Date(now);
    d.setDate(d.getDate() - n);
    d.setHours(h, 15, 0, 0);
    return d;
  };
  const monthFolder = (m) => `${pad(m)}-сар`;

  // ---------- Жишээ өгөгдөл ----------
  function seed() {
    const users = [
      { id: 1, username: 'darga.b', display_name: 'Г. Батбаяр', role: 'chair', folder: 'Г._Батбаяр', position: 'ИТХ-ын дарга', phone: '9900-0001', email: 'darga@demo.mn', totp: true },
      { id: 2, username: 'bold.b', display_name: 'Б. Болд', role: 'member', folder: 'Б._Болд', position: 'Төлөөлөгч, 1-р тойрог', phone: '9900-0002', email: 'bold@demo.mn' },
      { id: 3, username: 'ganaa.g', display_name: 'Г. Ганаа', role: 'member', folder: 'Г._Ганаа', position: 'Төлөөлөгч, 2-р тойрог', phone: '9900-0003' },
      { id: 4, username: 'tsetseg.ts', display_name: 'Ц. Цэцэг', role: 'member', folder: 'Ц._Цэцэг', position: 'Төлөөлөгч, 3-р тойрог', phone: '9900-0004' },
      { id: 5, username: 'saraa.d', display_name: 'Д. Сараа', role: 'staff', position: 'Хурлын нарийн бичиг', phone: '9900-0005', email: 'saraa@demo.mn' },
      { id: 6, username: 'khurel.kh', display_name: 'Х. Хүрэл', role: 'archivist', position: 'Архивч', phone: '9900-0006' },
      { id: 7, username: 'admin', display_name: 'IT админ', role: 'admin', position: 'Мэдээллийн технологи', totp: true },
    ];
    const files = [];
    const add = (section, path, size, date, by) => files.push({ section, path, size, mtime: date.getTime(), by });
    const ym = (d) => `${d.getFullYear()}/${monthFolder(d.getMonth() + 1)}`;
    const dp = (d) => isoDay(d);
    // Гишүүд
    const memberFiles = [
      ['Б._Болд', 'bold.b', [['Сонгогчидтой_уулзалт_01.jpg', 3.2e6, 3], ['Сонгогчидтой_уулзалт_02.jpg', 2.9e6, 3], ['Иргэдийн_санал.pdf', 4.1e5, 9], ['Тойргийн_тайлан.docx', 8.2e4, 38], ['Сумын_хурал.mp4', 1.8e8, 41]]],
      ['Г._Ганаа', 'ganaa.g', [['Ажлын_тайлан.pdf', 6.4e5, 5], ['Талбайн_зураг.jpg', 4.4e6, 12], ['Уулзалт.jpg', 3.1e6, 44]]],
      ['Ц._Цэцэг', 'tsetseg.ts', [['Санал_хүсэлт.docx', 5.1e4, 7], ['Сургуулийн_нээлт.jpg', 3.6e6, 20]]],
      ['Г._Батбаяр', 'darga.b', [['Илтгэл.pptx', 2.2e6, 2], ['Хурлын_үг.docx', 4.7e4, 16]]],
    ];
    for (const [folder, by, list] of memberFiles) {
      for (const [name, size, ago] of list) {
        const d = daysAgo(ago);
        add('members', `${folder}/${ym(d)}/${dp(d)}_${name}`, size, d, by);
      }
      const old = new Date(Y - 1, 10, 14, 11);
      add('members', `${folder}/${Y - 1}/11-сар/${dp(old)}_Жилийн_тайлан.pdf`, 9.4e5, old, by);
    }
    // Хурал
    const meet = [
      [daysAgo(4), 'Ээлжит_хуралдаан', ['Тогтоол_01.pdf', 'Тогтоол_02.pdf', 'Протокол.docx', 'Хуралдааны_зураг_01.jpg', 'Хуралдааны_зураг_02.jpg', 'Хуралдаан.mp4']],
      [daysAgo(19), 'Тэргүүлэгчдийн_хурал', ['Материал.pdf', 'Протокол.docx']],
      [daysAgo(46), 'Ээлжит_хуралдаан', ['Тогтоол.pdf', 'Бичлэг.mp4']],
    ];
    for (const [d, topic, names] of meet) {
      for (const n of names) {
        const size = n.endsWith('.mp4') ? 3.4e8 : n.endsWith('.jpg') ? 3.8e6 : 5.5e5;
        add('meetings', `${d.getFullYear()}/${dp(d)}_${topic}/${dp(d)}_${n}`, size, d, 'saraa.d');
      }
    }
    // Албан бичиг
    [['Албан_бичиг', 'Ирсэн_бичиг_А-124.pdf', 6], ['Албан_бичиг', 'Явсан_бичиг_Б-88.pdf', 11], ['Тайлан', `${Y}_оны_төсвийн_тайлан.xlsx`, 1], ['Тайлан', 'Улирлын_тайлан.pdf', 33], ['Гэрээ', 'Хамтын_ажиллагааны_гэрээ.pdf', 27]].forEach(([sub, n, ago]) => {
      const d = daysAgo(ago);
      add('office', `${d.getFullYear()}/${sub}/${dp(d)}_${n}`, 4.2e5, d, 'saraa.d');
    });
    // Медиа
    for (let i = 1; i <= 8; i++) {
      const d = daysAgo(i * 3, 9 + i);
      add('media', `Зураг/${ym(d)}/${dp(d)}_Арга_хэмжээ_${pad(i)}.jpg`, 3e6 + i * 1e5, d, 'khurel.kh');
    }
    [2, 15].forEach((ago) => {
      const d = daysAgo(ago);
      add('media', `Бичлэг/${ym(d)}/${dp(d)}_Мэдээ.mp4`, 2.4e8, d, 'khurel.kh');
    });
    // Архив, нийтийн
    for (const [y, sub, n] of [[Y - 1, '02_Хурал_хуралдаан', 'Тогтоолын_эмхтгэл.pdf'], [Y - 1, '03_Тамгын_газар', 'Жилийн_тайлан.pdf'], [Y - 2, '02_Хурал_хуралдаан', 'Тогтоолын_эмхтгэл.pdf']]) {
      const d = new Date(y, 11, 20, 10);
      add('archive', `${y}/${sub}/${dp(d)}_${n}`, 2.1e6, d, 'khurel.kh');
    }
    [['Дүрэм_журам', 'ИТХ-ын_дотоод_журам.pdf', 60], ['Загвар_маягт', 'Санал_хүсэлтийн_маягт.docx', 25]].forEach(([sub, n, ago]) => {
      const d = daysAgo(ago);
      add('public', `${d.getFullYear()}/${sub}/${dp(d)}_${n}`, 1.8e5, d, 'saraa.d');
    });

    // Энэ он/сарын хоосон фолдерууд (жинхэнэ систем автоматаар үүсгэдэг)
    const folders = [];
    for (const u of users) if (u.folder) folders.push(`members/${u.folder}/${Y}/${monthFolder(M)}`);
    for (const t of Object.values(MEDIA)) folders.push(`media/${t}/${Y}/${monthFolder(M)}`);
    for (const k of ['meetings', 'office', 'public']) folders.push(`${k}/${Y}`);

    const perms = {};
    for (const [sec, scopes] of Object.entries(PERMS0)) for (const [scope, roles] of Object.entries(scopes)) for (const [r, l] of Object.entries(roles)) perms[`${r}|${sec}|${scope}`] = l;

    const audit = files
      .slice()
      .sort((a, b) => b.mtime - a.mtime)
      .slice(0, 12)
      .map((f) => ({ at: f.mtime, username: f.by, action: 'upload', target: `${f.section}:${f.path}` }));

    return { v: 1, users, roles: ROLES0.map((r) => ({ require_2fa: 0, has_folder: 0, is_admin: 0, ...r })), perms, overrides: {}, files, folders, audit, me: null, nextId: 8 };
  }

  // ---------- Төлөв ----------
  const KEY = 'itx-demo-v1';
  let S;
  try {
    S = JSON.parse(localStorage.getItem(KEY) || 'null');
  } catch {
    S = null;
  }
  if (!S || S.v !== 1) S = seed();
  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(S));
    } catch {
      /* хувийн цонх — санах ойд л үлдэнэ */
    }
  };
  const me = () => S.users.find((u) => u.id === S.me) || null;
  const roleOf = (k) => S.roles.find((r) => r.key === k) || null;
  const roleName = (k) => roleOf(k)?.name || k;
  const isAdmin = (u) => !!roleOf(u?.role)?.is_admin;
  const logA = (action, target, detail) => {
    S.audit.unshift({ at: Date.now(), username: me()?.username || '—', action, target, detail });
    S.audit = S.audit.slice(0, 300);
  };

  // ---------- Эрх (жинхэнэ системийн src/perms.js-тэй ижил) ----------
  const roleLevel = (role, sec, scope) => S.perms[`${role}|${sec}|${scope}`] ?? 0;
  const override = (uid, sec, scope) => S.overrides[`${uid}|${sec}|${scope}`];
  const level = (u, sec, scope) => override(u.id, sec, scope) ?? roleLevel(u.role, sec, scope);
  function access(u, s, segs) {
    if (s.perUser) {
      const own = u.folder ? level(u, s.key, 'own') : 0;
      const others = level(u, s.key, 'others');
      if (!segs.length) return own || others ? 1 : 0;
      if (u.folder && segs[0] === u.folder) return own;
      return others;
    }
    return level(u, s.key, 'all');
  }
  function summary(u, s) {
    if (s.perUser) {
      const own = u.folder ? level(u, s.key, 'own') : 0;
      const others = level(u, s.key, 'others');
      return { level: Math.max(own, others), read: own > 0 || others > 0, write: own >= 2 };
    }
    const l = level(u, s.key, 'all');
    return { level: l, read: l >= 1, write: l >= 2 };
  }
  const readable = (u) => SECTIONS.filter((s) => summary(u, s).read);
  const writable = (u) => SECTIONS.filter((s) => summary(u, s).write);

  // ---------- Туслах ----------
  const h = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const href = (path, params = {}) => {
    const q = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== '' && v != null)).toString();
    return h(`#${path}${q ? `?${q}` : ''}`);
  };
  const size = (n) => {
    if (n == null) return '—';
    if (n < 1024) return `${n} B`;
    const u = ['KB', 'MB', 'GB', 'TB'];
    let i = -1;
    do {
      n /= 1024;
      i++;
    } while (n >= 1024 && i < u.length - 1);
    return `${n.toFixed(n < 10 ? 1 : 0)} ${u[i]}`;
  };
  const dt = (ms) => {
    const d = new Date(ms);
    return `${isoDay(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };
  const dOnly = (ms) => isoDay(new Date(ms)).replace(/-/g, '.');
  const num = (n) => Number(n).toLocaleString('en-US');
  const initials = (n) => {
    const p = String(n || '?').split(/[\s.]+/).filter(Boolean);
    return ((p[0]?.[0] || '') + (p.length > 1 ? p.at(-1)[0] : '')).toUpperCase();
  };
  const kindOf = (name) => {
    const e = name.split('.').pop().toLowerCase();
    if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'heic'].includes(e)) return 'image';
    if (['mp4', 'mov', 'm4v', 'avi', 'mkv', '3gp', 'webm'].includes(e)) return 'video';
    if (['mp3', 'm4a', 'wav', 'aac'].includes(e)) return 'audio';
    if (e === 'pdf') return 'pdf';
    return 'other';
  };
  const cleanName = (s) => String(s || '').normalize('NFC').replace(/[\u0000-\u001f<>:"/\\|?*]/g, '_').replace(/\s+/g, ' ').trim().replace(/^[.\s]+|[.\s]+$/g, '');
  const topicFolder = (s) => cleanName(s).replace(/ /g, '_').slice(0, 80);

  const svg = (p) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  const I = {
    folder: svg('<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>'),
    other: svg('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>'),
    pdf: svg('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h4"/>'),
    doc: svg('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h6"/>'),
    image: svg('<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>'),
    video: svg('<rect x="3" y="5" width="13" height="14" rx="2"/><path d="m16 10 5-3v10l-5-3z"/>'),
    audio: svg('<path d="M9 18V6l10-2v12"/><circle cx="6" cy="18" r="3"/><circle cx="16" cy="16" r="3"/>'),
    users: svg('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.8c2 .7 3.5 2.4 3.5 5.2"/>'),
    calendar: svg('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
    box: svg('<path d="M3 7h18v4H3z"/><path d="M5 11v9h14v-9M10 15h4"/>'),
    book: svg('<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M8 7h7"/>'),
    upload: svg('<path d="M12 16V4"/><path d="m6 10 6-6 6 6"/><path d="M4 20h16"/>'),
    download: svg('<path d="M12 4v12"/><path d="m6 10 6 6 6-6"/><path d="M4 20h16"/>'),
    search: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
    home: svg('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'),
    key: svg('<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3"/>'),
    server: svg('<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01"/>'),
    list: svg('<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>'),
    camera: svg('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'),
    plus: svg('<path d="M12 5v14M5 12h14"/>'),
    trash: svg('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'),
    logout: svg('<path d="M15 4h4v16h-4"/><path d="M10 8l-4 4 4 4"/><path d="M6 12h10"/>'),
    left: svg('<path d="m15 6-6 6 6 6"/>'),
    right: svg('<path d="m9 6 6 6-6 6"/>'),
    clock: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  };
  const levelPill = (l) => (l >= 1 ? `<span class="pill l${l}">${LEVEL_NAME[l]}</span>` : '<span class="muted">—</span>');

  /** Жишээ зураг (файлын оронд) */
  function placeholderImage(name) {
    let hash = 0;
    for (const c of name) hash = (hash * 31 + c.charCodeAt(0)) >>> 0;
    const hue = hash % 360;
    const label = name.replace(/^\d{4}-\d{2}-\d{2}_/, '').replace(/\.[^.]+$/, '').replace(/_/g, ' ');
    const s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 560"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="hsl(${hue},45%,62%)"/><stop offset="1" stop-color="hsl(${(hue + 40) % 360},40%,82%)"/></linearGradient></defs><rect width="900" height="560" fill="url(#g)"/><circle cx="700" cy="140" r="56" fill="#fff" opacity=".7"/><path d="M0 430 230 250 380 380 520 280 900 470V560H0z" fill="hsl(${hue},30%,38%)" opacity=".75"/><path d="M0 500 300 360 560 470 900 400V560H0z" fill="hsl(${hue},28%,28%)" opacity=".8"/><text x="40" y="70" font-family="Segoe UI,Arial,sans-serif" font-size="34" font-weight="700" fill="#fff">${h(label)}</text><text x="40" y="112" font-family="Segoe UI,Arial,sans-serif" font-size="22" fill="#fff" opacity=".9">Демо зураг</text></svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(s)}`;
  }

  // ---------- Файлын мод ----------
  const filesIn = (sec) => S.files.filter((f) => f.section === sec);
  function listDir(s, segs) {
    const prefix = segs.length ? `${segs.join('/')}/` : '';
    const folders = new Set();
    const files = [];
    for (const f of filesIn(s.key)) {
      if (!f.path.startsWith(prefix)) continue;
      const rest = f.path.slice(prefix.length).split('/');
      if (rest.length === 1) files.push(f);
      else folders.add(rest[0]);
    }
    for (const p of S.folders) {
      if (!p.startsWith(`${s.key}/`)) continue;
      const rel = p.slice(s.key.length + 1);
      if (!rel.startsWith(prefix) || rel === prefix.slice(0, -1)) continue;
      const rest = rel.slice(prefix.length).split('/');
      if (rest[0]) folders.add(rest[0]);
    }
    const digit = /^\d/;
    const fl = [...folders].sort((a, b) => {
      const da = digit.test(a), dbb = digit.test(b);
      if (da && dbb) return b.localeCompare(a);
      if (da !== dbb) return da ? -1 : 1;
      return a.localeCompare(b, 'mn');
    });
    files.sort((a, b) => b.mtime - a.mtime);
    return { folders: fl, files };
  }
  const folderExists = (s, segs) => !segs.length || listDir(s, segs.slice(0, -1)).folders.includes(segs.at(-1));

  function autoSegs(s, u, date, topic, kind) {
    const [y, m] = date.split('-');
    const segs = [];
    if (s.perUser) segs.push(u.folder);
    if (s.byType) segs.push(kind === 'image' ? MEDIA.image : kind === 'video' ? MEDIA.video : MEDIA.other);
    segs.push(y);
    if (s.monthly) segs.push(`${m}-сар`);
    const t = topicFolder(topic);
    if (t) segs.push(s.datedTopic ? `${date}_${t}` : t);
    return segs;
  }

  function canDelete(u, s, segs, isDir, acc) {
    if (segs.length < (s.perUser ? 2 : 1)) return false;
    if (acc >= 3) return true;
    const f = !isDir && S.files.find((x) => x.section === s.key && x.path === segs.join('/'));
    return !!f && acc >= 2 && f.by === u.username;
  }

  // ---------- Загвар ----------
  const MSG = { uploaded: 'Демо: файлууд архивт «хадгалагдлаа».', mkdir: 'Фолдер үүслээ.', deleted: 'Хогийн сав руу шилжүүллээ (жинхэнэ системд 30 хоног хадгална).', saved: 'Хадгалагдлаа.' };
  let flash = '';

  function sidebar(u, active) {
    const link = (key, to, icon, label) => `<a href="${to}" class="${active === key ? 'on' : ''}"${active === key ? ' aria-current="page"' : ''}>${icon}<span>${h(label)}</span></a>`;
    const secs = readable(u);
    return `<aside class="sidebar">
  <a class="brand" href="#/"><span class="seal" aria-hidden="true">Ө</span><span><strong>ӨМНӨГОВЬ АЙМГИЙН ИТХ</strong><small>Нэгдсэн цахим архив</small></span></a>
  <div class="navlabel">ҮНДСЭН ЦЭС</div>
  <nav class="nav" aria-label="Үндсэн цэс">
    ${link('home', '#/', I.home, 'Нүүр хуудас')}
    ${secs.map((s) => link(`sec:${s.key}`, href(`/browse/${s.key}`), I[s.icon], s.label)).join('')}
    ${secs.length ? link('search', '#/search', I.search, 'Хайх') : ''}
  </nav>
  ${
    isAdmin(u)
      ? `<div class="navlabel">УДИРДЛАГА</div><nav class="nav" aria-label="Удирдлага">
    ${link('admin:users', '#/admin/users', I.users, 'Хэрэглэгчид')}
    ${link('admin:roles', '#/admin/roles', I.key, 'Үүрэг ба эрх')}
    ${link('admin:storage', '#/admin/storage', I.server, 'Хадгалалтын төлөв')}
    ${link('admin:audit', '#/admin/audit', I.list, 'Аудит лог')}
  </nav>`
      : ''
  }
  <div class="sidefoot">Холболт: <b><span class="dot green"></span>TrueNAS (демо)</b><br>© ${Y} Өмнөговь аймгийн ИТХ</div>
</aside>`;
  }

  function shell(u, { title, active = '', body }) {
    document.title = `${title} · Демо · Өмнөговь ИТХ`;
    const msg = flash ? `<div class="alert ok" role="status">${h(flash)}</div>` : '';
    flash = '';
    return `<div class="app">${sidebar(u, active)}
<div class="main">
  <header class="topbar">
    <div class="crumb">Цахим архив <span class="sep">/</span> <span>${h(title)}</span></div>
    <div class="topright">
      ${writable(u).length ? `<a class="btn sm" href="#/upload">${I.plus}<span>Файл оруулах</span></a>` : ''}
      <a class="userchip" href="#/profile" aria-label="Профайл"><span class="avatar">${h(initials(u.display_name))}</span><span class="user">${h(u.display_name)}<small>${h(roleName(u.role))}</small></span></a>
      <button class="iconbtn" type="button" data-act="logout" aria-label="Хэрэглэгч солих" title="Хэрэглэгч солих">${I.logout}</button>
    </div>
  </header>
  <main class="content">
    <div class="demobar" role="note"><span><b>ДЕМО хувилбар</b> — жишээ мэдээлэл. Файл хаашаа ч илгээгдэхгүй, өөрчлөлт зөвхөн энэ браузерт хадгалагдана.</span>
      <span class="actions"><button class="btn secondary sm" type="button" data-act="logout">Хэрэглэгч солих</button><button class="btn secondary sm" type="button" data-act="reset">Анхны байдалд</button></span></div>
    ${msg}${body}
  </main>
</div></div>`;
  }

  const pagehead = ({ crumbs = '', title, sub = '', actions = '', badge = '' }) =>
    `<div class="pagehead"><div>${crumbs}<h1>${h(title)} ${badge}</h1>${sub ? `<p class="muted">${sub}</p>` : ''}</div>${actions ? `<div class="actions">${actions}</div>` : ''}</div>`;

  // ---------- Хуудсууд ----------
  function loginPage() {
    document.title = 'Демо · Өмнөговь аймгийн ИТХ — Цахим архив';
    const desc = {
      chair: 'Бүх гишүүний хавтсыг харна, хуралдааны материал оруулна',
      member: 'Өөрийн хавтсандаа утаснаас зураг, баримт оруулна',
      staff: 'Хуралдаан, албан бичиг, медиа оруулж удирдана',
      archivist: 'Медиа, өмнөх оны архивыг удирдана',
      admin: 'Хэрэглэгч, эрхийн матриц, TrueNAS төлөв',
    };
    const pick = S.roles.map((r) => S.users.find((u) => u.role === r.key && u.active !== false)).filter(Boolean);
    return `<div class="plain-wrap"><section class="auth wide">
  <div class="auth-brand"><span class="seal" aria-hidden="true">Ө</span><div><strong>ӨМНӨГОВЬ АЙМГИЙН ИТХ</strong><small>Нэгдсэн цахим архив · Демо</small></div></div>
  <div class="panel">
    <h1>Демо хувилбарт тавтай морил</h1>
    <p class="muted">Жинхэнэ системд нэвтрэх нэр, нууц үг, 2FA кодоор нэвтэрнэ. Энд аль эрхээр харахаа сонгоно уу — эрх бүрт харагдах цэс, хавтас өөр.</p>
    <div class="demo-roles">
      ${pick
        .map(
          (u) => `<button class="demo-role" type="button" data-act="login" data-id="${u.id}"><strong>${h(roleName(u.role))}</strong><span>${h(u.display_name)} · ${h(u.position || '')}</span><span>${h(desc[u.role] || roleOf(u.role)?.description || '')}</span></button>`,
        )
        .join('')}
    </div>
    <p class="muted small mt">Жишээ мэдээлэл — жинхэнэ хүн, баримт биш. Өөрчлөлт зөвхөн таны браузерт хадгалагдана.</p>
  </div>
</section></div>`;
  }

  function homePage(u) {
    const secs = readable(u);
    const keys = (isAdmin(u) ? SECTIONS : secs).map((s) => s.key);
    const fs = S.files.filter((f) => keys.includes(f.section));
    const media = fs.filter((f) => ['image', 'video'].includes(kindOf(f.path))).length;
    const used = S.files.reduce((n, f) => n + f.size, 0) + 2.05e12;
    const recent = S.files
      .filter((f) => access(u, sectionByKey(f.section), f.path.split('/')) >= 1)
      .sort((a, b) => b.mtime - a.mtime)
      .slice(0, 6);
    const myFolder = u.folder && level(u, 'members', 'own') ? href('/browse/members', { p: u.folder }) : null;
    const act = S.audit.filter((a) => isAdmin(u) || a.username === u.username).slice(0, 6);
    const tile = (label, value, icon, sub = '') => `<div class="stat"><div><small>${label}</small><strong>${value}</strong>${sub ? `<span class="muted small">${sub}</span>` : ''}</div><span class="symbol">${icon}</span></div>`;
    return shell(u, {
      title: 'Нүүр хуудас',
      active: 'home',
      body: `<div class="welcome"><div><h1>Тавтай морилно уу, ${h(u.display_name.split(' ').at(-1))}</h1><p class="muted">Байгууллагын мэдээлэл, баримт бичиг, архив нэг дор.</p></div><div class="date">${Y} оны ${M}-р сарын ${now.getDate()}</div></div>
<div class="stats">
  ${tile('Нийт баримт бичиг', num(fs.length), I.doc)}
  ${keys.includes('meetings') ? tile('Хурлын материал', num(fs.filter((f) => f.section === 'meetings').length), I.calendar) : ''}
  ${tile('Зураг, бичлэг', num(media), I.image)}
  ${tile('Ашигласан багтаамж', size(used), I.server, '/ 9.0 TB')}
</div>
<div class="grid2"><div>
  <section class="panel"><div class="panelhead"><div><h3>Архивын ангилал</h3><span class="muted">Мэдээллээ ангиллаар нээх</span></div><a class="btn secondary" href="#/search">Хайх →</a></div>
  ${
    secs.length
      ? `<div class="folders">${secs
          .map((s) => {
            const sm = summary(u, s);
            const to = s.perUser && myFolder && !level(u, 'members', 'others') ? myFolder : href(`/browse/${s.key}`);
            return `<a class="folder" href="${to}"><span class="foldericon">${I[s.icon]}</span><span class="grow"><strong>${h(s.label)}</strong><small>${num(filesIn(s.key).filter((f) => access(u, s, f.path.split('/')) >= 1).length)} файл · ${LEVEL_NAME[sm.level]}</small></span></a>`;
          })
          .join('')}</div>`
      : '<p class="muted">IT админ архивын агуулгыг нээхгүй — зөвхөн систем, хэрэглэгч, эрхийг удирдана. <a href="#/admin/roles">Эрхийн матрицаас</a> өгч болно.</p>'
  }
  </section>
  <section class="panel"><div class="panelhead"><h3>Сүүлд нэмэгдсэн файлууд</h3></div>
  ${
    recent.length
      ? `<div class="tablewrap"><table class="filelist"><thead><tr><th>Файлын нэр</th><th>Ангилал</th><th>Огноо</th></tr></thead><tbody>${recent
          .map((f) => {
            const s = sectionByKey(f.section);
            const name = f.path.split('/').at(-1);
            return `<tr><td><a class="filetitle" href="${href(`/file/${s.key}`, { p: f.path })}"><span class="fileicon">${I[kindOf(name)]}</span><span class="name">${h(name)}</span></a></td><td>${h(s.label)}</td><td class="nowrap">${dOnly(f.mtime)}</td></tr>`;
          })
          .join('')}</tbody></table></div>`
      : '<p class="muted">Харах файл алга.</p>'
  }
  </section>
</div><div>
  <section class="panel"><div class="panelhead"><div><h3>Шуурхай үйлдэл</h3><span class="muted">Түгээмэл ашиглах боломжууд</span></div></div>
    <div class="stack tight">
      ${writable(u).length ? `<a class="btn primary block" href="#/upload">${I.plus}<span>Файл оруулах</span></a>` : ''}
      ${myFolder ? `<a class="btn secondary block" href="${myFolder}">${I.folder}<span>Миний хавтас</span></a>` : ''}
      ${secs.length ? `<a class="btn secondary block" href="#/search">${I.search}<span>Архив хайх</span></a>` : ''}
      ${isAdmin(u) ? `<a class="btn secondary block" href="#/admin/roles">${I.key}<span>Эрхийн матриц</span></a>` : ''}
    </div>
  </section>
  <section class="panel"><div class="panelhead"><h3>Сүүлийн үйл ажиллагаа</h3><span class="muted">${isAdmin(u) ? 'Бүх хэрэглэгч' : 'Миний'}</span></div>
    ${act.length ? act.map((a) => `<div class="activity"><span class="dot"></span><div><strong>${h(String(a.target || '').split('/').at(-1).replace(/^[a-z]+:/, ''))}</strong><small>${h(a.username)} · ${dt(a.at)} · ${h(ACTIONS[a.action] || a.action)}</small></div></div>`).join('') : '<p class="muted">Үйл ажиллагаа алга.</p>'}
  </section>
  <section class="panel"><div class="panelhead"><h3>Хадгалалтын төлөв</h3><span class="tag">Хэвийн</span></div>
    <progress class="meter" max="100" value="${Math.round((used / 9.9e12) * 100)}" aria-label="Ашиглалт"></progress>
    <div class="meter-cap muted small"><span>${size(used)} ашигласан</span><span>9.0 TB</span></div>
  </section>
</div></div>`,
    });
  }

  const ACTIONS = { upload: 'Файл оруулсан', delete: 'Устгасан', mkdir: 'Фолдер үүсгэсэн', perm_matrix: 'Эрхийн матриц өөрчилсөн', perm_user: 'Онцгой эрх өөрчилсөн', user_create: 'Хэрэглэгч бүртгэсэн', role_create: 'Үүрэг үүсгэсэн', login: 'Нэвтэрсэн' };

  function crumbs(s, segs) {
    const parts = [`<a href="#/">Архив</a>`, `<a href="${href(`/browse/${s.key}`)}">${h(s.label)}</a>`];
    segs.forEach((seg, i) => parts.push(i === segs.length - 1 ? `<span aria-current="page">${h(seg)}</span>` : `<a href="${href(`/browse/${s.key}`, { p: segs.slice(0, i + 1).join('/') })}">${h(seg)}</a>`));
    return `<nav class="breadcrumbs" aria-label="Зам">${parts.join('<span class="sep">/</span>')}</nav>`;
  }

  function uploadForm(u, { secs, dest = null, preset = '' }) {
    return `<form class="upload stack" data-form="upload">
  ${
    dest
      ? `<input type="hidden" name="dest_section" value="${h(dest.s.key)}"><input type="hidden" name="dest" value="${h(dest.segs.join('/'))}"><p class="pathline">Хадгалагдах газар: <code>${h([dest.s.folder, ...dest.segs].join('/'))}/</code></p>`
      : `<label>Архивын ангилал<select name="section" required>${secs.map((s) => `<option value="${s.key}"${s.key === preset ? ' selected' : ''}>${h(s.perUser ? 'Миний хавтас (Гишүүдийн архив)' : s.label)}</option>`).join('')}</select></label>`
  }
  <div class="grid2f">
    <label>Огноо <small class="muted">(аль оны, аль сарын фолдерт орохыг заана)</small><input type="date" name="date" value="${today}" max="${today}" required></label>
    ${dest ? '' : '<label>Сэдэв, хурлын нэр <small class="muted">(заавал биш)</small><input name="topic" maxlength="80" placeholder="ж: Ээлжит хуралдаан"></label>'}
  </div>
  ${dest ? '' : '<p class="pathline">Хадгалагдах газар: <code data-preview>—</code></p>'}
  <div class="uploadbox">
    <div class="pick">
      <label class="btn secondary file-btn">${I.upload}<span>Файл сонгох</span><input type="file" name="files" multiple data-files></label>
      <label class="btn secondary file-btn">${I.camera}<span>Камераар авах</span><input type="file" name="files" accept="image/*,video/*" capture="environment" data-files></label>
    </div>
    <p class="muted small">Демо: файл таны төхөөрөмжөөс гарахгүй — зөвхөн нэр, хэмжээ нь жагсаалтад нэмэгдэнэ.</p>
    <ul class="chosen" data-chosen></ul>
  </div>
  <div data-result></div>
  <button class="btn primary" type="submit">Хадгалах</button>
</form>`;
  }

  function browsePage(u, s, segs) {
    const acc = access(u, s, segs);
    if (!acc) return denied(u);
    if (s.perUser && !segs.length && u.folder && !level(u, s.key, 'others')) {
      location.replace(href(`/browse/${s.key}`, { p: u.folder }).replace(/&amp;/g, '&'));
      return '';
    }
    if (!folderExists(s, segs)) return notFound(u);
    const { folders, files } = listDir(s, segs);
    const vis = (name) => access(u, s, [...segs, name]) > 0;
    const title = segs.at(-1) || s.label;
    const canDelDir = canDelete(u, s, segs, true, acc);
    return shell(u, {
      title: s.label,
      active: `sec:${s.key}`,
      body: `${pagehead({
        crumbs: crumbs(s, segs),
        title,
        badge: levelPill(acc),
        sub: segs.length ? `<code>${h([s.folder, ...segs].join('/'))}</code>` : h(s.desc),
        actions: `<a class="btn secondary" href="${href('/search', { section: s.key })}">${I.search}<span>Хайх</span></a>${canDelDir ? `<button class="btn danger" type="button" data-act="delete" data-s="${s.key}" data-p="${h(segs.join('/'))}" data-dir="1">${I.trash}<span>Фолдер устгах</span></button>` : ''}`,
      })}
${
  acc >= 2
    ? `<div class="tools">
  <details class="panel fold"><summary class="btn primary">${I.upload}<span>Энд файл оруулах</span></summary>${uploadForm(u, { secs: [s], dest: { s, segs } })}</details>
  <details class="panel fold"><summary class="btn secondary">${I.plus}<span>Шинэ фолдер</span></summary>
    <form class="row-form" data-form="mkdir"><input type="hidden" name="s" value="${s.key}"><input type="hidden" name="p" value="${h(segs.join('/'))}">
    <label class="grow">Фолдерын нэр<input name="name" required maxlength="80" placeholder="ж: Тайлан"></label><button class="btn primary" type="submit">Үүсгэх</button></form></details>
</div>`
    : ''
}
${folders.filter(vis).length ? `<div class="folders wide">${folders.filter(vis).map((f) => `<a class="folder" href="${href(`/browse/${s.key}`, { p: [...segs, f].join('/') })}"><span class="foldericon">${I.folder}</span><span class="grow"><strong>${h(f)}</strong></span></a>`).join('')}</div>` : ''}
${
  files.filter((f) => vis(f.path.split('/').at(-1))).length
    ? `<section class="panel flush"><div class="tablewrap"><table class="filelist"><thead><tr><th>Файлын нэр</th><th>Хэмжээ</th><th class="hide-sm">Огноо</th></tr></thead><tbody>${files
        .map((f) => {
          const name = f.path.split('/').at(-1);
          return `<tr><td><a class="filetitle" href="${href(`/file/${s.key}`, { p: f.path })}"><span class="fileicon">${I[kindOf(name)]}</span><span class="name">${h(name)}</span></a></td><td class="nowrap">${size(f.size)}</td><td class="nowrap hide-sm">${dt(f.mtime)}</td></tr>`;
        })
        .join('')}</tbody></table></div></section>`
    : ''
}
${!folders.length && !files.length ? `<div class="panel empty"><p>Энэ фолдер хоосон байна.</p>${acc >= 2 ? '<p class="muted">Дээрх «Энд файл оруулах» товчоор файл нэмнэ үү.</p>' : ''}</div>` : ''}`,
    });
  }

  function filePage(u, s, segs) {
    const acc = access(u, s, segs);
    if (!acc) return denied(u);
    const f = S.files.find((x) => x.section === s.key && x.path === segs.join('/'));
    if (!f) return notFound(u);
    const name = segs.at(-1);
    const kind = kindOf(name);
    const siblings = listDir(s, segs.slice(0, -1)).files.map((x) => x.path);
    const i = siblings.indexOf(f.path);
    const nav = (p, label, icon) => (p ? `<a class="btn secondary" href="${href(`/file/${s.key}`, { p })}" aria-label="${label}" title="${label}">${icon}</a>` : '');
    const preview =
      kind === 'image'
        ? `<img class="pv-demo" src="${f.blob || placeholderImage(name)}" alt="${h(name)}">`
        : `<div class="nopreview">${I[kind]}<p>Демо: ${kind === 'video' ? 'бичлэг' : kind === 'pdf' ? 'PDF' : 'файл'}-ийн агуулга алга. Жинхэнэ системд ${kind === 'video' || kind === 'pdf' ? 'вэб дээр шууд нээгдэнэ' : 'татаж аваад нээнэ'}.</p></div>`;
    const by = S.users.find((x) => x.username === f.by);
    return shell(u, {
      title: s.label,
      active: `sec:${s.key}`,
      body: `${pagehead({ crumbs: crumbs(s, segs), title: name })}
<div class="viewer">${preview}</div>
<div class="filebar">
  <div class="muted small">${size(f.size)} · ${dt(f.mtime)}${by ? ` · Оруулсан: ${h(by.display_name)}` : ''}</div>
  <div class="actions">
    ${nav(siblings[i - 1], 'Өмнөх файл', I.left)}${nav(siblings[i + 1], 'Дараах файл', I.right)}
    <button class="btn primary" type="button" data-act="download">${I.download}<span>Татах</span></button>
    ${canDelete(u, s, segs, false, acc) ? `<button class="btn danger" type="button" data-act="delete" data-s="${s.key}" data-p="${h(f.path)}">${I.trash}<span>Устгах</span></button>` : ''}
  </div>
</div>`,
    });
  }

  function uploadPage(u, preset) {
    const secs = writable(u);
    return shell(u, {
      title: 'Файл оруулах',
      body: `${pagehead({ title: 'Архивт файл оруулах', sub: 'Файл ангилал болон огнооны дагуу он, сарын фолдерт автоматаар хадгалагдана.' })}
<section class="panel narrow">${secs.length ? uploadForm(u, { secs, preset }) : '<div class="alert err">Энэ эрхээр файл оруулах боломжгүй.</div>'}</section>`,
    });
  }

  function searchPage(u, q, only) {
    const secs = readable(u);
    const needle = q.toLocaleLowerCase();
    const results = [];
    if (q.length >= 2) {
      for (const s of secs) {
        if (only && only !== s.key) continue;
        const seen = new Set();
        for (const f of filesIn(s.key)) {
          const segs = f.path.split('/');
          if (!access(u, s, segs)) continue;
          segs.forEach((seg, i) => {
            const p = segs.slice(0, i + 1).join('/');
            if (seen.has(p) || !seg.toLocaleLowerCase().includes(needle)) return;
            seen.add(p);
            results.push({ s, segs: segs.slice(0, i + 1), isDir: i < segs.length - 1 });
          });
        }
      }
    }
    return shell(u, {
      title: 'Хайх',
      active: 'search',
      body: `${pagehead({ title: 'Цахим архив', sub: 'Файл, фолдерын нэр, огноо, түлхүүр үгээр хайна.' })}
<form class="panel searchrow" data-form="search">
  <label class="grow">Түлхүүр үг<input type="search" name="q" value="${h(q)}" minlength="2" required placeholder="ж: тогтоол, ${Y}-${pad(M)}, уулзалт"></label>
  <label>Ангилал<select name="section"><option value="">Бүх ангилал</option>${secs.map((s) => `<option value="${s.key}"${only === s.key ? ' selected' : ''}>${h(s.label)}</option>`).join('')}</select></label>
  <button class="btn primary" type="submit">${I.search}<span>Хайх</span></button>
</form>
${
  q
    ? results.length
      ? `<p class="muted">${results.length} үр дүн</p><section class="panel flush"><div class="tablewrap"><table class="filelist"><thead><tr><th>Нэр</th><th>Байршил</th></tr></thead><tbody>${results
          .slice(0, 200)
          .map((r) => `<tr><td><a class="filetitle" href="${href(`/${r.isDir ? 'browse' : 'file'}/${r.s.key}`, { p: r.segs.join('/') })}"><span class="fileicon">${r.isDir ? I.folder : I[kindOf(r.segs.at(-1))]}</span><span class="name">${h(r.segs.at(-1))}</span></a></td><td class="muted small">${h([r.s.label, ...r.segs.slice(0, -1)].join(' / '))}</td></tr>`)
          .join('')}</tbody></table></div></section>`
      : '<div class="panel empty"><p>Илэрц олдсонгүй.</p></div>'
    : '<p class="muted">Жишээ нь: <button class="linklike" type="button" data-act="q" data-q="Тогтоол">Тогтоол</button>, <button class="linklike" type="button" data-act="q" data-q="уулзалт">уулзалт</button>, <button class="linklike" type="button" data-act="q" data-q="тайлан">тайлан</button></p>'
}`,
    });
  }

  function profilePage(u) {
    return shell(u, {
      title: 'Профайл',
      body: `${pagehead({ title: 'Миний профайл' })}
<div class="cols">
<section class="panel"><h3>Миний мэдээлэл</h3><dl class="dl">
  <dt>Нэр</dt><dd>${h(u.display_name)}</dd><dt>Нэвтрэх нэр</dt><dd><code>${h(u.username)}</code></dd><dt>Үүрэг</dt><dd>${h(roleName(u.role))}</dd>
  ${u.position ? `<dt>Албан тушаал</dt><dd>${h(u.position)}</dd>` : ''}${u.folder ? `<dt>Хавтас</dt><dd><code>01_Гишүүд/${h(u.folder)}</code></dd>` : ''}
</dl></section>
<section class="panel"><h3>Аюулгүй байдал</h3>
  <p class="demo-note">Жинхэнэ системд энд <b>нууц үг солих</b>, <b>2FA</b> (Google / Microsoft Authenticator) тохируулах, <b>нэвтэрсэн төхөөрөмжүүдийг</b> харж алсаас гаргах боломжтой.</p>
  <dl class="dl"><dt>2FA</dt><dd>${u.totp ? '<span class="tag">Идэвхтэй</span>' : 'Тохируулаагүй'}</dd></dl>
</section>
</div>`,
    });
  }

  // ---------- Админ ----------
  const roleOptions = (sel) => S.roles.map((r) => `<option value="${h(r.key)}"${r.key === sel ? ' selected' : ''}>${h(r.name)}</option>`).join('');

  function usersPage(u) {
    return shell(u, {
      title: 'Хэрэглэгчид',
      active: 'admin:users',
      body: `${pagehead({ crumbs: '<div class="breadcrumbs">Удирдлага / Хэрэглэгч</div>', title: 'Хэрэглэгчийн бүртгэл', sub: `${S.users.length} хэрэглэгч` })}
<details class="panel fold"><summary class="btn primary">${I.plus}<span>Шинэ хэрэглэгч</span></summary>
  <form class="stack" data-form="user">
    <div class="grid2f">
      <label>Овог нэр<input name="display_name" required maxlength="80" placeholder="ж: Д. Нараа"></label>
      <label>Албан тушаал<input name="position" maxlength="80"></label>
      <label>Үүрэг<select name="role">${roleOptions('member')}</select></label>
      <label>Утас<input name="phone" maxlength="40"></label>
    </div>
    <p class="small muted">Нэвтрэх нэр нэрээс автоматаар үүснэ. Жинхэнэ системд түр нууц үг үүсгэж, Excel-ээс бөөнөөр бүртгэх боломжтой.</p>
    <button class="btn primary" type="submit">Бүртгэх</button>
  </form>
</details>
<section class="panel flush"><div class="tablewrap"><table class="filelist">
  <thead><tr><th>Нэр</th><th>Нэвтрэх нэр</th><th>Үүрэг</th><th class="hide-sm">Утас</th><th>2FA</th></tr></thead>
  <tbody>${S.users
    .map(
      (x) => `<tr><td><a href="#/admin/users/${x.id}"><b>${h(x.display_name)}</b></a>${x.position ? `<br><small class="muted">${h(x.position)}</small>` : ''}</td><td><code>${h(x.username)}</code></td><td>${h(roleName(x.role))}${
        Object.keys(S.overrides).some((k) => k.startsWith(`${x.id}|`)) ? ' <span class="tag warn">+эрх</span>' : ''
      }</td><td class="hide-sm nowrap">${h(x.phone || '—')}</td><td>${x.totp ? '<span class="tag">Тийм</span>' : roleOf(x.role)?.require_2fa ? '<span class="tag bad">Шаардлагатай</span>' : '<span class="muted">—</span>'}</td></tr>`,
    )
    .join('')}</tbody>
</table></div></section>`,
    });
  }

  function userPage(u, id) {
    const x = S.users.find((y) => y.id === id);
    if (!x) return notFound(u);
    return shell(u, {
      title: 'Хэрэглэгчид',
      active: 'admin:users',
      body: `${pagehead({ crumbs: '<div class="breadcrumbs"><a href="#/admin/users">Хэрэглэгчид</a> / Дэлгэрэнгүй</div>', title: x.display_name, sub: `<code>${h(x.username)}</code> · ${h(roleName(x.role))}` })}
<section class="panel">
  <div class="panelhead"><div><h3>Онцгой эрх</h3><span class="muted">Энэ хүнд үүргээс нь өөр эрх хэрэгтэй үед. «Үүргийн дагуу» бол үүргийн матрицаар явна.</span></div><a class="btn secondary" href="#/admin/roles">Үүргийн матриц →</a></div>
  <form class="stack" data-form="override"><input type="hidden" name="id" value="${x.id}">
  <div class="tablewrap"><table class="permission">
    <thead><tr><th>Хавтас</th><th>${h(roleName(x.role))} үүргийн эрх</th><th>Энэ хэрэглэгчид</th><th>Үр дүн</th></tr></thead>
    <tbody>${matrixRows()
      .map(({ section: s, scope }) => {
        const rl = roleLevel(x.role, s.key, scope);
        const ov = override(x.id, s.key, scope);
        const off = scope === 'own' && !x.folder;
        return `<tr${ov != null ? ' class="hl"' : ''}><td>${h(s.label)}${SCOPE_LABEL[scope] ? ` <small class="muted">· ${SCOPE_LABEL[scope]}</small>` : ''}</td><td>${levelPill(rl)}</td>
        <td><select name="p_${s.key}_${scope}"${off ? ' disabled' : ''} aria-label="${h(s.label)} ${h(SCOPE_LABEL[scope])}"><option value="">Үүргийн дагуу</option>${[0, 1, 2, 3].map((l) => `<option value="${l}"${ov === l ? ' selected' : ''}>${l ? LEVEL_NAME[l] : 'Хандахгүй'}</option>`).join('')}</select></td>
        <td>${off ? '<span class="muted small">Хавтасгүй</span>' : levelPill(ov ?? rl)}</td></tr>`;
      })
      .join('')}</tbody>
  </table></div>
  <div><button class="btn primary" type="submit">Онцгой эрх хадгалах</button> <button class="btn secondary" type="button" data-act="login" data-id="${x.id}">Энэ хэрэглэгчээр харах →</button></div>
  </form>
</section>`,
    });
  }

  function rolesPage(u) {
    const rows = matrixRows();
    return shell(u, {
      title: 'Үүрэг ба эрх',
      active: 'admin:roles',
      body: `${pagehead({ crumbs: '<div class="breadcrumbs">Удирдлага / Эрх</div>', title: 'Хэрэглэгч, эрхийн удирдлага', sub: 'Бүлэг (үүрэг) тус бүрийн хавтас дээрх эрх. Өөрчлөөд «Хэрэглэгч солих»-оор орж шалгаарай.' })}
<section class="panel">
  <div class="panelhead"><h3>Эрхийн матриц</h3><span class="muted small">${[1, 2, 3].map((l) => `${levelPill(l)} ${h(LEVEL_HELP[l])}`).join(' &nbsp; ')}</span></div>
  <form class="stack" data-form="matrix">
  <div class="tablewrap"><table class="permission matrix">
    <thead><tr><th>Хавтас / үйлдэл</th>${S.roles.map((r) => `<th>${h(r.name)}</th>`).join('')}</tr></thead>
    <tbody>${rows
      .map(
        ({ section: s, scope }) => `<tr><td>${h(s.label)}${SCOPE_LABEL[scope] ? ` <small class="muted">· ${SCOPE_LABEL[scope]}</small>` : ''}</td>${S.roles
          .map((r) => {
            const lv = roleLevel(r.key, s.key, scope);
            const off = scope === 'own' && !r.has_folder;
            return `<td><select class="lv l${lv}" name="m|${h(r.key)}|${s.key}|${scope}"${off ? ' disabled title="Энэ үүрэг хувийн хавтасгүй"' : ''} aria-label="${h(r.name)}: ${h(s.label)} ${h(SCOPE_LABEL[scope])}">${[0, 1, 2, 3].map((l) => `<option value="${l}"${l === lv ? ' selected' : ''}>${LEVEL_NAME[l]}</option>`).join('')}</select></td>`;
          })
          .join('')}</tr>`,
      )
      .join('')}</tbody>
  </table></div>
  <div><button class="btn primary" type="submit">Матриц хадгалах</button></div>
  </form>
</section>
<h2>Үүргүүд</h2>
<div class="cards3">
${S.roles
  .map(
    (r) => `<section class="panel"><div class="panelhead"><h3>${h(r.name)}</h3><code class="muted">${h(r.key)}</code></div>
  <p class="muted small">${h(r.description || '')}</p>
  <p class="small">${r.require_2fa ? '<span class="tag">2FA заавал</span> ' : ''}${r.has_folder ? '<span class="tag">Хувийн хавтастай</span> ' : ''}${r.is_admin ? '<span class="tag warn">Систем удирдах</span>' : ''}</p>
  <p class="muted small">${S.users.filter((x) => x.role === r.key).length} хэрэглэгч</p></section>`,
  )
  .join('')}
<section class="panel"><form class="stack" data-form="role"><h3>Шинэ үүрэг</h3>
  <label>Нэр<input name="name" required maxlength="40" placeholder="ж: Санхүү"></label>
  <label>Тайлбар<input name="description" maxlength="120"></label>
  <button class="btn primary" type="submit">${I.plus}<span>Үүсгэх</span></button>
  <p class="muted small">Шинэ үүрэг ямар ч эрхгүй үүснэ — дээрх матрицаас эрх өгнө.</p></form></section>
</div>`,
    });
  }

  function storagePage(u) {
    const snaps = [0, 1, 2, 3, 4].map((i) => {
      const d = new Date(now);
      d.setMinutes(0, 0, 0);
      d.setHours(d.getHours() - i);
      return { name: `auto-${isoDay(d)}_${pad(d.getHours())}-00`, time: d.getTime() };
    });
    const sectionStats = SECTIONS.map((s) => ({ s, n: filesIn(s.key).length, b: filesIn(s.key).reduce((a, f) => a + f.size, 0) }));
    const tile = (label, value, icon, sub) => `<div class="stat"><div><small>${label}</small><strong>${value}</strong><span class="muted small">${sub}</span></div><span class="symbol">${icon}</span></div>`;
    return shell(u, {
      title: 'Хадгалалтын төлөв',
      active: 'admin:storage',
      body: `${pagehead({ crumbs: '<div class="breadcrumbs">Удирдлага / Хадгалалт</div>', title: 'TrueNAS хадгалалтын төлөв', sub: 'Демо утга. Жинхэнэ системд TrueNAS API-аас (wss://…/api/current) шууд авна.' })}
<div class="stats">
  ${tile('Storage pool', 'tank', I.server, 'ONLINE')}
  ${tile('Ашигласан', '2.1 TB', I.home, 'tank/itx')}
  ${tile('Нийт багтаамж', '9.0 TB', I.box, 'Сул 6.9 TB')}
  ${tile('Сүүлийн snapshot', `${pad(new Date(snaps[0].time).getHours())}:00`, I.clock, dOnly(snaps[0].time))}
</div>
<div class="grid2"><div>
  <section class="panel"><div class="panelhead"><h3>Pool: tank</h3><span class="tag">Эрүүл</span></div>
    <progress class="meter" max="100" value="28"></progress><div class="meter-cap muted small"><span>2.8 TB ашигласан (28%)</span><span>10 TB</span></div>
    <dl class="dl"><dt>Төлөв</dt><dd>ONLINE · RAIDZ2 · 6 диск</dd><dt>Сүүлийн scrub</dt><dd>${dOnly(daysAgo(3))} · FINISHED · 0 алдаа</dd><dt>TrueNAS</dt><dd>SCALE 25.04</dd></dl>
  </section>
  <section class="panel flush"><div class="panelhead pad"><h3>Хэсэг бүрийн хэмжээ (демо файлууд)</h3></div><div class="tablewrap"><table class="filelist"><thead><tr><th>Хэсэг</th><th>Файл</th><th>Хэмжээ</th></tr></thead><tbody>
    ${sectionStats.map((x) => `<tr><td>${h(x.s.label)} <small class="muted">${h(x.s.folder)}</small></td><td>${x.n}</td><td>${size(x.b)}</td></tr>`).join('')}</tbody></table></div></section>
</div><div>
  <section class="panel"><div class="panelhead"><h3>Сүүлийн снапшотууд</h3></div><ul class="devices">${snaps.map((s) => `<li><div><strong><code>${s.name}</code></strong><small class="muted">${dt(s.time)}</small></div></li>`).join('')}</ul></section>
  <section class="panel"><div class="panelhead"><h3>Снапшот даалгавар</h3></div><ul class="devices">
    <li><div><strong><code>tank/itx</code> · 2 хоног хадгална</strong><small class="muted">Цаг тутам</small></div><span class="tag">FINISHED</span></li>
    <li><div><strong><code>tank/itx</code> · 30 хоног хадгална</strong><small class="muted">Өдөр бүр 02:00</small></div><span class="tag">FINISHED</span></li></ul></section>
  <section class="panel"><div class="panelhead"><h3>Репликаци (нөөц)</h3></div><ul class="devices"><li><div><strong>itx → нөөц NAS</strong><small class="muted">Шөнө бүр · сүүлд ${dOnly(daysAgo(0))} 02:30</small></div><span class="tag">SUCCESS</span></li></ul></section>
  <section class="panel"><div class="panelhead"><h3>Сэрэмжлүүлэг</h3><span class="tag">Алга</span></div><p class="muted">Идэвхтэй сэрэмжлүүлэг алга.</p></section>
</div></div>`,
    });
  }

  function auditPage(u) {
    return shell(u, {
      title: 'Аудит лог',
      active: 'admin:audit',
      body: `${pagehead({ crumbs: '<div class="breadcrumbs">Удирдлага / Аудит</div>', title: 'Аудит лог', sub: 'Хэн, хэзээ, юу хийсэн.' })}
<section class="panel flush"><div class="tablewrap"><table class="filelist"><thead><tr><th>Огноо</th><th>Хэрэглэгч</th><th>Үйлдэл</th><th>Зорилт</th></tr></thead><tbody>
${S.audit.map((a) => `<tr><td class="nowrap">${dt(a.at)}</td><td>${h(a.username)}</td><td>${h(ACTIONS[a.action] || a.action)}</td><td class="break">${h(String(a.target || '').replace(/^[a-z]+:/, ''))}${a.detail ? ` <small class="muted">${h(a.detail)}</small>` : ''}</td></tr>`).join('')}
</tbody></table></div></section>`,
    });
  }

  const denied = (u) => shell(u, { title: 'Хандах эрхгүй', body: '<section class="panel narrow"><h1>Хандах эрхгүй</h1><p>Энэ эрхээр энэ хавтсыг харах боломжгүй. «Хэрэглэгч солих»-оор өөр эрхээр орж үзнэ үү.</p><p><a class="btn" href="#/">Нүүр хуудас</a></p></section>' });
  const notFound = (u) => shell(u, { title: 'Олдсонгүй', body: '<section class="panel narrow"><h1>Олдсонгүй</h1><p>Энэ хуудас, файл байхгүй байна.</p><p><a class="btn" href="#/">Нүүр хуудас</a></p></section>' });

  // ---------- Чиглүүлэлт ----------
  function route() {
    const root = document.getElementById('root');
    const u = me();
    document.body.classList.toggle('plain', !u);
    if (!u) {
      root.innerHTML = loginPage();
      return;
    }
    const raw = location.hash.slice(1) || '/';
    const [path, qs = ''] = raw.split('?');
    const q = new URLSearchParams(qs);
    const parts = path.split('/').filter(Boolean);
    const segs = (q.get('p') || '').split('/').filter(Boolean);
    let html;
    if (!parts.length) html = homePage(u);
    else if (parts[0] === 'browse' && sectionByKey(parts[1])) html = browsePage(u, sectionByKey(parts[1]), segs);
    else if (parts[0] === 'file' && sectionByKey(parts[1])) html = filePage(u, sectionByKey(parts[1]), segs);
    else if (parts[0] === 'upload') html = uploadPage(u, q.get('section') || '');
    else if (parts[0] === 'search') html = searchPage(u, (q.get('q') || '').trim(), q.get('section') || '');
    else if (parts[0] === 'profile') html = profilePage(u);
    else if (parts[0] === 'admin' && isAdmin(u)) {
      html =
        parts[1] === 'users' && parts[2] ? userPage(u, Number(parts[2])) : parts[1] === 'users' ? usersPage(u) : parts[1] === 'roles' ? rolesPage(u) : parts[1] === 'storage' ? storagePage(u) : parts[1] === 'audit' ? auditPage(u) : notFound(u);
    } else if (parts[0] === 'admin') html = denied(u);
    else html = notFound(u);
    if (html === '') return; // дахин чиглүүлсэн
    root.innerHTML = html;
    window.scrollTo(0, 0);
    document.querySelectorAll('form[data-form="upload"]').forEach(setupUpload);
  }

  const go = (to) => {
    if (location.hash === to) route();
    else location.hash = to;
  };

  // ---------- Үйлдэл ----------
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const act = b.dataset.act;
    if (act === 'login') {
      S.me = Number(b.dataset.id);
      save();
      go('#/');
    } else if (act === 'logout') {
      S.me = null;
      save();
      go('#/');
    } else if (act === 'reset') {
      if (!confirm('Демог анхны байдалд нь буцаах уу? Таны хийсэн өөрчлөлт арилна.')) return;
      S = seed();
      save();
      go('#/');
    } else if (act === 'download') {
      alert('Демо: жинхэнэ системд файл таны төхөөрөмж рүү татагдана.');
    } else if (act === 'q') {
      go(`#/search?q=${encodeURIComponent(b.dataset.q)}`);
    } else if (act === 'delete') {
      const u = me();
      const s = sectionByKey(b.dataset.s);
      const segs = b.dataset.p.split('/');
      const dir = b.dataset.dir === '1';
      if (!canDelete(u, s, segs, dir, access(u, s, segs))) return;
      if (!confirm(`«${segs.at(-1)}» ${dir ? 'фолдерыг бүх доторх файлтай нь' : 'файлыг'} устгах уу?`)) return;
      const p = segs.join('/');
      S.files = S.files.filter((f) => !(f.section === s.key && (f.path === p || f.path.startsWith(`${p}/`))));
      S.folders = S.folders.filter((f) => !(f === `${s.key}/${p}` || f.startsWith(`${s.key}/${p}/`)));
      logA('delete', `${s.key}:${p}`);
      save();
      flash = MSG.deleted;
      go(href(`/browse/${s.key}`, { p: segs.slice(0, -1).join('/') }).replace(/&amp;/g, '&'));
    }
  });

  document.addEventListener('change', (e) => {
    const s = e.target;
    if (s.matches?.('select.lv')) s.className = `lv l${s.value}`;
  });

  document.addEventListener('submit', (e) => {
    const f = e.target;
    const kind = f.dataset.form;
    if (!kind) return;
    e.preventDefault();
    const u = me();
    const fd = new FormData(f);
    if (kind === 'search') {
      go(`#/search?${new URLSearchParams({ q: fd.get('q'), section: fd.get('section') || '' })}`);
    } else if (kind === 'mkdir') {
      const s = sectionByKey(fd.get('s'));
      const segs = String(fd.get('p') || '').split('/').filter(Boolean);
      const name = topicFolder(fd.get('name'));
      if (!name || access(u, s, segs) < 2) return;
      S.folders.push(`${s.key}/${[...segs, name].join('/')}`);
      logA('mkdir', `${s.key}:${[...segs, name].join('/')}`);
      save();
      flash = MSG.mkdir;
      go(href(`/browse/${s.key}`, { p: [...segs, name].join('/') }).replace(/&amp;/g, '&'));
    } else if (kind === 'matrix') {
      for (const [k, v] of fd.entries()) {
        if (!k.startsWith('m|')) continue;
        const [, r, sec, scope] = k.split('|');
        const l = Number(v) || 0;
        if (l) S.perms[`${r}|${sec}|${scope}`] = l;
        else delete S.perms[`${r}|${sec}|${scope}`];
      }
      logA('perm_matrix', '', 'матриц');
      save();
      flash = 'Эрхийн матриц хадгалагдлаа. «Хэрэглэгч солих»-оор орж өөрчлөлтийг шалгаарай.';
      route();
    } else if (kind === 'override') {
      const id = Number(fd.get('id'));
      for (const k of Object.keys(S.overrides)) if (k.startsWith(`${id}|`)) delete S.overrides[k];
      for (const { section: s, scope } of matrixRows()) {
        const v = fd.get(`p_${s.key}_${scope}`);
        if (v !== null && v !== '') S.overrides[`${id}|${s.key}|${scope}`] = Number(v);
      }
      logA('perm_user', `user:${S.users.find((x) => x.id === id)?.username}`);
      save();
      flash = MSG.saved;
      route();
    } else if (kind === 'role') {
      const name = cleanName(fd.get('name')).slice(0, 40);
      if (!name) return;
      let key = `role${S.nextId++}`;
      S.roles.splice(S.roles.length - 1, 0, { key, name, description: cleanName(fd.get('description')), require_2fa: 0, has_folder: 0, is_admin: 0, builtin: 0 });
      logA('role_create', `role:${key}`, name);
      save();
      flash = `«${name}» үүрэг үүслээ — матрицаас эрх өгнө үү.`;
      route();
    } else if (kind === 'user') {
      const name = cleanName(fd.get('display_name')).slice(0, 80);
      if (!name) return;
      const role = String(fd.get('role'));
      const id = S.nextId++;
      const username = `user${id}`;
      const folder = roleOf(role)?.has_folder ? topicFolder(name) : undefined;
      S.users.push({ id, username, display_name: name, role, folder, position: cleanName(fd.get('position')), phone: cleanName(fd.get('phone')) });
      if (folder) S.folders.push(`members/${folder}/${Y}/${monthFolder(M)}`);
      logA('user_create', `user:${username}`, roleName(role));
      save();
      flash = `«${name}» бүртгэгдлээ.${folder ? ` Хавтас: 01_Гишүүд/${folder}` : ''}`;
      route();
    } else if (kind === 'upload') {
      doUpload(f, u);
    }
  });

  function setupUpload(form) {
    const preview = form.querySelector('[data-preview]');
    const chosen = form.querySelector('[data-chosen]');
    const inputs = [...form.querySelectorAll('[data-files]')];
    const update = () => {
      if (preview) {
        const s = sectionByKey(form.elements.section?.value);
        const date = form.elements.date.value || today;
        if (s) {
          const segs = autoSegs(s, me(), date, form.elements.topic?.value || '', 'image');
          if (s.byType) segs[0] = `${MEDIA.image} эсвэл ${MEDIA.video}`;
          preview.textContent = `${[s.folder, ...segs].join('/')}/`;
        }
      }
      chosen.replaceChildren(
        ...inputs.flatMap((i) => [...i.files]).map((file) => {
          const li = document.createElement('li');
          li.textContent = `${file.name} · ${size(file.size)}`;
          return li;
        }),
      );
    };
    form.addEventListener('input', update);
    form.addEventListener('change', update);
    update();
  }

  function doUpload(form, u) {
    const files = [...form.querySelectorAll('[data-files]')].flatMap((i) => [...i.files]);
    const result = form.querySelector('[data-result]');
    const fail = (m) => {
      result.innerHTML = `<div class="alert err" role="alert">${h(m)}</div>`;
    };
    if (!files.length) return fail('Файл сонгоно уу.');
    const date = form.elements.date.value || today;
    let s;
    let dirFor;
    if (form.elements.dest_section) {
      s = sectionByKey(form.elements.dest_section.value);
      const segs = form.elements.dest.value.split('/').filter(Boolean);
      if (access(u, s, segs) < 2) return fail('Энэ хавтсанд бичих эрх байхгүй.');
      dirFor = () => segs;
    } else {
      s = sectionByKey(form.elements.section.value);
      if (!s || !summary(u, s).write) return fail('Энэ хэсэгт бичих эрх байхгүй.');
      dirFor = (name) => autoSegs(s, u, date, form.elements.topic?.value || '', kindOf(name));
    }
    const saved = [];
    for (const file of files) {
      const dir = dirFor(file.name);
      let name = cleanName(file.name) || 'файл';
      if (!/^\d{4}-\d{2}-\d{2}/.test(name)) name = `${date}_${name}`;
      const dot = name.lastIndexOf('.');
      const stem = dot > 0 ? name.slice(0, dot) : name;
      const ext = dot > 0 ? name.slice(dot) : '';
      let candidate = name;
      for (let i = 2; S.files.some((x) => x.section === s.key && x.path === [...dir, candidate].join('/')); i++) candidate = `${stem}_${i}${ext}`;
      const rec = { section: s.key, path: [...dir, candidate].join('/'), size: file.size, mtime: Date.now(), by: u.username };
      S.files.push(rec);
      saved.push(rec);
      logA('upload', `${s.key}:${rec.path}`, size(file.size));
    }
    // Сүүлийн зургийг энэ цонхонд л үзүүлнэ (санах ойд хадгалахгүй)
    for (const rec of saved) {
      const file = files.find((x) => rec.path.endsWith(cleanName(x.name)));
      if (file && kindOf(rec.path) === 'image' && file.size < 15e6) {
        try {
          Object.defineProperty(rec, 'blob', { value: URL.createObjectURL(file), enumerable: false, writable: true });
        } catch {
          /* ignore */
        }
      }
    }
    save();
    const folderPath = saved[0].path.split('/').slice(0, -1).join('/');
    result.innerHTML = `<div class="alert ok" role="status"><b>${saved.length} файл «хадгалагдлаа»</b> (демо — серверт илгээгээгүй)<ul>${saved
      .map((r) => `<li><a href="${href(`/file/${r.section}`, { p: r.path })}">${h(r.path.split('/').at(-1))}</a> → <code>${h([sectionByKey(r.section).folder, ...r.path.split('/').slice(0, -1)].join('/'))}/</code></li>`)
      .join('')}</ul><p><a href="${href(`/browse/${s.key}`, { p: folderPath })}">Фолдер руу очих →</a></p></div>`;
    form.querySelectorAll('[data-files]').forEach((i) => {
      i.value = '';
    });
    form.querySelector('[data-chosen]').replaceChildren();
  }

  window.addEventListener('hashchange', route);
  route();
})();
