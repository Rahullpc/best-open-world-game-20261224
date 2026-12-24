// SEASONFALL VALE — data tables: seasons, districts, landmarks, quests,
// mounts, season puzzles, shrines and townsfolk. One valley, four seasons
// at once; the season you carry in your lantern rewrites the ground.

export const WORLD = { w: 2600, h: 1900, cx: 1300, cy: 950 };

export const SEASONS = {
  spring: { id: 'spring', name: 'SPRING', icon: '❀', ground: '#57b24a', ground2: '#6fc65c',
    deep: '#2e7d32', accent: '#ff7eb6', roof: '#c94f6d', tree: '#3f9e4d', blossom: '#ffb7d5',
    glow: 'rgba(255,150,200,', verb: 'melts ice and wakes gardens' },
  summer: { id: 'summer', name: 'SUMMER', icon: '☀', ground: '#e3b83e', ground2: '#eec95c',
    deep: '#b97e14', accent: '#ff8a2a', roof: '#b5502a', tree: '#7fae2e', blossom: '#ffe27a',
    glow: 'rgba(255,190,60,', verb: 'dries marshes and ripens fields' },
  autumn: { id: 'autumn', name: 'AUTUMN', icon: '🍂', ground: '#d97a2b', ground2: '#e58f3d',
    deep: '#9c4a12', accent: '#c22e2e', roof: '#7a3b2e', tree: '#c9541e', blossom: '#f2a541',
    glow: 'rgba(255,130,50,', verb: 'drops leaf-bridges and harvests gates' },
  winter: { id: 'winter', name: 'WINTER', icon: '❄', ground: '#dfeefc', ground2: '#cfe6fa',
    deep: '#5b8fc4', accent: '#3a7bd5', roof: '#4a6fa5', tree: '#7fb2d9', blossom: '#ffffff',
    glow: 'rgba(150,210,255,', verb: 'freezes lakes and rivers solid' },
};
export const SEASON_ORDER = ['spring', 'summer', 'autumn', 'winter'];

// Quadrant of a world point: NW spring, NE summer, SW autumn, SE winter.
export function seasonAt(x, y) {
  if (x < WORLD.cx) return y < WORLD.cy ? 'spring' : 'autumn';
  return y < WORLD.cy ? 'summer' : 'winter';
}

export const DISTRICTS = [
  { name: 'Petalbrook', season: 'spring', x: 520, y: 430, motto: 'Blossom canals & seed libraries' },
  { name: 'Fernwick', season: 'spring', x: 1020, y: 240, motto: 'Moss roofs under the first rain' },
  { name: 'Sunmarket', season: 'summer', x: 1980, y: 460, motto: 'The loudest market in the vale' },
  { name: 'Goldmere', season: 'summer', x: 1600, y: 220, motto: 'Wheat seas and honey towers' },
  { name: 'Emberfall', season: 'autumn', x: 540, y: 1420, motto: 'Cider presses & lantern lanes' },
  { name: 'Ciderhollow', season: 'autumn', x: 1020, y: 1620, motto: 'Pumpkin rows to the horizon' },
  { name: 'Frosthaven', season: 'winter', x: 2020, y: 1430, motto: 'Ice docks & aurora watchers' },
  { name: 'Snowbell', season: 'winter', x: 1620, y: 1660, motto: 'Bells that ring through snowfall' },
];

