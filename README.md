# Santa’s Enchanted Christmas World 🎅✨

An interactive, continuous **3D Christmas Wonderland movie experience** built with **React, Vite, Three.js, React Three Fiber, Drei, Framer Motion, and GSAP**.

A forgotten, dark Christmas village waits for someone to bring its spirit back. Join Santa on his reindeer sleigh, restore the cottages one by one, light up the giant Christmas tree, play in the snow, pick magical gifts for every woodland resident, watch the grand plum cake presentation, and celebrate the Merry Christmas finale beneath the Northern Lights and fireworks!

---

## Key Features

- **Stable Z-Fighting-Free 3D World** ([`EnchantedWorldCanvas.jsx`](src/movie/EnchantedWorldCanvas.jsx)):
  - Dual non-overlapping procedural vertex-colored **snow-covered mountain rings** with verified upward normals.
  - Raised cottage roof snow caps, banked frozen lake, tuned camera clipping planes (`near: 0.5, far: 180`), separated aurora layers, and local-space raycast ornament placement on the giant 3D tree.
- **Continuous Interactive Christmas Story** ([`storyScript.js`](src/movie/storyScript.js), [`WoodlandCharacters.jsx`](src/movie/WoodlandCharacters.jsx)):
  - **Forgotten Village Opening:** Slow cinematic sweep over dark cottages and cloudy skies as Santa arrives in his reindeer sleigh.
  - **Magical Christmas Atlas** ([`AdventureAtlas.jsx`](src/movie/AdventureAtlas.jsx)): Illustrated storybook map with glowing trails and quick chapter jumps.
  - **11 Physical Cottage Decorations:** Lights, Wreath, Garland, Star, Candy Canes, Bells, Ribbons & Bows, Snowflakes, Lanterns, Window Decor, and Little Tree — plus a one-click **Decorate All (11/11)** option.
  - **Giant Christmas Tree & Climax:** Hang ornaments, place the shining top star, and light up the entire village square with fireworks, Northern Lights, and dancing elves.
  - **Snow Playground:** Build a dancing snowman, make snow angels, launch snowballs, and slide down the snowy hill.
  - **Santa's Gift Workshop & Aerial Gift Delivery:** Pick from 14 enchanted gifts, take off in the sleigh, and deliver presents to all 6 woodland residents (*Rabbit Family, Little Fox, Penguin Friends, Bear Family, Baker Mouse, Forest Deer Family*).
  - **Cosy Plum Cake Surprise** ([`PlumCakeBakeryScene.jsx`](src/movie/PlumCakeBakeryScene.jsx)): Warm fireplace room presenting a freshly frosted Christmas plum cake with a close-up view toggle.
  - **Grand Merry Christmas Finale & Full Replay:** Dancing elves, celebrating woodland creatures, continuous fireworks, golden snowfall, rotating wishes, and a full **Replay Story** reset.

---

## Local Development Setup

### 1. Frontend
```bash
npm install
npm run dev
```
Open **`http://127.0.0.1:5173/`**.

### 2. Production Build
```bash
npm run build
```

### 3. Optional Backend API (Spring Boot)
```bash
cd backend
mvn spring-boot:run
```
(The interactive 3D Christmas story runs completely on the frontend with no login or backend required.)
