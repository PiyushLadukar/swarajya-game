# स्वराज्य · SWARAJYA

A bilingual (Marathi and English) 3D historical adventure set in the Sahyadri hills of Maharashtra and inspired by the life of Chhatrapati Shivaji Maharaj. It runs in the browser and is built with HTML, CSS, JavaScript and Three.js / WebGL.

**Play now:** https://swarajya-game-seven.vercel.app

## Features

- **Shivneri prologue:** a 26-second dramatized real-time 3D cutscene that leads into the first mission, with a video fallback for software rendering.
- **16-chapter campaign** that separates the historical account from invented missions and dialogue.
- **Maharashtra map** with real geographic points, 36 districts, forts and 110+ settlements. Search in Marathi or English, measure distances, then travel into the 3D world.
- **Fort missions:** Fort watch (Raigad, Panhala, Sindhudurg), guided fort walks and The Missing Convoy quest.
- **Horse riding** and mounted time trials through ring gates.
- **Combat:** sword battles with strikes, blocks, dodges and timed parries and counters. Also includes an archery range.
- **Free Roam** with 19 destinations, a local map, route following and fast travel.
- **Wardrobe** with three outfits and a close-up view.
- **Music and sound effects**, including an original score, ambient loops and combat audio.
- **Save and Continue** in browser storage, with separate checkpoints for each mode.
- **Keyboard, mouse, gamepad and touch controls** with rebinding.
- **WebGL 2 renderer** with a software-rendering fallback and a Low graphics mode.

## Historical background

Chhatrapati Shivaji Maharaj (1630–1680) was born at Shivneri fort near Junnar and founded the Maratha Swarajya ("self-rule") in the 17th century. His campaigns used the forts and terrain of the Sahyadri (Western Ghats). Rajgad, Raigad, Panhala and Sindhudurg became central to his rule. In Life & Chapters, each episode presents the historical passage with source links, separate from the game's fictional missions. Geography, costumes and architecture are artistic interpretations. The game is not a historical record or a navigation aid.

## Technology stack

| Layer | Technology |
| --- | --- |
| Markup and UI | HTML5, CSS3 |
| Logic | Vanilla JavaScript (ES modules), no build step |
| 3D rendering | Three.js (bundled locally), WebGL 2, software fallback |
| Media | WebP textures, MP3 audio, MP4 cutscene, WOFF2 fonts |
| Tests | Node.js 22.18+ (`test.mjs`, `smoke.mjs`) |
| Hosting | Vercel (static output from `dist/`) |

## Installation

No dependencies or build step are needed.

```bash
git clone https://github.com/PiyushLadukar/swarajya-game.git
cd swarajya-game
```

## Local development

The game loads ES modules, so serve it over HTTP instead of opening the file directly:

```bash
# Python 3
python3 -m http.server 8080 --directory dist
# or Node.js
npx serve dist
```

Open http://localhost:8080. Run the checks with Node.js 22.18 or newer:

```bash
node test.mjs    # simulation, progression and checkpoint tests
node smoke.mjs   # software-rendering scene smoke tests
```

## Controls

### Keyboard and mouse

| Action | Key |
| --- | --- |
| Move / run | WASD / Shift |
| Look / zoom / recenter | Drag mouse / scroll / R |
| Interact | E |
| Call horse / mount | H / F |
| Strike / block / dodge | J / K / Q |
| Follow route | G |
| Map | M |
| Mounted race (Free Roam) | T |
| Hide HUD | V |
| Pause / skip cutscene | Esc |

### Gamepad

Left stick moves and the right stick looks. A jumps, B dodges, X strikes and Y interacts. LT blocks and RT sprints. RB mounts and dismounts. On the D-pad, up calls the horse, left follows the route, down opens the inventory and right toggles the time trial.

### Mobile

Use the on-screen virtual stick and action buttons, and drag the scene to look around. Choose Low graphics in Settings on slower devices.

## Folder structure

