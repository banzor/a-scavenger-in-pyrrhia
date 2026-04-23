const SAVE_KEY = "scavenger-in-pyrrhia-save";
const WORLD_WIDTH = 2200;
const WORLD_HEIGHT = 1400;
const TIMES = ["Morning", "Day", "Evening", "Night"];
const SKILLS = ["Fast Runner", "Forager", "Builder", "Sneaky", "Friend Maker"];
const COLORS = [0xd95763, 0x5fb45f, 0x4c8bd6, 0xd69a4c, 0x8a68d6];
const BUILDINGS = {
  Campfire: { wood: 3, food: 0, label: "C", color: 0xff8a3d },
  Hut: { wood: 6, food: 1, label: "H", color: 0x9c6b3e },
  "Food Storage": { wood: 5, food: 0, label: "F", color: 0xd4b34c },
  "Watch Post": { wood: 7, food: 0, label: "W", color: 0x6a9f8a },
  "Hide Tunnel": { wood: 8, food: 0, label: "T", color: 0x504438 }
};
const HIDE_SPOTS = [
  { name: "hide tunnel", x: 260, y: 220, width: 190, height: 112, kind: "log" },
  { name: "stone cave", x: 1530, y: 240, width: 170, height: 126, kind: "cave" },
  { name: "ruined arch", x: 710, y: 1080, width: 178, height: 118, kind: "ruin" },
  { name: "river reeds", x: 1800, y: 900, width: 210, height: 110, kind: "reeds" }
];
const RESOURCE_NODES = [
  ["food", 560, 360],
  ["wood", 760, 520],
  ["food", 1010, 890],
  ["wood", 1320, 390],
  ["food", 1710, 760],
  ["wood", 420, 1060],
  ["food", 350, 655],
  ["wood", 1035, 1140],
  ["food", 1980, 970],
  ["wood", 1625, 560]
];
const WEAPON_NODES = [
  ["Sling", 900, 270],
  ["Spear", 1490, 860],
  ["Dagger", 540, 1180]
];
const LOST_SCAVENGERS = [
  { id: "moss", name: "Moss", x: 1420, y: 980, sprite: "sprite-npcTeal", temper: "calm" },
  { id: "bracken", name: "Bracken", x: 620, y: 240, sprite: "sprite-npcYellow", temper: "fearful" },
  { id: "thimble", name: "Thimble", x: 1715, y: 620, sprite: "sprite-npcGreen", temper: "fearful" },
  { id: "flint", name: "Flint", x: 960, y: 1180, sprite: "sprite-npcYellow", temper: "calm" }
];
const ROCKS = [
  [520, 650, 88, 46],
  [760, 820, 110, 52],
  [1110, 260, 96, 48],
  [1360, 700, 120, 54],
  [1740, 1020, 94, 46],
  [360, 900, 104, 48],
  [980, 1240, 130, 54],
  [1680, 480, 104, 48]
];
const SCAVENGER_CROPS = {
  playerDown: [0, 0, 384, 512],
  playerLeft: [384, 0, 384, 512],
  playerRight: [768, 0, 384, 512],
  playerUp: [1152, 0, 384, 512],
  playerHide: [0, 512, 384, 512],
  npcTeal: [384, 512, 384, 512],
  npcYellow: [768, 512, 384, 512],
  npcGreen: [1152, 512, 384, 512]
};
const WORLD_CROPS = {
  food: [0, 256, 384, 256],
  wood: [384, 256, 384, 256],
  campfire: [768, 256, 384, 256],
  hut: [768, 256, 384, 256],
  storage: [1152, 256, 384, 256],
  watch: [0, 512, 384, 256],
  tunnel: [384, 512, 384, 256],
  tree: [590, 520, 310, 235],
  rock: [905, 545, 250, 200],
  reeds: [1152, 512, 384, 256],
  cave: [0, 768, 384, 256],
  arch: [384, 768, 384, 256],
  dragonShadow: [768, 0, 768, 256]
};

let audioContext = null;

function playTone(frequency, duration = 0.12, type = "sine", volume = 0.05) {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  audioContext = audioContext || new AudioCtx();
  if (audioContext.state === "suspended") audioContext.resume();

  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(volume, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);
  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start();
  oscillator.stop(audioContext.currentTime + duration);
}

function playNoiseBurst(duration = 0.4, volume = 0.06, lowpass = 420) {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  audioContext = audioContext || new AudioCtx();
  if (audioContext.state === "suspended") audioContext.resume();

  const bufferSize = Math.max(1, Math.floor(audioContext.sampleRate * duration));
  const buffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i += 1) {
    const fade = 1 - i / bufferSize;
    data[i] = (Math.random() * 2 - 1) * fade * fade;
  }

  const source = audioContext.createBufferSource();
  const filter = audioContext.createBiquadFilter();
  const gain = audioContext.createGain();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(lowpass, audioContext.currentTime);
  filter.frequency.exponentialRampToValueAtTime(120, audioContext.currentTime + duration);
  gain.gain.setValueAtTime(volume, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);
  source.buffer = buffer;
  source.connect(filter);
  filter.connect(gain);
  gain.connect(audioContext.destination);
  source.start();
  source.stop(audioContext.currentTime + duration);
}

function playWingbeats() {
  playTone(72, 0.22, "sawtooth", 0.04);
  setTimeout(() => playTone(58, 0.18, "sawtooth", 0.035), 170);
}

function playPickupSound(kind) {
  playTone(kind === "food" ? 520 : 260, 0.08, "triangle", 0.04);
  setTimeout(() => playTone(kind === "food" ? 660 : 320, 0.08, "triangle", 0.03), 70);
}

function playLandingSound() {
  playTone(46, 0.34, "square", 0.07);
  setTimeout(() => playTone(34, 0.26, "sawtooth", 0.045), 110);
}

function playDragonRoar() {
  playNoiseBurst(0.95, 0.11, 520);
  playTone(72, 0.24, "sawtooth", 0.09);
  setTimeout(() => playTone(54, 0.42, "sawtooth", 0.11), 120);
  setTimeout(() => playTone(39, 0.62, "square", 0.09), 260);
  setTimeout(() => playNoiseBurst(0.48, 0.08, 260), 340);
  setTimeout(() => playTone(28, 0.38, "sawtooth", 0.075), 520);
}

function cropGeneratedSprite(scene, targetKey, sourceKey, crop) {
  if (scene.textures.exists(targetKey)) return;
  if (!scene.textures.exists(sourceKey)) return;

  const sourceImage = scene.textures.get(sourceKey).getSourceImage();
  const [sx, sy, sw, sh] = crop;
  const canvas = document.createElement("canvas");
  canvas.width = sw;
  canvas.height = sh;
  const context = canvas.getContext("2d");
  context.drawImage(sourceImage, sx, sy, sw, sh, 0, 0, sw, sh);

  const imageData = context.getImageData(0, 0, sw, sh);
  const pixels = imageData.data;
  for (let i = 0; i < pixels.length; i += 4) {
    const red = pixels[i];
    const green = pixels[i + 1];
    const blue = pixels[i + 2];
    const max = Math.max(red, green, blue);
    const min = Math.min(red, green, blue);
    if (max > 190 && max - min < 28) {
      pixels[i + 3] = 0;
    }
  }
  context.putImageData(imageData, 0, 0);
  scene.textures.addCanvas(targetKey, canvas);
}

