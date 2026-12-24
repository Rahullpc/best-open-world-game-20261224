// Tilt engine — the valley is a seesaw on the Fulcrum Stone.
// Counterweight stones seated on west anchors pull the tilt negative
// (west side down); east anchors pull it positive. Everything reads it:
// river flow, slope speed, rolling crates, roll-gates, market prices.
'use strict';
TV.Tilt = {
  MIN: -8, MAX: 8, DEG_PER_STONE: 1.0,
  angle: 0, target: 0, // eased toward target so the world visibly settles

  recompute() {
    let sum = 0;
    for (const a of TV.ANCHORS) if (a.stone) sum += a.side * this.DEG_PER_STONE;
    this.target = Math.max(this.MIN, Math.min(this.MAX, sum));
    return this.target;
  },
  update(dt) {
    const d = this.target - this.angle;
    this.angle += d * Math.min(1, dt * 1.6);
    if (Math.abs(d) < 0.005) this.angle = this.target;
    for (const g of TV.GATES) {
      g.open = g.op === '<=' ? this.angle <= g.deg + 0.001 : this.angle >= g.deg - 0.001;
      g.roll += ((g.open ? 1 : 0) - g.roll) * Math.min(1, dt * 2.2);
    }
    this.updatePuzzles();
  },
  // Rivers run toward the low side; at level they barely move.
  flow() { return Math.abs(this.angle) < 0.4 ? 0 : (this.angle < 0 ? -1 : 1); },
  flowLabel() {
    const f = this.flow();
    return f === 0 ? 'rivers slack' : f < 0 ? 'rivers run WEST ◀' : 'rivers run EAST ▶';
  },
  // Walking east is uphill when the east side is raised (tilt negative).
  slopeFactor(dx) { return 1 - dx * this.angle * 0.045; },
  // Loose things roll toward the low side.
  rollAccel() { return this.angle * 14; },
  // Market prices: goods from the raised side cost more to haul down.
  price(districtId) {
    const d = TV.districtById(districtId);
    const side = d.x < TV.WORLD.fulcrumX - 60 ? -1 : d.x > TV.WORLD.fulcrumX + 60 ? 1 : 0;
    return Math.max(60, Math.round(100 - side * this.angle * 6));
  },
  meets(need) {
    const a = this.angle;
    if (need === 'any tilt') return true;
    if (need === 'tilt exactly 0°') return Math.abs(a) < 0.5;
    let m = need.match(/tilt ≤ (−?\d+)°/); if (m) return a <= parseFloat(m[1].replace('−','-')) + 0.01;
    m = need.match(/tilt ≥ \+?(\d+)°/); if (m) return a >= parseFloat(m[1]) - 0.01;
    m = need.match(/\|tilt\| ≤ (\d+)°/); if (m) return Math.abs(a) <= parseFloat(m[1]) + 0.01;
    m = need.match(/\|tilt\| ≥ (\d+)°/); if (m) return Math.abs(a) >= parseFloat(m[1]) - 0.01;
    return true;
  },
  updatePuzzles() {
    const a = this.angle, P = TV.PUZZLES;
    P[0].solved = a <= -4; P[1].solved = a <= -3; P[2].solved = Math.abs(a) < 0.5;
    P[3].solved = a <= -5; P[4].solved = a >= 6; P[5].solved = a <= -6;
    P[6].solved = a >= 5; P[7].solved = Math.abs(a) >= 4; P[8].solved = a >= 4;
    P[9].solved = a >= 3; P[10].solved = Math.abs(a) <= 1; P[11].solved = Math.abs(a) < 0.5;
  },
  label() {
    const a = this.angle;
    const side = a < -0.4 ? 'WEST DOWN' : a > 0.4 ? 'EAST DOWN' : 'LEVEL';
    return (a > 0 ? '+' : '') + a.toFixed(1) + '° ' + side;
  },
};
