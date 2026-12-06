// Shared registry lets the same source run as native modules or local-file scripts.
{
globalThis.AstralModules ??= {};
const GOAL = 8;
const names = [
  'Meridian', 'Velora', 'Thale', 'Orison',
  'Cinder Veil', 'Nacre', 'Aster Reach', 'Solenne',
  'Pale Echo', 'Vesper', 'Ilex', 'Last Lantern',
];
const types = [
  { name: 'Pelagic', color: '#5ec9be', dark: '#113e52', glow: '#9bf2e5', trait: 'habitable', reward: 100 },
  { name: 'Dune', color: '#e6b26c', dark: '#77472b', glow: '#f8d7a4', trait: 'mineral-rich', reward: 120 },
  { name: 'Glacial', color: '#9cd8ea', dark: '#2d5284', glow: '#d8f4ff', trait: 'anomaly', reward: 140 },
  { name: 'Volcanic', color: '#eb804d', dark: '#4d222d', glow: '#ffb178', trait: 'hostile', reward: 150 },
  { name: 'Gas giant', color: '#d7b590', dark: '#5b4b69', glow: '#f3dec3', trait: 'anomaly', reward: 130 },
];
const wonders = [
  {
    key: 'monolith',
    name: 'Singing Monolith',
    kind: 'monolith',
    subtitle: 'Resonant obsidian spire',
    credits: 240,
    data: 90,
    fuel: 25,
    hull: 0,
    upgrade: null,
    rewardText: '+240cr · +90 data · +25 fuel',
  },
  {
    key: 'ark',
    name: 'The Glass Ark',
    kind: 'ark',
    subtitle: 'Adrift crystalline hull',
    credits: 260,
    data: 85,
    fuel: 0,
    hull: 30,
    upgrade: null,
    rewardText: '+260cr · +85 data · +30% hull',
  },
  {
    key: 'moon',
    name: 'Hollow Moonlet',
    kind: 'moon',
    subtitle: 'Split shell & inner core',
    credits: 220,
    data: 110,
    fuel: 15,
    hull: 0,
    upgrade: 'scanner',
    rewardText: '+220cr · +110 data · +1 scanner',
  },
  {
    key: 'astrolabe',
    name: 'Aeon Astrolabe',
    kind: 'astrolabe',
    subtitle: 'Nested brass-gold rings',
    credits: 280,
    data: 95,
    fuel: 15,
    hull: 0,
    upgrade: 'engine',
    rewardText: '+280cr · +95 data · +1 engine',
  },
  {
    key: 'beacon',
    name: 'Sunken Beacon',
    kind: 'beacon',
    subtitle: 'Pre-Meridian relay vault',
    credits: 250,
    data: 100,
    fuel: 35,
    hull: 15,
    upgrade: null,
    rewardText: '+250cr · +100 data · +35 fuel',
  },
  {
    key: 'prism',
    name: 'Choral Prism',
    kind: 'prism',
    subtitle: 'Refracting relic lattice',
    credits: 300,
    data: 90,
    fuel: 0,
    hull: 20,
    upgrade: 'cargo',
    rewardText: '+300cr · +90 data · +1 cargo',
  },
];
Object.assign(globalThis.AstralModules, { GOAL, names, types, wonders });
}