function prepareGeneratedSprites(scene) {
  Object.entries(SCAVENGER_CROPS).forEach(([name, crop]) => {
    cropGeneratedSprite(scene, `sprite-${name}`, "scavengerSheet", crop);
  });
  Object.entries(WORLD_CROPS).forEach(([name, crop]) => {
    cropGeneratedSprite(scene, `sprite-${name}`, "worldSheet", crop);
  });
  prepareGrassSprites(scene);
}

function prepareGrassSprites(scene) {
  if (scene.textures.exists("sprite-grass-a")) return;

  const makeGrass = (key, bladeColor, flowerColor) => {
    const graphics = scene.make.graphics({ x: 0, y: 0 }, false);
    graphics.lineStyle(3, bladeColor, 1);
    graphics.lineBetween(16, 30, 9, 12);
    graphics.lineBetween(18, 31, 18, 8);
    graphics.lineBetween(20, 30, 28, 13);
    graphics.lineStyle(2, 0x91a861, 1);
    graphics.lineBetween(12, 31, 4, 20);
    graphics.lineBetween(24, 31, 32, 20);
    if (flowerColor) {
      graphics.fillStyle(flowerColor, 1);
      graphics.fillCircle(18, 8, 3);
      graphics.fillCircle(13, 12, 2);
    }
    graphics.generateTexture(key, 36, 34);
    graphics.destroy();
  };

  makeGrass("sprite-grass-a", 0x6f8e3f);
  makeGrass("sprite-grass-b", 0x4f7436);
  makeGrass("sprite-grass-flower", 0x668b3c, 0xe6c45a);
}

function defaultState() {
  return {
    player: {
      name: "Little Leaf",
      color: COLORS[0],
      skill: "Fast Runner"
    },
    resources: { food: 2, wood: 2, weapons: 0 },
    villagers: [],
    buildings: [{ type: "Campfire", x: 4, y: 4 }],
    day: 1,
    time: "Morning",
    milestones: [],
    rescuedScavengers: [],
    foundWeapons: [],
    dragonLandingsSurvived: 0
  };
}

function normalizeState(state) {
  const fresh = defaultState();
  state.player = { ...fresh.player, ...(state.player || {}) };
  state.resources = { ...fresh.resources, ...(state.resources || {}) };
  state.villagers = state.villagers || [];
  state.buildings = state.buildings || fresh.buildings;
  state.milestones = state.milestones || [];
  state.day = state.day || fresh.day;
  state.time = state.time || fresh.time;
  state.rescuedScavengers = Array.isArray(state.rescuedScavengers)
    ? state.rescuedScavengers
    : state.rescuedForestFriend
      ? ["moss"]
      : [];
  state.foundWeapons = Array.isArray(state.foundWeapons) ? state.foundWeapons : [];
  state.dragonLandingsSurvived = state.dragonLandingsSurvived || 0;
  return state;
}

function saveGame(state) {
  localStorage.setItem(SAVE_KEY, JSON.stringify(state));
}

function loadGame() {
  const raw = localStorage.getItem(SAVE_KEY);
  if (!raw) return null;
  try {
    return normalizeState(JSON.parse(raw));
  } catch (_error) {
    localStorage.removeItem(SAVE_KEY);
    return null;
  }
}

function clearSave() {
  localStorage.removeItem(SAVE_KEY);
}

function hasBuilding(state, type) {
  return state.buildings.some((building) => building.type === type);
}

function guardCount(state) {
  return state.villagers.filter((villager) => villager.job === "Guard").length;
}

function builderDiscount(state) {
  return state.villagers.filter((villager) => villager.job === "Builder").length + (state.player.skill === "Builder" ? 1 : 0);
}

function updateMilestones(state) {
  const add = (label) => {
    if (!state.milestones.includes(label)) state.milestones.push(label);
  };

  if (state.villagers.length >= 1) add("Rescued a scavenger friend");
  if (state.villagers.length >= 5) add("Village of 5 scavengers");
  if (state.villagers.length >= 12) add("Village of 12 scavengers");
  if (hasBuilding(state, "Watch Post")) add("Built a watch post");
  if (hasBuilding(state, "Hide Tunnel")) add("Built a hide tunnel");
  if (state.resources.weapons >= 1) add("Found a weapon");
  if (state.resources.weapons >= 3) add("Armed the village");
  if (state.dragonLandingsSurvived > 0) add("Survived a dragon landing");
  if (state.day >= 7) add("Survived a full week");
}

function applyDailyJobs(state) {
  let foodGain = state.player.skill === "Forager" ? 1 : 0;
  let builders = 0;

  state.villagers.forEach((villager) => {
    if (villager.job === "Forager") foodGain += 2;
    if (villager.job === "Builder") builders += 1;
  });

  const messages = [];
  if (foodGain > 0) {
    state.resources.food += foodGain;
    messages.push(`Foragers gathered ${foodGain} food.`);
  }

  const foodNeeded = Math.max(1, state.villagers.length + 1);
  state.resources.food -= foodNeeded;
  messages.push(`The village ate ${foodNeeded} food.`);
  if (builders > 0) messages.push("Builders lower building costs.");
  return messages;
}

function advanceTime(state) {
  const current = TIMES.indexOf(state.time);
  state.time = TIMES[(current + 1) % TIMES.length];
  const messages = [];

  if (state.time === "Morning") {
    state.day += 1;
    messages.push(`Day ${state.day} begins.`);
    messages.push(...applyDailyJobs(state));
  }

  updateMilestones(state);
  saveGame(state);
  return messages.length ? messages : [`It is now ${state.time}.`];
}

class UiScene extends Phaser.Scene {
  makeButton(x, y, width, label, onClick, color = 0x304633) {
    const box = this.add.rectangle(0, 0, width, 44, color).setStrokeStyle(2, 0xe5d8b8).setOrigin(0.5);
    const text = this.add.text(0, 0, label, {
      fontSize: "18px",
      color: "#f8f1dd",
      fontStyle: "bold"
    }).setOrigin(0.5);
    const button = this.add.container(x, y, [box, text]);
    button.setSize(width, 44);
    button.setInteractive({ useHandCursor: true });
    button.on("pointerover", () => box.setFillStyle(0x46633f));
    button.on("pointerout", () => box.setFillStyle(color));
    button.on("pointerdown", onClick);
    return button;
  }

  getState() {
    return normalizeState(this.registry.get("state") || defaultState());
  }

  setState(state) {
    this.registry.set("state", state);
    saveGame(state);
  }
}

class StartScene extends UiScene {
  constructor() {
    super("start");
  }

  preload() {
    this.load.image("scavengerSheet", "src/assets/scavenger-sprites.png");
    this.load.image("worldSheet", "src/assets/world-sprites.png");
  }

  create() {
    prepareGeneratedSprites(this);
    this.add.rectangle(480, 320, 960, 640, 0x1f2f22);
    this.add.text(480, 96, "A Scavenger in Pyrrhia", {
      fontSize: "44px",
      color: "#fff2c8",
      fontStyle: "bold"
    }).setOrigin(0.5);
    this.add.text(480, 158, "Find friends. Build a village. Do not get eaten.", {
      fontSize: "21px",
      color: "#dce7c5"
    }).setOrigin(0.5);

    this.makeButton(480, 250, 260, "New Game", () => {
      clearSave();
      this.scene.start("creator");
    });
    this.makeButton(480, 312, 260, "Continue", () => {
      const loaded = loadGame();
      if (loaded) {
        this.registry.set("state", loaded);
        this.scene.start("explore");
      }
    }, loadGame() ? 0x304633 : 0x343834);
    this.makeButton(480, 374, 260, "How To Play", () => this.scene.start("help"));
    this.add.text(480, 520, "WASD or arrows move. E interacts. Space hides. B opens the village.", {
      fontSize: "17px",
      color: "#f5e7c4"
    }).setOrigin(0.5);
  }
}

