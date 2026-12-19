export const ORNAMENT_TYPES = [
  { id: 'ball', label: 'Bauble', symbol: '●', defaultColor: '#d62839' },
  { id: 'star', label: 'Gold Star', symbol: '★', defaultColor: '#f5c542' },
  { id: 'ribbon', label: 'Red Bow', symbol: '🎀', defaultColor: '#e63946' },
  { id: 'candy', label: 'Candy Cane', symbol: '🍬', defaultColor: '#f43f5e' },
  { id: 'snowflake', label: 'Snowflake', symbol: '❄', defaultColor: '#e0f2fe' },
  { id: 'bell', label: 'Little Bell', symbol: '🔔', defaultColor: '#fbbf24' },
  { id: 'gift', label: 'Mini Gift', symbol: '🎁', defaultColor: '#dc2626' },
  { id: 'angel', label: 'Angel', symbol: '👼', defaultColor: '#fef3c7' },
];

export const BALL_COLORS = [
  { name: 'Christmas Red', hex: '#d62839' },
  { name: 'Warm Gold', hex: '#f5c542' },
  { name: 'Snow Pearl', hex: '#fff7e8' },
  { name: 'Pine Emerald', hex: '#1e8a5c' },
  { name: 'Starlight Blue', hex: '#38bdf8' },
  { name: 'Berry Rose', hex: '#f472b6' },
];

export const TREE_THEMES = [
  {
    id: 'classic',
    label: 'Classic Hearth',
    lights: ['#ffe394', '#ff6464', '#5ad2ff', '#ffda5c', '#5ce6a0'],
    treeColors: ['#0d472e', '#11583a', '#166a46', '#1d7d54'],
    ambient: 'rgba(255, 200, 110, 0.16)',
  },
  {
    id: 'golden',
    label: 'Golden Glow',
    lights: ['#fff3cf', '#ffe29a', '#f5c542'],
    treeColors: ['#134e3a', '#165e46', '#1c7256', '#218765'],
    ambient: 'rgba(245, 197, 66, 0.22)',
  },
  {
    id: 'frosted',
    label: 'Frosted Night',
    lights: ['#e0f7ff', '#7dd3fc', '#c7d2fe', '#ffffff'],
    treeColors: ['#1b4d5c', '#225e70', '#2a7085', '#34839c'],
    ambient: 'rgba(125, 211, 252, 0.18)',
  },
  {
    id: 'crimson',
    label: 'Velvet Noel',
    lights: ['#ff595e', '#ffd166', '#fff5e6'],
    treeColors: ['#0f412c', '#135036', '#186042', '#1f7450'],
    ambient: 'rgba(230, 57, 70, 0.16)',
  },
];

export const INITIAL_TREE_DECORATIONS = [
  { id: 'd1', type: 'ball', x: 50, y: 28, color: '#d62839', scale: 1 },
  { id: 'd2', type: 'bell', x: 40, y: 40, color: '#fbbf24', scale: 1 },
  { id: 'd3', type: 'ribbon', x: 60, y: 42, color: '#e63946', scale: 1 },
  { id: 'd4', type: 'snowflake', x: 33, y: 55, color: '#e0f2fe', scale: 1 },
  { id: 'd5', type: 'ball', x: 52, y: 53, color: '#f5c542', scale: 1.05 },
  { id: 'd6', type: 'candy', x: 67, y: 56, color: '#f43f5e', scale: 1 },
  { id: 'd7', type: 'gift', x: 28, y: 69, color: '#dc2626', scale: 1 },
  { id: 'd8', type: 'angel', x: 44, y: 67, color: '#fef3c7', scale: 1 },
  { id: 'd9', type: 'star', x: 62, y: 71, color: '#f5c542', scale: 1 },
];

export const GIFT_CATEGORIES = [
  { id: 'Toys', label: 'Toys', icon: '🧸' },
  { id: 'Books', label: 'Books', icon: '📚' },
  { id: 'Gadgets', label: 'Gadgets', icon: '🎧' },
  { id: 'Clothes', label: 'Clothes', icon: '🧣' },
  { id: 'Something magical', label: 'Something magical', icon: '✨' },
  { id: 'Surprise me!', label: 'Surprise me!', icon: '🎁' },
];

export const SECRET_SURPRISES = [
  { title: 'Festive Joke', text: 'Why was the snowman looking through the carrots? He was picking his nose!' },
  { title: 'Sweet Wish', text: 'May warm light follow you into every quiet evening of the new year.' },
  { title: 'Elf Note', text: 'Rudolph asked us to tell you your smile is even brighter than his nose tonight!' },
  { title: 'Cozy Thought', text: 'The magic of Christmas lives in every kind word and shared laugh.' },
  { title: 'Festive Joke', text: 'What falls at the North Pole but never gets hurt? Snow!' },
];

export const SANTA_WHISPERS = [
  'Someone is spreading Christmas magic today!',
  'Don’t forget to leave some cookies for me!',
  'The reindeer are getting excited!',
  'Believe in a little Christmas magic.',
  'I hear jingle bells warming up outside the workshop!',
];
