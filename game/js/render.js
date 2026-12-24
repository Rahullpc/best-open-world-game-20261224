// Rendering — Warm Editorial valley: cream paper, Georgia serif labels,
// terracotta roofs, teal rivers. The whole world visibly rotates with the
// tilt so the seesaw reads in a single frame.
'use strict';
function mulberry(seed){ return function(){ seed|=0; seed=seed+0x6D2B79F5|0; let t=Math.imul(seed^seed>>>15,1|seed); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
const INK = '#3a2417', CREAM = '#f7ecd2', TERRA = '#b4552d', TEAL = '#2e7f7a';

TV.Render = {
  buildings: null,
  buildTown() {
    this.buildings = [];
    TV.DISTRICTS.forEach((d,di)=>{
      if (d.id==='rim') return;
      const rnd = mulberry(1000+di*77);
      const n = d.id==='fulcrum' ? 20 : 15;
      for (let i=0;i<n;i++){
        const ang = rnd()*Math.PI*2, rad = 120 + rnd()*(d.r-150);
        this.buildings.push({ x:d.x+Math.cos(ang)*rad, y:d.y+Math.sin(ang)*rad*0.78,
          w:44+rnd()*40, h:36+rnd()*30, roof:d.roof, seed:rnd() });
      }
    });
  },
  label(ctx, text, x, y, size, color, bg) {
    ctx.font = 'bold ' + size + 'px Georgia, serif';
    const w = ctx.measureText(text).width;
    if (bg) { ctx.fillStyle = 'rgba(247,236,210,0.88)';
      ctx.beginPath(); ctx.roundRect(x-w/2-7, y-size-4, w+14, size+10, 6); ctx.fill();
      ctx.strokeStyle = 'rgba(58,36,23,0.35)'; ctx.lineWidth = 1; ctx.stroke(); }
    ctx.fillStyle = color || INK; ctx.textAlign = 'center';
    ctx.fillText(text, x, y);
  },
  draw(ctx, W, H, time) {
    if (!this.buildings) this.buildTown();
    const cam = TV.World.cam, tilt = TV.Tilt.angle;
    ctx.fillStyle = '#e9dcbc'; ctx.fillRect(0,0,W,H);
    ctx.save();
    ctx.translate(W/2, H/2);
    ctx.rotate(tilt * 0.0042); // the seesaw, visible: -6° leans the frame
    ctx.translate(-W/2, -H/2);
    ctx.translate(W/2 - cam.x, H/2 - cam.y);
    this.drawWorld(ctx, time, 1);
    ctx.restore();
    // Day-cycle tint (morning clear, dusk amber, night blue).
    const c = TV.World.clock;
    const night = Math.max(0, Math.sin((c-0.72)*Math.PI*2)) * 0.34;
    const dusk = Math.max(0, 1-Math.abs(c-0.68)*7) * 0.16;
    if (night>0.01){ ctx.fillStyle='rgba(24,32,74,'+night+')'; ctx.fillRect(0,0,W,H); }
    if (dusk>0.01){ ctx.fillStyle='rgba(214,120,44,'+dusk+')'; ctx.fillRect(0,0,W,H); }
  },
  drawWorld(ctx, time, scale) {
    const Wd = TV.World;
    // Valley floor + rim ring road.
    ctx.fillStyle = '#e2d2a6'; ctx.fillRect(-400,-400,TV.WORLD.w+800,TV.WORLD.h+800);
    for (const d of TV.DISTRICTS) {
      if (!d.r) continue;
      ctx.fillStyle = d.ground;
      ctx.beginPath(); ctx.ellipse(d.x,d.y,d.r,d.r*0.78,0,0,Math.PI*2); ctx.fill();
      ctx.strokeStyle='rgba(122,84,44,0.35)'; ctx.lineWidth=3; ctx.stroke();
    }
    ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 34;
    ctx.beginPath(); ctx.ellipse(1300,850,1130,700,0,0,Math.PI*2); ctx.stroke();
    ctx.strokeStyle = 'rgba(58,36,23,0.5)'; ctx.lineWidth = 2; ctx.setLineDash([16,14]);
    ctx.beginPath(); ctx.ellipse(1300,850,1130,700,0,0,Math.PI*2); ctx.stroke(); ctx.setLineDash([]);
    // Roads between district centres.
    ctx.strokeStyle = '#d8bd85'; ctx.lineWidth = 26; ctx.lineCap='round';
    const roads = [['fulcrum','westbank'],['fulcrum','eastbank'],['fulcrum','north'],['fulcrum','south'],
      ['westbank','north'],['eastbank','north'],['westbank','south'],['eastbank','south']];
    for (const [a,b] of roads){ const A=TV.districtById(a),B=TV.districtById(b);
      ctx.beginPath(); ctx.moveTo(A.x,A.y); ctx.lineTo(B.x,B.y); ctx.stroke(); }
    // Tram rail across the fulcrum.
    ctx.strokeStyle = '#6d5a3e'; ctx.lineWidth = 4;
    for (const off of [-9,9]){ ctx.beginPath(); ctx.moveTo(280,1010+off); ctx.lineTo(2320,1010+off); ctx.stroke(); }
    ctx.lineWidth = 3;
    for (let x=300;x<2320;x+=46){ ctx.beginPath(); ctx.moveTo(x,996); ctx.lineTo(x,1024); ctx.stroke(); }
    this.label(ctx,'COUNTERWEIGHT TRAM RAIL',1300,972,15,'#6d5a3e',true);
    // District flavour: orchard rows, kiln chimneys, north steps, dock planks.
    ctx.fillStyle = '#6e8f4e';
    for (let r=0;r<5;r++) for (let i=0;i<9;i++){
      const x=210+i*56, y=380+r*72; ctx.beginPath(); ctx.arc(x,y,17,0,Math.PI*2); ctx.fill();
      ctx.fillStyle='#c9552e'; ctx.beginPath(); ctx.arc(x-5,y-4,3.4,0,Math.PI*2); ctx.arc(x+6,y+3,3.4,0,Math.PI*2); ctx.fill();
      ctx.fillStyle='#6e8f4e';
    }
    ctx.strokeStyle='rgba(122,84,44,0.55)'; ctx.lineWidth=5;
    for (let i=0;i<6;i++){ ctx.beginPath(); ctx.moveTo(1010,150+i*52); ctx.lineTo(1590,150+i*52); ctx.stroke(); }
    ctx.fillStyle='#8a6b45';
    for (let i=0;i<8;i++) ctx.fillRect(1020+i*72,1520,58,90);
    // Rivers with flow arrows that reverse with the tilt.
    const flow = TV.Tilt.flow();
    for (const river of TV.RIVERS){
      ctx.strokeStyle = TEAL; ctx.lineWidth = 30; ctx.lineJoin='round';
      ctx.beginPath(); river.pts.forEach((p,i)=> i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); ctx.stroke();
      ctx.strokeStyle = 'rgba(190,235,228,0.85)'; ctx.lineWidth = 4; ctx.setLineDash([22,26]);
      ctx.lineDashOffset = -time*90*(flow===0?0.12:flow);
      ctx.beginPath(); river.pts.forEach((p,i)=> i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); ctx.stroke();
      ctx.setLineDash([]);
      const mid = river.pts[2];
      this.label(ctx, river.name + (flow<0?' ◀◀':flow>0?' ▶▶':' · slack'), mid[0], mid[1]-26, 16, '#175e59', true);
    }
    // Buildings: cream walls, terracotta roofs, long editorial shadows.
    for (const b of this.buildings){
      ctx.fillStyle='rgba(90,55,25,0.25)'; ctx.fillRect(b.x-b.w/2+9,b.y-b.h/2+12,b.w,b.h);
      ctx.fillStyle='#f3e5c3'; ctx.fillRect(b.x-b.w/2,b.y-b.h/2,b.w,b.h);
      ctx.fillStyle=b.roof;
      ctx.beginPath(); ctx.moveTo(b.x-b.w/2-6,b.y-b.h/2); ctx.lineTo(b.x,b.y-b.h/2-24); ctx.lineTo(b.x+b.w/2+6,b.y-b.h/2); ctx.closePath(); ctx.fill();
      ctx.fillStyle='#5a3a22'; ctx.fillRect(b.x-6,b.y+b.h/2-20,12,20);
      ctx.fillStyle='#f7c948'; ctx.fillRect(b.x-b.w/2+8,b.y-4,10,10); ctx.fillRect(b.x+b.w/2-18,b.y-4,10,10);
      if (b.seed>0.72){ ctx.fillStyle='#8c4a34'; ctx.fillRect(b.x+b.w/2-14,b.y-b.h/2-44,13,34);
        ctx.fillStyle='rgba(240,235,225,0.8)'; ctx.beginPath(); ctx.arc(b.x+b.w/2-6,b.y-b.h/2-56,9+Math.sin(time*2+b.seed*9)*2,0,Math.PI*2); ctx.fill(); }
    }
    // Fulcrum Stone: the pivot the whole valley balances on.
    ctx.fillStyle='#7d7468';
    ctx.beginPath(); ctx.moveTo(1300,790); ctx.lineTo(1385,905); ctx.lineTo(1215,905); ctx.closePath(); ctx.fill();
    ctx.fillStyle='#948a7c'; ctx.beginPath(); ctx.moveTo(1300,790); ctx.lineTo(1385,905); ctx.lineTo(1300,905); ctx.closePath(); ctx.fill();
    ctx.strokeStyle=INK; ctx.lineWidth=2; ctx.stroke();
    // Anchors, gates, stones, crates.
    for (const a of TV.ANCHORS){
      ctx.strokeStyle='#6d4a2a'; ctx.lineWidth=6;
      ctx.beginPath(); ctx.moveTo(a.x-26,a.y+22); ctx.lineTo(a.x,a.y-30); ctx.lineTo(a.x+26,a.y+22); ctx.stroke();
      ctx.fillStyle = a.stone ? TERRA : '#cbb98d';
      ctx.beginPath(); ctx.arc(a.x,a.y-34,11,0,Math.PI*2); ctx.fill();
      this.label(ctx, a.name.split('·')[0].trim() + (a.stone?' ●':' ○'), a.x, a.y+46, 14, INK, true);
    }
    for (const g of TV.GATES){
      ctx.fillStyle='#8a7a5f'; ctx.fillRect(g.x-58,g.y-52,20,104); ctx.fillRect(g.x+38,g.y-52,20,104);
      const off = g.roll*86;
      ctx.fillStyle='#6f6455'; ctx.beginPath(); ctx.arc(g.x+off,g.y,44,0,Math.PI*2); ctx.fill();
      ctx.strokeStyle=INK; ctx.lineWidth=3; ctx.stroke();
      ctx.beginPath(); ctx.arc(g.x+off,g.y,26,0,Math.PI*2); ctx.stroke();
      this.label(ctx, g.name+' '+(g.open?'OPEN ✓':'shut · needs '+(g.op==='<='?'≤':'≥')+g.deg+'°'), g.x, g.y-68, 16, g.open?'#2e6b34':INK, true);
    }
    for (const s of Wd.stones){
      if (s.carried) continue;
      ctx.fillStyle='#7d7468'; ctx.beginPath(); ctx.roundRect(s.x-24,s.y-18,48,36,9); ctx.fill();
      ctx.strokeStyle=INK; ctx.lineWidth=2; ctx.stroke();
      this.label(ctx,'1t',s.x,s.y+6,16,'#fff',false);
    }
    for (const c of Wd.crates){
      if (c.kind==='boulder'){ ctx.fillStyle='#8a7f6e'; ctx.beginPath(); ctx.arc(c.x,c.y,20,0,Math.PI*2); ctx.fill(); }
      else { ctx.fillStyle='#b98a52'; ctx.fillRect(c.x-19,c.y-19,38,38);
        ctx.strokeStyle='#7a5426'; ctx.lineWidth=3; ctx.strokeRect(c.x-19,c.y-19,38,38);
        ctx.beginPath(); ctx.moveTo(c.x-19,c.y-19); ctx.lineTo(c.x+19,c.y+19); ctx.stroke(); }
    }
    // Vehicles.
    for (const v of TV.VEHICLES) this.drawVehicle(ctx, v, time);
    // Landmarks + district names.
    for (const lm of TV.LANDMARKS){
      ctx.fillStyle=TERRA; ctx.beginPath();
      ctx.moveTo(lm.x,lm.y-16); ctx.lineTo(lm.x+9,lm.y); ctx.lineTo(lm.x,lm.y+16); ctx.lineTo(lm.x-9,lm.y); ctx.closePath(); ctx.fill();
      this.label(ctx, lm.name, lm.x, lm.y-24, 15, INK, true);
    }
    for (const d of TV.DISTRICTS){
      if (d.id==='rim') continue;
      ctx.font='bold 34px Georgia, serif'; ctx.textAlign='center';
      ctx.fillStyle='rgba(247,236,210,0.75)';
      const w=ctx.measureText(d.name.toUpperCase()).width;
      ctx.fillRect(d.x-w/2-12, d.y-d.r*0.72-36, w+24, 44);
      ctx.fillStyle=INK; ctx.fillText(d.name.toUpperCase(), d.x, d.y-d.r*0.72);
      ctx.font='italic 16px Georgia, serif'; ctx.fillStyle='#6d4a2a';
      ctx.fillText(d.blurb+' · '+d.trade+' '+TV.Tilt.price(d.id)+'%', d.x, d.y-d.r*0.72+24);
    }
    // Errand route: dashed line + destination flag.
    const e = Wd.activeErrand;
    if (e){
      const d = TV.districtById(e.to), p = Wd.player;
      ctx.strokeStyle=TERRA; ctx.lineWidth=5; ctx.setLineDash([18,14]); ctx.lineDashOffset=-time*60;
      ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.quadraticCurveTo((p.x+d.x)/2,(p.y+d.y)/2-90,d.x,d.y); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle=TERRA; ctx.beginPath(); ctx.moveTo(d.x,d.y-64); ctx.lineTo(d.x+44,d.y-50); ctx.lineTo(d.x,d.y-36); ctx.closePath(); ctx.fill();
      ctx.strokeStyle=INK; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(d.x,d.y-64); ctx.lineTo(d.x,d.y); ctx.stroke();
      this.label(ctx,'ERRAND → '+d.name, d.x, d.y-78, 18, '#8c3418', true);
    }
    if (Wd.clickTarget){ ctx.strokeStyle=TEAL; ctx.lineWidth=3;
      ctx.beginPath(); ctx.arc(Wd.clickTarget.x,Wd.clickTarget.y,16+Math.sin(time*6)*4,0,Math.PI*2); ctx.stroke(); }
    // Townsfolk, then the player on top.
    for (const f of TV.TOWNSFOLK) this.drawPerson(ctx, f.x, f.y, f.coat, 0.82, time+f.phase*9);
    const p = Wd.player;
    if (p.carrying){ ctx.fillStyle='#7d7468'; ctx.beginPath(); ctx.roundRect(p.x-50*p.dir-20,p.y-2,42,32,8); ctx.fill();
      ctx.strokeStyle=INK; ctx.stroke(); this.label(ctx,'1t',p.x-50*p.dir+1,p.y+20,15,'#fff',false); }
    this.drawPerson(ctx, p.x, p.y, TERRA, 1.25, p.walk, true);
    this.label(ctx,'YOU · the Counterweighter', p.x, p.y-58, 16, '#8c3418', true);
    if (Wd.dialog) this.label(ctx, Wd.dialog.name+': “'+Wd.dialog.line+'”', p.x, p.y-92, 17, INK, true);
  },
  drawPerson(ctx, x, y, coat, s, phase, hero) {
    const bob = Math.abs(Math.sin(phase))*4*s;
    ctx.fillStyle='rgba(90,55,25,0.3)'; ctx.beginPath(); ctx.ellipse(x,y+24*s,15*s,6*s,0,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle='#4a3220'; ctx.lineWidth=6*s; ctx.lineCap='round';
    ctx.beginPath(); ctx.moveTo(x,y+8*s); ctx.lineTo(x-9*s,y+24*s-Math.sin(phase)*5*s);
    ctx.moveTo(x,y+8*s); ctx.lineTo(x+9*s,y+24*s+Math.sin(phase)*5*s); ctx.stroke();
    ctx.fillStyle=coat; ctx.beginPath(); ctx.roundRect(x-13*s,y-16*s-bob,26*s,30*s,9*s); ctx.fill();
    ctx.strokeStyle=INK; ctx.lineWidth=1.6; ctx.stroke();
    ctx.fillStyle='#e8b98a'; ctx.beginPath(); ctx.arc(x,y-26*s-bob,11*s,0,Math.PI*2); ctx.fill(); ctx.stroke();
    if (hero){ ctx.fillStyle='#3a5a52'; ctx.beginPath(); ctx.ellipse(x,y-34*s-bob,19*s,6*s,0,0,Math.PI*2); ctx.fill();
      ctx.fillRect(x-11*s,y-46*s-bob,22*s,13*s);
      ctx.fillStyle='#f7c948'; ctx.fillRect(x-13*s,y-2*s-bob,26*s,5*s); }
    else { ctx.fillStyle=coat; ctx.beginPath(); ctx.arc(x,y-30*s-bob,11*s,Math.PI,0); ctx.fill(); }
  },
  drawVehicle(ctx, v, time) {
    const x=v.x, y=v.y;
    ctx.fillStyle='rgba(90,55,25,0.3)'; ctx.beginPath(); ctx.ellipse(x,y+22,44,10,0,0,Math.PI*2); ctx.fill();
    const wheel=(wx,wy,r)=>{ ctx.fillStyle='#4a3220'; ctx.beginPath(); ctx.arc(wx,wy,r,0,Math.PI*2); ctx.fill();
      ctx.fillStyle='#d8bd85'; ctx.beginPath(); ctx.arc(wx,wy,r*0.4,0,Math.PI*2); ctx.fill(); };
    if (v.name.includes('Barge')){
      ctx.fillStyle='#7a4a2a'; ctx.beginPath(); ctx.moveTo(x-72,y+8); ctx.lineTo(x+72,y+8); ctx.lineTo(x+48,y+34); ctx.lineTo(x-48,y+34); ctx.closePath(); ctx.fill();
      ctx.fillStyle=CREAM; ctx.beginPath(); ctx.moveTo(x,y-78); ctx.lineTo(x+42,y+2); ctx.lineTo(x,y+2); ctx.closePath(); ctx.fill();
      ctx.strokeStyle=INK; ctx.lineWidth=3; ctx.beginPath(); ctx.moveTo(x,y-80); ctx.lineTo(x,y+10); ctx.stroke();
      ctx.fillStyle='#7d7468'; ctx.fillRect(x-52,y-14,30,22); ctx.fillRect(x+18,y-14,30,22);
    } else if (v.name.includes('Tram')){
      ctx.fillStyle=TEAL; ctx.beginPath(); ctx.roundRect(x-66,y-46,132,62,10); ctx.fill();
      ctx.fillStyle=CREAM; for(let i=0;i<4;i++) ctx.fillRect(x-54+i*30,y-36,20,24);
      ctx.fillStyle=TERRA; ctx.fillRect(x-66,y-58,132,14);
      ctx.fillStyle='#7d7468'; ctx.fillRect(x-40,y-84,34,26); ctx.fillRect(x+8,y-84,34,26);
      wheel(x-42,y+22,13); wheel(x+42,y+22,13);
    } else if (v.name.includes('Lift')){
      ctx.strokeStyle='#6d4a2a'; ctx.lineWidth=6;
      ctx.beginPath(); ctx.moveTo(x-40,y+26); ctx.lineTo(x,y-72); ctx.lineTo(x+40,y+26); ctx.stroke();
      ctx.fillStyle='#b98a52'; ctx.fillRect(x-34,y-26,68,44); ctx.strokeStyle=INK; ctx.lineWidth=2; ctx.strokeRect(x-34,y-26,68,44);
      ctx.fillStyle='#7d7468'; ctx.beginPath(); ctx.arc(x+52,y-40,17,0,Math.PI*2); ctx.fill();
    } else if (v.name==='Bicycle'){
      wheel(x-26,y+12,16); wheel(x+26,y+12,16);
      ctx.strokeStyle=TERRA; ctx.lineWidth=5;
      ctx.beginPath(); ctx.moveTo(x-26,y+12); ctx.lineTo(x-2,y-16); ctx.lineTo(x+26,y+12); ctx.lineTo(x+2,y+12); ctx.lineTo(x-2,y-16); ctx.stroke();
    } else {
      const big = v.name.includes('Wagon')||v.name.includes('Mule');
      ctx.fillStyle = v.name.includes('Racer') ? '#c9552e' : '#a9743f';
      ctx.beginPath(); ctx.roundRect(x-(big?52:42),y-26,big?104:84,40,7); ctx.fill();
      ctx.strokeStyle=INK; ctx.lineWidth=2; ctx.stroke();
      ctx.fillStyle='#7d7468'; ctx.fillRect(x-30,y-48,28,24); if(big) ctx.fillRect(x+4,y-48,28,24);
      if (v.name.includes('Mule')){ ctx.fillStyle='#8a7a68'; ctx.beginPath(); ctx.ellipse(x+72,y-6,24,15,0,0,Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.arc(x+94,y-22,11,0,Math.PI*2); ctx.fill(); }
      wheel(x-32,y+20,15); wheel(x+32,y+20,15);
      ctx.strokeStyle='#6d4a2a'; ctx.lineWidth=5;
      ctx.beginPath(); ctx.moveTo(x-(big?52:42),y-8); ctx.lineTo(x-(big?86:72),y+8); ctx.stroke();
    }
    this.label(ctx, v.name + (v.rider?' · riding':' · E'), x, y-96, 15, INK, true);
  },
  // Minimap: districts, rivers, route, player, tilt arrow.
  drawMinimap(ctx, w, h, time) {
    const sx=w/TV.WORLD.w, sy=h/TV.WORLD.h;
    ctx.fillStyle='#efe0ba'; ctx.fillRect(0,0,w,h);
    for (const d of TV.DISTRICTS){ if(!d.r) continue;
      ctx.fillStyle=d.ground; ctx.beginPath(); ctx.ellipse(d.x*sx,d.y*sy,d.r*sx,d.r*sy*0.78,0,0,Math.PI*2); ctx.fill(); }
    ctx.strokeStyle='#c9a86a'; ctx.lineWidth=5;
    ctx.beginPath(); ctx.ellipse(1300*sx,850*sy,1130*sx,700*sy,0,0,Math.PI*2); ctx.stroke();
    ctx.strokeStyle=TEAL; ctx.lineWidth=4;
    for (const r of TV.RIVERS){ ctx.beginPath(); r.pts.forEach((p,i)=> i?ctx.lineTo(p[0]*sx,p[1]*sy):ctx.moveTo(p[0]*sx,p[1]*sy)); ctx.stroke(); }
    for (const lm of TV.LANDMARKS){ ctx.fillStyle=TERRA; ctx.fillRect(lm.x*sx-2.5,lm.y*sy-2.5,5,5); }
    const e=TV.World.activeErrand, p=TV.World.player;
    if (e){ const d=TV.districtById(e.to);
      ctx.strokeStyle=TERRA; ctx.lineWidth=3; ctx.setLineDash([7,6]); ctx.lineDashOffset=-time*30;
      ctx.beginPath(); ctx.moveTo(p.x*sx,p.y*sy); ctx.lineTo(d.x*sx,d.y*sy); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=TERRA; ctx.beginPath(); ctx.arc(d.x*sx,d.y*sy,7,0,Math.PI*2); ctx.fill(); }
    ctx.fillStyle='#fff'; ctx.strokeStyle=INK; ctx.lineWidth=2;
    ctx.beginPath(); ctx.arc(p.x*sx,p.y*sy,7,0,Math.PI*2); ctx.fill(); ctx.stroke();
    ctx.fillStyle=INK; ctx.font='bold 13px Georgia, serif'; ctx.textAlign='left';
    ctx.fillText('TILTVALE · '+TV.Tilt.label(), 8, 18);
  },
  // Full map (M): all 6 districts, 18 landmarks, route, river arrows, legend.
  drawFullMap(ctx, W, H, time) {
    ctx.fillStyle='rgba(43,28,16,0.55)'; ctx.fillRect(0,0,W,H);
    ctx.fillStyle='#f7ecd2'; ctx.beginPath(); ctx.roundRect(36,26,W-72,H-52,18); ctx.fill();
    ctx.strokeStyle=INK; ctx.lineWidth=3; ctx.stroke();
    ctx.fillStyle=INK; ctx.textAlign='center';
    ctx.font='bold 40px Georgia, serif'; ctx.fillText('TILTVALE — a valley on a seesaw', W/2, 78);
    ctx.font='italic 19px Georgia, serif'; ctx.fillStyle='#6d4a2a';
    ctx.fillText('Haul counterweights to tilt the world · '+TV.Tilt.label()+' · '+TV.Tilt.flowLabel(), W/2, 108);
    const mx=70, my=128, mw=830, mh=520, sx=mw/TV.WORLD.w, sy=mh/TV.WORLD.h;
    ctx.save(); ctx.beginPath(); ctx.roundRect(mx,my,mw,mh,12); ctx.clip();
    ctx.fillStyle='#e2d2a6'; ctx.fillRect(mx,my,mw,mh);
    ctx.translate(mx,my); ctx.scale(sx,sy);
    this.drawWorld(ctx, time, sx);
    ctx.restore();
    ctx.strokeStyle=INK; ctx.lineWidth=2; ctx.beginPath(); ctx.roundRect(mx,my,mw,mh,12); ctx.stroke();
    // Legend panel.
    const lx=924, ly=128;
    ctx.fillStyle='#efe0ba'; ctx.beginPath(); ctx.roundRect(lx,ly,292,520,12); ctx.fill(); ctx.stroke();
    ctx.fillStyle=INK; ctx.textAlign='left'; ctx.font='bold 21px Georgia, serif';
    ctx.fillText('THE VALLEY LEDGER', lx+18, ly+36);
    ctx.font='17px Georgia, serif';
    const lines=[
      '6 districts · 36 errands','18 landmarks · 9 vehicles','12 tilt puzzles · 48 townsfolk',
      '12 anchors · 8 roll-gates','3 rivers reverse with tilt','',
      'VEHICLES (E to ride):', ...TV.VEHICLES.map(v=>'· '+v.name),
      '', 'Tilt now: '+TV.Tilt.label(), TV.Tilt.flowLabel(),
      'Errands done: '+TV.World.doneErrands+' / 36',
    ];
    lines.forEach((s,i)=>ctx.fillText(s, lx+18, ly+64+i*22));
    ctx.font='italic 16px Georgia, serif'; ctx.fillStyle='#6d4a2a';
    ctx.fillText('M closes the map', lx+18, ly+500);
  },
};