class HelpScene extends UiScene {
  constructor() {
    super("help");
  }

  create() {
    this.add.rectangle(480, 320, 960, 640, 0x202c24);
    this.add.text(480, 70, "Survival Notes", {
      fontSize: "36px",
      color: "#fff2c8",
      fontStyle: "bold"
    }).setOrigin(0.5);
    this.add.text(160, 130, [
      "Explore the forest for food, wood, and lost scavengers.",
      "When dragon danger rises, find cover and press Space to hide.",
      "Safe cover includes the hide tunnel, stone cave, ruined arch, and river reeds.",
      "Some lost scavengers panic and lash out until you offer them food.",
      "Weapons can be found in the wild and help you approach frightened scavengers safely.",
      "If you wait too long, the dragon starts landing and a countdown appears.",
      "In the village, place buildings on the grid and give rescued friends jobs.",
      "Foragers add food. Builders lower wood costs. Guards warn you sooner.",
      "The game keeps going as long as your scavenger and village survive."
    ], {
      fontSize: "21px",
      color: "#f2ead4",
      lineSpacing: 12,
      wordWrap: { width: 650 }
    }).setOrigin(0);
    this.makeButton(480, 540, 220, "Back", () => this.scene.start("start"));
  }
}

class CreatorScene extends UiScene {
  constructor() {
    super("creator");
    this.colorIndex = 0;
    this.skillIndex = 0;
  }

  create() {
    this.state = defaultState();
    prepareGeneratedSprites(this);
    this.add.rectangle(480, 320, 960, 640, 0x263524);
    this.add.text(480, 66, "Make Your Scavenger", {
      fontSize: "36px",
      color: "#fff2c8",
      fontStyle: "bold"
    }).setOrigin(0.5);

    this.scavenger = this.add.image(480, 158, "sprite-playerDown").setDisplaySize(82, 110).setTint(this.state.player.color);
    this.nameText = this.add.text(480, 240, `Name: ${this.state.player.name}`, {
      fontSize: "22px",
      color: "#f7eed8"
    }).setOrigin(0.5);

    this.makeButton(360, 300, 210, "Change Name", () => {
      const entered = window.prompt("Scavenger name", this.state.player.name);
      if (entered && entered.trim()) {
        this.state.player.name = entered.trim().slice(0, 18);
        this.refresh();
      }
    });
    this.makeButton(600, 300, 210, "Outfit Color", () => {
      this.colorIndex = (this.colorIndex + 1) % COLORS.length;
      this.state.player.color = COLORS[this.colorIndex];
      this.refresh();
    });
    const skillButton = this.makeButton(480, 386, 300, `Skill: ${SKILLS[this.skillIndex]}`, () => {
      this.skillIndex = (this.skillIndex + 1) % SKILLS.length;
      this.state.player.skill = SKILLS[this.skillIndex];
      this.refresh();
    });
    this.skillText = skillButton.list[1];
    this.makeButton(480, 486, 260, "Start Exploring", () => {
      this.setState(this.state);
      this.scene.start("explore");
    });
  }

  refresh() {
    this.nameText.setText(`Name: ${this.state.player.name}`);
    this.skillText.setText(`Skill: ${this.state.player.skill}`);
    this.scavenger.setTint(this.state.player.color);
  }
}

class ExploreScene extends UiScene {
  constructor() {
    super("explore");
  }

  create() {
    this.state = this.getState();
    prepareGeneratedSprites(this);
    this.dragonDanger = 0;
    this.hidden = false;
    this.currentHideSpot = null;
    this.landingDeadline = 0;
    this.landingTriggered = false;
    this.deathStarted = false;
    this.lastWingbeat = 0;
    this.lastAction = 0;
    this.swayingGrass = [];
    this.physics.world.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    this.cameras.main.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    this.drawWorld();
    this.player = this.physics.add.sprite(300, 360, "sprite-playerDown").setCollideWorldBounds(true).setDisplaySize(40, 54);
    this.player.setTint(this.state.player.color);
    this.player.body.setSize(24, 34);
    this.physics.add.collider(this.player, this.obstacles);
    this.cameras.main.startFollow(this.player, true, 0.08, 0.08);
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys("W,A,S,D,E,SPACE,B,ESC");
    this.createObjects();
    this.createUi();
    this.nextDragonTick = this.time.now + 9000;
    this.setMessage("Explore the paths for food, wood, weapons, hiding places, and lost scavengers.");
  }

  update(time) {
    this.updateGrassSway(time);
    if (this.deathStarted) return;
    this.movePlayer();
    this.updateDragon(time);
    this.updateHud();
  }

  drawWorld() {
    const graphics = this.add.graphics();
    this.obstacles = this.physics.add.staticGroup();
    graphics.fillStyle(0x243b26);
    graphics.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    for (let i = 0; i < 520; i += 1) {
      const x = Phaser.Math.Between(0, WORLD_WIDTH);
      const y = Phaser.Math.Between(0, WORLD_HEIGHT);
      const radius = Phaser.Math.Between(18, 74);
      const color = Phaser.Utils.Array.GetRandom([0x294229, 0x2d472a, 0x32502f, 0x365633]);
      this.add.circle(x, y, radius, color, Phaser.Math.FloatBetween(0.08, 0.22)).setDepth(0.05);
    }
    for (let i = 0; i < 340; i += 1) {
      const x = Phaser.Math.Between(0, WORLD_WIDTH);
      const y = Phaser.Math.Between(0, WORLD_HEIGHT);
      this.add.ellipse(
        x,
        y,
        Phaser.Math.Between(34, 130),
        Phaser.Math.Between(18, 70),
        Phaser.Utils.Array.GetRandom([0x1f351f, 0x284526, 0x355a34]),
        Phaser.Math.FloatBetween(0.05, 0.16)
      ).setRotation(Phaser.Math.FloatBetween(-0.7, 0.7)).setDepth(0.06);
    }

    this.drawDetailedPath(graphics, [
      [250, 360],
      [620, 490],
      [1080, 430],
      [1460, 620],
      [1960, 1040]
    ], 52);
    this.drawDetailedPath(graphics, [
      [720, 1080],
      [1080, 980],
      [1510, 1010],
      [1810, 905]
    ], 38);
    this.drawRiver(graphics);
    this.drawBurnedClearing(graphics);
    this.add.text(1065, 952, "Burned Clearing", { fontSize: "18px", color: "#ffd0a6" });
    this.drawBerryThicket(graphics);
    this.add.text(610, 58, "Berry Thicket", { fontSize: "18px", color: "#f3dfb5" });
    this.addGrassDetails();

    for (let i = 0; i < 70; i += 1) {
      const x = Phaser.Math.Between(40, WORLD_WIDTH - 40);
      const y = Phaser.Math.Between(40, WORLD_HEIGHT - 40);
      if (this.textures.exists("sprite-tree")) {
        const size = Phaser.Math.Between(64, 112);
        this.add.ellipse(x, y + size * 0.28, size * 0.64, size * 0.22, 0x10200f, 0.24).setDepth(0.8);
        this.add.image(x, y + 12, "sprite-tree")
          .setDisplaySize(size, size * 0.78)
          .setDepth(1 + y / WORLD_HEIGHT);
        if (i % 4 === 0) {
          this.add.circle(x + Phaser.Math.Between(-28, 28), y + Phaser.Math.Between(22, 42), Phaser.Math.Between(8, 14), 0x244326, 0.9).setDepth(1.1);
        }
      } else {
        this.add.circle(x, y, Phaser.Math.Between(18, 28), 0x1b5b31);
        this.add.rectangle(x, y + 24, 14, 28, 0x6a4b2d);
      }
    }

    this.drawHideSpots();
    this.drawVillageTrail(graphics);
    this.add.text(1868, 972, "Village Trail", { fontSize: "18px", color: "#ffeab5" });

    ROCKS.forEach(([x, y, width, height]) => {
      if (this.textures.exists("sprite-rock")) {
        this.add.image(x, y - 3, "sprite-rock").setDisplaySize(width + 34, height + 26).setDepth(2);
      }
      const rock = this.add.rectangle(x, y, width, height, 0x5d675b, 0.25).setStrokeStyle(2, 0x9ca78f, 0.35);
      this.physics.add.existing(rock, true);
      this.obstacles.add(rock);
    });
  }

