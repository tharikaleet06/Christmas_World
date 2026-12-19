export const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'tree', label: 'Christmas Tree' },
  { id: 'gifts', label: 'Mystery Gifts' },
  { id: 'letter', label: 'Letter to Santa' },
  { id: 'globe', label: 'Snow Globe' },
  { id: 'countdown', label: 'Countdown' },
];

export const ORNAMENT_COLORS = [
  { name: 'Ruby Red', hex: '#d62839', metalness: 0.7, roughness: 0.2 },
  { name: 'Royal Gold', hex: '#f5c542', metalness: 0.88, roughness: 0.16 },
  { name: 'Ice Silver', hex: '#dce7f5', metalness: 0.9, roughness: 0.15 },
  { name: 'Emerald', hex: '#1e8a5c', metalness: 0.65, roughness: 0.22 },
  { name: 'Sapphire', hex: '#2e6fe6', metalness: 0.75, roughness: 0.2 },
  { name: 'Rose Gold', hex: '#e8a09d', metalness: 0.82, roughness: 0.18 },
  { name: 'Amethyst', hex: '#9b5de5', metalness: 0.72, roughness: 0.22 },
  { name: 'Frosted Pearl', hex: '#fff8ec', metalness: 0.35, roughness: 0.25 },
];

export const LIGHT_MODES = [
  { id: 'warm', label: 'Warm Gold', colors: ['#ffe29a', '#ffca5c', '#fff3cf'] },
  { id: 'multi', label: 'Festive Glow', colors: ['#ff595e', '#ffca3a', '#4cc9f0', '#52b788', '#ffd166'] },
  { id: 'ice', label: 'Winter Aurora', colors: ['#a8f0ff', '#62d2a2', '#e0f7ff', '#72b4ff'] },
  { id: 'off', label: 'Lights Off', colors: [] },
];

export const DEFAULT_ORNAMENTS = [
  { id: 'init-1', pos: [0.68, 1.35, 0.76], color: '#d62839', scale: 0.12 },
  { id: 'init-2', pos: [-0.72, 1.55, 0.62], color: '#f5c542', scale: 0.11 },
  { id: 'init-3', pos: [0.22, 2.05, 0.86], color: '#2e6fe6', scale: 0.11 },
  { id: 'init-4', pos: [-0.52, 2.35, 0.62], color: '#dce7f5', scale: 0.1 },
  { id: 'init-5', pos: [0.58, 2.55, 0.44], color: '#d62839', scale: 0.1 },
  { id: 'init-6', pos: [0.1, 3.15, 0.56], color: '#f5c542', scale: 0.095 },
  { id: 'init-7', pos: [-0.36, 3.25, 0.42], color: '#e8a09d', scale: 0.095 },
  { id: 'init-8', pos: [0.28, 3.85, 0.25], color: '#dce7f5', scale: 0.085 },
  { id: 'init-9', pos: [-0.25, 1.4, -0.92], color: '#f5c542', scale: 0.12 },
  { id: 'init-10', pos: [0.58, 1.85, -0.78], color: '#9b5de5', scale: 0.11 },
  { id: 'init-11', pos: [-0.54, 2.58, -0.52], color: '#d62839', scale: 0.105 },
  { id: 'init-12', pos: [0.05, 2.9, -0.68], color: '#1e8a5c', scale: 0.1 },
];

