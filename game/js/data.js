// TILTVALE data — every named system in the valley, counted and placed.
// The whole valley is a seesaw: haul counterweights to tilt the world,
// reverse its rivers and roll its gates open.
'use strict';
const TV = window.TV = window.TV || {};

TV.WORLD = { w: 2600, h: 1700, fulcrumX: 1300 };

TV.DISTRICTS = [
  { id:'fulcrum', name:'Fulcrum Market', x:1300, y:850, r:330, ground:'#e8d9ae', roof:'#b4552d', trade:'Counterweights', blurb:'Dispatch board, town scales, garage' },
  { id:'westbank', name:'Westbank Orchards', x:430, y:560, r:360, ground:'#cfd9a0', roof:'#8a5a33', trade:'Pears & cider', blurb:'Terraced orchards, tilt-fed irrigation' },
  { id:'eastbank', name:'Eastbank Kilns', x:2170, y:560, r:360, ground:'#e3b98d', roof:'#9c3d24', trade:'Bricks & pots', blurb:'Kiln chimneys and rolling stone gates' },
  { id:'north', name:'North Steps', x:1300, y:270, r:300, ground:'#dcc7a8', roof:'#7a4a3a', trade:'Bell bronze', blurb:'Vertical stair town, counterweight lifts' },
  { id:'south', name:'South Docks', x:1300, y:1430, r:320, ground:'#c9d3b4', roof:'#6d5a3e', trade:'River freight', blurb:'Barges sail only with the current' },
  { id:'rim', name:'The Rim', x:1300, y:850, r:0, ground:'#d9c49a', roof:'#8a5a33', trade:'Cart racing', blurb:'The ring road around the valley lip' },
];

TV.LANDMARKS = [
  ['Fulcrum Stone',1300,850,'fulcrum'],['Dispatch Board',1180,760,'fulcrum'],['Town Scales',1420,760,'fulcrum'],
  ['Orchard Terraces',380,430,'westbank'],['Pear Mother Tree',560,640,'westbank'],['Irrigation Sluice',700,520,'westbank'],
  ['Kiln Chimneys',2240,430,'eastbank'],['Great Roll-Gate',1960,700,'eastbank'],['Clay Pits',2330,700,'eastbank'],
  ['Bell Steps',1300,210,'north'],['Counterweight Lift',1120,330,'north'],['Lookout Balcony',1490,300,'north'],
  ['Dock Cranes',1180,1380,'south'],['Barge Basin',1450,1460,'south'],['Ferry Bell',1040,1500,'south'],
  ['Rim Gate',1300,90,'rim'],['West Rim Cairn',180,850,'rim'],['East Rim Cairn',2420,850,'rim'],
].map((a,i)=>({ id:'lm'+i, name:a[0], x:a[1], y:a[2], district:a[3] }));

// 12 counterweight anchors: west anchors pull the valley down to the west
// (negative tilt), east anchors pull it down to the east (positive tilt).
TV.ANCHORS = [
  ['Anchor W1 · Orchard Foot',300,760,-1],['Anchor W2 · Pear Row',520,380,-1],['Anchor W3 · Sluice Bank',720,640,-1],
  ['Anchor W4 · West Rim',240,1080,-1],['Anchor W5 · Dock West',980,1330,-1],['Anchor W6 · Steps West',1080,470,-1],
  ['Anchor E1 · Kiln Yard',2300,760,1],['Anchor E2 · Clay Bank',2080,380,1],['Anchor E3 · Gate Bank',1880,640,1],
  ['Anchor E4 · East Rim',2360,1080,1],['Anchor E5 · Dock East',1620,1330,1],['Anchor E6 · Steps East',1520,470,1],
].map((a,i)=>({ id:'an'+i, name:a[0], x:a[1], y:a[2], side:a[3], stone:false }));

// 8 roll-gates: a round stone rolls aside only past its tilt threshold.
TV.GATES = [
  ['Great Roll-Gate',1960,700,'<=',-4],['Kiln Yard Gate',2080,820,'>=',3],['Clay Pit Gate',2260,610,'>=',5],
  ['Orchard Gate',640,700,'>=',4],['Sluice Gate',760,470,'<=',-3],['Dock Sluice Gate',1500,1310,'<=',-5],
  ['Steps Gate',1300,430,'>=',6],['Rim Gate',1300,140,'<=',-6],
].map((a,i)=>({ id:'gt'+i, name:a[0], x:a[1], y:a[2], op:a[3], deg:a[4], open:false, roll:0 }));

