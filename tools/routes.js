// Routes: what the crew does in each room. A = doctor 0, B = doctor 1, 'rest' = everyone else.
// Every route must work for 2, 3, 4 and 6 doctors.
(function () {
  const S = BOT.S, { front, back, except } = BOT;
  // roles picked once, when a step starts
  const role = {};
  const pick = (name, f) => W => (role[name] = f(W));
  const as = name => () => role[name];
  const keyHeld = W => W.key && (W.key.holder !== null || W.key.used);
  const R = {};
  // 1 · The Crypt Stair: B stands at the ledge, A climbs on B's hat, takes the key, everyone enters.
  R[0] = () => [
    S.par(S.walk(1, 548), S.walk('rest', 470)),
    S.stack(0, 1),
    S.climb(0, 640, 416),
    S.climb(0, 690, 416),
    S.wait(keyHeld),
    S.door('all'),
  ];
  // 2 · The Portcullis: A holds the near stone, the crew crosses, B holds the far stone, A crosses and is the base.
  R[1] = () => [
    S.walk(0, 355, { tol: 9 }),
    S.hold(S.walk(0, 355, { tol: 9 }), S.par(S.walk(1, 611), S.walk('rest', 594, { spread: 26 }))),
    S.hold(S.walk(1, 611), S.walk(0, 741)),
    S.stack(1, 0),
    S.climb(1, 800, 416),
    S.climb(1, 830, 416),
    S.wait(keyHeld),
    S.door('all'),
  ];
  // 3 · The Reliquary: everyone lines up and pushes the reliquary to the ledge; whoever is in front climbs for the key.
  R[2] = () => [
    S.walk('all', 261, { spread: 28 }),
    S.push('all', 1, W => W.boxes[0].x >= 640),
    S.climb(pick('A', front(0)), 760, 384),
    S.climb(as('A'), 810, 384),
    S.wait(keyHeld),
    S.door('all'),
  ];
  // 4 · The Bell Tower: stack for the key, then the whole order rides the lift up to the door.
  R[3] = () => [
    S.par(S.walk(1, 548), S.walk('rest', 470)),
    S.stack(0, 1),
    S.climb(0, 600, 416),
    S.climb(0, 650, 416),
    S.wait(keyHeld),
    S.walk('all', 70, { dir: 1, spread: 30 }),
    S.wait(W => W.lift.y === W.lift.topY),
    S.door('all'),
  ];
  // 5 · The Chapter House: push the reliquary to the shelf, the two in front stack beside the floating ledge for the key,
  // the climber throws the lever, then everyone goes through.
  R[4] = () => [
    S.walk('all', 229, { spread: 28 }),
    S.push('all', 1, W => W.boxes[0].x >= 576),
    S.wait(W => { pick('A', front(0))(W); pick('B', front(1))(W); return true; }),
    S.walk(W => except(role.A, role.B)(W), 150, { spread: 28 }),
    S.walk(as('B'), 452),
    S.stack(as('A'), as('B')),
    S.leap(as('A'), 390, 416, 4, 12),
    S.wait(keyHeld),
    S.climb(as('A'), 700, 384, 3),
    S.wait(W => W.plates.some(p => p.latch && p.on)),
    S.door('all'),
  ];
  window.ROUTES = R;
})();
(function () {
  const S = BOT.S, { front, back, except, nearest } = BOT, R = window.ROUTES;
  const keyHeld = W => W.key && (W.key.holder !== null || W.key.used);
  // a fresh role table per run
  function kit() {
    const role = {}, done = new Set();
    const pick = (name, f) => W => (role[name] = f(W));
    const as = name => () => (role[name] === undefined ? -1 : role[name]);
    const set = (name, f) => S.wait(W => { role[name] = f(W); return true; });
    // run `stepsFor` once per doctor, choosing the next doctor with `chooser` among those not done yet
    function each(chooser, stepsFor) {
      const out = [];
      for (let k = 0; k < 6; k++) {
        const nm = 'each' + k + '_' + Math.random();
        out.push(S.wait(W => { const left = W.players.map((_, i) => i).filter(i => !done.has(i)); role[nm] = k < W.players.length && left.length ? chooser(W, left) : -1; if (role[nm] >= 0) done.add(role[nm]); return true; }));
        stepsFor(as(nm), k, nm).forEach(st => out.push(() => (role[nm] < 0 ? true : st())));
      }
      out.push(S.wait(() => { done.clear(); return true; }));
      return out;
    }
    const rightmost = (W, left) => left.sort((a, b) => W.players[b].x - W.players[a].x)[0];
    const leftmost = (W, left) => left.sort((a, b) => W.players[a].x - W.players[b].x)[0];
    const closestTo = x => (W, left) => left.sort((a, b) => Math.abs(W.players[a].x - x) - Math.abs(W.players[b].x - x))[0];
    return { role, pick, as, set, each, rightmost, leftmost, closestTo };
  }

  // 6 · The Sepulchre
  R[5] = () => { const k = kit(); return [
    S.walk('all', 229, { spread: 28 }),
    S.push('all', 1, W => W.boxes[0].x >= 384), S.wait(W => W.boxes[0].y >= 448),
    S.walkList('all', [530, 558, 586, 614, 642, 670]),
    k.set('B', front(0)), k.set('A', front(1)),
    S.walk(k.as('B'), 740),
    S.stack(k.as('A'), k.as('B')),
    S.climb(k.as('A'), 800, 320), S.climb(k.as('A'), 840, 320),
    S.wait(keyHeld), S.door('all'),
  ]; };
  // 7 · Drumroll
  R[6] = () => { const k = kit(); return [
    k.set('B', back(0)), k.set('A', back(1)),
    S.walk(k.as('B'), 162),
    S.stack(k.as('A'), k.as('B')),
    S.climb(k.as('A'), 70, 416),
    S.wait(keyHeld),
    ...k.each(k.rightmost, (i, n) => [S.climb(i, 760 - n * 30, 384, 4)]),
    S.door('all'),
  ]; };
  // 8 · Toll the Bell
  R[7] = () => { const k = kit(); return [
    k.set('B', back(0)), k.set('A', back(1)),
    S.walk(k.as('B'), 130),
    S.stack(k.as('A'), k.as('B')),
    S.climb(k.as('A'), 60, 416), S.wait(keyHeld),
    ...k.each(k.rightmost, (i, n) => [S.walk(i, 323), S.leap(i, 612 - n * 26, 512)]),
    k.set('P1', back(0)), k.set('P2', back(1)),
    S.walk(k.as('P1'), 515, { tol: 9 }),
    S.hold(S.walk(k.as('P1'), 515, { tol: 9 }), S.par(S.walk(k.as('P2'), 707, { tol: 9 }), S.walk(W => except(k.role.P1, k.role.P2)(W), 900, { spread: 28 }))),
    S.hold(S.walk(k.as('P2'), 707, { tol: 9 }), S.walk(k.as('P1'), 790)),
    S.door('all'),
  ]; };
  // 9 · The Rafters
  R[8] = () => { const k = kit(); return [
    ...k.each(k.rightmost, (i, n, nm) => [
      S.walk(i, 259), S.leap(i, 380, 352),
      n === 0 ? S.seq(S.walk(i, 582), S.wait(W => { k.role.B = i(); return true; }))
      : n === 1 ? S.seq(S.stack(i, k.as('B')), S.leap(i, 530, 256, 4, 12), S.wait(keyHeld))
      : S.walk(i, 900 - (n - 2) * 26),
    ]),
    S.door('all'),
  ]; };
  // 10 · Double Bounce
  R[9] = () => { const k = kit(); return [
    k.set('B', back(0)), k.set('A', back(1)),
    S.walk(k.as('B'), 98),
    S.stack(k.as('A'), k.as('B')),
    S.climb(k.as('A'), 40, 416), S.wait(keyHeld),
    ...k.each(k.rightmost, (i, n) => [S.walk(i, 323), S.leap(i, 548 - n * 32, 384)]),
    k.set('P1', nearest(451)),
    S.walk(k.as('P1'), 451, { tol: 9 }),
    S.hold(S.walk(k.as('P1'), 451, { tol: 9 }), S.seq(...k.each((W, left) => k.rightmost(W, left.filter(i => i !== k.role.P1)) ?? -1, (i, n) => [
      S.walk(i, 579, { tol: 9 }), S.leap(i, 660, 224),
      n === 0 ? S.seq(S.walk(i, 771, { tol: 9 }), S.wait(W => { k.role.P2 = i(); return true; })) : S.walk(i, 900 - (n - 1) * 26),
    ]))),
    S.hold(S.walk(k.as('P2'), 771, { tol: 9 }), S.seq(S.walk(k.as('P1'), 579, { tol: 9 }), S.leap(k.as('P1'), 660, 224), S.walk(k.as('P1'), 720))),
    S.door('all'),
  ]; };
  // 11 · The Cracked Bell
  R[10] = () => { const k = kit(); return [
    k.set('Pa', front(0)),
    S.walk(k.as('Pa'), 227, { tol: 9 }),
    S.hold(S.walk(k.as('Pa'), 227, { tol: 9 }), S.walkList(W => except(k.role.Pa)(W), [612, 586, 560, 534, 420])),
    k.set('Pb', W => nearest(355, [k.role.Pa])(W)),
    S.hold(S.walk(k.as('Pa'), 227, { tol: 9 }), S.walk(k.as('Pb'), 355, { tol: 9 })),
    S.hold(S.walk(k.as('Pb'), 355, { tol: 9 }), S.walk(k.as('Pa'), 400)),
    k.set('B', W => nearest(610, [])(W)), k.set('A', W => nearest(610, [k.role.B])(W)),
    S.par(S.walk(k.as('B'), 610), S.walk(k.as('A'), 655)),
    S.stack(k.as('A'), k.as('B')), S.leap(k.as('A'), 565, 416, 4, 12), S.wait(keyHeld),
    k.set('Pc', W => nearest(611, [k.role.A])(W)),
    S.walk(k.as('Pc'), 611, { tol: 9 }),
    S.hold(S.walk(k.as('Pc'), 611, { tol: 9 }), S.walkList(W => except(k.role.Pc)(W), [900, 874, 740, 714, 688])),
    k.set('Pd', W => nearest(707, [k.role.Pc])(W)),
    S.hold(S.walk(k.as('Pc'), 611, { tol: 9 }), S.walk(k.as('Pd'), 707, { tol: 9 })),
    S.hold(S.walk(k.as('Pd'), 707, { tol: 9 }), S.walk(k.as('Pc'), 677, { tol: 5 })),
    S.door('all'),
  ]; };
  // 12 · Belfry Summit
  R[11] = () => { const k = kit(); return [
    S.walk('all', 70, { dir: 1, spread: 30 }),
    S.wait(W => W.lift.y === W.lift.topY),
    k.set('B', front(0)), k.set('A', front(1)),
    S.walk(k.as('B'), 708), S.stack(k.as('A'), k.as('B')), S.climb(k.as('A'), 770, 192), S.wait(keyHeld),
    ...k.each(k.closestTo(643), (i, n) => [S.walk(i, 643), S.leap(i, 560, 128), S.walk(i, 400 + n * 26)]),
    S.door('all'),
  ]; };
})();
(function () {
  const S = BOT.S, { front, back, except, nearest } = BOT, R = window.ROUTES;
  const keyHeld = W => W.key && (W.key.holder !== null || W.key.used);
  function kit() {
    const role = {}, done = new Set();
    const as = name => () => (role[name] === undefined ? -1 : role[name]);
    const set = (name, f) => S.wait(W => { role[name] = f(W); return true; });
    function each(chooser, stepsFor) {
      const out = [];
      for (let k = 0; k < 6; k++) {
        const nm = 'each' + k + '_' + Math.random();
        out.push(S.wait(W => { const left = W.players.map((_, i) => i).filter(i => !done.has(i)); role[nm] = k < W.players.length && left.length ? chooser(W, left) : -1; if (role[nm] >= 0) done.add(role[nm]); return true; }));
        stepsFor(as(nm), k).forEach(st => out.push(() => (role[nm] < 0 ? true : st())));
      }
      out.push(S.wait(() => { done.clear(); return true; }));
      return out;
    }
    const closestTo = x => (W, left) => left.sort((a, b) => Math.abs(W.players[a].x - x) - Math.abs(W.players[b].x - x))[0];
    return { role, as, set, each, closestTo };
  }
  const box = k => W => W.boxes[k];

  // 13 · The Bone Yard
  R[12] = () => { const k = kit(); return [
    k.set('B', front(0)),
    S.walk(k.as('B'), W => W.boxes[0].x - 27),
    S.push(k.as('B'), 1, W => W.boxes[0].x >= 545),
    S.walk(k.as('B'), W => W.boxes[0].x + 2),
    k.set('A', W => nearest(500, [k.role.B])(W)),
    S.walk(k.as('A'), W => W.boxes[0].x - 30), S.leap(k.as('A'), W => W.players[k.role.B].x, W => W.players[k.role.B].y, 4, 8),
    S.climb(k.as('A'), 620, 384), S.climb(k.as('A'), 745, 384), S.wait(keyHeld),
    S.door('all'),
  ]; };
  // 14 · Pallbearers
  R[13] = () => { const k = kit(); return [
    k.set('P', front(0)),
    S.walk(k.as('P'), W => W.boxes[0].x - 28),
    S.push(k.as('P'), 1, W => W.boxes[0].x >= 353),
    S.wait(W => !W.gates[0].closed),
    k.set('Q', W => nearest(549, [])(W)),
    S.walk(k.as('Q'), 548),
    S.push(k.as('Q'), 1, W => W.boxes[1].x >= 673),
    S.door('all'),
  ]; };
  // 15 · Balance of Souls
  R[14] = () => { const k = kit(); return [
    k.set('P', front(0)),
    S.walk(k.as('P'), 292),
    S.push(k.as('P'), 1, W => W.boxes[1].x >= 445),
    S.walk(k.as('P'), 577),
    k.set('Q', back(0)),
    S.walk(k.as('Q'), W => W.boxes[0].x - 27),
    S.push(k.as('Q'), 1, W => W.boxes[0].x >= 410),
    ...k.each(k.closestTo(577), (i, n) => [S.walk(i, 577), S.wait(W => W.pans[1].y <= 449), S.climb(i, 900 - n * 28, 384)]),
    S.door('all'),
  ]; };
  // 16 · Coffin Steps
  R[15] = () => { const k = kit(); return [
    k.set('P', front(0)),
    S.walk(k.as('P'), 197),
    S.push(k.as('P'), 1, W => W.boxes[0].x >= 257),
    S.climb(k.as('P'), 421, 512),
    S.push(k.as('P'), 1, W => W.boxes[1].x >= 577),
    k.set('B', W => k.role.P),
    S.walk(k.as('B'), W => W.boxes[1].x + 2),
    k.set('A', W => nearest(560, [k.role.B])(W)),
    S.walk(k.as('A'), W => W.boxes[1].x - 30), S.leap(k.as('A'), W => W.players[k.role.B].x, W => W.players[k.role.B].y, 4, 8),
    S.leap(k.as('A'), 486, 384, 4, 4), S.wait(keyHeld),
    S.door('all'),
  ]; };
  // 17 · Tipping Point
  R[16] = () => { const k = kit(); return [
    S.walk('all', 229, { spread: 28 }),
    S.push('all', 1, W => W.boxes[0].x >= 352),
    k.set('P', front(0)),
    S.walk(k.as('P'), 482),
    S.push(k.as('P'), -1, W => W.boxes[1].x <= 417),
    ...k.each(k.closestTo(545), (i, n) => [S.walk(i, 545), S.wait(W => W.pans[1].y <= 385), S.climb(i, 900 - n * 28, 320)]),
    S.door('all'),
  ]; };
  // 18 · The Charnel House
  R[17] = () => { const k = kit(); return [
    k.set('P', front(0)),
    S.walk(k.as('P'), W => W.boxes[0].x - 28),
    S.push(k.as('P'), 1, W => W.boxes[0].x >= 353),
    S.wait(W => !W.gates[0].closed),
    k.set('Q', W => nearest(517, [])(W)),
    S.walk(k.as('Q'), 516),
    S.push(k.as('Q'), 1, W => W.boxes[1].x >= 641),
    k.set('B', W => k.role.Q),
    S.walk(k.as('B'), W => W.boxes[1].x + 2),
    k.set('A', W => nearest(600, [k.role.B])(W)),
    S.walk(k.as('A'), W => W.boxes[1].x - 30), S.leap(k.as('A'), W => W.players[k.role.B].x, W => W.players[k.role.B].y, 4, 8),
    S.climb(k.as('A'), 700, 384), S.climb(k.as('A'), 805, 384), S.wait(keyHeld),
    S.door('all'),
  ]; };
})();
(function () {
  const S = BOT.S, { front, back, except, nearest } = BOT, R = window.ROUTES;
  const keyHeld = W => W.key && (W.key.holder !== null || W.key.used);
  function kit() {
    const role = {}, done = new Set();
    const as = name => () => (role[name] === undefined ? -1 : role[name]);
    const set = (name, f) => S.wait(W => { role[name] = f(W); return true; });
    function each(chooser, stepsFor) {
      const out = [];
      for (let k = 0; k < 6; k++) {
        const nm = 'each' + k + '_' + Math.random();
        out.push(S.wait(W => { const left = W.players.map((_, i) => i).filter(i => !done.has(i)); role[nm] = k < W.players.length && left.length ? chooser(W, left) : -1; if (role[nm] >= 0) done.add(role[nm]); return true; }));
        stepsFor(as(nm), k).forEach(st => out.push(() => (role[nm] < 0 ? true : st())));
      }
      out.push(S.wait(() => { done.clear(); return true; }));
      return out;
    }
    const closestTo = x => (W, left) => left.sort((a, b) => Math.abs(W.players[a].x - x) - Math.abs(W.players[b].x - x))[0];
    const not = (name, chooser) => (W, left) => { const l = left.filter(i => i !== role[name]); return l.length ? chooser(W, l) : -1; };
    return { role, as, set, each, closestTo, not };
  }
  const landedPast = (who, x) => W => { const p = W.players[who()]; return p && !p.inCannon && p.x > x && !!solidAt(W, p, p.x, p.y + 1); };

  // 19 · The Powder Room
  R[18] = () => { const k = kit(); return [
    k.set('F', back(0)),
    S.walk(k.as('F'), 35, { tol: 6 }),
    S.hold(S.walk(k.as('F'), 35, { tol: 6 }), S.seq(...k.each(k.not('F', k.closestTo(163)), (i, n) => [S.load(i), S.wait(landedPast(i, 560)), S.walk(i, 900 - n * 28)]))),
    S.walk(k.as('F'), W => W.boxes[0].x + 32),
    S.push(k.as('F'), -1, W => W.boxes[0].x <= 34),
    S.load(k.as('F')), S.wait(landedPast(k.as('F'), 560)),
    S.door('all'),
  ]; };
  // 20 · Fire at Will
  R[19] = () => { const k = kit(); return [
    k.set('P', front(0)),
    S.walk(k.as('P'), 227, { tol: 9 }),
    S.walkList('all', [650, 676, 702, 728, 754, 780]),
    k.set('B', W => nearest(804, [])(W)), k.set('A', W => nearest(804, [k.role.B])(W)),
    S.walk(k.as('B'), 804), S.stack(k.as('A'), k.as('B')), S.climb(k.as('A'), 850, 416), S.climb(k.as('A'), 872, 416), S.wait(keyHeld),
    S.door('all'),
  ]; };
  // 21 · The Last Grain
  R[20] = () => { const k = kit(); return [
    k.set('B', back(0)), k.set('A', back(1)),
    S.walk(k.as('B'), 98), S.stack(k.as('A'), k.as('B')), S.climb(k.as('A'), 40, 416), S.wait(keyHeld),
    k.set('P', W => nearest(323, [])(W)),
    S.walk(k.as('P'), 323, { tol: 9 }),
    S.walkList('all', [750, 776, 802, 828, 854, 880]),
    S.door('all'),
  ]; };
  // 22 · The Gauntlet
  R[21] = () => { const k = kit(); return [
    k.set('B', front(0)), k.set('A', front(1)),
    S.walk(k.as('B'), 387), S.leap(k.as('B'), 490, 352), S.walk(k.as('B'), 612),
    S.walk(k.as('A'), 387), S.leap(k.as('A'), 490, 352), S.walk(k.as('A'), 560),
    S.stack(k.as('A'), k.as('B')),
    S.leap(k.as('A'), W => W.players[k.role.B].x, W => W.players[k.role.B].y, 6),
    S.wait(W => W.plates.some(p => p.latch && p.on)), S.wait(keyHeld),
    S.door('all'),
  ]; };
  // 23 · Volley
  R[22] = () => { const k = kit(); return [
    k.set('F', front(0)),
    S.walk(k.as('F'), 259, { tol: 9 }),
    S.hold(S.walk(k.as('F'), 259, { tol: 9 }), S.seq(...k.each(k.not('F', k.closestTo(355)), (i, n) => [S.load(i), S.wait(landedPast(i, 740)), S.walk(i, 760 + n * 26)]))),
    S.walk(k.as('F'), W => W.boxes[0].x - 27),
    S.push(k.as('F'), 1, W => W.boxes[0].x >= 236),
    S.load(k.as('F')), S.wait(landedPast(k.as('F'), 740)),
    S.door('all'),
  ]; };
  // 24 · The Siege Gate
  R[23] = () => { const k = kit(); return [
    k.set('P', front(0)),
    S.walk(k.as('P'), 227, { tol: 9 }),
    S.walkList('all', [476, 502, 528, 554, 630, 656]),
    k.set('F', W => nearest(451, [])(W)),
    S.walk(k.as('F'), 451, { tol: 6 }),
    S.hold(S.walk(k.as('F'), 451, { tol: 6 }), S.seq(...k.each(k.not('F', k.closestTo(675)), (i, n) => [S.load(i), S.wait(landedPast(i, 830)), S.door(i)]))),
    S.walk(k.as('F'), W => W.boxes[0].x + 32),
    S.push(k.as('F'), -1, W => W.boxes[0].x <= 450),
    S.load(k.as('F')), S.wait(landedPast(k.as('F'), 830)),
    S.door('all'),
  ]; };
})();
(function () {
  const S = BOT.S, { front, back, except, nearest } = BOT, R = window.ROUTES;
  const keyHeld = W => W.key && (W.key.holder !== null || W.key.used);
  const lanternHolder = W => W.players.findIndex(p => p.id === W.lantern.holder);
  const plateOn = g => W => W.plates.some(p => p.g === g && p.on);
  function kit() {
    const role = {};
    const as = name => () => (role[name] === undefined ? -1 : role[name]);
    const set = (name, f) => S.wait(W => { role[name] = f(W); return true; });
    return { role, as, set };
  }
  // 25 · Lantern Light: the front doctor takes the lantern and the order crosses close behind.
  R[24] = () => { const k = kit(); return [
    S.walk('all', 236, { spread: 28 }),
    S.wait(W => W.lantern.holder !== null),
    S.walk('all', 790, { spread: 28 }),
    S.wait(keyHeld),
    S.door('all'),
  ]; };
  // 26 · The Looking Glass: a stack reaches the mirror, the climber steps through and holds the far stone.
  R[25] = () => { const k = kit(); return [
    k.set('B', back(0)), k.set('A', back(1)),
    S.walk(k.as('B'), 131), S.stack(k.as('A'), k.as('B')), S.climb(k.as('A'), 70, 416), S.mirror(k.as('A')),
    S.walk(k.as('A'), 739, { tol: 6 }),
    S.hold(S.walk(k.as('A'), 739, { tol: 6 }), S.walkList(W => except(k.role.A)(W), [560, 588, 616, 644, 672])),
    S.walk(k.as('A'), 772),
    k.set('T', W => nearest(772, [k.role.A])(W)),
    S.stack(k.as('T'), k.as('A')), S.climb(k.as('T'), 860, 416), S.wait(keyHeld),
    S.door('all'),
  ]; };
  // 27 · Seven Seals: each seal's doctor throws the lever inside; the third seal hides the key.
  R[26] = () => { const k = kit(); return [
    S.walk(0, 380), S.walk(0, 291), S.wait(plateOn('p')),
    S.walk(1, 600), S.walk(1, 515), S.wait(plateOn('q')),
    k.set('C', W => 2 % W.players.length),
    S.walk(k.as('C'), 830), S.walk(k.as('C'), 739), S.wait(keyHeld),
    S.door('all'),
  ]; };
  // 28 · Hall of Mirrors: lift the second doctor (the seal's color) to the mirror; the hourglass opens the gate for everyone.
  R[27] = () => { const k = kit(); return [
    k.set('T', () => 1), k.set('B', W => nearest(131, [1])(W)),
    S.walk(k.as('B'), 131), S.stack(k.as('T'), k.as('B')), S.climb(k.as('T'), 70, 416), S.mirror(k.as('T')),
    S.par(S.walkList(W => except(1)(W), [243, 271, 299, 327, 355]), S.walk(k.as('T'), 870)),
    S.hold(S.walk(k.as('T'), 870), S.seq(S.wait(plateOn('h')), S.walkList(W => except(1)(W), [560, 590, 620, 650, 700]))),
    S.walk(k.as('T'), 470),
    k.set('A', W => nearest(803, [])(W)), S.walk(k.as('A'), 803),
    k.set('U', W => nearest(803, [k.role.A])(W)), S.stack(k.as('U'), k.as('A')), S.climb(k.as('U'), 870, 416), S.wait(keyHeld),
    S.door('all'),
  ]; };
  // 29 · Into the Dark: cross close behind the lantern, shove the coffin onto the stone, stack for the key.
  R[28] = () => { const k = kit(); return [
    S.walk('all', 236, { spread: 28 }),
    k.set('L', lanternHolder),
    S.walk('all', 514, { spread: 28 }),
    S.push(k.as('L'), 1, W => W.boxes[0].x >= 608),
    S.walkList('all', [675, 703, 731, 759, 787, 815]),
    k.set('A', W => nearest(835, [])(W)), S.walk(k.as('A'), 835),
    k.set('U', W => nearest(835, [k.role.A])(W)), S.stack(k.as('U'), k.as('A')), S.climb(k.as('U'), 885, 320), S.wait(keyHeld),
    S.door('all'),
  ]; };
  // 30 · Cathedral of Ash: the first doctor throws the sealed lever and takes the lantern across, sets the coffin on the
  // stone, then stands at the bridge's end to light it while the others cross and bounce up to the door.
  R[29] = () => { const k = kit(); return [
    S.walk(0, 355), S.walk(0, 259), S.wait(plateOn('p')),
    S.walk(0, 425), S.wait(W => W.lantern.holder !== null), k.set('L', lanternHolder),
    S.walk(k.as('L'), 643),
    S.push(k.as('L'), 1, W => W.boxes[0].x >= 736),
    S.walk(k.as('L'), 643),
    k.set('K', W => nearest(420, [k.role.L])(W)),
    S.hold(S.walk(k.as('L'), 643), S.seq(S.walk(k.as('K'), 845), S.wait(keyHeld), S.door(W => except(k.role.L)(W)))),
    S.door('all'),
  ]; };
})();
// ---------------- long rooms ----------------
(function () {
  const S = BOT.S, { front, back, except, nearest } = BOT, R = window.ROUTES;
  const keyHeld = W => W.key && (W.key.holder !== null || W.key.used);
  function kit() {
    const role = {};
    const as = name => () => (role[name] === undefined ? -1 : role[name]);
    const set = (name, f) => S.wait(W => { role[name] = f(W); return true; });
    const others = (...names) => W => except(...names.map(n => role[n]))(W);
    return { role, as, set, others };
  }
  // 2 · The Portcullis: the old gate dance, then a second gate whose far stone sits on a slab.
  R[1] = () => { const k = kit(); return [
    S.walk(0, 355, { tol: 9 }),
    S.hold(S.walk(0, 355, { tol: 9 }), S.par(S.walk(1, 611), S.walk('rest', 594, { spread: 26 }))),
    S.hold(S.walk(1, 611), S.walk(0, 741)),
    k.set('H', front(0)), S.walk(k.as('H'), 963, { tol: 6 }),
    S.hold(S.walk(k.as('H'), 963, { tol: 6 }), S.seq(
      S.walkList(k.others("H"), [1124, 1450, 1480, 1510, 1540]),
      k.set('T', W => nearest(1124, [k.role.H])(W)), S.leap(k.as('T'), 1219, 448, 4, 6))),
    S.hold(S.walk(k.as("T"), 1219, { tol: 6 }), S.walk(k.as("H"), 1415)),
    S.walk(k.as("T"), 1385),
    k.set('A', W => nearest(1635, [])(W)), S.walk(k.as('A'), 1635),
    k.set('U', W => nearest(1635, [k.role.A])(W)), S.stack(k.as('U'), k.as('A')),
    S.climb(k.as('U'), 1700, 416), S.climb(k.as('U'), 1765, 416), S.wait(keyHeld),
    S.door('all'),
  ]; };
  // 4 · The Bell Tower: key, lift, along the walkway, drop down and push the reliquary to the last ledge.
  R[3] = () => { const k = kit(); return [
    S.par(S.walk(1, 548), S.walk('rest', 470)),
    S.stack(0, 1), S.climb(0, 600, 416), S.climb(0, 650, 416), S.wait(keyHeld),
    S.walk('all', 70, { dir: 1, spread: 30 }),
    S.wait(W => W.lift.y === W.lift.topY),
    S.walkList('all', [1368, 1396, 1424, 1452, 1480, 1508]),
    S.push('all', 1, W => W.boxes[0].x >= 1664),
    S.door('all'),
  ]; };
  // 6 · The Sepulchre: reliquary into the trench, key from the slab, the stones, then the lift.
  R[5] = () => { const k = kit(); return [
    S.walk('all', 229, { spread: 28 }),
    S.push('all', 1, W => W.boxes[0].x >= 384), S.wait(W => W.boxes[0].y >= 448),
    S.walkList('all', [530, 558, 586, 614, 642, 670]),
    k.set('B', front(0)), k.set('A', front(1)),
    S.walk(k.as('B'), 740), S.stack(k.as('A'), k.as('B')), S.leap(k.as('A'), 800, 320, 4, 12), S.wait(keyHeld),
    S.walk(k.as('A'), 905),
    k.set('X', front(0)), S.walk(k.as('X'), 1155, { tol: 9 }),
    S.hold(S.walk(k.as('X'), 1155, { tol: 9 }), S.seq(k.set('Y', W => nearest(1379, [k.role.X])(W)), S.walk(k.as('Y'), 1379, { tol: 9 }))),
    S.hold(S.walk(k.as('Y'), 1379, { tol: 9 }), S.walkList(k.others('Y'), [1520, 1550, 1580, 1610, 1640])),
    S.walk(k.as('Y'), 1490),
    S.wait(W => W.lift.y === W.lift.topY),
    S.door('all'),
  ]; };
})();
(function () {
  const S = BOT.S, { front, back, except, nearest } = BOT, R = window.ROUTES;
  const keyHeld = W => W.key && (W.key.holder !== null || W.key.used);
  function kit() {
    const role = {}, done = new Set();
    const as = name => () => (role[name] === undefined ? -1 : role[name]);
    const set = (name, f) => S.wait(W => { role[name] = f(W); return true; });
    const others = (...names) => W => except(...names.map(n => role[n]))(W);
    function each(chooser, stepsFor) {
      const out = [];
      for (let k = 0; k < 6; k++) {
        const nm = 'each' + k + '_' + Math.random();
        out.push(S.wait(W => { const left = W.players.map((_, i) => i).filter(i => !done.has(i)); role[nm] = k < W.players.length && left.length ? chooser(W, left) : -1; if (role[nm] >= 0) done.add(role[nm]); return true; }));
        stepsFor(as(nm), k).forEach(st => out.push(() => (role[nm] < 0 ? true : st())));
      }
      out.push(S.wait(() => { done.clear(); return true; }));
      return out;
    }
    const rightmost = (W, left) => left.sort((a, b) => W.players[b].x - W.players[a].x)[0];
    const closestTo = x => (W, left) => left.sort((a, b) => Math.abs(W.players[a].x - x) - Math.abs(W.players[b].x - x))[0];
    return { role, as, set, others, each, rightmost, closestTo };
  }
  const old = { 7: R[7], 9: R[9], 11: R[11] };
  const withoutDoor = steps => steps.slice(0, -1);
  // 8 · Toll the Bell: the old room, then one by one onto the drum, up the bell wall and across the beams.
  R[7] = () => { const k = kit(); return [
    ...withoutDoor(old[7]()),
    S.walkList('all', [880, 908, 936, 964, 992, 1020]),
    ...k.each(k.rightmost, (i, n) => [S.walk(i, 1680 + n * 28)]),
    S.door('all'),
  ]; };
  // 10 · Double Bounce: the old room, then along the high walk, down into the hall and one more pair of stones.
  R[9] = () => { const k = kit(); return [
    ...withoutDoor(old[9]()),
    k.set('X', front(0)), S.walk(k.as('X'), 1283, { tol: 9 }),
    S.hold(S.walk(k.as('X'), 1283, { tol: 9 }), S.walkList(k.others('X'), [1545, 1603, 1640, 1668, 1696])),
    k.set('Y', W => nearest(1603, [k.role.X])(W)),
    S.hold(S.walk(k.as('Y'), 1603, { tol: 9 }), S.walk(k.as('X'), 1560)),
    S.door('all'),
  ]; };
  // 12 · Belfry Summit: lift and key as before, then drum to beam to drum to the summit, one at a time.
  R[11] = () => { const k = kit(); const o = old[11](); return [
    S.walk('all', 70, { dir: 1, spread: 30 }),
    S.wait(W => W.lift.y === W.lift.topY),
    k.set('B', front(0)), k.set('A', front(1)),
    S.walk(k.as('B'), 708), S.stack(k.as('A'), k.as('B')), S.leap(k.as('A'), 770, 192, 4, 8), S.wait(keyHeld),
    S.walkList('all', [1000, 1028, 1056, 1084, 1112, 1140]),
    ...k.each(k.rightmost, (i, n) => [S.walk(i, 1219), S.leap(i, 1300, 192, 4, 4), S.walk(i, 1443), S.leap(i, 1600 + n * 28, 96, 4, 4)]),
    S.door('all'),
  ]; };
})();
(function () {
  const S = BOT.S, { front, back, except, nearest } = BOT, R = window.ROUTES;
  const keyHeld = W => W.key && (W.key.holder !== null || W.key.used);
  const box = c => W => W.boxes.find(b => Math.abs(b.ox - c * 32) < 4);
  const bx = c => W => box(c)(W).x;
  function kit() {
    const role = {}, done = new Set();
    const as = name => () => (role[name] === undefined ? -1 : role[name]);
    const set = (name, f) => S.wait(W => { role[name] = f(W); return true; });
    function each(chooser, stepsFor) {
      const out = [];
      for (let k = 0; k < 6; k++) {
        const nm = 'each' + k + '_' + Math.random();
        out.push(S.wait(W => { const left = W.players.map((_, i) => i).filter(i => !done.has(i)); role[nm] = k < W.players.length && left.length ? chooser(W, left) : -1; if (role[nm] >= 0) done.add(role[nm]); return true; }));
        stepsFor(as(nm), k).forEach(st => out.push(() => (role[nm] < 0 ? true : st())));
      }
      out.push(S.wait(() => { done.clear(); return true; }));
      return out;
    }
    const closestTo = x => (W, left) => left.sort((a, b) => Math.abs(W.players[a].x - x) - Math.abs(W.players[b].x - x))[0];
    return { role, as, set, each, closestTo };
  }
  const gateOpen = g => W => W.gates.filter(x => x.g === g).every(x => !x.closed);
  // 14 · Pallbearers: two coffins on two stones, then two more coffins on the weigh pan and ride the scale one by one.
  R[13] = () => { const k = kit(); return [
    k.set('P', front(0)),
    S.walk(k.as('P'), W => bx(8)(W) - 28), S.push(k.as('P'), 1, W => bx(8)(W) >= 353), S.wait(gateOpen('p')),
    k.set('Q', W => nearest(549, [])(W)),
    S.walk(k.as('Q'), 548), S.push(k.as('Q'), 1, W => bx(18)(W) >= 673),
    S.walkList("all", [955, 983, 1011, 1039, 1067, 1095]),
    k.set('P', front(0)),
    S.walk(k.as('P'), W => bx(40)(W) - 28), S.push(k.as('P'), 1, W => bx(40)(W) >= 1441),
    S.walk(k.as('P'), W => bx(36)(W) - 28), S.push(k.as('P'), 1, W => bx(36)(W) >= 1405),
    S.walkList('all', [1180, 1208, 1236, 1264, 1292, 1320]),
    ...k.each(k.closestTo(1540), (i, n) => [S.walk(i, 1555), S.wait(W => W.pans[1].y <= 449), S.climb(i, 1800 - n * 28, 384)]),
    S.door('all'),
  ]; };
  // 16 · Coffin Steps: the old steps and key, then a coffin step up to the shelf and shove its coffin onto the stone.
  R[15] = () => { const k = kit(); return [
    k.set('P', front(0)),
    S.walk(k.as('P'), 197), S.push(k.as('P'), 1, W => bx(7)(W) >= 257),
    S.climb(k.as('P'), 421, 512), S.push(k.as('P'), 1, W => bx(14)(W) >= 577),
    k.set('B', W => k.role.P), S.walk(k.as('B'), W => bx(14)(W) + 2),
    k.set('A', W => nearest(560, [k.role.B])(W)),
    S.walk(k.as('A'), W => bx(14)(W) - 30), S.leap(k.as('A'), W => W.players[k.role.B].x, W => W.players[k.role.B].y, 4, 8),
    S.leap(k.as('A'), 486, 384, 4, 4), S.wait(keyHeld),
    S.walkList('all', [740, 768, 796, 824, 852, 880]),
    k.set('P', front(0)),
    S.walk(k.as('P'), W => bx(31)(W) - 28), S.push(k.as('P'), 1, W => bx(31)(W) >= 1057),
    S.walk(k.as('P'), 1110),
    S.walk(k.as('P'), W => bx(36)(W) - 27), S.push(k.as('P'), 1, W => box(36)(W).y > 440),
    S.wait(gateOpen('p')),
    S.door('all'),
  ]; };
  // 18 · The Charnel House: coffins for the stone and the key slab, then the reliquary and a coffin on the great scale.
  R[17] = () => { const k = kit(); return [
    k.set('P', front(0)),
    S.walk(k.as('P'), W => bx(8)(W) - 28), S.push(k.as('P'), 1, W => bx(8)(W) >= 353), S.wait(gateOpen('p')),
    k.set('Q', W => nearest(517, [])(W)),
    S.walk(k.as('Q'), 516), S.push(k.as('Q'), 1, W => bx(17)(W) >= 641),
    k.set('B', W => k.role.Q), S.walk(k.as('B'), W => bx(17)(W) + 2),
    k.set('A', W => nearest(600, [k.role.B])(W)),
    S.walk(k.as('A'), W => bx(17)(W) - 30), S.leap(k.as('A'), W => W.players[k.role.B].x, W => W.players[k.role.B].y, 4, 8),
    S.leap(k.as('A'), 720, 384, 4, 6), S.climb(k.as('A'), 805, 384), S.wait(keyHeld),
    S.walkList('all', [1010, 1038, 1066, 1094, 1122, 1150]),
    k.set('P', front(0)),
    S.walk(k.as('P'), W => bx(41)(W) - 28), S.push(k.as('P'), 1, W => bx(41)(W) >= 1473),
    S.walkList('all', [1010, 1038, 1066, 1094, 1122, 1150]),
    S.push('all', 1, W => bx(37)(W) >= 1409),
    ...k.each(k.closestTo(1580), (i, n) => [S.walk(i, 1590), S.wait(W => W.pans[1].y <= 385), S.climb(i, 1800 - n * 28, 352)]),
    S.door('all'),
  ]; };
})();
(function () {
  const S = BOT.S, { front, back, except, nearest } = BOT, R = window.ROUTES;
  const keyHeld = W => W.key && (W.key.holder !== null || W.key.used);
  const box = c => W => W.boxes.find(b => Math.abs(b.ox - c * 32) < 4);
  const bx = c => W => box(c)(W).x;
  const holderIdx = W => W.key ? W.players.findIndex(p => p.id === W.key.holder) : -1;
  function kit() {
    const role = {}, done = new Set();
    const as = name => () => (role[name] === undefined ? -1 : role[name]);
    const set = (name, f) => S.wait(W => { role[name] = f(W); return true; });
    function each(chooser, stepsFor) {
      const out = [];
      for (let k = 0; k < 6; k++) {
        const nm = 'each' + k + '_' + Math.random();
        out.push(S.wait(W => { const left = W.players.map((_, i) => i).filter(i => !done.has(i)); role[nm] = k < W.players.length && left.length ? chooser(W, left) : -1; if (role[nm] >= 0) done.add(role[nm]); return true; }));
        stepsFor(as(nm), k).forEach(st => out.push(() => (role[nm] < 0 ? true : st())));
      }
      out.push(S.wait(() => { done.clear(); return true; }));
      return out;
    }
    const closestTo = x => (W, left) => left.sort((a, b) => Math.abs(W.players[a].x - x) - Math.abs(W.players[b].x - x))[0];
    const not = (name, chooser) => (W, left) => { const l = left.filter(i => i !== role[name]); return l.length ? chooser(W, l) : -1; };
    return { role, as, set, each, closestTo, not };
  }
  const landedPast = (who, x) => W => { const p = W.players[who()]; return p && !p.inCannon && p.x > x && !!solidAt(W, p, p.x, p.y + 1); };
  const latchOn = W => W.plates.some(p => p.latch && p.on);
  // 20 · Fire at Will: hourglass and braziers, key from the slab, then the bell cannon with the coffin on the fuse.
  R[19] = () => { const k = kit(); return [
    k.set('P', front(0)),
    S.walk(k.as('P'), 227, { tol: 9 }),
    S.walkList('all', [650, 676, 702, 728, 754, 780]),
    k.set('B', W => nearest(804, [])(W)), k.set('A', W => nearest(804, [k.role.B])(W)),
    S.walk(k.as('B'), 804), S.stack(k.as('A'), k.as('B')), S.leap(k.as('A'), 860, 416, 4, 6), S.wait(keyHeld),
    S.walkList('all', [960, 988, 1016, 1044, 1072, 1100]),
    k.set('F', W => { const h = holderIdx(W); return front(0)(W) === h ? front(1)(W) : front(0)(W); }),
    S.walk(k.as('F'), 1257, { tol: 3 }),
    S.hold(S.walk(k.as('F'), 1257, { tol: 3 }), S.seq(...k.each(k.not('F', (W, left) => left.includes(holderIdx(W)) ? holderIdx(W) : k.closestTo(1250)(W, left)),
      (i, n) => [S.load(i), S.wait(landedPast(i, 1780)), S.door(i)]))),
    S.walk(k.as('F'), W => bx(41)(W) + 32), S.push(k.as('F'), -1, W => bx(41)(W) <= 1250),
    S.load(k.as('F')), S.wait(landedPast(k.as('F'), 1780)),
    S.door('all'),
  ]; };
  // 22 · The Gauntlet: walkway and hanging lever, then the hourglass run past three braziers.
  R[21] = () => { const k = kit(); return [
    k.set('B', front(0)), k.set('A', front(1)),
    S.walk(k.as('B'), 387), S.leap(k.as('B'), 490, 352), S.walk(k.as('B'), 612),
    S.walk(k.as('A'), 387), S.leap(k.as('A'), 490, 352), S.walk(k.as('A'), 560),
    S.stack(k.as('A'), k.as('B')),
    S.leap(k.as('A'), W => W.players[k.role.B].x, W => W.players[k.role.B].y, 6),
    S.wait(latchOn), S.wait(keyHeld),
    S.walkList('all', [900, 928, 956, 984, 1012, 1040]),
    k.set('P', front(0)), S.walk(k.as('P'), 1123, { tol: 9 }),
    S.walkList('all', [1610, 1638, 1666, 1694, 1722, 1750]),
    S.door('all'),
  ]; };
  // 24 · The Siege Gate: the old siege, a second cannon over a longer moat, then a stack for the hanging lever.
  R[23] = () => { const k = kit(); return [
    k.set('P', front(0)),
    S.walk(k.as('P'), 227, { tol: 9 }),
    S.walkList('all', [476, 502, 528, 554, 630, 656]),
    k.set('F', W => nearest(451, [])(W)),
    S.walk(k.as('F'), 451, { tol: 6 }),
    S.hold(S.walk(k.as('F'), 451, { tol: 6 }), S.seq(...k.each(k.not('F', k.closestTo(675)), (i, n) => [S.load(i), S.wait(landedPast(i, 830)), S.walk(i, 1030 - n * 26)]))),
    S.walk(k.as('F'), W => bx(18)(W) + 32), S.push(k.as('F'), -1, W => bx(18)(W) <= 450),
    S.load(k.as('F')), S.wait(landedPast(k.as('F'), 830)), S.walk(k.as('F'), 880),
    k.set('G', W => nearest(1091, [])(W)),
    S.walk(k.as('G'), 1091, { tol: 6 }),
    S.hold(S.walk(k.as('G'), 1091, { tol: 6 }), S.seq(...k.each(k.not('G', k.closestTo(1180)), (i, n) => [S.load(i, 1), S.wait(landedPast(i, 1610)), S.walk(i, [1784, 1756, 1728, 1700, 1632][n])]))),
    S.walk(k.as('G'), W => bx(36)(W) + 32), S.push(k.as('G'), -1, W => bx(36)(W) <= 1090),
    S.load(k.as('G'), 1), S.wait(landedPast(k.as('G'), 1610)), S.walk(k.as('G'), 1606),
    k.set('B', W => nearest(1667, [])(W)), S.walk(k.as('B'), 1667),
    k.set('A', W => nearest(1667, [k.role.B])(W)), S.stack(k.as('A'), k.as('B')),
    S.leap(k.as('A'), W => W.players[k.role.B].x, W => W.players[k.role.B].y, 6),
    S.wait(latchOn),
    S.door('all'),
  ]; };
})();
(function () {
  const S = BOT.S, { front, back, except, nearest } = BOT, R = window.ROUTES;
  const keyHeld = W => W.key && (W.key.holder !== null || W.key.used);
  const lanternHolder = W => W.players.findIndex(p => p.id === W.lantern.holder);
  const plateOn = g => W => W.plates.some(p => p.g === g && p.on);
  const holderIdx = W => W.key ? W.players.findIndex(p => p.id === W.key.holder) : -1;
  const landedPast = (who, x) => W => { const p = W.players[who()]; return p && !p.inCannon && p.x > x && !!solidAt(W, p, p.x, p.y + 1); };
  function kit() {
    const role = {}, done = new Set();
    const as = name => () => (role[name] === undefined ? -1 : role[name]);
    const set = (name, f) => S.wait(W => { role[name] = f(W); return true; });
    function each(chooser, stepsFor) {
      const out = [];
      for (let k = 0; k < 6; k++) {
        const nm = 'each' + k + '_' + Math.random();
        out.push(S.wait(W => { const left = W.players.map((_, i) => i).filter(i => !done.has(i)); role[nm] = k < W.players.length && left.length ? chooser(W, left) : -1; if (role[nm] >= 0) done.add(role[nm]); return true; }));
        stepsFor(as(nm), k).forEach(st => out.push(() => (role[nm] < 0 ? true : st())));
      }
      out.push(S.wait(() => { done.clear(); return true; }));
      return out;
    }
    const closestTo = x => (W, left) => left.sort((a, b) => Math.abs(W.players[a].x - x) - Math.abs(W.players[b].x - x))[0];
    const notIn = (names, chooser) => (W, left) => { const l = left.filter(i => !names.some(n => role[n] === i)); return l.length ? chooser(W, l) : -1; };
    return { role, as, set, each, closestTo, notIn };
  }
  // 26 · The Looking Glass: mirror, stone, key from the slab, then the lantern bridge.
  R[25] = () => { const k = kit(); return [
    k.set('B', back(0)), k.set('A', back(1)),
    S.walk(k.as('B'), 131), S.stack(k.as('A'), k.as('B')), S.climb(k.as('A'), 70, 416), S.mirror(k.as('A')),
    S.walk(k.as('A'), 739, { tol: 6 }),
    S.hold(S.walk(k.as('A'), 739, { tol: 6 }), S.walkList(W => except(k.role.A)(W), [560, 588, 616, 644, 672])),
    S.walk(k.as('A'), 772),
    k.set('T', W => nearest(772, [k.role.A])(W)),
    S.stack(k.as('T'), k.as('A')), S.leap(k.as('T'), 860, 416, 4, 6), S.wait(keyHeld), S.walk(k.as('T'), 945),
    S.walkList('all', [1123, 1095, 1067, 1039, 995, 966]),
    S.wait(W => W.lantern.holder !== null),
    S.walk('all', 1650, { spread: 28 }),
    S.door('all'),
  ]; };
  // 28 · Hall of Mirrors: the old hall, then two sealed levers.
  R[27] = () => { const k = kit(); return [
    k.set('T', () => 1), k.set('B', W => nearest(131, [1])(W)),
    S.walk(k.as('B'), 131), S.stack(k.as('T'), k.as('B')), S.climb(k.as('T'), 70, 416), S.mirror(k.as('T')),
    S.par(S.walkList(W => except(1)(W), [243, 271, 299, 327, 355]), S.walk(k.as('T'), 870)),
    S.hold(S.walk(k.as('T'), 870), S.seq(S.wait(plateOn('h')), S.walkList(W => except(1)(W), [560, 590, 620, 650, 700]))),
    S.walk(k.as('T'), 470),
    k.set('A', W => nearest(803, [])(W)), S.walk(k.as('A'), 803),
    k.set('U', W => nearest(803, [k.role.A])(W)), S.stack(k.as('U'), k.as('A')), S.leap(k.as('U'), 870, 416, 4, 6), S.wait(keyHeld),
    S.walk(k.as('U'), 950),
    S.walkList('all', [1000, 1028, 1056, 1084, 1112, 1140]),
    S.walk(0, 1300), S.walk(0, 1219), S.wait(plateOn('p')),
    k.set('C', W => 2 % W.players.length),
    S.walk(k.as('C'), 1555), S.walk(k.as('C'), 1475), S.wait(plateOn('q')),
    S.door('all'),
  ]; };
  // 30 · Cathedral of Ash: seal, lantern, coffin, drum; then lift the second doctor to the mirror for the hourglass.
  R[29] = () => { const k = kit(); return [
    S.walk(0, 355), S.walk(0, 259), S.wait(plateOn('p')),
    S.walk(0, 425), S.wait(W => W.lantern.holder !== null), k.set('L', lanternHolder),
    S.walk(k.as('L'), 643),
    S.push(k.as('L'), 1, W => W.boxes[0].x >= 736),
    S.walk(k.as('L'), 643),
    k.set('K', W => nearest(420, [k.role.L])(W)),
    S.hold(S.walk(k.as('L'), 643), S.seq(S.walk(k.as('K'), 845), S.wait(keyHeld),
      ...k.each(k.notIn(['L', 'K'], k.closestTo(700)), (i, n) => [S.walk(i, [870, 896, 922, 948, 974][n])]))),
    S.walk(k.as('L'), 1000),
    S.walkList('all', [1040, 1080, 1120, 1160, 1220, 1260]),
    k.set('T', () => 1), k.set('B', W => nearest(1155, [1])(W)),
    S.walk(k.as('B'), 1148), S.stack(k.as('T'), k.as('B')), S.leap(k.as('T'), 1190, 320, 4, 12), S.mirror(k.as('T')),
    S.walk(k.as('T'), 1860), S.walk(k.as('T'), 1795),
    S.hold(S.walk(k.as('T'), 1795), S.seq(S.wait(plateOn('h')), S.walkList(W => except(1)(W), [1400, 1430, 1460, 1490, 1520]))),
    S.walk(k.as('T'), 1880),
    S.walkList('all', [1960, 1988, 2016, 2044, 2072, 2100]),
    k.set('F', W => { const h = holderIdx(W); return front(0)(W) === h ? front(1)(W) : front(0)(W); }),
    S.walk(k.as('F'), 2281, { tol: 3 }),
    S.hold(S.walk(k.as('F'), 2281, { tol: 3 }), S.seq(...k.each(k.notIn(['F'], (W, left) => left.includes(holderIdx(W)) ? holderIdx(W) : k.closestTo(2280)(W, left)),
      (i, n) => [S.load(i), S.wait(landedPast(i, 2760)), S.door(i)]))),
    S.walk(k.as('F'), W => W.boxes[1].x + 32), S.push(k.as('F'), -1, W => W.boxes[1].x <= 2274),
    S.load(k.as('F')), S.wait(landedPast(k.as('F'), 2760)),
    S.door('all'),
  ]; };
})();
