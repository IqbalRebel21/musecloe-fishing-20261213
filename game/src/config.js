// Sunspire Lagoon — species, spots, gear and tuning tables.
// Every number that balances the day lives here, never scattered in logic.

export const VIEW = { w: 1280, h: 720, waterY: 348 };

export const SPECIES = [
  { id: 'sunminnow',  name: 'Sun Minnow',     latin: 'Micra solis',     kg: [0.1, 0.5],  coins: 6,   fight: 0.25, body: '#ffd94d', fin: '#ff9d2e', belly: '#fff3c4', pattern: 'stripe',  spots: [0, 1],    hours: 'dawn-day' },
  { id: 'reedperch',  name: 'Reed Perch',     latin: 'Perca calami',    kg: [0.4, 1.4],  coins: 14,  fight: 0.4,  body: '#5ec96e', fin: '#2e8b57', belly: '#e6ffd9', pattern: 'bars',    spots: [1],       hours: 'day' },
  { id: 'coralchub',  name: 'Coral Chub',     latin: 'Cyprinus ruber',  kg: [0.5, 1.8],  coins: 18,  fight: 0.45, body: '#ff7a59', fin: '#d64533', belly: '#ffe3d3', pattern: 'spots',   spots: [0, 1],    hours: 'day-golden' },
  { id: 'glasspike',  name: 'Glass Pike',     latin: 'Esox vitrum',     kg: [1.2, 4.2],  coins: 42,  fight: 0.75, body: '#9fe8e0', fin: '#3aa79b', belly: '#eafffb', pattern: 'stripe',  spots: [2],       hours: 'golden-dusk' },
  { id: 'ambercarp',  name: 'Amber Carp',     latin: 'Cyprinus electri',kg: [1.8, 6.5],  coins: 55,  fight: 0.7,  body: '#f2a93b', fin: '#b96a12', belly: '#ffedbe', pattern: 'scales',  spots: [0, 2],    hours: 'golden' },
  { id: 'violettrout',name: 'Violet Trout',   latin: 'Salmo viola',     kg: [0.8, 3.0],  coins: 48,  fight: 0.8,  body: '#9a6ee8', fin: '#5e35b1', belly: '#e9defc', pattern: 'spots',   spots: [1, 2],    hours: 'dawn-dusk' },
  { id: 'mooneel',    name: 'Moon Eel',       latin: 'Anguilla lunae',  kg: [0.9, 3.6],  coins: 66,  fight: 0.85, body: '#c9d6ff', fin: '#6f83c9', belly: '#ffffff', pattern: 'eel',     spots: [2],       hours: 'dusk' },
  { id: 'emberkoi',   name: 'Ember Koi',      latin: 'Cyprinus ignis',  kg: [2.5, 8.0],  coins: 120, fight: 0.95, body: '#ff5340', fin: '#ffd94d', belly: '#fff0d6', pattern: 'patches', spots: [0],       hours: 'golden' },
  { id: 'tidebass',   name: 'Tide Bass',      latin: 'Dicentrarchus',   kg: [1.0, 4.8],  coins: 58,  fight: 0.78, body: '#3f9db8', fin: '#1d5f78', belly: '#dff6ff', pattern: 'bars',    spots: [0, 2],    hours: 'day-dusk' },
  { id: 'pearlcat',   name: 'Pearl Catfish',  latin: 'Silurus margarita',kg:[2.0, 9.5],  coins: 95,  fight: 0.9,  body: '#b8a6d9', fin: '#7763a8', belly: '#f4efff', pattern: 'whiskers',spots: [2],       hours: 'dusk' },
  { id: 'goldsturgeon',name:'Gold Sturgeon',  latin: 'Acipenser aurum', kg: [6.0, 18.0], coins: 240, fight: 1.15, body: '#e8c33c', fin: '#9a7b12', belly: '#fff6cf', pattern: 'plates',  spots: [2],       hours: 'golden-dusk' },
  { id: 'azuremarlin',name: 'Lagoon Marlin',  latin: 'Makaira caerula', kg: [8.0, 22.0], coins: 320, fight: 1.25, body: '#2470d8', fin: '#0d3f8a', belly: '#d6ecff', pattern: 'bill',    spots: [0],       hours: 'day-golden' },
];

export const SPOTS = [
  { id: 'pier',    name: 'Sunspire Pier',   hint: 'Open water · koi & marlin at golden hour', depth: '6 m',  tint: '#0e7d8c' },
  { id: 'reeds',   name: 'Reed Shallows',   hint: 'Warm shallows · perch & trout all day',     depth: '2 m',  tint: '#159a7a' },
  { id: 'deep',    name: 'Lantern Deep',    hint: 'Cold deep hole · eel, catfish & sturgeon',  depth: '14 m', tint: '#0b5f7d' },
];

export const GEAR = [
  { id: 'rod2',  kind: 'rod',  name: 'Bamboo Pro Rod',   price: 180, desc: 'Cast 25% farther, softer tip',   icon: 'rod' },
  { id: 'line2', kind: 'line', name: 'Braided Silk Line',price: 140, desc: 'Tension red zone shrinks',       icon: 'line' },
  { id: 'lure2', kind: 'lure', name: 'Firefly Lure',     price: 220, desc: 'Rare fish bite twice as often',  icon: 'lure' },
  { id: 'bait2', kind: 'bait', name: 'Honey Bait ×10',   price: 60,  desc: 'Bites come 40% sooner',          icon: 'bait' },
];

export const DAY = { startHour: 6, endHour: 20, minutesPerSecond: 1.6 };

export function hourPhase(hour) {
  if (hour < 8) return 'dawn';
  if (hour < 16.5) return 'day';
  if (hour < 18.5) return 'golden';
  return 'dusk';
}

export function phaseLabel(hour) {
  return { dawn: 'Dawn', day: 'Daytime', golden: 'Golden hour', dusk: 'Dusk' }[hourPhase(hour)];
}

export function speciesFor(spot, hour, rareBoost, rand) {
  const phase = hourPhase(hour);
  const pool = SPECIES.filter(s => s.spots.includes(spot) && s.hours.includes(phase));
  const list = pool.length ? pool : SPECIES.filter(s => s.spots.includes(spot));
  const weights = list.map(s => {
    const rarity = 1 / (0.35 + s.coins / 90);
    return rarity * (s.coins >= 90 ? 1 + rareBoost : 1);
  });
  let roll = rand() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < list.length; i++) { roll -= weights[i]; if (roll <= 0) return list[i]; }
  return list[list.length - 1];
}
