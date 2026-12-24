// World simulation — player, stones, crates, townsfolk, errands, saves.
'use strict';
TV.World = {
  player: { x: 1240, y: 900, vx: 0, vy: 0, dir: 1, vehicle: null, carrying: false, walk: 0 },
  cam: { x: 1300, y: 850 },
  coins: 25, day: 1, clock: 0.35, // 0..1 of a day
  activeErrand: null, doneErrands: 0, toast: '', toastT: 0,
  stones: [], crates: [], clickTarget: null, dialog: null,

  reset() {
    // 14 loose counterweight stones scattered near anchors and depots.
    const spots = [[340,700],[560,430],[680,600],[280,1020],[1020,1280],[1120,520],
      [2260,700],[2040,430],[1920,600],[2320,1020],[1580,1280],[1480,520],[1180,980],[1420,980]];
    this.stones = spots.map((s,i)=>({ id:'stone'+i, x:s[0], y:s[1], anchor:null, carried:false }));
    this.crates = Array.from({length:14},(_,i)=>({
      x: 500 + (i*173)%1700, y: 380 + (i*211)%950, vx: 0, kind: i%3===0 ? 'boulder' : 'crate',
    }));
    for (const f of TV.TOWNSFOLK) {
      const t = f.phase < 1 ? f.phase : 2 - f.phase;
      const a = TV.districtById(f.home), b = TV.districtById(f.work);
      f.x = a.x + (b.x-a.x)*t; f.y = a.y + (b.y-a.y)*t;
    }
    TV.Tilt.recompute(); TV.Tilt.angle = TV.Tilt.target;
  },

  seatStone(stone, anchor) {
    stone.anchor = anchor.id; stone.x = anchor.x; stone.y = anchor.y - 26;
    anchor.stone = true; TV.Tilt.recompute();
  },
  unseatStone(stone) {
    const a = TV.ANCHORS.find(x=>x.id===stone.anchor);
    if (a) a.stone = false;
    stone.anchor = null; TV.Tilt.recompute();
  },
  // F: pick up / drop a stone, seating it when beside an empty anchor.
  interactStone() {
    const p = this.player;
    if (p.carrying) {
      const stone = this.stones.find(s=>s.carried);
      const anchor = TV.ANCHORS.find(a=>!a.stone && Math.hypot(a.x-p.x,a.y-p.y) < 90);
      stone.carried = false; p.carrying = false;
      if (anchor) { this.seatStone(stone, anchor); this.say('Stone seated on ' + anchor.name + ' — valley tilts to ' + TV.Tilt.target.toFixed(0) + '°'); TV.Audio.thunk(); }
      else { stone.x = p.x + 30*p.dir; stone.y = p.y + 10; this.say('Stone set down. Seat it on an anchor to tilt the valley.'); }
      return;
    }
    const stone = this.stones.find(s=>!s.carried && Math.hypot(s.x-p.x,s.y-p.y) < 80);
    if (!stone) { this.say('No counterweight stone within reach.'); return; }
    if (stone.anchor) this.unseatStone(stone);
    stone.carried = true; p.carrying = true;
    this.say('Hauling a counterweight. F beside an anchor seats it.');
    TV.Audio.pickup();
  },
  // E: mount / dismount the nearest vehicle.
  interactVehicle() {
    const p = this.player;
    if (p.vehicle) { p.vehicle.rider = false; this.say('Stepped off the ' + p.vehicle.name + '.'); p.vehicle = null; return; }
    const v = TV.VEHICLES.find(v=>Math.hypot(v.x-p.x,v.y-p.y) < 95);
    if (!v) { this.say('No vehicle within reach.'); return; }
    v.rider = true; p.vehicle = v;
    this.say('Riding the ' + v.name + ' — ' + v.note + '.');
    TV.Audio.bell();
  },
  // Q: take the next errand from the dispatch board / giver.
  takeErrand() {
    if (this.activeErrand) { this.say('Finish "' + this.activeErrand.title + '" first.'); return; }
    const e = TV.ERRANDS.find(e=>e.state==='board');
    if (!e) { this.say('The dispatch board is empty — every errand done!'); return; }
    e.state = 'active'; this.activeErrand = e;
    this.say('Errand taken: ' + e.title + ' → ' + TV.districtById(e.to).name + ' (' + e.need + ', ' + e.pay + ' coins)');
    TV.Audio.bell();
  },
  checkErrand() {
    const e = this.activeErrand; if (!e) return;
    const d = TV.districtById(e.to), p = this.player;
    if (Math.hypot(d.x-p.x, d.y-p.y) < 150) {
      if (TV.Tilt.meets(e.need)) {
        e.state = 'done'; this.activeErrand = null; this.doneErrands++;
        this.coins += e.pay;
        this.say('✓ Errand complete: ' + e.title + '  +' + e.pay + ' coins');
        TV.Audio.fanfare(); this.save();
      } else if (this.toastT <= 0) {
        this.say('Here, but the valley must be ' + e.need + ' (now ' + TV.Tilt.label() + '). Haul stones!');
      }
    }
  },
  talk() {
    const p = this.player;
    const f = TV.TOWNSFOLK.find(f=>Math.hypot(f.x-p.x,f.y-p.y) < 80);
    this.dialog = f ? { name: f.name, line: f.line } : null;
    if (f) TV.Audio.blip();
  },
  say(msg) { this.toast = msg; this.toastT = 4.5; },

  update(dt, keys) {
    const p = this.player;
    let dx = (keys.right?1:0) - (keys.left?1:0);
    let dy = (keys.down?1:0) - (keys.up?1:0);
    if ((dx||dy) ) this.clickTarget = null;
    if (this.clickTarget && !dx && !dy) {
      const tx = this.clickTarget.x - p.x, ty = this.clickTarget.y - p.y;
      const dist = Math.hypot(tx,ty);
      if (dist < 14) this.clickTarget = null; else { dx = tx/dist; dy = ty/dist; }
    }
    const len = Math.hypot(dx,dy) || 1; dx/=len; dy/=len;
    let speed = 215 * (p.vehicle ? p.vehicle.speed : 1) * (p.carrying ? 0.72 : 1);
    speed *= TV.Tilt.slopeFactor(dx); // uphill into the raised side is slower
    if (p.vehicle && p.vehicle.name === 'River Barge')
      speed *= (TV.Tilt.flow() === 0 ? 0.35 : (Math.sign(dx) === TV.Tilt.flow() || dx === 0 ? 1.25 : 0.3));
    p.x = Math.max(60, Math.min(TV.WORLD.w-60, p.x + dx*speed*dt));
    p.y = Math.max(60, Math.min(TV.WORLD.h-60, p.y + dy*speed*dt));
    if (dx) p.dir = Math.sign(dx);
    if (dx||dy) p.walk += dt * (p.vehicle ? 2 : 9);
    if (p.vehicle) { p.vehicle.x = p.x; p.vehicle.y = p.y + 18; }
    const carried = this.stones.find(s=>s.carried);
    if (carried) { carried.x = p.x - 26*p.dir; carried.y = p.y + 16; }

    // Loose crates and boulders roll toward the low side.
    for (const c of this.crates) {
      c.vx += TV.Tilt.rollAccel() * dt;
      c.vx *= Math.pow(0.4, dt);
      c.x += c.vx * dt;
      if (c.x < 90 || c.x > TV.WORLD.w-90) { c.x = Math.max(90, Math.min(TV.WORLD.w-90, c.x)); c.vx *= -0.35; }
    }
    // Townsfolk walk home <-> work routes all day.
    for (const f of TV.TOWNSFOLK) {
      f.phase = (f.phase + dt * f.speed * 0.14) % 2;
      const t = f.phase < 1 ? f.phase : 2 - f.phase;
      const a = TV.districtById(f.home), b = TV.districtById(f.work);
      const wob = Math.sin((f.phase*9 + f.x) * 0.7) * 40;
      f.x = a.x + (b.x-a.x)*t + wob*0.4;
      f.y = a.y + (b.y-a.y)*t + Math.cos(f.phase*7)*36;
    }
    this.clock += dt / 240; // a day every four minutes
    if (this.clock >= 1) { this.clock -= 1; this.day++; this.say('Day ' + this.day + ' in Tiltvale. The valley still seesaws.'); }
    if (this.toastT > 0) this.toastT -= dt;
    TV.Tilt.update(dt);
    this.checkErrand();
    // Camera eases after the player.
    this.cam.x += (p.x - this.cam.x) * Math.min(1, dt*4);
    this.cam.y += (p.y - this.cam.y) * Math.min(1, dt*4);
  },
  save() {
    try { localStorage.setItem('tiltvale-save', JSON.stringify({
      coins:this.coins, day:this.day, done:this.doneErrands,
      errands:TV.ERRANDS.map(e=>e.state),
      anchors:TV.ANCHORS.map(a=>a.stone),
    })); } catch(e) {}
  },
  load() {
    try {
      const s = JSON.parse(localStorage.getItem('tiltvale-save') || 'null');
      if (!s) return false;
      this.coins = s.coins; this.day = s.day; this.doneErrands = s.done;
      s.errands.forEach((st,i)=>{ TV.ERRANDS[i].state = st === 'active' ? 'board' : st; });
      s.anchors.forEach((on,i)=>{
        if (on) { const stone = this.stones.find(x=>!x.anchor && !x.carried);
          if (stone) this.seatStone(stone, TV.ANCHORS[i]); }
      });
      TV.Tilt.angle = TV.Tilt.target;
      return true;
    } catch(e) { return false; }
  },
};
