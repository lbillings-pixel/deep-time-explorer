// Swamp: a flooded forest seen across open water.
// Layers, back to front: sky, two hazy bands of forest, water, a very large
// animal on the far shore, wooded islands, floating plants, near banks with
// trees, a fallen log, animals, foreground.

import { ell, lighten, line, mix, moving, n, path } from './draw';
import type { Role } from './part';
import { PARTS } from './parts';
import { H, type Stage, W, groundShadow, sky } from './stage';

export function swamp(st: Stage): string {
  const { p, light: L, uid } = st;
  const r = st.rng('swamp');
  const level = p.waterLevel ?? 0.5;
  const HZ = 288;
  L.sunX = 450 + r.range(-45, 45);
  let out = sky(st, HZ);

  // ---- the near banks' plants are asked for first: the first slot of a role is where a locally recorded plant appears
  const by = 388 + level * 50;
  const leftY = (x: number) => (x < 330 ? by - 3 + 33 * (x / 330) ** 2 : by + 30 + (x - 330) * 0.165);
  const rightY = (x: number) => by + 8 + 40 * ((W - x) / 130) ** 2;
  const nearTree = st.place('canopy', 'nl', 98 + r.range(-18, 18), by + 14, 1.12, 0);
  const nearShrub = st.place('understory', 'nu2', 684 + r.range(-8, 8), by + 46, 1, 0);
  let nearGround = '';
  for (let i = 0; i < 7; i++) {
    const x = 14 + i * 66 + r.range(-14, 14);
    nearGround += st.place('ground', `gl${i}`, x, leftY(x) + 7, r.range(0.8, 1.1), 0);
  }

  // ---- distant forest: any permitted tree, simplified and hazed
  const band = (key: string, count: number, y: number, s0: number, s1: number, depth: number) => {
    let b = '';
    for (let i = 0; i < count; i++) {
      const x = ((i + r.range(0.15, 0.85)) * (W + 60)) / count - 30;
      const s = r.range(s0, s1);
      const first = r.chance(0.72) ? 'canopy' : 'understory';
      b +=
        st.place(first, `${key}${i}`, x, y + r.range(-2, 2), s, depth) ||
        st.place(first === 'canopy' ? 'understory' : 'canopy', `${key}${i}`, x, y, s, depth);
    }
    return b;
  };
  out += path(`M-10,${HZ - 4}Q400,${HZ - 12} ${W + 10},${HZ - 4}L${W + 10},${HZ + 4}L-10,${HZ + 4}Z`, st.tone(0.72)('#3d4a35'));
  out += band('far', 20, HZ - 2, 0.2, 0.3, 0.74);
  out += band('mid', 14, HZ + 3, 0.3, 0.42, 0.56);

  // ---- water
  const waterTop = mix(L.skyLow, st.tone()('#5a7868'), 0.5);
  const waterLow = st.tone()('#22403b');
  const reflect = st.tone(0.5)('#2c4634');
  out +=
    `<defs><linearGradient id="${uid}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${waterTop}"/><stop offset="1" stop-color="${waterLow}"/></linearGradient>` +
    `<linearGradient id="${uid}r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${reflect}" stop-opacity=".7"/><stop offset="1" stop-color="${reflect}" stop-opacity="0"/></linearGradient>` +
    `<linearGradient id="${uid}m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity="0"/><stop offset=".6" stop-color="#ffffff" stop-opacity=".55"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></linearGradient></defs>`;
  out += `<rect x="-10" y="${HZ}" width="${W + 20}" height="${H - HZ + 10}" fill="url(#${uid}w)"/>`;
  out += `<rect x="-10" y="${HZ}" width="${W + 20}" height="85" fill="url(#${uid}r)"/>`;
  let glitter = '';
  for (let i = 0; i < 26; i++) {
    const y = HZ + 5 + Math.pow(r(), 1.6) * 150;
    const spread = 8 + (y - HZ) * 0.42;
    glitter += `M${n(L.sunX + r.range(-spread, spread))},${n(y)}h${n(r.range(5, 12) + (y - HZ) * 0.12)}`;
  }
  out += moving('glint', line(glitter, L.sunCol, 1.5, `opacity="${n(0.2 + L.bright * 0.25)}"`));
  let ripples = '';
  for (let i = 0; i < 34; i++) {
    const y = HZ + 8 + Math.pow(r(), 1.4) * 200;
    const len = 18 + (y - HZ) * 0.4;
    ripples += `M${n(r.range(-20, W))},${n(y)}h${n(len)}`;
  }
  out += moving('shimmer', line(ripples, lighten(waterTop, 0.3), 1, 'opacity=".3"'));
  if (p.climate !== 'dry') out += `<rect x="-10" y="${HZ - 52}" width="${W + 20}" height="84" fill="url(#${uid}m)" opacity="${p.climate === 'wet' ? 0.9 : 0.5}"/>`;

  // ---- wooded islands in the middle distance
  const island = (key: string, cx: number, cy: number, half: number, depth: number, s: number, trees: number) => {
    const w = half * (1.3 - level * 0.55);
    let g = ell(cx, cy + 6, w * 1.03, 6, st.tone(depth)('#16261f'), 'opacity=".4"');
    g += path(
      `M${n(cx - w)},${cy}C${n(cx - w * 0.5)},${cy - 9} ${n(cx + w * 0.5)},${cy - 11} ${n(cx + w)},${cy}C${n(cx + w * 0.5)},${cy + 5} ${n(cx - w * 0.5)},${cy + 5} ${n(cx - w)},${cy}Z`,
      st.tone(depth)('#3f4a33'),
    );
    for (let i = 0; i < trees; i++) {
      const x = cx + ((i + 0.5) / trees - 0.5) * w * 1.5 + r.range(-8, 8);
      g += st.place(i % 2 ? 'understory' : 'canopy', `${key}t${i}`, x, cy - 3, s * r.range(0.88, 1.1), depth);
    }
    for (let i = 0; i < 3; i++) g += st.place('ground', `${key}g${i}`, cx + r.range(-w, w) * 0.8, cy + 1, s * 1.2, depth);
    return g;
  };
  const ax = 592 + r.range(-30, 30);
  const bx = 292 + r.range(-40, 40);
  // ---- a very large animal wades at the far shore, where the view runs between the islands
  const gx = (ax + bx) / 2 + 18;
  out += st.place('giant', 'giant', gx, HZ + 4, 0.29, 0.46, { chance: 0.6 });

  // ---- room for animals recorded near the place that the slots of a role could not take: up to three more of it.
  // Only while one waits (Stage.waiting), and with randomness of its own, so a picture with nothing recorded nearby is
  // unchanged. Each role's spares come after its own slots.
  const spare = st.rng('spare');
  // At most three spares of a role in all, wherever they stand.
  const count = new Map<Role, number>();
  const spent = (role: Role) => count.get(role) ?? 0;
  const tick = (role: Role) => {
    count.set(role, spent(role) + 1);
    return spent(role);
  };
  type Box = [number, number, number, number];
  const boxOf = (d: { w: number; h: number; anchor: 'base' | 'center' }, x: number, y: number, s: number): Box =>
    d.anchor === 'base' ? [x - (d.w * s) / 2, y - d.h * s, x + (d.w * s) / 2, y] : [x - (d.w * s) / 2, y - (d.h * s) / 2, x + (d.w * s) / 2, y + (d.h * s) / 2];
  const nextBox = (role: Role, x: number, y: number, s: number) => boxOf(PARTS[st.peek(role)!.id]!, x, y, s);
  const crowd = new Set<Role>(['giant', 'walker', 'critter', 'crawler', 'shore', 'flyer']);
  // A spare may stand in front of a farther animal if it hides no more than that one's lower half; otherwise, and always
  // in the air and afloat, it keeps clear of the others.
  const room = (b: Box, clear = false) =>
    !st.placed.some((q) => {
      if (!crowd.has(q.role)) return false;
      const k = boxOf(q, q.x, q.y, q.s);
      return b[0] < k[2] + 4 && b[2] > k[0] - 4 && b[1] < k[3] && b[3] > k[1] && (clear || k[3] > b[3] - 12 || b[1] < (k[1] + k[3]) / 2);
    });
  // How much of a spare standing at `y` the plants nearer than it would hide. A plant fills about the middle two thirds
  // of its width; the drawn sizes are those of its widest part.
  const hidden = (b: Box, y: number) =>
    st.placed
      .filter((q) => (q.role === 'canopy' || q.role === 'understory' || q.role === 'ground') && q.y > y)
      .map((q): Box => [q.x - (q.w * q.s) / 3, q.y - q.h * q.s, q.x + (q.w * q.s) / 3, q.y])
      .reduce((sum, k) => sum + Math.max(0, Math.min(b[2], k[2]) - Math.max(b[0], k[0])) * Math.max(0, Math.min(b[3], k[3]) - Math.max(b[1], k[1])), 0) /
    ((b[2] - b[0]) * (b[3] - b[1]));
  // On the far shore, behind the islands. Placed last, when every plant in front of it is known, and drawn in the
  // layer before the islands; it keeps out from behind trees and plants that would hide much of it.
  const farShore = (role: Role) => {
    let g = '';
    for (let i = 0, k = spent(role); i < 60 && k < 3 && st.waiting(role); i++) {
      const x = spare.range(40, W - 40);
      const b = nextBox(role, x, HZ + 4, 0.29);
      if (!room(b) || hidden(b, HZ + 4) > 0.3) continue;
      const body = st.place(role, `spare-far-${role}-${k}`, x, HZ + 4, 0.29, 0.46);
      g += body;
      if (body) k = tick(role);
    }
    return g;
  };
  const farAt = out.length;
  out += island('ia', ax, 336, 92, 0.42, 0.46, 3);
  const iaAt = out.length;
  out += island('ib', bx, 354, 118, 0.28, 0.62, 4);
  const islandAt = out.length;

  out += st.place('floating', 'f0', 540 + r.range(-30, 30), 396, 0.9, 0.12);
  out += st.place('floating', 'f1', 470 + r.range(-30, 30), 372, 0.7, 0.2);
  const waterAt = out.length;

  // ---- near banks: a broad one on the left, a small one on the right
  const topL = `C110,${n(by - 10)} 240,${n(by + 8)} 330,${n(by + 30)}C400,${n(by + 42)} 465,${n(by + 50)} 512,${n(by + 60)}`;
  const topR = `C760,${n(by + 4)} 715,${n(by + 20)} 680,${n(by + 44)}`;
  const bankL = `M-10,${H + 10}L-10,${n(by)}${topL}C534,${n(by + 68)} 552,${n(by + 88)} 560,${H + 10}Z`;
  const bankR = `M${W + 10},${H + 10}L${W + 10},${n(by + 10)}${topR}C660,${n(by + 58)} 650,${n(by + 76)} 646,${H + 10}Z`;
  const mud = st.tone()('#6a6046');
  out += `<g transform="translate(18 7)" opacity=".85">${path(bankL, mud)}</g><g transform="translate(-16 7)" opacity=".85">${path(bankR, mud)}</g>`;
  out += path(bankL, st.tone()('#3b402c')) + path(bankR, st.tone()('#3b402c'));
  out += line(`M-10,${n(by)}${topL}M${W + 10},${n(by + 10)}${topR}`, st.tone()('#77774e'), 2, 'opacity=".7"');

  // ---- before swamp plants existed: open water and bare mud, with pools and wet streaks on the banks and low bars far out
  if (!st.pool('canopy').length && !st.pool('understory').length && !st.pool('ground').length) {
    for (let i = 0; i < 4; i++) out += ell(90 + i * 190 + r.range(-60, 60), HZ + 9 + i * 3 + r.range(0, 8), r.range(50, 120), 2.6, st.tone(0.6)('#3f4a33'), 'opacity=".8"');
    let streaks = '';
    for (let i = 0; i < 6; i++) {
      const x = 30 + i * 62 + r.range(-18, 18);
      const y = leftY(x) + 12 + r.range(0, 26);
      const w = r.range(14, 48);
      out += ell(x, y, w, w * 0.13, st.tone()('#22271b')) + ell(x, y - 0.8, w * 0.9, w * 0.1, mix(L.skyLow, waterLow, 0.45));
      streaks += `M${n(x + r.range(-40, 10))},${n(y + r.range(8, 16))}h${n(r.range(30, 70))}`;
    }
    const px = 742 + r.range(-10, 10);
    out += ell(px, rightY(px) + 22, 30, 4, st.tone()('#22271b')) + ell(px, rightY(px) + 21.2, 27, 3, mix(L.skyLow, waterLow, 0.45));
    out += line(streaks, st.tone()('#77774e'), 1.3, 'opacity=".45"');
  }

  out += st.place('canopy', 'nr', 738 + r.range(-12, 12), by + 20, 0.96, 0.08);
  out += nearTree;
  // Sometimes a large animal stands on the left bank, where a small tree would otherwise be.
  const shadow = st.tone()('#16261f');
  const wx = 214 + r.range(-6, 6);
  const walker = st.peek('walker');
  const walking = st.place('walker', 'walker', wx, leftY(wx) + 5, 0.8, 0.02, { chance: 0.5 });
  if (walking) out += groundShadow(st, wx, leftY(wx) + 5, (PARTS[walker?.id ?? '']?.h ?? 90) * 0.4, shadow) + walking;
  else out += st.place('understory', 'nu1', 232 + r.range(-14, 14), by + 26, 0.92, 0.03);
  out += nearShrub + nearGround;
  for (let i = 0; i < 2; i++) {
    const x = 716 + i * 52 + r.range(-10, 10);
    out += st.place('ground', `gr${i}`, x, rightY(x) + 8, r.range(0.8, 1.1), 0);
  }

  // ---- a fallen log (only where there are trees to fall), with whatever crawls on it
  if (st.pool('canopy').length) {
    const lx = 128 + r.range(-14, 20);
    const ly = by + 22;
    const bark = st.tone()('#4b4133');
    let log = `<rect x="0" y="0" width="196" height="18" rx="9" fill="${bark}"/>`;
    log += line('M10,4.5h156', st.tone()('#7b6c52'), 2.2, 'opacity=".7"');
    log += line('M30,11h22M70,13h30M118,10h26', st.tone()('#2f281f'), 1.2, 'opacity=".6"');
    log += ell(190, 9, 5.5, 9, st.tone()('#93805d')) + ell(190, 9, 2.6, 4.8, st.tone()('#6c5c42'));
    out += `<g transform="translate(${n(lx)} ${n(ly)}) rotate(3)">${log}</g>`;
    out += st.place('crawler', 'log', lx + (walking ? 152 : 94), ly + (walking ? 10 : 7), 0.98, 0, { chance: 0.75, flip: false, rot: 3 });
  }

  // ---- a small animal on the bank beyond the log
  const cx = 368 + r.range(-8, 8);
  const critter = st.place('critter', 'critter', cx, leftY(cx) + 6, 0.85, 0, { chance: 0.75 });
  if (critter) out += groundShadow(st, cx, leftY(cx) + 6, 16, shadow) + critter;

  // ---- an animal at the water's edge, or afloat
  const shore = st.peek('shore');
  const sx = 492 + r.range(-8, 8);
  if (shore && PARTS[shore.id]?.afloat) out += st.place('shore', 'shore', sx + 80, Math.min(by + 46, 462), 0.92, 0, { chance: 0.9 });
  else out += st.place('shore', 'shore', sx, leftY(sx) + 5, 0.9, 0, { chance: 0.9, flip: false });

  // ---- spares on the near banks: on the broad left one, or (if small enough) on the right one, a little nearer than
  // the bank's edge or at it
  const onBank = (role: Role, s0: number, rightToo: boolean) => {
    for (let i = 0, k = spent(role); i < 60 && k < 3 && st.waiting(role); i++) {
      const right = rightToo && spare.chance(0.3);
      const x = right ? spare.range(690, W - 20) : spare.range(20, 500);
      const off = spare.range(0, 14);
      const y = (right ? rightY(x) : leftY(x)) + 5 + off;
      const s = s0 * (1 + off * 0.008);
      const b = nextBox(role, x, y, s);
      if (b[0] < 2 || b[2] > (right ? W - 2 : 520) || (right && b[0] < 672) || y > H - 32 || !room(b)) continue;
      const body = st.place(role, `spare-${role}-${k}`, x, y, s, 0);
      if (body) out += groundShadow(st, x, y, (b[2] - b[0]) * 0.3, shadow) + body;
      if (body) k = tick(role);
    }
  };
  onBank('walker', 0.8, false);
  // on either bank (the right one facing the water), or afloat in the open water between and beyond them: drawn
  // behind the banks, clear of the other animals, and not mostly hidden by the plants in front
  let afloatSpare = '';
  for (let i = 0, k = spent('shore'); i < 60 && k < 3 && st.waiting('shore'); i++) {
    const def = PARTS[st.peek('shore')!.id]!;
    const right = spare.chance(0.4);
    let x: number, y: number, s: number;
    if (def.afloat) {
      y = spare.range(HZ + 72, Math.min(by + 46, 462));
      s = (0.92 * (y - HZ)) / (Math.min(by + 46, 462) - HZ);
      x = spare.range(60, 640);
    } else {
      x = right ? spare.range(690, W - 20) : spare.range(20, 520);
      const off = spare.range(0, 14);
      y = (right ? rightY(x) : leftY(x)) + 5 + off;
      s = 0.9 * (1 + off * 0.008);
    }
    const b = nextBox('shore', x, y, s);
    // afloat: on open water, and not under the large lily pads drawn next
    const wet = !def.afloat || (y < leftY(b[0]) - 3 && (b[2] < 646 || y < rightY(b[2]) - 3) && (b[2] < 500 || b[0] > 700 || b[3] < 395));
    const onRight = !def.afloat && right;
    if (b[0] < (onRight ? 672 : 2) || b[2] > (def.afloat || onRight ? W - 2 : 540) || y > H - 32 || !wet) continue;
    if (def.afloat ? !room(b, true) || hidden(b, y) > 0.4 : !room(b)) continue;
    const body = st.place('shore', `spare-shore-${k}`, x, y, s, def.afloat ? (0.92 - s) * 0.5 : 0, { flip: onRight ? true : undefined });
    if (def.afloat) afloatSpare += body;
    else out += body;
    if (body) k = tick('shore');
  }
  onBank('critter', 0.85, true);
  onBank('crawler', 0.9, true);
  // Very large animals, and walkers and animals of the shore still without room, stand on the open shore of an island
  // in front of its trees, drawn just after that island and not mostly hidden by what stands in front; very large
  // animals and walkers then on the far shore behind the islands.
  let isleA = '';
  let isleB = '';
  const onIslands = (role: Role) => {
    for (let i = 0, k = spent(role); i < 60 && k < 3 && st.waiting(role); i++) {
      const onA = spare.chance(0.5);
      const [cx, cy, half, depth, s] = onA ? [ax, 336, 92, 0.42, role === 'giant' ? 0.34 : 0.4] : [bx, 354, 118, 0.28, role === 'giant' ? 0.42 : 0.5];
      const w = half * (1.3 - level * 0.55);
      const x = cx + spare.range(-0.7, 0.7) * w;
      const y = cy + 2;
      const b = nextBox(role, x, y, s);
      if (b[0] < cx - w * 0.95 || b[2] > cx + w * 0.95 || !room(b) || hidden(b, y) > 0.3) continue;
      const body = st.place(role, `spare-isle-${role}-${k}`, x, y, s, depth);
      if (onA) isleA += body;
      else isleB += body;
      if (body) k = tick(role);
    }
  };
  onIslands('giant');
  const far = farShore('giant');
  onIslands('walker');
  onIslands('shore');
  const far2 = farShore('walker');
  if (afloatSpare) out = out.slice(0, waterAt) + afloatSpare + out.slice(waterAt);
  if (isleB) out = out.slice(0, islandAt) + isleB + out.slice(islandAt);
  if (isleA) out = out.slice(0, iaAt) + isleA + out.slice(iaAt);
  if (far || far2) out = out.slice(0, farAt) + far + far2 + out.slice(farAt);

  out += st.place('floating', 'f2', 600 + r.range(-20, 20), 418, 1.2, 0.03);

  out += st.place('flyer', 'fly2', 330 + r.range(-50, 50), 232 + r.range(-20, 20), 0.42, 0.3, { chance: 0.6, rot: r.range(-25, 25) });
  out += st.place('flyer', 'fly1', 520 + r.range(-45, 45), 178 + r.range(-25, 25), 0.95, 0, { chance: 0.9, rot: r.range(-28, -8), flip: false });
  // flyers recorded nearby that the two slots could not take
  for (let i = 0, k = spent('flyer'); i < 60 && k < 3 && st.waiting('flyer'); i++) {
    const x = spare.range(60, W - 60);
    const y = spare.range(50, 230);
    const s = spare.range(0.4, 0.75);
    const b = nextBox('flyer', x, y, s);
    if (b[1] < 6 || b[3] > HZ - 30 || !room(b, true)) continue;
    const body = st.place('flyer', `spare-fly-${k}`, x, y, s, (0.75 - s) * 0.8, { rot: spare.range(-24, 10) });
    out += body;
    if (body) k = tick('flyer');
  }

  // ---- dark foreground plants frame the view
  out += st.place('ground', 'fg1', 30, H + 12, 1.9, 0, { dark: 0.4 });
  out += st.place('ground', 'fg2', W - 26, H + 12, 1.9, 0, { dark: 0.4 });
  return out;
}