```
swarajya-game/
├── dist/                 # The complete game (deployed as the site root)
│   ├── index.html        # Entry point
│   ├── app.js            # Main controller, UI and save slots
│   ├── story.js          # Campaign data, both languages, source links
│   ├── chronicle.js      # Marathi dialogue and map notes
│   ├── prologue.js       # Shivneri cutscene captions and timing
│   ├── direction.js      # Cutscene timeline and camera
│   ├── world.js, models.js, maharaj.js, surface.js, soft.js   # Rendering
│   ├── sim.js, controls.js, field.js, atlas.js, stateMap.js    # Simulation, input, maps
│   ├── three.js          # Three.js (MIT)
│   ├── *.webp *.mp3 *.mp4 *.woff2 *.svg   # Textures, audio, video, fonts
│   └── *-LICENSE.txt, GEODATA.txt          # Third-party licenses and data credits
├── test.mjs, smoke.mjs   # Node.js test suites
├── package-source.py     # Builds a private source ZIP (not deployed)
├── vercel.json           # Vercel static-output configuration
└── README.md
```

## Deployment

The project is a static site deployed on Vercel from `dist/`. `vercel.json` sets no framework, an empty build command and `dist` as the output directory.

- **Automatic:** every push to `main` deploys to production through Vercel's Git integration. Pushes to other branches create preview deployments.
- **Manual (CLI):**

  ```bash
  npx vercel          # preview
  npx vercel --prod   # production
  ```

`.vercelignore` keeps tests, tooling and any `*.zip` archive out of deployments. Only put public assets in `dist/`. `python3 package-source.py` writes a private `Swarajya-source.zip` backup to the project root. Git and Vercel both ignore that file.

## Developer

**Piyush Rajendra Ladukar**
Portfolio: https://piyushladukar.vercel.app/
GitHub: https://github.com/PiyushLadukar

In the game, choose खेळाबद्दल / About, or add `#about` to the URL.

## Third-party assets and licenses

- **Three.js**: MIT License, © three.js authors. See `dist/three-LICENSE.txt`.
- **controls.js**: MIT License. See `dist/controls-LICENSE.txt`. This license does not cover the game's art, story or audio.
- **Fonts**: Cinzel, Eczar and Noto Sans Devanagari via Fontsource, under the SIL Open Font License. See `dist/fontsource-*-license.txt`.
- **Geographic data**: geoBoundaries (ODbL 1.0), GeoNames (CC BY 4.0) and Mapzen Terrain Tiles. See `dist/GEODATA.txt` for full sources and terms.
- **Artwork**: the supplied character artwork and its texture adaptations are included for use in this project only. Their inclusion does not grant a general license to redistribute them.

---

# Game guide

### New activities

Choose Archery on the main menu. Hold and release with mouse, touch, J or the gamepad strike button. A longer draw sends a faster arrow. Aim with your pointer, arrow keys or a stick. Lead the moving targets on shots four to six. The maximum is 60 points. The best score stays on this browser. The physics and scene live in archery.js and rangeScene.js.

In Free Roam, use M, choose Local map and select a destination. Walk or ride there automatically. Press G to stop or resume the route. Move manually to take over at any time.

In sparring and story fights, press K just before a hit, then release it and strike while the opponent is stunned for double damage.

### Wardrobe and exploration

Open Wardrobe to preview the playable model in ivory silk, ruby brocade or peacock teal. Drag the scene or use the left and right arrow keys to rotate. Select Close-up for the face and jewelry, then Equip outfit to keep the selection. The sun and moon button switches the home screen between a sunset and a moonlit pass. The browser remembers both choices.

Free Roam covers four times the original area, with 19 destinations and four river crossings. The map is a fictional arrangement for gameplay. Story routes retain their original layout. Open the map with M, choose Local map, select a site on the terrain or in the list, then choose Follow route. Drag to pan and use the mouse wheel or the zoom buttons to change scale. Fast travel becomes available after you visit a site. The terrain chart and interactive markers are in atlas.js.


### Story and sword battles

The wardrobe and playable figure use the supplied character design. The adult model is a symbolic presence across the timeline. Each episode distinguishes the historical passage from the invented mission and dialogue. Select Life & Chapters to read the history and open a mission briefing. The Marathi dialogue and map notes live in chronicle.js. In Free Roam, zoom into a fort on the map to see the court, ladder and campfire labels.

