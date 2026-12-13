// Benteng Lentera Terakhir — static balance data: classes, terrain, map.
export const COLS = 10, ROWS = 7, TILE = 76;
export const BOARD_X = 36, BOARD_Y = 118;
export const CLASSES = {
  knight: { name:'Arka · Knight',   hp:40, atk:12, def:5, move:3, range:1, speed:5, glyph:'shield', color:'#f2b84b', dark:'#8a5a17',
            ability:'Aegis Wall', abilityText:'Shield adjacent allies (+4 DEF, 1 round)' },
  archer: { name:'Sinta · Archer',  hp:28, atk:11, def:2, move:4, range:3, speed:8, glyph:'bow', color:'#7ee08a', dark:'#2c6e3a',
            ability:'Piercing Volley', abilityText:'Shoot through cover: ignores forest DEF' },
  mage:   { name:'Bima · Pyromancer', hp:26, atk:14, def:1, move:3, range:2, speed:6, glyph:'flame', color:'#ff8a5c', dark:'#93380f',
            ability:'Ember Burst', abilityText:'Splash: 5 damage to enemies beside target' },
  cleric: { name:'Dewi · Lantern Cleric', hp:30, atk:8, def:3, move:4, range:2, speed:7, glyph:'lantern', color:'#ffe9a8', dark:'#a07d1e',
            ability:'Lantern Mend', abilityText:'Heal an ally in range for 12 HP' },
  rogue:  { name:'Raka · Shadow Rogue', hp:30, atk:13, def:2, move:5, range:1, speed:10, glyph:'dagger', color:'#b79cff', dark:'#4b3585',
            ability:'Backstab', abilityText:'+6 damage when striking from forest or hill' },
  brute:  { name:'Gorga · Brute',   hp:34, atk:11, def:4, move:3, range:1, speed:4, glyph:'club', color:'#e05c5c', dark:'#6e1f1f',
            ability:'Crush', abilityText:'Heavy blow' },
  hexer:  { name:'Nyi Roro · Hexer', hp:22, atk:11, def:1, move:3, range:3, speed:6, glyph:'orb', color:'#d86ee0', dark:'#6d216f',
            ability:'Hex Bolt', abilityText:'Long-range curse' },
  raider: { name:'Kala · Raider',   hp:25, atk:10, def:3, move:5, range:1, speed:9, glyph:'spear', color:'#f07f4f', dark:'#7a3413',
            ability:'Charge', abilityText:'Fast spear strike' },
  warden: { name:'Sang Penjaga · Warden', hp:38, atk:12, def:6, move:2, range:1, speed:3, glyph:'gate', color:'#c94f6d', dark:'#5e1a2c',
            ability:'Gate Slam', abilityText:'Boss of the broken gate' },
};
// . plain  F forest(+2 def, cost2)  H hill(+1 def,+1 range for ranged, cost2)
// ~ river(impassable)  B bridge  K keep(+3 def)  R ruins(+1 def)
export const MAP = [
  '..F..~~..H',
  '.R.F.~~F..',
  '..H..BB.F.',
  'K....~~..R',
  '..F..BB.H.',
  '.H.F.~~F..',
  '..R..~~.F.',
];
export const TERRAIN = {
  '.': { name:'Meadow', def:0, cost:1 },
  'F': { name:'Teak Forest', def:2, cost:2 },
  'H': { name:'Hill', def:1, cost:2 },
  '~': { name:'River', def:0, cost:99 },
  'B': { name:'Bridge', def:0, cost:1 },
  'K': { name:'Lantern Keep', def:3, cost:1 },
  'R': { name:'Ruins', def:1, cost:1 },
};
export const HERO_STARTS = [
  ['knight',1,3],['archer',0,1],['mage',0,5],['cleric',1,4],['rogue',2,2],
];
export const ENEMY_STARTS = [
  ['raider',7,1],['hexer',8,2],['brute',7,4],['raider',8,5],['hexer',9,0],['warden',9,3],
];
