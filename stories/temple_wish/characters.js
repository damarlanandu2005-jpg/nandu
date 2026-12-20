// upload/rig.js
var clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
var lerp = (a, b, t) => a + (b - a) * t;
var ease = (u) => {
  u = clamp(u);
  return u * u * (3 - 2 * u);
};
var BONES = [
  ["root", null, [0, 0]],
  ["hips", "root", [0, -560]],
  ["chest", "hips", [0, -1050]],
  ["neck", "chest", [0, -1290]],
  ["head", "neck", [0, -1648]],
  ["shoulderL", "chest", [-305, -1150]],
  ["elbowL", "shoulderL", [-362, -938]],
  ["wristL", "elbowL", [-430, -722]],
  ["handL", "wristL", [-456, -644]],
  ["shoulderR", "chest", [318, -1140]],
  ["elbowR", "shoulderR", [352, -928]],
  ["wristR", "elbowR", [392, -712]],
  ["handR", "wristR", [406, -630]],
  ["hipL", "hips", [-122, -560]],
  ["kneeL", "hipL", [-122, -320]],
  ["footL", "kneeL", [-122, -78]],
  ["hipR", "hips", [122, -560]],
  ["kneeR", "hipR", [122, -320]],
  ["footR", "kneeR", [122, -78]]
];
var LEN = { upper: 224, fore: 226, hand: 82, thigh: 242, shin: 242 };
var REST = Object.fromEntries(BONES.map(([n, , p]) => [n, p]));
function ik(a, b, l1, l2, bend) {
  let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1e-3;
  const ux = dx / d, uy = dy / d;
  const stretch = Math.min(1.12, Math.max(1, d / (l1 + l2)));
  l1 *= stretch;
  l2 *= stretch;
  d = clamp(d, Math.abs(l1 - l2) + 1, l1 + l2 - 0.5);
  const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  return [[a[0] + ux * x - uy * h * bend, a[1] + uy * x + ux * h * bend], [a[0] + ux * d, a[1] + uy * d]];
}
var rest = (o = {}) => ({
  dx: 0,
  dy: 0,
  sit: 0,
  lean: 0,
  tilt: 0,
  nod: 0,
  yaw: 0,
  back: false,
  squash: 0,
  wL: [...REST.wristL],
  wR: [...REST.wristR],
  bendL: 1,
  bendR: -1,
  gL: "rest",
  gR: "rest",
  fL: [...REST.footL],
  fR: [...REST.footR],
  kL: 1,
  kR: -1,
  face: "smile",
  talk: 0,
  blink: 0,
  px: 0,
  py: 0,
  prop: null,
  propHand: "R",
  crouch: 0,
  under: null,
  over: null,
  ...o
});
var isSide = (p) => Math.abs(p.yaw) > 0.85 && !p.back;
function solve(p0) {
  let p = p0;
  const side = isSide(p), dir = Math.sign(p.yaw) || 1;
  if (side) {
    const near = dir > 0 ? "L" : "R", far = dir > 0 ? "R" : "L";
    const busy = (S) => Math.hypot(p["w" + S][0] - REST["wrist" + S][0], p["w" + S][1] - REST["wrist" + S][1]) + (p["g" + S] !== "rest" ? 300 : 0);
    if (busy(far) > busy(near) + 120) {
      const to = (S, from) => [REST["wrist" + S][0] + p["w" + from][0] - REST["wrist" + from][0], REST["wrist" + S][1] + p["w" + from][1] - REST["wrist" + from][1]];
      p = { ...p, ["w" + near]: to(near, far), ["w" + far]: to(far, near), ["g" + near]: p["g" + far], ["g" + far]: p["g" + near], ["bend" + near]: p["bend" + far], ["bend" + far]: p["bend" + near], propHand: p.propHand === far ? near : p.propHand };
    }
  }
  const drop = p.sit * 120;
  const hips = [p.dx, REST.hips[1] + p.dy + drop];
  const spin = (q) => {
    const x = q[0], y = q[1] - REST.hips[1], c = Math.cos(p.lean), s2 = Math.sin(p.lean);
    return [hips[0] + x * c - y * s2, hips[1] + x * s2 + y * c];
  };
  const narrow = side ? 0.18 : 1 - 0.22 * Math.abs(p.yaw);
  const J = { root: [p.dx, 0], hips, chest: spin(REST.chest), neck: spin(REST.neck) };
  const a = p.lean + p.tilt;
  J.pose = p;
  J.main = p.gL === "grip" && p.gR !== "grip" ? "handL" : "handR";
  J.head = [J.neck[0] + Math.sin(a) * 358 + p.yaw * 20, J.neck[1] - Math.cos(a) * 358 + p.nod];
  for (const S of ["L", "R"]) {
    const mid = (x) => side ? x * 0.16 - dir * 25 : x;
    const sh = spin([mid(REST["shoulder" + S][0] * (side ? 1 : narrow) + p.yaw * 25), REST["shoulder" + S][1]]);
    const t = p["w" + S], rw = REST["wrist" + S], target = [(side ? mid(rw[0]) + (t[0] - rw[0]) * 1.3 : t[0] * (1 - 0.1 * Math.abs(p.yaw))) + p.dx + Math.sin(p.lean) * 420, t[1] + p.dy + drop];
    if (side) {
      const high = clamp((sh[1] + 120 - target[1]) / 300), fwd = dir * (target[0] - p.dx);
      if (high > 0) target[0] = p.dx + dir * Math.max(fwd, lerp(fwd, 560, high));
    }
    const [el, wr] = ik(sh, target, LEN.upper, LEN.fore, p["bend" + S]);
    const ang = Math.atan2(wr[1] - el[1], wr[0] - el[0]);
    Object.assign(J, { ["shoulder" + S]: sh, ["elbow" + S]: el, ["wrist" + S]: wr, ["hand" + S]: [wr[0] + Math.cos(ang) * LEN.hand, wr[1] + Math.sin(ang) * LEN.hand] });
    const hip = [hips[0] + REST["hip" + S][0] * narrow, hips[1]];
    const [kn, ft] = ik(hip, [p["f" + S][0] * narrow + p.dx * 0, p["f" + S][1]], LEN.thigh, LEN.shin, (side ? -dir : p["k" + S]) * (0.35 + p.sit + p.crouch));
    Object.assign(J, { ["hip" + S]: hip, ["knee" + S]: kn, ["foot" + S]: ft });
  }
  return J;
}
function drawBones(c, p) {
  const J = solve(p);
  c.save();
  c.lineCap = "round";
  for (const [n, par] of BONES) if (par) {
    c.strokeStyle = "#00d0ff";
    c.lineWidth = 16;
    c.beginPath();
    c.moveTo(...J[par]);
    c.lineTo(...J[n]);
    c.stroke();
  }
  for (const [n] of BONES) {
    c.fillStyle = "#ffee00";
    c.strokeStyle = "#000";
    c.lineWidth = 8;
    c.beginPath();
    c.arc(...J[n], 26, 0, Math.PI * 2);
    c.fill();
    c.stroke();
  }
  c.restore();
}
function anchors(p) {
  const J = solve(p);
  return { head: J.head, crown: [J.head[0], J.head[1] - 380], cheek: [J.head[0] + 300, J.head[1] + 60], shoulderL: J.shoulderL, shoulderR: J.shoulderR, chest: J.chest, handL: J.handL, handR: J.handR, ground: [p.dx, 0] };
}
function reach(p, S, [x, y], gesture = "open") {
  const J = solve(p), sh = J["shoulder" + S], d = Math.hypot(x - sh[0], y - sh[1]) || 1;
  const w = [x - (x - sh[0]) / d * LEN.hand, y - (y - sh[1]) / d * LEN.hand];
  const t = [(w[0] - p.dx - Math.sin(p.lean) * 420) / (isSide(p) ? 1 : 1 - 0.1 * Math.abs(p.yaw)), w[1] - p.dy - p.sit * 120];
  if (isSide(p)) {
    const rw = REST["wrist" + S], mid = rw[0] * 0.16 - (Math.sign(p.yaw) || 1) * 25;
    t[0] = rw[0] + (w[0] - p.dx - Math.sin(p.lean) * 420 - mid) / 1.3;
  }
  return { ...p, ["w" + S]: t, ["g" + S]: gesture };
}

// upload/profile.js
var INK = "#1c1218";
var TAU = Math.PI * 2;
var fill = (c, f, col, lw = 15) => {
  c.beginPath();
  f(c);
  c.closePath();
  c.fillStyle = col;
  c.fill();
  if (lw) {
    c.strokeStyle = INK;
    c.lineWidth = lw;
    c.stroke();
  }
};
function shaded(c, f, col, [x, y, w, h], flip, lw = 15, shade = "rgba(70,10,60,.26)") {
  c.beginPath();
  f(c);
  c.closePath();
  c.fillStyle = col;
  c.fill();
  c.save();
  c.beginPath();
  f(c);
  c.closePath();
  c.clip();
  c.fillStyle = shade;
  c.beginPath();
  c.rect(x - w, y - h, w * 3, h * 3);
  c.ellipse(x + w * (flip ? 0.62 : 0.38), y + h * 0.34, w * 0.62, h * 0.62, 0, 0, TAU);
  c.fill("evenodd");
  c.restore();
  c.beginPath();
  f(c);
  c.closePath();
  c.strokeStyle = INK;
  c.lineWidth = lw;
  c.stroke();
}
var hairFill = (c) => {
  const g = c.createLinearGradient(0, -950, 0, -150);
  g.addColorStop(0, "#2b211d");
  g.addColorStop(1, "#130d0a");
  return g;
};
var streak = (c, col, lw, f) => {
  c.beginPath();
  f(c);
  c.strokeStyle = col;
  c.lineWidth = lw;
  c.lineCap = "round";
  c.stroke();
};
var face = (c) => {
  c.moveTo(-20, -800);
  c.bezierCurveTo(210, -815, 335, -660, 338, -470);
  c.bezierCurveTo(372, -300, 335, -90, 230, -20);
  c.bezierCurveTo(150, 34, -40, 46, -150, -10);
  c.bezierCurveTo(-310, -80, -385, -270, -380, -440);
  c.bezierCurveTo(-372, -660, -220, -795, -20, -800);
};
function ear(c, skin, x, y, flip) {
  shaded(c, (k) => k.ellipse(x, y, 68, 96, -0.08, 0, TAU), skin, [x - 68, y - 96, 136, 192], flip, 14);
  streak(c, "rgba(90,35,35,.5)", 13, (k) => {
    k.moveTo(x + 22, y - 48);
    k.bezierCurveTo(x - 38, y - 60, x - 42, y + 18, x - 2, y + 26);
    k.quadraticCurveTo(x + 24, y + 30, x + 12, y + 52);
  });
}
function spike(c, [bx, by], [tx, ty], w, bend) {
  const dx = tx - bx, dy = ty - by, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
  fill(c, (k) => {
    k.moveTo(bx + nx * w, by + ny * w);
    k.quadraticCurveTo(bx + dx * 0.5 + nx * (w * 0.55 + bend), by + dy * 0.5 + ny * (w * 0.55 + bend), tx, ty);
    k.quadraticCurveTo(bx + dx * 0.5 - nx * (w * 0.55 - bend), by + dy * 0.5 - ny * (w * 0.55 - bend), bx - nx * w, by - ny * w);
  }, hairFill(c), 14);
  streak(c, "#7a5233", 17, (k) => {
    k.moveTo(bx + dx * 0.2, by + dy * 0.2);
    k.quadraticCurveTo(bx + dx * 0.5 + nx * bend, by + dy * 0.5 + ny * bend, bx + dx * 0.8, by + dy * 0.8);
  });
}
function maniHair(c) {
  for (const [b, t, w, bend] of [[[230, -720], [350, -985], 80, 26], [[110, -770], [150, -1130], 92, 22], [[-30, -790], [-90, -1165], 96, 22], [[-170, -760], [-320, -1085], 94, 20], [[-270, -680], [-478, -910], 86, 16], [[-320, -560], [-502, -668], 66, 8]]) spike(c, b, t, w, bend);
  const cap = (k) => {
    k.moveTo(300, -668);
    k.bezierCurveTo(270, -795, 120, -852, -40, -850);
    k.bezierCurveTo(-270, -840, -420, -660, -412, -440);
    k.bezierCurveTo(-408, -310, -360, -200, -292, -142);
    k.quadraticCurveTo(-235, -215, -170, -255);
    k.bezierCurveTo(-175, -360, -190, -470, -110, -520);
    k.quadraticCurveTo(-25, -560, 38, -500);
    k.lineTo(52, -400);
    k.quadraticCurveTo(92, -470, 100, -590);
    k.quadraticCurveTo(180, -700, 300, -668);
  };
  fill(c, cap, hairFill(c), 15);
  streak(c, "#43302a", 14, (k) => {
    k.moveTo(180, -760);
    k.quadraticCurveTo(-130, -790, -300, -590);
  });
  streak(c, "#43302a", 12, (k) => {
    k.moveTo(-60, -690);
    k.quadraticCurveTo(-230, -620, -310, -440);
  });
}
function pushpaHair(c) {
  const bun = (k) => k.ellipse(-235, -850, 215, 180, -0.32, 0, TAU);
  fill(c, bun, hairFill(c), 15);
  const cap = (k) => {
    k.moveTo(298, -665);
    k.bezierCurveTo(262, -790, 115, -845, -50, -842);
    k.bezierCurveTo(-290, -830, -430, -650, -418, -430);
    k.bezierCurveTo(-410, -270, -350, -150, -255, -95);
    k.quadraticCurveTo(-180, -170, -150, -265);
    k.bezierCurveTo(-150, -390, -140, -480, -45, -520);
    k.bezierCurveTo(40, -560, 120, -700, 298, -665);
  };
  fill(c, cap, hairFill(c), 15);
  streak(c, "#43302a", 13, (k) => {
    k.moveTo(270, -655);
    k.bezierCurveTo(120, -700, -40, -620, -120, -500);
  });
  streak(c, "#43302a", 12, (k) => {
    k.moveTo(190, -755);
    k.bezierCurveTo(-40, -780, -240, -650, -300, -440);
  });
  streak(c, "#43302a", 11, (k) => {
    k.moveTo(-60, -810);
    k.bezierCurveTo(-270, -740, -370, -560, -350, -330);
  });
  for (let i = 0; i < 7; i++) {
    const a = -2.75 + i * 0.38;
    const x = -235 + Math.cos(a) * 180, y = -850 + Math.sin(a) * 148;
    c.beginPath();
    c.arc(x, y, 33, 0, TAU);
    c.fillStyle = "#ffffff";
    c.fill();
  }
}
function sideHair(c, col) {
  const cap = (k) => {
    k.moveTo(318, -655);
    k.bezierCurveTo(300, -840, 90, -885, -90, -850);
    k.bezierCurveTo(-330, -800, -440, -610, -410, -400);
    k.bezierCurveTo(-395, -290, -345, -215, -285, -185);
    k.quadraticCurveTo(-170, -260, -150, -360);
    k.bezierCurveTo(-150, -470, -80, -530, 30, -520);
    k.lineTo(48, -420);
    k.quadraticCurveTo(85, -500, 95, -590);
    k.quadraticCurveTo(200, -690, 318, -655);
  };
  fill(c, cap, col, 15);
  for (const [a, b] of [[-760, -690], [-690, -600], [-600, -500]]) streak(c, "#4c3626", 15, (k) => {
    k.moveTo(240, a + 40);
    k.quadraticCurveTo(-60, a - 60, -330, b + 110);
  });
}
function curlHair(c, col) {
  const ball = (x, y, r = 108) => shaded(c, (k) => k.arc(x, y, r, 0, TAU), col, [x - r, y - r, r * 2, r * 2], false, 11);
  for (const [x, y] of [[-330, -330], [-390, -480], [-345, -640], [-240, -760], [-95, -830], [70, -835], [210, -765], [285, -660]]) ball(x, y);
  shaded(c, (k) => k.ellipse(-60, -720, 290, 140, -0.08, 0, TAU), col, [-350, -860, 580, 280], false, 11);
}
function greyBun(c, col) {
  const cap = (k) => {
    k.moveTo(298, -665);
    k.bezierCurveTo(262, -790, 115, -845, -50, -842);
    k.bezierCurveTo(-290, -830, -430, -650, -418, -430);
    k.bezierCurveTo(-410, -270, -350, -150, -255, -95);
    k.quadraticCurveTo(-180, -170, -150, -265);
    k.bezierCurveTo(-150, -390, -140, -480, -45, -520);
    k.bezierCurveTo(40, -560, 120, -700, 298, -665);
  };
  fill(c, cap, col, 15);
  shaded(c, (k) => k.ellipse(-110, -830, 300, 130, -0.2, 0, TAU), col, [-410, -960, 600, 260], false, 11);
  shaded(c, (k) => k.ellipse(-150, -980, 140, 105, -0.2, 0, TAU), col, [-290, -1085, 280, 210], false, 13);
  for (const x of [-290, -180, -70, 40]) streak(c, "#e4e8ec", 11, (k) => {
    k.moveTo(x, -900);
    k.quadraticCurveTo(x + 60, -830, x + 20, -740);
  });
}
function drawProfile(c, { sp, skin, p, e, flip, eye: eye2, mouth: mouth2, blush: blush2 }) {
  const girl = !!sp.lashes, col = sp.hairC ?? "#241915";
  shaded(c, face, skin, [-385, -815, 740, 850], flip, 16);
  c.save();
  c.translate(100, -265);
  blush2(c, 0, 0, sp, e);
  c.restore();
  if (sp.hair === "bun") pushpaHair(c);
  else if (sp.hair === "silverbun") greyBun(c, col);
  else if (sp.hair === "side") sideHair(c, hairFill(c));
  else if (sp.hair === "curls") curlHair(c, col);
  else maniHair(c);
  ear(c, skin, -62, -380, flip);
  if (sp.earring) {
    c.beginPath();
    c.arc(-58, -262, 30, 0, TAU);
    c.fillStyle = "#eab654";
    c.fill();
    c.lineWidth = 10;
    c.strokeStyle = INK;
    c.stroke();
  }
  c.save();
  c.translate(205, -468);
  c.scale(0.78, 1);
  eye2(c, 0, 0, e, p, { ...sp, skin }, 1);
  c.restore();
  const up = e.up ?? 0, tilt = (e.brow ?? 0) * 36;
  streak(c, "#1c110b", girl ? 26 : 34, (k) => {
    k.moveTo(135, -598 - up + tilt);
    k.quadraticCurveTo(215, -636 - up, 290, -600 - up - tilt);
  });
  if (sp.mark === "bottu") {
    c.beginPath();
    c.ellipse(312, -610, 19, 29, 0.2, 0, TAU);
    c.fillStyle = "#c62a2c";
    c.fill();
  }
  if (sp.glass) {
    streak(c, sp.frame ?? "#8a5530", 20, (k) => k.ellipse(215, -468, 92, 112, 0, 0, TAU));
    streak(c, sp.frame ?? "#8a5530", 16, (k) => {
      k.moveTo(125, -480);
      k.quadraticCurveTo(40, -500, -50, -420);
    });
  }
  const [nw, nh] = girl ? [46, 38] : [58, 48];
  shaded(c, (k) => k.ellipse(342, -320, nw, nh, 0.12, 0, TAU), skin, [342 - nw, -320 - nh, nw * 2, nh * 2], flip, 13);
  c.save();
  c.translate(225, -135);
  c.scale(0.72, 1);
  mouth2(c, 0, 0, e, p, sp);
  c.restore();
  if (sp.stache) fill(c, (k) => {
    k.moveTo(342, -235);
    k.bezierCurveTo(300, -285, 190, -270, 130, -170);
    k.bezierCurveTo(210, -205, 290, -190, 345, -200);
  }, "#2a1d17", 9);
  if (e.sweat) fill(c, (k) => {
    k.moveTo(-10, -790);
    k.quadraticCurveTo(42, -690, -10, -676);
    k.quadraticCurveTo(-62, -690, -10, -790);
  }, "#98dcff", 11);
}

