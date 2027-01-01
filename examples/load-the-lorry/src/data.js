/* One set of facts. The tray, the lorry, the crew sheet and the price all read from here.
   CONFIRM WITH THE CLIENT: every rate, crew size and lorry size in this block is an assumption. */
const ITEMS = [
  { id: 'sofa', k: 's', name: 'Sofa', many: 'Sofas', cu: 54, size: [2, .85, .9], room: 'Living room', wrap: 'Fitted cover and two blankets', carry: 2, note: 'Feet come off if the door is under 76 cm.' },
  { id: 'armchair', k: 'a', name: 'Armchair', many: 'Armchairs', cu: 22, size: [.85, .85, .85], room: 'Living room', wrap: 'Fitted cover and a blanket', carry: 1, note: 'Travels upright so the back keeps its shape.' },
  { id: 'bookcase', k: 'k', name: 'Bookcase', many: 'Bookcases', cu: 15, size: [.8, 1.8, .3], room: 'Living room', wrap: 'Two blankets, shelves taped flat', carry: 2, note: 'Empty it first. The books go in small boxes.' },
  { id: 'piano', k: 'p', name: 'Piano', many: 'Pianos', cu: 38, size: [1.5, 1.2, .6], room: 'Living room', wrap: 'Three blankets, lid strapped', carry: 3, note: 'Goes on first, on a piano trolley, against the bulkhead.' },
  { id: 'table', k: 't', name: 'Table', many: 'Tables', cu: 34, size: [1.5, .75, .85], room: 'Kitchen', wrap: 'Blanket on the top, legs padded', carry: 2, note: 'Legs come off if they are bolted, and go back on.' },
  { id: 'chair', k: 'c', name: 'Chair', many: 'Chairs', cu: 6, size: [.45, .9, .45], room: 'Kitchen', wrap: 'Paper on the legs', carry: 1, note: 'Stacked seat to seat, with paper between.' },
  { id: 'fridge', k: 'f', name: 'Fridge', many: 'Fridges', cu: 25, size: [.6, 1.8, .65], room: 'Kitchen', wrap: 'Two blankets, doors strapped', carry: 2, note: 'Switch it off and empty it the night before.' },
  { id: 'washer', k: 'w', name: 'Washer', many: 'Washers', cu: 11, size: [.6, .85, .6], room: 'Kitchen', wrap: 'One blanket, on the sack truck', carry: 2, note: 'Needs unplumbing and draining before we arrive.' },
  { id: 'double', k: 'd', name: 'Double bed', many: 'Double beds', cu: 38, size: [1.9, .4, 1.4], flat: true, room: 'Bedroom 1', wrap: 'Mattress bag and a blanket', carry: 2, note: 'We take it apart, and put it back together there.' },
  { id: 'single', k: 'i', name: 'Single bed', many: 'Single beds', cu: 24, size: [1.9, .4, .9], flat: true, room: 'Bedroom 2', wrap: 'Mattress bag and a blanket', carry: 2, note: 'We take it apart, and put it back together there.' },
  { id: 'wardrobe', k: 'r', name: 'Wardrobe', many: 'Wardrobes', cu: 48, size: [1.2, 1.9, .6], room: 'Bedroom 1', wrap: 'Two blankets, doors strapped', carry: 2, note: 'Clothes ride in hanging boxes, which we bring.' },
  { id: 'drawers', k: 'q', name: 'Drawers', many: 'Sets of drawers', cu: 14, size: [.9, .9, .5], room: 'Bedroom 1', wrap: 'One blanket, drawers left in', carry: 2, note: 'Leave soft things inside. Take out anything that rattles.' },
  { id: 'bike', k: 'b', name: 'Bike', many: 'Bikes', cu: 21, size: [1.7, 1, .35], room: 'Outside', wrap: 'Blanket over the frame', carry: 1, note: 'Strapped upright near the back, last on and first off.' },
  { id: 'box', k: 'x', name: 'Box', many: 'Boxes', cu: 3, size: [.45, .4, .45], room: 'As marked', wrap: 'Taped, with the room on two sides', carry: 1, note: 'Packed to the top, so nothing above it sinks in.' },
];
const BY = Object.fromEntries(ITEMS.map((i) => [i.id, i]));
const HOMES = {
  Studio: { sofa: 1, bookcase: 1, chair: 2, table: 1, double: 1, drawers: 1, bike: 1, box: 12 },
  'One bed': { sofa: 1, armchair: 1, bookcase: 1, table: 1, chair: 2, fridge: 1, washer: 1, double: 1, wardrobe: 1, drawers: 1, box: 20 },
  'Two bed': { sofa: 1, armchair: 1, bookcase: 2, table: 1, chair: 4, fridge: 1, washer: 1, double: 1, single: 1, wardrobe: 2, drawers: 2, bike: 1, box: 30 },
  'Three bed': { sofa: 2, armchair: 2, bookcase: 3, table: 1, chair: 6, fridge: 1, washer: 1, double: 2, single: 1, wardrobe: 3, drawers: 4, bike: 3, box: 50 },
};
const LORRIES = [
  { name: '3.5 tonne van', len: 3.9, holds: 700, crew: 2, fee: 190 },
  { name: '7.5 tonne lorry', len: 5.55, holds: 1000, crew: 3, fee: 290 },
  { name: '18 tonne lorry', len: 7.95, holds: 1430, crew: 4, fee: 390 },
];
const RATE = { cuft: .85, mile: 2.4, flight: 28, box: 4.5, piano: 95 };

