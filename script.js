
  // =========================================================
  // 1. CONSTANTS & STORAGE KEYS
  // =========================================================
  const QUEEN_FACE_KEY = "queensGarden_queenFace";
  const QUEEN_GOWN_KEY = "queensGarden_queenGown";
  const LOCAL_PIN_KEY = "queensGarden_localOwnerPin";

  const WORLD = {
    width: 3200,
    height: 2200,
    courtyard: { x: 1600, y: 1220 },
    throne: { x: 1600, y: 855 },
    flowerCenter: { x: 610, y: 1240 },
    orchardCenter: { x: 2590, y: 1240 },
    stableHome: { x: 1120, y: 1900 }
  };

  const GOWN_STYLES = [
    { name: "Rose Blossom", main: "#f7a8cb", light: "#ffd5e7", trim: "#f8d46e", sash: "#e57aa8" },
    { name: "Lavender Mist", main: "#c8b2f8", light: "#e9dfff", trim: "#f8d46e", sash: "#9d7ee0" },
    { name: "Sky Pearl", main: "#a9d6fa", light: "#dcf1ff", trim: "#f8d46e", sash: "#6eb2eb" }
  ];

  // =========================================================
  // 2. DOM REFERENCES & SAFE HELPERS
  // =========================================================
  const $ = (id) => document.getElementById(id);
  const on = (el, evt, fn, opts) => { if (el) el.addEventListener(evt, fn, opts); };
  const showModal = (el) => {
    if (!el) return;
    el.classList.remove("hidden");
    el.style.display = "flex";
  };
  const hideModal = (el) => {
    if (!el) return;
    el.classList.add("hidden");
    el.style.display = "none";
  };

  const canvas = $("gameCanvas");
  const ctx = canvas.getContext("2d");

  const titleBadge = $("titleBadge") || document.querySelector(".title-badge");
  const hudFlowers = $("hudFlowers");
  const hudApples = $("hudApples");
  const hudOranges = $("hudOranges");
  const hudPeaches = $("hudPeaches");
  const hudGifts = $("hudGifts");

  const musicBtn = $("musicBtn");
  const knightPhotoBtn = $("knightPhotoBtn");
  const queenOwnerBtn = $("queenOwnerBtn");
  const statusToast = $("statusToast");

  const zoomOutBtn = $("zoomOutBtn");
  const fullMapBtn = $("fullMapBtn");
  const zoomInBtn = $("zoomInBtn");

  const btnFlowerGarden = $("btnFlowerGarden");
  const btnFruitGarden = $("btnFruitGarden");
  const btnHorseRiding = $("btnHorseRiding");
  const btnCollect = $("btnCollect");
  const btnVisitQueen = $("btnVisitQueen");

  const welcomeModal = $("welcomeModal");
  const enterKingdomBtn = $("enterKingdomBtn");
  const welcomeKnightPreview = $("welcomeKnightPreview");

  const ownerPinModal = $("ownerPinModal");
  const closePinModal = $("closePinModal");
  const pinModalTitle = $("pinModalTitle");
  const pinModalDesc = $("pinModalDesc");
  const ownerPinInput = $("ownerPinInput");
  const pinErrorMsg = $("pinErrorMsg");
  const submitPinBtn = $("submitPinBtn");

  const ownerModal = $("ownerModal");
  const closeOwnerModal = $("closeOwnerModal");
  const doneOwnerBtn = $("doneOwnerBtn");
  const lockOwnerBtn = $("lockOwnerBtn");
  const playAsQueenBtn = $("playAsQueenBtn");
  const downloadQueenImgBtn = $("downloadQueenImgBtn");
  const ownerQueenPreview = $("ownerQueenPreview");
  const cycleGownBtn = $("cycleGownBtn");

  const knightPhotoInput = $("knightPhotoInput");
  const queenPhotoInput = $("queenPhotoInput");

  const joystickArea = $("joystickArea");
  const joystickKnob = $("joystickKnob");

  // Clean up any older persistent unlock flag so PIN is ALWAYS required
  localStorage.removeItem("queensGarden_ownerUnlocked");

  // =========================================================
  // 3. WEB AUDIO FANTASY SOUND ENGINE
  // =========================================================
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.musicEnabled = false;
      this.musicTimer = null;
      this.birdTimer = null;
      this.stepIndex = 0;
      this.lastFootstepTime = 0;
    }

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
    }

    toggleMusic() {
      this.ensureContext();
      this.musicEnabled = !this.musicEnabled;
      if (this.musicEnabled) {
        this.startMusicLoop();
        this.startBirdLoop();
      } else {
        this.stopMusicLoop();
        this.stopBirdLoop();
      }
      return this.musicEnabled;
    }

    playTone(freq, duration, type = "triangle", volume = 0.06, delay = 0) {
      if (!this.ctx || !this.musicEnabled) return;
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.04);
    }

    playSfx(freq, duration, type = "sine", volume = 0.08, delay = 0, slideTo = null) {
      if (!this.ctx) return;
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
      }

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.03);
    }

    startMusicLoop() {
      this.stopMusicLoop();
      const melody = [
        523.25, 659.25, 783.99, 987.77, 783.99, 659.25,
        587.33, 698.46, 880.0, 1046.5, 880.0, 698.46,
        493.88, 659.25, 783.99, 987.77, 880.0, 783.99,
        523.25, 659.25, 783.99, 659.25, 587.33, 523.25
      ];
      const bass = [261.63, 293.66, 246.94, 261.63];

      const tick = () => {
        if (!this.musicEnabled) return;
        const note = melody[this.stepIndex % melody.length];
        this.playTone(note, 0.72, "triangle", 0.045);
        if (this.stepIndex % 6 === 0) {
          const b = bass[Math.floor(this.stepIndex / 6) % bass.length];
          this.playTone(b, 1.8, "sine", 0.04);
        }
        this.stepIndex++;
        this.musicTimer = setTimeout(tick, 380);
      };
      tick();
    }

    stopMusicLoop() {
      if (this.musicTimer) {
        clearTimeout(this.musicTimer);
        this.musicTimer = null;
      }
    }

    startBirdLoop() {
      this.stopBirdLoop();
      const chirp = () => {
        if (!this.musicEnabled) return;
        const base = 1700 + Math.random() * 650;
        this.playTone(base, 0.11, "sine", 0.022, 0);
        this.playTone(base * 1.24, 0.12, "sine", 0.022, 0.11);
        if (Math.random() > 0.45) {
          this.playTone(base * 1.1, 0.1, "sine", 0.018, 0.26);
        }
        this.birdTimer = setTimeout(chirp, 2800 + Math.random() * 3200);
      };
      this.birdTimer = setTimeout(chirp, 1200);
    }

    stopBirdLoop() {
      if (this.birdTimer) {
        clearTimeout(this.birdTimer);
        this.birdTimer = null;
      }
    }

    playFootstep(onHorse) {
      if (!this.ctx) return;
      const now = performance.now();
      const minGap = onHorse ? 230 : 300;
      if (now - this.lastFootstepTime < minGap) return;
      this.lastFootstepTime = now;

      if (onHorse) {
        this.playSfx(140, 0.08, "triangle", 0.035, 0, 90);
        this.playSfx(190, 0.07, "triangle", 0.03, 0.09, 120);
      } else {
        this.playSfx(125 + Math.random() * 25, 0.06, "sine", 0.02);
      }
    }

    playPickFlower() {
      this.playSfx(659.25, 0.18, "triangle", 0.06, 0);
      this.playSfx(880.0, 0.22, "triangle", 0.06, 0.08);
    }

    playPickFruit() {
      this.playSfx(523.25, 0.14, "sine", 0.07, 0, 659.25);
      this.playSfx(783.99, 0.2, "triangle", 0.06, 0.09);
    }

    playHorseWhinny() {
      this.playSfx(360, 0.18, "triangle", 0.05, 0, 560);
      this.playSfx(540, 0.25, "triangle", 0.045, 0.15, 390);
    }

    playGiftSparkle() {
      [523.25, 659.25, 783.99, 1046.5].forEach((n, idx) => {
        this.playSfx(n, 0.3, "triangle", 0.065, idx * 0.07);
      });
    }
  }

  const sound = new SoundEngine();

  // =========================================================
  // 4. QUEEN PORTRAIT & SESSION-ONLY OWNER LOCK
  // =========================================================
  let queenFaceImg = null;
  let queenFaceDataUrl = null;
  let knightFaceImg = null;
  let knightFaceDataUrl = null;
  let queenGownIndex = parseInt(localStorage.getItem(QUEEN_GOWN_KEY) || "0", 10) || 0;
  queenGownIndex = ((queenGownIndex % GOWN_STYLES.length) + GOWN_STYLES.length) % GOWN_STYLES.length;

  // Always starts locked on page load — PIN is required every time!
  let isOwnerUnlocked = false;
  let verifiedSessionPin = "";

  function loadImageFromDataUrl(dataUrl, callback) {
    const img = new Image();
    img.onload = () => callback(img);
    img.src = dataUrl;
  }

  function processUploadedPortrait(file, callback) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const rawImg = new Image();
      rawImg.onload = () => {
        const size = 240;
        const off = document.createElement("canvas");
        off.width = size;
        off.height = size;
        const octx = off.getContext("2d");

        const minSide = Math.min(rawImg.width, rawImg.height);
        const sx = (rawImg.width - minSide) / 2;
        const sy = (rawImg.height - minSide) / 2;
        octx.drawImage(rawImg, sx, sy, minSide, minSide, 0, 0, size, size);

        const dataUrl = off.toDataURL("image/jpeg", 0.86);
        callback(dataUrl);
      };
      rawImg.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  function setPreviewElement(el, dataUrl, fallbackSymbol) {
    if (!el) return;
    el.innerHTML = "";
    if (dataUrl) {
      const img = document.createElement("img");
      img.src = dataUrl;
      img.alt = "Portrait preview";
      el.appendChild(img);
    } else {
      const span = document.createElement("span");
      span.className = "preview-placeholder";
      span.textContent = fallbackSymbol;
      el.appendChild(span);
    }
  }

  const savedQueenFace = localStorage.getItem(QUEEN_FACE_KEY);
  if (savedQueenFace) {
    queenFaceDataUrl = savedQueenFace;
    loadImageFromDataUrl(savedQueenFace, (img) => {
      queenFaceImg = img;
    });
    setPreviewElement(ownerQueenPreview, savedQueenFace, "👑");
  } else {
    const bundledImg = new Image();
    bundledImg.onload = () => {
      if (!queenFaceImg) {
        queenFaceImg = bundledImg;
      }
    };
    bundledImg.src = "queen-face.jpg";
  }

  // =========================================================
  // 5. WORLD ENTITIES & STATE
  // =========================================================
  const defaultZoom = window.innerWidth < 640 ? 0.88 : 1.08;

  const state = {
    time: 0,
    playerRole: "knight",
    liveConnected: false,
    knightOnline: true,
    queenOnline: false,
    camera: {
      x: 1600,
      y: 1200,
      zoom: defaultZoom,
      targetZoom: defaultZoom,
      fullMapView: false
    },
    keys: {},
    joystick: { active: false, dx: 0, dy: 0 },
    toastTimer: null,
    autoPath: [],
    autoArriveCb: null,
    particles: [],
    floatingEmotes: [],
    queenGifts: 0,
    queenJoyTimer: 0,
    basket: {
      flower: 0,
      apple: 0,
      orange: 0,
      peach: 0
    }
  };

  const queen = {
    x: WORLD.throne.x,
    y: WORLD.throne.y,
    targetX: WORLD.throne.x,
    targetY: WORLD.throne.y,
    speed: 255,
    facing: 1,
    walkPhase: 0,
    moving: false,
    riding: false,
    returningToThrone: false
  };

  const knight = {
    x: 1600,
    y: 1410,
    targetX: 1600,
    targetY: 1410,
    speed: 280,
    facing: 1,
    walkPhase: 0,
    moving: false,
    riding: false,
    actionTimer: 0,
    bowTimer: 0
  };

  const horse = {
    x: WORLD.stableHome.x,
    y: WORLD.stableHome.y,
    targetX: WORLD.stableHome.x,
    targetY: WORLD.stableHome.y,
    facing: 1,
    gaitPhase: 0,
    speed: 440,
    moving: false,
    returningHome: false
  };

  const obstacles = [
    { x: 1600, y: 1215, r: 108 },
    { x: 1070, y: 1710, r: 95 },
    { x: 965, y: 1715, r: 62 }
  ];

  const grassTufts = Array.from({ length: 140 }, (_, i) => ({
    x: ((i * 397) % 3000) + 100,
    y: ((i * 541) % 1550) + 600,
    size: 0.8 + (i % 3) * 0.25
  }));

  const FLOWER_PALETTE = [
    { name: "Rose", petal: "#ff8fb8", center: "#ffe57f" },
    { name: "Tulip", petal: "#ffb085", center: "#fff3b0" },
    { name: "Lavender", petal: "#c49bff", center: "#f7e8ff" },
    { name: "Daisy", petal: "#ffffff", center: "#ffd55c" },
    { name: "Bluebell", petal: "#8ecaff", center: "#ffffff" },
    { name: "Peony", petal: "#ff9fc5", center: "#ffd6e7" }
  ];

  const flowers = [];
  (function initFlowers() {
    const seedCols = 7;
    const seedRows = 6;
    for (let r = 0; r < seedRows; r++) {
      for (let c = 0; c < seedCols; c++) {
        if (c === 3 && (r === 2 || r === 3)) continue;
        const fx = 285 + c * 105 + ((r % 2) * 24) + (Math.sin(r * 7 + c) * 14);
        const fy = 945 + r * 114 + (Math.cos(c * 5 + r) * 14);
        const style = FLOWER_PALETTE[(r * seedCols + c) % FLOWER_PALETTE.length];
        flowers.push({
          x: fx,
          y: fy,
          style,
          picked: false,
          regrowTimer: 0,
          swayOffset: Math.random() * Math.PI * 2,
          scale: 1.38 + Math.random() * 0.28
        });
      }
    }
  })();

  const FRUIT_TYPES = [
    { key: "apple", color: "#ff5c6d", highlight: "#ffb2ba", leaf: "#387852" },
    { key: "orange", color: "#ff9e3d", highlight: "#ffd099", leaf: "#326e4b" },
    { key: "peach", color: "#ff9494", highlight: "#ffd9c9", leaf: "#408259" }
  ];

  const fruitTrees = [];
  (function initOrchard() {
    const coords = [
      [2310, 980], [2590, 960], [2870, 985],
      [2275, 1210], [2560, 1190], [2850, 1215],
      [2320, 1455], [2605, 1445], [2890, 1465],
      [2445, 1660], [2745, 1655]
    ];
    coords.forEach(([x, y], idx) => {
      const fType = FRUIT_TYPES[idx % FRUIT_TYPES.length];
      fruitTrees.push({
        x,
        y,
        fruitType: fType,
        shakeTimer: 0,
        fruits: [
          { ox: -42, oy: -112, picked: false, regrow: 0 },
          { ox: 34, oy: -124, picked: false, regrow: 0 },
          { ox: -6, oy: -82, picked: false, regrow: 0 },
          { ox: 44, oy: -88, picked: false, regrow: 0 }
        ]
      });
      obstacles.push({ x, y: y - 6, r: 34 });
    });
  })();

  const butterflies = Array.from({ length: 20 }, (_, i) => ({
    x: 260 + Math.random() * 680,
    y: 920 + Math.random() * 660,
    homeX: WORLD.flowerCenter.x,
    homeY: WORLD.flowerCenter.y,
    angle: Math.random() * Math.PI * 2,
    speed: 34 + Math.random() * 30,
    color: ["#ff9ec7", "#ffe47a", "#b6e3ff", "#d9b8ff"][i % 4],
    wingPhase: Math.random() * Math.PI * 2
  }));

  const birds = Array.from({ length: 11 }, (_, i) => ({
    x: 300 + Math.random() * 2600,
    y: 260 + Math.random() * 1100,
    vx: (Math.random() > 0.5 ? 1 : -1) * (50 + Math.random() * 40),
    vy: (Math.random() - 0.5) * 16,
    flap: Math.random() * Math.PI * 2,
    color: ["#fff6eb", "#bfe3ff", "#ffd4e5"][i % 3]
  }));

  const clouds = Array.from({ length: 10 }, (_, i) => ({
    x: i * 350 + 40,
    y: 55 + (i % 3) * 44,
    scale: 1.15 + (i % 3) * 0.35,
    speed: 9 + (i % 4) * 3
  }));

  // =========================================================
  // 6. LIVE MULTIPLAYER WEBSOCKET CLIENT
  // =========================================================
  let ws = null;
  let lastNetSend = 0;

  function netSend(payload) {
    if (ws && ws.readyState === 1) {
      ws.send(JSON.stringify(payload));
    }
  }

  function connectLiveSocket(roleToJoin, pin = "") {
    if (location.protocol === "file:") return;
    const proto = location.protocol === "https:" ? "wss:" : "ws:";
    const url = `${proto}//${location.host}`;

    if (ws) {
      try { ws.close(); } catch {}
    }

    try {
      ws = new WebSocket(url);
    } catch {
      return;
    }

    ws.addEventListener("open", () => {
      state.liveConnected = true;
      netSend({ type: "join", role: roleToJoin, pin });
    });

    ws.addEventListener("error", () => {
      state.liveConnected = false;
    });

    ws.addEventListener("message", (ev) => {
      let msg;
      try {
        msg = JSON.parse(ev.data);
      } catch {
        return;
      }

      if (msg.type === "pin_invalid") {
        isOwnerUnlocked = false;
        verifiedSessionPin = "";
        state.playerRole = "knight";
        syncOwnerVisibility();
        if (pinErrorMsg) {
          pinErrorMsg.textContent = "Incorrect PIN. Only the Queen owner can unlock this.";
          pinErrorMsg.classList.remove("hidden");
        }
        return;
      }

      if (msg.type === "knight_busy") {
        showModal(welcomeModal);
        const sub = welcomeModal ? welcomeModal.querySelector(".modal-subtitle") : null;
        if (sub) {
          sub.textContent = "⚠️ Another Knight tab is currently open in Sima Queendom! Close the other Knight tab (or wait a few seconds) and click Enter as Knight.";
        }
        showToast("Another Knight is currently visiting Sima Queendom!");
        return;
      }

      if (msg.type === "joined") {
        const s = msg.state;
        state.queenOnline = s.queen.online;
        state.knightOnline = s.knight.online;
        state.queenGifts = s.queenGifts || 0;
        queenGownIndex = s.queen.gownIndex || queenGownIndex;

        queen.x = queen.targetX = s.queen.x;
        queen.y = queen.targetY = s.queen.y;
        queen.riding = s.queen.riding;

        knight.x = knight.targetX = s.knight.x;
        knight.y = knight.targetY = s.knight.y;
        knight.riding = s.knight.riding;

        horse.x = horse.targetX = s.horse.x;
        horse.y = horse.targetY = s.horse.y;

        if (s.queen.photo && state.playerRole === "knight") {
          loadImageFromDataUrl(s.queen.photo, (img) => { queenFaceImg = img; });
        }
        if (s.knight.photo && state.playerRole === "queen") {
          loadImageFromDataUrl(s.knight.photo, (img) => { knightFaceImg = img; });
        }
        if (state.playerRole === "knight" && knightFaceDataUrl) {
          netSend({ type: "knight_photo", dataUrl: knightFaceDataUrl });
        }
        if (state.playerRole === "queen") {
          netSend({ type: "queen_gown", index: queenGownIndex });
          if (queenFaceDataUrl) {
            netSend({ type: "queen_photo", dataUrl: queenFaceDataUrl });
          }
        }
        updateHud();
        return;
      }

      if (msg.type === "knight_joined") {
        state.knightOnline = true;
        knight.x = knight.targetX = msg.knight.x;
        knight.y = knight.targetY = msg.knight.y;
        knight.riding = false;
        showToast("A visiting Knight has entered Sima Queendom!");
        return;
      }

      if (msg.type === "knight_left") {
        state.knightOnline = false;
        knightFaceImg = null;
        knight.riding = false;
        if (!queen.riding && dist(horse, WORLD.stableHome) > 15) {
          horse.returningHome = true;
        }
        showToast("The visiting Knight left the kingdom.");
        return;
      }

      if (msg.type === "queen_online") {
        state.queenOnline = msg.online;
        if (msg.online) showToast("The Queen has entered the garden!");
        return;
      }

      if (msg.type === "queen_photo" && state.playerRole === "knight") {
        loadImageFromDataUrl(msg.dataUrl, (img) => { queenFaceImg = img; });
        return;
      }

      if (msg.type === "knight_photo" && state.playerRole === "queen") {
        loadImageFromDataUrl(msg.dataUrl, (img) => { knightFaceImg = img; });
        return;
      }

      if (msg.type === "sync") {
        if (msg.from === "knight" && state.playerRole === "queen") {
          knight.targetX = msg.knight.x;
          knight.targetY = msg.knight.y;
          knight.facing = msg.knight.facing;
          knight.moving = msg.knight.moving;
          knight.riding = msg.knight.riding;
          queen.riding = msg.queen.riding;
          if ((msg.knight.riding || !queen.riding) && msg.horse) {
            horse.targetX = msg.horse.x;
            horse.targetY = msg.horse.y;
            horse.facing = msg.horse.facing;
            horse.moving = msg.horse.moving;
            if (msg.knight.riding) horse.returningHome = false;
          }
        } else if (msg.from === "queen" && state.playerRole === "knight") {
          queen.targetX = msg.queen.x;
          queen.targetY = msg.queen.y;
          queen.facing = msg.queen.facing;
          queen.moving = msg.queen.moving;
          queen.riding = msg.queen.riding;
          if ((msg.queen.riding || !knight.riding) && msg.horse) {
            horse.targetX = msg.horse.x;
            horse.targetY = msg.horse.y;
            horse.facing = msg.horse.facing;
            horse.moving = msg.horse.moving;
            if (msg.queen.riding) horse.returningHome = false;
          }
        }
        return;
      }

      if (msg.type === "pick_flower") {
        const f = flowers[msg.index];
        if (f && !f.picked) {
          f.picked = true;
          f.regrowTimer = 12;
          spawnSparkles(f.x, f.y - 16, f.style.petal, 10);
        }
        return;
      }

      if (msg.type === "pick_fruit") {
        const t = fruitTrees[msg.treeIdx];
        if (t && t.fruits[msg.fruitIdx]) {
          const fr = t.fruits[msg.fruitIdx];
          fr.picked = true;
          fr.regrow = 14;
          t.shakeTimer = 0.5;
          spawnSparkles(t.x + fr.ox, t.y + fr.oy, t.fruitType.color, 10);
        }
        return;
      }

      if (msg.type === "gift_queen") {
        state.queenGifts = msg.total;
        state.queenJoyTimer = 1.8;
        sound.playGiftSparkle();
        spawnSparkles(queen.x, queen.y - 65, "#ff99c8", 20);
        spawnEmote(queen.x, queen.y - 135, "💖🌸🍎");
        if (state.playerRole === "queen") {
          showToast(`The Knight brought you ${msg.count} royal gift${msg.count > 1 ? "s" : ""}!`);
        }
        updateHud();
        return;
      }

      if (msg.type === "queen_gown") {
        queenGownIndex = msg.index;
      }
    });

    ws.addEventListener("close", () => {
      state.liveConnected = false;
    });
  }

  // =========================================================
  // 7. OWNER ACCESS & ROLE MANAGEMENT (STRICT PIN EVERY TIME)
  // =========================================================
  function syncOwnerVisibility() {
    if (queenOwnerBtn) {
      queenOwnerBtn.classList.toggle("hidden", !isOwnerUnlocked);
      queenOwnerBtn.style.display = isOwnerUnlocked ? "inline-flex" : "none";
    }

    if (!isOwnerUnlocked && state.playerRole === "queen") {
      state.playerRole = "knight";
    }

    if (knightPhotoBtn) {
      knightPhotoBtn.classList.toggle("hidden", state.playerRole === "queen");
    }

    if (btnVisitQueen) {
      const visitLabel = btnVisitQueen.querySelector(".ctrl-label");
      if (visitLabel) {
        visitLabel.textContent = state.playerRole === "queen" ? "Royal Throne" : "Visit Queen";
      }
    }

    if (playAsQueenBtn) {
      playAsQueenBtn.textContent = state.playerRole === "queen"
        ? "⚔️ Switch to Knight View"
        : "👑 Play as Queen";
    }
  }

  function openOwnerPinPrompt() {
    if (!ownerPinModal) return;
    if (pinErrorMsg) pinErrorMsg.classList.add("hidden");
    if (ownerPinInput) ownerPinInput.value = "";
    if (submitPinBtn) {
      submitPinBtn.disabled = false;
      submitPinBtn.textContent = "Unlock & Play as Queen";
    }

    if (location.protocol === "file:") {
      const existingLocalPin = localStorage.getItem(LOCAL_PIN_KEY);
      if (!existingLocalPin) {
        if (pinModalTitle) pinModalTitle.textContent = "Set Your Queen Owner PIN";
        if (pinModalDesc) pinModalDesc.textContent = "Create a private PIN on this laptop to unlock and play as the Queen.";
      } else {
        if (pinModalTitle) pinModalTitle.textContent = "Enter Queen Owner PIN";
        if (pinModalDesc) pinModalDesc.textContent = "Enter your private PIN to unlock and play as the Queen.";
      }
    } else {
      if (pinModalTitle) pinModalTitle.textContent = "Queen Owner Login";
      if (pinModalDesc) pinModalDesc.textContent = "Enter your private server OWNER_PIN to unlock and play as the Queen.";
    }

    showModal(ownerPinModal);
    setTimeout(() => { if (ownerPinInput) ownerPinInput.focus(); }, 80);
  }

  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get("owner") === "queen") {
    setTimeout(openOwnerPinPrompt, 120);
  }

  let titleTapCount = 0;
  let titleTapReset = null;
  on(titleBadge, "click", () => {
    titleTapCount++;
    if (titleTapReset) clearTimeout(titleTapReset);
    titleTapReset = setTimeout(() => { titleTapCount = 0; }, 2200);
    if (titleTapCount >= 5) {
      titleTapCount = 0;
      if (isOwnerUnlocked) {
        showModal(ownerModal);
      } else {
        openOwnerPinPrompt();
      }
    }
  });

  window.addEventListener("keydown", (e) => {
    if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "q") {
      e.preventDefault();
      if (isOwnerUnlocked) {
        showModal(ownerModal);
      } else {
        openOwnerPinPrompt();
      }
    }
  });

  on(closePinModal, "click", () => hideModal(ownerPinModal));

  function activateQueenCharacter(pin, isLiveServer) {
    isOwnerUnlocked = true;
    verifiedSessionPin = pin;
    state.playerRole = "queen";
    clearAutoPath();
    hideModal(ownerPinModal);
    hideModal(welcomeModal);
    syncOwnerVisibility();
    updateHud();

    state.camera.x = queen.x;
    state.camera.y = queen.y - 55;
    spawnSparkles(queen.x, queen.y - 55, "#ffe082", 16);

    if (isLiveServer) {
      connectLiveSocket("queen", pin);
    }
    showToast("👑 Unlocked! You are now playing as the Queen.");
  }

  function handlePinSubmit() {
    if (!ownerPinInput) return;
    const entered = ownerPinInput.value.trim();
    if (!entered) return;
    if (pinErrorMsg) pinErrorMsg.classList.add("hidden");

    // Offline local file mode
    if (location.protocol === "file:") {
      const savedLocal = localStorage.getItem(LOCAL_PIN_KEY);
      if (!savedLocal) {
        localStorage.setItem(LOCAL_PIN_KEY, entered);
        activateQueenCharacter(entered, false);
      } else if (entered === savedLocal) {
        activateQueenCharacter(entered, false);
      } else if (pinErrorMsg) {
        pinErrorMsg.textContent = "Incorrect PIN. Please try again.";
        pinErrorMsg.classList.remove("hidden");
      }
      return;
    }

    // Live server mode: STRICT verification against server OWNER_PIN (no bypass!)
    let settled = false;
    if (submitPinBtn) {
      submitPinBtn.disabled = true;
      submitPinBtn.textContent = "Verifying PIN...";
    }

    try {
      const proto = location.protocol === "https:" ? "wss:" : "ws:";
      const checkWs = new WebSocket(`${proto}//${location.host}`);
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        try { checkWs.close(); } catch {}
        if (submitPinBtn) {
          submitPinBtn.disabled = false;
          submitPinBtn.textContent = "Unlock & Play as Queen";
        }
        if (pinErrorMsg) {
          pinErrorMsg.textContent = "Server did not respond in time. Please try again.";
          pinErrorMsg.classList.remove("hidden");
        }
      }, 6000);

      checkWs.addEventListener("open", () => {
        checkWs.send(JSON.stringify({ type: "verify_pin", pin: entered }));
      });

      checkWs.addEventListener("message", (ev) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        if (submitPinBtn) {
          submitPinBtn.disabled = false;
          submitPinBtn.textContent = "Unlock & Play as Queen";
        }
        try { checkWs.close(); } catch {}

        const res = JSON.parse(ev.data);
        if (res.type === "pin_ok") {
          activateQueenCharacter(entered, true);
        } else if (pinErrorMsg) {
          pinErrorMsg.textContent = "Incorrect PIN. Please enter your server OWNER_PIN.";
          pinErrorMsg.classList.remove("hidden");
        }
      });

      checkWs.addEventListener("error", () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        if (submitPinBtn) {
          submitPinBtn.disabled = false;
          submitPinBtn.textContent = "Unlock & Play as Queen";
        }
        if (pinErrorMsg) {
          pinErrorMsg.textContent = "Could not reach live server to verify PIN.";
          pinErrorMsg.classList.remove("hidden");
        }
      });
    } catch {
      if (submitPinBtn) {
        submitPinBtn.disabled = false;
        submitPinBtn.textContent = "Unlock & Play as Queen";
      }
    }
  }

  on(submitPinBtn, "click", handlePinSubmit);
  on(ownerPinInput, "keydown", (e) => {
    if (e.key === "Enter") handlePinSubmit();
  });

  on(lockOwnerBtn, "click", () => {
    isOwnerUnlocked = false;
    verifiedSessionPin = "";
    state.playerRole = "knight";
    hideModal(ownerModal);
    syncOwnerVisibility();
    connectLiveSocket("knight");
    showToast("Owner Mode locked. PIN will be required to unlock again.");
  });

  on(playAsQueenBtn, "click", () => {
    if (!isOwnerUnlocked) return;
    clearAutoPath();
    state.playerRole = state.playerRole === "queen" ? "knight" : "queen";
    syncOwnerVisibility();
    hideModal(ownerModal);
    if (state.playerRole === "queen") {
      connectLiveSocket("queen", verifiedSessionPin);
      showToast("You are now playing as the Queen!");
    } else {
      connectLiveSocket("knight");
      showToast("Switched to Knight view.");
    }
  });

  on(downloadQueenImgBtn, "click", () => {
    if (!queenFaceDataUrl) {
      showToast("Upload your Queen photo first, then download it!");
      return;
    }
    const a = document.createElement("a");
    a.href = queenFaceDataUrl;
    a.download = "queen-face.jpg";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast("Downloaded queen-face.jpg! Place it next to index.html.");
  });

  // =========================================================
  // 8. ZOOM & UI HELPERS
  // =========================================================
  function getFitMapZoom() {
    const vw = canvas.clientWidth || window.innerWidth;
    const vh = canvas.clientHeight || window.innerHeight;
    return Math.max(0.18, Math.min(vw / WORLD.width, vh / WORLD.height) * 0.96);
  }

  function setTargetZoom(nextZoom) {
    const minZ = Math.min(0.32, getFitMapZoom());
    const maxZ = 1.65;
    state.camera.targetZoom = Math.max(minZ, Math.min(maxZ, nextZoom));
    state.camera.fullMapView = state.camera.targetZoom <= getFitMapZoom() * 1.06;
    if (fullMapBtn) fullMapBtn.classList.toggle("active", state.camera.fullMapView);
  }

  on(zoomOutBtn, "click", (e) => {
    e.currentTarget.blur();
    sound.ensureContext();
    setTargetZoom(state.camera.targetZoom * 0.78);
  });

  on(zoomInBtn, "click", (e) => {
    e.currentTarget.blur();
    sound.ensureContext();
    setTargetZoom(state.camera.targetZoom * 1.25);
  });

  on(fullMapBtn, "click", (e) => {
    e.currentTarget.blur();
    sound.ensureContext();
    if (state.camera.fullMapView) {
      setTargetZoom(window.innerWidth < 640 ? 0.9 : 1.12);
      showToast("Zoomed back in!");
    } else {
      setTargetZoom(getFitMapZoom());
      showToast("Viewing the Full Kingdom Map! Tap anywhere to walk there.");
    }
  });

  function showToast(msg) {
    if (!statusToast) return;
    statusToast.textContent = msg;
    statusToast.classList.remove("hidden");
    if (state.toastTimer) clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => {
      statusToast.classList.add("hidden");
    }, 2600);
  }

  function updateHud() {
    if (hudFlowers) hudFlowers.textContent = `🌸 ${state.basket.flower}`;
    if (hudApples) hudApples.textContent = `🍎 ${state.basket.apple}`;
    if (hudOranges) hudOranges.textContent = `🍊 ${state.basket.orange}`;
    if (hudPeaches) hudPeaches.textContent = `🍑 ${state.basket.peach}`;
    if (hudGifts) hudGifts.textContent = `💖 ${state.queenGifts}`;

    if (btnHorseRiding) {
      const isRider = state.playerRole === "queen" ? queen.riding : knight.riding;
      btnHorseRiding.classList.toggle("riding-active", isRider);
      const labelEl = btnHorseRiding.querySelector(".ctrl-label");
      if (labelEl) {
        if (state.playerRole === "queen") {
          labelEl.textContent = queen.riding ? "Dismount" : "Horse Riding";
        } else if (!knight.riding) {
          labelEl.textContent = "Horse Riding";
        } else if (!queen.riding && dist(horse, queen) < 165) {
          labelEl.textContent = "Ride w/ Queen";
        } else {
          labelEl.textContent = "Dismount";
        }
      }
    }
  }

  function spawnSparkles(x, y, color = "#ffd966", count = 12) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 35 + Math.random() * 80;
      state.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 26,
        life: 0.75 + Math.random() * 0.4,
        maxLife: 1.15,
        size: 4 + Math.random() * 5,
        color,
        kind: "sparkle"
      });
    }
  }

  function spawnEmote(x, y, emoji) {
    state.floatingEmotes.push({
      x,
      y,
      vy: -42,
      life: 1.5,
      maxLife: 1.5,
      emoji
    });
  }

  function dist(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  // =========================================================
  // 9. ACTIVITIES, SMART PATHING & INTERACTION
  // =========================================================
  function getActiveActor() {
    if (state.playerRole === "queen") {
      return queen.riding ? horse : queen;
    }
    return knight.riding ? horse : knight;
  }

  function clearAutoPath() {
    state.autoPath = [];
    state.autoArriveCb = null;
  }

  function setAutoWalk(targetX, targetY, onArrive = null) {
    state.autoPath = [{ x: targetX, y: targetY }];
    state.autoArriveCb = onArrive;
  }

  function setAutoWaypoints(points, onArrive = null) {
    state.autoPath = points.slice();
    state.autoArriveCb = onArrive;
  }

  function sendMoveUpdate() {
    if (!state.liveConnected) return;
    const isQ = state.playerRole === "queen";
    const actor = isQ ? queen : knight;
    netSend({
      type: "move",
      x: Math.round(actor.x),
      y: Math.round(actor.y),
      facing: actor.facing,
      moving: actor.moving,
      riding: actor.riding,
      queenRiding: queen.riding,
      horse: {
        x: Math.round(horse.x),
        y: Math.round(horse.y),
        facing: horse.facing,
        moving: horse.moving
      }
    });
  }

  function mountHorse() {
    horse.returningHome = false;
    if (state.playerRole === "queen") {
      queen.riding = true;
      queen.returningToThrone = false;
      queen.x = horse.x;
      queen.y = horse.y;
      sound.playHorseWhinny();
      spawnSparkles(horse.x, horse.y - 45, "#ff9ecb", 14);
      spawnEmote(horse.x, horse.y - 125, "👑🐎");
      showToast("The Queen mounted her Royal Steed!");
    } else {
      knight.riding = true;
      knight.x = horse.x;
      knight.y = horse.y;
      sound.playHorseWhinny();
      spawnSparkles(horse.x, horse.y - 45, "#ffe084", 14);
      spawnEmote(horse.x, horse.y - 120, "🐎");
      showToast("Mounted the Royal Steed! Ride to the Queen to ride together.");
    }
    sendMoveUpdate();
    updateHud();
  }

  function queenJoinRide() {
    horse.returningHome = false;
    queen.riding = true;
    queen.returningToThrone = false;
    queen.x = horse.x;
    queen.y = horse.y;
    sound.playGiftSparkle();
    spawnSparkles(horse.x, horse.y - 60, "#ff9ecb", 18);
    spawnEmote(horse.x, horse.y - 135, "👑💖");
    showToast("The Queen joined you on horseback! Explore the kingdom together!");
    sendMoveUpdate();
    updateHud();
  }

  function dismountHorse() {
    if (state.playerRole === "queen") {
      queen.riding = false;
      queen.x = horse.x + 58;
      queen.y = horse.y + 18;
      if (!knight.riding) {
        horse.returningHome = true;
      }
      showToast("Queen dismounted! The horse is returning to its stable.");
      spawnSparkles(horse.x, horse.y - 30, "#ffd6eb", 10);
      sendMoveUpdate();
      updateHud();
      return;
    }

    const wasQueenRiding = queen.riding;
    knight.riding = false;
    knight.x = horse.x - 62;
    knight.y = horse.y + 24;
    knight.facing = 1;
    horse.returningHome = true;

    if (wasQueenRiding) {
      queen.riding = false;
      queen.x = horse.x + 56;
      queen.y = horse.y + 14;
      if (!state.queenOnline) queen.returningToThrone = true;
      showToast("Safely dismounted! The horse returns to its stable.");
    } else {
      showToast("Dismounted! The horse is returning to its stable.");
    }
    spawnSparkles(horse.x, horse.y - 30, "#dceeff", 10);
    sendMoveUpdate();
    updateHud();
  }

  function offerGiftsToQueen() {
    const totalGifts =
      state.basket.flower +
      state.basket.apple +
      state.basket.orange +
      state.basket.peach;

    if (totalGifts <= 0) {
      knight.bowTimer = 0.7;
      spawnEmote(queen.x, queen.y - 125, "👑✨");
      showToast("You bow respectfully before the Queen.");
      return false;
    }

    state.basket.flower = 0;
    state.basket.apple = 0;
    state.basket.orange = 0;
    state.basket.peach = 0;
    knight.bowTimer = 0.9;

    if (state.liveConnected) {
      netSend({ type: "gift_queen", count: totalGifts });
    } else {
      state.queenGifts += totalGifts;
      state.queenJoyTimer = 1.8;
      sound.playGiftSparkle();
      spawnSparkles(queen.x, queen.y - 65, "#ff99c8", 20);
      spawnEmote(queen.x, queen.y - 135, "💖🌸🍎");
    }
    showToast(`Gave ${totalGifts} royal gift${totalGifts > 1 ? "s" : ""} to the Queen!`);
    updateHud();
    return true;
  }

  function collectOrInteract() {
    sound.ensureContext();
    const actor = getActiveActor();
    const isQueenPlayer = state.playerRole === "queen";

    if (!isQueenPlayer && dist(actor, queen) < 155 && !queen.riding) {
      if (knight.riding) {
        queenJoinRide();
        return;
      }
      offerGiftsToQueen();
      return;
    }

    const flower = findNearestFlower(actor.x, actor.y, 120);
    if (flower) {
      flower.picked = true;
      flower.regrowTimer = 12;
      state.basket.flower += 1;
      sound.playPickFlower();
      spawnSparkles(flower.x, flower.y - 16, flower.style.petal, 12);
      spawnEmote(actor.x, actor.y - 110, "🌸");
      netSend({ type: "pick_flower", index: flowers.indexOf(flower) });
      showToast(`Picked a fresh ${flower.style.name}!`);
      updateHud();
      return;
    }

    const tree = findNearestFruitTree(actor.x, actor.y, 160);
    if (tree) {
      const fruitIdx = tree.fruits.findIndex((f) => !f.picked);
      if (fruitIdx !== -1) {
        const ripe = tree.fruits[fruitIdx];
        ripe.picked = true;
        ripe.regrow = 14;
        tree.shakeTimer = 0.5;
        state.basket[tree.fruitType.key] += 1;
        sound.playPickFruit();
        spawnSparkles(tree.x + ripe.ox, tree.y + ripe.oy, tree.fruitType.color, 12);
        const emojiMap = { apple: "🍎", orange: "🍊", peach: "🍑" };
        spawnEmote(actor.x, actor.y - 115, emojiMap[tree.fruitType.key]);
        netSend({ type: "pick_fruit", treeIdx: fruitTrees.indexOf(tree), fruitIdx });
        showToast(`Picked a sweet ${tree.fruitType.key}!`);
        updateHud();
        return;
      }
    }

    showToast("Walk close to a flower, fruit tree, or the Queen!");
  }

  function findNearestFlower(x, y, maxDist) {
    let best = null;
    let bestD = maxDist;
    for (const f of flowers) {
      if (f.picked) continue;
      const d = Math.hypot(f.x - x, f.y - y);
      if (d < bestD) {
        bestD = d;
        best = f;
      }
    }
    return best;
  }

  function findNearestFruitTree(x, y, maxDist) {
    let best = null;
    let bestD = maxDist;
    for (const t of fruitTrees) {
      if (!t.fruits.some((f) => !f.picked)) continue;
      const d = Math.hypot(t.x - x, t.y - y);
      if (d < bestD) {
        bestD = d;
        best = t;
      }
    }
    return best;
  }

  on(btnFlowerGarden, "click", (e) => {
    e.currentTarget.blur();
    sound.ensureContext();
    const actor = getActiveActor();
    const searchFrom = actor.x < 1060 ? actor : WORLD.flowerCenter;
    const targetFlower = findNearestFlower(searchFrom.x, searchFrom.y, 1200);
    const dest = targetFlower
      ? { x: targetFlower.x, y: targetFlower.y + 32 }
      : { x: WORLD.flowerCenter.x, y: WORLD.flowerCenter.y };

    const waypoints = [];
    if (actor.x > 1380) {
      if (actor.y < 1100) waypoints.push({ x: 1440, y: 1235 });
      waypoints.push({ x: 1050, y: 1235 });
    }
    waypoints.push(dest);

    setAutoWaypoints(waypoints, () => {
      showToast("Arrived at a flower! Tap 🧺 Collect Items to pick it.");
    });
    showToast("Walking to the Flower Garden...");
  });

  on(btnFruitGarden, "click", (e) => {
    e.currentTarget.blur();
    sound.ensureContext();
    const actor = getActiveActor();
    const searchFrom = actor.x > 2140 ? actor : WORLD.orchardCenter;
    const targetTree = findNearestFruitTree(searchFrom.x, searchFrom.y, 1200);
    const dest = targetTree
      ? { x: targetTree.x, y: targetTree.y + 72 }
      : { x: WORLD.orchardCenter.x, y: WORLD.orchardCenter.y };

    const waypoints = [];
    if (actor.x < 1820) {
      if (actor.y < 1100) waypoints.push({ x: 1760, y: 1235 });
      waypoints.push({ x: 2145, y: 1235 });
    }
    waypoints.push(dest);

    setAutoWaypoints(waypoints, () => {
      showToast("Arrived at a fruit tree! Tap 🧺 Collect Items to pick fruit.");
    });
    showToast("Walking to the Fruit Orchard...");
  });

  on(btnHorseRiding, "click", (e) => {
    e.currentTarget.blur();
    sound.ensureContext();
    if (state.playerRole === "queen") {
      if (!queen.riding) {
        if (dist(queen, horse) < 125) {
          mountHorse();
        } else {
          setAutoWalk(horse.x, horse.y, () => mountHorse());
          showToast("Walking to the Royal Horse...");
        }
      } else {
        dismountHorse();
      }
      return;
    }

    if (!knight.riding) {
      if (dist(knight, horse) < 125) {
        mountHorse();
      } else {
        setAutoWalk(horse.x, horse.y, () => {
          mountHorse();
        });
        showToast("Walking to the Royal Horse...");
      }
    } else if (!queen.riding && dist(horse, queen) < 165) {
      queenJoinRide();
    } else {
      dismountHorse();
    }
  });

  on(btnCollect, "click", (e) => {
    e.currentTarget.blur();
    collectOrInteract();
  });

  on(btnVisitQueen, "click", (e) => {
    e.currentTarget.blur();
    sound.ensureContext();
    if (state.playerRole === "queen") {
      setAutoWalk(WORLD.throne.x, WORLD.throne.y, () => {
        showToast("Returned to your Royal Throne!");
      });
      showToast("Returning to the Royal Throne...");
      return;
    }

    if (queen.riding) {
      setAutoWalk(WORLD.throne.x, WORLD.throne.y + 78, () => {
        showToast("Returned to the Royal Throne Pavilion!");
      });
      showToast("Riding back to the Royal Throne...");
      return;
    }

    const actor = getActiveActor();
    const waypoints = [];
    if (actor.y > 1250 && Math.abs(actor.x - 1600) < 220) {
      waypoints.push({ x: 1445, y: 1200 });
    }
    waypoints.push({ x: queen.x, y: queen.y + 82 });

    setAutoWaypoints(waypoints, () => {
      if (knight.riding) {
        queenJoinRide();
      } else {
        offerGiftsToQueen();
      }
    });
    showToast(knight.riding ? "Riding to invite the Queen..." : "Visiting the Queen at her throne...");
  });

  // =========================================================
  // 10. KEYBOARD, TOUCH/CURSOR WALK, PINCH & WHEEL ZOOM
  // =========================================================
  window.addEventListener("keydown", (e) => {
    if (document.activeElement === ownerPinInput) return;
    const key = e.key.toLowerCase();
    state.keys[key] = true;
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) {
      if (document.activeElement === document.body || document.activeElement === canvas) {
        e.preventDefault();
      }
    }
    if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key)) {
      clearAutoPath();
    }
    if (key === " " || key === "e") {
      collectOrInteract();
    }
  });

  window.addEventListener("keyup", (e) => {
    state.keys[e.key.toLowerCase()] = false;
  });

  on(canvas, "wheel", (e) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.12 : 0.89;
    setTargetZoom(state.camera.targetZoom * factor);
  }, { passive: false });

  const activeCanvasPointers = new Map();
  let pinchStartDist = null;
  let pinchStartZoom = 1;

  function screenToWorld(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    return {
      x: state.camera.x + (sx - rect.width / 2) / state.camera.zoom,
      y: state.camera.y + (sy - rect.height / 2) / state.camera.zoom
    };
  }

  function walkToCursorPoint(clientX, clientY, allowQuickInteract) {
    const w = screenToWorld(clientX, clientY);
    const clampedX = Math.max(115, Math.min(WORLD.width - 115, w.x));
    const clampedY = Math.max(665, Math.min(WORLD.height - 95, w.y));

    if (allowQuickInteract) {
      if (state.playerRole === "knight" && dist(w, queen) < 85 && !queen.riding) {
        setAutoWalk(queen.x, queen.y + 82, () => {
          if (knight.riding) queenJoinRide();
          else offerGiftsToQueen();
        });
        return;
      }
    }

    setAutoWalk(clampedX, clampedY);
  }

  on(canvas, "pointerdown", (e) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    sound.ensureContext();
    canvas.setPointerCapture(e.pointerId);
    activeCanvasPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activeCanvasPointers.size === 1) {
      walkToCursorPoint(e.clientX, e.clientY, true);
    } else if (activeCanvasPointers.size === 2) {
      clearAutoPath();
      const pts = Array.from(activeCanvasPointers.values());
      pinchStartDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      pinchStartZoom = state.camera.targetZoom;
    }
  });

  on(canvas, "pointermove", (e) => {
    if (!activeCanvasPointers.has(e.pointerId)) return;
    activeCanvasPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activeCanvasPointers.size === 2 && pinchStartDist) {
      const pts = Array.from(activeCanvasPointers.values());
      const curDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (curDist > 10) {
        setTargetZoom(pinchStartZoom * (curDist / pinchStartDist));
      }
    } else if (activeCanvasPointers.size === 1) {
      walkToCursorPoint(e.clientX, e.clientY, false);
    }
  });

  function releaseCanvasPointer(e) {
    activeCanvasPointers.delete(e.pointerId);
    if (activeCanvasPointers.size < 2) {
      pinchStartDist = null;
    }
  }

  on(canvas, "pointerup", releaseCanvasPointer);
  on(canvas, "pointercancel", releaseCanvasPointer);

  let joyPointerId = null;
  function updateJoystick(clientX, clientY) {
    if (!joystickArea || !joystickKnob) return;
    const rect = joystickArea.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const maxR = rect.width * 0.36;
    const len = Math.hypot(dx, dy);
    if (len > maxR) {
      dx = (dx / len) * maxR;
      dy = (dy / len) * maxR;
    }
    joystickKnob.style.transform = `translate(${dx}px, ${dy}px)`;
    state.joystick.active = len > 6;
    state.joystick.dx = len > 6 ? dx / maxR : 0;
    state.joystick.dy = len > 6 ? dy / maxR : 0;
    if (state.joystick.active) {
      clearAutoPath();
    }
  }

  on(joystickArea, "pointerdown", (e) => {
    e.stopPropagation();
    sound.ensureContext();
    joyPointerId = e.pointerId;
    joystickArea.setPointerCapture(e.pointerId);
    updateJoystick(e.clientX, e.clientY);
  });

  on(joystickArea, "pointermove", (e) => {
    if (e.pointerId !== joyPointerId) return;
    updateJoystick(e.clientX, e.clientY);
  });

  function resetJoystick(e) {
    if (e && e.pointerId !== joyPointerId) return;
    joyPointerId = null;
    state.joystick.active = false;
    state.joystick.dx = 0;
    state.joystick.dy = 0;
    if (joystickKnob) joystickKnob.style.transform = "translate(0px, 0px)";
  }

  on(joystickArea, "pointerup", resetJoystick);
  on(joystickArea, "pointercancel", resetJoystick);

  // =========================================================
  // 11. MODALS, MUSIC & PHOTO UPLOAD HANDLERS
  // =========================================================
  on(musicBtn, "click", (e) => {
    e.currentTarget.blur();
    const onState = sound.toggleMusic();
    musicBtn.textContent = onState ? "🎵 Music: On" : "🎵 Music: Off";
    musicBtn.classList.toggle("active", onState);
    musicBtn.setAttribute("aria-pressed", String(onState));
  });

  on(enterKingdomBtn, "click", (e) => {
    e.currentTarget.blur();
    sound.ensureContext();
    state.playerRole = "knight";
    hideModal(welcomeModal);
    syncOwnerVisibility();
    connectLiveSocket("knight");
    showToast("Welcome, brave Knight! Touch or click anywhere to walk.");
  });

  on(knightPhotoBtn, "click", (e) => {
    e.currentTarget.blur();
    sound.ensureContext();
    if (knightPhotoInput) knightPhotoInput.click();
  });

  on(knightPhotoInput, "change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    processUploadedPortrait(file, (dataUrl) => {
      knightFaceDataUrl = dataUrl;
      loadImageFromDataUrl(dataUrl, (img) => {
        knightFaceImg = img;
      });
      setPreviewElement(welcomeKnightPreview, dataUrl, "🛡️");
      if (state.playerRole === "knight") {
        netSend({ type: "knight_photo", dataUrl });
      }
      showToast("Knight portrait updated for this visit!");
    });
    e.target.value = "";
  });

  on(queenOwnerBtn, "click", (e) => {
    e.currentTarget.blur();
    if (!isOwnerUnlocked) return;
    sound.ensureContext();
    showModal(ownerModal);
  });

  on(closeOwnerModal, "click", () => hideModal(ownerModal));
  on(doneOwnerBtn, "click", () => hideModal(ownerModal));

  on(queenPhotoInput, "change", (e) => {
    if (!isOwnerUnlocked) return;
    const file = e.target.files[0];
    if (!file) return;
    processUploadedPortrait(file, (dataUrl) => {
      queenFaceDataUrl = dataUrl;
      try {
        localStorage.setItem(QUEEN_FACE_KEY, dataUrl);
      } catch (err) {}
      loadImageFromDataUrl(dataUrl, (img) => {
        queenFaceImg = img;
      });
      setPreviewElement(ownerQueenPreview, dataUrl, "👑");
      if (state.playerRole === "queen") {
        netSend({ type: "queen_photo", dataUrl });
      }
      spawnSparkles(queen.x, queen.y - 70, "#ffe082", 16);
      showToast("Your Queen portrait is saved & synced!");
    });
    e.target.value = "";
  });

  on(cycleGownBtn, "click", () => {
    if (!isOwnerUnlocked) return;
    queenGownIndex = (queenGownIndex + 1) % GOWN_STYLES.length;
    localStorage.setItem(QUEEN_GOWN_KEY, String(queenGownIndex));
    netSend({ type: "queen_gown", index: queenGownIndex });
    spawnSparkles(queen.x, queen.y - 45, GOWN_STYLES[queenGownIndex].main, 14);
    showToast(`Queen's gown changed to ${GOWN_STYLES[queenGownIndex].name}!`);
  });

  // =========================================================
  // 12. SIMULATION UPDATE
  // =========================================================
  function moveWithCollisions(entity, dx, dy, steerAroundTarget = null) {
    entity.x += dx;
    entity.y += dy;

    entity.x = Math.max(115, Math.min(WORLD.width - 115, entity.x));
    entity.y = Math.max(665, Math.min(WORLD.height - 95, entity.y));

    if (entity.x > 960 && entity.x < 2240 && entity.y < 695) {
      entity.y = 695;
    }

    const isRider = state.playerRole === "queen" ? queen.riding : knight.riding;
    const actorR = isRider ? 38 : 26;
    for (const obs of obstacles) {
      const ox = entity.x - obs.x;
      const oy = entity.y - obs.y;
      const d = Math.hypot(ox, oy);
      const minD = obs.r + actorR;
      if (d < minD && d > 0.001) {
        const push = minD - d;
        entity.x += (ox / d) * push;
        entity.y += (oy / d) * push;

        if (steerAroundTarget) {
          const tx = steerAroundTarget.x - entity.x;
          const ty = steerAroundTarget.y - entity.y;
          const cross = ox * ty - oy * tx;
          const sign = cross >= 0 ? 1 : -1;
          const stepLen = Math.hypot(dx, dy);
          entity.x += (-oy / d) * sign * stepLen * 0.75;
          entity.y += (ox / d) * sign * stepLen * 0.75;
        }
      }
    }
  }

  function update(dt) {
    state.time += dt;

    for (const cl of clouds) {
      cl.x += cl.speed * dt;
      if (cl.x > WORLD.width + 240) cl.x = -240;
    }

    for (const b of butterflies) {
      b.wingPhase += dt * 16;
      b.angle += (Math.random() - 0.5) * dt * 3.5;
      b.x += Math.cos(b.angle) * b.speed * dt;
      b.y += Math.sin(b.angle) * b.speed * dt;
      if (Math.hypot(b.x - b.homeX, b.y - b.homeY) > 400) {
        b.angle = Math.atan2(b.homeY - b.y, b.homeX - b.x);
      }
    }

    for (const bd of birds) {
      bd.flap += dt * 11;
      bd.x += bd.vx * dt;
      bd.y += bd.vy * dt + Math.sin(state.time * 2 + bd.x * 0.01) * 10 * dt;
      if (bd.x > WORLD.width + 120) bd.x = -120;
      if (bd.x < -120) bd.x = WORLD.width + 120;
      if (bd.y < 180) bd.vy = Math.abs(bd.vy);
      if (bd.y > 1450) bd.vy = -Math.abs(bd.vy);
    }

    for (const f of flowers) {
      if (f.picked) {
        f.regrowTimer -= dt;
        if (f.regrowTimer <= 0) f.picked = false;
      }
    }
    for (const t of fruitTrees) {
      if (t.shakeTimer > 0) t.shakeTimer = Math.max(0, t.shakeTimer - dt);
      for (const fr of t.fruits) {
        if (fr.picked) {
          fr.regrow -= dt;
          if (fr.regrow <= 0) fr.picked = false;
        }
      }
    }

    let ix = 0;
    let iy = 0;
    if (document.activeElement !== ownerPinInput) {
      if (state.keys["w"] || state.keys["arrowup"]) iy -= 1;
      if (state.keys["s"] || state.keys["arrowdown"]) iy += 1;
      if (state.keys["a"] || state.keys["arrowleft"]) ix -= 1;
      if (state.keys["d"] || state.keys["arrowright"]) ix += 1;
    }

    if (state.joystick.active) {
      ix += state.joystick.dx;
      iy += state.joystick.dy;
    }

    const active = getActiveActor();
    let mag = Math.hypot(ix, iy);
    let currentTarget = null;

    if (mag > 0.05) {
      ix /= mag;
      iy /= mag;
    } else if (state.autoPath.length > 0) {
      currentTarget = state.autoPath[0];
      const dx = currentTarget.x - active.x;
      const dy = currentTarget.y - active.y;
      const d = Math.hypot(dx, dy);
      if (d < 22) {
        state.autoPath.shift();
        if (state.autoPath.length === 0) {
          const cb = state.autoArriveCb;
          state.autoArriveCb = null;
          if (cb) cb();
        } else {
          currentTarget = state.autoPath[0];
          const ndx = currentTarget.x - active.x;
          const ndy = currentTarget.y - active.y;
          const nd = Math.hypot(ndx, ndy) || 1;
          ix = ndx / nd;
          iy = ndy / nd;
          mag = 1;
        }
      } else {
        ix = dx / d;
        iy = dy / d;
        mag = 1;
      }
    }

    const isMoving = mag > 0.05;
    const ridingHorse = state.playerRole === "queen" ? queen.riding : knight.riding;

    if (ridingHorse) {
      horse.returningHome = false;
      horse.moving = isMoving;
      if (isMoving) {
        moveWithCollisions(horse, ix * horse.speed * dt, iy * horse.speed * dt, currentTarget);
        if (Math.abs(ix) > 0.08) horse.facing = ix > 0 ? 1 : -1;
        horse.gaitPhase += dt * 13;
        sound.playFootstep(true);

        if (Math.random() < 0.35) {
          state.particles.push({
            x: horse.x - horse.facing * 36,
            y: horse.y + 12,
            vx: -horse.facing * 30 + (Math.random() - 0.5) * 18,
            vy: -14 - Math.random() * 16,
            life: 0.48,
            maxLife: 0.48,
            size: 7 + Math.random() * 5,
            color: "rgba(255, 248, 236, 0.78)",
            kind: "dust"
          });
        }
      } else {
        horse.gaitPhase = 0;
      }

      if (knight.riding) {
        knight.x = horse.x;
        knight.y = horse.y;
        knight.facing = horse.facing;
      }
      if (queen.riding) {
        queen.x = horse.x;
        queen.y = horse.y;
        queen.facing = horse.facing;
      }
    } else if (state.playerRole === "queen") {
      queen.moving = isMoving;
      if (isMoving) {
        moveWithCollisions(queen, ix * queen.speed * dt, iy * queen.speed * dt, currentTarget);
        if (Math.abs(ix) > 0.08) queen.facing = ix > 0 ? 1 : -1;
        queen.walkPhase += dt * 10;
        sound.playFootstep(false);
      } else {
        queen.walkPhase = 0;
      }
    } else {
      knight.moving = isMoving;
      if (isMoving) {
        moveWithCollisions(knight, ix * knight.speed * dt, iy * knight.speed * dt, currentTarget);
        if (Math.abs(ix) > 0.08) knight.facing = ix > 0 ? 1 : -1;
        knight.walkPhase += dt * 11;
        sound.playFootstep(false);
      } else {
        knight.walkPhase = 0;
      }
    }

    if (!knight.riding && !queen.riding && horse.returningHome) {
      const dx = WORLD.stableHome.x - horse.x;
      const dy = WORLD.stableHome.y - horse.y;
      const d = Math.hypot(dx, dy);
      if (d < 12) {
        horse.x = WORLD.stableHome.x;
        horse.y = WORLD.stableHome.y;
        horse.returningHome = false;
        horse.moving = false;
        horse.gaitPhase = 0;
        horse.facing = 1;
        sendMoveUpdate();
      } else {
        const trotSpd = 260;
        horse.x += (dx / d) * trotSpd * dt;
        horse.y += (dy / d) * trotSpd * dt;
        horse.moving = true;
        horse.gaitPhase += dt * 10;
        if (Math.abs(dx) > 4) horse.facing = dx > 0 ? 1 : -1;
      }
    } else if (!knight.riding && !queen.riding && !state.liveConnected) {
      horse.moving = false;
    }

    if (state.liveConnected) {
      const lerpAmt = Math.min(1, dt * 12);
      if (state.playerRole === "queen" && state.knightOnline) {
        knight.x += (knight.targetX - knight.x) * lerpAmt;
        knight.y += (knight.targetY - knight.y) * lerpAmt;
        if (knight.moving) knight.walkPhase += dt * 11;
        if ((knight.riding || !horse.returningHome) && !queen.riding) {
          horse.x += (horse.targetX - horse.x) * lerpAmt;
          horse.y += (horse.targetY - horse.y) * lerpAmt;
          if (horse.moving) horse.gaitPhase += dt * 13;
        }
      } else if (state.playerRole === "knight" && state.queenOnline) {
        queen.x += (queen.targetX - queen.x) * lerpAmt;
        queen.y += (queen.targetY - queen.y) * lerpAmt;
        if (queen.moving) queen.walkPhase += dt * 10;
        if ((queen.riding || !horse.returningHome) && !knight.riding) {
          horse.x += (horse.targetX - horse.x) * lerpAmt;
          horse.y += (horse.targetY - horse.y) * lerpAmt;
          if (horse.moving) horse.gaitPhase += dt * 13;
        }
      }

      const nowMs = performance.now();
      if (nowMs - lastNetSend > 55 && (isMoving || horse.returningHome)) {
        lastNetSend = nowMs;
        sendMoveUpdate();
      }
    } else if (state.playerRole === "knight" && queen.returningToThrone && !queen.riding) {
      const dx = WORLD.throne.x - queen.x;
      const dy = WORLD.throne.y - queen.y;
      const d = Math.hypot(dx, dy);
      if (d < 10) {
        queen.x = WORLD.throne.x;
        queen.y = WORLD.throne.y;
        queen.returningToThrone = false;
        queen.facing = 1;
      } else {
        const spd = 210;
        queen.x += (dx / d) * spd * dt;
        queen.y += (dy / d) * spd * dt;
        if (Math.abs(dx) > 4) queen.facing = dx > 0 ? 1 : -1;
      }
    }

    if (knight.actionTimer > 0) knight.actionTimer = Math.max(0, knight.actionTimer - dt);
    if (knight.bowTimer > 0) knight.bowTimer = Math.max(0, knight.bowTimer - dt);
    if (state.queenJoyTimer > 0) state.queenJoyTimer = Math.max(0, state.queenJoyTimer - dt);

    updateHud();

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) state.particles.splice(i, 1);
    }
    for (let i = state.floatingEmotes.length - 1; i >= 0; i--) {
      const em = state.floatingEmotes[i];
      em.y += em.vy * dt;
      em.life -= dt;
      if (em.life <= 0) state.floatingEmotes.splice(i, 1);
    }

    state.camera.zoom += (state.camera.targetZoom - state.camera.zoom) * Math.min(1, dt * 8.5);

    const vw = canvas.clientWidth;
    const vh = canvas.clientHeight;
    const halfW = (vw / 2) / state.camera.zoom;
    const halfH = (vh / 2) / state.camera.zoom;

    let desiredCamX = active.x;
    let desiredCamY = active.y - 55;

    if (halfW >= WORLD.width / 2) {
      desiredCamX = WORLD.width / 2;
    } else {
      desiredCamX = Math.max(halfW, Math.min(WORLD.width - halfW, desiredCamX));
    }

    if (halfH >= WORLD.height / 2) {
      desiredCamY = WORLD.height / 2;
    } else {
      desiredCamY = Math.max(halfH, Math.min(WORLD.height - halfH, desiredCamY));
    }

    state.camera.x += (desiredCamX - state.camera.x) * Math.min(1, dt * 7);
    state.camera.y += (desiredCamY - state.camera.y) * Math.min(1, dt * 7);
  }

  // =========================================================
  // 13. 2D CARTOON RENDERER (DARK GRASS, BIG EVERYTHING)
  // =========================================================
  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  function drawRoundedRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function drawBackgroundAndCountryside() {
    const grassGrad = ctx.createLinearGradient(0, 340, 0, WORLD.height);
    grassGrad.addColorStop(0, "#244c39");
    grassGrad.addColorStop(0.5, "#1d3f2f");
    grassGrad.addColorStop(1, "#163225");
    ctx.fillStyle = grassGrad;
    ctx.fillRect(0, 0, WORLD.width, WORLD.height);

    const skyGrad = ctx.createLinearGradient(0, 0, 0, 440);
    skyGrad.addColorStop(0, "#bde3ff");
    skyGrad.addColorStop(0.68, "#e3f2ff");
    skyGrad.addColorStop(1, "#f7eff6");
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, WORLD.width, 445);

    ctx.fillStyle = "#2c5a43";
    ctx.beginPath();
    ctx.moveTo(0, 440);
    ctx.quadraticCurveTo(480, 290, 1020, 410);
    ctx.quadraticCurveTo(1600, 260, 2180, 405);
    ctx.quadraticCurveTo(2700, 295, WORLD.width, 415);
    ctx.lineTo(WORLD.width, 540);
    ctx.lineTo(0, 540);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#224835";
    ctx.beginPath();
    ctx.moveTo(0, 480);
    ctx.quadraticCurveTo(640, 380, 1280, 465);
    ctx.quadraticCurveTo(1960, 375, 2620, 465);
    ctx.quadraticCurveTo(2950, 420, WORLD.width, 460);
    ctx.lineTo(WORLD.width, 580);
    ctx.lineTo(0, 580);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#2f6149";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    for (const gt of grassTufts) {
      ctx.beginPath();
      ctx.moveTo(gt.x, gt.y);
      ctx.lineTo(gt.x - 5 * gt.size, gt.y - 10 * gt.size);
      ctx.moveTo(gt.x, gt.y);
      ctx.lineTo(gt.x + 1, gt.y - 12 * gt.size);
      ctx.moveTo(gt.x, gt.y);
      ctx.lineTo(gt.x + 6 * gt.size, gt.y - 9 * gt.size);
      ctx.stroke();
    }

    for (const cl of clouds) {
      ctx.save();
      ctx.translate(cl.x, cl.y);
      ctx.scale(cl.scale, cl.scale);
      ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
      ctx.beginPath();
      ctx.arc(0, 0, 34, 0, Math.PI * 2);
      ctx.arc(34, -10, 40, 0, Math.PI * 2);
      ctx.arc(74, 2, 30, 0, Math.PI * 2);
      ctx.arc(-34, 8, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    ctx.fillStyle = "#1f4735";
    ctx.strokeStyle = "#346c51";
    ctx.lineWidth = 6;
    drawRoundedRect(195, 860, 825, 760, 64);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#1a3f2f";
    ctx.strokeStyle = "#2f634b";
    ctx.lineWidth = 6;
    drawRoundedRect(2180, 860, 825, 860, 64);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = "#69b9e6";
    ctx.lineWidth = 84;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(1580, 2220);
    ctx.bezierCurveTo(1920, 2000, 2400, 2020, 3240, 1840);
    ctx.stroke();

    ctx.strokeStyle = "#a5dcf7";
    ctx.lineWidth = 42;
    ctx.beginPath();
    ctx.moveTo(1580, 2220);
    ctx.bezierCurveTo(1920, 2000, 2400, 2020, 3240, 1840);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.translate(2260, 2020);
    ctx.rotate(-0.14);
    ctx.fillStyle = "#d9a97e";
    drawRoundedRect(-80, -34, 160, 68, 14);
    ctx.fill();
    ctx.strokeStyle = "#b38057";
    ctx.lineWidth = 4;
    ctx.stroke();
    for (let px = -62; px <= 62; px += 20) {
      ctx.beginPath();
      ctx.moveTo(px, -31);
      ctx.lineTo(px, 31);
      ctx.stroke();
    }
    ctx.restore();

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#dfd0c0";
    ctx.lineWidth = 98;

    ctx.beginPath();
    ctx.moveTo(1600, 760);
    ctx.lineTo(1600, 1900);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(610, 1240);
    ctx.quadraticCurveTo(1100, 1210, 1600, 1220);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(1600, 1220);
    ctx.quadraticCurveTo(2100, 1210, 2590, 1240);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(1600, 1880);
    ctx.quadraticCurveTo(1360, 1920, 1130, 1900);
    ctx.stroke();

    ctx.strokeStyle = "#f4e8dc";
    ctx.lineWidth = 66;
    ctx.beginPath();
    ctx.moveTo(1600, 760);
    ctx.lineTo(1600, 1900);
    ctx.moveTo(610, 1240);
    ctx.quadraticCurveTo(1100, 1210, 1600, 1220);
    ctx.quadraticCurveTo(2100, 1210, 2590, 1240);
    ctx.moveTo(1600, 1880);
    ctx.quadraticCurveTo(1360, 1920, 1130, 1900);
    ctx.stroke();

    ctx.fillStyle = "#efe0d0";
    ctx.beginPath();
    ctx.arc(1600, 1220, 210, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#cbb7a4";
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.restore();

    drawFlowerSanctuaryBorders();
    drawFruitOrchardBorders();

    const borderTrees = [
      [130, 610, "#2f6b4b"], [320, 560, "#f9c5d9"], [2880, 560, "#f9c5d9"],
      [3070, 620, "#2f6b4b"], [135, 1940, "#2f6b4b"], [310, 2040, "#f9c5d9"],
      [3050, 1740, "#2f6b4b"], [145, 1320, "#347351"], [3070, 1150, "#f9c5d9"],
      [1480, 1990, "#f9c5d9"], [2020, 1940, "#2f6b4b"]
    ];
    for (const [tx, ty, col] of borderTrees) {
      drawCountrysideTree(tx, ty, col);
    }
  }

  function drawCountrysideTree(x, y, canopyColor) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = "rgba(8, 18, 13, 0.34)";
    ctx.beginPath();
    ctx.ellipse(0, 10, 58, 20, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#946848";
    drawRoundedRect(-16, -78, 32, 86, 9);
    ctx.fill();

    ctx.fillStyle = canopyColor;
    ctx.beginPath();
    ctx.arc(0, -118, 68, 0, Math.PI * 2);
    ctx.arc(-46, -88, 48, 0, Math.PI * 2);
    ctx.arc(46, -88, 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawGardenSignpost(x, y, titleText, accentColor) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = "rgba(8, 18, 13, 0.32)";
    ctx.beginPath();
    ctx.ellipse(0, 6, 26, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#b98762";
    drawRoundedRect(-7, -56, 14, 60, 5);
    ctx.fill();

    ctx.fillStyle = "#fff9f3";
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 3.5;
    drawRoundedRect(-82, -88, 164, 42, 14);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#4b3856";
    ctx.font = "bold 17px Quicksand, Nunito, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(titleText, 0, -67);
    ctx.restore();
  }

  function drawFlowerSanctuaryBorders() {
    ctx.save();
    ctx.strokeStyle = "#fff7f0";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(1020, 1085);
    ctx.lineTo(1020, 860);
    ctx.lineTo(195, 860);
    ctx.lineTo(195, 1620);
    ctx.lineTo(1020, 1620);
    ctx.lineTo(1020, 1385);
    ctx.stroke();

    ctx.translate(1020, 1235);
    ctx.strokeStyle = "#fffaf6";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(0, -145);
    ctx.lineTo(0, -100);
    ctx.moveTo(0, 100);
    ctx.lineTo(0, 145);
    ctx.stroke();

    for (const ry of [-130, -108, 108, 130]) {
      ctx.fillStyle = "#357853";
      ctx.beginPath();
      ctx.arc(0, ry, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ff8fbe";
      ctx.beginPath();
      ctx.arc(-3, ry - 3, 8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    drawGardenSignpost(1075, 1110, "🌸 Flower Garden", "#f39bc2");
  }

  function drawFruitOrchardBorders() {
    ctx.save();
    ctx.strokeStyle = "#cfa078";
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(2180, 1085);
    ctx.lineTo(2180, 860);
    ctx.lineTo(3005, 860);
    ctx.lineTo(3005, 1720);
    ctx.lineTo(2180, 1720);
    ctx.lineTo(2180, 1385);
    ctx.stroke();

    for (const gy of [1095, 1375]) {
      ctx.fillStyle = "#f4e7dc";
      ctx.strokeStyle = "#d5c0b1";
      ctx.lineWidth = 3;
      drawRoundedRect(2164, gy - 26, 32, 46, 8);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    drawGardenSignpost(2125, 1110, "🍎 Fruit Orchard", "#f5a55c");
  }

  function drawReallyBigCastle() {
    ctx.save();
    const cx = 1600;
    const baseY = 665;

    ctx.fillStyle = "rgba(8, 18, 13, 0.34)";
    ctx.beginPath();
    ctx.ellipse(cx, baseY + 18, 660, 56, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#f6e7ef";
    ctx.strokeStyle = "#d9bed0";
    ctx.lineWidth = 4;
    drawRoundedRect(cx - 600, baseY - 220, 1200, 220, 16);
    ctx.fill();
    ctx.stroke();

    for (let bx = cx - 560; bx <= cx + 520; bx += 48) {
      ctx.fillStyle = "#f9edf3";
      drawRoundedRect(bx, baseY - 242, 28, 26, 5);
      ctx.fill();
      ctx.stroke();
    }

    drawCastleTurret(cx - 575, baseY, 122, 340, "#a6d2ff", 115);
    drawCastleTurret(cx + 575, baseY, 122, 340, "#a6d2ff", 115);

    ctx.fillStyle = "#faeff4";
    ctx.strokeStyle = "#dbc0d1";
    ctx.lineWidth = 4;
    drawRoundedRect(cx - 450, baseY - 315, 900, 315, 18);
    ctx.fill();
    ctx.stroke();

    drawCastleTurret(cx - 420, baseY, 118, 415, "#cbb7ff", 125);
    drawCastleTurret(cx + 420, baseY, 118, 415, "#cbb7ff", 125);

    drawCastleTurret(cx - 245, baseY, 112, 475, "#f29bc1", 132);
    drawCastleTurret(cx + 245, baseY, 112, 475, "#f29bc1", 132);

    ctx.fillStyle = "#fff5f9";
    ctx.strokeStyle = "#dcc0d0";
    ctx.lineWidth = 4.5;
    drawRoundedRect(cx - 178, baseY - 430, 356, 430, 18);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#ef90ba";
    ctx.beginPath();
    ctx.moveTo(cx - 198, baseY - 426);
    ctx.lineTo(cx, baseY - 635);
    ctx.lineTo(cx + 198, baseY - 426);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#d4739f";
    ctx.lineWidth = 4;
    ctx.stroke();

    const wave = Math.sin(state.time * 4) * 8;
    ctx.strokeStyle = "#f4ca64";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(cx, baseY - 635);
    ctx.lineTo(cx, baseY - 695);
    ctx.stroke();

    ctx.fillStyle = "#ffd76e";
    ctx.beginPath();
    ctx.moveTo(cx, baseY - 692);
    ctx.quadraticCurveTo(cx + 38, baseY - 700 + wave, cx + 76, baseY - 678 - wave * 0.5);
    ctx.lineTo(cx + 60, baseY - 664);
    ctx.lineTo(cx + 76, baseY - 648 - wave * 0.5);
    ctx.quadraticCurveTo(cx + 38, baseY - 660 + wave, cx, baseY - 654);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#c4e6ff";
    ctx.strokeStyle = "#f0c969";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, baseY - 315, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.75)";
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      const a = (Math.PI * i) / 4;
      ctx.beginPath();
      ctx.moveTo(cx - Math.cos(a) * 40, baseY - 315 - Math.sin(a) * 40);
      ctx.lineTo(cx + Math.cos(a) * 40, baseY - 315 + Math.sin(a) * 40);
      ctx.stroke();
    }

    for (const wx of [cx - 335, cx - 105, cx + 105, cx + 335, cx - 505, cx + 505]) {
      ctx.fillStyle = "#bce2ff";
      ctx.strokeStyle = "#e6c373";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(wx, baseY - 190, 22, Math.PI, 0);
      ctx.lineTo(wx + 22, baseY - 125);
      ctx.lineTo(wx - 22, baseY - 125);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    ctx.fillStyle = "#b78365";
    ctx.strokeStyle = "#f2cf72";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx, baseY - 96, 62, Math.PI, 0);
    ctx.lineTo(cx + 62, baseY);
    ctx.lineTo(cx - 62, baseY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx, baseY - 158);
    ctx.lineTo(cx, baseY);
    ctx.stroke();

    ctx.save();
    const bannerY = baseY - 216;
    ctx.fillStyle = "#e384ae";
    ctx.strokeStyle = "#f2cf72";
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.moveTo(cx - 165, bannerY - 14);
    ctx.lineTo(cx - 198, bannerY - 20);
    ctx.lineTo(cx - 183, bannerY + 4);
    ctx.lineTo(cx - 198, bannerY + 28);
    ctx.lineTo(cx - 165, bannerY + 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx + 165, bannerY - 14);
    ctx.lineTo(cx + 198, bannerY - 20);
    ctx.lineTo(cx + 183, bannerY + 4);
    ctx.lineTo(cx + 198, bannerY + 28);
    ctx.lineTo(cx + 165, bannerY + 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#fff8ee";
    ctx.strokeStyle = "#ecc25d";
    ctx.lineWidth = 4.5;
    drawRoundedRect(cx - 168, bannerY - 27, 336, 54, 16);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "rgba(235, 130, 174, 0.45)";
    ctx.lineWidth = 2;
    drawRoundedRect(cx - 160, bannerY - 21, 320, 42, 12);
    ctx.stroke();

    ctx.fillStyle = "#6d3b69";
    ctx.font = "bold 26px Georgia, 'Times New Roman', serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("👑 Sima Queendom 👑", cx, bannerY + 1);
    ctx.restore();

    ctx.fillStyle = "#fff5ef";
    ctx.strokeStyle = "#e2ccd9";
    ctx.lineWidth = 3;
    drawRoundedRect(cx - 115, baseY, 230, 18, 6);
    ctx.fill();
    ctx.stroke();
    drawRoundedRect(cx - 135, baseY + 18, 270, 18, 6);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  function drawCastleTurret(x, baseY, width, height, roofColor, roofHeight) {
    ctx.save();
    ctx.fillStyle = "#fdf1f6";
    ctx.strokeStyle = "#dcc0d0";
    ctx.lineWidth = 4;
    drawRoundedRect(x - width / 2, baseY - height, width, height, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#bfe3ff";
    ctx.strokeStyle = "#e6c373";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, baseY - height + 72, 16, Math.PI, 0);
    ctx.lineTo(x + 16, baseY - height + 115);
    ctx.lineTo(x - 16, baseY - height + 115);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = roofColor;
    ctx.beginPath();
    ctx.moveTo(x - width / 2 - 14, baseY - height + 6);
    ctx.lineTo(x, baseY - height - roofHeight);
    ctx.lineTo(x + width / 2 + 14, baseY - height + 6);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(75, 56, 86, 0.16)";
    ctx.stroke();

    ctx.fillStyle = "#f7d46d";
    ctx.beginPath();
    ctx.arc(x, baseY - height - roofHeight - 6, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawRoyalThroneArea() {
    const tx = WORLD.throne.x;
    const ty = WORLD.throne.y;
    ctx.save();

    ctx.fillStyle = "#eb82ae";
    drawRoundedRect(tx - 64, 700, 128, 225, 16);
    ctx.fill();
    ctx.strokeStyle = "#f7d574";
    ctx.lineWidth = 5;
    ctx.strokeRect(tx - 54, 705, 108, 212);

    ctx.fillStyle = "#fff7f2";
    ctx.strokeStyle = "#ebd1de";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(tx, ty + 14, 172, 74, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    for (const px of [tx - 135, tx + 135]) {
      ctx.fillStyle = "#fdf4f8";
      ctx.strokeStyle = "#e3c8d8";
      ctx.lineWidth = 3.5;
      drawRoundedRect(px - 14, ty - 115, 28, 115, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ff9bc5";
      ctx.beginPath();
      ctx.arc(px, ty - 128, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffe587";
      ctx.beginPath();
      ctx.arc(px - 8, ty - 134, 7, 0, Math.PI * 2);
      ctx.arc(px + 9, ty - 125, 7, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "#f6ce67";
    ctx.strokeStyle = "#cfa03b";
    ctx.lineWidth = 4;
    drawRoundedRect(tx - 42, ty - 126, 84, 108, 24);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#e26d9f";
    drawRoundedRect(tx - 30, ty - 110, 60, 72, 18);
    ctx.fill();

    ctx.fillStyle = "#f6ce67";
    drawRoundedRect(tx - 48, ty - 42, 96, 26, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#ffe588";
    ctx.beginPath();
    ctx.arc(tx, ty - 136, 13, 0, Math.PI * 2);
    ctx.fill();

    if (state.queenGifts > 0) {
      ctx.fillStyle = "#d9a97b";
      ctx.beginPath();
      ctx.ellipse(tx + 82, ty + 20, 26, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ff8fb9";
      ctx.beginPath();
      ctx.arc(tx + 74, ty + 8, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ff6d7a";
      ctx.beginPath();
      ctx.arc(tx + 90, ty + 10, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffe178";
      ctx.beginPath();
      ctx.arc(tx + 82, ty + 2, 8, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawHorseStable() {
    const sx = 1070;
    const sy = 1715;
    ctx.save();
    ctx.translate(sx, sy);

    ctx.strokeStyle = "#e8c8a8";
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(-240, 50);
    ctx.lineTo(-240, 275);
    ctx.lineTo(-40, 275);
    ctx.moveTo(130, 275);
    ctx.lineTo(240, 275);
    ctx.lineTo(240, 80);
    ctx.stroke();

    const posts = [
      [-240, 50], [-240, 160], [-240, 275], [-140, 275],
      [-40, 275], [130, 275], [240, 275], [240, 175]
    ];
    for (const [px, py] of posts) {
      ctx.fillStyle = "#d3a882";
      drawRoundedRect(px - 7, py - 36, 14, 42, 5);
      ctx.fill();
    }

    ctx.fillStyle = "#f4d47c";
    ctx.strokeStyle = "#d3ad52";
    ctx.lineWidth = 3.5;
    drawRoundedRect(-208, 92, 64, 38, 8);
    ctx.fill();
    ctx.stroke();
    drawRoundedRect(-182, 58, 56, 36, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#fff1e2";
    ctx.strokeStyle = "#cca17d";
    ctx.lineWidth = 4.5;
    drawRoundedRect(-145, -115, 290, 155, 14);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#8a624a";
    drawRoundedRect(-50, -72, 100, 112, 14);
    ctx.fill();

    ctx.fillStyle = "#f0a2bf";
    ctx.beginPath();
    ctx.moveTo(-175, -108);
    ctx.lineTo(0, -218);
    ctx.lineTo(175, -108);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#d481a0";
    ctx.stroke();

    ctx.strokeStyle = "#f5cf64";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, -148, 17, Math.PI * 0.2, Math.PI * 0.8, true);
    ctx.stroke();

    ctx.restore();
  }

  function drawFountain() {
    const fx = 1600;
    const fy = 1215;
    ctx.save();
    ctx.translate(fx, fy);

    ctx.fillStyle = "#f9f1ed";
    ctx.strokeStyle = "#d7c3cf";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(0, 12, 108, 64, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#9fdcf9";
    ctx.beginPath();
    ctx.ellipse(0, 8, 88, 48, 0, 0, Math.PI * 2);
    ctx.fill();

    const rip = (state.time * 32) % 54;
    ctx.strokeStyle = `rgba(255,255,255,${1 - rip / 54})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 8, 22 + rip, (22 + rip) * 0.55, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "#fff7f5";
    ctx.strokeStyle = "#d9c5d1";
    ctx.lineWidth = 4;
    drawRoundedRect(-18, -72, 36, 80, 10);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(0, -52, 46, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "rgba(225, 247, 255, 0.92)";
    ctx.lineWidth = 4.5;
    for (let i = -1; i <= 1; i += 2) {
      const arcShift = Math.sin(state.time * 6 + i) * 5;
      ctx.beginPath();
      ctx.moveTo(0, -82);
      ctx.quadraticCurveTo(i * 34, -112 + arcShift, i * 56, 6);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawFlower(f) {
    ctx.save();
    ctx.translate(f.x, f.y);
    const sway = Math.sin(state.time * 2.4 + f.swayOffset) * 4.5;

    if (f.picked) {
      ctx.fillStyle = "#4fa16c";
      ctx.beginPath();
      ctx.ellipse(-6, -4, 8, 4.5, -0.5, 0, Math.PI * 2);
      ctx.ellipse(6, -4, 8, 4.5, 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    ctx.scale(f.scale, f.scale);

    ctx.fillStyle = "#3f8d5d";
    ctx.beginPath();
    ctx.ellipse(-8, 2, 9, 4.5, -0.4, 0, Math.PI * 2);
    ctx.ellipse(8, 2, 9, 4.5, 0.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#4ba36b";
    ctx.lineWidth = 3.6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.quadraticCurveTo(sway * 0.5, -10, sway, -22);
    ctx.stroke();

    ctx.translate(sway, -24);
    ctx.fillStyle = f.style.petal;
    for (let i = 0; i < 5; i++) {
      const a = (Math.PI * 2 * i) / 5;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 7.5, Math.sin(a) * 7.5, 6.2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = f.style.center;
    ctx.beginPath();
    ctx.arc(0, 0, 5.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawFruitTree(tree) {
    ctx.save();
    const shake = tree.shakeTimer > 0 ? Math.sin(tree.shakeTimer * 45) * 6 : 0;
    ctx.translate(tree.x, tree.y);

    ctx.fillStyle = "rgba(8, 18, 13, 0.34)";
    ctx.beginPath();
    ctx.ellipse(0, 12, 76, 25, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#946848";
    drawRoundedRect(-19, -86, 38, 94, 12);
    ctx.fill();

    ctx.translate(shake, 0);
    ctx.fillStyle = tree.fruitType.leaf;
    ctx.beginPath();
    ctx.arc(0, -128, 76, 0, Math.PI * 2);
    ctx.arc(-52, -94, 54, 0, Math.PI * 2);
    ctx.arc(52, -94, 54, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(255, 255, 255, 0.12)";
    ctx.beginPath();
    ctx.arc(-20, -152, 42, 0, Math.PI * 2);
    ctx.fill();

    for (const fr of tree.fruits) {
      if (fr.picked) continue;
      ctx.fillStyle = tree.fruitType.color;
      ctx.beginPath();
      ctx.arc(fr.ox, fr.oy, 13.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = tree.fruitType.highlight;
      ctx.beginPath();
      ctx.arc(fr.ox - 4, fr.oy - 4, 4.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#5ba66f";
      ctx.beginPath();
      ctx.ellipse(fr.ox + 3, fr.oy - 14, 6.5, 3.4, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawFaceWindow(x, y, radius, img, borderColor, emptyTint) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.closePath();

    if (img) {
      ctx.save();
      ctx.clip();
      ctx.drawImage(img, x - radius, y - radius, radius * 2, radius * 2);
      ctx.restore();
    } else {
      ctx.fillStyle = emptyTint;
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.55)";
      ctx.beginPath();
      ctx.arc(x, y - 3, radius * 0.34, 0, Math.PI * 2);
      ctx.ellipse(x, y + radius * 0.65, radius * 0.56, radius * 0.4, 0, Math.PI, 0);
      ctx.fill();
    }

    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawQueenBody(x, y, facing, ridingMode = false) {
    const gown = GOWN_STYLES[queenGownIndex];
    const walkBob = !ridingMode && queen.moving ? Math.abs(Math.sin(queen.walkPhase)) * 3.5 : 0;
    const bob = ridingMode ? 0 : Math.sin(state.time * 2.8) * 2.5 + walkBob;
    const joyHop = state.queenJoyTimer > 0 ? Math.abs(Math.sin(state.time * 12)) * 11 : 0;

    ctx.save();
    ctx.translate(x, y - joyHop);
    ctx.scale(1.5, 1.5);

    if (!ridingMode) {
      ctx.fillStyle = "rgba(8, 18, 13, 0.34)";
      ctx.beginPath();
      ctx.ellipse(0, 6, 22, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = gown.main;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (ridingMode) {
      ctx.moveTo(-10, -26 + bob);
      ctx.quadraticCurveTo(-28, -4 + bob, -22, 12 + bob);
      ctx.quadraticCurveTo(0, 18 + bob, 18, 10 + bob);
      ctx.quadraticCurveTo(16, -8 + bob, 10, -26 + bob);
    } else {
      ctx.moveTo(-11, -30 + bob);
      ctx.quadraticCurveTo(-29, -4 + bob, -25, 5 + bob);
      ctx.quadraticCurveTo(0, 11 + bob, 25, 5 + bob);
      ctx.quadraticCurveTo(29, -4 + bob, 11, -30 + bob);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = gown.light;
    ctx.beginPath();
    ctx.moveTo(-6, -28 + bob);
    ctx.lineTo(-12, 6 + bob);
    ctx.lineTo(12, 6 + bob);
    ctx.lineTo(6, -28 + bob);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = gown.sash;
    drawRoundedRect(-10, -44 + bob, 20, 18, 7);
    ctx.fill();

    ctx.fillStyle = gown.light;
    ctx.beginPath();
    ctx.arc(-13, -38 + bob, 6, 0, Math.PI * 2);
    ctx.arc(13, -38 + bob, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#7a5244";
    ctx.beginPath();
    ctx.arc(0, -59 + bob, 20, 0, Math.PI * 2);
    ctx.fill();

    drawFaceWindow(0, -59 + bob, 17, queenFaceImg, "#f7d46e", "#f9e3ee");

    ctx.save();
    ctx.translate(0, -78 + bob);
    ctx.fillStyle = "#f7cf5b";
    ctx.strokeStyle = "#d19f2e";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-12, 4);
    ctx.lineTo(-14, -9);
    ctx.lineTo(-6, -2);
    ctx.lineTo(0, -13);
    ctx.lineTo(6, -2);
    ctx.lineTo(14, -9);
    ctx.lineTo(12, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#ff7fb2";
    ctx.beginPath();
    ctx.arc(0, -4, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#85d4ff";
    ctx.beginPath();
    ctx.arc(-8, -2, 2, 0, Math.PI * 2);
    ctx.arc(8, -2, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }

  function drawKnightBody(x, y, facing, ridingMode = false) {
    const stride = !ridingMode && knight.moving ? Math.sin(knight.walkPhase) * 6 : 0;
    const bob = !ridingMode && knight.moving ? Math.abs(Math.cos(knight.walkPhase)) * 3 : 0;
    const bowLean = knight.bowTimer > 0 ? Math.sin((knight.bowTimer / 0.9) * Math.PI) * 0.28 : 0;

    ctx.save();
    ctx.translate(x, y - bob * 1.45);
    ctx.scale(1.48, 1.48);
    if (bowLean > 0) ctx.rotate(facing * bowLean);

    if (!ridingMode) {
      ctx.fillStyle = "rgba(8, 18, 13, 0.34)";
      ctx.beginPath();
      ctx.ellipse(0, 6 + bob, 19, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#8d99b3";
      drawRoundedRect(-10, -10 + stride * 0.6, 8, 14, 4);
      ctx.fill();
      drawRoundedRect(2, -10 - stride * 0.6, 8, 14, 4);
      ctx.fill();
    }

    const capeWave = (knight.moving || ridingMode) ? Math.sin(state.time * 10) * 5 : 0;
    ctx.fillStyle = "#6c9be0";
    ctx.beginPath();
    ctx.moveTo(-facing * 6, -42);
    ctx.quadraticCurveTo(-facing * (24 + capeWave), -20, -facing * (20 + capeWave), 2);
    ctx.lineTo(-facing * 2, -6);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#d9e4f2";
    ctx.strokeStyle = "#9aabbf";
    ctx.lineWidth = 2;
    drawRoundedRect(-13, -44, 26, 30, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#f4cb62";
    ctx.beginPath();
    ctx.arc(0, -31, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#c8d6ea";
    ctx.beginPath();
    ctx.arc(-14, -39, 6.5, 0, Math.PI * 2);
    ctx.arc(14, -39, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const carried = state.basket.flower + state.basket.apple + state.basket.orange + state.basket.peach;
    if (carried > 0 && !ridingMode && state.playerRole === "knight") {
      ctx.fillStyle = "#dca973";
      ctx.strokeStyle = "#a87747";
      ctx.lineWidth = 1.8;
      drawRoundedRect(facing * 10 - 8, -24, 16, 12, 4);
      ctx.fill();
      ctx.stroke();
      if (state.basket.flower > 0) {
        ctx.fillStyle = "#ff8fba";
        ctx.beginPath();
        ctx.arc(facing * 10 - 3, -26, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      if (state.basket.apple + state.basket.orange + state.basket.peach > 0) {
        ctx.fillStyle = "#ff6d78";
        ctx.beginPath();
        ctx.arc(facing * 10 + 3, -26, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.fillStyle = "#b8c7dc";
    ctx.beginPath();
    ctx.arc(0, -61, 20, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#f28db6";
    ctx.beginPath();
    ctx.ellipse(-facing * 5, -83, 12, 6, -facing * 0.35, 0, Math.PI * 2);
    ctx.fill();

    drawFaceWindow(0, -60, 16.5, knightFaceImg, "#dce8f7", "#e8eff7");

    ctx.fillStyle = "#c9d6e8";
    ctx.strokeStyle = "#94a5bd";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, -64, 18.5, Math.PI * 1.1, Math.PI * 1.9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  function drawHorseAndRiders() {
    const horseScale = 1.55;
    const bob = horse.moving ? Math.abs(Math.sin(horse.gaitPhase)) * 6 : Math.sin(state.time * 2.2) * 1.5;
    const legSwing = horse.moving ? Math.sin(horse.gaitPhase) * 12 : 0;

    ctx.save();
    ctx.translate(horse.x, horse.y);

    ctx.save();
    ctx.scale(horseScale, horseScale);

    ctx.fillStyle = "rgba(8, 18, 13, 0.34)";
    ctx.beginPath();
    ctx.ellipse(0, 8, 42, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(0, -bob / horseScale);
    ctx.scale(horse.facing, 1);

    const tailWave = Math.sin(state.time * (horse.moving ? 14 : 3)) * 6;
    ctx.fillStyle = "#f6d786";
    ctx.beginPath();
    ctx.moveTo(-34, -34);
    ctx.quadraticCurveTo(-56, -24 + tailWave, -52, -4 + tailWave);
    ctx.quadraticCurveTo(-40, -10, -32, -26);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#ebd8ca";
    drawRoundedRect(-26 + legSwing * 0.6, -16, 10, 24, 5);
    ctx.fill();
    drawRoundedRect(14 - legSwing * 0.6, -16, 10, 24, 5);
    ctx.fill();

    ctx.fillStyle = "#fff8f2";
    ctx.strokeStyle = "#e0cbbe";
    ctx.lineWidth = 2.4;
    drawRoundedRect(-36, -42, 70, 32, 16);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#f39fc2";
    drawRoundedRect(-24, -44, 44, 20, 8);
    ctx.fill();
    ctx.strokeStyle = "#f7d46e";
    ctx.lineWidth = 2.2;
    ctx.strokeRect(-22, -42, 40, 14);

    ctx.fillStyle = "#fff5ed";
    ctx.strokeStyle = "#e0cbbe";
    ctx.lineWidth = 2;
    drawRoundedRect(-28 - legSwing * 0.7, -14, 10, 24, 5);
    ctx.fill();
    ctx.stroke();
    drawRoundedRect(18 + legSwing * 0.7, -14, 10, 24, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#fff8f2";
    ctx.strokeStyle = "#e0cbbe";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(20, -34);
    ctx.quadraticCurveTo(34, -64, 42, -68);
    ctx.lineTo(54, -52);
    ctx.quadraticCurveTo(44, -30, 30, -20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#f6d786";
    ctx.beginPath();
    ctx.moveTo(18, -40);
    ctx.quadraticCurveTo(22, -64, 38, -72);
    ctx.quadraticCurveTo(30, -52, 24, -36);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#fff8f2";
    ctx.beginPath();
    ctx.ellipse(45, -58, 16, 11, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(35, -67);
    ctx.lineTo(39, -78);
    ctx.lineTo(44, -66);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#4b3856";
    ctx.beginPath();
    ctx.arc(46, -61, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255, 158, 192, 0.55)";
    ctx.beginPath();
    ctx.arc(42, -55, 3.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#f5cb62";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(54, -52);
    ctx.lineTo(14, -40);
    ctx.stroke();

    ctx.restore();
    ctx.restore();

    if (queen.riding) {
      drawQueenBody(-horse.facing * 20, -45 - bob, horse.facing, true);
    }
    if (knight.riding) {
      drawKnightBody(horse.facing * 17, -45 - bob, horse.facing, true);
    }

    ctx.restore();
  }

  function drawButterfliesAndBirds() {
    for (const b of butterflies) {
      const wing = Math.abs(Math.sin(b.wingPhase)) * 8 + 3;
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.ellipse(-4, 0, wing, 5.5, -0.3, 0, Math.PI * 2);
      ctx.ellipse(4, 0, wing, 5.5, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (const bd of birds) {
      const wingY = Math.sin(bd.flap) * 8;
      ctx.save();
      ctx.translate(bd.x, bd.y);
      ctx.strokeStyle = bd.color;
      ctx.lineWidth = 3.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-11, wingY);
      ctx.quadraticCurveTo(-5, -7, 0, 0);
      ctx.quadraticCurveTo(5, -7, 11, wingY);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawParticlesAndEmotes() {
    for (const p of state.particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    ctx.textAlign = "center";
    ctx.font = "28px sans-serif";
    for (const em of state.floatingEmotes) {
      ctx.globalAlpha = Math.max(0, em.life / em.maxLife);
      ctx.fillText(em.emoji, em.x, em.y);
    }
    ctx.restore();
  }

  function drawPromptRing() {
    const actor = getActiveActor();
    if (state.playerRole === "knight" && knight.riding && !queen.riding && dist(actor, queen) < 165) {
      const pulse = 54 + Math.sin(state.time * 5) * 7;
      ctx.save();
      ctx.strokeStyle = "rgba(255, 130, 185, 0.9)";
      ctx.lineWidth = 4;
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      ctx.ellipse(queen.x, queen.y + 6, pulse, pulse * 0.45, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (state.autoPath.length > 0) {
      const dest = state.autoPath[state.autoPath.length - 1];
      const r = 16 + Math.sin(state.time * 7) * 4;
      ctx.save();
      ctx.strokeStyle = "rgba(255, 175, 214, 0.92)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(dest.x, dest.y, r, r * 0.55, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  function render() {
    const vw = canvas.clientWidth;
    const vh = canvas.clientHeight;
    ctx.fillStyle = "#173326";
    ctx.fillRect(0, 0, vw, vh);

    ctx.save();
    ctx.translate(vw / 2, vh / 2);
    ctx.scale(state.camera.zoom, state.camera.zoom);
    ctx.translate(-state.camera.x, -state.camera.y);

    drawBackgroundAndCountryside();
    drawReallyBigCastle();
    drawRoyalThroneArea();
    drawHorseStable();
    drawPromptRing();

    const drawables = [];

    for (const f of flowers) {
      drawables.push({ y: f.y, draw: () => drawFlower(f) });
    }
    for (const t of fruitTrees) {
      drawables.push({ y: t.y, draw: () => drawFruitTree(t) });
    }
    drawables.push({ y: 1215, draw: drawFountain });
    drawables.push({ y: horse.y, draw: drawHorseAndRiders });

    if (!queen.riding) {
      drawables.push({ y: queen.y, draw: () => drawQueenBody(queen.x, queen.y, queen.facing, false) });
    }
    const showKnight = !state.liveConnected || state.playerRole === "knight" || state.knightOnline;
    if (showKnight && !knight.riding) {
      drawables.push({ y: knight.y, draw: () => drawKnightBody(knight.x, knight.y, knight.facing, false) });
    }

    drawables.sort((a, b) => a.y - b.y);
    for (const item of drawables) {
      item.draw();
    }

    drawButterfliesAndBirds();
    drawParticlesAndEmotes();

    ctx.restore();
  }

  // =========================================================
  // 14. MAIN GAME LOOP
  // =========================================================
  let lastTime = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  syncOwnerVisibility();
  updateHud();
  requestAnimationFrame(loop);