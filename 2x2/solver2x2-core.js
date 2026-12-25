(() => {
  'use strict';

  const U = 0,
    R = 4,
    F = 8,
    D = 12,
    L = 16,
    B = 20;
  const COLORS = {
    W: '#f8fafc',
    Y: '#facc15',
    R: '#dc2626',
    O: '#f97316',
    G: '#15803d',
    B: '#2563eb',
    X: '#475569',
  };
  const COLOR_NAMES = { R: 'Đỏ', G: 'Xanh lá', O: 'Cam', B: 'Xanh dương', Y: 'Vàng', W: 'Trắng' };
  const STANDARD_SCHEME = { U: 'Y', R: 'G', F: 'R', D: 'W', L: 'B', B: 'O' };
  const MOVE_VI = {
    R: { short: 'Phải ↑', full: 'Đẩy mặt bên PHẢI lên trên' },
    "R'": { short: 'Phải ↓', full: 'Kéo mặt bên PHẢI xuống dưới' },
    R2: { short: 'Phải ×2', full: 'Xoay mặt bên PHẢI nửa vòng (2 nấc)' },
    L: { short: 'Trái ↓', full: 'Kéo mặt bên TRÁI xuống dưới' },
    "L'": { short: 'Trái ↑', full: 'Đẩy mặt bên TRÁI lên trên' },
    L2: { short: 'Trái ×2', full: 'Xoay mặt bên TRÁI nửa vòng (2 nấc)' },
    U: { short: 'Trên ←', full: 'Gạt tầng TRÊN sang bên TRÁI' },
    "U'": { short: 'Trên →', full: 'Gạt tầng TRÊN sang bên PHẢI' },
    U2: { short: 'Trên ×2', full: 'Xoay tầng TRÊN nửa vòng (2 nấc)' },
    D: { short: 'Đáy →', full: 'Gạt tầng ĐÁY sang bên PHẢI' },
    "D'": { short: 'Đáy ←', full: 'Gạt tầng ĐÁY sang bên TRÁI' },
    D2: { short: 'Đáy ×2', full: 'Xoay tầng ĐÁY nửa vòng (2 nấc)' },
    F: { short: 'Trước ↻', full: 'Xoay mặt TRƯỚC sang PHẢI (thuận chiều đồng hồ)' },
    "F'": { short: 'Trước ↺', full: 'Xoay mặt TRƯỚC sang TRÁI (ngược chiều đồng hồ)' },
    F2: { short: 'Trước ×2', full: 'Xoay mặt TRƯỚC nửa vòng (2 nấc)' },
    B2: { short: 'Sau ×2', full: 'Xoay mặt phía SAU nửa vòng (2 nấc)' },
    B: { short: 'Sau ↻', full: 'Nhìn thẳng mặt SAU rồi xoay thuận chiều đồng hồ' },
    "B'": { short: 'Sau ↺', full: 'Nhìn thẳng mặt SAU rồi xoay ngược chiều đồng hồ' },
    y: {
      short: 'Xoay khối ←',
      full: 'Xoay cả khối sang Trái (mặt Phải cũ thành mặt Trước mới)',
      isRotation: true,
    },
    "y'": {
      short: 'Xoay khối →',
      full: 'Xoay cả khối sang Phải (mặt Trái cũ thành mặt Trước mới)',
      isRotation: true,
    },
    y2: {
      short: 'Xoay khối ×2',
      full: 'Xoay cả khối nửa vòng (mặt Sau cũ thành mặt Trước mới)',
      isRotation: true,
    },
    z2: {
      short: 'Lật ngược khối',
      full: 'Lật ngược cả khối giữ nguyên mặt Trước (Trắng lên Trên, Vàng xuống Đáy)',
      isRotation: true,
    },
  };
  function parseAlg(alg) {
    const tokens = alg.replace(/[()]/g, '').trim().split(/\s+/).filter(Boolean);
    for (const tok of tokens) if (!Object.hasOwn(MOVE_VI, tok)) throw new RangeError('Unknown move: ' + tok);
    return tokens;
  }
  function invertTokens(toks) {
    return toks
      .slice()
      .reverse()
      .map((t) => (t.endsWith("'") ? t[0] : t.endsWith('2') ? t : t + "'"));
  }
  /**
   * Sticker index 0..23 of the facelet with normal (nx, ny, nz) on the cubie at x, y, z ∈ {-1, 1}.
   * CUBIE_FACES describes a unit cubie, so a gapless 2x2x2 is drawn with cubie centers at (x/2, y/2, z/2).
   */
  function stickerIdx3D(x, y, z, nx, ny, nz) {
    const right = (x + 1) / 2,
      front = (z + 1) / 2;
    if (ny === 1) return U + (z + 1) + right;
    if (ny === -1) return D + (1 - z) + right;
    if (nz === 1) return F + (1 - y) + right;
    if (nz === -1) return B + (1 - y) + (1 - right);
    if (nx === 1) return R + (1 - y) + (1 - front);
    if (nx === -1) return L + (1 - y) + front;
    return -1;
  }

  function getMoveAnimSpec(tok) {
    const mult = tok.endsWith("'") ? -1 : tok.endsWith('2') ? 2 : 1;
    const map = {
      R: { axis: 'x', deg: -90, pred: (x) => x === 1 },
      L: { axis: 'x', deg: 90, pred: (x) => x === -1 },
      U: { axis: 'y', deg: -90, pred: (_, y) => y === 1 },
      D: { axis: 'y', deg: 90, pred: (_, y) => y === -1 },
      F: { axis: 'z', deg: -90, pred: (_, __, z) => z === 1 },
      B: { axis: 'z', deg: 90, pred: (_, __, z) => z === -1 },
      y: { axis: 'y', deg: -90, pred: () => true },
      z: { axis: 'z', deg: -90, pred: () => true },
    };
    const sp = map[tok[0]];
    if (!sp) return null;
    return { axis: sp.axis, deg: sp.deg * mult, pred: sp.pred };
  }
  function rotPt3D(p, axis, rad) {
    const c = Math.cos(rad),
      s = Math.sin(rad);
    const [x, y, z] = p;
    if (axis === 'x') return [x, y * c - z * s, y * s + z * c];
    if (axis === 'y') return [x * c + z * s, y, -x * s + z * c];
    return [x * c - y * s, x * s + y * c, z];
  }

  const CUBIE_FACES = [
    {
      n: [1, 0, 0],
      q: [
        [0.5, -0.5, -0.5],
        [0.5, -0.5, 0.5],
        [0.5, 0.5, 0.5],
        [0.5, 0.5, -0.5],
      ],
      outer: (x) => x === 1,
    },
    {
      n: [-1, 0, 0],
      q: [
        [-0.5, -0.5, 0.5],
        [-0.5, -0.5, -0.5],
        [-0.5, 0.5, -0.5],
        [-0.5, 0.5, 0.5],
      ],
      outer: (x) => x === -1,
    },
    {
      n: [0, 1, 0],
      q: [
        [-0.5, 0.5, -0.5],
        [0.5, 0.5, -0.5],
        [0.5, 0.5, 0.5],
        [-0.5, 0.5, 0.5],
      ],
      outer: (_, y) => y === 1,
    },
    {
      n: [0, -1, 0],
      q: [
        [-0.5, -0.5, 0.5],
        [0.5, -0.5, 0.5],
        [0.5, -0.5, -0.5],
        [-0.5, -0.5, -0.5],
      ],
      outer: (_, y) => y === -1,
    },
    {
      n: [0, 0, 1],
      q: [
        [-0.5, -0.5, 0.5],
        [0.5, -0.5, 0.5],
        [0.5, 0.5, 0.5],
        [-0.5, 0.5, 0.5],
      ],
      outer: (_, __, z) => z === 1,
    },
    {
      n: [0, 0, -1],
      q: [
        [0.5, -0.5, -0.5],
        [-0.5, -0.5, -0.5],
        [-0.5, 0.5, -0.5],
        [0.5, 0.5, -0.5],
      ],
      outer: (_, __, z) => z === -1,
    },
  ];

  const SIDES = [F, R, B, L];
  const CORNERS = [
    [3, 4, 9],
    [1, 20, 5],
    [0, 16, 21],
    [2, 8, 17],
    [13, 11, 6],
    [15, 7, 22],
    [14, 23, 18],
    [12, 19, 10],
  ];
  const TOP_CORNERS = CORNERS.slice(0, 4);
  const BOTTOM_CORNERS = CORNERS.slice(4);
  const faceOf = (i) => Math.floor(i / 4);
  const color = (c) => COLOR_NAMES[c];
  const names = (colors) => colors.map(color).join('–');
  const colorsAt = (s, slot) => slot.map((i) => s[i]);
  const key = (colors) => colors.slice().sort().join('');
  const findPiece = (s, slots, colors) => slots.find((slot) => slot.every((i) => colors.includes(s[i])));
  const slotName = (slot) =>
    [U, D, F, B, L, R]
      .filter((f) => slot.some((i) => faceOf(i) === faceOf(f)))
      .map((f) => ['Trên', 'Phải', 'Trước', 'Đáy', 'Trái', 'Sau'][faceOf(f)])
      .join('–');

  function solvedCube() {
    return Object.values(STANDARD_SCHEME).flatMap((c) => Array(4).fill(c));
  }
  function isSolvedCube(s) {
    return (
      s.length === 24 &&
      [U, R, F, D, L, B].every(
        (f) => Object.hasOwn(COLOR_NAMES, s[f]) && [1, 2, 3].every((i) => s[f + i] === s[f]),
      )
    );
  }

  function destinations(tok) {
    const { axis, deg, pred } = getMoveAnimSpec(tok);
    const result = [];
    for (const x of [-1, 1])
      for (const y of [-1, 1])
        for (const z of [-1, 1]) {
          const p = [x, y, z];
          const turn = (v) => (pred(...p) ? rotPt3D(v, axis, (deg * Math.PI) / 180).map(Math.round) : v);
          for (const { n, outer } of CUBIE_FACES) {
            if (outer(...p)) result[stickerIdx3D(...p, ...n)] = stickerIdx3D(...turn(p), ...turn(n));
          }
        }
    return result;
  }
  const DEST = new Map(Object.keys(MOVE_VI).map((tok) => [tok, destinations(tok)]));

  /** applyMove updates its frame in place. applyMoves returns a new frame. */
  function applyMove(s, tok) {
    const perm = DEST.get(tok);
    if (!perm) throw new RangeError('Unknown move: ' + tok);
    const before = s.slice();
    for (let i = 0; i < 24; i++) s[perm[i]] = before[i];
    return s;
  }
  function applyMoves(s, tokens) {
    const next = s.slice();
    for (const tok of tokens) applyMove(next, tok);
    return next;
  }

  const OUTER = [...'RUFLDB'].flatMap((face) => [face, face + "'", face + '2']);
  function randomScramble(seedOrRng = Math.random, length = 14) {
    let seed = seedOrRng;
    const rng =
      typeof seedOrRng === 'function'
        ? seedOrRng
        : () => {
            seed = (seed + 0x6d2b79f5) >>> 0;
            let t = Math.imul(seed ^ (seed >>> 15), seed | 1);
            t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
          };
    const moves = [];
    const axis = (tok) => tok && getMoveAnimSpec(tok).axis;
    while (moves.length < length) {
      const choices = OUTER.filter(
        (m) =>
          m[0] !== moves.at(-1)?.[0] && !(axis(m) === axis(moves.at(-1)) && axis(m) === axis(moves.at(-2))),
      );
      moves.push(choices[Math.floor(rng() * choices.length)]);
    }
    return { moves, state: applyMoves(solvedCube(), moves) };
  }

  const invalid = (code, message, details = {}) => ({ ok: false, code, message, details });
  function pairings(colors) {
    if (!colors.length) return [[]];
    const [first, ...rest] = colors;
    return rest.flatMap((partner) =>
      pairings(rest.filter((c) => c !== partner)).map((pairs) => [[first, partner], ...pairs]),
    );
  }
  const PAIRINGS = pairings([...'WYROGB']);
  const oppositeIn = (pairs, colors) => pairs.some((pair) => pair.every((c) => colors.includes(c)));
  const pieceIn = (scheme, slot) => slot.map((i) => Object.values(scheme)[faceOf(i)]);
  function identifyCorner(pieces, colors) {
    const index = pieces.findIndex((piece) => key(piece) === key(colors));
    const twist = colors.indexOf(pieces[index][0]);
    return { index, twist, mirrored: colors[(twist + 1) % 3] !== pieces[index][1] };
  }
  /** A 2x2 has no centers: opposite colors never share a corner, and the corners' handedness picks the scheme. */
  function readCorners(s) {
    const corners = CORNERS.map((slot) => colorsAt(s, slot));
    const describe = (i) => `góc ${names(corners[i])} ở ${slotName(CORNERS[i])}`;
    const reject = (code, i, message, more = {}) =>
      invalid(code, message, { slot: CORNERS[i].slice(), colors: corners[i], ...more });

    const repeated = corners.findIndex((colors) => new Set(colors).size < 3);
    if (repeated !== -1)
      return reject(
        'invalid_corner',
        repeated,
        `Viên ${describe(repeated)} có màu lặp lại. Hãy kiểm tra các ô của viên này.`,
      );
    const conflicts = (pairs) => corners.filter((colors) => oppositeIn(pairs, colors)).length;
    const pairs = PAIRINGS.reduce((best, next) => (conflicts(next) < conflicts(best) ? next : best));
    const clash = corners.findIndex((colors) => oppositeIn(pairs, colors));
    if (clash !== -1)
      return reject(
        'invalid_corner',
        clash,
        `Viên ${describe(clash)} chứa hai màu đối diện. Hãy kiểm tra các ô của viên này.`,
      );

    const [[down, up], [front, back], [right, left]] = pairs;
    const candidates = [
      { U: up, R: right, F: front, D: down, L: left, B: back },
      { U: up, R: left, F: front, D: down, L: right, B: back },
    ].map((scheme) => {
      const pieces = CORNERS.map((slot) => pieceIn(scheme, slot));
      const found = corners.map((colors) => identifyCorner(pieces, colors));
      return { scheme, found, mirrored: found.filter((c) => c.mirrored).length };
    });
    const { scheme, found } = candidates[Number(candidates[1].mirrored < candidates[0].mirrored)];
    for (const [i, { index, mirrored }] of found.entries()) {
      const previous = found.findIndex((c) => c.index === index);
      if (previous < i)
        return reject(
          'duplicate_corner',
          i,
          `Trùng viên ${describe(i)} và ${slotName(CORNERS[previous])}. Hãy kiểm tra cả hai vị trí.`,
          { other: CORNERS[previous].slice() },
        );
      if (mirrored)
        return reject(
          'mirrored_corner',
          i,
          `Viên ${describe(i)} bị đảo thứ tự màu như ảnh gương. Kiểm tra chiều tô ba mặt quanh góc này.`,
        );
    }
    return { ok: true, scheme, sum: found.reduce((sum, c) => sum + c.twist, 0) };
  }

  function validatePaintedCube2(stickers) {
    if (!Array.isArray(stickers) || stickers.length !== 24)
      return invalid('length', 'Cần đủ 24 ô trên sáu mặt.', { length: stickers?.length ?? 0 });
    const state = Array.from(stickers);
    const missing = state.filter((c) => c == null || c === '').length;
    if (missing) return invalid('unfilled', `Còn ${missing} ô chưa tô. Hãy tô đủ cả sáu mặt.`, { missing });
    const counts = Object.fromEntries(Object.keys(COLOR_NAMES).map((c) => [c, 0]));
    for (const c of state) {
      if (typeof c !== 'string' || !Object.hasOwn(counts, c))
        return invalid('color', 'Màu không hợp lệ. Chỉ dùng sáu màu trong bảng màu.', { color: c });
      counts[c]++;
    }
    const off = Object.keys(counts).filter((c) => counts[c] !== 4);
    if (off.length)
      return invalid(
        'counts',
        `Mỗi màu cần đúng 4 ô. ${off.map((c) => color(c) + ' có ' + counts[c] + ' ô (' + (counts[c] > 4 ? 'thừa ' : 'thiếu ') + Math.abs(counts[c] - 4) + ')').join(', ')}.`,
        { counts },
      );
    const corners = readCorners(state);
    if (!corners.ok) return corners;
    if (corners.sum % 3)
      return invalid(
        'corner_twist',
        'Tổng độ xoắn góc không hợp lệ, tương đương xoắn riêng 1 góc tại chỗ. Hãy kiểm tra hướng tô ba ô của từng góc.',
        { sum: corners.sum, repairableCornerTwist: true },
      );
    return { ok: true, state, scheme: corners.scheme };
  }

  const TRACK = {
    lbl: {
      name: 'LBL',
      titles: ({ U: up, D: down }) => [
        `Xếp trọn tầng ${color(down)} ở Đáy`,
        `Đưa 4 góc ${color(up)} về đúng vị trí`,
        `Lật khối & Xoay nốt góc ${color(up)}`,
      ],
    },
    ortega: {
      name: 'Ortega',
      titles: ({ U: up, D: down }) => [
        `Tạo 1 mặt ${color(down)} ở Đáy`,
        `Lật mặt ${color(up)} (OLL 2×2)`,
        'Xếp 2 tầng cùng lúc (PBL)',
      ],
    },
  };
  const U_TURNS = ['', 'U', 'U2', "U'"];
  const Y_TURNS = ['', 'y', 'y2', "y'"];
  const D_TURNS = ['', 'D', 'D2', "D'"];
  const turn = (s, t) => (t ? applyMove(s.slice(), t) : s);
  function align(s, tokens, predicate) {
    const tok = tokens.find((t) => predicate(turn(s, t)));
    if (tok === undefined) throw new Error('No alignment for ' + s.join(''));
    return tok;
  }

  /**
   * A lesson records what each block teaches while replaying it on `state`. `frame` holds the color each face
   * must end with (indexed U R F D L B), turning with whole-cube re-grips like the centers of a 3x3.
   */
  function lesson(state, scheme, frame = Object.values(scheme)) {
    const sections = [];
    let blocks = [];
    const book = {
      state,
      scheme,
      sections,
      frame,
      play(formulaName, why, alg, chunks, title = formulaName) {
        const moves = typeof alg === 'string' ? parseAlg(alg) : alg.slice();
        if (!moves.length) return;
        blocks.push({ title, formulaName, why, moves, chunks: chunks?.slice() ?? [moves.length] });
        for (const m of moves) {
          applyMove(state, m);
          if (MOVE_VI[m].isRotation) {
            const before = book.frame;
            book.frame = [];
            before.forEach((c, f) => (book.frame[faceOf(DEST.get(m)[f * 4])] = c));
          }
        }
      },
      stage(id, goal) {
        if (blocks.length) sections.push({ id, step: id, goal, blocks });
        blocks = [];
      },
      cost: () => blocks.reduce((sum, b) => sum + b.moves.length, 0),
    };
    return book;
  }
  function playCheapest(book, plans) {
    let best;
    for (const plan of plans) {
      const trial = lesson(book.state.slice(), book.scheme, book.frame);
      plan(trial);
      const cost = trial.cost();
      if (!best || cost < best.cost) best = { plan, cost };
    }
    best.plan(book);
  }
  const home = (book, slot) => slot.map((i) => book.frame[faceOf(i)]);
  const matches = (book, slot) => slot.every((i) => book.state[i] === book.frame[faceOf(i)]);
  function regrip(book, slots, slot, why) {
    book.play('Đổi cách cầm', why, Y_TURNS[slots.indexOf(slot)]);
  }

  const BASIC = "R U R' U'";
  const NIKLAS = "U R U' L' U R' U' L";
  const BEAT = 'Nhịp cơ bản (Lên – Sang – Xuống – Về)';
  const JOINED_BEATS = 'Nhịp cơ bản gạt đôi (Lên – Sang 2 nấc – Xuống – Về)';
  function beats(book, n, why, title) {
    book.play(
      BEAT,
      `${why} Làm ${n} nhịp “Lên – Sang – Xuống – Về”.`,
      Array(n).fill(BASIC).join(' '),
      Array(n).fill(4),
      title,
    );
  }

  const [DFR, , DBL] = BOTTOM_CORNERS;
  const [UFR, , UBL] = TOP_CORNERS;
  function frameFrom(book, slot) {
    const { scheme, state } = book;
    const faces = Object.values(scheme);
    const opposite = (c) => faces[(faces.indexOf(c) + 3) % 6];
    book.frame = [];
    for (const i of slot) {
      book.frame[faceOf(i)] = state[i];
      book.frame[(faceOf(i) + 3) % 6] = opposite(state[i]);
    }
  }
  function placeCorner(book, target) {
    const { state: s, scheme } = book;
    const down = color(scheme.D);
    const colors = home(book, target);
    const piece = names(colors);
    const locate = () => findPiece(s, CORNERS, colors);
    const from = locate();
    if (BOTTOM_CORNERS.includes(from) && from !== target) {
      regrip(book, BOTTOM_CORNERS, from, `Đưa góc ${piece} đang kẹt ở Đáy về Trước–Phải.`);
      beats(
        book,
        1,
        `Góc ${piece} đang kẹt sai khe ở Đáy. Nhấc góc lên tầng Trên để đưa sang khe đúng.`,
        'Góc kẹt ở Đáy → 1 nhịp nhấc lên',
      );
    }
    const slot = BOTTOM_CORNERS.find((candidate) => key(home(book, candidate)) === key(colors));
    regrip(book, BOTTOM_CORNERS, slot, `Khe của góc ${piece} cần nằm ở Đáy–Trước–Phải.`);
    const facing = () => locate().findIndex((i) => s[i] === scheme.D);
    if (locate() === DFR) {
      const [side, n] = facing() === 2 ? ['Phải', 2] : ['Trước', 4];
      beats(
        book,
        n,
        `Góc ${piece} đã nằm đúng khe nhưng ô ${down} hướng ${side}. Xoay góc tại chỗ cho ${down} úp xuống Đáy.`,
        `Đúng khe, ${down} hướng ${side} · ${n} nhịp`,
      );
      return;
    }
    if (facing() === 2) {
      book.play(
        'Đặt góc để đổi hướng',
        `Nếu đặt góc ${piece} ngay trên khe thì ô ${down} hướng Trước, mất 5 nhịp. Gạt góc về ${slotName(UBL)} để đổi hướng nhanh hơn.`,
        align(s, U_TURNS, (t) => findPiece(t, TOP_CORNERS, colors) === UBL),
      );
      beats(
        book,
        1,
        `Góc ${piece} đang ở ${slotName(UBL)}. Một nhịp xoay góc này để ô ${down} sẽ hướng Phải khi về trên khe.`,
        'Đổi hướng góc · 1 nhịp',
      );
    }
    book.play(
      'Đặt góc trên khe',
      `Gạt góc ${piece} từ ${slotName(locate())} về ngay trên khe Trước–Phải của nó.`,
      align(s, U_TURNS, (t) => findPiece(t, TOP_CORNERS, colors) === UFR),
    );
    const [side, n] = facing() === 1 ? ['Phải', 1] : ['Trên', 3];
    beats(
      book,
      n,
      `Góc ${piece} ở ngay trên khe, ô ${down} hướng ${side}. Đưa góc xuống cho ${down} úp Đáy và hai màu bên khớp góc mốc.`,
      `${down} hướng ${side} · ${n} nhịp`,
    );
  }
  function layerFrom(book, setup, anchor) {
    const { state: s, scheme } = book;
    const down = color(scheme.D);
    book.play(
      'Úp góc đầu tiên',
      `Chưa có ô ${down} nào úp xuống Đáy. Xoay một nấc để góc đầu tiên có ${down} úp xuống.`,
      setup,
    );
    const piece = names(colorsAt(s, anchor));
    book.play(
      'Chọn góc mốc',
      `Góc ${piece} đã úp ${down} xuống Đáy. Lấy góc này làm mốc màu và đưa về ${slotName(DBL)} để không bị các nhịp chạm tới.`,
      Y_TURNS[(BOTTOM_CORNERS.indexOf(anchor) + 2) % 4],
    );
    frameFrom(book, DBL);
    for (;;) {
      const open = BOTTOM_CORNERS.filter((slot) => !matches(book, slot));
      if (!open.length) return;
      playCheapest(
        book,
        open.map((slot) => (b) => placeCorner(b, slot)),
      );
    }
  }
  function firstLayer(book) {
    const { state: s, scheme } = book;
    frameFrom(book, DBL);
    if (s[DBL[0]] === scheme.D && BOTTOM_CORNERS.every((slot) => matches(book, slot))) return;
    const anchors = (t) => BOTTOM_CORNERS.filter(([i]) => t[i] === scheme.D);
    const setups = anchors(s).length ? [''] : OUTER;
    playCheapest(
      book,
      setups.flatMap((setup) =>
        anchors(turn(s, setup)).map((anchor) => (b) => layerFrom(b, setup, anchor)),
      ),
    );
  }

  const homeCorners = (book, s = book.state) =>
    TOP_CORNERS.filter((slot) => key(colorsAt(s, slot)) === key(home(book, slot)));
  /** The U turn that leaves one corner home such that a single Niklas around it brings the other three home. */
  function oneNiklas(book) {
    for (const u of U_TURNS) {
      const homes = homeCorners(book, turn(book.state, u));
      if (homes.length !== 1) continue;
      const trial = lesson(turn(book.state.slice(), u), book.scheme, book.frame);
      regrip(trial, TOP_CORNERS, homes[0], '');
      trial.play('Niklas', '', NIKLAS);
      if (homeCorners(trial).length === 4) return u;
    }
    return undefined;
  }
  function topHomes(book) {
    const { state: s, play, scheme } = book;
    const up = color(scheme.U);
    const best = Math.max(...U_TURNS.map((u) => homeCorners(book, turn(s, u)).length));
    if (best < 4) {
      if (oneNiklas(book) === undefined) {
        play(
          'Căn tầng Trên',
          'Hai góc chéo nhau đang đổi chỗ, nên chỉ gạt tầng Trên không thể có đúng 1 góc về nhà. Gạt để cả bốn góc cùng sai nhà trước.',
          align(s, U_TURNS, (t) => !homeCorners(book, t).length),
        );
        play(
          'Niklas',
          `Cả bốn góc ${up} đều sai nhà. Hoán chuyển ba góc một lần để tạo góc đúng nhà, chưa cần ${up} ngửa lên.`,
          NIKLAS,
          [4, 4],
          'Chưa có góc đúng nhà',
        );
      }
      const u = oneNiklas(book);
      const [anchor] = homeCorners(book, turn(s, u));
      const piece = names(colorsAt(turn(s, u), anchor));
      play(
        'Căn tầng Trên',
        `Gạt tầng Trên để góc ${piece} đứng trên góc Đáy có cùng hai màu bên.`,
        u,
      );
      regrip(
        book,
        TOP_CORNERS,
        anchor,
        `Góc ${piece} đúng nhà. Xoay cả khối đưa nó về Trên–Trước–Phải, không gạt tầng Trên.`,
      );
      play(
        'Niklas',
        `Góc ${piece} ở Trên–Trước–Phải đã đúng nhà. Giữ cố định góc này, đổi vòng ba góc còn lại về đúng nhà.`,
        NIKLAS,
        [4, 4],
        'Một góc đúng nhà',
      );
    }
    play(
      'Khớp tầng Trên',
      `Bốn góc ${up} đã đúng thứ tự. Gạt tầng Trên để hai màu bên của từng góc khớp với tầng Đáy.`,
      align(s, U_TURNS, (t) => homeCorners(book, t).length === 4),
    );
  }
  function twistTop(book) {
    const { state: s, play, scheme } = book;
    const up = color(scheme.U);
    const count = TOP_CORNERS.filter(([i]) => s[i] !== scheme.U).length;
    if (!count) return;
    play(
      'Lật ngược khối',
      `Còn ${count} góc đúng nhà nhưng ô ${up} chưa ngửa lên. Lật một lần để ${color(scheme.D)} ở Trên, ${up} ở Đáy.`,
      'z2',
    );
    for (let i = 0; i < count; i++) {
      const d = align(s, D_TURNS, (t) => t[DFR[0]] !== scheme.U);
      const piece = names(colorsAt(turn(s, d), DFR));
      play(
        'Chỉ gạt tầng Đáy',
        `Đưa góc ${piece} chưa úp ${up} xuống về Đáy–Trước–Phải. Giữ nguyên cả khối dù tầng Trên tạm rối.`,
        d,
      );
      const [side, n] = s[DFR[2]] === scheme.U ? ['Phải', 2] : ['Trước', 4];
      beats(
        book,
        n,
        `Ô ${up} của góc ${piece} hướng ${side}. Xoay góc tại chỗ cho ${up} úp xuống Đáy.`,
        `Xoay góc ${up} · ${i + 1}/${count}`,
      );
    }
    play(
      'Khớp tầng Đáy',
      `Các góc đã úp ${up}. Gạt Đáy để các màu bên khớp với tầng Trên và hoàn tất cả sáu mặt.`,
      align(s, D_TURNS, isSolvedCube),
    );
  }

  const encode = (positions) => positions.reduce((mask, i) => mask | (1 << i), 0);
  const positionsOf = (s, c) => s.flatMap((x, i) => (x === c ? [i] : []));
  let faceDistances;
  function faceTable() {
    if (faceDistances) return faceDistances;
    const solvedFace = BOTTOM_CORNERS.map(([i]) => i);
    faceDistances = new Map([[encode(solvedFace), 0]]);
    const queue = [solvedFace];
    for (const positions of queue) {
      const distance = faceDistances.get(encode(positions));
      for (const tok of OUTER) {
        const next = positions.map((i) => DEST.get(tok)[i]);
        const code = encode(next);
        if (faceDistances.has(code)) continue;
        faceDistances.set(code, distance + 1);
        queue.push(next);
      }
    }
    return faceDistances;
  }
  function bottomFace(book) {
    const { state: s, play, scheme } = book;
    const down = color(scheme.D);
    const table = faceTable();
    const distance = (t) => table.get(encode(positionsOf(t, scheme.D)));
    const total = distance(s);
    for (let left = total; left > 0; left--) {
      const tok = align(s, OUTER, (t) => distance(t) === left - 1);
      const effects = positionsOf(s, scheme.D).flatMap((i) => {
        const next = DEST.get(tok)[i];
        if (next === i) return [];
        const slotAt = (j) => CORNERS.find((slot) => slot.includes(j));
        const from = slotAt(i);
        const isDown = (j) => faceOf(j) === faceOf(D);
        const result = isDown(next)
          ? isDown(i)
            ? `${down} vẫn úp Đáy`
            : `${down} úp xuống Đáy`
          : `${down} hướng ${slotName([next])}`;
        return `góc ${names(colorsAt(s, from))} từ ${slotName(from)} đến ${slotName(slotAt(next))} (${result})`;
      });
      play(
        `Tạo mặt ${down}`,
        `Chuyển ${effects.join(', ')}. ${left > 1 ? `Còn ${left - 1} động tác nữa là đủ bốn ô ${down} ở Đáy.` : `Đủ bốn ô ${down} ở Đáy.`}`,
        tok,
        [1],
        `Động tác ${total - left + 1}/${total}`,
      );
    }
    return total;
  }

  const OLL = [
    [
      'Con cá trái (Sune)',
      "R U R' U R U2 R'",
      [4, 3],
      (up) => `Chỉ góc Trước–Trái ngửa ${up}, ô ${up} ở góc Trước–Phải quay về bạn.`,
    ],
    [
      'Con cá phải (Anti-Sune)',
      "R U2 R' U' R U' R'",
      [3, 4],
      (up) => `Chỉ góc Sau–Phải ngửa ${up}, ô ${up} ở góc Trước–Trái quay về bạn.`,
    ],
    [
      'H · Hai cặp đèn xe',
      'R2 U2 R U2 R2',
      [2, 2, 1],
      (up) => `Chưa góc nào ngửa ${up}, hai cặp đèn ${up} chiếu ra Trước và Sau.`,
    ],
    [
      'Pi · Đèn xe bên trái',
      "F (R U R' U') (R U R' U') F'",
      [1, 4, 4, 1],
      (up) =>
        `Chưa góc nào ngửa ${up}, có một cặp đèn ${up} bên Trái, hai ô còn lại hướng Trước và Sau. Kẹp 2 nhịp cơ bản giữa hai lần xoay mặt Trước.`,
    ],
    [
      'U · Đèn xe chiếu thẳng',
      "F (R U R' U') F'",
      [1, 4, 1],
      (up) =>
        `Hai góc bên Phải ngửa ${up}, hai ô ${up} còn lại cùng chiếu sang Trái. Kẹp 1 nhịp cơ bản giữa hai lần xoay mặt Trước.`,
    ],
    [
      'Tắc kè (T)',
      "(R U R' U') (R' F R F')",
      [4, 4],
      (up) =>
        `Hai góc bên Phải ngửa ${up}, hai ô ${up} bên Trái hướng ra Trước và Sau. Làm 1 nhịp cơ bản rồi 1 nhịp đập búa.`,
    ],
    [
      'Nơ bướm chéo (L)',
      "F (R U' R' U') (R U R' F')",
      [1, 4, 4],
      (up) =>
        `Góc Trước–Phải và Sau–Trái ngửa ${up} theo đường chéo, ô ${up} ở góc Trước–Trái quay về bạn.`,
    ],
  ];
  const cornerMask = (s, up) => TOP_CORNERS.map((slot) => slot.findIndex((i) => s[i] === up)).join('');
  const ollPatterns = new Map(
    OLL.map((entry) => [
      cornerMask(applyMoves(solvedCube(), invertTokens(parseAlg(entry[1]))), STANDARD_SCHEME.U),
      entry,
    ]),
  );
  function orientTop(book) {
    const { state: s, play, scheme } = book;
    const up = color(scheme.U);
    if (cornerMask(s, scheme.U) === '0000') return;
    const u = align(s, U_TURNS, (t) => ollPatterns.has(cornerMask(t, scheme.U)));
    const [name, alg, chunks, cue] = ollPatterns.get(cornerMask(turn(s, u), scheme.U));
    play(
      'Căn mẫu ' + name,
      `Có ${TOP_CORNERS.filter(([i]) => s[i] === scheme.U).length} góc ngửa ${up}. Gạt tầng Trên để đặt mẫu ${name} đúng hướng.`,
      u,
    );
    play(name, `${cue(up)} Làm xong, cả mặt Trên thành ${up} và mặt Đáy vẫn một màu.`, alg, chunks);
  }

  const T_PERM = "R U R' U' R' F R2 U' R' U' R U R' F'";
  const Y_PERM = "F R U' R' U' R U R' F' R U R' U' R' F R F'";
  const topBars = (s) => SIDES.filter((f) => s[f] === s[f + 1]);
  const bottomBars = (s) => SIDES.filter((f) => s[f + 2] === s[f + 3]);
  const layerKind = (bars) => (bars.length === 4 ? 'solved' : bars.length === 1 ? 'adj' : 'diag');
  function permuteLayers(book) {
    const { state: s, play } = book;
    const kinds = () => [layerKind(topBars(s)), layerKind(bottomBars(s))];
    const barTo = (face) => {
      const [bar] = topBars(s);
      play(
        'Căn thanh đôi',
        `Thanh đôi ${color(s[bar])} của tầng Trên đang ở mặt ${slotName([bar])}. Gạt tầng Trên để đưa thanh này về mặt ${slotName([face])}.`,
        align(s, U_TURNS, (t) => t[face] === t[face + 1]),
      );
    };
    let [top, bottom] = kinds();
    if ((top === 'solved' && bottom !== 'solved') || (top === 'diag' && bottom === 'adj')) {
      play(
        'Lật ngược khối',
        top === 'solved'
          ? 'Tầng Trên đã xếp đúng, tầng Đáy thì chưa. Lật khối để tầng đã đúng nằm ở Đáy.'
          : 'Tầng Đáy có thanh đôi, tầng Trên thì không. Lật khối để tầng có thanh đôi lên Trên.',
        'z2',
      );
      [top, bottom] = kinds();
    }
    if (top === 'adj' && bottom === 'adj') {
      const [bar] = bottomBars(s);
      play(
        'Đổi cách cầm',
        `Thanh đôi ${color(s[bar + 2])} của tầng Đáy đang ở mặt ${slotName([bar])}. Xoay cả khối đưa thanh này về mặt Trước.`,
        Y_TURNS[SIDES.indexOf(bar)],
      );
      barTo(F);
      play(
        'Adj–Adj · Cả 2 tầng có thanh đôi',
        'Mỗi tầng có đúng một thanh đôi và cả hai đều ở mặt Trước. Công thức này đổi hai góc phía Sau ở cả hai tầng cùng lúc.',
        "R2 U' B2 U2 R2 U' R2",
        [3, 1, 3],
      );
    } else if (top === 'adj' && bottom === 'solved') {
      barTo(L);
      play(
        'T-Perm · Chỉ 1 tầng có thanh đôi',
        'Tầng Đáy đã đúng, thanh đôi duy nhất của tầng Trên ở bên Trái. Bắt đầu bằng nhịp cơ bản để đổi hai góc bên Phải.',
        T_PERM,
        [4, 3, 3, 4],
      );
    } else if (top === 'adj') {
      barTo(F);
      play(
        'Adj–Diag · 1 tầng thanh đôi, 1 tầng đổi chéo',
        'Tầng Trên có thanh đôi ở mặt Trước, tầng Đáy không có thanh nào. Một công thức ngắn xếp đúng cả hai tầng.',
        "R U' R F2 R' U R'",
        [3, 1, 3],
      );
    } else if (top === 'diag' && bottom === 'solved') {
      play(
        'Y-Perm · Chỉ 1 tầng đổi chéo',
        'Tầng Đáy đã đúng, tầng Trên không có thanh đôi nào. Đổi hai góc chéo nhau, kết thúc bằng nhịp cơ bản và nhịp đập búa.',
        Y_PERM,
        [5, 4, 4, 4],
      );
    } else if (top === 'diag') {
      play(
        'Diag–Diag · Cả 2 tầng đổi chéo',
        'Không tầng nào có thanh đôi, cả hai tầng cùng đổi chéo. Ba lần xoay nửa vòng sửa cả hai tầng.',
        'R2 F2 R2',
        [3],
      );
    }
    play(
      'Chốt AUF',
      `Mỗi tầng đã đúng thứ tự. Gạt tầng Trên để thanh ${color(s[F])} khớp với tầng Đáy và hoàn tất cả sáu mặt.`,
      align(s, U_TURNS, isSolvedCube),
    );
  }

  function quarterCount(tok) {
    return tok.endsWith('2') ? 2 : tok.endsWith("'") ? 3 : 1;
  }
  function combineSameFace(a, b) {
    return ['', a[0], a[0] + '2', a[0] + "'"][(quarterCount(a) + quarterCount(b)) % 4];
  }
  function popLastMove(block) {
    block.moves.pop();
    block.tailCut = (block.tailCut ?? 0) + 1;
    if (--block.chunks[block.chunks.length - 1] === 0) block.chunks.pop();
  }
  function shiftFirstMove(block) {
    block.moves.shift();
    block.headCut = (block.headCut ?? 0) + 1;
    if (--block.chunks[0] === 0) block.chunks.shift();
  }
  /** Two beats that cancelled into each other read R + U2 R' U', so teach the remainder as one rhythm. */
  function joinBrokenBeats(blocks) {
    const joined = [];
    for (const next of blocks) {
      const prev = joined.at(-1);
      if (prev?.formulaName !== BEAT || next.formulaName !== BEAT || prev.chunks.at(-1) === 4) {
        joined.push(next);
        continue;
      }
      joined[joined.length - 1] = {
        title: 'Hai nhịp gộp làm một',
        formulaName: JOINED_BEATS,
        why: `${prev.why} Sau đó: ${next.why} Hai nhịp nối nhau có các nước triệt tiêu, nên chỉ còn “Lên – Sang 2 nấc – Xuống – Về”.`,
        moves: [...prev.moves, ...next.moves],
        chunks: [...prev.chunks.slice(0, -1), prev.chunks.at(-1) + next.chunks[0], ...next.chunks.slice(1)],
        headCut: prev.headCut,
        tailCut: next.tailCut,
      };
    }
    return joined;
  }
  /** Losing two or more moves at one end leaves a formula the learner no longer recognizes by name. */
  function labelShortened(block) {
    if (!(block.headCut >= 2 || block.tailCut >= 2)) return block;
    return {
      ...block,
      title: block.title + ' (rút gọn)',
      why: `${block.why} Cuối công thức trước và đầu công thức sau hoàn tác nhau nên các nước đó được bỏ. Hai phần còn lại làm liền nhau mới ra kết quả.`,
    };
  }
  /** Cancels or merges same-face moves that meet at a block boundary until none are left. */
  function simplifyTransitions(sections) {
    let blocks = sections.flatMap((section) => section.blocks);
    for (let i = 0; i < blocks.length - 1; ) {
      const prev = blocks[i];
      const next = blocks[i + 1];
      const a = prev.moves.at(-1);
      const b = next.moves[0];
      if (a[0] !== b[0]) {
        i++;
        continue;
      }
      const merged = combineSameFace(a, b);
      popLastMove(prev);
      if (merged) next.moves[0] = merged;
      else shiftFirstMove(next);
      for (const block of [prev, next])
        block.simplified = [...new Set([...(block.simplified ?? []), merged ? 'merge' : 'cancel'])];
      blocks = blocks.filter((block) => block.moves.length);
      i = Math.max(0, i - 1);
    }
    return sections.flatMap((section) => {
      const kept = joinBrokenBeats(section.blocks.filter((block) => block.moves.length)).map(
        labelShortened,
      );
      return kept.length ? [{ ...section, blocks: kept }] : [];
    });
  }

  const SIMPLIFIED = {
    cancel: ' (Đã bỏ cặp nước nối hoàn tác nhau.)',
    merge: ' (Đã gộp nước nối cùng mặt.)',
  };
  function grip(s) {
    const colors = colorsAt(s, UFR);
    return `Giữ góc ${names(colors)} ở ${slotName(UFR)}: ${color(colors[0])} ở Trên, ${color(colors[2])} ở Trước, ${color(colors[1])} bên Phải.`;
  }
  function compose(method, sections, start, scheme) {
    const s = start.slice();
    const { name, titles } = TRACK[method];
    let [up, down] = [scheme.U, scheme.D];
    function note(tok) {
      if (tok !== 'z2') return MOVE_VI[tok].full;
      [up, down] = [down, up];
      return up === 'W' && down === 'Y'
        ? MOVE_VI.z2.full
        : `Lật ngược cả khối giữ nguyên mặt Trước (${color(up)} lên Trên, ${color(down)} xuống Đáy)`;
    }
    const stages = sections.map(({ id, step, goal, title = titles(scheme)[step - 1], blocks }) => {
      const guideStep = { track: method, step, label: `Bước ${step} ${name} · ${title}` };
      const taught = blocks.map((b) => {
        const block = {
          guideStep,
          title: b.title,
          formulaName: b.formulaName,
          why: b.why + (b.simplified ?? []).map((kind) => SIMPLIFIED[kind]).join(''),
          grip: grip(s),
          moves: b.moves.slice(),
          chunks: b.chunks.slice(),
          moveNotes: b.moves.map(note),
        };
        for (const m of b.moves) applyMove(s, m);
        return block;
      });
      const summary = goal + ' ' + taught[0].why;
      return {
        id,
        guideStep,
        title,
        summary,
        why: summary,
        grip: taught[0].grip,
        formulaName: [...new Set(taught.map((b) => b.formulaName))].join(' · '),
        moves: taught.flatMap((b) => b.moves),
        moveNotes: taught.flatMap((b) => b.moveNotes),
        blocks: taught,
      };
    });
    const allMoves = stages.flatMap((st) => st.moves);
    return {
      ok: true,
      method,
      alreadySolved: isSolvedCube(start),
      totalMoves: allMoves.length,
      faceTurns: allMoves.filter((m) => !MOVE_VI[m].isRotation).length,
      stages,
      allMoves,
      ...(isSolvedCube(start) ? { message: 'Khối đã giải xong, cả sáu mặt đều đồng màu!' } : {}),
    };
  }

  /** Moves the sticker at slot[steps] to slot[0]. Slots run clockwise, so 1 step is ccw and 2 steps are cw. */
  function untwist(s, slot, steps) {
    const next = s.slice();
    slot.forEach((i, j) => (next[i] = s[slot[(j + steps) % 3]]));
    return next;
  }
  function loneTwist(s) {
    for (const slot of CORNERS)
      for (const steps of [1, 2]) {
        const solved = untwist(s, slot, steps);
        if (isSolvedCube(solved)) return { slot, steps, solved };
      }
    return undefined;
  }
  function straighten(state) {
    const { scheme, sum } = readCorners(state);
    const slot = loneTwist(state)?.slot ?? findPiece(state, CORNERS, pieceIn(scheme, UFR));
    return untwist(state, slot, sum % 3);
  }
  function presentTwist(sections, realState) {
    const moves = sections.flatMap((section) => section.blocks.flatMap((b) => b.moves));
    if (!moves.length) return;
    let s = applyMoves(realState, moves);
    const { solved, slot } = loneTwist(s);
    const piece = names(colorsAt(solved, slot));
    sections[0].goal += ` Góc ${piece} đang bị xoắn nên có lúc trông khác lời giải thích, cho tới bước vặn tay cuối cùng.`;
    const regrips = [];
    if (BOTTOM_CORNERS.includes(slot)) {
      regrips.push('z2');
      s = applyMove(s, 'z2');
    }
    const yaw = Y_TURNS[TOP_CORNERS.indexOf(loneTwist(s).slot)];
    if (yaw) regrips.push(yaw);
    if (!regrips.length) return;
    sections.push({
      id: 4,
      step: 3,
      title: 'Đưa góc cần vặn lên trước mặt',
      goal: 'Chỉ còn một góc bị xoắn, các ô khác đã đồng màu.',
      blocks: [
        {
          title: 'Đưa góc cần vặn lên trước mặt',
          formulaName: 'Đổi cách cầm',
          why: `Xoay cả khối để góc ${piece} nằm ở ${slotName(UFR)}, ngay trước mặt bạn.`,
          moves: regrips,
          chunks: [regrips.length],
        },
      ],
    });
  }
  function describeRepair(finalRealState) {
    const { slot, steps, solved } = loneTwist(finalRealState);
    const colors = colorsAt(solved, slot);
    const colorNames = names(colors);
    const where = slotName(slot);
    const direction = steps === 1 ? 'ccw' : 'cw';
    const directionText =
      direction === 'cw' ? 'thuận chiều kim đồng hồ (↻)' : 'ngược chiều kim đồng hồ (↺)';
    return {
      type: 'corner_twist',
      title: `Vặn lại góc ${where} (${colorNames})`,
      badge: `1/3 vòng · ${directionText}`,
      solvedStickers: finalRealState.filter((c, i) => c === solved[i]).length,
      slot: slot.slice(),
      slotName: where,
      colors,
      colorNames,
      direction,
      directionText,
      instruction: `Cầm chắc khối, mặt Trên màu ${color(solved[U])}, mặt Trước màu ${color(solved[F])}. Nhìn thẳng vào góc ${where} (${colorNames}), dùng tay vặn nhẹ riêng viên góc này 1/3 vòng (120°) ${directionText} để ô ${color(colors[0])} từ mặt ${slotName([slot[steps]])} khớp về mặt ${slotName([slot[0]])}.`,
      finalRealState,
    };
  }

  function solveWith(method, teach, stickers, { repairCornerTwist = false, simplify = true } = {}) {
    let valid = validatePaintedCube2(stickers);
    let realState;
    if (!valid.ok) {
      if (!repairCornerTwist || !valid.details.repairableCornerTwist) return valid;
      realState = Array.from(stickers);
      valid = validatePaintedCube2(straighten(realState));
    }
    const { state, scheme } = valid;
    const book = lesson(state.slice(), scheme);
    if (!isSolvedCube(state)) teach(book);
    if (!isSolvedCube(book.state)) throw new Error('Unsolved cube after ' + method);
    if (realState) presentTwist(book.sections, realState);
    const sections = simplify ? simplifyTransitions(book.sections) : book.sections;
    const solution = compose(method, sections, realState ?? state, scheme);
    if (realState) solution.repair = describeRepair(applyMoves(realState, solution.allMoves));
    return solution;
  }
  function solveLBL2(stickers, options) {
    return solveWith(
      'lbl',
      (book) => {
        const { U: up, D: down } = book.scheme;
        firstLayer(book);
        book.stage(1, `Chọn một góc ${color(down)} làm mốc rồi đưa ba góc còn lại xuống cho khớp cả màu bên.`);
        topHomes(book);
        book.stage(2, `Đưa từng góc ${color(up)} về giữa đúng hai màu bên, chưa cần ${color(up)} ngửa lên.`);
        twistTop(book);
        book.stage(3, `Xoay từng góc ${color(up)} tại Đáy–Trước–Phải rồi khớp lại tầng Đáy.`);
      },
      stickers,
      options,
    );
  }
  function solveOrtega2(stickers, options) {
    return solveWith(
      'ortega',
      (book) => {
        const { U: up, D: down } = book.scheme;
        const turns = bottomFace(book);
        book.stage(1, `Phủ kín mặt Đáy bằng ${color(down)} trong ${turns} động tác ngắn nhất, chưa cần khớp màu bên.`);
        orientTop(book);
        book.stage(2, `Nhận mẫu bốn góc trên rồi làm một công thức để cả mặt Trên thành ${color(up)}.`);
        permuteLayers(book);
        book.stage(3, 'Nhìn thanh đôi ở mặt bên của hai tầng để chọn công thức.');
      },
      stickers,
      options,
    );
  }

  const api = {
    U,
    R,
    F,
    D,
    L,
    B,
    COLORS,
    COLOR_NAMES,
    STANDARD_SCHEME,
    MOVE_VI,
    solvedCube,
    isSolvedCube,
    applyMove,
    applyMoves,
    parseAlg,
    invertTokens,
    getMoveAnimSpec,
    stickerIdx3D,
    rotPt3D,
    CUBIE_FACES,
    randomScramble,
    validatePaintedCube2,
    solveLBL2,
    solveOrtega2,
  };
  globalThis.RubikSolver2x2 = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