const LANDMARK_NAMES = {
  spring: ['Blossom Arch', 'Seed Library', 'Rain Stair', 'Pollen Fountain', 'Frog Choir Pond',
    'First-Leaf Gate', 'Dew Observatory', 'Petal Mill', 'Sprout Chapel', 'Willow Theatre',
    'Meltwater Falls', 'Beehive Tower'],
  summer: ['Sun Dial Plaza', 'Honey Tower', 'Wheat Maze', 'Ember Kilns', 'Market Colossus',
    'Cicada Amphitheatre', 'Golden Aqueduct', 'Melon Terraces', 'Kite Hill', 'Salt Baths',
    'Harvest Bell', 'Long-Day Lighthouse'],
  autumn: ['Cider Press Hall', 'Lantern Lane', 'Pumpkin Court', 'Leaf-Fall Bridge', 'Ember Kiln Row',
    'Harvest Vault', 'Mist Chapel', 'Acorn Bank', 'Bonfire Circle', 'Maple Observatory',
    'Preserve Cellars', 'Last-Apple Tree'],
  winter: ['Aurora Dome', 'Ice Dock', 'Frozen Waterfall', 'Snowbell Belfry', 'Crystal Market',
    'Sled Grandstand', 'Star-Ice Rink', 'Pine Cathedral', 'Hot-Spring Baths', 'Moon Dial',
    'Glacier Gate', 'Northern Lights Pier'],
};
// 48 landmarks: 12 per season, ringed around that season's two districts.
export const LANDMARKS = [];
for (const season of SEASON_ORDER) {
  const homes = DISTRICTS.filter(d => d.season === season);
  LANDMARK_NAMES[season].forEach((name, i) => {
    const home = homes[i % 2];
    const ang = (i / 12) * Math.PI * 2 + (i % 2) * 0.7;
    const rad = 240 + (i % 3) * 90;
    LANDMARKS.push({ name, season, district: home.name,
      x: Math.round(Math.min(2480, Math.max(120, home.x + Math.cos(ang) * rad))),
      y: Math.round(Math.min(1780, Math.max(120, home.y + Math.sin(ang) * rad * 0.78))) });
  });
}

export const SHRINES = [];
for (const season of SEASON_ORDER) {
  const homes = DISTRICTS.filter(d => d.season === season);
  const spots = [
    { x: homes[0].x + 170, y: homes[0].y - 150 },
    { x: homes[1].x - 180, y: homes[1].y + 160 },
    { x: WORLD.cx + (season === 'spring' || season === 'autumn' ? -430 : 430),
      y: WORLD.cy + (season === 'spring' || season === 'summer' ? -330 : 330) },
  ];
  spots.forEach((s, i) => SHRINES.push({ name: `${SEASONS[season].name[0]}${SEASONS[season].name.slice(1).toLowerCase()} Shrine ${['I', 'II', 'III'][i]}`,
    season, x: s.x, y: s.y }));
}

const PUZZLE_KINDS = {
  spring: ['Icewall Gate', 'Frozen Orchard', 'Snowlocked Door', 'Glacier Plug', 'Frostbound Mill', 'Icebound Ferry'],
  summer: ['Marsh Causeway', 'Flooded Vault', 'Rain-Swollen Gate', 'Mudflat Crossing', 'Drowned Stair', 'Bog Bridge'],
  autumn: ['Leaf Bridge', 'Harvest Gate', 'Falling-Leaf Lift', 'Pumpkin Portcullis', 'Ember Door', 'Cider Lock'],
  winter: ['Lake Crossing', 'River Ice Road', 'Frozen Waterfall Stair', 'Ice Rink Shortcut', 'Snowdrift Ramp', 'Frost Bridge'],
};
// 24 season puzzles: each opens only while you carry its season.
export const PUZZLES = [];
for (const season of SEASON_ORDER) {
  PUZZLE_KINDS[season].forEach((kind, i) => {
    const lm = LANDMARKS.find(l => l.season === season && LANDMARKS.indexOf(l) % 12 === i * 2);
    PUZZLES.push({ name: `${kind}`, need: season, kind,
      x: Math.round(lm.x + 90 - i * 12), y: Math.round(lm.y + 70), open: false });
  });
}
// The hero icewall on the winter road — screenshot two melts it with spring.
PUZZLES[0].x = 1685; PUZZLES[0].y = 1115; PUZZLES[0].name = 'Icewall Gate of the South Road';

export const MOUNTS = [
  ['Petal Pony', 'horse', 'spring', 1.7, 2, 'meadow'], ['Blossom Cart', 'cart', 'spring', 1.4, 6, 'road'],
  ['Rain Runner', 'horse', 'spring', 1.9, 1, 'meadow'], ['Seed Balloon', 'balloon', 'spring', 1.5, 4, 'sky'],
  ['Sun Chariot', 'cart', 'summer', 1.8, 4, 'road'], ['Wheat Strider', 'horse', 'summer', 2.0, 2, 'field'],
  ['Honey Barge', 'boat', 'summer', 1.6, 8, 'water'], ['Kite Glider', 'balloon', 'summer', 2.1, 1, 'sky'],
  ['Cider Wagon', 'cart', 'autumn', 1.4, 8, 'road'], ['Ember Mare', 'horse', 'autumn', 1.9, 2, 'leaf'],
  ['Leaf Sailer', 'boat', 'autumn', 1.5, 5, 'water'], ['Pumpkin Coach', 'cart', 'autumn', 1.6, 6, 'road'],
  ['Aurora Sled', 'sled', 'winter', 2.2, 3, 'ice'], ['Frost Ferry', 'boat', 'winter', 1.5, 8, 'water'],
  ['Snowbell Sled', 'sled', 'winter', 1.9, 4, 'ice'], ['Star Balloon', 'balloon', 'winter', 1.6, 4, 'sky'],
].map(([name, type, season, speed, capacity, terrain], i) => {
  const home = DISTRICTS[i % 8];
  return { name, type, season, speed, capacity, terrain,
    x: home.x + 120 - (i % 3) * 60, y: home.y + 130 };
});