/* Stack the load the way a crew does: big and heavy against the bulkhead, floor to roof, boxes in the gaps.
   A height map on a 15 cm grid. Returns a centre and a quarter turn for every piece. */
const ORDER = ['piano', 'wardrobe', 'fridge', 'washer', 'bookcase', 'drawers', 'sofa', 'double', 'table', 'single', 'armchair', 'chair', 'bike', 'box'];
const G = .15, DEEP = 15, TALL = 2.25;
function stack(load, len) {
  const nx = Math.round(len / G), map = new Float32Array(nx * DEEP), out = [], left = [];
  for (const id of ORDER) for (let n = 0; n < (load[id] || 0); n++) {
    const it = BY[id], [l, h0, d0] = it.size, h = it.flat ? d0 : h0, d = it.flat ? h0 : d0;
    let best = null;
    for (const turn of [0, 1]) {
      const a = Math.ceil((turn ? d : l) / G - .01), b = Math.ceil((turn ? l : d) / G - .01);
      if (b > DEEP) continue;
      for (let x = 0; x + a <= nx; x++) {
        if (best && x * .6 > best.s) break;
        for (let z = 0; z + b <= DEEP; z++) {
          let top = 0;
          for (let i = x; i < x + a; i++) for (let j = z; j < z + b; j++) { const v = map[i * DEEP + j]; if (v > top) top = v; }
          if (top + h > TALL + .001) continue;
          let held = 0;
          for (let i = x; i < x + a; i++) for (let j = z; j < z + b; j++) if (top - map[i * DEEP + j] < .06) held++;
          const share = held / (a * b);
          if (share < .7) continue;
          const s = (x + a) * .6 + top * 1.6 + (1 - share) * 6 + (turn ? .8 : 0) + Math.min(z, DEEP - b - z) * .12;
          if (!best || s < best.s) best = { s, x, z, a, b, top, turn };
        }
      }
    }
    if (!best) { left.push(id + n); out.push({ key: id + n, id, out: true }); continue; }
    for (let i = best.x; i < best.x + best.a; i++) for (let j = best.z; j < best.z + best.b; j++) map[i * DEEP + j] = best.top + h;
    out.push({ key: id + n, id, x: -(best.x + best.a / 2) * G, y: best.top + h / 2, z: (best.z + best.b / 2 - DEEP / 2) * G, turn: best.turn, w: best.a * G, h });
  }
  return { out, left, used: -Math.min(0, ...out.filter((o) => !o.out).map((o) => o.x - o.w / 2)) };
}
function plan(load) {
  let r, v = 0;
  for (; v < LORRIES.length; v++) { r = stack(load, LORRIES[v].len); if (!r.left.length) break; }
  const over = v === LORRIES.length; if (over) v--;
  const cu = ITEMS.reduce((t, i) => t + i.cu * (load[i.id] || 0), 0), pieces = ITEMS.reduce((t, i) => t + (load[i.id] || 0), 0);
  return { ...r, v, lorry: LORRIES[v], over, cu, pieces };
}
