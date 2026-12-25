(() => {
  'use strict';

  const U = 0,
    R = 9,
    F = 18,
    D = 27,
    L = 36,
    B = 45;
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
  const STANDARD_CENTERS = { U: 'Y', R: 'G', F: 'R', D: 'W', L: 'B', B: 'O' };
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
    r: { short: '2 lớp Phải ↑', full: 'Đẩy đồng thời 2 LỚP BÊN PHẢI lên trên' },
    "r'": { short: '2 lớp Phải ↓', full: 'Kéo đồng thời 2 LỚP BÊN PHẢI xuống dưới' },
    f: { short: '2 lớp Trước ↻', full: 'Xoay đồng thời 2 LỚP TRƯỚC sang PHẢI' },
    "f'": { short: '2 lớp Trước ↺', full: 'Xoay đồng thời 2 LỚP TRƯỚC sang TRÁI' },
    M: { short: 'Giữa ↓', full: 'Kéo LỚP GIỮA dọc xuống về phía bạn' },
    "M'": { short: 'Giữa ↑', full: 'Đẩy LỚP GIỮA dọc lên ra xa bạn' },
    M2: { short: 'Giữa ×2', full: 'Xoay LỚP GIỮA dọc nửa vòng (2 nấc)' },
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
  function stickerIdx3D(x, y, z, nx, ny, nz) {
    if (ny === 1) return U + (z + 1) * 3 + (x + 1);
    if (ny === -1) return D + (1 - z) * 3 + (x + 1);
    if (nz === 1) return F + (1 - y) * 3 + (x + 1);
    if (nz === -1) return B + (1 - y) * 3 + (1 - x);
    if (nx === 1) return R + (1 - y) * 3 + (1 - z);
    if (nx === -1) return L + (1 - y) * 3 + (z + 1);
    return -1;
  }

  function getMoveAnimSpec(tok) {
    const b = tok[0];
    const mult = tok.endsWith("'") ? -1 : tok.endsWith('2') ? 2 : 1;
    const map = {
      R: { axis: 'x', deg: -90, pred: (x) => x === 1 },
      r: { axis: 'x', deg: -90, pred: (x) => x >= 0 },
      L: { axis: 'x', deg: 90, pred: (x) => x === -1 },
      M: { axis: 'x', deg: 90, pred: (x) => x === 0 },
      U: { axis: 'y', deg: -90, pred: (_, y) => y === 1 },
      D: { axis: 'y', deg: 90, pred: (_, y) => y === -1 },
      F: { axis: 'z', deg: -90, pred: (_, __, z) => z === 1 },
      f: { axis: 'z', deg: -90, pred: (_, __, z) => z >= 0 },
      B: { axis: 'z', deg: 90, pred: (_, __, z) => z === -1 },
      y: { axis: 'y', deg: -90, pred: () => true },
      z: { axis: 'z', deg: -90, pred: () => true },
    };
    const sp = map[b];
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
  const SIDE_NAMES = ['Trước', 'Phải', 'Sau', 'Trái'];
  const EDGES = [
    [7, 19],
    [5, 10],
    [1, 46],
    [3, 37],
    [28, 25],
    [32, 16],
    [34, 52],
    [30, 43],
    [23, 12],
    [48, 14],
    [50, 39],
    [21, 41],
  ];
  const CORNERS = [
    [8, 9, 20],
    [2, 45, 11],
    [0, 36, 47],
    [6, 18, 38],
    [29, 26, 15],
    [35, 17, 51],
    [33, 53, 42],
    [27, 44, 24],
  ];
  const TOP_EDGES = EDGES.slice(0, 4);
  const TOP_CORNERS = CORNERS.slice(0, 4);
  const BOTTOM_CORNERS = CORNERS.slice(4);
  const MIDDLE = EDGES.slice(8);
  const WHITE_EDGES = EDGES.slice(4, 8);
  const center = (i) => i - (i % 9) + 4;
  const color = (c) => COLOR_NAMES[c];
  const names = (colors) => colors.map(color).join('–');
  const colorsAt = (s, slot) => slot.map((i) => s[i]);
  const home = (s, slot) => slot.map((i) => s[center(i)]);
  const matches = (s, slot) => slot.every((i) => s[i] === s[center(i)]);
  const key = (colors) => colors.slice().sort().join('');
  const findPiece = (s, slots, colors) => slots.find((slot) => slot.every((i) => colors.includes(s[i])));
  const slotName = (slot) =>
    [U, D, F, B, L, R]
      .filter((f) => slot.some((i) => center(i) === f + 4))
      .map((f) => ['Trên', 'Phải', 'Trước', 'Đáy', 'Trái', 'Sau'][f / 9])
      .join('–');

  function solvedCube() {
    return Object.values(STANDARD_CENTERS).flatMap((c) => Array(9).fill(c));
  }
  function isSolvedCube(s) {
    return (
      s.length === 54 &&
      [U, R, F, D, L, B].every((f) => {
        const c = s[f + 4];
        if (!Object.hasOwn(COLOR_NAMES, c)) return false;
        for (let i = f; i < f + 9; i++) if (s[i] !== c) return false;
        return true;
      })
    );
  }

  function destinations(tok) {
    const { axis, deg, pred } = getMoveAnimSpec(tok);
    const result = [];
    for (const x of [-1, 0, 1])
      for (const y of [-1, 0, 1])
        for (const z of [-1, 0, 1]) {
          const p = [x, y, z];
          const turn = (v) => (pred(...p) ? rotPt3D(v, axis, (deg * Math.PI) / 180).map(Math.round) : v);
          for (const { n, outer } of CUBIE_FACES) {
            if (outer(...p)) result[stickerIdx3D(...p, ...n)] = stickerIdx3D(...turn(p), ...turn(n));
          }
        }
    return result;
  }
  const DEST = new Map(Object.keys(MOVE_VI).map((tok) => [tok, destinations(tok)]));

  /** Like the guide player, applyMove updates its frame in place. applyMoves returns a new frame. */
  function applyMove(s, tok) {
    const perm = DEST.get(tok);
    if (!perm) throw new RangeError('Unknown move: ' + tok);
    const before = s.slice();
    for (let i = 0; i < 54; i++) s[perm[i]] = before[i];
    return s;
  }
  function applyMoves(s, tokens) {
    const next = s.slice();
    for (const tok of tokens) applyMove(next, tok);
    return next;
  }

  const OUTER = [...'FRBLUD'].flatMap((face) => [face, face + "'", face + '2']);
  function randomScramble(seedOrRng = Math.random, length = 22) {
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
    const axis = (tok) => tok && ('RL'.includes(tok[0]) ? 'x' : 'UD'.includes(tok[0]) ? 'y' : 'z');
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
  function inspectPieces(s, slots) {
    const corner = slots === CORNERS;
    const kind = corner ? 'corner' : 'edge';
    const noun = corner ? 'góc' : 'cạnh';
    const pieces = slots.map((slot) => home(s, slot));
    const keys = pieces.map(key);
    const order = [];
    let orientation = 0,
      swaps = 0;
    for (const slot of slots) {
      const colors = colorsAt(s, slot);
      const index = keys.indexOf(key(colors));
      const description = `${noun} ${names(colors)} ở ${slotName(slot)}`;
      const details = { slot: slot.slice(), colors };
      if (index === -1) {
        const reason = new Set(colors).size < colors.length ? 'có màu lặp lại' : 'chứa hai màu đối diện';
        return invalid(
          'invalid_' + kind,
          `Viên ${description} ${reason}. Hãy kiểm tra các ô của viên này.`,
          details,
        );
      }
      const previous = order.indexOf(index);
      if (previous !== -1)
        return invalid(
          'duplicate_' + kind,
          `Trùng viên ${description} và ${slotName(slots[previous])}. Hãy kiểm tra cả hai vị trí.`,
          { ...details, other: slots[previous].slice() },
        );
      const offset = colors.indexOf(pieces[index][0]);
      if (corner && colors[(offset + 1) % 3] !== pieces[index][1]) {
        return invalid(
          'mirrored_corner',
          `Viên ${description} bị đảo thứ tự màu như ảnh gương. Kiểm tra chiều tô ba mặt quanh góc này.`,
          details,
        );
      }
      orientation += offset;
      swaps += order.filter((i) => i > index).length;
      order.push(index);
    }
    return { ok: true, orientation, swaps };
  }

  function validatePaintedCube(stickers) {
    if (!Array.isArray(stickers) || stickers.length !== 54)
      return invalid('length', 'Cần đủ 54 ô trên sáu mặt.', { length: stickers?.length ?? 0 });
    const state = Array.from(stickers);
    const missing = state.filter((c) => c == null || c === '').length;
    if (missing) return invalid('unfilled', `Còn ${missing} ô chưa tô. Hãy tô đủ cả sáu mặt.`, { missing });
    for (const [i, c] of Object.values(STANDARD_CENTERS).entries()) {
      if (state[i * 9 + 4] !== c)
        return invalid(
          'centers',
          `Sai tâm mặt ${slotName([i * 9])}. Giữ Vàng ở Trên, Đỏ ở Trước, Xanh lá bên Phải, Trắng ở Đáy, Cam ở Sau và Xanh dương bên Trái.`,
          { index: i * 9 + 4, expected: c },
        );
    }
    const counts = Object.fromEntries(Object.keys(COLOR_NAMES).map((c) => [c, 0]));
    for (const c of state) {
      if (typeof c !== 'string' || !Object.hasOwn(counts, c))
        return invalid('color', 'Màu không hợp lệ. Chỉ dùng sáu màu của các ô tâm.', { color: c });
      counts[c]++;
    }
    const off = Object.keys(counts).filter((c) => counts[c] !== 9);
    if (off.length)
      return invalid(
        'counts',
        `Mỗi màu cần đúng 9 ô. ${off.map((c) => color(c) + ' có ' + counts[c] + ' ô (' + (counts[c] > 9 ? 'thừa ' : 'thiếu ') + Math.abs(counts[c] - 9) + ')').join(', ')}.`,
        { counts },
      );
    const edges = inspectPieces(state, EDGES);
    if (!edges.ok) return edges;
    const corners = inspectPieces(state, CORNERS);
    if (!corners.ok) return corners;
    if (edges.orientation % 2)
      return invalid(
        'edge_flip',
        'Có số lẻ cạnh bị lật, tương đương lật riêng 1 cạnh. Hãy kiểm tra lại hai ô của từng cạnh.',
        { sum: edges.orientation, repairablePhysical: true },
      );
    if (corners.orientation % 3) {
      const parityOk = (edges.swaps + corners.swaps) % 2 === 0;
      return invalid(
        'corner_twist',
        parityOk
          ? 'Tổng độ xoắn góc không hợp lệ, tương đương xoắn riêng 1 góc tại chỗ. Hãy kiểm tra hướng tô ba ô của từng góc.'
          : 'Tổng độ xoắn góc không hợp lệ VÀ hoán vị các viên cũng bị lẻ (tương đương vừa có góc bị xoắn, vừa có 2 viên bị đổi chỗ hoặc khối từng bị bung lắp sai).',
        { sum: corners.orientation, repairableCornerTwist: parityOk, repairablePhysical: true },
      );
    }
    if ((edges.swaps + corners.swaps) % 2)
      return invalid(
        'parity',
        'Hoán vị sai, tương đương 2 viên bị đổi chỗ cho nhau. Hãy kiểm tra vị trí các cạnh và góc.',
        { edgeSwaps: edges.swaps, cornerSwaps: corners.swaps, repairablePhysical: true },
      );
    return { ok: true, state };
  }

  const LBL_TITLES = [
    '',
    'Xếp Hoa cúc',
    'Hạ Hoa cúc thành Dấu cộng Trắng',
    'Xếp 4 góc Trắng',
    'Xếp 4 cạnh tầng Giữa',
    'Tạo Dấu cộng Vàng',
    'Khớp cạnh Vàng (6A) & Góc đúng nhà (6B)',
    'Lật khối & Xoay nốt góc Vàng',
  ];
  const CFOP_TITLES = {
    4: 'Dấu cộng Trắng ở Đáy',
    5: 'Tối ưu Dấu cộng Trắng',
    6: 'Nhấc viên kẹt, tách hoặc chèn cặp',
    7: 'Kiểu 1 (Khác màu trên đỉnh)',
    8: 'Kiểu 2 (Giống màu trên đỉnh)',
    9: 'Kiểu 3 (Trắng ngửa lên)',
    10: 'Dấu cộng Vàng',
    11: 'Lật 4 góc Vàng (OCLL)',
    12: 'Xếp 4 góc trên',
    13: 'Đổi 4 cạnh cuối & Chốt AUF',
  };
  const CFOP_STAGES = [
    [4, '4–5', 'Dấu cộng Trắng tối ưu ở Đáy'],
    [6, '6–9', 'Ghép 4 khe 2 tầng dưới (F2L)'],
    [10, '10–11', '2-Look OLL'],
    [12, '12–13', '2-Look PLL'],
  ];
  function guide(track, step, title, range = step) {
    return { track, step, label: `Bước ${range} ${track.toUpperCase()} · ${title}` };
  }
  function grip(s) {
    return `Giữ ${color(s[U + 4])} ở Trên, ${color(s[F + 4])} ở Trước, ${color(s[R + 4])} bên Phải.`;
  }
  function lesson(state, method) {
    const stages = [];
    let blocks = [];
    function play(step, formulaName, why, alg, chunks, title = formulaName) {
      const moves = typeof alg === 'string' ? parseAlg(alg) : alg.slice();
      if (!moves.length) return;
      const guideStep = guide(method, step, (method === 'lbl' ? LBL_TITLES : CFOP_TITLES)[step]);
      blocks.push({
        guideStep,
        title,
        formulaName,
        why,
        grip: grip(state),
        moves,
        chunks: chunks?.slice() ?? [moves.length],
        moveNotes: moves.map((m) => MOVE_VI[m].full),
      });
      for (const m of moves) applyMove(state, m);
    }
    function stage(id, goal) {
      if (!blocks.length) return;
      const [step, range, title] = method === 'lbl' ? [id, id, LBL_TITLES[id]] : CFOP_STAGES[id - 1];
      const guideStep = guide(method, step, title, range);
      const summary = goal + ' ' + blocks[0].why;
      stages.push({
        id,
        guideStep,
        title,
        summary,
        why: summary,
        grip: blocks[0].grip,
        formulaName: [...new Set(blocks.map((b) => b.formulaName))].join(' · '),
        moves: blocks.flatMap((b) => b.moves),
        moveNotes: blocks.flatMap((b) => b.moveNotes),
        blocks,
      });
      blocks = [];
    }
    function finish() {
      if (!isSolvedCube(state)) throw new Error('Unsolved cube after ' + method);
      const allMoves = stages.flatMap((s) => s.moves);
      return {
        ok: true,
        method,
        alreadySolved: !allMoves.length,
        totalMoves: allMoves.length,
        faceTurns: allMoves.filter((m) => !MOVE_VI[m].isRotation).length,
        stages,
        allMoves,
        ...(allMoves.length ? {} : { message: 'Khối đã giải xong, cả sáu mặt đều đồng màu!' }),
      };
    }
    function pending() {
      return { blocks, cost: blocks.reduce((sum, b) => sum + b.moves.length, 0) };
    }
    return { state, play, stage, finish, pending };
  }
  const U_TURNS = ['', 'U', 'U2', "U'"];
  const Y_TURNS = ['', 'y', 'y2', "y'"];
  const D_TURNS = ['', 'D', 'D2', "D'"];
  const turn = (s, t) => (t ? applyMove(s.slice(), t) : s);
  const yawTo = (s, c) => Y_TURNS[SIDES.findIndex((f) => s[f + 4] === c)];
  function regrip(book, step, yaw, why) {
    if (yaw)
      book.play(
        step,
        'Đổi cách cầm',
        why + ' Đưa tâm ' + color(turn(book.state, yaw)[F + 4]) + ' ra Trước.',
        yaw,
      );
  }
  function align(s, tokens, predicate) {
    const tok = tokens.find((t) => predicate(turn(s, t)));
    if (tok === undefined) throw new Error('No alignment for ' + s.join(''));
    return tok;
  }

  const EDGE_STICKERS = EDGES.flat();
  const EDGE_TURNS = OUTER.map((tok) => EDGE_STICKERS.map((i) => EDGE_STICKERS.indexOf(DEST.get(tok)[i])));
  const encode = ([a, b, c, d]) => ((a * 24 + b) * 24 + c) * 24 + d;
  function advance(code, perm) {
    const d = perm[code % 24];
    code = Math.floor(code / 24);
    const c = perm[code % 24];
    code = Math.floor(code / 24);
    return ((perm[Math.floor(code / 24)] * 24 + perm[code % 24]) * 24 + c) * 24 + d;
  }
  function daisyRoots(prefix = [], choices = [0, 2, 4, 6]) {
    if (!choices.length) return [prefix];
    return choices.flatMap((i) =>
      daisyRoots(
        [...prefix, i],
        choices.filter((j) => i !== j),
      ),
    );
  }
  function dropCost(root) {
    const offsets = new Set(root.map((pos, i) => (pos / 2 - i + 4) % 4));
    offsets.delete(0);
    return offsets.size;
  }
  const crossTables = new Map();
  function crossTable(daisy) {
    if (crossTables.has(daisy)) return crossTables.get(daisy);
    const roots = daisy ? daisyRoots().sort((a, b) => dropCost(a) - dropCost(b)) : [[8, 10, 12, 14]];
    const path = new Int8Array(24 ** 4).fill(-1);
    const queue = new Uint32Array(12 * 11 * 10 * 9 * 16);
    let end = 0;
    for (const root of roots) {
      const code = encode(root);
      queue[end++] = code;
      path[code] = -2;
    }
    const inverse = OUTER.map((tok) => OUTER.indexOf(invertTokens([tok])[0]));
    for (let i = 0; i < end; i++) {
      for (let j = 0; j < EDGE_TURNS.length; j++) {
        const next = advance(queue[i], EDGE_TURNS[j]);
        if (path[next] !== -1) continue;
        path[next] = inverse[j];
        queue[end++] = next;
      }
    }
    crossTables.set(daisy, path);
    return path;
  }
  function whitePositions(s) {
    return SIDES.map((f) => findPiece(s, EDGES, ['W', s[f + 4]]).find((i) => s[i] === 'W'));
  }
  function crossMoves(s, daisy) {
    let code = encode(whitePositions(s).map((i) => EDGE_STICKERS.indexOf(i)));
    const table = crossTable(daisy);
    const moves = [];
    while (table[code] >= 0) {
      const j = table[code];
      moves.push(OUTER[j]);
      code = advance(code, EDGE_TURNS[j]);
    }
    return moves;
  }
  function whiteCross(book, daisy) {
    const { state: s, play, stage } = book;
    if (WHITE_EDGES.every((slot) => matches(s, slot))) return;
    const moves = crossMoves(s, daisy);
    for (const tok of moves) {
      const effects = [];
      whitePositions(s).forEach((i, j) => {
        const next = DEST.get(tok)[i];
        if (i === next) return;
        const from = EDGES.find((slot) => slot.includes(i));
        const to = EDGES.find((slot) => slot.includes(next));
        const result =
          daisy && next < 9
            ? i < 9
              ? ' (vẫn trên đỉnh)'
              : ' (thành cánh hoa)'
            : !daisy && next === WHITE_EDGES[j][0]
              ? ' (khớp tâm)'
              : '';
        effects.push(`Trắng–${color(s[SIDES[j] + 4])} từ ${slotName(from)} đến ${slotName(to)}${result}`);
      });
      const purpose = daisy ? 'đưa bốn ô Trắng lên quanh tâm Vàng' : 'đưa bốn cạnh Trắng về Đáy đúng tâm bên';
      play(
        daisy ? 1 : 5,
        daisy ? 'Xếp Hoa cúc' : 'Dấu cộng Trắng tối ưu',
        `Để ${purpose}, chuyển cạnh ${effects.join(', ')}.`,
        tok,
      );
    }
    if (!daisy) {
      stage(1, `Hoàn thành dấu cộng trực tiếp ở Đáy trong ${moves.length} động tác ngắn nhất.`);
      return;
    }
    stage(1, 'Tìm bốn cạnh Trắng, chưa cần khớp màu bên.');
    let lastLift = moves.at(-1);
    while (!WHITE_EDGES.every((slot) => matches(s, slot))) {
      const u = align(s, U_TURNS, (t) => TOP_EDGES.some(([i, j]) => t[i] === 'W' && t[j] === t[center(j)]));
      const aligned = turn(s, u);
      const options = TOP_EDGES.flatMap(([a, b], i) =>
        aligned[a] === 'W' && aligned[b] === aligned[center(b)] ? [i] : [],
      );
      const i = options.find((index) => 'FRBL'[index] !== lastLift?.[0]) ?? options[0];
      lastLift = undefined;
      const c = color(s[SIDES[i] + 4]);
      play(
        2,
        'Hạ cánh Hoa cúc',
        `${u ? 'Gạt tầng Trên để ô ' + c + ' của cánh Trắng khớp tâm ' + c : 'Cánh Trắng–' + c + ' đã khớp tâm bên'}. Xoay mặt ${SIDE_NAMES[i]} nửa vòng để hạ cánh xuống Đáy.`,
        [u, 'FRBL'[i] + '2'].filter(Boolean),
      );
    }
    stage(2, 'Khớp màu bên rồi hạ từng cánh để bốn cạnh nằm đúng nhà.');
  }

  // public/3x3/index.html — beginnerCases and beginnerPrintRows
  const BASIC = "R U R' U'";
  const INSERT_RIGHT = "U R U' R' U' F' U F";
  const INSERT_LEFT = "U' L' U L U F U' F'";
  const YELLOW_CROSS = `F ${BASIC} F'`;
  const SUNE = "R U R' U R U2 R'";
  const NIKLAS = "U R U' L' U R' U' L";
  const BEAT = 'Nhịp cơ bản (Lên – Sang – Xuống – Về)';
  function beats(book, step, n, why, title) {
    book.play(
      step,
      BEAT,
      `${why} Làm đủ ${n} nhịp “Lên – Sang – Xuống – Về”, kể cả động tác Về cuối cùng.`,
      Array(n).fill(BASIC).join(' '),
      Array(n).fill(4),
      title,
    );
  }
  function cheapestFirst(book, slots, plan) {
    for (let round = 0; round < 4; round++) {
      let best;
      for (const slot of slots) {
        if (matches(book.state, slot)) continue;
        const candidate = lesson(book.state.slice(), 'lbl');
        plan(candidate, slot);
        const { blocks, cost } = candidate.pending();
        if (!best || cost < best.cost) best = { blocks, cost };
      }
      if (!best) return;
      for (const b of best.blocks)
        book.play(b.guideStep.step, b.formulaName, b.why, b.moves, b.chunks, b.title);
    }
  }
  function whiteCorner(book, target) {
    const { state: s, play } = book;
    const colors = home(s, target);
    const piece = names(colors);
    const slot = findPiece(s, CORNERS, colors);
    if (BOTTOM_CORNERS.includes(slot)) {
      regrip(book, 3, yawTo(s, s[center(slot[1])]), `Đưa góc ${piece} đang kẹt ở Đáy về Dưới–Trước–Phải.`);
      beats(
        book,
        3,
        1,
        `Góc ${piece} bị kẹt ở Đáy. Nhấc góc lên tầng Trên để tìm lại khe đúng màu.`,
        'Góc kẹt ở Đáy → 1 nhịp nhấc lên',
      );
    }
    regrip(book, 3, yawTo(s, colors[1]), `Khe của góc ${piece} cần nằm ở Trước–Phải.`);
    const u = align(s, U_TURNS, (t) => findPiece(t, TOP_CORNERS, colors) === TOP_CORNERS[0]);
    play(
      3,
      'Đặt góc trên khe',
      `Gạt góc ${piece} từ ${slotName(findPiece(s, TOP_CORNERS, colors))} về ngay trên khe giữa hai tâm ${names(colors.slice(1))}.`,
      u,
    );
    const n = s[R] === 'W' ? 1 : s[8] === 'W' ? 3 : 5;
    const face = n === 1 ? 'Phải' : n === 3 ? 'Trên' : 'Trước';
    beats(
      book,
      3,
      n,
      `Góc ${piece} ở ngay trên khe, ô Trắng hướng ${face}. Cần xoay cho Trắng úp xuống Đáy và hai màu bên khớp tâm.`,
      `Trắng hướng ${face} · ${n} nhịp`,
    );
  }
  function middleEdge(book, target) {
    const { state: s, play } = book;
    const colors = home(s, target);
    const piece = names(colors);
    let slot = findPiece(s, EDGES, colors);
    if (MIDDLE.includes(slot)) {
      regrip(book, 4, Y_TURNS[MIDDLE.indexOf(slot)], `Đặt cạnh ${piece} đang kẹt ở khe Trước–Phải.`);
      const u = align(s, U_TURNS, (t) => t[7] === 'Y' || t[19] === 'Y');
      play(
        4,
        'Đặt cạnh Vàng thay thế',
        `Đưa cạnh có Vàng tới Trên–Trước để thay chỗ cạnh ${piece} đang kẹt.`,
        u,
      );
      play(
        4,
        'Đi Sang Phải',
        `Cạnh ${piece} kẹt ở tầng Giữa. Chèn cạnh ${names(colorsAt(s, TOP_EDGES[0]))} vào khe để đẩy cạnh kẹt lên đỉnh.`,
        INSERT_RIGHT,
        [4, 4],
        'Đẩy cạnh kẹt lên đỉnh',
      );
      slot = findPiece(s, TOP_EDGES, colors);
    }
    const side = s[slot[1]];
    regrip(
      book,
      4,
      yawTo(s, side),
      `Màu bên của cạnh ${piece} là ${color(side)}. Dùng tâm cùng màu làm mốc.`,
    );
    play(
      4,
      'Tạo chữ T ngược',
      `Gạt cạnh ${piece} đến khi ô ${color(side)} thẳng hàng với tâm Trước để tạo chữ T ngược.`,
      align(s, U_TURNS, (t) => findPiece(t, TOP_EDGES, colors) === TOP_EDGES[0]),
    );
    const right = s[7] === s[R + 4];
    const direction = right ? 'Phải' : 'Trái';
    play(
      4,
      'Đi Sang ' + direction,
      `Ô ${color(side)} đã khớp tâm Trước. Ô trên của cạnh ${piece} là ${color(s[7])}, trùng tâm ${direction}, nên chèn vào khe bên ${direction}.`,
      right ? INSERT_RIGHT : INSERT_LEFT,
      [4, 4],
    );
  }
  function yellowEdges(s) {
    return TOP_EDGES.flatMap(([i], j) => (s[i] === 'Y' ? [j] : []));
  }
  function yellowCross(book, lbl) {
    const { state: s, play } = book;
    const step = lbl ? 5 : 10;
    for (let pass = 0; pass < 3; pass++) {
      const edges = yellowEdges(s);
      if (edges.length === 4) return;
      const dot = !edges.length;
      const line = edges[1] - edges[0] === 2;
      const target = line ? '13' : lbl ? '23' : '01';
      const shape = dot ? 'Dấu chấm' : line ? 'Thanh ngang' : 'Góc vuông';
      const cue = line ? 'Trái và Phải (9h–3h)' : lbl ? 'Trái và Sau (9h–12h)' : 'Phải và Trước (3h–6h)';
      if (!dot)
        play(
          step,
          'Căn ' + shape.toLowerCase(),
          `Hai cạnh Vàng ở ${edges.map((i) => SIDE_NAMES[i]).join(' và ')}. Gạt để chúng nằm ở ${cue}.`,
          align(s, U_TURNS, (t) => yellowEdges(t).join('') === target),
        );
      const pattern = dot ? 'Chưa có cạnh Vàng ngửa lên' : `Hai cạnh Vàng đang ở ${cue}`;
      if (lbl) {
        const next = dot ? 'Góc vuông' : line ? 'Dấu cộng Vàng' : 'Thanh ngang';
        play(
          5,
          "Dấu cộng Vàng (F + Nhịp cơ bản + F')",
          `${pattern}. Kẹp một nhịp giữa hai lần xoay mặt Trước để chuyển sang ${next}, giữ nguyên hai tầng dưới.`,
          YELLOW_CROSS,
          [1, 4, 1],
          shape + ' → ' + next,
        );
      } else {
        const wide = `f ${BASIC} f'`;
        const action = dot
          ? 'Làm liền Thanh ngang rồi Góc vuông'
          : line
            ? 'Mở và đóng bằng một lớp Trước'
            : 'Mở và đóng bằng hai lớp Trước';
        play(
          10,
          shape,
          `${pattern}. ${action} để cả bốn cạnh Vàng cùng ngửa lên.`,
          dot ? YELLOW_CROSS + ' ' + wide : line ? YELLOW_CROSS : wide,
          dot ? [6, 6] : [1, 4, 1],
        );
        return;
      }
    }
  }
  const matchedSides = (s) => SIDES.flatMap((f, i) => (s[f + 1] === s[f + 4] ? [i] : []));
  const homeCorners = (s) => TOP_CORNERS.filter((slot) => key(colorsAt(s, slot)) === key(home(s, slot)));
  function yellowHomes(book) {
    const { state: s, play } = book;
    for (let pass = 0; pass < 2; pass++) {
      const u = align(s, U_TURNS, (t) => matchedSides(t).length >= 2);
      const matched = matchedSides(turn(s, u));
      const pair = names(matched.map((i) => s[SIDES[i] + 4]));
      play(
        6,
        '6A · Khớp cạnh Vàng',
        `Gạt tầng Trên để ${matched.length} cạnh Vàng khớp với các tâm ${pair}.`,
        u,
      );
      if (matched.length === 4) break;
      if (matched[1] - matched[0] === 2) {
        play(
          6,
          'Sune',
          `Hai cạnh đã khớp tâm ${pair} nằm đối diện. Làm Sune một lần để có thể căn hai cạnh kề nhau.`,
          SUNE,
          [4, 3],
          '6A · Hai cạnh đối diện',
        );
      } else {
        const yaw = align(s, Y_TURNS, (t) => matchedSides(t).join('') === '12');
        regrip(book, 6, yaw, `Giữ hai cạnh khớp tâm ${pair} ở Sau và Phải.`);
        play(
          6,
          'Sune + gạt Trên',
          `Hai cạnh kề khớp tâm ${pair} ở Sau và Phải. Làm Sune rồi gạt Trên thêm một nấc để khớp cả bốn cạnh.`,
          SUNE + ' U',
          [4, 3, 1],
          '6A · Hai cạnh kề nhau',
        );
        break;
      }
    }
    if (!homeCorners(s).length)
      play(
        6,
        'Niklas',
        'Cả bốn góc đều sai nhà. Hoán chuyển ba góc một lần để tạo một góc đúng nhà, chưa cần Vàng ngửa lên.',
        NIKLAS,
        [4, 4],
        '6B · Chưa có góc đúng nhà',
      );
    if (homeCorners(s).length === 4) return;
    const anchor = homeCorners(s)[0];
    const piece = names(colorsAt(s, anchor));
    regrip(
      book,
      6,
      Y_TURNS[TOP_CORNERS.indexOf(anchor)],
      `Góc ${piece} đúng nhà. Đưa nó về Trên–Trước–Phải mà không gạt tầng Trên.`,
    );
    for (let i = 0; i < 2 && homeCorners(s).length < 4; i++) {
      play(
        6,
        'Niklas',
        `Góc ${piece} ở Trên–Trước–Phải đã khớp ba tâm. Giữ cố định góc này, đổi vòng ba góc còn lại${i ? ' thêm một lần' : ''}.`,
        NIKLAS,
        [4, 4],
        '6B · Một góc đúng nhà',
      );
    }
  }
  function twistYellow(book) {
    const { state: s, play } = book;
    const count = TOP_CORNERS.filter(([i]) => s[i] !== 'Y').length;
    if (!count) return;
    play(
      7,
      'Lật ngược khối',
      `Còn ${count} góc đúng nhà nhưng ô Vàng chưa ngửa lên. Lật một lần để Trắng ở Trên, Vàng ở Đáy và giữ nguyên mặt Trước.`,
      'z2',
    );
    for (let i = 0; i < count; i++) {
      const d = align(s, D_TURNS, (t) => t[29] !== 'Y');
      const piece = names(colorsAt(turn(s, d), BOTTOM_CORNERS[0]));
      play(
        7,
        'Chỉ gạt tầng Đáy',
        `Đưa góc ${piece} chưa úp Vàng xuống về Dưới–Trước–Phải. Giữ nguyên cả khối dù tầng trên tạm rối.`,
        d,
      );
      const right = s[R + 6] === 'Y';
      beats(
        book,
        7,
        right ? 2 : 4,
        `Ô Vàng của góc ${piece} hướng ${right ? 'Phải' : 'Trước'}. Xoay góc tại chỗ cho Vàng úp xuống Đáy.`,
        'Xoay góc Vàng · ' + (i + 1) + '/' + count,
      );
    }
    play(
      7,
      'Khớp tầng Đáy',
      `Các góc đã úp Vàng. Gạt Đáy để hàng ${color(s[F + 7])} về đúng tâm và hoàn tất cả sáu mặt.`,
      align(s, D_TURNS, isSolvedCube),
    );
  }
  function preparePhysicalRepair(stickers, onlyCornerTwist = false) {
    const valid = validatePaintedCube(stickers);
    if (valid.ok) return { ok: true, state: valid.state, realState: null };
    if (onlyCornerTwist) {
      if (valid.code !== 'corner_twist' || !valid.details?.repairableCornerTwist) return valid;
    } else if (!valid.details?.repairablePhysical) {
      return valid;
    }
    const realState = Array.from(stickers);
    const virtualState = realState.slice();
    const wrongEdges = EDGES.filter((slot) => !matches(realState, slot));
    const wrongCorners = CORNERS.filter((slot) => !matches(realState, slot));

    let edges = inspectPieces(virtualState, EDGES);
    let corners = inspectPieces(virtualState, CORNERS);
    let swappedPair = null;
    if ((edges.swaps + corners.swaps) % 2 !== 0) {
      const pair =
        wrongCorners.length === 0 && wrongEdges.length === 2
          ? wrongEdges
          : [findPiece(virtualState, EDGES, ['Y', 'R']), findPiece(virtualState, EDGES, ['Y', 'G'])];
      swappedPair = pair;
      const [[a1, b1], [a2, b2]] = pair;
      const t1 = virtualState[a1],
        t2 = virtualState[b1];
      virtualState[a1] = virtualState[a2];
      virtualState[b1] = virtualState[b2];
      virtualState[a2] = t1;
      virtualState[b2] = t2;
      edges = inspectPieces(virtualState, EDGES);
    }
    if (edges.orientation % 2 !== 0) {
      const slot = swappedPair
        ? swappedPair[0]
        : wrongCorners.length === 0 && wrongEdges.length === 1
          ? wrongEdges[0]
          : findPiece(virtualState, EDGES, ['Y', 'R']);
      const [a, b] = slot;
      const t = virtualState[a];
      virtualState[a] = virtualState[b];
      virtualState[b] = t;
    }
    corners = inspectPieces(virtualState, CORNERS);
    if (corners.orientation % 3 !== 0) {
      const slot =
        wrongEdges.length === 0 && wrongCorners.length === 1
          ? wrongCorners[0]
          : findPiece(virtualState, CORNERS, ['Y', 'G', 'R']);
      const [a, b, c] = slot;
      const c0 = virtualState[a],
        c1 = virtualState[b],
        c2 = virtualState[c];
      if (corners.orientation % 3 === 1) {
        virtualState[a] = c1;
        virtualState[b] = c2;
        virtualState[c] = c0;
      } else {
        virtualState[a] = c2;
        virtualState[b] = c0;
        virtualState[c] = c1;
      }
    }
    const recheck = validatePaintedCube(virtualState);
    if (!recheck.ok) return valid;
    return { ok: true, state: recheck.state, realState };
  }

  function finalizePhysicalRepair(sol, realState, method) {
    let finalReal = applyMoves(realState, sol.allMoves);
    const regripMoves = [];
    if (sol.allMoves.length > 0) {
      if (finalReal[D + 4] === 'Y') {
        regripMoves.push('z2');
        finalReal = applyMove(finalReal, 'z2');
      }
      const yTurn = yawTo(finalReal, 'R');
      if (yTurn) {
        regripMoves.push(yTurn);
        finalReal = applyMove(finalReal, yTurn);
      }
    }
    if (regripMoves.length) {
      const beforeRegrip = applyMoves(realState, sol.allMoves);
      const stepNum = method === 'lbl' ? 7 : 13;
      const gStep = guide(method, stepNum, 'Đưa tầng cần chỉnh lên trước mặt');
      const block = {
        guideStep: gStep,
        title: 'Đưa tầng cần chỉnh lên trước mặt',
        formulaName: 'Đổi cách cầm',
        grip: grip(beforeRegrip),
        why: 'Xoay cả khối để đưa mặt Vàng lên Trên và mặt Đỏ về Trước, giúp các viên cần chỉnh bằng tay nằm ngay trước mặt bạn.',
        moves: regripMoves.slice(),
        chunks: [regripMoves.length],
        moveNotes: regripMoves.map((tok) => MOVE_VI[tok].full),
      };
      sol.stages.push({
        guideStep: gStep,
        title: 'Đưa tầng cần chỉnh lên trước mặt',
        summary: 'Đưa các viên cần chỉnh tay lên mặt Trên–Trước–Phải để dễ thao tác.',
        moves: regripMoves.slice(),
        blocks: [block],
      });
      sol.allMoves.push(...regripMoves);
      sol.totalMoves += regripMoves.length;
    }

    const badEdges = EDGES.filter((slot) => !matches(finalReal, slot));
    const badCorners = CORNERS.filter((slot) => !matches(finalReal, slot));
    const actions = [];
    let cornerDetails = null;

    if (badEdges.length === 2) {
      const [e1, e2] = badEdges;
      const label1 = `${slotName(e1)} (${names(home(finalReal, e1))})`;
      const label2 = `${slotName(e2)} (${names(home(finalReal, e2))})`;
      actions.push({
        kind: 'swap_edges',
        slots: [e1.slice(), e2.slice()],
        text: `Xoay nhẹ tầng Trên chéo 45°, tháo 2 viên cạnh ${label1} và ${label2} ra rồi lắp đổi chỗ cho nhau (nhớ đặt màu khớp 2 mặt tâm).`,
      });
    } else if (badEdges.length === 1) {
      const e1 = badEdges[0];
      actions.push({
        kind: 'flip_edge',
        slot: e1.slice(),
        text: `Xoay nhẹ tầng Trên chéo 45°, tháo riêng viên cạnh ${slotName(e1)} (${names(home(finalReal, e1))}), lật ngược 180° rồi lắp lại cho khớp màu.`,
      });
    }

    if (badCorners.length === 1) {
      const slot = badCorners[0];
      const homeColors = home(finalReal, slot);
      const actualColors = colorsAt(finalReal, slot);
      const offset = actualColors.indexOf(homeColors[0]);
      const direction = offset === 1 ? 'ccw' : 'cw';
      const directionText =
        direction === 'cw' ? 'thuận chiều kim đồng hồ (↻)' : 'ngược chiều kim đồng hồ (↺)';
      const targetFace = slotName([slot[0]]);
      const currentFace = slotName([slot[offset]]);
      const topColor = color(homeColors[0]);
      cornerDetails = {
        slot: slot.slice(),
        slotName: slotName(slot),
        colors: homeColors,
        colorNames: names(homeColors),
        direction,
        directionText,
      };
      actions.push({
        kind: 'twist_corner',
        slot: slot.slice(),
        direction,
        directionText,
        text: `Nhìn thẳng vào góc ${slotName(slot)} (${names(homeColors)}), dùng tay vặn nhẹ riêng viên góc này 1/3 vòng (120°) ${directionText} để ô ${topColor} từ mặt ${currentFace} khớp về mặt ${targetFace}.`,
      });
    }

    const type =
      actions.length > 1
        ? 'multi'
        : badCorners.length === 1
          ? 'corner_twist'
          : badEdges.length === 2
            ? 'parity'
            : 'edge_flip';
    const solvedStickers = finalReal.filter((c, i) => c === finalReal[center(i)]).length;
    const title =
      type === 'corner_twist'
        ? `Vặn lại góc ${cornerDetails.slotName} (${cornerDetails.colorNames})`
        : type === 'edge_flip'
          ? `Lật lại cạnh ${slotName(badEdges[0])}`
          : type === 'parity'
            ? `Đổi chỗ 2 cạnh cuối ở tầng Trên`
            : `Chỉnh tay ${actions.length} thao tác cuối ở tầng Trên`;
    const badge =
      type === 'corner_twist'
        ? `1/3 vòng · ${cornerDetails.directionText}`
        : `${actions.length} thao tác tháo/vặn tay`;
    const instruction =
      `Cầm chắc khối sao cho ${grip(finalReal)} ` +
      (actions.length === 1
        ? actions[0].text
        : actions.map((a, i) => `(${i + 1}) ${a.text}`).join(' '));

    sol.alreadySolved = false;
    sol.repair = {
      type,
      title,
      badge,
      solvedStickers,
      actions,
      ...(cornerDetails ?? {}),
      instruction,
      finalRealState: finalReal,
    };
    return sol;
  }

  function quarterCount(tok) {
    return tok.endsWith('2') ? 2 : tok.endsWith("'") ? 3 : 1;
  }
  function combineSameFace(a, b) {
    const face = a[0];
    if (face !== b[0]) return undefined;
    const q = (quarterCount(a) + quarterCount(b)) % 4;
    if (q === 0) return null;
    if (q === 2) return face + '2';
    return q === 3 ? face + "'" : face;
  }
  function popLastMove(block) {
    block.moves.pop();
    block.moveNotes.pop();
    if (--block.chunks[block.chunks.length - 1] === 0) block.chunks.pop();
  }
  function shiftFirstMove(block) {
    block.moves.shift();
    block.moveNotes.shift();
    if (--block.chunks[0] === 0) block.chunks.shift();
  }
  function noteSimplified(block, kind) {
    const tag = kind === 'cancel' ? 'Đã bỏ cặp nước nối hoàn tác nhau.' : 'Đã gộp nước nối cùng mặt.';
    if (!block.why.includes(tag)) block.why = `${block.why} (${tag})`;
  }
  function simplifyTransitions(sol, startState) {
    const flat = [];
    for (const st of sol.stages) {
      for (const b of st.blocks) flat.push({ stage: st, block: b });
    }
    let changed = true;
    while (changed) {
      changed = false;
      for (let i = 0; i < flat.length - 1; i++) {
        const prev = flat[i].block;
        const next = flat[i + 1].block;
        const a = prev.moves.at(-1);
        const b = next.moves[0];
        if (!a || !b || a[0] !== b[0]) continue;
        const merged = combineSameFace(a, b);
        if (merged === null) {
          popLastMove(prev);
          shiftFirstMove(next);
          if (
            flat[i].stage === flat[i + 1].stage &&
            prev.moves.length > 0 &&
            next.moves.length > 0 &&
            prev.formulaName === next.formulaName &&
            prev.formulaName.startsWith('Dấu cộng Vàng')
          ) {
            prev.moves.push(...next.moves);
            prev.moveNotes.push(...next.moveNotes);
            prev.chunks.push(...next.chunks);
            prev.title = 'Gộp 2 lần công thức Dấu cộng Vàng';
            noteSimplified(prev, 'cancel');
            next.moves.length = 0;
          } else {
            if (next.moves.length) noteSimplified(next, 'cancel');
            else if (prev.moves.length) noteSimplified(prev, 'cancel');
          }
        } else {
          popLastMove(prev);
          next.moves[0] = merged;
          next.moveNotes[0] = MOVE_VI[merged].full;
          noteSimplified(next, 'merge');
        }
        if (!next.moves.length) flat.splice(i + 1, 1);
        if (!prev.moves.length) flat.splice(i, 1);
        changed = true;
        break;
      }
    }
    const sim = startState.slice();
    const newStages = [];
    for (const st of sol.stages) {
      const kept = flat.filter((entry) => entry.stage === st).map((entry) => entry.block);
      if (!kept.length) continue;
      st.blocks = kept;
      st.grip = grip(sim);
      for (const b of kept) {
        b.grip = grip(sim);
        for (const m of b.moves) applyMove(sim, m);
      }
      st.moves = kept.flatMap((b) => b.moves);
      st.moveNotes = kept.flatMap((b) => b.moveNotes);
      st.formulaName = [...new Set(kept.map((b) => b.formulaName))].join(' · ');
      newStages.push(st);
    }
    sol.stages = newStages;
    sol.allMoves = newStages.flatMap((s) => s.moves);
    sol.totalMoves = sol.allMoves.length;
    sol.faceTurns = sol.allMoves.filter((m) => !MOVE_VI[m].isRotation).length;
    return sol;
  }

  function solveLBL(stickers, { repairCornerTwist = false, repairPhysical = false, simplify = true } = {}) {
    const valid = repairPhysical
      ? preparePhysicalRepair(stickers, false)
      : repairCornerTwist
        ? preparePhysicalRepair(stickers, true)
        : validatePaintedCube(stickers);
    if (!valid.ok) return valid;
    const startCopy = (valid.realState ?? valid.state).slice();
    const book = lesson(valid.state.slice(), 'lbl');
    whiteCross(book, true);
    cheapestFirst(book, BOTTOM_CORNERS, whiteCorner);
    book.stage(3, 'Đưa từng góc Trắng vào khe giữa hai tâm cùng màu để hoàn thành tầng đầu.');
    cheapestFirst(book, MIDDLE, middleEdge);
    book.stage(4, 'Chèn các cạnh không có Vàng mà vẫn giữ tầng Trắng.');
    yellowCross(book, true);
    book.stage(5, 'Chỉ xét bốn cạnh quanh tâm Vàng, tạm bỏ qua góc.');
    yellowHomes(book);
    book.stage(6, 'Khớp màu bên của cạnh trước, rồi đưa từng góc về đúng bộ ba tâm.');
    twistYellow(book);
    book.stage(7, 'Giữ nguyên mặt Trước và xoay từng góc Vàng tại Dưới–Trước–Phải.');
    const sol = book.finish();
    const out = valid.realState ? finalizePhysicalRepair(sol, valid.realState, 'lbl') : sol;
    return simplify ? simplifyTransitions(out, startCopy) : out;
  }

  // public/3x3/index.html — STUCK_CASES, readyPairs and F2L_1..3
  const LIFTS = ["R U R'", "R' U' R", "L U L'", "L' U' L"].map(parseAlg);
  const F2L_NAMES = {
    6: 'Chèn thanh ghép sẵn',
    7: 'F2L Kiểu 1 · Khác màu trên đỉnh',
    8: 'F2L Kiểu 2 · Giống màu trên đỉnh',
    9: 'F2L Kiểu 3 · Trắng ngửa lên',
  };
  const INSERTS = [
    [6, "U R U' R'"],
    [6, "U' F' U F"],
    [7, "R U R'"],
    [7, "U' R U R' U R U R'", [1, 3, 1, 3]],
    [7, "F' U' F"],
    [7, "U F' U' F U' F' U' F", [1, 3, 1, 3]],
    [8, "U' R U R' U2 R U' R'", [4, 1, 3]],
    [8, "U' R U2 R' U2 R U' R'", [4, 1, 3]],
    [8, "U F' U' F U2 F' U F", [4, 1, 3]],
    [8, "U F' U2 F U2 F' U F", [4, 1, 3]],
    [9, "R U R' U R U' R'", [3, 4]],
    [9, "R U2 R' U R U' R'", [3, 4]],
    [9, "F' U' F U' F' U F", [3, 1, 3]],
    [9, "F' U2 F U' F' U F", [3, 1, 3]],
  ];

  function movePair(pair, moves) {
    return moves.reduce(([corner, edge], m) => [DEST.get(m)[corner], DEST.get(m)[edge]], pair);
  }
  function pairOnTop([corner, edge]) {
    return TOP_CORNERS.some((slot) => slot.includes(corner)) && TOP_EDGES.some((slot) => slot.includes(edge));
  }
  const pairCases = new Map();
  for (const [step, alg, chunks] of INSERTS) {
    const moves = parseAlg(alg);
    const start = movePair([29, 23], invertTokens(moves));
    for (const u of U_TURNS) {
      const pair = movePair(start, invertTokens(parseAlg(u)));
      pairCases.set(pair.join(), { step, u, moves, chunks });
    }
  }
  const pairCost = (actions) => actions.reduce((cost, a) => cost + a.moves.length + Number(!!a.u), 0);
  function separate(pair) {
    const u = alignPair(pair, TOP_CORNERS[1]);
    const [, edge] = movePair(pair, parseAlg(u));
    const behind = TOP_EDGES[2].includes(edge);
    const setup = behind ? u : alignPair(pair, TOP_CORNERS[3]);
    const moves = parseAlg(behind ? "R U' R'" : "F' U F");
    const separated = movePair(pair, [setup, ...moves].filter(Boolean));
    return [{ step: 6, u: setup, moves, kind: 'split' }, pairCases.get(separated.join())];
  }
  function alignPair(pair, slot) {
    return U_TURNS.find((u) => slot.includes(movePair(pair, parseAlg(u))[0]));
  }
  const pairPlans = new Map();
  function planPair(pair) {
    const id = pair.join();
    if (pairPlans.has(id)) return pairPlans.get(id);
    const direct = pairCases.get(id);
    if (direct) return [direct];
    if (pairOnTop(pair)) return separate(pair);
    const [corner, edge] = pair;
    const trapped = new Set([
      BOTTOM_CORNERS.findIndex((slot) => slot.includes(corner)),
      MIDDLE.findIndex((slot) => slot.includes(edge)),
    ]);
    trapped.delete(-1);
    let best;
    for (const index of trapped) {
      const moves = LIFTS[index];
      for (const u of U_TURNS) {
        const next = movePair(pair, [u, ...moves].filter(Boolean));
        if (trapped.size === 1 && !pairOnTop(next)) continue;
        const actions = [{ step: 6, u, moves, kind: 'lift', index }, ...planPair(next)];
        if (!best || pairCost(actions) < pairCost(best)) best = actions;
        if (trapped.size === 2) break;
      }
    }
    pairPlans.set(id, best);
    return best;
  }
  function frontPair(s) {
    const colors = [s[F + 4], s[R + 4]];
    const corner = findPiece(s, CORNERS, ['W', ...colors]);
    const edge = findPiece(s, EDGES, colors);
    return [corner.find((i) => s[i] === 'W'), edge.find((i) => s[i] === colors[0])];
  }
  function describePair(s, action, piece) {
    const [corner, edge] = frontPair(s);
    const cornerSlot = CORNERS.find((slot) => slot.includes(corner));
    const edgeSlot = EDGES.find((slot) => slot.includes(edge));
    const location = `Cặp ${piece} có góc ở ${slotName(cornerSlot)} (Trắng hướng ${slotName([corner])}) và cạnh ở ${slotName(edgeSlot)}.`;
    if (action.kind === 'lift')
      return [
        'Nhấc viên kẹt',
        `${location} Mở khe ${slotName(MIDDLE[action.index])} để nhấc viên kẹt lên, rồi đóng lại để giữ dấu cộng Trắng.`,
      ];
    if (action.kind === 'split')
      return [
        'Tách cặp dính sai',
        `${location} Hai viên chạm nhau nhưng chưa thành thanh đúng màu. Giấu góc rồi gạt cạnh ra xa trước khi đưa góc lên lại.`,
      ];
    const top = color(s[cornerSlot[0]]),
      side = color(s[edgeSlot[0]]);
    const cue = {
      6: `Hai ô trên đỉnh cùng màu ${top} và hai ô chạm nhau bên hông cùng màu ${color(s[edgeSlot[1]])}. Chèn cả thanh vào khe.`,
      7: `Ô trên góc màu ${top}, ô trên cạnh màu ${side}. Hai màu khác nhau. ${action.moves.length === 3 ? 'Ghép ngay và chèn vào khe trong ba động tác.' : 'Giấu góc trước, gạt cạnh vào vị trí ghép ngay rồi chèn cả cặp.'}`,
      8: `Cả hai ô trên đỉnh đều màu ${top}. Giấu góc, gạt cạnh tới sát góc rồi nhấc lên thành thanh. Gạt nửa vòng và chèn cả cặp.`,
      9: `Trắng ngửa lên, cạnh đã khớp tâm ${color(s[edgeSlot[1]])}. Giấu cạnh rồi đưa góc tới ghép trước khi chèn.`,
    };
    return [F2L_NAMES[action.step], location + ' ' + cue[action.step]];
  }
  function f2l(book) {
    const { state: s, play } = book;
    for (let round = 0; round < 4; round++) {
      let best;
      for (const yaw of Y_TURNS) {
        const t = turn(s, yaw);
        const pair = frontPair(t);
        if (pair[0] === 29 && pair[1] === 23) continue;
        const actions = planPair(pair);
        const cost = Number(!!yaw) + pairCost(actions);
        if (!best || cost < best.cost) best = { yaw, actions, cost, piece: names([t[F + 4], t[R + 4]]) };
      }
      if (!best) break;
      const { yaw, actions, piece } = best;
      regrip(book, 6, yaw, `Đưa khe ${piece} chưa xếp về Trước–Phải để ghép góc Trắng và cạnh cùng màu.`);
      for (const action of actions) {
        const { step, u, moves, chunks, kind } = action;
        const purpose =
          kind === 'lift'
            ? 'đỗ viên còn lại ngoài đường nhấc'
            : kind === 'split'
              ? 'đặt góc vào vị trí tách cặp'
              : step === 9
                ? 'khớp màu cạnh với tâm bên'
                : 'đặt góc ngay trên khe Trước–Phải';
        play(step, 'Căn tầng Trên', `Gạt tầng Trên để ${purpose} cho cặp ${piece}.`, u);
        const [name, why] = describePair(s, action, piece);
        play(step, name, why, moves, chunks, piece + ' · ' + name);
      }
    }
    book.stage(2, 'Ghép góc Trắng và cạnh cùng màu thành từng cặp, giữ các khe đã hoàn thành.');
  }

  // public/3x3/index.html — OCLL_G1, OCLL_G0, OCLL_G2, PLL_CORNERS and PLL_EDGES
  const OCLL = [
    ['Con cá trái (Sune)', SUNE, [4, 3], 'Chỉ góc Trước–Trái ngửa Vàng, ô Vàng ở Trước–Phải quay về bạn.'],
    [
      'Con cá phải (Anti-Sune)',
      "R U2 R' U' R U' R'",
      [3, 4],
      'Chỉ góc Sau–Phải ngửa Vàng, ô Vàng ở Trước–Trái quay về bạn.',
    ],
    [
      'H · Hai cặp đèn xe',
      "R U R' U R U' R' U R U2 R'",
      [3, 4, 1, 3],
      'Chưa góc nào ngửa Vàng, hai cặp đèn Vàng chiếu sang Trái và Phải.',
    ],
    [
      'Pi · Đèn xe bên trái',
      "R U2 R2 U' R2 U' R2 U2 R",
      [2, 3, 4],
      'Chưa góc nào ngửa Vàng, có một cặp đèn bên Trái, hai ô còn lại hướng Trước và Sau.',
    ],
    [
      'U · Đèn xe chiếu thẳng',
      "R2 D R' U2 R D' R' U2 R'",
      [2, 3, 1, 3],
      'Hai góc phía Sau ngửa Vàng, hai ô Vàng phía Trước cùng hướng về bạn.',
    ],
    [
      'Tắc kè',
      "F R F' r U R' U' r'",
      [3, 5],
      'Hai góc bên Phải ngửa Vàng, hai ô Vàng bên Trái hướng ra Trước và Sau.',
    ],
    [
      'Nơ bướm chéo',
      "F' r U R' U' r' F R",
      [1, 4, 3],
      'Góc Trước–Trái và Sau–Phải ngửa Vàng theo đường chéo, ô Vàng ở Trước–Phải quay về bạn.',
    ],
  ];
  const cornerMask = (s) => TOP_CORNERS.map((slot) => slot.findIndex((i) => s[i] === 'Y')).join('');
  const patterns = new Map(
    OCLL.map((entry) => [cornerMask(applyMoves(solvedCube(), invertTokens(parseAlg(entry[1])))), entry]),
  );
  function orientCorners(book) {
    const { state: s, play } = book;
    if (cornerMask(s) === '0000') return;
    const u = align(s, U_TURNS, (t) => patterns.has(cornerMask(t)));
    const [name, alg, chunks, cue] = patterns.get(cornerMask(turn(s, u)));
    play(
      11,
      'Căn mẫu ' + name,
      `Có ${TOP_CORNERS.filter(([i]) => s[i] === 'Y').length} góc ngửa Vàng. Gạt tầng Trên để nhận ra mẫu ${name} theo đúng hướng trong bài.`,
      u,
    );
    play(11, name, cue + ' Xoay các góc để phủ kín mặt Vàng mà vẫn giữ dấu cộng.', alg, chunks);
  }
  const T_PERM = "R U R' U' R' F R2 U' R' U' R U R' F'";
  const Y_PERM = "F R U' R' U' R U R' F' R U R' U' R' F R F'";
  const EDGE_PLL = {
    Ua: ["R U' R U R U R U' R' U' R2", [4, 3, 4], "M2 U M U2 M' U M2", [3, 1, 3]],
    Ub: ["R2 U R U R' U' R' U' R' U R'", [4, 4, 3], "M2 U' M U2 M' U' M2", [3, 1, 3]],
    H: ['R2 U2 R U2 R2 U2 R2 U2 R U2 R2', [3, 3, 2, 3], 'M2 U M2 U2 M2 U M2', [2, 2, 3]],
    Z: [
      "R2 U R2 U R U2 R2 U2 R2 U2 R U' R2 U' R2",
      [4, 3, 3, 3, 2],
      "M2 U M2 U M' U2 M2 U2 M' U2",
      [4, 2, 2, 2],
    ],
  };
  function permuteLastLayer(book, allowM) {
    const { state: s, play } = book;
    const headlights = SIDES.filter((f) => s[f] === s[f + 2]);
    if (!headlights.length) {
      play(
        12,
        'Y-Perm',
        'Không mặt bên nào có hai góc cùng màu. Đổi hai góc chéo nhau để tạo bốn cặp mắt.',
        Y_PERM,
        [5, 4, 4, 4],
      );
    } else if (headlights.length === 1) {
      const pair = color(s[headlights[0]]);
      play(
        12,
        'Đặt cặp mắt bên Trái',
        `Chỉ có một cặp mắt màu ${pair}. Gạt tầng Trên để đưa cặp này sang Trái.`,
        align(s, U_TURNS, (t) => t[L] === t[L + 2]),
      );
      play(
        12,
        'T-Perm',
        `Cặp mắt ${pair} ở bên Trái. Đổi hai góc bên Phải để cả bốn mặt bên đều có cặp mắt cùng màu.`,
        T_PERM,
        [4, 3, 3, 4],
      );
    }
    const u = align(s, U_TURNS, (t) => t[F] === t[F + 4]);
    const final = isSolvedCube(turn(s, u));
    play(
      final ? 13 : 12,
      final ? 'Chốt AUF' : 'Khớp góc với tâm',
      `Bốn cặp mắt đã cùng màu theo từng mặt. Gạt hàng trên để cặp ${color(s[F])} về đúng tâm${final ? ' và hoàn tất khối' : ' trước khi so các cạnh'}.`,
      u,
    );
    if (final) return;
    const fixed = matchedSides(s);
    let code, why;
    if (fixed.length === 1) {
      const c = color(s[SIDES[fixed[0]] + 4]);
      regrip(
        book,
        13,
        Y_TURNS[(fixed[0] + 2) % 4],
        `Chỉ mặt ${c} liền màu. Đưa mặt đó ra Sau để đổi ba cạnh còn lại.`,
      );
      code = s[F + 1] === s[R + 4] ? 'Ua' : 'Ub';
      why = `Mặt ${c} ở Sau đã liền màu. Cạnh Trước màu ${color(s[F + 1])} cần chạy sang ${code === 'Ua' ? 'Phải' : 'Trái'} để khớp tâm.`;
    } else if (s[F + 1] === s[B + 4]) {
      code = 'H';
      why = `Không có mặt bên nào liền màu. Cạnh Trước màu ${color(s[F + 1])} trùng tâm Sau, cần đổi hai cặp cạnh đối diện.`;
    } else {
      code = 'Z';
      if (s[F + 1] !== s[R + 4])
        regrip(book, 13, 'y', 'Hai cặp cạnh kề nhau cần đổi chỗ. Đưa một cặp về Trước và Phải.');
      why = `Cạnh Trước màu ${color(s[F + 1])} trùng tâm Phải, cạnh Phải màu ${color(s[R + 1])} trùng tâm Trước. Đổi hai cặp cạnh kề nhau.`;
    }
    const [alg, chunks, mAlg, mChunks] = EDGE_PLL[code];
    play(
      13,
      code + '-Perm',
      why + (allowM ? ' Dùng lớp Giữa M.' : ' Chỉ dùng mặt Phải và tầng Trên.'),
      allowM ? mAlg : alg,
      allowM ? mChunks : chunks,
    );
    play(
      13,
      'Chốt AUF',
      `Gạt tầng Trên để hàng ${color(s[F])} trở về đúng tâm.`,
      align(s, U_TURNS, isSolvedCube),
    );
  }
  function solveCFOP(
    stickers,
    { allowM = false, repairCornerTwist = false, repairPhysical = false, simplify = true } = {},
  ) {
    const valid = repairPhysical
      ? preparePhysicalRepair(stickers, false)
      : repairCornerTwist
        ? preparePhysicalRepair(stickers, true)
        : validatePaintedCube(stickers);
    if (!valid.ok) return valid;
    const startCopy = (valid.realState ?? valid.state).slice();
    const book = lesson(valid.state.slice(), 'cfop');
    whiteCross(book, false);
    f2l(book);
    yellowCross(book, false);
    orientCorners(book);
    book.stage(3, 'Lật cạnh rồi lật góc để hoàn thành mặt Vàng.');
    permuteLastLayer(book, allowM);
    book.stage(4, 'Xếp góc rồi đổi cạnh để từng hàng trên khớp với tâm bên.');
    const sol = book.finish();
    const out = valid.realState ? finalizePhysicalRepair(sol, valid.realState, 'cfop') : sol;
    return simplify ? simplifyTransitions(out, startCopy) : out;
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
    STANDARD_CENTERS,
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
    validatePaintedCube,
    solveLBL,
    solveCFOP,
  };
  globalThis.RubikSolver3x3 = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