const FIRST = ['Mira', 'Tomas', 'Wren', 'Alba', 'Juno', 'Felix', 'Iris', 'Hugo',
  'Noor', 'Silas', 'Petra', 'Emil', 'Lina', 'Oren', 'Vera', 'Cas'];
const LAST = ['Thaw', 'Bloom', 'Ember', 'Frost', 'Meadow', 'Harvest', 'Solstice', 'Rain'];
const JOBS = ['lantern-keeper', 'seed librarian', 'ice ferryman', 'cider presser', 'kite maker',
  'snowbell ringer', 'honey taster', 'leaf sweeper', 'shrine tender', 'market crier',
  'aurora watcher', 'pollen counter'];
const LINES = {
  spring: 'Carry spring over the river and watch the ice roads melt into gardens.',
  summer: 'Bring summer to the marsh and the mud bakes into a causeway.',
  autumn: 'Autumn in your lantern? The leaf bridges fall exactly where you need them.',
  winter: 'Carry winter onto the lake — it freezes a road under your feet.',
};
// 96 named townsfolk, each walking a route around a home district.
export const NPCS = [];
for (let i = 0; i < 96; i++) {
  const home = DISTRICTS[i % 8];
  const name = `${FIRST[i % 16]} ${LAST[Math.floor(i / 16) % 8]}`;
  NPCS.push({ name, job: JOBS[i % 12], home: home.name, season: home.season,
    x: home.x + ((i * 67) % 300) - 150, y: home.y + ((i * 91) % 240) - 120,
    phase: (i * 0.618) % (Math.PI * 2), radius: 90 + (i % 5) * 34,
    hue: (i * 47) % 360, line: LINES[home.season] });
}

const QUEST_VERBS = ['Carry', 'Bring', 'Deliver', 'Escort', 'Wake', 'Melt', 'Freeze', 'Ripen', 'Dry', 'Open', 'Light', 'Ring'];
const QUEST_ITEMS = ['a lantern of', 'a basket of', 'a sealed jar of', 'a letter sealed in',
  'a sleeping seed of', 'a crate of', 'a song about', 'a map drawn in'];
// 72 named quests: giver, destination landmark, season you must carry, pay.
export const QUESTS = [];
for (let i = 0; i < 72; i++) {
  const dest = LANDMARKS[(i * 5 + 3) % 48];
  const giver = NPCS[(i * 7 + 1) % 96];
  const need = SEASON_ORDER[i % 4];
  QUESTS.push({ id: i,
    title: `${QUEST_VERBS[i % 12]} ${SEASONS[need].name.toLowerCase()} to ${dest.name} for ${giver.name}`,
    giver: giver.name, from: giver.home, dest: dest.name, x: dest.x, y: dest.y,
    need, pay: 18 + (i % 9) * 7, item: `${QUEST_ITEMS[i % 8]} ${SEASONS[need].name.toLowerCase()}` });
}
// Opening quest, readable on the cover card.
QUESTS[0] = { id: 0, title: 'Carry winter across the lake to Frosthaven', giver: 'Mira Thaw',
  from: 'Petalbrook', dest: 'Ice Dock', x: LANDMARKS.find(l => l.name === 'Ice Dock').x,
  y: LANDMARKS.find(l => l.name === 'Ice Dock').y, need: 'winter', pay: 60,
  item: 'a lantern of winter' };

export const COUNTS = { districts: DISTRICTS.length, quests: QUESTS.length,
  landmarks: LANDMARKS.length, mounts: MOUNTS.length, puzzles: PUZZLES.length,
  npcs: NPCS.length, shrines: SHRINES.length };
