/* Charlotte's Finest: Battle Stadium — game engine + screens */
(() => {
  const app = document.getElementById('app');
  const $ = (s, r = document) => r.querySelector(s);
  const rnd = n => Math.floor(Math.random() * n);
  const pick = a => a[rnd(a.length)];
  const FAST = location.hash === '#fast';   // test hook: skips all waits
  const sleep = ms => new Promise(r => setTimeout(r, FAST ? 0 : ms));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const byId = id => CHARS.find(c => c.id === id);
  const TEAM = 1;   // fighters per side (1 = straight one-on-one)
  const STAT_NAMES = { atk: 'ATTACK', def: 'DEFENSE', spd: 'SPEED', acc: 'ACCURACY' };

  /* ---------- saved settings ---------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem('cfbs_' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('cfbs_' + k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
  };
  let soundOn = store.get('sound', true);
  let record = store.get('record', { w: 0, l: 0 });

  /* ---------- sound (tiny chiptune blips) ---------- */
  let AC = null;
  function beep(freq, dur = 0.08, type = 'square', vol = 0.05, delay = 0) {
    if (!soundOn) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      if (AC.state === 'suspended') AC.resume();
      const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + delay;
      o.type = type; o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + dur + 0.02);
    } catch (e) { /* no audio */ }
  }
  const sfx = {
    tap: () => beep(880, 0.05),
    hit: () => { beep(200, 0.1, 'sawtooth', 0.08); beep(120, 0.12, 'square', 0.06, 0.05); },
    big: () => { beep(320, 0.08, 'sawtooth', 0.09); beep(160, 0.2, 'sawtooth', 0.09, 0.06); },
    weak: () => beep(150, 0.08, 'triangle', 0.08),
    miss: () => beep(300, 0.12, 'triangle', 0.05),
    up: () => [440, 554, 659].forEach((f, i) => beep(f, 0.07, 'square', 0.05, i * 0.07)),
    down: () => [440, 370, 311].forEach((f, i) => beep(f, 0.07, 'square', 0.05, i * 0.07)),
    heal: () => [523, 659, 784, 1047].forEach((f, i) => beep(f, 0.08, 'triangle', 0.07, i * 0.06)),
    faint: () => [392, 330, 262, 196, 131].forEach((f, i) => beep(f, 0.1, 'square', 0.06, i * 0.09)),
    ping: () => { beep(1175, 0.06, 'sine', 0.08); beep(1568, 0.1, 'sine', 0.08, 0.06); },
    win: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => beep(f, 0.13, 'square', 0.06, i * 0.12)),
    lose: () => [392, 370, 349, 330, 262].forEach((f, i) => beep(f, 0.2, 'triangle', 0.07, i * 0.18)),
  };

  /* ---------- small view helpers ---------- */
  const tag = t => `<span class="tag" style="background:${TYPES[t].color}">${t}</span>`;
  const sprite = (c, flip) => `<canvas class="spr" data-spr="${c.id}"${flip ? ' data-flip="1"' : ''}></canvas>`;
  function paintAll(root = app) {
    root.querySelectorAll('canvas[data-spr]').forEach(cv => {
      if (cv.dataset.done) return;
      paintSprite(cv, byId(cv.dataset.spr).look, !!cv.dataset.flip); cv.dataset.done = 1;
    });
  }
  function closeVeil() { const v = $('.veil'); if (v) v.remove(); }
  function openVeil(html) {
    closeVeil();
    const v = document.createElement('div'); v.className = 'veil'; v.innerHTML = `<div class="sheet">${html}</div>`;
    v.addEventListener('click', e => { if (e.target === v && !v.dataset.lock) v.remove(); });
    app.appendChild(v); paintAll(v); return v;
  }

  function sheetHtml(c) {
    const bar = (l, v) => `<div class="stat"><span>${l}</span><i style="width:${Math.round(v / 130 * 60)}%"></i>${v}</div>`;
    return `
      <div class="hd">${sprite(c)}
        <div style="flex:1;min-width:0"><h3>${esc(c.name)}</h3><div class="sub">${esc(c.title)}</div>${c.types.map(tag).join(' ')}
          ${bar('HP', c.hp)}${bar('ATK', c.atk)}${bar('DEF', c.def)}${bar('SPD', c.spd)}</div></div>
      <p>${esc(c.bio)}</p>
      ${c.trait ? `<div class="trait">TRAIT: ${TRAITS[c.trait].name}<br><span style="font-family:system-ui,sans-serif;font-size:12px">${TRAITS[c.trait].desc}</span></div>` : ''}
      ${c.moves.map(m => `<div class="mv"><b>${esc(m.name)}</b> <span class="meta">${m.pow > 1 ? 'POW ' + m.pow + (m.hits ? 'x' + (m.hits[0] === m.hits[1] ? m.hits[0] : m.hits.join('-')) : '') : (m.powFn ? 'POW ??' : 'STATUS')}</span><br>${tag(m.type)}<div>${esc(m.desc)}</div></div>`).join('')}`;
  }

  function typeChartHtml() {
    const weakTo = t => Object.keys(TYPES).filter(k => TYPES[k].beats.includes(t));
    return `<h3>TYPE CHART</h3>
      <p>Super effective attacks do double damage. Attacking a type that beats yours does half.</p>
      <table class="tc"><tr><td>TYPE</td><td>STRONG VS</td><td>WEAK TO</td></tr>
      ${Object.keys(TYPES).map(t => `<tr><td>${tag(t)}</td><td>${TYPES[t].beats.map(tag).join(' ')}</td><td>${weakTo(t).map(tag).join(' ')}</td></tr>`).join('')}
      </table><div class="btns"><button data-x="close">CLOSE</button></div>`;
  }
  function showTypes() { const v = openVeil(typeChartHtml()); $('[data-x=close]', v).onclick = () => { sfx.tap(); v.remove(); }; }

  /* =====================================================================
     TITLE
     ===================================================================== */
  function titleScreen() {
    const three = [...CHARS].sort(() => Math.random() - 0.5).slice(0, 3);
    app.innerHTML = `
      <div class="title">
        <div class="logo"><small>CHARLOTTE'S FINEST</small><h1>BATTLE<br>STADIUM</h1></div>
        <div class="parade">${three.map(c => sprite(c)).join('')}</div>
        <button data-a="cpu" style="background:var(--gold);font-size:13px;padding:16px 8px">BATTLE!</button>
        <div class="row"><button data-a="roster">FIGHTERS</button><button data-a="types">TYPES</button><button data-a="snd">SOUND ${soundOn ? 'ON' : 'OFF'}</button></div>
        <button data-a="trailer" style="font-size:9px">WATCH THE TRAILER</button>
        <div class="rec">RECORD: ${record.w}W - ${record.l}L</div>
      </div>`;
    paintAll();
    app.querySelector('.title').onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      const a = b.dataset.a;
      if (a === 'snd') { soundOn = !soundOn; store.set('sound', soundOn); sfx.tap(); return titleScreen(); }
      sfx.tap();
      if (a === 'trailer') { location.href = 'trailer.html'; return; }
      if (a === 'types') return showTypes();
      if (a === 'roster') return selectScreen({ browse: true });
      if (a === 'cpu') return pickFighter();
    };
  }
  function cpuTeam(avoid) {
    const pool = CHARS.map(c => c.id).filter(id => !avoid.includes(id)).sort(() => Math.random() - 0.5);
    return pool.slice(0, TEAM);
  }
  const pickFighter = () => selectScreen({ label: 'CHOOSE YOUR FIGHTER', done: t => versus(t, cpuTeam(t)) });

  /* VS splash: you against the computer's fighter */
  function versus(mine, theirs) {
    const a = byId(mine[0]), b = byId(theirs[0]);
    app.onclick = null;
    app.innerHTML = `
      <div class="vs">
        <div class="half top"><div><small>COMPUTER</small><h2>${esc(b.name)}</h2><div class="sub">${esc(b.title)}</div>${b.types.map(tag).join(' ')}</div>${sprite(b)}</div>
        <div class="vsmark">VS</div>
        <div class="half bot">${sprite(a, true)}<div><small>YOU</small><h2>${esc(a.name)}</h2><div class="sub">${esc(a.title)}</div>${a.types.map(tag).join(' ')}</div></div>
        <div class="taphint">TAP TO START</div>
      </div>`;
    paintAll(); sfx.win();
    let go = false;
    const start = () => { if (go) return; go = true; startBattle({ cpu: true, teams: [mine, theirs] }); };
    $('.vs').onclick = () => { sfx.tap(); start(); };
    setTimeout(() => { if ($('.vs')) start(); }, FAST ? 0 : 3500);
  }

  function passScreen(msg, then) {
    const d = document.createElement('div'); d.className = 'pass';
    d.innerHTML = `<div>${msg}</div><button>READY</button>`;
    $('button', d).onclick = () => { sfx.tap(); d.remove(); then(); };
    app.appendChild(d);
  }

  /* =====================================================================
     TEAM SELECT / ROSTER
     ===================================================================== */
  function selectScreen(opt) {
    let team = [];
    const draw = () => {
      app.innerHTML = `
        <div class="top"><button data-a="back">&lt; BACK</button><h2>${opt.browse ? 'THE FIGHTERS' : opt.label}</h2></div>
        <div class="grid">${CHARS.map(c => {
          const i = team.indexOf(c.id);
          return `<div class="card${i >= 0 ? ' picked' : ''}" data-id="${c.id}">${i >= 0 ? `<div class="badge">${i + 1}</div>` : ''}${sprite(c)}<div class="nm">${esc(c.name)}</div><div>${c.types.map(t => `<span class="tag" style="background:${TYPES[t].color};font-size:5.5px;padding:2px 3px">${t}</span>`).join(' ')}</div></div>`;
        }).join('')}</div>
        ${opt.browse ? '' : `<div class="tray"><button data-a="rand">RANDOM FIGHTER</button></div>`}`;
      paintAll();
    };
    const detail = c => {
      const i = team.indexOf(c.id), full = team.length >= TEAM;
      const v = openVeil(sheetHtml(c) + `<div class="btns"><button data-x="close">CLOSE</button>${opt.browse ? '' :
        '<button class="go" data-x="add">FIGHT AS ' + esc(c.name) + '</button>'}</div>`);
      v.querySelector('.btns').onclick = e => {
        const x = e.target.dataset.x; if (!x) return; sfx.tap();
        v.remove();
        if (x === 'add') { app.onclick = null; opt.done([c.id]); }
      };
    };
    app.onclick = e => {
      if (e.target.closest('.veil')) return;
      const card = e.target.closest('.card');
      if (card) { sfx.tap(); return detail(byId(card.dataset.id)); }
      const b = e.target.closest('button'); if (!b) return;
      sfx.tap();
      if (b.dataset.a === 'back') { app.onclick = null; return titleScreen(); }
      if (b.dataset.a === 'rand') { app.onclick = null; return opt.done([pick(CHARS).id]); }
    };
    draw();
  }

  /* =====================================================================
     BATTLE ENGINE
     ===================================================================== */
  let B = null;       // current battle
  let typing = false, skipType = false, tapDone = null;

  const mkMon = id => { const c = byId(id); const maxhp = c.hp * 3 + 110; return { c, hp: maxhp, maxhp, st: { atk: 0, def: 0, spd: 0, acc: 0 }, status: null, jinx: false, heals: 3 }; };
  const act = s => B.sides[s].team[B.sides[s].active];
  const alive = s => B.sides[s].team.filter(m => m.hp > 0).length;
  const stageMult = n => n >= 0 ? (2 + n) / 2 : 2 / (2 - n);
  const accMult = n => n >= 0 ? (3 + n) / 3 : 3 / (3 - n);
  function typeEff(type, defTypes) {
    let m = 1;
    for (const d of defTypes) { if (TYPES[type].beats.includes(d)) m *= 2; else if (TYPES[d].beats.includes(type)) m *= 0.5; }
    return m;
  }
  function calcDmg(att, def, move, pow, noCrit) {
    const A = att.c.atk * stageMult(att.st.atk), D = def.c.def * stageMult(def.st.def);
    const e = typeEff(move.type, def.c.types);
    const crit = !noCrit && rnd(16) === 0;
    let d = (Math.floor(22 * pow * A / D / 50) + 2) * (att.c.types.includes(move.type) ? 1.5 : 1) * e * (crit ? 1.5 : 1) * (0.85 + Math.random() * 0.15);
    if (att.c.trait === 'clutch' && att.hp < att.maxhp / 2) d *= 1.25;
    return { d: Math.max(1, Math.floor(d)), e, crit };
  }

  function startBattle({ cpu, teams }) {
    B = { cpu, ids: teams, over: false, sides: teams.map((t, i) => ({ name: cpu ? (i ? 'CPU' : 'YOU') : 'PLAYER ' + (i + 1), cpu: cpu && i === 1, team: t.map(mkMon), active: 0 })) };
    app.onclick = null;
    app.innerHTML = `
      <div class="field" id="field">
        <div class="plat foe"></div><div class="plat me"></div>
        <div class="hud foe" id="hud1"></div><div class="fighter foe" id="f1"></div>
        <div class="fighter me" id="f0"></div><div class="hud me" id="hud0"></div>
        <div id="toast"></div>
      </div>
      <div id="log"></div>
      <div id="menu"></div>`;
    const tap = () => { if (typing) skipType = true; else if (tapDone) tapDone(); };
    $('#field').addEventListener('click', e => { const h = e.target.closest('.hud'); if (h && $('#menu').children.length) { sfx.tap(); return showFighter(+h.id.slice(3)); } tap(); });
    $('#log').addEventListener('click', tap);
    drawFighter(0); drawFighter(1); drawHud(0); drawHud(1);
    battleLoop();
  }

  function drawFighter(s, anim) {
    const el = $('#f' + s), m = act(s);
    el.className = 'fighter ' + (s ? 'foe' : 'me');
    el.innerHTML = sprite(m.c, s === 0); paintAll(el);
    if (anim) { el.classList.add('enter'); setTimeout(() => el.classList.remove('enter'), 400); }
  }
  function drawHud(s) {
    const m = act(s), side = B.sides[s], pct = Math.max(0, m.hp / m.maxhp * 100);
    const col = pct > 50 ? '#40b048' : pct > 20 ? '#e8b020' : '#d83030';
    const st = [];
    if (m.status) st.push(`<span class="tag" style="background:#806040">${m.status.k === 'sleep' ? 'ASLEEP' : 'DAZED'}</span>`);
    if (m.jinx) st.push('<span class="tag" style="background:#e84890">JINXED</span>');
    $('#hud' + s).innerHTML = `
      <div class="n">${esc(m.c.name)}</div>
      <div class="tags">${st.length ? st.join('') : m.c.types.map(tag).join('')}</div>
      <div class="bar"><i style="width:${pct}%;background:${col}"></i></div>
      <div class="hpn"><span>${Math.max(0, m.hp)}/${m.maxhp}</span><span class="dots">${side.team.length > 1 ? side.team.map(t => `<b class="${t.hp > 0 ? '' : 'x'}"></b>`).join('') : ''}</span></div>`;
  }
  function setHp(s) {            // animate the bar without rebuilding the HUD
    const m = act(s), pct = Math.max(0, m.hp / m.maxhp * 100), bar = $('#hud' + s + ' .bar i');
    if (bar) { bar.style.width = pct + '%'; bar.style.background = pct > 50 ? '#40b048' : pct > 20 ? '#e8b020' : '#d83030'; }
    const n = $('#hud' + s + ' .hpn span'); if (n) n.textContent = Math.max(0, m.hp) + '/' + m.maxhp;
  }
  function fx(s, cls, ms = 400) { const el = $('#f' + s); el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); return sleep(ms).then(() => el.classList.remove(cls)); }

  function waitTap(ms) {
    return new Promise(res => { const t = setTimeout(done, FAST ? 0 : ms); function done() { clearTimeout(t); tapDone = null; res(); } tapDone = done; });
  }
  async function say(text, hold) {
    const el = $('#log'); if (!el) return;
    typing = true; skipType = false; el.textContent = '';
    for (let i = 0; i < text.length; i++) {
      if (skipType) { el.textContent = text; break; }
      el.textContent += text[i];
      if (i % 2 === 0) await sleep(14);
    }
    typing = false;
    await waitTap(hold || 650 + text.length * 16);
  }
  async function toast(title, text, ms) {
    const t = $('#toast'); t.innerHTML = `<b>${esc(title)}</b>${esc(text)}`; t.classList.remove('on'); void t.offsetWidth; t.classList.add('on');
    sfx.ping(); await waitTap(ms); t.classList.remove('on');
  }

  /* ---------- turn flow ---------- */
  async function battleLoop() {
    const my = B;
    await say(`${act(1).c.name} steps up to battle!`);
    await say(`${act(1).c.name}: "${act(1).c.intro}"`);
    await say(`Go, ${act(0).c.name}!`);
    while (B === my && !B.over) {
      const a0 = await chooseAction(0);
      let a1;
      if (B.sides[1].cpu) a1 = cpuAction(1);
      else {
        await new Promise(r => passScreen('Pass the phone to<br>PLAYER 2<br><br><span style="font-size:9px">(Player 1: no peeking)</span>', r));
        a1 = await chooseAction(1);
      }
      if (B !== my) return;
      await resolveTurn([a0, a1]);
    }
  }

  function chooseAction(s) {
    return new Promise(resolve => {
      const m = act(s), foe = act(1 - s), menu = $('#menu');
      $('#log').textContent = `What will ${m.c.name} do?`;
      menu.innerHTML = `
        ${B.cpu ? '' : `<div class="who">${B.sides[s].name}'S TURN</div>`}
        <div class="moves">${m.c.moves.map((mv, i) => {
          const e = mv.pow ? typeEff(mv.type, foe.c.types) : 1;
          return `<button data-m="${i}" style="border-left-color:${TYPES[mv.type].color}">${esc(mv.name)}<small>${mv.type} ${mv.pow > 1 ? '· ' + mv.pow + (mv.hits ? 'x' + mv.hits[1] : '') : mv.powFn ? '· ??' : '· STATUS'}</small>${e > 1 ? '<em style="color:#208030">&#9650;</em>' : e < 1 ? '<em style="color:#c03030">&#9660;</em>' : ''}</button>`;
        }).join('')}</div>
        <div class="opts">${TEAM > 1 ? `<button data-o="switch" ${alive(s) > 1 ? '' : 'disabled'}>SWITCH</button>` : ''}<button data-o="info">INFO</button><button data-o="types">TYPES</button><button data-o="quit">QUIT</button></div>`;
      menu.onclick = async e => {
        const b = e.target.closest('button'); if (!b || b.disabled) return; sfx.tap();
        if (b.dataset.m !== undefined) { menu.onclick = null; menu.innerHTML = ''; return resolve({ t: 'move', mv: m.c.moves[+b.dataset.m] }); }
        const o = b.dataset.o;
        if (o === 'types') return showTypes();
        if (o === 'info') return showFighter(s);
        if (o === 'quit') { if (confirm('Quit this battle?')) { B = null; closeVeil(); titleScreen(); } return; }
        if (o === 'switch') { const i = await chooseSwitch(s, true); if (i !== null) { menu.onclick = null; menu.innerHTML = ''; resolve({ t: 'switch', i }); } }
      };
    });
  }
  function showFighter(s) {
    const mk = x => sheetHtml(act(x).c);
    const v = openVeil(`${mk(s)}<h3 style="margin-top:16px">OPPONENT</h3><div class="hd">${sprite(act(1 - s).c)}<div><h3>${esc(act(1 - s).c.name)}</h3>${act(1 - s).c.types.map(tag).join(' ')}</div></div><div class="btns"><button data-x="close">CLOSE</button></div>`);
    $('[data-x=close]', v).onclick = () => { sfx.tap(); v.remove(); };
  }
  function chooseSwitch(s, canCancel) {
    return new Promise(resolve => {
      const side = B.sides[s];
      const v = openVeil(`<h3>${B.cpu ? '' : side.name + ': '}CHOOSE A FIGHTER</h3><div class="teamlist">${side.team.map((m, i) => {
        const pct = Math.max(0, m.hp / m.maxhp * 100);
        return `<button data-i="${i}" ${m.hp <= 0 || i === side.active ? 'disabled' : ''}>${sprite(m.c)}<span style="flex:1">${esc(m.c.name)}${i === side.active ? ' (IN)' : m.hp <= 0 ? ' (OUT)' : ''}<br><span style="font-size:7px">${Math.max(0, m.hp)}/${m.maxhp} HP</span><div class="bar"><i style="width:${pct}%"></i></div></span></button>`;
      }).join('')}</div>${canCancel ? '<div class="btns"><button data-x="close">CANCEL</button></div>' : ''}`);
      if (!canCancel) v.dataset.lock = 1;
      v.onclick = e => {
        if (e.target === v && canCancel) return resolve(null);
        const b = e.target.closest('button'); if (!b || b.disabled) return; sfx.tap(); v.remove();
        resolve(b.dataset.x ? null : +b.dataset.i);
      };
    });
  }

  function cpuAction(s) {
    const me = act(s), foe = act(1 - s);
    let best = null, bestScore = -1;
    for (const mv of me.c.moves) {
      let sc;
      if (mv.pow) {
        const hits = mv.hits ? (mv.hits[0] + mv.hits[1]) / 2 : 1;
        const pow = mv.powFn === 'numbers' ? 65 : mv.pow;
        sc = pow * hits * (me.c.types.includes(mv.type) ? 1.5 : 1) * typeEff(mv.type, foe.c.types) * (mv.acc / 100) * accMult(me.st.acc);
        if (me.jinx) sc *= 0.15;
      } else {
        const f = (mv.fx || [])[0] || {};
        if (f.k === 'heal') sc = me.heals > 0 && me.hp < me.maxhp * 0.45 ? 130 : 0;
        else if (f.k === 'jinx') sc = foe.jinx ? 0 : 85;
        else if (f.k === 'stage' && f.who === 'self') sc = me.st[f.stat] < 2 && me.hp > me.maxhp * 0.6 ? 80 : 15;
        else if (f.k === 'stage') sc = foe.st[f.stat] > -2 ? 60 : 10;
        else sc = 40;
      }
      sc *= 0.75 + Math.random() * 0.5;
      if (sc > bestScore) { bestScore = sc; best = mv; }
    }
    return { t: 'move', mv: best };
  }

  async function resolveTurn(acts) {
    const spd = s => act(s).c.spd * stageMult(act(s).st.spd);
    const key = s => (acts[s].t === 'switch' ? 1000 : (acts[s].mv.pri || 0) * 100);
    let order = [0, 1];
    const k0 = key(0), k1 = key(1);
    if (k1 > k0 || (k1 === k0 && (spd(1) > spd(0) || (spd(1) === spd(0) && rnd(2))))) order = [1, 0];
    for (const s of order) {
      if (B.over) return;
      const a = acts[s];
      if (act(s).hp <= 0) continue;
      if (a.t === 'switch') await doSwitch(s, a.i, true);
      else await doMove(s, a.mv);
      await checkFaints();
    }
    if (B.over) return;
    /* end of turn */
    for (const s of [0, 1]) {
      const m = act(s);
      if (m.hp > 0 && m.c.trait === 'endurance' && m.hp < m.maxhp) {
        m.hp = Math.min(m.maxhp, m.hp + Math.floor(m.maxhp / 12)); setHp(s);
        await say(`${m.c.name}'s ENDURANCE restored some HP!`, 500);
      }
    }
    for (const s of [0, 1]) {
      if (act(s).hp <= 0 && alive(s) > 0) {
        let i;
        if (B.sides[s].cpu) i = B.sides[s].team.findIndex(m => m.hp > 0);
        else { $('#log').textContent = `${B.cpu ? '' : B.sides[s].name + ': '}Choose your next fighter!`; i = await chooseSwitch(s, false); }
        await doSwitch(s, i, false);
      }
    }
  }

  async function doSwitch(s, i, voluntary) {
    const side = B.sides[s], old = act(s);
    if (voluntary) { await say(`${side.name === 'YOU' ? 'You call' : side.name + ' calls'} back ${old.c.name}!`, 450); }
    old.st = { atk: 0, def: 0, spd: 0, acc: 0 }; old.jinx = false;
    side.active = i;
    drawFighter(s, true); drawHud(s); sfx.up();
    await say(`${side.name === 'YOU' ? 'Go' : side.name + ' sends out'}${side.name === 'YOU' ? ', ' : ' '}${act(s).c.name}!`, 500);
    await say(`${act(s).c.name}: "${act(s).c.intro}"`);
  }

  async function checkFaints() {
    for (const s of [0, 1]) {
      const m = act(s);
      if (m.hp <= 0 && !m.gone) {
        m.gone = true; m.hp = 0; setHp(s); sfx.faint();
        $('#f' + s).classList.add('faint');
        await say(`${m.c.name} is out of the fight!`);
        drawHud(s);
      }
    }
    for (const s of [0, 1]) if (alive(s) === 0 && !B.over) { B.over = true; await sleep(300); return endBattle(1 - s); }
  }

  async function changeStage(s, stat, n) {
    const m = act(s); if (m.hp <= 0) return;
    const before = m.st[stat]; m.st[stat] = Math.max(-6, Math.min(6, before + n));
    if (m.st[stat] === before) return say(`${m.c.name}'s ${STAT_NAMES[stat]} won't go any ${n > 0 ? 'higher' : 'lower'}!`, 500);
    (n > 0 ? sfx.up : sfx.down)();
    await say(`${m.c.name}'s ${STAT_NAMES[stat]} ${Math.abs(n) > 1 ? 'sharply ' : ''}${n > 0 ? 'rose' : 'fell'}!`, 550);
  }

  async function hurt(s, dmg) { const m = act(s); m.hp = Math.max(0, m.hp - dmg); setHp(s); await fx(s, 'hit', 420); }

  async function doMove(s, mv) {
    const t = 1 - s, me = act(s), foe = act(t), nm = me.c.name;
    /* status checks */
    if (me.status && me.status.k === 'sleep') {
      if (me.status.n > 0) { me.status.n--; return say(`${nm} is fast asleep...`); }
      me.status = null; drawHud(s); await say(`${nm} woke up!`, 450);
    }
    if (me.status && me.status.k === 'daze') {
      me.status.n--;
      const fail = rnd(100) < 35;
      if (me.status.n <= 0) me.status = null;
      if (fail) { sfx.miss(); await fx(s, 'shake', 300); drawHud(s); return say(`${nm} is too dazed to move!`); }
      drawHud(s);
    }
    await say(`${nm} used ${mv.name}!`, 500);
    if (mv.say) await say(mv.say);

    if (rnd(100) >= mv.acc * accMult(me.st.acc)) { sfx.miss(); return say(`${nm}'s attack missed!`); }

    let dealt = 0;
    if (mv.pow) {
      /* reverse jinx: the attack backfires */
      if (me.jinx) {
        me.jinx = false; drawHud(s);
        await say('The REVERSE JINX kicks in!');
        const r = calcDmg(me, me, mv, mv.powFn ? 60 : mv.pow * (mv.hits ? mv.hits[0] : 1), true);
        sfx.big(); await hurt(s, Math.max(1, Math.floor(r.d * 0.6)));
        return say(`The attack backfired on ${nm}!`);
      }
      let pow = mv.pow;
      if (mv.powFn === 'numbers') {
        const n = 3 + rnd(10);
        pow = n * 9;
        await toast('Sunday Hoops', n >= 10 ? `${n} are IN. We got a full run!` : n <= 5 ? `Only ${n} are in... anyone else?` : `${n} are in so far.`, 1100);
      }
      const hits = mv.hits ? mv.hits[0] + rnd(mv.hits[1] - mv.hits[0] + 1) : 1;
      const toasts = mv.toasts ? [...mv.toasts].sort(() => Math.random() - 0.5) : null;
      let eff = 1, crit = false, n = 0;
      for (let h = 0; h < hits && foe.hp > 0; h++) {
        const r = calcDmg(me, foe, mv, pow);
        eff = r.e; crit = crit || r.crit; n++; dealt += Math.min(foe.hp, r.d);
        if (toasts) { const tp = toast(nm + ' posted in the group chat', toasts[h % toasts.length], 950); (r.e > 1 ? sfx.big : sfx.hit)(); await hurt(t, r.d); await tp; }
        else {
          if (h === 0) fx(s, s ? 'lunge-foe' : 'lunge-me', 300);
          (r.e > 1 ? sfx.big : r.e < 1 ? sfx.weak : sfx.hit)();
          await hurt(t, r.d);
          if (hits > 1) await sleep(120);
        }
      }
      if (hits > 1) await say(`Hit ${n} time${n > 1 ? 's' : ''}!`, 450);
      if (crit) await say('A critical hit!', 450);
      if (eff > 1) await say("It's super effective!", 500);
      else if (eff < 1) await say("It's not very effective...", 500);
      if (mv.pow <= 20 && !mv.hits && !mv.powFn) await say('...it barely tickled.', 500);
    }

    /* extra effects */
    for (const f of mv.fx || []) {
      if (f.chance && rnd(100) >= f.chance) continue;
      if (f.k === 'stage') { if (f.who === 'self') await changeStage(s, f.stat, f.n); else if (foe.hp > 0) await changeStage(t, f.stat, f.n); }
      else if (f.k === 'status' && foe.hp > 0 && !foe.status) {
        foe.status = f.s === 'sleep' ? { k: 'sleep', n: 1 + rnd(2) } : { k: 'daze', n: 3 };
        drawHud(t); sfx.down();
        await say(f.s === 'sleep' ? `${foe.c.name} dozed off!` : `${foe.c.name} is DAZED!`, 550);
      }
      else if (f.k === 'heal') {
        if (me.heals <= 0) await say(`${nm} has nothing left in the tank!`, 450);
        else if (me.hp >= me.maxhp) await say(`${nm} is already at full HP!`, 450);
        else { me.heals--; me.hp = Math.min(me.maxhp, me.hp + Math.floor(me.maxhp * f.f)); sfx.heal(); setHp(s); await say(`${nm} recovered HP!`, 550); }
      }
      else if (f.k === 'drain' && dealt > 0 && me.hp < me.maxhp) { me.hp = Math.min(me.maxhp, me.hp + Math.max(1, Math.floor(dealt * f.f))); sfx.heal(); setHp(s); await say(`${nm} recovered some HP!`, 500); }
      else if (f.k === 'jinx') {
        if (foe.jinx) await say(`${foe.c.name} is already jinxed!`, 450);
        else { foe.jinx = true; drawHud(t); sfx.down(); await say(`${foe.c.name} has been REVERSE JINXED!`); }
      }
    }

    /* defender traits */
    if (mv.pow && dealt > 0 && foe.hp > 0) {
      if (foe.c.trait === 'comeback') {
        await say(pick(foe.c.comebacks));
        if (rnd(100) < 25) { await say(`${nm} is rattled!`, 400); await changeStage(s, 'atk', -1); }
      }
      if (foe.c.trait === 'temper' && rnd(100) < 40) { await fx(t, 'shake', 300); await say(`${foe.c.name} got MAD!`, 450); await changeStage(t, 'atk', 1); }
    }
  }

  /* ---------- result ---------- */
  function endBattle(winner) {
    const b = B, side = b.sides[winner];
    if (b.cpu) { if (winner === 0) record.w++; else record.l++; store.set('record', record); }
    (b.cpu && winner === 1 ? sfx.lose : sfx.win)();
    closeVeil();
    app.innerHTML = `
      <div class="result">
        <h1>${b.cpu ? (winner === 0 ? 'YOU WIN!' : 'YOU LOSE...') : side.name + '<br>WINS!'}</h1>
        <div class="parade">${side.team.map(m => sprite(m.c)).join('')}</div>
        <div style="font-size:10px;line-height:1.8">${esc(side.team[0].c.name)} ${winner === 0 ? 'beat' : 'defeated you. Better luck against'} ${winner === 0 ? esc(b.sides[1].team[0].c.name) + '!' : 'the next one.'}</div>
        ${b.cpu ? `<div class="rec">RECORD: ${record.w}W - ${record.l}L</div>` : ''}
        <button data-a="again">REMATCH</button><button data-a="next">NEW OPPONENT</button><button data-a="new">CHANGE FIGHTER</button><button data-a="title">TITLE SCREEN</button>
      </div>`;
    paintAll();
    $('.result').onclick = e => {
      const a = e.target.dataset.a; if (!a) return; sfx.tap();
      if (a === 'again') return versus(b.ids[0], b.ids[1]);
      if (a === 'next') return versus(b.ids[0], cpuTeam(b.ids[0].concat(b.ids[1])));
      if (a === 'title') return titleScreen();
      pickFighter();
    };
  }

  titleScreen();
})();