// 12 tilt puzzles: gates, irrigation, swing bridges and lifts that only
// work at a chosen angle — haul stones first, then walk through.
TV.PUZZLES = [
  ['Roll the Great Gate open','eastbank','tilt ≤ −4°'],['Flood the orchard terraces','westbank','tilt ≤ −3°'],
  ['Reverse the Sluice River','westbank','tilt crosses 0°'],['Float the basin barge out','south','tilt ≤ −5°'],
  ['Raise the bell-steps lift','north','tilt ≥ +6°'],['Open the Rim Gate','rim','tilt ≤ −6°'],
  ['Drain the clay pits','eastbank','tilt ≥ +5°'],['Swing the market bridge','fulcrum','|tilt| ≥ 4°'],
  ['Roll the orchard gate','westbank','tilt ≥ +4°'],['Feed the kiln waterwheel','eastbank','tilt ≥ +3°'],
  ['Ground the ferry for loading','south','|tilt| ≤ 1°'],['The Great Rebalance','fulcrum','tilt exactly 0°'],
].map((a,i)=>({ id:'pz'+i, name:a[0], district:a[1], need:a[2], solved:false }));

TV.VEHICLES = [
  ['Handcart','fulcrum',1065,985,1.15,2,'Any road; hauls 2 stones'],['Bicycle','fulcrum',1505,905,1.9,0,'Fast, carries nothing'],
  ['Counterweight Tram','fulcrum',1300,1010,1.6,4,'Rail across the fulcrum'],['River Barge','south',1450,1500,1.5,6,'Sails only with the current'],
  ['Kiln Wagon','eastbank',2230,800,1.25,3,'Heavy bricks, steady wheels'],['Mule Cart','westbank',470,660,1.05,3,'Climbs orchard terraces'],
  ['Rim Racer','rim',1460,155,2.4,0,'Built for the ring road'],['Dock Crane Lift','south',1180,1330,0.9,2,'Lifts freight over the basin'],
  ['Bell-Steps Lift','north',1120,390,0.95,2,'Rides the counterweight shaft'],
].map((a,i)=>({ id:'vh'+i, name:a[0], district:a[1], x:a[2], y:a[3], speed:a[4], capacity:a[5], note:a[6], rider:false }));

// 36 named errands: [title, giver, fromDistrict, toDistrict, tiltNeed, pay]
TV.ERRANDS = [
  ['Stone for the Great Gate','Mara the Kilnmaster','fulcrum','eastbank','tilt ≤ −4°',42],
  ['Pears before they roll','Old Fenwick','westbank','fulcrum','any tilt',18],
  ['Bell rope, urgently','Sister Anselm','fulcrum','north','tilt ≥ +3°',26],
  ['Bricks downhill','Mara the Kilnmaster','eastbank','south','tilt ≥ +2°',30],
  ['Cider for the dockers','Fenwick the Younger','westbank','south','tilt ≤ −2°',24],
  ['The Great Rebalance I','Mayor Balance','fulcrum','westbank','tilt ≤ −4°',60],
  ['The Great Rebalance II','Mayor Balance','westbank','eastbank','tilt ≥ +4°',60],
  ['The Great Rebalance III','Mayor Balance','eastbank','north','tilt ≥ +6°',70],
  ['The Great Rebalance IV','Mayor Balance','north','south','tilt ≤ −5°',70],
  ['The Great Rebalance V','Mayor Balance','south','rim','tilt ≤ −6°',80],
  ['The Great Rebalance VI','Mayor Balance','rim','fulcrum','tilt exactly 0°',120],
  ['Runaway cart, catch it','Constable Rue','fulcrum','westbank','any tilt',22],
  ['Letters for the lookout','Postmistress Ila','fulcrum','north','any tilt',16],
  ['Clay for the potters','Potter June','eastbank','fulcrum','tilt ≥ +3°',28],
  ['Irrigation inspection','Sluicekeeper Bram','fulcrum','westbank','tilt ≤ −3°',34],
  ['Barge freight, downstream','Harbourmaster Cole','south','eastbank','tilt ≤ −4°',44],
  ['Barge freight, upstream','Harbourmaster Cole','south','westbank','tilt ≥ +4°',44],
  ['Rim race entry fee','Racer Vex','fulcrum','rim','any tilt',20],
  ['Chimney soot sample','Alchemist Wren','eastbank','north','tilt ≥ +2°',32],
  ['Mother Tree cuttings','Orchardist Sana','westbank','south','tilt ≤ −2°',26],
  ['Scales calibration weights','Weighmaster Od','fulcrum','fulcrum','tilt exactly 0°',50],
  ['Crane grease','Dockhand Pip','fulcrum','south','any tilt',15],
  ['Tram brake shoes','Tramwright Hess','eastbank','fulcrum','tilt ≥ +2°',30],
  ['Lift cable inspection','Liftkeeper Noor','fulcrum','north','tilt ≥ +5°',38],
  ['Wedding pears, do not bruise','Sana the Orchardist','westbank','eastbank','|tilt| ≤ 2°',40],
  ['Kiln firing at dawn','Mara the Kilnmaster','fulcrum','eastbank','tilt ≥ +3°',36],
  ['Ferry bell clapper','Ferryman Doss','south','fulcrum','any tilt',19],
  ['Cairn stones for the Rim','Rimwarden Tal','north','rim','tilt ≤ −3°',33],
  ['Market awning canvas','Tailor Miri','south','fulcrum','tilt ≥ +2°',21],
  ['Counterweight, one tonne','Mayor Balance','fulcrum','eastbank','tilt ≤ −5°',55],
  ['Counterweight, return trip','Mayor Balance','eastbank','westbank','tilt ≥ +5°',55],
  ['Night soil for terraces','Gardener Hul','south','westbank','tilt ≤ −3°',27],
  ['Bronze for the bell','Founder Ash','eastbank','north','tilt ≥ +4°',46],
  ['Race marshal flags','Racer Vex','rim','fulcrum','any tilt',17],
  ['Lost goat, answers to Tilt','Goatherd Uma','westbank','north','any tilt',23],
  ['Final weigh-in of the day','Weighmaster Od','rim','fulcrum','|tilt| ≤ 1°',48],
].map((a,i)=>({ id:'er'+i, title:a[0], giver:a[1], from:a[2], to:a[3], need:a[4], pay:a[5], state:'board' }));