// upload/traced.js
var TAU2 = Math.PI * 2;
var place = (c, mx, my, k, f) => {
  c.save();
  c.translate(16 - mx, -108 - my);
  c.scale(k, k);
  f();
  c.restore();
};
var stroke = (c, col, lw, f) => {
  c.beginPath();
  f(c);
  c.strokeStyle = col;
  c.lineWidth = lw;
  c.stroke();
};
var K = 1.299;
function traced({ part: part2, INK: INK3 }) {
  const solid = (c, col, f, box, o = {}) => part2(c, col, f, box, { lw: 10, ...o });
  const dot = (c, x, y, r, fill2, lw = 0) => {
    c.beginPath();
    c.arc(x, y, r, 0, TAU2);
    c.fillStyle = fill2;
    c.fill();
    if (lw) {
      c.strokeStyle = INK3;
      c.lineWidth = lw;
      c.stroke();
    }
  };
  const oval2 = (c, col, x, y, rx, ry, lw = 10) => solid(c, col, (k) => k.ellipse(x, y, rx, ry, 0, 0, TAU2), [x - rx, y - ry, rx * 2, ry * 2], { lw });
  const shine = (c, x, y, rx, ry, rot = -0.5, a = 0.4) => {
    c.save();
    c.globalAlpha = a;
    c.fillStyle = "#fff";
    c.beginPath();
    c.ellipse(x, y, rx, ry, rot, 0, TAU2);
    c.fill();
    c.restore();
  };
  return {
    // Mani: the owner's sheet shape as ONE crown (no loose triangles, no gap or band under the spikes)
    spikes: { front(c, col, back = false) {
      c.save();
      c.translate(-596, -837);
      solid(c, col, (k) => {
        k.moveTo(250, 700);
        k.bezierCurveTo(236, 640, 225, 580, 155, 540);
        k.lineTo(200, 282);
        k.lineTo(268, 398);
        k.lineTo(357, 142);
        k.lineTo(419, 314);
        k.lineTo(534, 75);
        k.lineTo(568, 282);
        k.lineTo(697, 46);
        k.lineTo(717, 305);
        k.lineTo(880, 92);
        k.lineTo(862, 360);
        k.lineTo(1022, 212);
        k.lineTo(972, 474);
        k.lineTo(1112, 400);
        k.lineTo(1075, 538);
        if (back) {
          k.bezierCurveTo(1e3, 640, 985, 760, 972, 760);
          k.bezierCurveTo(985, 997, 800, 1127, 596, 1127);
          k.bezierCurveTo(396, 1127, 226, 997, 220, 760);
          k.closePath();
          return;
        }
        k.quadraticCurveTo(1010, 545, 996, 600);
        k.quadraticCurveTo(1004, 670, 992, 740);
        k.bezierCurveTo(970, 620, 900, 540, 800, 535);
        k.quadraticCurveTo(700, 525, 620, 540);
        k.quadraticCurveTo(480, 520, 360, 565);
        k.bezierCurveTo(300, 600, 270, 660, 250, 700);
      }, [155, 46, 957, back ? 1130 : 700], { lw: 12 });
      if (!back) solid(c, "#150d0c", (k) => {
        k.moveTo(232, 735);
        k.bezierCurveTo(230, 640, 250, 590, 300, 560);
        k.lineTo(455, 540);
      }, [230, 530, 270, 205], { lw: 12 });
      for (const [a, b, d, e] of [[268, 398, 310, 471], [419, 314, 447, 394], [568, 282, 581, 365], [717, 305, 723, 389], [862, 360, 856, 444], [972, 474, 956, 557]]) stroke(c, INK3, 11, (k) => {
        k.moveTo(a, b);
        k.lineTo(d, e);
      });
      for (const [x, y, dx, dy, ex, ey] of [[344, 195, 0, 90, 14, 180], [521, 128, -30, 95, -37, 205], [684, 100, -40, 90, -63, 214], [868, 145, -65, 80, -112, 188], [1010, 265, -80, 50, -132, 124]]) stroke(c, "#7a5232", 18, (k) => {
        k.moveTo(x, y);
        k.quadraticCurveTo(x + dx, y + dy, x + ex, y + ey);
      });
      c.restore();
    } },
    // Pushpa
    bun: {
      behind(c, col, skin) {
        place(c, 603, 689, K, () => solid(c, skin, (k) => {
          k.moveTo(175, 560);
          k.bezierCurveTo(180, 330, 330, 215, 465, 215);
          k.bezierCurveTo(610, 215, 750, 330, 755, 560);
        }, [175, 215, 580, 400]));
      },
      front(c, col) {
        place(c, 603, 689, K, () => {
          solid(c, col, (k) => {
            k.moveTo(160, 610);
            k.bezierCurveTo(175, 420, 290, 295, 430, 265);
            k.lineTo(476, 298);
            k.bezierCurveTo(360, 345, 230, 450, 173, 575);
          }, [160, 265, 316, 345]);
          solid(c, col, (k) => {
            k.moveTo(476, 298);
            k.lineTo(530, 266);
            k.bezierCurveTo(660, 300, 765, 440, 760, 640);
            k.bezierCurveTo(720, 480, 600, 360, 476, 298);
          }, [476, 265, 290, 375]);
          oval2(c, col, 483, 165, 165, 128);
          shine(c, 415, 100, 32, 13);
          for (const [x, y] of [[347, 98], [393, 86], [440, 75], [487, 64], [532, 79], [578, 95], [623, 110]]) dot(c, x, y, 21, "#fff");
        });
      }
    },
    // Amma
    silverbun: {
      behind(c, col, skin) {
        place(c, 655, 685, K, () => solid(c, skin, (k) => {
          k.moveTo(205, 560);
          k.bezierCurveTo(210, 350, 360, 275, 495, 275);
          k.bezierCurveTo(650, 275, 775, 380, 780, 560);
        }, [205, 275, 575, 340]));
      },
      front(c, col) {
        place(c, 655, 685, K, () => {
          solid(c, col, (k) => {
            k.moveTo(198, 618);
            k.bezierCurveTo(205, 450, 270, 360, 345, 320);
            k.lineTo(420, 320);
            k.bezierCurveTo(330, 390, 250, 470, 212, 575);
          }, [198, 320, 222, 298]);
          solid(c, col, (k) => {
            k.moveTo(600, 345);
            k.lineTo(670, 320);
            k.bezierCurveTo(770, 380, 812, 500, 800, 645);
            k.bezierCurveTo(765, 520, 690, 420, 600, 345);
          }, [600, 320, 212, 325]);
          oval2(c, col, 517, 262, 289, 138, 8);
          shine(c, 385, 195, 55, 15);
          for (const x of [292, 398, 503, 608, 715]) stroke(c, "#e4e8ec", 9, (k) => {
            const y = 155 + (x - 292) * 0.05;
            k.moveTo(x, y);
            k.quadraticCurveTo(x + 55, y + 75, x + 10, y + 172);
          });
          oval2(c, col, 523, 137, 135, 100);
          shine(c, 470, 80, 28, 11);
        });
      }
    },
    // Nanna
    side: {
      front(c, col) {
        place(c, 640, 530, K, () => {
          solid(c, col, (k) => {
            k.moveTo(190, 400);
            k.bezierCurveTo(172, 310, 180, 190, 300, 100);
            k.bezierCurveTo(370, 48, 450, 35, 510, 35);
            k.bezierCurveTo(640, 35, 750, 90, 800, 165);
            k.bezierCurveTo(832, 220, 828, 350, 808, 420);
            k.quadraticCurveTo(800, 450, 786, 458);
            k.bezierCurveTo(748, 362, 680, 285, 560, 264);
            k.bezierCurveTo(440, 252, 375, 325, 346, 415);
            k.bezierCurveTo(332, 365, 300, 332, 268, 332);
            k.bezierCurveTo(228, 335, 208, 372, 190, 400);
          }, [180, 35, 650, 420]);
          stroke(c, "#170e10", 9, (k) => {
            k.moveTo(215, 225);
            k.bezierCurveTo(300, 172, 420, 135, 520, 128);
            k.bezierCurveTo(640, 125, 720, 165, 782, 232);
          });
          for (const [a, b, d, e, f, g] of [[265, 295, 330, 180, 468, 105], [362, 310, 450, 180, 603, 112], [480, 268, 580, 178, 715, 163], [575, 272, 650, 228, 770, 263]]) stroke(c, "#4c3626", 13, (k) => {
            k.moveTo(a, b);
            k.quadraticCurveTo(d, e, f, g);
          });
        });
      },
      stache(c) {
        place(c, 640, 530, K, () => solid(c, "#2a1d17", (k) => {
          k.moveTo(325, 658);
          k.bezierCurveTo(360, 590, 430, 578, 482, 618);
          k.bezierCurveTo(535, 578, 605, 595, 634, 672);
          k.bezierCurveTo(590, 640, 540, 628, 482, 637);
          k.bezierCurveTo(420, 625, 370, 632, 325, 658);
        }, [325, 590, 310, 82], { lw: 8 }));
      }
    },
    // Vijay
    curls: { front(c, col) {
      place(c, 578, 677, K, () => {
        solid(c, col, (k) => {
          k.moveTo(151, 530);
          k.bezierCurveTo(140, 300, 250, 170, 440, 160);
          k.bezierCurveTo(640, 165, 750, 300, 718, 452);
          k.bezierCurveTo(640, 372, 540, 330, 436, 311);
          k.bezierCurveTo(340, 372, 240, 450, 151, 530);
        }, [150, 160, 590, 370]);
        for (const [x, y] of [[159, 392], [186, 299], [241, 217], [319, 160], [414, 133], [513, 138], [604, 175], [676, 242], [724, 327], [741, 424]]) {
          oval2(c, col, x, y, 99, 99, 8);
          shine(c, x - 38, y - 46, 22, 11);
        }
        oval2(c, col, 461, 184, 231, 116, 8);
        shine(c, 367, 120, 48, 14);
      });
    } }
  };
}

