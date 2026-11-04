# Myths & Legends - Educational Mythology Game

A browser-based point-and-click educational game built with Phaser 4 and inkjs. Learn about Greek mythology through interactive conversations with gods and heroes.

## Tech Stack

- **Phaser 4** (v4.2.1) - Game framework for scenes, sprites, click detection, tweens, and camera
- **inkjs** - JavaScript port of Ink for branching dialogue and quiz logic
- **Vite** - Development server and build tool
- **Tiled** - Map editor for creating clickable hotspot polygons (optional)

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or another package manager

### Installation

```bash
cd mythology-game
npm install
```

### Development

```bash
npm run dev
```

This starts the Vite dev server at `http://localhost:3000`. The game will open in your browser automatically.

### Build for Production

```bash
npm run build
```

Output will be in the `dist/` folder.

## Project Structure

```
mythology-game/
├── public/
│   └── assets/
│       ├── images/         # Sprite images and backgrounds
│       ├── audio/          # Sound effects and music
│       ├── maps/           # Tiled JSON exports for hotspots
│       └── stories/        # Ink story files (.ink and .ink.json)
├── src/
│   ├── scenes/
│   │   ├── BootScene.js    # Asset loading
│   │   ├── MenuScene.js    # Main menu
│   │   └── GameScene.js    # Main gameplay
│   ├── dialogue/
│   │   └── DialogueManager.js  # inkjs integration
│   ├── utils/              # Helper functions
│   └── main.js             # Phaser game config
├── index.html
├── package.json
└── vite.config.js
```

## Writing Dialogue with Ink

Dialogue and quizzes are written in [Ink](https://www.inklestudios.com/ink/), a scripting language for interactive narratives.

### Example Ink Story

```ink
VAR player_score = 0

=== start ===
#speaker:Athena
Greetings, mortal. I am Athena, goddess of wisdom.

+ [Tell me about Perseus.]
    -> perseus_story
+ [Test my knowledge.]
    -> quiz

=== quiz ===
#speaker:Athena
Who slayed the Minotaur?

+ [Theseus]
    Correct!
    ~ player_score = player_score + 1
    -> END
+ [Heracles]
    No, it was Theseus.
    -> END
```

### Compiling Ink Files

1. Download [Inky](https://github.com/inkle/inky/releases) (free Ink editor)
2. Write your story in `.ink` format
3. Export as JSON (File → Export to JSON)
4. Place the `.ink.json` file in `public/assets/stories/`

### Using Tags for Speaker Names

Use `#speaker:Name` tags to set the dialogue speaker:

```ink
#speaker:Zeus
I am the king of the gods!
```

## Creating Hotspots with Tiled

1. Download [Tiled](https://www.mapeditor.org/) (free map editor)
2. Create a new map matching your background dimensions
3. Add an Object Layer named "hotspots"
4. Draw rectangles or polygons over interactive areas
5. Add custom properties:
   - `description` - Text shown when examining
   - `story` - Path to an Ink story file
   - `knot` - Starting knot in the story
6. Export as JSON to `public/assets/maps/`

## Adding New Scenes/Locations

1. Create a new scene class in `src/scenes/`
2. Register it in `src/main.js` scene array
3. Create corresponding Ink stories for NPCs
4. Create Tiled hotspot map for clickable areas

## Customization

### Adding Characters

In `GameScene.js`, use `createCharacter()`:

```javascript
this.createCharacter(
  300, 400,           // x, y position
  'zeus',             // sprite key
  'Zeus',             // display name
  'assets/stories/zeus.ink.json',  // dialogue file
  'greeting'          // starting knot
);
```

### Custom Styling

Edit the CSS in `index.html` to customize the dialogue box appearance.

## Optional Enhancements

- **Howler.js** - For advanced audio control beyond Phaser's built-in
- **PixiJS/KAPLAY** - Lighter alternatives to Phaser if needed

## License

MIT