  drawDetailedPath(graphics, points, width) {
    graphics.lineStyle(width + 12, 0x4b3b27, 0.28);
    graphics.beginPath();
    graphics.moveTo(points[0][0], points[0][1]);
    points.slice(1).forEach(([x, y]) => graphics.lineTo(x, y));
    graphics.strokePath();

    graphics.lineStyle(width, 0x7b6640, 0.82);
    graphics.beginPath();
    graphics.moveTo(points[0][0], points[0][1]);
    points.slice(1).forEach(([x, y]) => graphics.lineTo(x, y));
    graphics.strokePath();

    graphics.lineStyle(Math.max(8, width * 0.22), 0xa48755, 0.45);
    graphics.beginPath();
    graphics.moveTo(points[0][0] + 8, points[0][1] - 5);
    points.slice(1).forEach(([x, y], index) => graphics.lineTo(x + (index % 2 === 0 ? -10 : 12), y - 4));
    graphics.strokePath();

    for (let i = 0; i < points.length - 1; i += 1) {
      const [x1, y1] = points[i];
      const [x2, y2] = points[i + 1];
      for (let step = 0; step < 8; step += 1) {
        const t = step / 8;
        const x = Phaser.Math.Linear(x1, x2, t) + Phaser.Math.Between(-width / 2, width / 2);
        const y = Phaser.Math.Linear(y1, y2, t) + Phaser.Math.Between(-width / 3, width / 3);
        this.add.circle(x, y, Phaser.Math.Between(2, 5), Phaser.Utils.Array.GetRandom([0x4d3a24, 0x9b8151, 0x675033]), 0.55).setDepth(0.4);
      }
    }
  }

  drawRiver(graphics) {
    graphics.fillStyle(0x173744, 1);
    graphics.fillRect(1650, 0, 170, WORLD_HEIGHT);
    graphics.fillStyle(0x245a6e, 0.96);
    graphics.fillRect(1668, 0, 132, WORLD_HEIGHT);
    graphics.fillStyle(0x367f8c, 0.55);
    graphics.fillRect(1715, 0, 28, WORLD_HEIGHT);

    for (let y = 34; y < WORLD_HEIGHT; y += 70) {
      const offset = Math.sin(y / 75) * 20;
      this.add.arc(1730 + offset, y, 80, 12, 190, 350, false, 0x9dd0c7, 0.34).setDepth(0.45);
      this.add.arc(1684 - offset * 0.4, y + 24, 48, 8, 10, 170, false, 0xb9ddd6, 0.22).setDepth(0.45);
      this.add.circle(1658 + Phaser.Math.Between(-10, 6), y + Phaser.Math.Between(-18, 18), Phaser.Math.Between(4, 8), 0x5a6559, 0.82).setDepth(0.5);
      this.add.circle(1802 + Phaser.Math.Between(-8, 10), y + Phaser.Math.Between(-18, 18), Phaser.Math.Between(4, 8), 0x5a6559, 0.82).setDepth(0.5);
    }
  }

  drawBurnedClearing(graphics) {
    graphics.fillStyle(0x241d19, 0.86);
    graphics.fillEllipse(1180, 1060, 390, 250);
    graphics.fillStyle(0x3b2b22, 0.76);
    graphics.fillEllipse(1150, 1068, 270, 170);
    graphics.fillStyle(0x151312, 0.52);
    graphics.fillEllipse(1215, 1040, 196, 102);

    for (let i = 0; i < 22; i += 1) {
      const x = Phaser.Math.Between(980, 1360);
      const y = Phaser.Math.Between(950, 1160);
      this.add.rectangle(x, y, Phaser.Math.Between(16, 42), Phaser.Math.Between(5, 10), 0x17110e, 0.88)
        .setRotation(Phaser.Math.FloatBetween(-0.8, 0.8))
        .setStrokeStyle(1, 0x5b3d2d, 0.5)
        .setDepth(0.7);
      if (i % 5 === 0) {
        this.add.circle(x + Phaser.Math.Between(-16, 16), y + Phaser.Math.Between(-8, 8), Phaser.Math.Between(2, 4), 0xb95c32, 0.35).setDepth(0.72);
      }
    }
  }

  drawBerryThicket(graphics) {
    graphics.fillStyle(0x203620, 0.92);
    graphics.fillEllipse(700, 132, 380, 176);
    graphics.fillStyle(0x2d4728, 0.86);
    graphics.fillEllipse(662, 138, 312, 140);
    graphics.fillStyle(0x39592f, 0.78);
    graphics.fillEllipse(752, 126, 240, 114);

    const bushes = [
      [540, 122, 74, 58],
      [618, 108, 84, 62],
      [706, 118, 94, 70],
      [798, 110, 82, 60],
      [878, 132, 76, 56],
      [652, 158, 84, 60],
      [760, 168, 94, 64],
      [852, 160, 72, 52]
    ];

    bushes.forEach(([x, y, w, h], index) => {
      this.add.ellipse(x, y + 18, w * 0.8, h * 0.26, 0x142212, 0.22).setDepth(0.45);
      this.add.circle(x, y, w * 0.34, Phaser.Utils.Array.GetRandom([0x466a37, 0x3b612f, 0x537842]), 0.98).setDepth(0.9);
      this.add.circle(x - w * 0.18, y + 7, w * 0.22, 0x5c8447, 0.92).setDepth(0.92);
      this.add.circle(x + w * 0.16, y + 8, w * 0.2, 0x35592b, 0.92).setDepth(0.92);
      for (let berry = 0; berry < 6 + (index % 3); berry += 1) {
        this.add.circle(
          x + Phaser.Math.Between(-Math.floor(w * 0.22), Math.floor(w * 0.22)),
          y + Phaser.Math.Between(-10, 18),
          Phaser.Math.Between(3, 5),
          Phaser.Utils.Array.GetRandom([0xb4384a, 0xcf4e5e, 0x8e2236]),
          0.96
        ).setDepth(1.02);
      }
    });

    for (let i = 0; i < 28; i += 1) {
      const x = Phaser.Math.Between(500, 930);
      const y = Phaser.Math.Between(148, 212);
      this.add.image(x, y, Phaser.Utils.Array.GetRandom(["sprite-grass-a", "sprite-grass-b"]))
        .setDisplaySize(Phaser.Math.Between(18, 28), Phaser.Math.Between(18, 26))
        .setAlpha(0.82)
        .setDepth(0.96);
    }
  }