export const MYSTERY_GIFTS = [
  {
    id: 'gift-1',
    title: 'Crimson Velvet Box',
    boxColor: '#b91c2c',
    ribbonColor: '#f5c542',
    lidColor: '#d42a3b',
    category: 'Christmas Wish',
    badge: '✨ Wish',
    content: 'May your home be filled with the quiet sparkle of falling snow, the warmth of candlelight, and laughter that lingers long past midnight.',
  },
  {
    id: 'gift-2',
    title: 'Emerald Pine Parcel',
    boxColor: '#145a3d',
    ribbonColor: '#ffd970',
    lidColor: '#1c7550',
    category: 'Festive Joke',
    badge: '😂 Joke',
    content: 'What do you call a snowman with a six-pack? An abdominal snowman!',
  },
  {
    id: 'gift-3',
    title: 'Royal Gold Package',
    boxColor: '#c99722',
    ribbonColor: '#b91c2c',
    lidColor: '#e5b53d',
    category: 'Holiday Message',
    badge: '💛 Message',
    content: 'The best gifts beneath the tree aren’t wrapped in satin ribbons — they are the kindness you carry and the people who light up your winter.',
  },
  {
    id: 'gift-4',
    title: 'Midnight Sapphire Box',
    boxColor: '#1e4280',
    ribbonColor: '#e6eef8',
    lidColor: '#2b59a6',
    category: 'Festive Joke',
    badge: '😂 Joke',
    content: 'Why does Santa go down the chimney? Because it soots him!',
  },
  {
    id: 'gift-5',
    title: 'Rosewood & Ribbon',
    boxColor: '#7a2540',
    ribbonColor: '#f8d7a4',
    lidColor: '#9b3152',
    category: 'Christmas Wish',
    badge: '✨ Wish',
    content: 'Wishing you cozy mugs of spiced cocoa, crisp starry skies, unexpected joys, and a New Year shimmering with fresh possibilities.',
  },
  {
    id: 'gift-6',
    title: 'Frosted Silver Cube',
    boxColor: '#3f5878',
    ribbonColor: '#f5c542',
    lidColor: '#55739a',
    category: 'North Pole Fact',
    badge: '🦌 Fun Fact',
    content: 'Every snowflake really does follow a six-sided hexagonal crystal pattern — shaped by the exact temperature and humidity of the cloud it falls through!',
  },
  {
    id: 'gift-7',
    title: 'Candy Cane Keepsake',
    boxColor: '#d13447',
    ribbonColor: '#fff5e6',
    lidColor: '#e64c5f',
    category: 'Festive Joke',
    badge: '😂 Joke',
    content: 'What do elves learn in school? The elf-abet!',
  },
  {
    id: 'gift-8',
    title: 'Starlight Treasure',
    boxColor: '#274c47',
    ribbonColor: '#f2c14e',
    lidColor: '#35665f',
    category: 'Holiday Message',
    badge: '🌟 Blessing',
    content: 'May peace find your doorstep, music fill your evenings, and magic quietly remind you how wondrous this season truly is.',
  },
];

export const SNOW_INTENSITY_OPTIONS = [
  { id: 'gentle', label: 'Gentle', count: 65, speed: 0.55 },
  { id: 'cozy', label: 'Cozy', count: 140, speed: 1.0 },
  { id: 'blizzard', label: 'Flurry', count: 260, speed: 1.75 },
  { id: 'off', label: 'Calm', count: 0, speed: 0 },
];

export const MUSIC_TRACKS = [
  { id: 'silentNight', title: 'Silent Night (Music Box)' },
  { id: 'wishYou', title: 'We Wish You a Merry Christmas' },
  { id: 'jingleBells', title: 'Jingle Bells (Celesta)' },
];

export const GIFT_WRAP_PRESETS = [
  { id: 'crimson', label: 'Crimson & Gold', boxColor: '#b91c2c', lidColor: '#d42a3b', ribbonColor: '#f5c542' },
  { id: 'emerald', label: 'Emerald & Gold', boxColor: '#145a3d', lidColor: '#1c7550', ribbonColor: '#ffd970' },
  { id: 'sapphire', label: 'Midnight Silver', boxColor: '#1e4280', lidColor: '#2b59a6', ribbonColor: '#e6eef8' },
  { id: 'gold', label: 'Royal Gold & Red', boxColor: '#c99722', lidColor: '#e5b53d', ribbonColor: '#b91c2c' },
  { id: 'rose', label: 'Rosewood & Cream', boxColor: '#7a2540', lidColor: '#9b3152', ribbonColor: '#f8d7a4' },
  { id: 'frost', label: 'Frosted Plum', boxColor: '#4c2d73', lidColor: '#663d99', ribbonColor: '#f5c542' },
];

export const VOUCHER_PRESETS = [
  { id: 'note', label: 'Secret Note', badge: '💌 Secret Note', sample: 'Just wanted to tell you how grateful I am to have you in my life this year. Merry Christmas!' },
  { id: 'coffee', label: 'Coffee Treat', badge: '☕ Gift Voucher', sample: 'Good for one cozy coffee or hot chocolate date on me — whenever you want!' },
  { id: 'movie', label: 'Movie Night', badge: '🎬 Gift Voucher', sample: 'Redeemable for one movie night where YOU pick the film and I bring the snacks!' },
  { id: 'dinner', label: 'Dinner on Me', badge: '🍕 Gift Voucher', sample: 'Good for one delicious lunch or dinner treat — my holiday gift to you!' },
  { id: 'hug', label: 'Big Warm Hug', badge: '🤗 Coupon', sample: 'Valid anytime, anywhere, unlimited times — redeemable for one giant warm holiday hug!' },
  { id: 'wish', label: 'One Wish', badge: '🌟 Special Pass', sample: 'This golden ticket grants you one fun favor or adventure of your choice in the New Year!' },
];

export const SEAL_STAMPS = ['★', '❄', '♥', '🎄', '✦', '🦌'];

