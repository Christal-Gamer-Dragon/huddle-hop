// Bot crew: plays a room with N doctors using simple, honest inputs (left/right/jump/door).
// No teleporting. A room passes only if the bots walk, stack, push and enter the door themselves.
(function () {
  let W, inp, mem, F;
  const P = i => W.players[i];
  const ground = i => { const p = P(i); return !p.entered && !!solidAt(W, p, p.x, p.y + 1); };
  const N = () => W.players.length;
  const sel = s => {
    if (typeof s === 'function') s = s(W);
    const n = N();
    if (s === 'all') return [...Array(n).keys()];
    if (s === 'rest') return [...Array(n).keys()].slice(2);
    if (typeof s === 'string' && s.startsWith('not:')) { const ex = s.slice(4).split(',').map(Number); return [...Array(n).keys()].filter(i => !ex.includes(i)); }
    return (Array.isArray(s) ? s : [s]).filter(i => i >= 0 && i < n);
  };
  // walk toward x, hopping over anything that blocks for a few frames
  function walkCtl(i, tx, tol, key, noHop) {
    const p = P(i); if (p.entered) return true;
    const m = mem[key + ':' + i] || (mem[key + ':' + i] = { lx: p.x, st: 0, jt: 0, ok: 0 });
    const dx = tx - p.x;
    // a hop releases jump for a few frames first, so the press always registers
    if (m.jt > 0) { m.jt--; if (m.jt > 3 && m.jt < 27) inp[i].j = 1; }
    // bouncing on a drum toward somewhere else: hold jump for full height, like the hint says
    const onDrum = W.drums.some(d => p.x + p.w > d.x && p.x < d.x + d.w && p.y + p.h <= d.y + 2 && p.y + p.h > d.y - 240);
    if (onDrum && Math.abs(tx - p.x) > tol + 6 && m.jt < 27) inp[i].j = 1;
    if (Math.abs(dx) <= tol) { m.st = 0; if (ground(i)) { m.ok++; return m.ok > 3; } return false; }
    m.ok = 0;
    const near = Math.abs(dx) < 14 && Math.abs(p.vx) > 70 && Math.sign(p.vx) === Math.sign(dx);
    if (!near) { if (dx < 0) inp[i].l = 1; else inp[i].r = 1; }
    // only count as stuck when pushing on and far from the target
    if (!near && Math.abs(dx) > 10 && Math.abs(p.x - m.lx) < 0.4) m.st++; else m.st = 0;
    m.lx = p.x;
    if (!noHop && m.jt === 0 && m.st > 5 && ground(i)) { m.jt = 30; m.st = 0; }
    // walking (not pushing) into a coffin: hop over it instead of shoving it along
    if (!noHop && m.jt === 0 && ground(i) && Math.abs(dx) > 20) {
      const d = Math.sign(dx);
      const touching = W.boxes.some(b => !b.heavy && p.y < b.y + b.h && p.y + p.h > b.y && (d > 0 ? b.x - (p.x + p.w) : p.x - (b.x + b.w)) >= -1 && (d > 0 ? b.x - (p.x + p.w) : p.x - (b.x + b.w)) <= 3);
      if (touching) m.jt = 30;
    }
    // look ahead: jump over gaps and hazards when the target is beyond them
    if (!noHop && m.jt < 4 && ground(i) && Math.abs(dx) > 24) {
      const d = Math.sign(dx), px = d > 0 ? p.x + p.w + 3 : p.x - 4, fy = p.y + p.h;
      const support = tilesHit(W, px, fy, 1, 40, p) || W.solids.some(o => o !== p && o.active && ov(px, fy, 1, 40, o));
      const hz = W.lv.hazards.some((h, k) => (W.fireOn[k] !== false || h.kind === 'fire') && ov(px - (d > 0 ? 0 : 14), p.y, 15, p.h + 20, h));
      let jump = hz;
      if (!support && !hz) {
        // step off unless the landing below is deadly (spikes, fire or a bottomless drop)
        let y = fy, landed = false;
        for (; y < H; y += 8) if (tilesHit(W, px, y, 1, 8, p) || W.solids.some(o => o !== p && o.active && ov(px, y, 1, 8, o))) { landed = true; break; }
        jump = !landed || W.lv.hazards.some((h, k) => W.fireOn[k] !== false && ov(px - 20, y - 30, 40, 40, h));
      }
      if (jump) { m.jt = 27; }
    }
    return false;
  }
  const S = {
    // each selected doctor walks to x, spread out behind each other (dir -1 = line up to the left)
    walk(s, x, o) {
      o = o || {}; const tol = o.tol || 3, spread = o.spread === undefined ? 30 : o.spread, dir = o.dir || -1, key = 'w' + Math.random();
      let plan = null, xf = null;
      return () => {
        if (typeof xf === 'function' && plan && plan.length === 1) plan[0][1] = xf(W);  // keep chasing a moving target
        if (!plan) {
          if (typeof x === 'function') { xf = x; x = x(W); }
          // keep the crew's left-to-right order so nobody has to climb over anybody
          const ids = sel(s), targets = ids.map((_, k) => x + dir * k * spread).sort((a, b) => a - b);
          const byX = ids.slice().sort((a, b) => P(a).x - P(b).x);
          plan = byX.map((i, k) => [i, targets[k]]);
        }
        let all = true; plan.forEach(([i, tx]) => { if (!walkCtl(i, tx, tol, key, o.noHop)) all = false; }); return all;
      };
    },
    // top climbs onto bottom's head and settles there
    stack(topR, bottomR) {
      const key = 's' + Math.random(); let top, bottom;
      return () => {
        if (top === undefined) { top = one(topR); bottom = one(bottomR); }
        if (top < 0 || bottom < 0 || top >= N() || bottom >= N()) return true;
        const t = P(top), b = P(bottom);
        const m = mem[key] || (mem[key] = { ok: 0 });
        walkCtl(top, b.x, 3, key);
        if (t.y + t.h === b.y && Math.abs(t.x - b.x) <= 5) m.ok++; else m.ok = 0;
        return m.ok > 8;
      };
    },
    // i walks/hops toward x until its feet are at feetY (a ledge top)
    climb(iR, x, feetY, tol) {
      const key = 'c' + Math.random(); let i;
      return () => { if (i === undefined) i = one(iR); if (i < 0 || i >= N()) return true; const p = P(i); walkCtl(i, x, tol || 4, key); return p.y + p.h === feetY && Math.abs(p.x - x) <= (tol || 4) + 2 && ground(i); };
    },
    // everyone in s holds a direction until cond() is true
    // jump right away (from wherever i stands) toward x, then keep going until standing at feetY
    leap(iR, x, feetY, tol, delay) {
      const key = 'l' + Math.random(); let i, t = 0;
      return () => {
        if (i === undefined) { i = one(iR); if (typeof x === 'function') x = x(W); if (typeof feetY === 'function') feetY = feetY(W); }
        if (i < 0 || i >= N()) return true;
        const p = P(i);
        // wait until standing (e.g. settled on a drum), then jump toward x
        if (t === 0) { if (!ground(i) || Math.abs(p.vy) > 1) return false; }
        t++;
        if (t < 28) { inp[i].j = t > 3 && t < 24 ? 1 : 0; if (t > 3 + (delay || 0)) { if (x < p.x) inp[i].l = 1; else inp[i].r = 1; } return false; }
        walkCtl(i, x, tol || 4, key);
        return p.y + p.h === feetY && Math.abs(p.x - x) <= (tol || 4) + 2 && ground(i);
      };
    },
    // walk into a bell cannon and press down until inside
    load(iR, ci) {
      const key = 'ld' + Math.random(); let i;
      return () => {
        if (i === undefined) i = one(iR);
        if (i < 0 || i >= N()) return true;
        const p = P(i), c = W.cannons[ci || 0];
        if (p.inCannon) return true;
        walkCtl(i, c.x + 3, 4, key);
        if (ov(p.x, p.y, p.w, p.h, c) && ground(i) && F % 6 < 3) inp[i].d = 1;
        return false;
      };
    },
    // step into the nearest mirror and press down until it carries you to its twin
    mirror(iR) {
      const key = 'mr' + Math.random(); let i, m, x0;
      return () => {
        if (i === undefined) { i = one(iR); const p = P(i); m = W.lv.mirrors.slice().sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0]; x0 = p.x; }
        if (i < 0 || i >= N()) return true;
        const p = P(i);
        if (ov(p.x, p.y, p.w, p.h, m)) x0 = 'at'; else if (x0 === 'at' && Math.hypot(p.x - m.x, p.y - m.y) > 96) return true;
        walkCtl(i, m.x + 3, 4, key);
        if (ov(p.x, p.y, p.w, p.h, m) && ground(i) && F % 6 < 3) inp[i].d = 1;
        return false;
      };
    },
    push(s, dir, cond) { return () => { sel(s).forEach(i => { if (dir < 0) inp[i].l = 1; else inp[i].r = 1; }); return cond(W); }; },
    wait(cond) { return () => cond(W); },
    // send each doctor to one of the given spots, keeping their left-to-right order
    walkList(s, xs, o) {
      o = o || {}; const key = 'wl' + Math.random(); let plan = null;
      return () => {
        if (!plan) { const ids = sel(s).slice().sort((a, b) => P(a).x - P(b).x); const t = xs.slice(0, ids.length).sort((a, b) => a - b); plan = ids.map((i, k) => [i, t[k]]); }
        let all = true; plan.forEach(([i, tx]) => { if (!walkCtl(i, tx, o.tol || 3, key)) all = false; }); return all;
      };
    },
    // run steps one after another inside a single step
    seq(...steps) { let k = 0; return () => { while (k < steps.length && steps[k]()) k++; return k >= steps.length; }; },
    idle(frames) { let f = 0; return () => ++f >= frames; },
    // run several steps at once; done when all are done
    par(...steps) { const done = new Array(steps.length).fill(false); return () => { steps.forEach((st, k) => { if (!done[k]) done[k] = st(); }); return done.every(Boolean); }; },
    // keep a step running (e.g. someone standing on a plate) until another finishes
    hold(holdStep, mainStep) { return () => { holdStep(); return mainStep(); }; },
    // everyone walks into the door and presses down
    door(s) {
      const key = 'd' + Math.random();
      return () => {
        const D = W.door; let all = true;
        const holder = W.key && W.key.holder !== null ? W.players.findIndex(p => p.id === W.key.holder) : -1;
        sel(s || 'all').forEach(i => {
          const p = P(i); if (p.entered) return; all = false;
          if (!D.open && i !== holder) return;
          walkCtl(i, D.x + 3, 3, key);
          if (D.open && ov(p.x, p.y, p.w, p.h, D) && F % 6 < 3) inp[i].d = 1;
        });
        return all || W.state !== 'play';
      };
    },
  };
  const one = r => { const v = typeof r === 'function' ? r(W) : r; return Array.isArray(v) ? v[0] : v; };
  // the k-th doctor counted from the right (front(0) = rightmost) or from the left
  const front = k => W => W.players.map((p, i) => [p.x, i]).sort((a, b) => b[0] - a[0])[k][1];
  const back = k => W => W.players.map((p, i) => [p.x, i]).sort((a, b) => a[0] - b[0])[k][1];
  const nearest = (x, exclude) => W => W.players.map((p, i) => [Math.abs(p.x - x), i]).filter(([, i]) => !(exclude || []).map(f => typeof f === 'function' ? f(W) : f).includes(i)).sort((a, b) => a[0] - b[0])[0][1];
  const except = (...rs) => W => { const ex = rs.map(r => typeof r === 'function' ? r(W) : r); return W.players.map((_, i) => i).filter(i => !ex.includes(i)); };
  function run(li, n, steps, maxF) {
    maxF = maxF || 9000;
    HH.G.paused = true; HH.startLocal(n); HH.G.world = HH.newWorld(li, 0);
    mem = {}; let si = 0; const log = [];
    for (F = 0; F < maxF; F++) {
      W = HH.G.world;
      if (W.state !== 'play') return { ok: W.state === 'clear' || W.state === 'win', frames: F, log };
      inp = Array.from({ length: n }, () => ({ l: 0, r: 0, j: 0, d: 0 }));
      const st = steps[si];
      const done = st ? st() : false;
      for (let i = 0; i < n; i++) HH.FORCE[i] = inp[i];
      HH.step(1);
      if (done) { log.push(si + '@' + F); si++; mem = {}; }
    }
    return { ok: false, frames: F, stuckAtStep: si, log, pos: HH.G.world.players.map(p => [Math.round(p.x), Math.round(p.y), p.entered]) };
  }
  window.BOT = { S, run, P: i => P(i), front, back, except, nearest };
})();