  drawVillageTrail(graphics) {
    graphics.fillStyle(0x3e5c36, 0.92);
    graphics.fillRoundedRect(1820, 950, 275, 196, 18);
    graphics.lineStyle(5, 0xe3c16d, 0.9);
    graphics.strokeRoundedRect(1820, 950, 275, 196, 18);
    this.drawDetailedPath(graphics, [
      [1818, 1085],
      [1886, 1035],
      [1960, 1040],
      [2080, 978]
    ], 36);
    for (let i = 0; i < 14; i += 1) {
      this.add.circle(1852 + Phaser.Math.Between(0, 220), 976 + Phaser.Math.Between(0, 144), Phaser.Math.Between(3, 7), 0xb8a36b, 0.64).setDepth(0.8);
    }
  }

  drawHideSpots() {
    HIDE_SPOTS.forEach((spot) => {
      if (spot.kind === "log") {
        this.add.image(spot.x, spot.y + 2, "sprite-tunnel").setDisplaySize(210, 122).setDepth(3);
      }
      if (spot.kind === "cave") {
        this.add.image(spot.x, spot.y + 4, "sprite-cave").setDisplaySize(210, 142).setDepth(3);
      }
      if (spot.kind === "ruin") {
        this.add.image(spot.x, spot.y, "sprite-arch").setDisplaySize(188, 122).setDepth(3);
      }
      if (spot.kind === "reeds") {
        this.add.image(spot.x, spot.y + 4, "sprite-reeds").setDisplaySize(230, 124).setDepth(3);
      }
      this.add.text(spot.x - spot.width / 2 + 10, spot.y - spot.height / 2 - 26, spot.name.replace(/\b\w/g, (letter) => letter.toUpperCase()), {
        fontSize: "18px",
        color: "#ffeab5"
      });
    });
  }

  addGrassDetails() {
    const grassKeys = ["sprite-grass-a", "sprite-grass-b", "sprite-grass-flower"];
    for (let i = 0; i < 170; i += 1) {
      const x = Phaser.Math.Between(30, WORLD_WIDTH - 30);
      const y = Phaser.Math.Between(40, WORLD_HEIGHT - 40);
      const nearRiver = x > 1640 && x < 1825;
      const inBurnedClearing = x > 960 && x < 1385 && y > 930 && y < 1180;
      const inBerryThicket = x > 500 && x < 930 && y > 84 && y < 214;
      if (nearRiver || inBurnedClearing) continue;
      if (inBerryThicket && Math.random() < 0.7) continue;

      const key = Phaser.Utils.Array.GetRandom(grassKeys);
      const blade = this.add.image(x, y, key)
        .setDisplaySize(Phaser.Math.Between(18, 34), Phaser.Math.Between(18, 32))
        .setRotation(Phaser.Math.FloatBetween(-0.22, 0.22))
        .setAlpha(Phaser.Math.FloatBetween(0.65, 0.95))
        .setDepth(0.6);
      this.swayingGrass.push({
        blade,
        baseX: x,
        baseRotation: blade.rotation,
        phase: Phaser.Math.FloatBetween(0, Math.PI * 2),
        amount: Phaser.Math.FloatBetween(0.025, 0.08)
      });
    }
  }

  updateGrassSway(time) {
    if (!this.swayingGrass) return;
    this.swayingGrass.forEach((grass) => {
      const sway = Math.sin(time / 620 + grass.phase);
      grass.blade.rotation = grass.baseRotation + sway * grass.amount;
      grass.blade.x = grass.baseX + sway * 1.8;
    });
  }

  createObjects() {
    this.resources = this.physics.add.group();
    RESOURCE_NODES.forEach(([kind, x, y]) => this.spawnResource(kind, x, y));
    WEAPON_NODES.forEach(([weapon, x, y]) => this.spawnWeapon(weapon, x, y));

    this.physics.add.overlap(this.player, this.resources, (_player, item) => {
      const kind = item.getData("kind");
      if (kind === "weapon") {
        const weaponName = item.getData("weaponName");
        if (!this.state.foundWeapons.includes(weaponName)) this.state.foundWeapons.push(weaponName);
        this.state.resources.weapons += 1;
        this.setMessage(`You found a ${weaponName}. Frightened scavengers keep more distance now.`);
      } else {
        this.state.resources[kind] += this.state.player.skill === "Forager" && kind === "food" ? 2 : 1;
        this.setMessage(`Collected ${kind}.`);
      }
      item.getData("marker").destroy();
      const label = item.getData("label");
      if (label) label.destroy();
      item.destroy();
      playPickupSound(kind);
      updateMilestones(this.state);
      saveGame(this.state);
    });

    this.lostScavengers = [];
    LOST_SCAVENGERS.forEach((scavenger) => {
      if (this.state.rescuedScavengers.includes(scavenger.id)) return;
      const npc = this.physics.add.sprite(scavenger.x, scavenger.y, scavenger.sprite).setDisplaySize(42, 56);
      npc.body.setAllowGravity(false);
      npc.setData("info", { ...scavenger, trustOffered: false, stunnedUntil: 0 });
      const label = this.add.text(scavenger.x - 46, scavenger.y - 48, `Lost scavenger: ${scavenger.name}`, {
        fontSize: "16px",
        color: scavenger.temper === "fearful" ? "#ffd1c2" : "#fff2c8"
      });
      this.lostScavengers.push({ npc, label });
    });

    if (this.textures.exists("sprite-dragonShadow")) {
      this.dragonShadow = this.add.image(0, 0, "sprite-dragonShadow").setVisible(false).setAlpha(0.55).setDepth(7).setDisplaySize(250, 86);
    } else {
      this.dragonShadow = this.add.ellipse(0, 0, 190, 80, 0x101010, 0.45).setVisible(false).setDepth(7);
    }
    this.dragonShape = this.add.container(0, 0).setVisible(false).setDepth(8);
    this.dragonShape.add([
      this.add.ellipse(0, 0, 190, 52, 0x1d1514, 0.86),
      this.add.triangle(-92, 4, 0, 0, -120, -42, -102, 42, 0x1d1514, 0.86),
      this.add.triangle(92, 4, 0, 0, 120, -42, 102, 42, 0x1d1514, 0.86),
      this.add.triangle(0, -24, -24, 0, 24, 0, 0, -62, 0x2f201b, 0.9)
    ]);
  }