// upload/draw.js
var expr = (f) => typeof f === "object" && f ? f : EXPR[f] ?? EXPR.smile;
var INK2 = "#1c1218";
var TAU3 = Math.PI * 2;
var LW = 15;
var trace = (c, f) => {
  c.beginPath();
  f(c);
};
function shape(c, fill2, f, lw = LW, ink = INK2) {
  trace(c, f);
  c.closePath();
  c.fillStyle = fill2;
  c.fill();
  if (lw) {
    c.strokeStyle = ink;
    c.lineWidth = lw;
    c.stroke();
  }
}
var line = (c, col, lw, f) => {
  trace(c, f);
  c.strokeStyle = col;
  c.lineWidth = lw;
  c.stroke();
};
var oval = (c, x, y, rx, ry, fill2, lw = 0, rot = 0, ink = INK2) => shape(c, fill2, (k) => k.ellipse(x, y, rx, ry, rot, 0, TAU3), lw, ink);
var rrect = (x, y, w, h, r) => (c) => c.roundRect(x, y, w, h, r);
function part(c, base, f, [x, y, w, h], { lw = LW, gloss = false, shade = "rgba(70,10,60,.27)", deco } = {}) {
  trace(c, f);
  c.closePath();
  c.fillStyle = base;
  c.fill();
  c.save();
  trace(c, f);
  c.closePath();
  c.clip();
  deco?.(c);
  c.fillStyle = shade;
  c.beginPath();
  c.rect(x - w, y - h, w * 3, h * 3);
  c.ellipse(x + w * 0.37, y + h * 0.33, w * 0.6, h * 0.6, 0, 0, TAU3);
  c.fill("evenodd");
  c.restore();
  if (gloss) {
    c.save();
    c.globalAlpha = 0.28;
    oval(c, x + w * 0.27, y + h * 0.2, w * 0.1, h * 0.055, "#fff", 0, -0.5);
    c.restore();
  }
  if (lw) {
    trace(c, f);
    c.closePath();
    c.strokeStyle = INK2;
    c.lineWidth = lw;
    c.stroke();
  }
}
var darker = (hex, k = 0.72) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * k).toString(16).padStart(2, "0")).join("");
function weaveLines(c, x, y, w, h) {
  c.lineWidth = 3;
  for (const [col, ox] of [["rgba(0,0,0,.07)", 0], ["rgba(255,255,255,.07)", 8]]) {
    c.strokeStyle = col;
    c.beginPath();
    for (let v = y + ox; v < y + h; v += 16) {
      c.moveTo(x, v);
      c.lineTo(x + w, v);
    }
    for (let u = x + ox; u < x + w; u += 16) {
      c.moveTo(u, y);
      c.lineTo(u, y + h);
    }
    c.stroke();
  }
}
function capsule(c, a, b, r0, r1, col, weave) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  c.save();
  c.translate(...a);
  c.rotate(ang);
  const f = (k) => {
    k.arc(0, 0, r0, Math.PI / 2, -Math.PI / 2);
    k.arc(L, 0, r1, -Math.PI / 2, Math.PI / 2);
  };
  part(c, col, f, [-r0, -r0, L + r0 + r1, 2 * r0], { shade: "rgba(60,10,50,.22)", deco: weave ? (k) => weaveLines(k, -r0, -r0, L + r0 + r1, 2 * r0) : null });
  c.globalAlpha = 0.35;
  oval(c, r0 * 0.1, -r0 * 0.45, 16, 14, "#fff");
  c.restore();
}
function hand(c, J, S, skin, gesture) {
  const w = J["wrist" + S], e = J["elbow" + S], ang = Math.atan2(w[1] - e[1], w[0] - e[0]), side = S === "L" ? 1 : -1;
  const finger = (x, y, len, wd = 38, a = 0) => {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    const top = Math.min(0, len), h = Math.abs(len);
    part(c, skin, rrect(-wd / 2, top, wd, h, wd / 2), [-wd / 2, top, wd, h], { lw: 11 });
    c.restore();
  };
  c.save();
  c.translate(...w);
  if (gesture === "thumb") {
    c.translate(Math.cos(ang) * LEN.hand, Math.sin(ang) * LEN.hand);
    c.translate(0, -80);
    finger(-side * 18, 50, -125, 58);
  } else c.rotate(ang - Math.PI / 2);
  if (gesture === "point") {
    finger(side * 8, 90, 105, 46);
  } else if (gesture === "open") for (let i = -1.5; i <= 1.5; i++) finger(i * 40, 100, 72, 40, -i * 0.17);
  else if (gesture === "grip") {
  } else if (gesture === "rest") for (let i = -1.5; i <= 1.5; i++) finger(i * 37, 112, 50);
  part(c, skin, (k) => k.ellipse(0, 80, 85, 80, 0, 0, TAU3), [-85, 0, 170, 160]);
  c.globalAlpha = 0.35;
  oval(c, -side * 25, 40, 30, 14, "#fff", 0, -0.3);
  c.globalAlpha = 1;
  if (gesture !== "thumb" && gesture !== "grip") {
    c.save();
    c.translate(side * 66, 98);
    c.rotate(-side * 0.55);
    part(c, skin, (k) => k.ellipse(0, 0, 38, 62, 0, 0, TAU3), [-38, -62, 76, 124], { lw: 12 });
    c.restore();
  }
  c.restore();
}
function grip(c, J, S, skin) {
  const h = J["hand" + S], side = S === "L" ? 1 : -1;
  c.save();
  c.translate(h[0], h[1]);
  for (let i = 0; i < 4; i++) {
    const y = -45 + i * 35;
    part(c, skin, rrect(-side * 20 - 68, y, 128, 40, 20), [-side * 20 - 68, y, 128, 40], { lw: 10 });
  }
  c.translate(side * 55, -35);
  c.rotate(side * 0.9);
  part(c, skin, (k) => k.ellipse(0, 0, 34, 60, 0, 0, TAU3), [-34, -60, 68, 120], { lw: 11 });
  c.restore();
}
function arm(c, J, S, o, skin, p) {
  const s2 = J["shoulder" + S], e = J["elbow" + S], w = J["wrist" + S];
  const sleeve = o.top === "banian" ? skin : o.sleeve ?? o.c1, short = o.short;
  const mid = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
  capsule(c, s2, mid(s2, e, 0.72), 72, 68, sleeve, true);
  {
    const m = mid(s2, e, 0.45), a = Math.atan2(e[1] - s2[1], e[0] - s2[0]) - Math.PI / 2;
    c.save();
    c.translate(...m);
    c.rotate(a);
    line(c, "rgba(60,15,50,.28)", 7, (k) => {
      k.moveTo(-34, 0);
      k.quadraticCurveTo(0, 30, 36, -2);
    });
    c.restore();
  }
  capsule(c, mid(e, w, 0.04), mid(e, w, 0.9), 63, 56, short ? skin : sleeve, !short);
  if (!short) {
    const a = Math.atan2(w[1] - e[1], w[0] - e[0]);
    c.save();
    c.translate(...w);
    c.rotate(a - Math.PI / 2);
    part(c, o.cuff ?? "#fff3e0", rrect(-70, -22, 140, 48, 18), [-70, -22, 140, 48], { lw: 11 });
    c.restore();
  }
  if (o.bangles && p) {
    const a = Math.atan2(w[1] - e[1], w[0] - e[0]);
    c.save();
    c.translate(...w);
    c.rotate(a - Math.PI / 2);
    for (const y of [-8, 18]) line(c, o.bangles, 17, (k) => {
      k.moveTo(-66, y);
      k.quadraticCurveTo(0, y + 14, 66, y);
    });
    c.restore();
  }
  hand(c, J, S, skin, p["g" + S]);
}
function leg(c, J, S, o, skin) {
  const h = J["hip" + S], k = J["knee" + S], f = J["foot" + S], col = o.shorts ? skin : o.leg;
  const path = (x) => {
    x.moveTo(h[0], h[1] - 40);
    x.quadraticCurveTo(k[0], k[1], f[0], f[1]);
  };
  c.lineCap = "round";
  line(c, INK2, 165 + LW * 2, path);
  line(c, col, 165, path);
  c.save();
  c.globalAlpha = 0.22;
  c.translate(38, 0);
  line(c, "#3c0a32", 55, path);
  c.restore();
  c.save();
  c.lineCap = "butt";
  c.setLineDash([4, 12]);
  line(c, "rgba(255,255,255,.08)", 140, path);
  c.restore();
  if (o.shorts) {
    const m = [lerp(h[0], k[0], 0.9), lerp(h[1], k[1], 0.9)];
    capsule(c, [h[0], h[1] - 40], m, 92, 86, o.leg, true);
  }
}
function shoe(c, [x, y], o, yaw) {
  c.save();
  c.translate(x, y + 78);
  if (yaw < -0.2) c.scale(-1, 1);
  part(c, o.shoe ?? "#38251d", (k) => {
    k.moveTo(-142, 0);
    k.bezierCurveTo(-140, -66, -90, -86, -15, -83);
    k.bezierCurveTo(90, -72, 145, -40, 145, 0);
  }, [-142, -86, 287, 86]);
  c.globalAlpha = 0.45;
  oval(c, -60, -58, 42, 10, "#fff", 0, -0.4);
  c.restore();
}
var torsoPath = (c) => {
  c.moveTo(-218, -1320);
  c.quadraticCurveTo(4, -1385, 239, -1320);
  c.bezierCurveTo(364, -1245, 379, -925, 379, -785);
  c.bezierCurveTo(379, -635, 364, -525, 324, -425);
  c.quadraticCurveTo(4, -355, -318, -433);
  c.bezierCurveTo(-361, -565, -371, -685, -371, -835);
  c.bezierCurveTo(-371, -1035, -326, -1255, -218, -1320);
};
var blousePath = (c) => {
  c.moveTo(-215, -1318);
  c.lineTo(222, -1314);
  c.bezierCurveTo(325, -1240, 350, -1050, 325, -860);
  c.quadraticCurveTo(0, -800, -320, -865);
  c.bezierCurveTo(-355, -1060, -325, -1240, -215, -1318);
};
var buttons = (c, col = "rgba(0,0,0,.27)", n = 4) => {
  for (let i = 0; i < n; i++) oval(c, 10 - i * 2, -1245 + i * 160, 22, 22, col);
};
var collar = (c, col) => {
  for (const [a, b, d] of [[[-191, -1350], [-149, -1235], [-51, -1305]], [[219, -1350], [172, -1233], [72, -1307]]]) shape(c, col, (k) => {
    k.moveTo(...a);
    k.lineTo(...b);
    k.lineTo(...d);
  }, 11);
};
function pattern(c, o) {
  if (o.pattern === "check") {
    c.fillStyle = "rgba(201,82,15,.55)";
    for (const x of [-371, -196, -21, 154]) c.fillRect(x, -1400, 32, 765);
    for (let y = -1300; y < -560; y += 136) c.fillRect(-400, y, 800, 30);
  } else if (o.pattern === "stripes") {
    c.fillStyle = o.c2;
    for (const y of [-1195, -1045, -895]) c.fillRect(-400, y, 800, 36);
  } else if (o.pattern === "dots") {
    c.fillStyle = o.c2;
    for (let i = 0; i < 40; i++) oval(c, i * 211 % 700 - 350, -1300 + i * 137 % 850, 20, 20, o.c2);
  } else if (o.pattern === "vstripe") {
    c.fillStyle = o.c2;
    for (let x = -360; x < 400; x += 110) c.fillRect(x, -1400, 26, 1e3);
  }
}
function torso(c, o, skin, back) {
  const t = o.top, box = [-385, -1318, 770, 920];
  if (t === "saree" || t === "halfsaree") {
    part(c, o.c1, blousePath, [-355, -1318, 710, 520], { gloss: true });
    return;
  }
  part(c, o.c1, torsoPath, box, { gloss: true, deco: (k) => pattern(k, o) });
  if (back) {
    if (o.belt) part(c, o.belt, (k) => {
      k.moveTo(-390, -690);
      k.lineTo(390, -682);
      k.lineTo(390, -600);
      k.lineTo(-390, -608);
    }, [-390, -690, 780, 90], { lw: 0 });
    if (o.top === "vest") part(c, o.c2, rrect(-300, -1290, 600, 830, 90), [-300, -1290, 600, 830], { lw: 12 });
    line(c, "rgba(40,10,30,.22)", 13, (k) => {
      k.moveTo(-250, -1190);
      k.quadraticCurveTo(0, -1130, 250, -1190);
    });
    return;
  }
  if (t === "shirt" || t === "kurta" || t === "uniform" || t === "whitecoat") {
    buttons(c, t === "uniform" ? "#e9b93c" : void 0);
    collar(c, o.collar ?? o.c1);
    if (o.pocket) {
      part(c, o.c1, rrect(-285, -1130, 190, 215, 36), [-285, -1130, 190, 215], { lw: 11 });
      line(c, "#d83230", 22, (k) => {
        k.moveTo(-245, -1175);
        k.lineTo(-245, -1105);
      });
    }
    if (t === "uniform") {
      for (const s2 of [-1, 1]) {
        shape(c, "#e9b93c", rrect(s2 * 235 - 60, -1262, 120, 36, 12), 9);
        part(c, o.c1, rrect(s2 * 175 - 80, -1090, 160, 140, 20), [s2 * 175 - 80, -1090, 160, 140], { lw: 10 });
      }
      shape(c, "#e9b93c", (k) => k.arc(175, -1130, 30, 0, TAU3), 8);
    }
    if (t === "whitecoat") {
      shape(c, o.c2, (k) => {
        k.moveTo(-85, -1310);
        k.lineTo(90, -1310);
        k.lineTo(4, -880);
      }, 12);
      line(c, "#2d3440", 24, (k) => {
        k.moveTo(-130, -1300);
        k.bezierCurveTo(-150, -950, 150, -950, 130, -1300);
      });
      oval(c, 60, -990, 40, 40, "#aab4c0", 12);
    }
  }
  if (o.belt) part(c, o.belt, (k) => {
    k.moveTo(-390, -690);
    k.lineTo(390, -682);
    k.lineTo(390, -600);
    k.lineTo(-390, -608);
  }, [-390, -690, 780, 90], { lw: 0 });
  if (t === "tee") {
    if (o.logo) line(c, darker(o.c1), 34, (k) => {
      k.moveTo(-170, -1300);
      k.quadraticCurveTo(0, -1150, 170, -1300);
    });
    if (o.logo) shape(c, o.logo, (k) => {
      for (let i = 0; i < 10; i++) {
        const a = i / 10 * TAU3 - Math.PI / 2, r = i % 2 ? 55 : 125;
        k[i ? "lineTo" : "moveTo"](Math.cos(a) * r, -940 + Math.sin(a) * r);
      }
    }, 12);
  }
  if (t === "suit" || t === "blazer") {
    shape(c, t === "suit" ? "#f7f9fb" : o.c2, (k) => {
      k.moveTo(-150, -1325);
      k.lineTo(155, -1325);
      k.lineTo(2, -870);
    }, 11);
    if (t === "suit") shape(c, o.c2, (k) => {
      k.moveTo(-52, -1300);
      k.lineTo(56, -1300);
      k.lineTo(68, -985);
      k.lineTo(2, -900);
      k.lineTo(-66, -985);
    }, 11);
    for (const s2 of [-1, 1]) line(c, INK2, 11, (k) => {
      k.moveTo(s2 * 140, -1320);
      k.lineTo(s2 * 40, -840);
      k.lineTo(s2 * 300, -1180);
    });
    if (o.pin) shape(c, "#ffc62a", (k) => {
      k.moveTo(-270, -1090);
      k.lineTo(-170, -1085);
      k.lineTo(-225, -1e3);
    }, 9);
    oval(c, 4, -690, 27, 25, "rgba(255,255,255,.35)");
  }
  if (t === "hoodie") {
    line(c, darker(o.c1), 70, (k) => {
      k.moveTo(-230, -1300);
      k.quadraticCurveTo(0, -1060, 230, -1300);
    });
    for (const s2 of [-1, 1]) line(c, "#fff", 22, (k) => {
      k.moveTo(s2 * 55, -1190);
      k.lineTo(s2 * 75, -940);
    });
    part(c, o.c1, (k) => {
      k.moveTo(-200, -720);
      k.lineTo(200, -720);
      k.lineTo(270, -520);
      k.lineTo(-270, -520);
    }, [-270, -720, 540, 200], { lw: 11 });
  }
  if (t === "apron") {
    part(c, o.c2, (k) => {
      k.moveTo(-200, -1080);
      k.lineTo(200, -1080);
      k.lineTo(280, -400);
      k.lineTo(-280, -400);
    }, [-280, -1080, 560, 680], { lw: 12 });
    for (const s2 of [-1, 1]) line(c, o.c2, 38, (k) => {
      k.moveTo(s2 * 170, -1080);
      k.lineTo(s2 * 105, -1320);
    });
    collar(c, o.collar ?? "#fff");
  }
  if (t === "banian") {
    shape(c, skin, (k) => {
      k.moveTo(-150, -1325);
      k.quadraticCurveTo(0, -1e3, 150, -1325);
    }, 12);
    for (const s2 of [-1, 1]) shape(c, skin, (k) => {
      k.moveTo(s2 * 262, -1300);
      k.quadraticCurveTo(s2 * 210, -1030, s2 * 372, -990);
      k.quadraticCurveTo(s2 * 355, -1200, s2 * 262, -1300);
    }, 12);
  }
  if (t === "vest") {
    for (const s2 of [-1, 1]) shape(c, o.c2, (k) => {
      k.moveTo(s2 * 80, -1320);
      k.lineTo(s2 * 250, -1300);
      k.quadraticCurveTo(s2 * 390, -950, s2 * 345, -460);
      k.lineTo(s2 * 60, -420);
      k.lineTo(s2 * 60, -950);
    }, 12);
    for (const s2 of [-1, 1]) line(c, "#e8f2ff", 34, (k) => {
      k.moveTo(s2 * 75, -620);
      k.lineTo(s2 * 360, -625);
    });
    buttons(c, "rgba(40,30,35,.35)");
  }
}
function pallu(c, o) {
  const f = (k) => {
    k.moveTo(-235, -1300);
    k.lineTo(105, -1325);
    k.bezierCurveTo(130, -1100, 230, -950, 335, -775);
    k.lineTo(290, -640);
    k.bezierCurveTo(100, -840, -90, -1080, -235, -1300);
  };
  part(c, o.c2, f, [-235, -1325, 570, 690], { deco: (k) => line(k, o.zari, 46, (m) => {
    m.moveTo(-250, -1290);
    m.lineTo(340, -770);
  }) });
}
function lower(c, o, J, p) {
  const sit = p.sit, b = o.bottom;
  if (b === "saree" || b === "skirt") {
    const top = -870 + p.dy + sit * 175, bot = -28 + Math.min(0, p.dy), sway = (J.footL[0] + J.footR[0]) * 0.25 + p.dx, side = Math.abs(p.yaw) > 0.85 && !p.back, w = (425 + sit * 60) * (side ? 0.74 : 1);
    const lean = (p.lean || 0) * 0.8, hx = J.hips[0], hy = J.hips[1], cs = Math.cos(lean), sn = Math.sin(lean), up = 90 * Math.min(1, Math.abs(lean) * 1.6);
    const tp = (x, y) => {
      const dx = x - hx, dy = y - up - hy;
      return [hx + dx * cs - dy * sn, hy + dx * sn + dy * cs];
    };
    const f = (k) => {
      const a = side ? 190 : 270, tl = tp(-a + p.dx, top), tr = tp(a + p.dx, top), cr = tp(a + 100 + p.dx, top + 250), cl = tp(-a - 100 + p.dx, top + 250);
      k.moveTo(tl[0], tl[1]);
      k.lineTo(tr[0], tr[1]);
      k.bezierCurveTo(cr[0], cr[1], w + sway, bot - 330, w - 5 + sway, bot);
      k.lineTo(-w + 5 + sway, bot + 6);
      k.bezierCurveTo(-w + sway, bot - 330, cl[0], cl[1], tl[0], tl[1]);
    };
    part(c, o.c2, f, [-w + sway, top, w * 2, bot - top], { gloss: true, deco: (k) => {
      k.fillStyle = o.zari;
      k.fillRect(-600, bot - 75, 1200, 52);
      for (let i = -2.5; i <= 2.5; i++) line(k, "rgba(90,40,50,.22)", 11, (m) => {
        m.moveTo(p.dx + i * 48, top + 20);
        m.lineTo(sway + i * 92, bot - 10);
      });
    } });
    if (sit > 0.5) line(c, "rgba(60,10,40,.35)", 20, (k) => {
      k.moveTo(-330, top + 250);
      k.quadraticCurveTo(0, top + 400, 330, top + 250);
    });
  } else if (b === "dhoti") {
    const top = -640 + p.dy + sit * 175, bot = -55 + Math.min(0, p.dy), w = 300 + sit * 70, sway = (J.footL[0] + J.footR[0]) * 0.3;
    const f = (k) => {
      k.moveTo(-w + p.dx, top);
      k.lineTo(w + p.dx, top);
      k.bezierCurveTo(w + 45 + p.dx, top + 190, w - 25 + sway, bot - 40, w - 75 + sway, bot);
      k.lineTo(-w + 75 + sway, bot);
      k.bezierCurveTo(-w + 25 + sway, bot - 40, -w - 45 + p.dx, top + 190, -w + p.dx, top);
    };
    part(c, o.leg, f, [-w, top, w * 2, bot - top], { deco: (k) => {
      k.fillStyle = "rgba(255,255,255,.45)";
      for (let x = -400; x < 400; x += 105) k.fillRect(x, top, 22, 700);
      for (let y = top + 90; y < bot; y += 135) k.fillRect(-450, y, 900, 20);
      if (o.zari) {
        k.fillStyle = o.zari;
        k.fillRect(-500, bot - 62, 1e3, 40);
      }
    } });
    line(c, "rgba(80,60,60,.3)", 12, (k) => {
      k.moveTo(p.dx + 20, top + 120);
      k.quadraticCurveTo(sway + 70, bot - 220, sway + 30, bot - 12);
    });
  }
}
var headPath = (c) => {
  c.moveTo(0, 385);
  c.bezierCurveTo(232, 372, 372, 175, 374, -80);
  c.bezierCurveTo(376, -290, 222, -388, 0, -388);
  c.bezierCurveTo(-222, -388, -376, -290, -374, -80);
  c.bezierCurveTo(-372, 175, -232, 372, 0, 385);
};
var EXPR = {
  // eyes: open|happy|shut|wide|half|wink ; brow tilt (+ angry, - worried), brow lift ; mouth
  smile: {},
  neutral: { mouth: "flat" },
  grin: { mouth: "grin", up: 20 },
  laugh: { eyes: "happy", mouth: "laugh", up: 45 },
  angry: { brow: 1, mouth: "frown", up: -15 },
  shout: { brow: 1, mouth: "laugh" },
  sad: { brow: -0.9, mouth: "frown" },
  cry: { eyes: "shut", brow: -1, mouth: "wail", tears: 1 },
  shock: { eyes: "wide", up: 55, mouth: "o" },
  scared: { eyes: "wide", brow: -0.9, up: 40, mouth: "wail", sweat: 1 },
  smug: { eyes: "half", brow: 0.35, mouth: "smirk" },
  wink: { eyes: "wink", mouth: "grin" },
  think: { brow: -0.3, mouth: "smirk", up: 15, px: 0.9, py: -0.9 },
  sleep: { eyes: "shut", mouth: "small" },
  shy: { eyes: "happy", mouth: "smile", blush: 1 },
  tired: { eyes: "half", brow: -0.5, mouth: "flat", sweat: 1 }
};
var EXPRESSIONS = Object.keys(EXPR);
function blush(c, x, y, sp, e = {}) {
  if (sp.noBlush) return;
  const a = ((sp.lashes ? 0.5 : 0.24) + (e.blush ? 0.25 : 0)) * (e.fade ?? 1);
  c.save();
  c.translate(x, y);
  c.scale(1, 0.62);
  const g = c.createRadialGradient(0, 0, 8, 0, 0, 96);
  g.addColorStop(0, `rgba(240,62,128,${a})`);
  g.addColorStop(0.6, `rgba(240,62,128,${a * 0.6})`);
  g.addColorStop(1, "rgba(240,62,128,0)");
  c.fillStyle = g;
  c.beginPath();
  c.arc(0, 0, 96, 0, TAU3);
  c.fill();
  c.restore();
}
function eye(c, x, y, e, p, sp, side) {
  let kind = e.eyes ?? "open";
  if (kind === "wink") kind = side > 0 ? "happy" : "open";
  if (p.blink > 0.5 && (kind === "open" || kind === "half")) kind = "shut";
  if (kind === "happy") line(c, INK2, 30, (k) => k.arc(x, y + 35, 68, Math.PI * 1.15, Math.PI * 1.85));
  else if (kind === "shut") line(c, INK2, 28, (k) => k.arc(x, y - 40, 72, Math.PI * 0.2, Math.PI * 0.8));
  else {
    const wide = kind === "wide", rx = wide ? 90 : 78, ry = wide ? 110 : 95, ir = wide ? 46 : 60;
    oval(c, x, y, rx, ry, "#ffffff", 12);
    c.save();
    trace(c, (k) => k.ellipse(x, y, rx - 7, ry - 7, 0, 0, TAU3));
    c.clip();
    const ix = x + (p.px + (e.px ?? 0)) * 20, iy = y + 11 + (p.py + (e.py ?? 0)) * 22;
    const g = c.createRadialGradient(ix, iy, 8, ix, iy, ir);
    g.addColorStop(0, "#6a5648");
    g.addColorStop(1, "#22160f");
    c.fillStyle = g;
    c.beginPath();
    c.arc(ix, iy, ir, 0, TAU3);
    c.fill();
    oval(c, ix, iy, ir * 0.5, ir * 0.5, "#0e0610");
    oval(c, ix - ir * 0.34, iy - ir * 0.42, ir * 0.3, ir * 0.34, "#fff");
    oval(c, ix + ir * 0.28, iy + ir * 0.33, ir * 0.12, ir * 0.12, "#fff");
    const lid = kind === "half" ? 0.46 : 0.13;
    c.fillStyle = sp.skin;
    c.fillRect(x - rx, y - ry, rx * 2, ry * 2 * lid);
    line(c, "#2a1520", 10, (k) => {
      k.moveTo(x - rx, y - ry + ry * 2 * lid);
      k.lineTo(x + rx, y - ry + ry * 2 * lid + 5);
    });
    c.restore();
    line(c, "rgba(40,10,20,.35)", 9, (k) => k.ellipse(x, y - 6, rx + 4, ry + 4, 0, Math.PI * 1.22, Math.PI * 1.78));
  }
  if (sp.lashes) for (let i = 0; i < 3; i++) line(c, INK2, 11, (k) => {
    const a = (side > 0 ? -0.78 : Math.PI + 0.78) + side * i * 0.2;
    k.moveTo(x + Math.cos(a) * 92, y + Math.sin(a) * 104);
    k.lineTo(x + Math.cos(a) * 122, y + Math.sin(a) * 130);
  });
  if (e.tears) for (const k of [0, 1]) shape(c, "#86d4ff", (t) => {
    const tx = x + side * (40 + k * 55), ty = y + 100 + k * 90;
    t.moveTo(tx, ty - 55);
    t.quadraticCurveTo(tx + 40, ty + 25, tx, ty + 30);
    t.quadraticCurveTo(tx - 40, ty + 25, tx, ty - 55);
  }, 10);
}
function mouth(c, x, y, e, p, sp) {
  const m = e.mouth ?? "smile", lip = sp.lip ?? "#2a1520", open = p.talk, inside = "#5a1424";
  if (open > 0.06) {
    oval(c, x, y + 20, 62 + open * 22, 14 + open * 60, inside, 15);
    if (open > 0.4) oval(c, x, y + 20 + open * 34, 40, 18, "#e0646f");
    return;
  }
  if (m === "smile") line(c, lip, 20, (k) => {
    k.moveTo(x - 85, y);
    k.quadraticCurveTo(x, y + 68, x + 85, y + 8);
  });
  else if (m === "flat") line(c, lip, 20, (k) => {
    k.moveTo(x - 65, y + 18);
    k.lineTo(x + 65, y + 18);
  });
  else if (m === "frown") line(c, lip, 20, (k) => {
    k.moveTo(x - 75, y + 48);
    k.quadraticCurveTo(x, y - 20, x + 75, y + 48);
  });
  else if (m === "smirk") line(c, lip, 20, (k) => {
    k.moveTo(x - 70, y + 22);
    k.quadraticCurveTo(x + 20, y + 50, x + 90, y - 12);
  });
  else if (m === "small") oval(c, x, y + 20, 22, 26, inside, 12);
  else if (m === "o") oval(c, x, y + 25, 48, 66, inside, 15);
  else if (m === "wail") {
    shape(c, inside, (k) => k.ellipse(x, y + 32, 105, 66, 0, 0, TAU3), 15);
    oval(c, x, y + 74, 55, 18, "#e0646f");
  } else {
    const w = m === "grin" ? 105 : 125, h = m === "grin" ? 85 : 130;
    shape(c, inside, (k) => {
      k.moveTo(x - w, y - 5);
      k.quadraticCurveTo(x, y + 12, x + w, y - 5);
      k.bezierCurveTo(x + w * 0.7, y + h, x - w * 0.7, y + h, x - w, y - 5);
    }, 15);
    c.save();
    trace(c, (k) => {
      k.moveTo(x - w, y - 5);
      k.quadraticCurveTo(x, y + 12, x + w, y - 5);
      k.bezierCurveTo(x + w * 0.7, y + h, x - w * 0.7, y + h, x - w, y - 5);
    });
    c.clip();
    c.fillStyle = "#fff";
    c.fillRect(x - w, y - 20, w * 2, 52);
    if (m === "laugh") oval(c, x, y + h * 0.8, w * 0.55, 34, "#e0646f");
    c.restore();
  }
}
var BLACK = "#241915";
var WHITE = "#dfe2e7";
function hairCap(c, col, hi, fr) {
  const f = (k) => {
    k.moveTo(-382, -60);
    k.bezierCurveTo(-400, -330, -230, -420, 0, -420);
    k.bezierCurveTo(230, -420, 400, -330, 382, -40);
    fr(k);
  };
  part(c, col, f, [-390, -420, 780, 380]);
  if (hi) for (const [a, b, d, e, g, h] of [[-255, -85, -165, -250, 10, -330], [-130, -60, -10, -240, 190, -310], [30, -115, 130, -215, 320, -230]]) line(c, hi, 24, (k) => {
    k.moveTo(a, b);
    k.quadraticCurveTo(d, e, g, h);
  });
}
var curtains = (c, col) => {
  for (const s2 of [-1, 1]) part(c, col, (k) => {
    k.moveTo(s2 * 378, 75);
    k.bezierCurveTo(s2 * 395, -240, s2 * 230, -395, 0, -400);
    k.lineTo(0, -300);
    k.bezierCurveTo(s2 * 110, -265, s2 * 290, -140, s2 * 378, 75);
  }, [s2 < 0 ? -395 : 0, -400, 395, 475]);
};
var HAIR = {
  spikes(c, col, back) {
    TRACED.spikes.front(c, col, back);
  },
  curls(c, col) {
    hairCap(c, col, null, (k) => {
      k.lineTo(380, -180);
      k.bezierCurveTo(270, -300, 120, -340, 0, -360);
      k.bezierCurveTo(-150, -270, -270, -170, -380, -80);
    });
    const ball = (x, y) => part(c, col, (k) => k.arc(x, y, 128, 0, TAU3), [x - 128, y - 128, 256, 256], { lw: 12 });
    for (const [x, y] of [[-370, -270], [-335, -392], [-260, -498], [-157, -572], [-35, -610], [93, -605], [210, -555], [305, -470], [365, -355], [388, -230]]) ball(x, y);
    part(c, col, (k) => k.ellipse(23, -540, 300, 150, 0.04, 0, TAU3), [-277, -690, 600, 300], { gloss: true });
  },
  bun(c, col) {
    curtains(c, col);
    part(c, col, (k) => k.ellipse(5, -500, 210, 160, 0, 0, TAU3), [-205, -660, 420, 320], { gloss: true });
    for (let i = 0; i < 7; i++) oval(c, -168 + i * 59, -562 - Math.sin((i + 0.35) / 6.7 * Math.PI) * 72, 29, 29, "#fff");
  },
  silverbun(c, col) {
    curtains(c, col);
    part(c, col, (k) => k.ellipse(0, -400, 375, 180, 0.03, 0, TAU3), [-375, -580, 750, 360], { lw: 10 });
    for (const x of [-270, -135, 0, 135, 270]) line(c, "#e4e8ec", 12, (k) => {
      k.moveTo(x, -525);
      k.quadraticCurveTo(x + 75, -420, x + 10, -295);
    });
    part(c, col, (k) => k.ellipse(30, -540, 175, 130, 0, 0, TAU3), [-145, -670, 350, 260]);
  },
  longbraid(c, col) {
    curtains(c, col);
    part(c, col, (k) => k.ellipse(0, -385, 250, 105, 0, 0, TAU3), [-250, -490, 500, 210]);
  },
  pigtails(c, col) {
    hairCap(c, col, "#6a4630", (k) => {
      k.lineTo(370, -170);
      k.quadraticCurveTo(210, -270, 70, -255);
      k.quadraticCurveTo(-190, -330, -375, -60);
    });
    for (const s2 of [-1, 1]) {
      part(c, col, (k) => k.ellipse(s2 * 470, -230, 135, 170, s2 * 0.5, 0, TAU3), [s2 * 470 - 135, -400, 270, 340]);
      oval(c, s2 * 385, -320, 52, 52, "#ff5a6e", 13);
    }
  },
  tufts(c, col) {
    for (const s2 of [-1, 1]) oval(c, s2 * 292, -255, 76, 148, col, col === WHITE ? 0 : 6, s2 * 0.4, col);
  },
  juttu(c) {
    part(c, BLACK, (k) => {
      k.moveTo(0, -375);
      k.bezierCurveTo(-45, -540, -20, -690, 90, -720);
      k.bezierCurveTo(40, -610, 40, -500, 80, -372);
    }, [-45, -720, 135, 350]);
  },
  quiff(c, col) {
    hair2(c, col);
    part(c, col, (k) => {
      k.moveTo(-180, -415);
      k.bezierCurveTo(-80, -640, 280, -690, 420, -505);
      k.bezierCurveTo(270, -535, 130, -480, 70, -390);
    }, [-180, -665, 600, 275], { gloss: true });
  },
  side(c, col) {
    hair2(c, col);
  },
  kid(c, col) {
    hairCap(c, col, "#5a4030", (k) => {
      k.lineTo(372, -150);
      k.bezierCurveTo(260, -180, 200, -285, 80, -250);
      k.bezierCurveTo(30, -300, -80, -280, -110, -235);
      k.bezierCurveTo(-210, -300, -300, -190, -375, -90);
    });
  },
  cap_police() {
  }
};
function hair2(c, col) {
  const f = (k) => {
    k.moveTo(-392, -30);
    k.bezierCurveTo(-440, -340, -270, -500, 10, -500);
    k.bezierCurveTo(300, -500, 470, -310, 410, -40);
    k.quadraticCurveTo(395, 30, 372, 55);
    k.bezierCurveTo(260, -240, 110, -285, 0, -280);
    k.bezierCurveTo(-130, -268, -205, -150, -240, -20);
    k.bezierCurveTo(-295, -155, -340, -120, -392, -30);
  };
  part(c, col, f, [-440, -500, 910, 480]);
  for (const [a, b, d, e, g, h] of [[-270, -120, -170, -310, 0, -385], [-150, -100, -20, -300, 185, -380], [10, -155, 130, -275, 325, -295], [150, -150, 250, -215, 385, -170]]) line(c, "#4c3626", 28, (k) => {
    k.moveTo(a, b);
    k.quadraticCurveTo(d, e, g, h);
  });
}
function hat(c, h, col) {
  if (h === "police") {
    part(c, col, (k) => {
      k.moveTo(-370, -300);
      k.bezierCurveTo(-470, -620, 470, -620, 370, -300);
    }, [-440, -540, 880, 250], { gloss: true });
    part(c, "#241d1a", (k) => {
      k.moveTo(-385, -330);
      k.quadraticCurveTo(0, -420, 385, -330);
      k.quadraticCurveTo(0, -240, -385, -330);
    }, [-385, -400, 770, 150]);
    shape(c, "#e9b93c", (k) => k.arc(0, -445, 48, 0, TAU3), 12);
  }
  if (h === "cap") {
    part(c, col, (k) => {
      k.moveTo(-372, -240);
      k.bezierCurveTo(-370, -560, 370, -560, 372, -240);
      k.quadraticCurveTo(0, -330, -372, -240);
    }, [-372, -480, 744, 260], { gloss: true });
    part(c, darker(col), (k) => {
      k.moveTo(-340, -260);
      k.quadraticCurveTo(0, -330, 340, -260);
      k.quadraticCurveTo(80, -160, -340, -260);
    }, [-340, -300, 680, 130]);
  }
  if (h === "towel") {
    part(c, col, (k) => {
      k.moveTo(-395, -230);
      k.bezierCurveTo(-380, -540, 380, -540, 395, -230);
      k.quadraticCurveTo(0, -350, -395, -230);
    }, [-395, -460, 790, 230]);
    line(c, "#c8332c", 26, (k) => {
      k.moveTo(-385, -285);
      k.quadraticCurveTo(0, -405, 385, -285);
    });
  }
}
var TRACED = traced({ part: (...a) => part(...a), INK: INK2 });
var sheetHead = (c) => {
  c.moveTo(-356, -97);
  c.bezierCurveTo(-356, -317, -196, -397, 19, -392);
  c.bezierCurveTo(254, -387, 389, -287, 389, -97);
  c.bezierCurveTo(389, 213, 254, 378, 4, 378);
  c.bezierCurveTo(-216, 363, -356, 213, -356, -97);
};
function head(c, sp, o, p) {
  const e = expr(p.face), yaw = p.yaw, ay = Math.abs(yaw), fx = yaw * 150, front = ay < 0.3 && !p.back;
  const tr = front && !o.hat ? TRACED[sp.hair] : null, hc = sp.hairC ?? BLACK;
  tr?.behind?.(c, hc, sp.skin);
  for (const s2 of [-1, 1]) if (!(ay > 0.5 && s2 === Math.sign(yaw))) {
    const x = (s2 < 0 ? -334 : 359) - (ay > 0.5 ? s2 * 80 : 0), y = s2 < 0 ? -67 : -37;
    part(c, sp.skin, (k) => k.arc(x, y, 80, 0, TAU3), [x - 80, y - 80, 160, 160], { lw: 12 });
    line(c, "rgba(120,45,35,.55)", 14, (k) => {
      k.moveTo(x - s2 * 22, y - 38);
      k.quadraticCurveTo(x + s2 * 33, y, x - s2 * 22, y + 38);
    });
  }
  part(c, sp.skin, front ? sheetHead : headPath, [-374, -392, 758, 773], { lw: 14 });
  if (sp.earring) {
    for (const s2 of [-1, 1]) if (!(ay > 0.5 && s2 === Math.sign(yaw))) oval(c, (s2 < 0 ? -356 : 384) - (ay > 0.5 ? s2 * 80 : 0), s2 < 0 ? 52 : 82, 24, 24, "#f2c14e", 8);
  }
  if (p.back) {
    backHair(c, sp, o);
    return;
  }
  c.save();
  if (ay > 0.2) c.translate(yaw * 18, 0);
  if (tr) tr.front(c, hc);
  else HAIR[o.hat && ["spikes", "curls", "quiff", "tufts"].includes(sp.hair) ? "side" : sp.hair]?.(c, hc);
  c.restore();
  if (o.hat) hat(c, o.hat, o.hatC ?? o.c1);
  const cx = 16 * (1 - Math.min(1, ay * 2));
  for (const s2 of [-1, 1]) {
    if (ay > 0.85 && s2 === Math.sign(yaw)) continue;
    const squeeze = 1 - 0.45 * Math.max(0, s2 * yaw), x = cx + fx * (ay > 0.85 ? 1.3 : 1) + s2 * 143 * (1 - 0.3 * ay), y = s2 < 0 ? -115 : -101;
    c.save();
    c.translate(x, y);
    c.scale(squeeze, 1);
    eye(c, 0, 0, e, p, sp, s2);
    c.restore();
    const up = e.up ?? 0, tilt = (e.brow ?? 0) * 36, by = y - 142 - up, bx = x + (s2 < 0 ? 5 : 7);
    line(c, sp.brow ?? "#1c120c", sp.lashes ? 24 : 30, (k) => {
      k.moveTo(bx - 80 * squeeze, by + 2 + (s2 > 0 ? tilt : -tilt));
      k.quadraticCurveTo(bx, by - 28, bx + 80 * squeeze, by + 10 + (s2 > 0 ? -tilt : tilt));
    });
  }
  const nx = ay > 0.85 ? Math.sign(yaw) * 345 : fx * 1.35 + 9;
  const [nw, nh] = sp.lashes ? [43, 35] : [57, 47];
  part(c, sp.skin, (k) => k.ellipse(nx, 41, nw, nh, 0, 0, TAU3), [nx - nw, 41 - nh, nw * 2, nh * 2], { lw: 8 });
  if (ay <= 0.85) for (const s2 of [-1, 1]) oval(c, nx + s2 * 22, 59, 9, 9, "rgba(60,20,25,.5)");
  c.globalAlpha = 0.6;
  oval(c, nx - 21, 17, 11, 5, "#fff", 0, -0.5);
  c.globalAlpha = 1;
  for (const s2 of [-1, 1]) if (!(ay > 0.85 && s2 === Math.sign(yaw))) {
    const far = Math.max(0, s2 * yaw), x = cx + fx + s2 * 232 * (1 - 0.3 * ay) - s2 * 95 * far;
    c.save();
    c.translate(x, 70);
    c.scale(1 - 0.5 * far, 1);
    blush(c, 0, 0, sp, { ...e, fade: 1 - 0.4 * far });
    c.restore();
  }
  const my = sp.stache ? 262 : 226;
  mouth(c, fx * (ay > 0.85 ? 1.45 : 1), my, e, p, sp);
  if (tr?.stache && sp.stache) tr.stache(c);
  else if (sp.stache === "full" || sp.stache === "big") {
    const big = sp.stache === "big", w = big ? 250 : 205, y = 172;
    shape(c, big ? "#202327" : "#2a1d17", (k) => {
      k.moveTo(fx, y);
      k.bezierCurveTo(fx - w * 0.45, y - 82, fx - w * 0.85, y - 20, fx - w, y + (big ? 55 : 85));
      k.bezierCurveTo(fx - w * 0.6, y + (big ? 90 : 38), fx - w * 0.3, y + 45, fx, y + 55);
      k.bezierCurveTo(fx + w * 0.3, y + 45, fx + w * 0.6, y + (big ? 90 : 38), fx + w, y + (big ? 55 : 85));
      k.bezierCurveTo(fx + w * 0.85, y - 20, fx + w * 0.45, y - 82, fx, y);
    }, 11);
  }
  if (sp.stache === "thin") line(c, "#8a929a", 46, (k) => {
    k.moveTo(fx - 160, 190);
    k.quadraticCurveTo(fx, 250, fx + 160, 190);
  });
  if (sp.goatee) shape(c, "#2c1c10", (k) => {
    k.moveTo(fx - 115, 305);
    k.quadraticCurveTo(fx, 362, fx + 115, 312);
    k.quadraticCurveTo(fx, 430, fx - 115, 305);
  }, 0);
  if (sp.beard) shape(c, sp.beard, (k) => {
    k.moveTo(fx - 300, 130);
    k.bezierCurveTo(fx - 200, 240, fx - 110, 330, fx, 330);
    k.bezierCurveTo(fx + 110, 330, fx + 200, 240, fx + 300, 130);
    k.bezierCurveTo(fx + 260, 470, fx - 260, 470, fx - 300, 130);
  }, 12);
  if (sp.glass) {
    const col = sp.glass === "round" ? sp.frame ?? "#8a5530" : "#202226";
    for (const s2 of [-1, 1]) {
      if (ay > 0.85 && s2 === Math.sign(yaw)) continue;
      const x = fx * (ay > 0.85 ? 1.3 : 1) + s2 * 142 * (1 - 0.3 * ay);
      line(c, col, sp.glass === "round" ? 22 : 33, (k) => {
        if (sp.glass === "round") k.arc(x, -101, 101, 0, TAU3);
        else k.rect(x - 112, -172, 224, 148);
      });
    }
    line(c, col, 26, (k) => {
      k.moveTo(fx - 36, -100);
      k.lineTo(fx + 36, -96);
    });
  }
  if (sp.mark === "bottu") {
    oval(c, fx * 1.1 + 22, -232 - 26, 34, 34, "#c92b2b");
    oval(c, fx * 1.1 + 20, -232 + 2, 20, 18, "#b3203a");
  }
  if (sp.mark === "namam") for (const [x, col] of [[-70, "#fff"], [8, "#df3030"], [86, "#fff"]]) shape(c, col, rrect(fx + x - 17, -378, 34, 150, 4), 0);
  if (sp.mark === "vibhuti") {
    shape(c, "#fff", rrect(fx - 105, -312, 210, 34, 4), 0);
    oval(c, fx + 6, -250, 27, 27, "#df3030");
  }
  if (e.sweat) for (const [x, y] of [[-325, -190], [335, -120]]) shape(c, "#98dcff", (k) => {
    k.moveTo(x, y - 75);
    k.quadraticCurveTo(x + 52, y + 30, x, y + 38);
    k.quadraticCurveTo(x - 52, y + 30, x, y - 75);
  }, 11);
}
function backHair(c, sp, o) {
  const hc = sp.hairC ?? BLACK;
  if (sp.hair === "curls" && !o.hat) {
    part(c, hc, (k) => k.ellipse(0, -110, 370, 350, 0, 0, TAU3), [-370, -460, 740, 700], { lw: 12 });
    for (const [x, y] of [[-300, -280], [-190, -420], [0, -475], [190, -420], [300, -280], [-340, -80], [-185, -190], [0, -240], [185, -190], [340, -80], [-270, 100], [-95, 20], [95, 20], [270, 100], [-130, 190], [60, 195]]) part(c, hc, (k) => k.arc(x, y, 112, 0, TAU3), [x - 112, y - 112, 224, 224], { lw: 11 });
    return;
  }
  if (sp.hair !== "tufts" && sp.hair !== "juttu") part(c, hc, (k) => {
    k.moveTo(-376, -80);
    k.bezierCurveTo(-380, -470, 380, -470, 376, -80);
    k.bezierCurveTo(370, 160, 200, 290, 0, 290);
    k.bezierCurveTo(-200, 290, -370, 160, -376, -80);
  }, [-376, -400, 752, 690], { gloss: true });
  else if (sp.hair === "tufts") part(c, hc, (k) => {
    k.moveTo(-376, -150);
    k.quadraticCurveTo(0, 40, 376, -150);
    k.bezierCurveTo(370, 160, 200, 270, 0, 270);
    k.bezierCurveTo(-200, 270, -370, 160, -376, -150);
  }, [-376, -150, 752, 420], { lw: 10 });
  if (sp.hair === "bun" || sp.hair === "silverbun") {
    part(c, hc, (k) => k.ellipse(0, -60, 220, 180, 0, 0, TAU3), [-220, -240, 440, 360], { gloss: true });
    if (sp.hair === "bun") for (let i = 0; i < 9; i++) oval(c, -220 + i * 55, 30 + Math.sin(i / 8 * Math.PI) * 80, 32, 32, "#fff");
  }
  if (sp.hair === "longbraid") for (let i = 0; i < 7; i++) part(c, hc, (k) => k.ellipse(i % 2 ? 22 : -22, 240 + i * 105, 105 - i * 9, 82, 0, 0, TAU3), [-105, 160 + i * 105, 210, 164]);
  if (sp.hair === "juttu") HAIR.juttu(c);
  if (!o.hat && (sp.hair === "spikes" || sp.hair === "curls" || sp.hair === "quiff" || sp.hair === "pigtails")) HAIR[sp.hair](c, hc, true);
  if (o.hat) hat(c, o.hat, o.hatC ?? o.c1);
  if (sp.hair === "spikes" || sp.hair === "side" || sp.hair === "quiff") for (const x of [-200, -70, 70, 200]) line(c, "#5a3e2c", 16, (k) => {
    k.moveTo(x * 0.55, -300);
    k.quadraticCurveTo(x * 1.35, -60, x * 0.9, 190);
  });
}
var PROPS = {
  tea(c, t) {
    part(c, "rgba(225,245,255,.75)", (k) => {
      k.moveTo(-70, -190);
      k.lineTo(70, -190);
      k.lineTo(52, 20);
      k.lineTo(-52, 20);
    }, [-70, -190, 140, 210]);
    shape(c, "#b9742f", (k) => {
      k.moveTo(-62, -145);
      k.lineTo(62, -145);
      k.lineTo(50, 8);
      k.lineTo(-50, 8);
    }, 0);
    for (const x of [-25, 28]) line(c, "rgba(255,255,255,.8)", 15, (k) => {
      const s2 = Math.sin(t * 4 + x) * 25;
      k.moveTo(x, -215);
      k.bezierCurveTo(x + s2, -265, x - s2, -305, x, -355);
    });
  },
  phone(c) {
    part(c, "#232733", rrect(-80, -230, 160, 275, 30), [-80, -230, 160, 275]);
    shape(c, "#7fd3ff", rrect(-60, -200, 120, 205, 12), 0);
  },
  bag(c) {
    line(c, INK2, 44, (k) => k.arc(0, 90, 95, Math.PI, 0));
    line(c, "#6a4326", 22, (k) => k.arc(0, 90, 95, Math.PI, 0));
    part(c, "#9a6234", rrect(-190, 90, 380, 270, 45), [-190, 90, 380, 270], { gloss: true });
    shape(c, "#eab750", rrect(-38, 130, 76, 55, 14), 10);
  },
  money(c) {
    for (const [a, x] of [[-0.35, -50], [0, 0], [0.35, 50]]) {
      c.save();
      c.translate(x, -60);
      c.rotate(a);
      part(c, "#7fcf8a", rrect(-75, -150, 150, 190, 14), [-75, -150, 150, 190], { lw: 11 });
      oval(c, 0, -60, 38, 38, "#e9fbe9", 9);
      c.restore();
    }
  },
  laddu(c) {
    part(c, "#f2a526", (k) => k.arc(0, -75, 95, 0, TAU3), [-95, -170, 190, 190], { gloss: true });
    for (let i = 0; i < 12; i++) oval(c, i * 73 % 130 - 65, -75 + i * 41 % 120 - 60, 9, 9, "#c8701a");
  },
  umbrella(c) {
    line(c, INK2, 42, (k) => {
      k.moveTo(0, 60);
      k.lineTo(0, -1250);
    });
    line(c, "#b8c2cc", 20, (k) => {
      k.moveTo(0, 60);
      k.lineTo(0, -1250);
    });
    part(c, "#d8453a", (k) => {
      k.moveTo(-620, -1180);
      k.bezierCurveTo(-560, -1700, 560, -1700, 620, -1180);
      k.quadraticCurveTo(410, -1270, 207, -1180);
      k.quadraticCurveTo(0, -1270, -207, -1180);
      k.quadraticCurveTo(-410, -1270, -620, -1180);
    }, [-620, -1600, 1240, 420], { gloss: true });
  },
  book(c) {
    part(c, "#2f6fb0", rrect(-170, -200, 340, 250, 26), [-170, -200, 340, 250]);
    shape(c, "#fff6e0", rrect(-140, -176, 280, 200, 10), 10);
    for (let i = 0; i < 4; i++) line(c, "#8a7a70", 11, (k) => {
      k.moveTo(-105, -140 + i * 44);
      k.lineTo(105, -140 + i * 44);
    });
  },
  flowers(c) {
    for (const [x, y] of [[-70, -200], [60, -220], [0, -290]]) {
      line(c, "#2f8a3a", 20, (k) => {
        k.moveTo(0, 30);
        k.lineTo(x, y);
      });
      for (let i = 0; i < 6; i++) oval(c, x + Math.cos(i) * 45, y + Math.sin(i) * 45, 38, 38, "#ffb51e", 8);
      oval(c, x, y, 34, 34, "#e8541e", 8);
    }
  },
  aarti(c, t) {
    part(c, "#e3b23c", (k) => k.ellipse(0, -20, 190, 62, 0, 0, TAU3), [-190, -82, 380, 124], { gloss: true });
    shape(c, "#c8771e", (k) => k.ellipse(0, -55, 62, 34, 0, 0, TAU3), 11);
    const f = Math.sin(t * 19) * 14;
    shape(c, "#ffb020", (k) => {
      k.moveTo(f, -215);
      k.quadraticCurveTo(70, -100, 0, -75);
      k.quadraticCurveTo(-70, -100, f, -215);
    }, 10);
    oval(c, 0, -105, 20, 32, "#fff3a0");
  },
  stick(c) {
    line(c, INK2, 62, (k) => {
      k.moveTo(0, -80);
      k.lineTo(50, 640);
    });
    line(c, "#8a5a30", 34, (k) => {
      k.moveTo(0, -80);
      k.lineTo(50, 640);
    });
  },
  ball(c) {
    part(c, "#e8433a", (k) => k.arc(0, -90, 130, 0, TAU3), [-130, -220, 260, 260], { gloss: true });
    line(c, "#fff", 20, (k) => k.arc(-150, -90, 160, -0.8, 0.8));
  }
};
function chair(c) {
  for (const s2 of [-1, 1]) shape(c, "#7a4a28", rrect(s2 * 470 - 40, -390, 80, 390, 14));
  for (const x of [-520, 440]) shape(c, "#8c5430", rrect(x, -1180, 80, 800, 20));
  part(c, "#a8683a", rrect(-560, -1260, 1120, 150, 60), [-560, -1260, 1120, 150]);
  part(c, "#a8683a", rrect(-560, -430, 1120, 115, 35), [-560, -430, 1120, 115]);
}
function drawMani(c, sp, p0 = rest(), t = 0, { ground = true } = {}) {
  const o = sp.outfit, kid = sp.kid ?? 0;
  const p = { ...p0, back: p0.back || false };
  const J = solve(p0), skin = sp.skin, fat = sp.fat ?? 1;
  Object.assign(p, J.pose, { back: p.back });
  const side = isSide(p), dir = Math.sign(p.yaw) || 1;
  c.save();
  c.lineJoin = "round";
  c.lineCap = "round";
  c.scale(sp.height ?? 1, sp.height ?? 1);
  const g = c.createRadialGradient(0, 0, 20, 0, 0, 480);
  g.addColorStop(0, "rgba(40,20,30,.34)");
  g.addColorStop(1, "rgba(40,20,30,0)");
  if (ground) {
    c.save();
    c.translate(p.dx, 0);
    c.scale(1, 0.18);
    c.fillStyle = g;
    c.beginPath();
    c.arc(0, 0, 480, 0, TAU3);
    c.fill();
    c.restore();
  }
  if (p.sit > 0.5) chair(c);
  const farSide = p.yaw > 0.5 ? "R" : p.yaw < -0.5 ? "L" : null;
  const doArm = (S) => {
    if (S !== p.skipArm) arm(c, J, S, o, skin, p);
  };
  if (p.onlyArm) {
    arm(c, J, p.onlyArm, o, skin, p);
    c.restore();
    return J;
  }
  if (farSide) doArm(farSide);
  const longskirt = o.bottom === "saree" || o.bottom === "skirt";
  if (!longskirt) for (const S of ["L", "R"]) leg(c, J, S, o, skin);
  if (longskirt) for (const S of ["L", "R"]) {
    const g2 = J["foot" + S], f = [g2[0] + (side ? dir * 70 : 0), g2[1]];
    part(c, o.shoe ?? "#eab750", (k) => k.ellipse(f[0] * 0.85, f[1] + 36, 112, 44, 0, 0, TAU3), [f[0] * 0.85 - 112, f[1] - 8, 224, 88], { lw: 12 });
  }
  else for (const S of ["L", "R"]) shoe(c, [J["foot" + S][0] + (side ? dir * 40 : S === "R" && Math.abs(p.yaw) < 0.3 ? 30 : S === "L" && Math.abs(p.yaw) < 0.3 ? -8 : 0), J["foot" + S][1]], o, side ? dir : p.yaw);
  lower(c, o, J, p);
  c.save();
  c.translate(J.hips[0], J.hips[1]);
  c.rotate(p.lean);
  c.scale(fat * (side ? 0.68 : 1 - 0.2 * Math.abs(p.yaw)) * (1 + p.squash * 0.1), 1 - p.squash * 0.1);
  c.translate(p.yaw * 20, 560);
  torso(c, side && o.top !== "saree" ? { ...o, pocket: false, chain: false } : o, skin, p.back || side && !longskirt);
  if (o.top === "saree" || o.top === "halfsaree") {
    if (!p.back) pallu(c, o);
    else part(c, o.c2, (k) => {
      k.moveTo(-120, -1320);
      k.lineTo(230, -1300);
      k.bezierCurveTo(200, -900, 150, -700, 60, -480);
      k.lineTo(-170, -520);
    }, [-170, -1320, 400, 840]);
  }
  if ((sp.chain || o.chain) && !p.back) {
    line(c, "#e8a81e", 40, (k) => {
      k.moveTo(-190, -1300);
      k.quadraticCurveTo(0, -1050, 190, -1300);
    });
    oval(c, 0, -1165, 58, 52, "#ffc62a", 14);
  }
  if (o.scarf) {
    for (const s2 of [-1, 1]) part(c, o.scarf, rrect(s2 * 200 - 70, -1320, 140, 620, 40), [s2 * 200 - 70, -1320, 140, 620], { lw: 12, deco: (k) => {
      k.fillStyle = "#e9b93c";
      k.fillRect(s2 * 200 - 80, -790, 160, 36);
    } });
  }
  if (o.sacred && !p.back) line(c, "#fff6d8", 24, (k) => {
    k.moveTo(-250, -1250);
    k.quadraticCurveTo(40, -880, 300, -640);
  });
  if (sp.hair === "longbraid" && !p.back) for (let i = 0; i < 6; i++) part(c, sp.hairC ?? BLACK, (k) => k.ellipse(-268 + (i % 2 ? 20 : -20) + i * 6, -1235 + i * 96, 82 - i * 7, 70, 0, 0, TAU3), [-350 + i * 6, -1305 + i * 96, 164, 140], { lw: 11 });
  c.restore();
  if (p.sit > 0.5 && !longskirt) for (const S of ["L", "R"]) {
    const f = J["foot" + S], x = f[0] * 0.92;
    capsule(c, [x, -430], [f[0], -150], 105, 80, o.shorts ? skin : o.leg, true);
  }
  if (p.sit > 0.5 && !longskirt) for (const S of ["L", "R"]) shoe(c, J["foot" + S], o, p.yaw);
  c.save();
  c.translate(...J.head);
  c.rotate(p.tilt + p.lean * 0.6);
  const hs = 1 + kid * 0.14;
  c.scale(hs, hs);
  p.behindHead?.(c);
  if (side) {
    c.save();
    c.translate(0, 378);
    c.scale(dir, 1);
    drawProfile(c, { sp, skin, p, e: expr(p.face), flip: dir < 0, eye, mouth, blush });
    c.restore();
  } else head(c, sp, o, p);
  p.onHead?.(c);
  c.restore();
  const held = { L: p.gL === "grip", R: p.gR === "grip" };
  p.under?.(c, J);
  for (const S of ["L", "R"]) if (S !== farSide) doArm(S);
  if (p.prop) {
    const h = J["hand" + p.propHand];
    c.save();
    c.translate(h[0], h[1]);
    PROPS[p.prop]?.(c, t);
    c.restore();
    held[p.propHand] = true;
  }
  p.over?.(c, J);
  for (const S of ["L", "R"]) if (held[S]) grip(c, J, S, skin);
  c.restore();
  return J;
}

