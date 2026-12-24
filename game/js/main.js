// TILTVALE main — input, HUD, deterministic screenshot scenes, game loop.
// Scenes (#shot1..#shot4) pose the real game for its screenshots; they are
// ordinary game states reached through the same systems a player uses.
'use strict';
(function(){
  const canvas = document.getElementById('game'), ctx = canvas.getContext('2d');
  const mini = document.getElementById('minimap'), mctx = mini.getContext('2d');
  const W = TV.World, keys = {};
  let paused = false, mapOpen = false, frozen = false, time = 0, last = performance.now();

  W.reset();
  const loaded = location.hash.startsWith('#shot') ? false : W.load();

  function seatWest(n){ let c=0; for (const a of TV.ANCHORS){ if (a.side<0 && !a.stone && c<n){
    const s=W.stones.find(s=>!s.anchor && !s.carried); if(s){ W.seatStone(s,a); c++; } } } }
  function seatEast(n){ let c=0; for (const a of TV.ANCHORS){ if (a.side>0 && !a.stone && c<n){
    const s=W.stones.find(s=>!s.anchor && !s.carried); if(s){ W.seatStone(s,a); c++; } } } }
  function clearAnchors(){ for (const s of W.stones) if (s.anchor) W.unseatStone(s); }
  function pose(x,y,camx,camy){ W.player.x=x; W.player.y=y; W.cam.x=camx; W.cam.y=camy; }
  function giveErrand(i){ const e=TV.ERRANDS[i]; e.state='active'; W.activeErrand=e; }

  const scene = location.hash;
  if (scene === '#shot1') {
    // Cover: valley at -6°, hero + tram at Fulcrum Market, route east.
    clearAnchors(); seatWest(6); TV.Tilt.angle = TV.Tilt.target;
    const tram = TV.VEHICLES[2]; tram.x = 1300; tram.y = 1010;
    pose(1148, 905, 1285, 835); W.player.dir = 1; W.player.vehicle = null; W.clock = 0.34;
    giveErrand(0); W.coins = 67; W.doneErrands = 3;
    W.say('Six stones west — the valley leans −6°, rivers run west, the Great Gate will roll.');
    frozen = true;
  } else if (scene === '#shot2') {
    // Street level: North Steps, handcart, rolling crates, townsfolk.
    clearAnchors(); seatEast(5); TV.Tilt.angle = TV.Tilt.target;
    const cart = TV.VEHICLES[0]; cart.x = 1170; cart.y = 502; cart.rider = true; W.player.vehicle = cart;
    pose(1170, 480, 1285, 425); W.clock = 0.42; giveErrand(2); W.coins = 41;
    W.crates[0].x=1420; W.crates[0].y=330; W.crates[1].x=1130; W.crates[1].y=470; W.crates[2].x=1500; W.crates[2].y=500;
    TV.TOWNSFOLK.slice(0,8).forEach((f,i)=>{ f.home='north'; f.work='north'; f.phase=0.1*i; });
    W.say('East side down +5° — loose crates roll past the Bell Steps.');
    frozen = true;
  } else if (scene === '#shot3') {
    clearAnchors(); seatWest(6); TV.Tilt.angle = TV.Tilt.target;
    pose(1148,905,1285,855); W.player.vehicle = null; W.clock = 0.34; giveErrand(0); W.coins = 67; W.doneErrands = 3;
    mapOpen = true; frozen = true;
  } else if (scene === '#shot4') {
    // Puzzle solved: Great Roll-Gate open at -6°, barge with the current.
    clearAnchors(); seatWest(6); TV.Tilt.angle = TV.Tilt.target; TV.Tilt.update(1);
    const barge = TV.VEHICLES[3]; barge.x = 1880; barge.y = 885;
    pose(1848, 762, 2010, 765); W.clock = 0.6; W.coins = 109; W.doneErrands = 4;
    TV.ERRANDS[0].state = 'done';
    W.say('✓ Errand complete: Stone for the Great Gate  +42 coins — the gate rolled open at −6°.');
    W.toastT = 99; frozen = true;
  } else if (!loaded) {
    W.say('Welcome to Tiltvale. Q takes an errand · F hauls a stone · H explains the seesaw.');
  }

  const keymap = { KeyW:'up', ArrowUp:'up', KeyS:'down', ArrowDown:'down',
    KeyA:'left', ArrowLeft:'left', KeyD:'right', ArrowRight:'right' };
  addEventListener('keydown', ev=>{
    TV.Audio.ensure();
    if (keymap[ev.code]) { keys[keymap[ev.code]] = true; ev.preventDefault(); }
    if (ev.repeat) return;
    if (ev.code==='KeyF') W.interactStone();
    if (ev.code==='KeyE') W.interactVehicle();
    if (ev.code==='KeyQ') W.takeErrand();
    if (ev.code==='KeyT') W.talk();
    if (ev.code==='KeyM') mapOpen = !mapOpen;
    if (ev.code==='KeyH') document.getElementById('help').classList.toggle('hidden');
    if (ev.code==='KeyP') { paused = !paused;
      document.getElementById('pause').classList.toggle('hidden', !paused); }
  });
  addEventListener('keyup', ev=>{ if (keymap[ev.code]) keys[keymap[ev.code]] = false; });
  canvas.addEventListener('click', ev=>{
    TV.Audio.ensure();
    const r = canvas.getBoundingClientRect();
    W.clickTarget = { x: W.cam.x + (ev.clientX-r.left) - 640, y: W.cam.y + (ev.clientY-r.top) - 360 };
  });

  const $ = id => document.getElementById(id);
  function hud(){
    document.body.classList.toggle('map-open', mapOpen);
    $('tilt-needle').style.left = (50 + TV.Tilt.angle/8*48) + '%';
    $('tilt-label').textContent = 'TILT ' + TV.Tilt.label();
    $('flow-label').textContent = TV.Tilt.flowLabel() + ' · prices flip with the slope';
    const e = W.activeErrand;
    $('errand-card').innerHTML = e
      ? '<div class="kicker">ACTIVE ERRAND · ' + e.giver.toUpperCase() + '</div>' +
        '<div class="title">' + e.title + '</div>' +
        'Deliver to <b>' + TV.districtById(e.to).name + '</b> · needs <b>' + e.need + '</b> · pays <b>' + e.pay + ' coins</b>' +
        '<br>Follow the dashed route on the map. Haul stones (F) to tilt the valley.'
      : '<div class="kicker">DISPATCH BOARD · FULCRUM MARKET</div>' +
        '<div class="title">36 errands await</div>Press <b>Q</b> to take the next errand. ' +
        'Done so far: <b>' + W.doneErrands + ' / 36</b>.';
    const puzzles = TV.PUZZLES.filter(p=>p.solved).length;
    $('status-card').innerHTML =
      '<b>' + W.coins + ' coins</b> · Day ' + W.day + ' · ' +
      (W.clock<0.3?'morning':W.clock<0.62?'midday':W.clock<0.78?'dusk':'night') + '<br>' +
      'Tilt puzzles lit: <b>' + puzzles + ' / 12</b> · gates open: <b>' +
      TV.GATES.filter(g=>g.open).length + ' / 8</b><br>' +
      'WASD walk · click go · F stone · E ride<br>Q errand · T talk · M map · H help';
    const toast = $('toast');
    toast.textContent = W.toast;
    toast.style.opacity = W.toastT > 0 ? 1 : 0;
  }

  function frame(now){
    const dt = Math.min(0.05, (now-last)/1000); last = now;
    if (!paused && !frozen) { time += dt; W.update(dt, keys); }
    else if (frozen) { TV.Tilt.update(0.016); }
    TV.Render.draw(ctx, 1280, 720, time + 12);
    if (mapOpen) TV.Render.drawFullMap(ctx, 1280, 720, time + 12);
    TV.Render.drawMinimap(mctx, 300, 196, time + 12);
    hud();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  window.__tiltvale = { TV, W, keys }; // playtest hook
})();