  spawnResource(kind, x, y) {
    let marker;
    const spriteKey = kind === "food" ? "sprite-food" : "sprite-wood";
    if (this.textures.exists(spriteKey)) {
      marker = this.add.image(x, y, spriteKey).setDisplaySize(kind === "food" ? 46 : 58, kind === "food" ? 40 : 36);
    } else {
      marker = this.add.container(x, y);
    }
    if (kind === "food" && marker instanceof Phaser.GameObjects.Container) {
      marker.add([
        this.add.circle(0, 0, 13, 0xc74646).setStrokeStyle(2, 0xfff0c1),
        this.add.circle(-6, -5, 5, 0xe36a68),
        this.add.ellipse(8, -12, 16, 8, 0x5ba64f)
      ]);
    } else if (marker instanceof Phaser.GameObjects.Container) {
      marker.add([
        this.add.rectangle(0, 0, 30, 12, 0x8a5a31).setStrokeStyle(2, 0xfff0c1),
        this.add.rectangle(-4, 8, 26, 10, 0x6f4728),
        this.add.line(0, 0, -12, 0, 12, 0, 0xd09b60)
      ]);
    }
    const sprite = this.physics.add.sprite(x, y, "__DEFAULT").setVisible(false);
    sprite.setData("kind", kind);
    sprite.setData("marker", marker);
    sprite.body.setSize(28, 28);
    this.resources.add(sprite);
  }

  spawnWeapon(weaponName, x, y) {
    if (this.state.foundWeapons.includes(weaponName)) return;
    const marker = this.add.container(x, y);
    marker.add([
      this.add.rectangle(0, 6, 8, 30, 0x8d6b44).setStrokeStyle(2, 0xe8d4ab),
      this.add.triangle(0, -10, 0, -12, -7, 6, 7, 6, 0xcfd7df),
      this.add.rectangle(0, 12, 18, 4, 0x6b4a2a)
    ]);
    const label = this.add.text(x - 28, y - 34, weaponName, {
      fontSize: "15px",
      color: "#f1e0b8"
    });
    const sprite = this.physics.add.sprite(x, y, "__DEFAULT").setVisible(false);
    sprite.setData("kind", "weapon");
    sprite.setData("weaponName", weaponName);
    sprite.setData("marker", marker);
    sprite.setData("label", label);
    sprite.body.setSize(30, 34);
    this.resources.add(sprite);
  }

  createUi() {
    this.hud = this.add.text(16, 14, "", {
      fontSize: "17px",
      color: "#fff5d5",
      backgroundColor: "#172217cc",
      padding: { x: 10, y: 8 }
    }).setScrollFactor(0).setDepth(10);
    this.dangerText = this.add.text(946, 14, "", {
      fontSize: "18px",
      color: "#ffe2c4",
      backgroundColor: "#2b1512cc",
      padding: { x: 10, y: 8 }
    }).setOrigin(1, 0).setScrollFactor(0).setDepth(10);
    this.message = this.add.text(480, 592, "", {
      fontSize: "18px",
      color: "#fff8db",
      backgroundColor: "#172217dd",
      padding: { x: 12, y: 8 },
      wordWrap: { width: 760 }
    }).setOrigin(0.5).setScrollFactor(0).setDepth(10);
    this.landingText = this.add.text(480, 94, "", {
      fontSize: "30px",
      color: "#ffd0b0",
      fontStyle: "bold",
      backgroundColor: "#2b1512cc",
      padding: { x: 18, y: 10 }
    }).setOrigin(0.5).setScrollFactor(0).setDepth(11).setVisible(false);
    this.vignette = this.add.rectangle(480, 320, 960, 640, 0x2a0908, 0).setScrollFactor(0).setDepth(9);
  }

  movePlayer() {
    const speed = this.state.player.skill === "Fast Runner" ? 185 : 160;
    const velocity = new Phaser.Math.Vector2(0, 0);
    if (this.cursors.left.isDown || this.keys.A.isDown) velocity.x = -1;
    if (this.cursors.right.isDown || this.keys.D.isDown) velocity.x = 1;
    if (this.cursors.up.isDown || this.keys.W.isDown) velocity.y = -1;
    if (this.cursors.down.isDown || this.keys.S.isDown) velocity.y = 1;
    velocity.normalize().scale(this.hidden ? 0 : speed);
    this.player.setVelocity(velocity.x, velocity.y);
    if (!this.hidden) {
      if (Math.abs(velocity.x) > Math.abs(velocity.y) && velocity.x < 0) this.player.setTexture("sprite-playerLeft");
      else if (Math.abs(velocity.x) > Math.abs(velocity.y) && velocity.x > 0) this.player.setTexture("sprite-playerRight");
      else if (velocity.y < 0) this.player.setTexture("sprite-playerUp");
      else if (velocity.y > 0) this.player.setTexture("sprite-playerDown");
    }

    if (Phaser.Input.Keyboard.JustDown(this.keys.SPACE)) this.tryHide();
    if (Phaser.Input.Keyboard.JustDown(this.keys.E)) this.tryInteract();
    if (Phaser.Input.Keyboard.JustDown(this.keys.B)) this.goVillage();
    if (Phaser.Input.Keyboard.JustDown(this.keys.ESC)) this.scene.start("start");
    this.updateLostScavengers();
  }

  tryHide() {
    const hideSpot = this.getNearbyHideSpot();
    if (!hideSpot) {
      this.setMessage("You need a hiding place. Look for logs, caves, ruins, or reeds.");
      return;
    }
    this.hidden = !this.hidden;
    this.player.setAlpha(this.hidden ? 0.45 : 1);
    if (this.hidden) {
      this.currentHideSpot = hideSpot;
      this.player.setTexture("sprite-playerHide");
      this.dragonDanger = Math.max(0, this.dragonDanger - 38);
      playTone(180, 0.12, "triangle", 0.035);
      this.setMessage(`You hide in the ${hideSpot.name} and hold very still.`);
    } else {
      this.currentHideSpot = null;
      this.player.setTexture("sprite-playerDown");
      playTone(260, 0.08, "triangle", 0.025);
      this.setMessage("You crawl back out.");
    }
  }

  getNearbyHideSpot() {
    const playerBounds = this.player.getBounds();
    return HIDE_SPOTS.find((spot) => Phaser.Geom.Intersects.RectangleToRectangle(
      playerBounds,
      new Phaser.Geom.Rectangle(
        spot.x - spot.width / 2,
        spot.y - spot.height / 2,
        spot.width,
        spot.height
      )
    ));
  }

  tryInteract() {
    const nearbyLost = this.getNearbyLostScavenger();
    if (nearbyLost) {
      this.handleLostScavengerInteraction(nearbyLost);
      return;
    }
    if (this.player.x > 1810 && this.player.y > 950) {
      this.goVillage();
      return;
    }
    this.setMessage("Nothing to interact with here.");
  }

  goVillage() {
    saveGame(this.state);
    this.scene.start("village");
  }

  getNearbyLostScavenger() {
    if (!this.lostScavengers) return null;
    return this.lostScavengers.find(({ npc }) => npc.active && Phaser.Math.Distance.Between(this.player.x, this.player.y, npc.x, npc.y) < 78);
  }

  updateLostScavengers() {
    if (!this.lostScavengers) return;
    this.lostScavengers.forEach((entry) => {
      if (!entry.npc.active) return;
      entry.label.setPosition(entry.npc.x - 46, entry.npc.y - 48);
      const info = entry.npc.getData("info");
      if (info.temper !== "fearful" || info.trustOffered) return;
      const distance = Phaser.Math.Distance.Between(this.player.x, this.player.y, entry.npc.x, entry.npc.y);
      if (distance < 72 && this.time.now > info.stunnedUntil) {
        info.stunnedUntil = this.time.now + 1400;
        const angle = Phaser.Math.Angle.Between(entry.npc.x, entry.npc.y, this.player.x, this.player.y);
        this.player.x += Math.cos(angle) * 24;
        this.player.y += Math.sin(angle) * 24;
        this.dragonDanger = Math.min(95, this.dragonDanger + (this.state.resources.weapons > 0 ? 4 : 9));
        this.cameras.main.shake(180, 0.006);
        playTone(this.state.resources.weapons > 0 ? 240 : 170, 0.12, "square", 0.04);
        const message = this.state.resources.weapons > 0
          ? `${info.name} flinches at your weapon but still won't trust you. Offer food.`
          : `${info.name} lashes out in panic. You need food to calm them down.`;
        this.setMessage(message);
      }
    });
  }