// upload/cast.js
var outfit = (o) => ({ c1: "#ffffff", leg: "#3a4048", ...o });
var WARDROBE = {
  // the sheet outfits
  mani_check: outfit({ label: "Orange check shirt", top: "shirt", c1: "#ffad57", pattern: "check", collar: "#fff0c0", cuff: "#ffe0b8", leg: "#31508a" }),
  vijay_tee: outfit({ label: "Blue stripe tee", top: "tee", c1: "#2484d8", c2: "#ffffff", pattern: "stripes", cuff: "#acd2f4", leg: "#464a52" }),
  pink_saree: outfit({ label: "Pink saree", top: "saree", bottom: "saree", c1: "#7a55e8", c2: "#f988b0", sleeve: "#ee8ab0", cuff: "#ffd6e6", zari: "#e9ac58" }),
  cream_saree: outfit({ label: "Cream saree", top: "saree", bottom: "saree", c1: "#3ea552", c2: "#fff7e0", sleeve: "#f3ead4", cuff: "#fffaf0", zari: "#e9bc5e" }),
  white_belt: outfit({ label: "White shirt, belt", top: "kurta", c1: "#f8f9fb", belt: "#6b4424", pocket: true, leg: "#8a5c3e" }),
  priest: outfit({ label: "Shirt and pancha", top: "kurta", c1: "#f8f9fb", pocket: true, bottom: "dhoti", leg: "#fff6da" }),
  owner: outfit({ label: "Cream shirt, pancha", top: "kurta", c1: "#fffaf0", belt: "#6b4424", bottom: "dhoti", leg: "#f1f3f6" }),
  navy_suit: outfit({ label: "Navy suit", top: "suit", c1: "#2a3957", c2: "#cb2c2c", cuff: "#b4bac6", leg: "#2e3d5c" }),
  maroon_blazer: outfit({ label: "Maroon blazer", top: "blazer", c1: "#852242", c2: "#23252a", pin: true, cuff: "#d3a9b8", leg: "#383b40" }),
  white_shirt: outfit({ label: "White shirt", top: "kurta", c1: "#f8f9fb", leg: "#5a5e66" }),
  // new costumes
  night: outfit({ label: "Banian and lungi", top: "banian", c1: "#f4f4f0", short: true, bottom: "dhoti", leg: "#3f7fb0", shoe: "#8a5a38" }),
  festival_m: outfit({ label: "Festival kurta", top: "kurta", c1: "#b8232c", collar: "#e9b93c", cuff: "#e9b93c", scarf: "#f2c14a", bottom: "dhoti", leg: "#fff3cf", zari: "#d89a22" }),
  wedding_m: outfit({ label: "Wedding silk", top: "kurta", c1: "#f5e6bc", collar: "#b8232c", cuff: "#c8932a", scarf: "#b8232c", chain: true, bottom: "dhoti", leg: "#fbf0cc", zari: "#a8232c" }),
  festival_f: outfit({ label: "Green silk saree", top: "saree", bottom: "saree", c1: "#a81f3c", c2: "#12805c", sleeve: "#a81f3c", cuff: "#f2c14a", zari: "#f2c14a", bangles: "#e8332e", chain: true }),
  wedding_f: outfit({ label: "Red wedding saree", top: "saree", bottom: "saree", c1: "#d8a21e", c2: "#c61f2e", sleeve: "#d8a21e", cuff: "#fff0b0", zari: "#ffd24a", bangles: "#f2c14a", chain: true }),
  hoodie: outfit({ label: "Hoodie", top: "hoodie", c1: "#5a4fd0", cuff: "#3d36a0", leg: "#2c3038", shoe: "#e8e8ee" }),
  sports: outfit({ label: "Sports kit", top: "tee", c1: "#e8e23a", logo: "#2a60c8", short: true, shorts: true, leg: "#24467a", shoe: "#e84a3a" }),
  police: outfit({ label: "Police khaki", top: "uniform", c1: "#a98a54", collar: "#a98a54", cuff: "#8e7040", belt: "#3c2a1a", hat: "police", hatC: "#a98a54", leg: "#a98a54", shoe: "#6a3a22" }),
  doctor: outfit({ label: "Doctor coat", top: "whitecoat", c1: "#f6f8fb", c2: "#6ab8d8", leg: "#4a5568" }),
  tea_master: outfit({ label: "Tea stall apron", top: "apron", c1: "#d8d0c0", c2: "#2f7a6a", short: true, hat: "towel", hatC: "#f4efe4", bottom: "dhoti", leg: "#7a4a8a" }),
  driver: outfit({ label: "Auto driver khaki", top: "shirt", c1: "#c9a86a", pocket: true, cuff: "#b08f52", leg: "#b9975a" }),
  school_boy: outfit({ label: "School uniform", top: "shirt", c1: "#f4f7fb", short: true, shorts: true, belt: "#2a3a6a", leg: "#2a3a6a" }),
  school_girl: outfit({ label: "School frock", top: "shirt", c1: "#f4f7fb", short: true, bottom: "skirt", c2: "#2f55a8", zari: "#ffffff", shoe: "#38251d" }),
  worker: outfit({ label: "Work vest", top: "vest", c1: "#8a9ab0", c2: "#f28a1e", hat: "cap", hatC: "#f2c12a", leg: "#4a4038" })
};
var P = (o) => ({ stache: null, glass: null, ...o });
var PEOPLE = {
  // ---- the ten from the sheet ----
  mani: P({ te: "\u0C2E\u0C23\u0C3F", en: "Mani", role: "\u0C39\u0C40\u0C30\u0C4B", skin: "#cd8a6d", hair: "spikes", wear: "mani_check", sheetArt: true }),
  vijay: P({ te: "\u0C35\u0C3F\u0C1C\u0C2F\u0C4D", en: "Vijay", role: "\u0C2C\u0C46\u0C38\u0C4D\u0C1F\u0C4D \u0C2B\u0C4D\u0C30\u0C46\u0C02\u0C21\u0C4D", skin: "#ae7453", hair: "curls", hairC: "#3a2a1e", wear: "vijay_tee" }),
  pushpa: P({ te: "\u0C2A\u0C41\u0C37\u0C4D\u0C2A", en: "Pushpa", role: "\u0C2E\u0C23\u0C3F \u0C2D\u0C3E\u0C30\u0C4D\u0C2F", skin: "#cd8a6d", hair: "bun", mark: "bottu", lashes: true, lip: "#9c2a3e", earring: true, wear: "pink_saree", sheetArt: true }),
  amma: P({ te: "\u0C05\u0C2E\u0C4D\u0C2E", en: "Amma", role: "\u0C2E\u0C23\u0C3F \u0C05\u0C2E\u0C4D\u0C2E", skin: "#be7d5b", hair: "silverbun", hairC: "#b2bac2", mark: "bottu", lashes: true, lip: "#9c2a3e", earring: true, glass: "round", wear: "cream_saree" }),
  babai: P({ te: "\u0C2C\u0C3E\u0C2C\u0C3E\u0C2F\u0C4D", en: "Babai", role: "\u0C2C\u0C3E\u0C2C\u0C3E\u0C2F\u0C4D", skin: "#bd7e5e", hair: "tufts", hairC: "#dfe2e7", glass: "square", stache: "full", fat: 1.1, wear: "white_belt" }),
  sharma: P({ te: "\u0C36\u0C30\u0C4D\u0C2E \u0C17\u0C3E\u0C30\u0C41", en: "Sharma Garu", role: "\u0C2A\u0C15\u0C4D\u0C15\u0C3F\u0C02\u0C1F\u0C3F \u0C2A\u0C42\u0C1C\u0C3E\u0C30\u0C3F", skin: "#dd9d78", hair: "juttu", mark: "namam", glass: "round", frame: "#5e3a1a", stache: "thin", fat: 0.92, wear: "priest" }),
  rangarao: P({ te: "\u0C30\u0C02\u0C17\u0C3E\u0C30\u0C3E\u0C35\u0C41 \u0C17\u0C3E\u0C30\u0C41", en: "Rangarao Garu", role: "\u0C39\u0C4C\u0C38\u0C4D \u0C13\u0C28\u0C30\u0C4D", skin: "#a46547", hair: "tufts", hairC: "#343940", mark: "vibhuti", stache: "big", chain: true, fat: 1.18, wear: "owner" }),
  satish: P({ te: "\u0C38\u0C24\u0C40\u0C37\u0C4D", en: "Satish", role: "\u0C06\u0C2B\u0C40\u0C38\u0C4D \u0C2C\u0C3E\u0C38\u0C4D", skin: "#dd9a74", hair: "quiff", hairC: "#3a2a1e", glass: "square", wear: "navy_suit" }),
  vicky: P({ te: "\u0C35\u0C3F\u0C15\u0C4D\u0C15\u0C40", en: "Vicky", role: "\u0C2C\u0C3E\u0C38\u0C4D / \u0C30\u0C3F\u0C1A\u0C4D \u0C2B\u0C4D\u0C30\u0C46\u0C02\u0C21\u0C4D", skin: "#dd9a74", hair: "quiff", hairC: "#3a2a1e", goatee: true, wear: "maroon_blazer" }),
  nanna: P({ te: "\u0C28\u0C3E\u0C28\u0C4D\u0C28", en: "Nanna", role: "\u0C2E\u0C23\u0C3F \u0C28\u0C3E\u0C28\u0C4D\u0C28", skin: "#bd7d59", hair: "side", stache: "full", wear: "white_shirt" }),
  // ---- new people ----
  bujji: P({ te: "\u0C2C\u0C41\u0C1C\u0C4D\u0C1C\u0C3F", en: "Bujji", role: "\u0C2E\u0C23\u0C3F \u0C15\u0C42\u0C24\u0C41\u0C30\u0C41", skin: "#d4906f", hair: "pigtails", lashes: true, earring: true, blush: true, kid: 1, height: 0.68, wear: "school_girl" }),
  chintu: P({ te: "\u0C1A\u0C3F\u0C02\u0C1F\u0C42", en: "Chintu", role: "\u0C2A\u0C15\u0C4D\u0C15\u0C3F\u0C02\u0C1F\u0C3F \u0C2A\u0C3F\u0C32\u0C4D\u0C32\u0C3E\u0C21\u0C41", skin: "#b67a58", hair: "kid", kid: 1, height: 0.68, wear: "school_boy" }),
  lakshmi: P({ te: "\u0C32\u0C15\u0C4D\u0C37\u0C4D\u0C2E\u0C3F", en: "Lakshmi", role: "\u0C15\u0C42\u0C30\u0C17\u0C3E\u0C2F\u0C32 \u0C05\u0C2E\u0C4D\u0C2E\u0C3F", skin: "#a96a4a", hair: "longbraid", mark: "bottu", lashes: true, lip: "#9c2a3e", earring: true, wear: "festival_f" }),
  raju: P({ te: "\u0C30\u0C3E\u0C1C\u0C41", en: "Raju", role: "\u0C1F\u0C40 \u0C2E\u0C3E\u0C38\u0C4D\u0C1F\u0C30\u0C4D", skin: "#9c6446", hair: "side", stache: "full", wear: "tea_master" }),
  constable: P({ te: "\u0C15\u0C3E\u0C28\u0C3F\u0C38\u0C4D\u0C1F\u0C47\u0C2C\u0C41\u0C32\u0C4D", en: "Constable", role: "\u0C2A\u0C4B\u0C32\u0C40\u0C38\u0C4D", skin: "#b57553", hair: "side", hairC: "#241915", stache: "big", fat: 1.12, wear: "police" }),
  doctor: P({ te: "\u0C21\u0C3E\u0C15\u0C4D\u0C1F\u0C30\u0C4D \u0C17\u0C3E\u0C30\u0C41", en: "Doctor", role: "\u0C21\u0C3E\u0C15\u0C4D\u0C1F\u0C30\u0C4D", skin: "#d89874", hair: "bun", lashes: true, lip: "#9c2a3e", glass: "round", frame: "#3a4a6a", wear: "doctor" }),
  thatha: P({ te: "\u0C24\u0C3E\u0C24\u0C2F\u0C4D\u0C2F", en: "Thatayya", role: "\u0C24\u0C3E\u0C24\u0C2F\u0C4D\u0C2F", skin: "#b87a5a", hair: "tufts", hairC: "#dfe2e7", glass: "round", beard: "#e6e9ee", brow: "#cfd4da", mark: "vibhuti", wear: "owner" }),
  auto: P({ te: "\u0C36\u0C40\u0C28\u0C41", en: "Seenu", role: "\u0C06\u0C1F\u0C4B \u0C21\u0C4D\u0C30\u0C48\u0C35\u0C30\u0C4D", skin: "#8f5a40", hair: "curls", hairC: "#241915", stache: "full", wear: "driver" })
};
var SHEET10 = ["mani", "vijay", "pushpa", "amma", "babai", "sharma", "rangarao", "satish", "vicky", "nanna"];
var NEW = Object.keys(PEOPLE).filter((k) => !SHEET10.includes(k));
function wear(who, name) {
  const p = PEOPLE[who];
  if (!p) throw new Error("no person " + who);
  const o = WARDROBE[name ?? p.wear];
  if (!o) throw new Error("no outfit " + name);
  return { ...p, id: who, outfit: o };
}