Select रणांगण or Sword battles for standalone skirmishes at Javli, Panhala and Gingee. Each encounter has two or three waves. J strikes, K blocks and Q dodges. Block just before impact and counter to deal double damage. Health recovers by up to 15 points between waves. Victories are tracked separately from the campaign.

The 3D character is built and posed in maharaj.js. The supplied artwork and its texture adaptations are included for use in this project. The inclusion of the artwork does not grant a general license to redistribute it.

### Maharashtra

Choose महाराष्ट्र / Maharashtra or press M at the main menu. Search by fort, district or town in English or Marathi. Drag the map and use the zoom controls or mouse wheel. Select a destination or click within the state. Use Measure from here to set a distance origin, then choose the second place. Select Fort plan for a diagram of the playable grounds. Travel here takes you into the 3D world. Walk or ride, then press M to set a waypoint or travel again. The statewide journey saves separately from the story and local Free Roam. Select Resume journey on the state map to return to your saved position.

The statewide map uses real geographic points and straight-line kilometres. The camera streams a small part of the landscape as you move. Detailed scenery and settlements are generated. Fort plans are compressed interpretations. See dist/GEODATA.txt for geographic sources and licensing. The game is not intended for navigation.

Wardrobe includes a reference portrait from the supplied artwork. Toggle 3D character to return to the animated model.

### The Missing Convoy and fort walks

Choose हरवलेली रसद / The Missing Convoy on the home screen. Follow the trail from Junnar to Raigad. The choice in Velhe changes what the captain reports and the final accounting. This fictional six-stop quest has its own checkpoint. Open its home-screen entry to continue after travelling elsewhere.

From Maharashtra, select Villages to see the 110 additional settlements, or select Forts and choose Start guided fort walk. The walk follows gates, markets and local landmarks at the selected fort. Press G or tap the compass to stop or resume. Manual movement interrupts the guide. Press R to face your current objective and E to speak to a contact when nearby. The minimap traces the active path. Guidance within Maharashtra follows local paths up to 650 metres. For distant points, use the world map to travel.

The 16-chapter campaign opens with Keshav's dispatch. Retrieve the seal by the campfire and have it checked at Shivneri's gate before delivering the letter. The extra stops apply to a new playthrough. Existing completed chapters stay complete.

### Fort watch • गडाचा पहारा

Select Fort watch on the title screen for three fictional missions set in the game's interpretations of Raigad, Panhala and Sindhudurg. The original sword battles remain available below the three forts.

Press G to run along the route, E to interact, J to strike, K to block and Q to dodge. A gold prompt marks the parry window. Raise the shield as the blow lands, then strike while the attacker is stunned. M opens the mission log. The game saves a checkpoint after each objective on this browser, separately for each fort and independently of the main campaign. Earn one star for finishing, another for a successful timed parry and another for finishing with at least 65 health.

Run node test.mjs to simulate progression and checkpoint restores. Run node smoke.mjs for the software rendering checks.

### About the creator

Choose खेळाबद्दल / About in the home-screen footer or in Settings. Open the game with #about at the end of the URL to go straight to Piyush Rajendra Ladukar’s profile. The portrait is bundled locally. The résumé and work links point to the public destinations listed in his portfolio.

### Shivneri prologue

New Game plays a 26-second dramatized 3D scene. After the last scene, meet Keshav. Use Skip or Esc to play immediately. Use Life & Chapters → Watch prologue to replay it without changing your campaign. Continue bypasses the scene. Use the on-screen controls for sound and pause. Maharaj and Keshav stay in place as the camera moves into the first mission.

Edit dist/prologue.js for the Marathi and English captions and timings. The timeline and camera live in dist/direction.js. The real-time cutscene runs on the campaign renderer with dist/dispatch.mp3. Software rendering and Low mode use dist/shivneri-ride.mp4, a recording of the same scene, for the default outfit when supported. If it is unavailable the real-time animation takes over. Text is drawn in the selected language by the game. The starting page is dist/index.html, the main game controller is dist/app.js and the missions are in dist/story.js and dist/chronicle.js.