  handleLostScavengerInteraction(entry) {
    const info = entry.npc.getData("info");
    if (info.temper === "fearful" && !info.trustOffered) {
      if (this.state.resources.food < 1) {
        this.dragonDanger = Math.min(95, this.dragonDanger + 6);
        this.setMessage(`${info.name} won't come near you. Bring food first.`);
        return;
      }
      this.state.resources.food -= 1;
      info.trustOffered = true;
      entry.label.setColor("#fff2c8");
      playTone(320, 0.14, "triangle", 0.04);
      saveGame(this.state);
      this.setMessage(`You offer food to ${info.name}. They stop attacking and begin to trust you.`);
      return;
    }

    this.state.villagers.push({ id: Date.now(), name: info.name, job: "Idle" });
    this.state.rescuedScavengers.push(info.id);
    updateMilestones(this.state);
    saveGame(this.state);
    entry.label.destroy();
    entry.npc.destroy();
    this.lostScavengers = this.lostScavengers.filter((candidate) => candidate !== entry);
    this.setMessage(`${info.name} joins your village. Press B to give them a job.`);
  }

  updateDragon(time) {
    if (time > this.nextDragonTick) {
      const nightBonus = this.state.time === "Night" ? 16 : 0;
      const guardBonus = guardCount(this.state) * 8 + (hasBuilding(this.state, "Watch Post") ? 14 : 0);
      this.dragonDanger = Math.max(0, this.dragonDanger + Phaser.Math.Between(14, 24) + nightBonus - guardBonus);
      this.nextDragonTick = time + Phaser.Math.Between(5200, 7800);
      playWingbeats();
      this.cameras.main.shake(140, this.dragonDanger > 70 ? 0.006 : 0.002);
      this.setMessage(this.dragonDanger > 70 ? "Wingbeats thunder above. Find cover now." : "A huge shadow slides over the trees.");
    }
    if (this.hidden) this.dragonDanger = Math.max(0, this.dragonDanger - 0.08);
    if (this.state.player.skill === "Sneaky") this.dragonDanger = Math.max(0, this.dragonDanger - 0.025);

    if (this.dragonDanger > 45 && time - this.lastWingbeat > 1400) {
      playWingbeats();
      this.lastWingbeat = time;
    }

    if (this.dragonDanger > 55) {
      this.dragonShadow.setVisible(true);
      this.dragonShadow.x = this.player.x + Math.sin(time / 300) * 130;
      this.dragonShadow.y = this.player.y - 90 + Math.cos(time / 280) * 50;
      this.dragonShadow.setScale(1 + this.dragonDanger / 160, 1 + this.dragonDanger / 220);
      this.vignette.setFillStyle(0x2a0908, Math.min(0.34, (this.dragonDanger - 45) / 170));
    } else {
      this.dragonShadow.setVisible(false);
      this.vignette.setFillStyle(0x2a0908, 0);
    }

    if (this.dragonDanger >= 84 && !this.landingTriggered) {
      this.landingTriggered = true;
      this.landingDeadline = time + (this.state.player.skill === "Sneaky" ? 3600 : 3000);
      this.landingText.setVisible(true);
      playLandingSound();
      this.cameras.main.shake(420, 0.012);
      this.setMessage("The dragon is diving. Hide before it reaches the ground.");
    }

    if (this.landingTriggered) {
      const remaining = Math.max(0, Math.ceil((this.landingDeadline - time) / 1000));
      this.landingText.setText(`DRAGON LANDING: ${remaining}`);
      this.dragonShape.setVisible(true);
      this.dragonShape.x = this.player.x + Math.sin(time / 170) * 85;
      this.dragonShape.y = this.player.y - 190 + remaining * 22;
      this.dragonShape.setScale(1.15 + (3 - remaining) * 0.18);
    } else {
      this.landingText.setVisible(false);
      this.dragonShape.setVisible(false);
    }

    if (this.landingTriggered && this.hidden) {
      this.surviveLanding();
      return;
    }

    if (this.landingTriggered && time >= this.landingDeadline) {
      this.landingTriggered = false;
      if (this.hidden) {
        this.surviveLanding();
      } else {
        this.startDragonGameOver();
      }
    }
  }

  startDragonGameOver() {
    if (this.deathStarted) return;
    this.deathStarted = true;
    this.player.setVelocity(0, 0);
    playDragonRoar();
    playLandingSound();
    this.cameras.main.shake(780, 0.022);
    this.vignette.setFillStyle(0x2a0908, 0.5);
    this.landingText.setVisible(true).setText("DRAGON ROAR!");
    this.time.delayedCall(650, () => {
      this.scene.start("gameover", { reason: "A dragon saw you before you could hide." });
    });
  }

  surviveLanding() {
    this.landingTriggered = false;
    this.landingDeadline = 0;
    this.dragonDanger = 12;
    this.landingText.setVisible(false);
    this.dragonShape.setVisible(false);
    this.dragonShadow.setVisible(false);
    this.vignette.setFillStyle(0x2a0908, 0);
    this.state.dragonLandingsSurvived += 1;
    updateMilestones(this.state);
    saveGame(this.state);
    playTone(220, 0.18, "triangle", 0.04);
    this.cameras.main.shake(220, 0.004);
    this.setMessage("The dragon lands, sniffs around, and leaves. You survived.");
  }

  updateHud() {
    const nearLost = this.getNearbyLostScavenger();
    const nearTrail = this.player.x > 1810 && this.player.y > 950;
    const nearHide = this.getNearbyHideSpot();
    if ((nearLost || nearTrail || nearHide) && this.time.now - this.lastAction > 1200) {
      if (nearLost) {
        const info = nearLost.npc.getData("info");
        if (info.temper === "fearful" && !info.trustOffered) this.setMessage(`Press E to offer food to ${info.name}.`);
        else this.setMessage(`Press E to help ${info.name} join your village.`);
      }
      else if (nearTrail) this.setMessage("Press E or B to return to the village.");
      else if (nearHide && !this.hidden) this.setMessage(`Press Space to hide in the ${nearHide.name}.`);
      this.lastAction = this.time.now;
    }
    this.hud.setText([
      `${this.state.player.name} | ${this.state.player.skill}`,
      `Food ${this.state.resources.food}  Wood ${this.state.resources.wood}  Weapons ${this.state.resources.weapons}`,
      `Day ${this.state.day} ${this.state.time}`,
      `Villagers ${this.state.villagers.length}`
    ]);
    const label = this.dragonDanger < 35 ? "Calm" : this.dragonDanger < 65 ? "Warning" : this.dragonDanger < 84 ? "Hunting" : "Landing";
    this.dangerText.setText(`Dragon: ${label}`);
  }

  setMessage(text) {
    if (this.message) this.message.setText(text);
  }
}