// upload/actions.js
var s = Math.sin;
var PI = Math.PI;
var abs = Math.abs;
var blink = (t, seed = 0) => (t + seed * 1.37) % 3.1 < 0.12 ? 1 : 0;
var talkAt = (t) => 0.15 + 0.75 * abs(s(t * 11) * s(t * 3.7));
var step = (t, n) => Math.floor(t * n);
var ACTIONS = {
  idle: (t) => rest({ dy: s(t * 2.2) * 6, wL: [-432, -740 + s(t * 2.2) * 6], wR: [432, -740 + s(t * 2.2) * 6] }),
  walk: (t) => {
    const a = t * 6.2, c = Math.cos(a);
    return rest({ yaw: 0.55, lean: 0.04, dy: -abs(c) * 34, fL: [-122 + s(a) * 150, -78 - Math.max(0, c) * 95], fR: [122 - s(a) * 150, -78 - Math.max(0, -c) * 95], wL: [-400 + s(a) * 170, -760 - abs(s(a)) * 40], wR: [400 + s(a) * 170, -760 - abs(s(a)) * 40], tilt: s(a) * 0.02 });
  },
  run: (t) => {
    const a = t * 11, c = Math.cos(a);
    return rest({ yaw: 0.7, lean: 0.17, dy: -abs(c) * 85, fL: [-100 + s(a) * 240, -78 - Math.max(0, c) * 220], fR: [100 - s(a) * 240, -78 - Math.max(0, -c) * 220], wL: [-390 + s(a) * 260, -930 - s(a) * 90], wR: [390 + s(a) * 260, -930 + s(a) * 90], gL: "fist", gR: "fist", face: "shock" });
  },
  wave: (t) => rest({ wR: [610 + s(t * 9) * 90, -1380], bendR: 1, gR: "open", tilt: -0.05, face: "grin" }),
  talk: (t) => {
    const hands = (k) => ({ wR: k === 0 ? [500, -950 + s(t * 6) * 25] : [432, -740], gR: k === 0 ? "open" : "rest", wL: k === 1 ? [-500, -950 + s(t * 6) * 25] : [-432, -740], gL: k === 1 ? "open" : "rest" });
    const n = step(t, 1.3), u = ease((t * 1.3 - n) / 0.3), a = hands((n + 2) % 3), b = hands(n % 3), at = (S) => n ? [lerp(a["w" + S][0], b["w" + S][0], u), lerp(a["w" + S][1], b["w" + S][1], u)] : b["w" + S];
    return rest({ talk: talkAt(t), tilt: s(t * 2.4) * 0.05, wL: at("L"), wR: at("R"), gL: u < 0.5 && n ? a.gL : b.gL, gR: u < 0.5 && n ? a.gR : b.gR });
  },
  namaste: (t) => {
    const u = ease(t * 2.5);
    return rest({ wL: [lerp(-432, -88, u), lerp(-740, -960, u)], wR: [lerp(432, 88, u), lerp(-740, -960, u)], bendL: 1, bendR: -1, gL: "open", gR: "open", tilt: u * 0.08, nod: u * 30, face: "smile" });
  },
  point: (t) => {
    const u = ease(t * 4);
    return rest({ wR: [lerp(432, 700, u), lerp(-740, -1170, u)], gR: "point", lean: 0.04 * u, px: u, face: "shout", talk: talkAt(t) * 0.6 });
  },
  cheer: (t) => {
    const h = abs(s(t * 6));
    return rest({ dy: -h * 130, fL: [-170, -78 - h * 130], fR: [170, -78 - h * 130], wL: [-590, -1560 - h * 60], wR: [590, -1560 - h * 60], bendL: -1, bendR: 1, gL: "open", gR: "open", face: "laugh" });
  },
  clap: (t) => {
    const g = 40 + abs(s(t * 13)) * 150;
    return rest({ wL: [-g, -940], wR: [g, -940], gL: "open", gR: "open", face: "grin", dy: -abs(s(t * 6.5)) * 12 });
  },
  jumpshock: (t) => {
    const u = clamp(t / 0.55), h = s(u * PI);
    return rest({ dy: -h * 240, squash: u >= 1 && t < 0.75 ? 0.6 : 0, fL: [-210, -78 - h * 260], fR: [210, -78 - h * 260], wL: [-640, -1250], wR: [640, -1250], bendL: -1, bendR: 1, gL: "open", gR: "open", face: "shock" });
  },
  scared: (t) => {
    const j = s(t * 40) * 9;
    return rest({ dx: j, wL: [-150 + j, -1190], wR: [150 + j, -1190], bendL: 1, bendR: -1, lean: -0.05, dy: 25, face: "scared" });
  },
  angry: (t) => {
    const st = abs(s(t * 8));
    return rest({ lean: 0.05, tilt: s(t * 16) * 0.03, fR: [150, -78 - st * 110], wL: [-540, -930 - st * 60], wR: [540, -930 - st * 60], bendL: -1, bendR: 1, gL: "fist", gR: "fist", face: "angry" });
  },
  cry: (t) => rest({ wL: [-205, -1380 + s(t * 7) * 18], wR: [205, -1380 - s(t * 7) * 18], gL: "fist", gR: "fist", nod: 55 + s(t * 7) * 15, dy: abs(s(t * 7)) * 14, face: "cry" }),
  laugh: (t) => {
    const h = abs(s(t * 9));
    return rest({ lean: -0.06, wL: [-110, -800 + h * 30], wR: [500, -840 - h * 40], bendL: 1, tilt: -0.08 + s(t * 4.5) * 0.04, dy: -h * 28, face: "laugh" });
  },
  think: (t) => rest({ wR: [120, -1270], bendR: 1, wL: [60, -920], bendL: 1, gR: "point", tilt: 0.1 + s(t * 1.4) * 0.03, face: "think" }),
  shrug: (t) => {
    const u = ease(t * 3);
    return rest({ wL: [lerp(-432, -590, u), lerp(-740, -1050, u)], wR: [lerp(432, 590, u), lerp(-740, -1050, u)], gL: "open", gR: "open", bendL: 1, bendR: -1, tilt: u * 0.13, face: "neutral", dy: -s(u * PI) * 25 });
  },
  facepalm: (t) => {
    const u = ease(t * 3);
    return rest({ wR: [lerp(432, 60, u), lerp(-740, -1520, u)], bendR: 1, gR: "open", nod: 70 * u, tilt: -0.06 * u, face: u > 0.7 ? "tired" : "neutral" });
  },
  hips: (t) => rest({ wL: [-290, -770], wR: [290, -770], bendL: 1, bendR: -1, gL: "fist", gR: "fist", tilt: s(t * 2) * 0.04, face: "smug" }),
  folded: (t) => rest({ wL: [140, -900], wR: [-140, -870], bendL: 1, bendR: -1, gL: "fist", gR: "fist", dy: s(t * 2) * 5, face: "smug", frontArms: true }),
  beg: (t) => {
    const k = s(t * 8) * 28;
    return rest({ wL: [-80, -990 + k], wR: [80, -990 + k], gL: "open", gR: "open", lean: 0, nod: 40, dy: 60, kL: 1, kR: -1, face: "sad" });
  },
  shy: (t) => rest({ wL: [-60, -720], wR: [60, -720], tilt: 0.13 + s(t * 2) * 0.03, fR: [60, -100], face: "shy", py: 0.8 }),
  dance: (t) => {
    const a = t * 7, k = step(t, 7 / PI) % 2, up = 0.5 - 0.5 * s(a), at = (x0, y0, x1, y1) => [lerp(x0, x1, up), lerp(y0, y1, up)];
    return rest({ dx: s(a) * 90, lean: s(a) * 0.08, dy: -abs(Math.cos(a)) * 60, tilt: -s(a) * 0.1, fL: [-150, -78 - (k ? abs(s(a)) * 120 : 0)], fR: [150, -78 - (k ? 0 : abs(s(a)) * 120)], wL: at(-280, -800, -620, -1500), wR: at(620, -1500, 280, -800), bendL: 1 - 2 * up, bendR: 1 - 2 * up, gL: "open", gR: "open", face: "laugh" });
  },
  thumbsup: (t) => {
    const u = ease(t * 4);
    return rest({ wR: [lerp(432, 520, u), lerp(-740, -1050, u)], gR: "thumb", face: "wink", tilt: -0.07 * u });
  },
  sit: (t) => rest({ sit: 1, fL: [-230, -78], fR: [230, -78], wL: [-250, -600], wR: [250, -600], bendL: -1, bendR: 1, dy: s(t * 2) * 4 }),
  sleep: (t) => rest({ sit: 1, fL: [-230, -78], fR: [230, -78], wL: [-130, -620], wR: [130, -620], tilt: 0.22 + s(t * 1.6) * 0.03, nod: 70 + s(t * 1.6) * 22, face: "sleep" }),
  bow: (t) => {
    const u = ease(t * 2);
    return rest({ dy: 130 * u, nod: 190 * u, squash: 0.35 * u, wL: [lerp(-432, -230, u), lerp(-740, -420, u)], wR: [lerp(432, 230, u), lerp(-740, -420, u)], kL: 1, kR: -1, face: "smile" });
  },
  drink: (t) => {
    const u = ease(s(t * 2.2) * 1.6 + 0.3);
    return rest({ prop: "tea", wR: [lerp(470, 130, u), lerp(-900, -1250, u)], bendR: 1, gR: "fist", tilt: -0.08 * u, face: u > 0.85 ? "sleep" : "smile" });
  },
  phone: (t) => rest({ prop: "phone", wR: [440, -1400], bendR: 1, gR: "fist", talk: talkAt(t), tilt: -0.1 + s(t * 2) * 0.03, wL: [-480, -900 + s(t * 5) * 40], gL: "open" }),
  scroll: (t) => rest({ prop: "phone", wR: [150, -900], bendR: 1, wL: [-130, -860 + s(t * 6) * 18], gL: "point", nod: 40, py: 1, px: 0.4, face: step(t, 0.6) % 2 ? "grin" : "neutral" }),
  read: (t) => rest({ prop: "book", propHand: "R", wR: [110, -960], wL: [-130, -940], gL: "fist", gR: "fist", nod: 45, py: 1, px: s(t * 2), face: "neutral" }),
  money: (t) => rest({ prop: "money", wR: [330, -1e3], wL: [-60, -880 + abs(s(t * 7)) * 70], gL: "open", face: "grin", px: 0.8, py: 0.5 }),
  offer: (t) => {
    const u = ease(t * 2);
    return rest({ prop: "laddu", wR: [lerp(432, 560, u), lerp(-740, -980, u)], gR: "open", wL: [-420, -760], face: "grin", tilt: -0.05 * u, lean: 0.04 * u });
  },
  aarti: (t) => rest({ prop: "aarti", wR: [250 + Math.cos(t * 2.8) * 190, -1050 + s(t * 2.8) * 160], wL: [-80, -920], gR: "open", gL: "open", face: "sleep", nod: 20 }),
  carry: (t) => {
    const a = t * 5.5;
    return rest({ prop: "bag", yaw: 0.5, wR: [440 + s(a) * 40, -760], lean: -0.04, dy: -abs(Math.cos(a)) * 28, fL: [-122 + s(a) * 130, -78 - Math.max(0, Math.cos(a)) * 80], fR: [122 - s(a) * 130, -78 - Math.max(0, -Math.cos(a)) * 80], wL: [-420 + s(a) * 140, -760], face: "tired", gR: "fist" });
  },
  umbrella: (t) => rest({ prop: "umbrella", wR: [470, -1080], bendR: 1, gR: "fist", dy: s(t * 2) * 5, face: "smile" }),
  oldwalk: (t) => {
    const a = t * 3, c = Math.cos(a);
    return rest({ prop: "stick", yaw: 0.5, lean: 0.14, nod: 25, dy: 20 - abs(c) * 14, fL: [-122 + s(a) * 80, -78 - Math.max(0, c) * 45], fR: [122 - s(a) * 80, -78 - Math.max(0, -c) * 45], wR: [520 + s(a) * 60, -720], wL: [-260, -720], gR: "fist", face: "tired" });
  },
  throwball: (t) => {
    const u = t % 1.6 / 1.6, up = s(clamp(u * 1.4) * PI);
    return rest({ prop: "ball", wR: [430, -900 - up * 560], bendR: 1, gR: "open", py: -up, face: "grin", dy: -up * 40 });
  },
  back: () => rest({ back: true })
};
var act = (name, t, extra = {}) => {
  const f = ACTIONS[name];
  if (!f) throw new Error("no action " + name);
  const p = f(t);
  if (!p.blink) p.blink = blink(t, name.length);
  return { ...p, ...extra };
};
function mix(a, b, u) {
  u = ease(u);
  const out = { ...u < 0.5 ? a : b };
  for (const k in a) {
    const x = a[k], y = b[k];
    if (typeof x === "number" && typeof y === "number" && !k.startsWith("bend") && !k.startsWith("k")) out[k] = lerp(x, y, u);
    else if (Array.isArray(x)) out[k] = [lerp(x[0], y[0], u), lerp(x[1], y[1], u)];
  }
  return out;
}
ACTIONS.pickup = (t) => {
  const u = clamp(t / 1.6), down = ease(clamp(u / 0.45)) * (1 - ease(clamp((u - 0.55) / 0.45))), got = u > 0.5;
  return rest({ yaw: 1, lean: 0.62 * down, crouch: 1.5 * down, dy: 250 * down, wR: [lerp(394, 640, down), lerp(-715, -330, down)], wL: [lerp(-430, 300, down), lerp(-722, -330, down)], gR: got ? "grip" : "open", gL: "rest", face: got ? "grin" : "think", nod: 30 * down });
};
ACTIONS.give = (t) => {
  const u = ease(t * 2.2);
  return rest({ yaw: 1, lean: 0.12 * u, wR: [lerp(394, 700, u), lerp(-715, -1e3, u)], gR: "grip", face: "grin" });
};
ACTIONS.hold = () => rest({ wR: [470, -960], bendR: 1, gR: "grip", face: "smile" });
ACTIONS.holdboth = () => rest({ wL: [-290, -880], wR: [290, -880], bendL: 1, bendR: -1, gL: "grip", gR: "grip", face: "smile" });
ACTIONS.crouch = (t) => {
  const u = ease(t * 2.5);
  return rest({ crouch: 1.6 * u, dy: 270 * u, lean: 0.05 * u, wL: [-330, lerp(-722, -420, u)], wR: [330, lerp(-712, -420, u)], face: "smile" });
};
ACTIONS.bendover = (t) => {
  const u = ease(t * 2);
  return rest({ yaw: 1, lean: 0.75 * u, dy: 60 * u, crouch: 0.4 * u, wR: [lerp(394, 620, u), lerp(-715, -420, u)], face: "think" });
};

