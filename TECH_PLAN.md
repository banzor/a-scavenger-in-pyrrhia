# Web Game Technical Plan

## Project Goal

Build **A Scavenger in Pyrrhia** as a browser-based, single-player, top-down survival and village-building game.

The first version should be playable in a web browser with no account system, no server requirement, and simple local save data.

## Current Prototype Stack

The first implemented version uses **static HTML, CSS, plain JavaScript, and Phaser 3**.

This keeps the game runnable on the current machine, where the active Node version is too old for modern Vite and esbuild. The game can still be moved to Vite and TypeScript later when a newer Node version is available.

Current files:

- `index.html`: loads Phaser and the game script
- `src/main.js`: game scenes and gameplay systems
- `src/style.css`: page and canvas styling
- `src/assets/scavenger-sprites.png`: AI-generated human scavenger sprite sheet
- `src/assets/world-sprites.png`: AI-generated world/object sprite sheet
- `node_modules/phaser/dist/phaser.min.js`: local Phaser browser build

## Current Improvement Pass

Implemented improvements:

- Added multiple hiding places: hollow log, cave crack, ruined arch, and river reeds
- Added a dragon landing countdown instead of instant failure
- Added stronger dragon feedback with wingbeat tones, landing tones, screen shake, a growing shadow, and a danger tint
- Improved the map with forest paths, a river, a burned clearing, a berry thicket, ruins, cave cover, more resources, and more landmarks
- Replaced plain resource dots with generated food and wood icons
- Added lightweight generated sounds using the browser Web Audio API

## Current Sprite Workflow

The project now uses AI-generated sprite sheets for many visible game parts.

Generated sprite assets:

- `src/assets/scavenger-sprites.png`
- `src/assets/world-sprites.png`

The generated images were created with the built-in image generation tool. The sheets arrived as regular PNGs with a light checkerboard background, so the game crops useful regions at runtime and removes very light checkerboard pixels before registering individual Phaser textures.

Current sprite-backed elements:

- Player scavenger
- Hiding player pose
- NPC scavenger
- Food pickup
- Wood pickup
- Some trees and rocks
- Hide tunnel, stone cave, reeds, ruined arch
- Dragon shadow
- Village buildings
- Grass tufts and small flower details

Recent cleanup:

- Removed old non-sprite cave/log hide-spot drawings
- Renamed the old hollow log and cave crack hiding spots to match the sprite visuals
- Added generated grass/flower sprite textures across the exploration map
- Added a dragon roar sound and short death beat before the game-over screen

Latest polish pass:

- Improved the dragon roar with layered rumble, filtered noise, and low-frequency tones
- Made grass/flower sprites sway during exploration
- Made generated-sprite background cleanup more aggressive to reduce checkerboard artifacts
- Reworked the river with layered water colors, highlights, banks, and stones
- Reworked the paths with layered dirt, edge shadows, pebbles, and worn center lines
- Reworked the burned clearing with ash, charred logs, ember details, and smoky ground tones
- Reworked trees with sprite trees, shadows, size variation, and small undergrowth
- Reworked the village trail with rounded clearing, border, path texture, and stones
- Reworked the berry thicket with clustered berry bushes, leaf layers, shadows, and ground detail

Latest gameplay pass:

- Expanded the world from one lost scavenger to several named lost scavengers
- Added frightened scavengers who attack in panic until the player offers food
- Added findable weapons in the forest
- Added a simple weapon count to the exploration HUD

Final prompts used:

```text
Use case: stylized-concept
Asset type: 2D game sprite sheet for a browser survival game
Primary request: Create a single transparent-background sprite sheet containing small top-down game assets for a fantasy scavenger survival village game: player scavenger, NPC scavenger, berries/food, wood logs, campfire, hut, food storage crate, watch post, hide tunnel entrance, tree, rock, reeds, cave crack, ruined arch, dragon shadow silhouette.
Style/medium: charming hand-painted pixel-art inspired 2D sprites, readable at small size, top-down / three-quarter top-down game view, clean edges.
Composition/framing: organized on a simple grid with equal spacing between assets, each asset isolated and fully visible, no labels, no text.
Lighting/mood: adventurous, slightly tense but hopeful, warm natural light.
Color palette: earthy forest greens, bark browns, warm campfire orange, muted stone grays, berry red, deep dragon-shadow charcoal.
Constraints: transparent background, no text, no watermark, no UI frame, no copyrighted character likenesses, assets must be separated enough to crop into sprites.
```

```text
Use case: stylized-concept
Asset type: 2D game character sprite sheet for a browser survival game
Primary request: Create a transparent-background sprite sheet of small human scavenger characters for a fantasy survival village game. Include 8 isolated sprites: player scavenger in red-brown outfit facing down, player facing left, player facing right, player facing up, hiding/crouching pose, NPC scavenger in teal outfit, NPC scavenger in yellow outfit, NPC scavenger in green outfit.
Subject: tiny human scavengers, clever wilderness survivors, simple tunics/cloaks, boots, satchels, messy hair, no dragon or lizard features.
Style/medium: charming hand-painted pixel-art inspired 2D sprites, readable at small size, top-down / three-quarter top-down game view, clean edges.
Composition/framing: organized on a simple grid with equal spacing, each character isolated and fully visible, no labels, no text.
Lighting/mood: adventurous and hopeful.
Color palette: earthy browns, muted reds, teal, moss green, warm skin tones.
Constraints: transparent background, no text, no watermark, no UI frame, no animals, no dragons, no lizard people, no copyrighted character likenesses, assets must be separated enough to crop into sprites.
```

## Future Recommended Stack

### Game Engine

Use **Phaser 3**.

Reasons:

- Built for 2D browser games
- Good support for top-down movement
- Works well with tile maps
- Handles sprites, animation, input, sound, and scenes
- Easier than building all game logic directly in raw canvas

### App Framework

Use **Vite** with plain TypeScript.

Reasons:

- Fast local development
- Simple project structure
- TypeScript helps keep game systems organized
- No need for React unless the game later needs complex menus

### Language

Use **TypeScript**.

Reasons:

- Helps with game state, entities, resources, and NPC jobs
- Makes larger game systems easier to change safely
- Still compiles cleanly for the browser

### Art Style For First Prototype

Use simple placeholder sprites and tiles at first.

Recommended prototype style:

- Top-down pixel-like sprites
- Simple colored tiles
- Clear icons for food, wood, hiding places, and buildings
- Dragon mostly represented through shadows, warning marks, screen shake, and sound cues

The first version should prioritize readable gameplay over final art.

## High-Level Structure

Possible folders:

- `src/main.js`: starts the game and contains the current prototype scenes
- `src/scenes/`: Phaser scenes
- `src/systems/`: gameplay systems
- `src/entities/`: player, NPCs, resources, dragon threat
- `src/data/`: building, job, and item definitions
- `src/ui/`: in-game HUD and menus
- `src/assets/`: sprites, tiles, sounds, and maps
- `src/save/`: local save/load helpers

## Main Scenes

### Boot Scene

Loads basic settings and prepares the game.

### Preload Scene

Loads sprites, tiles, sounds, and map data.

### Character Creation Scene

Lets the player create their scavenger.

First version options:

- Name
- Outfit color
- Starting skill

### Exploration Scene

The main top-down adventure area.

First version features:

- Move the player
- Collect food and wood
- Find an NPC scavenger
- Trigger dragon warning events
- Hide before danger gets too high
- Return to village

### Village Scene

The grid-based village management area.

First version features:

- Place basic buildings on a grid
- See villager list
- Assign villager jobs
- Track food, wood, safety, and day number

## Core Systems

### Player System

Tracks:

- Position
- Health
- Hunger
- Name
- Outfit
- Starting skill
- Whether the player is hidden

### Resource System

Tracks:

- Food
- Wood
- Stone
- Herbs

First version should only require food and wood.

### NPC System

Tracks each rescued scavenger:

- Name
- Role or job
- Health
- Morale
- Current assignment
- Whether they are in the village

### Job System

Villagers can be assigned to simple jobs.

First version jobs:

- Forager: adds food over time
- Builder: reduces building cost or build time
- Guard: gives earlier dragon warnings

### Village Grid System

The village is built on square tiles.

Tracks:

- Empty spaces
- Buildings
- Blocked spaces
- Building placement rules
- Building effects

First version buildings:

- Campfire
- Hut
- Food Storage
- Watch Post
- Hide Tunnel

### Dragon Threat System

Dragons should work like a rising danger meter.

Threat states:

- Calm
- Warning
- Nearby
- Hunting
- Landing
- Attack

The player usually gets warnings first. If they do not hide or reach safety in time, the dragon lands and the encounter becomes dangerous.

### Day And Night System

Tracks time passing during play.

Possible cycle:

- Morning
- Day
- Evening
- Night

Night should increase danger and make exploration riskier.

### Save System

Use browser local storage for the first version.

Save:

- Player character
- Village buildings
- Villagers
- Resources
- Day number
- Milestones reached

## User Interface

Exploration HUD:

- Health
- Hunger
- Food
- Wood
- Time of day
- Dragon danger indicator

Village HUD:

- Resources
- Villager count
- Selected building
- Job assignments
- Current milestone

Menus:

- New game
- Continue
- Character creator
- Pause
- Settings

## Controls

Recommended first controls:

- Move: `WASD` or arrow keys
- Interact: `E`
- Hide: `Space`
- Open village/build menu: `B`
- Pause: `Esc`

Mouse can be used for village building placement and menus.

## First Playable Prototype

The first prototype should include:

1. Start screen
2. Character creation with name, color, and skill
3. Small top-down forest map
4. Player movement
5. Food and wood pickup
6. One NPC rescue
7. One dragon warning event
8. One hiding place
9. Village grid
10. Campfire or hut building
11. One villager job assignment
12. Day and night cycle
13. Basic local save

## Milestone Plan

### Milestone 1: Movement And Map

- Set up static Phaser project
- Create one top-down map
- Add player movement
- Add collision with trees or rocks

### Milestone 2: Gathering And HUD

- Add food and wood pickups
- Add resource counters
- Add simple hunger or health display

### Milestone 3: NPC Rescue

- Add one lost scavenger NPC
- Add interaction prompt
- Add rescued NPC to village data

### Milestone 4: Dragon Danger

- Add dragon warning meter
- Add sound or visual warning
- Add hiding place
- Trigger danger if the player does not hide

### Milestone 5: Village Grid

- Add village screen
- Add grid placement
- Add campfire or hut building
- Spend wood to build

### Milestone 6: Villager Jobs

- Add villager list
- Assign forager, builder, or guard
- Apply simple job effects over time

### Milestone 7: Endless Survival

- Add day and night cycle
- Add milestone goals
- Add local saving
- Balance early survival

## Risks And Decisions

### Biggest Technical Risks

- Keeping exploration and village systems connected cleanly
- Making dragon danger feel exciting without complex AI
- Keeping the first version small enough to finish
- Making grid building understandable

### Recommended Simplifications

- Use one map at first
- Use simple placeholder art
- Make dragons mostly event-based instead of full enemies
- Use only food and wood in the first version
- Start with three villager jobs
- Save to local storage before adding any backend

## Not In First Version

- Online multiplayer
- Accounts
- Server database
- Large story campaign
- Many dragon tribes
- Complex crafting
- Advanced combat
- Mobile touch controls

## Next Step

Playtest the current prototype, then tune balance for dragon danger, food costs, and building costs.