class VillageScene extends UiScene {
  constructor() {
    super("village");
    this.gridSize = 64;
    this.gridOriginX = 74;
    this.gridOriginY = 92;
    this.gridWidth = 9;
    this.gridHeight = 7;
    this.selected = "Hut";
  }

  create() {
    this.state = this.getState();
    prepareGeneratedSprites(this);
    this.add.rectangle(480, 320, 960, 640, 0x253121);
    this.add.text(28, 22, "Village", {
      fontSize: "31px",
      color: "#fff2c8",
      fontStyle: "bold"
    }).setOrigin(0);
    this.drawGrid();
    this.drawBuildingMenu();
    this.drawVillagers();
    this.drawControls();
    this.refreshHud("Build shelters, assign jobs, and survive another day.");
  }

  drawGrid() {
    const graphics = this.add.graphics();
    for (let y = 0; y < this.gridHeight; y += 1) {
      for (let x = 0; x < this.gridWidth; x += 1) {
        const px = this.gridOriginX + x * this.gridSize;
        const py = this.gridOriginY + y * this.gridSize;
        graphics.fillStyle((x + y) % 2 === 0 ? 0x334733 : 0x2d402f);
        graphics.fillRect(px, py, this.gridSize - 2, this.gridSize - 2);
        graphics.lineStyle(1, 0x82936e);
        graphics.strokeRect(px, py, this.gridSize - 2, this.gridSize - 2);
      }
    }
    this.state.buildings.forEach((building) => this.drawBuilding(building));
    this.input.on("pointerdown", (pointer) => {
      const x = Math.floor((pointer.x - this.gridOriginX) / this.gridSize);
      const y = Math.floor((pointer.y - this.gridOriginY) / this.gridSize);
      if (x >= 0 && x < this.gridWidth && y >= 0 && y < this.gridHeight) this.placeBuilding(x, y);
    });
  }

  drawBuilding(building) {
    const def = BUILDINGS[building.type];
    const cx = this.gridOriginX + building.x * this.gridSize + this.gridSize / 2 - 1;
    const cy = this.gridOriginY + building.y * this.gridSize + this.gridSize / 2 - 1;
    const spriteKey = {
      Campfire: "sprite-campfire",
      Hut: "sprite-hut",
      "Food Storage": "sprite-storage",
      "Watch Post": "sprite-watch",
      "Hide Tunnel": "sprite-tunnel"
    }[building.type];

    if (this.textures.exists(spriteKey)) {
      this.add.image(cx, cy - 4, spriteKey).setDisplaySize(58, 50);
    } else {
      this.add.rectangle(cx, cy, 46, 42, def.color).setStrokeStyle(2, 0xffedc6);
      this.add.text(cx, cy, def.label, {
        fontSize: "24px",
        color: "#fff8db",
        fontStyle: "bold"
      }).setOrigin(0.5);
    }
  }

  placeBuilding(x, y) {
    if (this.state.buildings.some((building) => building.x === x && building.y === y)) {
      this.refreshHud("That grid space already has a building.");
      return;
    }
    const def = BUILDINGS[this.selected];
    const woodCost = Math.max(1, def.wood - builderDiscount(this.state));
    if (this.state.resources.wood < woodCost || this.state.resources.food < def.food) {
      this.refreshHud(`Need ${woodCost} wood and ${def.food} food for ${this.selected}.`);
      return;
    }
    this.state.resources.wood -= woodCost;
    this.state.resources.food -= def.food;
    this.state.buildings.push({ type: this.selected, x, y });
    updateMilestones(this.state);
    saveGame(this.state);
    this.scene.restart();
  }

  drawBuildingMenu() {
    let y = 92;
    this.add.text(696, 70, "Build", { fontSize: "23px", color: "#fff2c8", fontStyle: "bold" });
    Object.keys(BUILDINGS).forEach((type) => {
      const def = BUILDINGS[type];
      const woodCost = Math.max(1, def.wood - builderDiscount(this.state));
      this.makeButton(806, y, 250, `${type}  ${woodCost}W ${def.food}F`, () => {
        this.selected = type;
        this.refreshHud(`Selected ${type}. Click an empty grid tile.`);
      }, this.selected === type ? 0x5b6841 : 0x304633);
      y += 54;
    });
  }

  drawVillagers() {
    this.add.text(696, 380, "Villagers", { fontSize: "23px", color: "#fff2c8", fontStyle: "bold" });
    if (this.state.villagers.length === 0) {
      this.add.text(696, 420, "No rescued friends yet.", { fontSize: "18px", color: "#eadfca" });
      return;
    }
    this.state.villagers.forEach((villager, index) => {
      const y = 424 + index * 42;
      this.add.text(696, y, `${villager.name}: ${villager.job}`, { fontSize: "18px", color: "#f6efd8" });
      this.makeButton(876, y + 10, 116, "Job", () => {
        const jobs = ["Idle", "Forager", "Builder", "Guard"];
        villager.job = jobs[(jobs.indexOf(villager.job) + 1) % jobs.length];
        saveGame(this.state);
        this.scene.restart();
      });
    });
  }

  drawControls() {
    this.makeButton(164, 584, 210, "Explore", () => {
      saveGame(this.state);
      this.scene.start("explore");
    });
    this.makeButton(398, 584, 210, "Rest / Advance Time", () => {
      const messages = advanceTime(this.state);
      if (this.state.resources.food < -3) {
        this.scene.start("gameover", { reason: "The village ran out of food for too long." });
        return;
      }
      this.refreshHud(messages.join(" "));
      this.scene.restart();
    });
    this.makeButton(616, 584, 160, "Save", () => {
      saveGame(this.state);
      this.refreshHud("Game saved.");
    });
  }

  refreshHud(text) {
    if (this.hud) this.hud.destroy();
    if (this.message) this.message.destroy();
    this.hud = this.add.text(28, 526, `Food ${this.state.resources.food}  Wood ${this.state.resources.wood}  Day ${this.state.day} ${this.state.time}  Milestones ${this.state.milestones.length}`, {
      fontSize: "18px",
      color: "#fff6d8",
      backgroundColor: "#172217cc",
      padding: { x: 10, y: 7 }
    });
    this.message = this.add.text(28, 486, text, {
      fontSize: "18px",
      color: "#f4e7c6",
      wordWrap: { width: 610 }
    });
  }
}

class GameOverScene extends UiScene {
  constructor() {
    super("gameover");
  }

  create(data) {
    this.add.rectangle(480, 320, 960, 640, 0x211716);
    this.add.text(480, 128, "Game Over", {
      fontSize: "48px",
      color: "#ffd2b0",
      fontStyle: "bold"
    }).setOrigin(0.5);
    this.add.text(480, 218, data.reason || "Pyrrhia was too dangerous this time.", {
      fontSize: "22px",
      color: "#fff0d0",
      wordWrap: { width: 620 },
      align: "center"
    }).setOrigin(0.5);
    this.makeButton(480, 340, 260, "Try Again", () => {
      clearSave();
      this.scene.start("creator");
    });
    this.makeButton(480, 404, 260, "Main Menu", () => this.scene.start("start"));
  }
}

const config = {
  type: Phaser.AUTO,
  parent: "game",
  width: 960,
  height: 640,
  backgroundColor: "#1f2f22",
  pixelArt: true,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },
  physics: {
    default: "arcade",
    arcade: { debug: false }
  },
  scene: [StartScene, HelpScene, CreatorScene, ExploreScene, VillageScene, GameOverScene]
};

new Phaser.Game(config);