// upload/fx.js
var hash = (i, k) => {
  const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
function lamp(c, w, h, { color = "#ffb45a", from = [-1, -0.4], strength = 0.6 } = {}) {
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = "source-atop";
  const x = w / 2 + from[0] * w * 0.45, y = h / 2 + from[1] * h * 0.45, g = c.createRadialGradient(x, y, w * 0.05, x, y, w * 0.8);
  const rgb = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16)).join(",");
  g.addColorStop(0, `rgba(${rgb},${0.55 * strength})`);
  g.addColorStop(0.5, `rgba(${rgb},${0.2 * strength})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  const s2 = c.createLinearGradient(x, y, w - x, h - y);
  s2.addColorStop(0.35, "rgba(20,10,45,0)");
  s2.addColorStop(1, `rgba(20,10,45,${0.4 * strength})`);
  c.fillStyle = s2;
  c.fillRect(0, 0, w, h);
  c.restore();
}
function wet(c, w, h, amount, t) {
  if (amount <= 0) return;
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = "source-atop";
  c.fillStyle = `rgba(25,45,95,${0.2 * amount})`;
  c.fillRect(0, 0, w, h);
  const r = w / 260;
  for (let i = 0; i < 90 * amount; i++) {
    const speed = 0.08 + hash(i, 3) * 0.22, x = w * (0.2 + hash(i, 1) * 0.6), y = h * (0.08 + (hash(i, 2) + t * speed) % 1 * 0.84);
    c.fillStyle = "rgba(205,230,255,.55)";
    c.beginPath();
    c.ellipse(x, y, r * 0.8, r * 1.9, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "rgba(255,255,255,.95)";
    c.beginPath();
    c.arc(x - r * 0.2, y + r * 0.8, r * 0.45, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();
}
export {
  ACTIONS,
  BONES,
  EXPR,
  EXPRESSIONS,
  INK2 as INK,
  LEN,
  NEW,
  PEOPLE,
  PROPS,
  SHEET10,
  WARDROBE,
  act,
  anchors,
  blush,
  capsule,
  chair,
  clamp,
  drawBones,
  drawMani,
  ease,
  eye,
  grip,
  hand,
  ik,
  isSide,
  lamp,
  lerp,
  mix,
  mouth,
  reach,
  rest,
  shape,
  solve,
  wear,
  wet
};