const FIRST = ['Mara','Fenwick','Anselm','Rue','Ila','June','Bram','Cole','Vex','Wren','Sana','Od','Pip','Hess','Noor','Doss','Tal','Miri','Hul','Ash','Uma','Balance','Fen','June'];
const LAST = ['Kilnmaster','Orchardist','Stepsinger','Dockhand','Rimwarden','Weighmaster'];
const LINES = [
  'Mind the slope, friend.','The river ran backwards yesterday!',
  'Stones west, water west. Simple.','My cart rolled to the docks again.',
  'Six degrees and the Great Gate rolls.','Pears taste better downhill.',
  'The Mayor wants the valley level by dusk.','Barge only sails with the current.',
  'Hear that? The bell steps are humming.','Prices flip when the valley flips!',
  'Haul a stone, change the world.','The Rim race starts at the cairn.',
];
// 48 named townsfolk walking daily routes between district centres.
TV.TOWNSFOLK = Array.from({length:48},(_,i)=>({
  id:'folk'+i, name:FIRST[i%24]+' '+LAST[Math.floor(i/8)%6],
  home:TV.DISTRICTS[i%6].id, work:TV.DISTRICTS[(i+2)%6].id,
  phase:(i*0.618)%1, speed:0.008+((i*37)%10)*0.0012,
  coat:['#b4552d','#2e6f6a','#7a4a3a','#c98a2d','#5a6e46','#8c3b54'][i%6],
  line:LINES[i%LINES.length], x:0, y:0,
}));

// 3 rivers; flow direction follows the tilt sign.
TV.RIVERS = [
  { name:'Sluice River', pts:[[700,180],[760,470],[700,760],[820,1080],[980,1420]] },
  { name:'Kiln River', pts:[[1900,180],[1880,470],[1960,760],[1780,1080],[1620,1420]] },
  { name:'Market Run', pts:[[1300,430],[1260,640],[1340,900],[1280,1180],[1300,1430]] },
];

TV.CREW = [
  ['Rue the Brake','Holds runaway carts on slopes'],['Od the Reader','Reads the town scales exactly'],
  ['Cole the Oar','Rows a barge against the current'],['Noor the Pin','Pins a roll-gate open by hand'],
].map((a,i)=>({ id:'crew'+i, name:a[0], ability:a[1] }));

TV.districtById = id => TV.DISTRICTS.find(d=>d.id===id);
