
  // =========================================================
  // 1. CONSTANTS & STORAGE KEYS
  // =========================================================
  const QUEEN_FACE_KEY = "queensGarden_queenFace";
  const QUEEN_GOWN_KEY = "queensGarden_queenGown";
  const LOCAL_PASS_KEY = "queensGarden_localOwnerPass";

  const WORLD = {
    width: 4800,
    height: 2800,
    courtyard: { x: 2400, y: 1240 },
    throne: { x: 2400, y: 860 },
    orchardCenter: { x: 960, y: 1140 },
    stableHome: { x: 1000, y: 2380 },
    flowerCenter: { x: 3840, y: 1120 },
    swanLake: { x: 3150, y: 2150 },
    picnicSpot: { x: 4220, y: 2220 }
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

  const hudFlowers = $("hudFlowers");
  const hudApples = $("hudApples");
  const hudOranges = $("hudOranges");
  const hudPeaches = $("hudPeaches");
  const hudGifts = $("hudGifts");

  const chatToggleBtn = $("chatToggleBtn");
  const chatUnreadBadge = $("chatUnreadBadge");
  const voiceCallBtn = $("voiceCallBtn");
  const knightPhotoBtn = $("knightPhotoBtn");
  const queenOwnerBtn = $("queenOwnerBtn");

  const chatPanel = $("chatPanel");
  const closeChatBtn = $("closeChatBtn");
  const chatMessages = $("chatMessages");
  const chatForm = $("chatForm");
  const chatInput = $("chatInput");
  const voiceNoteBtn = $("voiceNoteBtn");
  const remoteAudio = $("remoteAudio");

  const picnicBar = $("picnicBar");
  const btnInviteQueen = $("btnInviteQueen");
  const btnStopGuitar = $("btnStopGuitar");
  const btnLeavePicnic = $("btnLeavePicnic");
  const queenInvitePrompt = $("queenInvitePrompt");
  const acceptPicnicBtn = $("acceptPicnicBtn");
  const declinePicnicBtn = $("declinePicnicBtn");

  const zoomOutBtn = $("zoomOutBtn");
  const fullMapBtn = $("fullMapBtn");
  const zoomInBtn = $("zoomInBtn");

  const btnFruitGarden = $("btnFruitGarden");
  const btnHorseRiding = $("btnHorseRiding");
  const btnFlowerGarden = $("btnFlowerGarden");
  const btnSwanPond = $("btnSwanPond");
  const btnPicnic = $("btnPicnic");
  const btnCollect = $("btnCollect");
  const btnDance = $("btnDance");
  const btnVisitQueen = $("btnVisitQueen");

  const welcomeModal = $("welcomeModal");
  const enterKnightBtn = $("enterKnightBtn");
  const enterQueenBtn = $("enterQueenBtn");
  const welcomeKnightPreview = $("welcomeKnightPreview");
  const knightBusyMsg = $("knightBusyMsg");

  const ownerPinModal = $("ownerPinModal");
  const closePinModal = $("closePinModal");
  const pinModalTitle = $("pinModalTitle");
  const ownerPinInput = $("ownerPinInput");
  const pinErrorMsg = $("pinErrorMsg");
  const submitPinBtn = $("submitPinBtn");

  const ownerModal = $("ownerModal");
  const closeOwnerModal = $("closeOwnerModal");
  const doneOwnerBtn = $("doneOwnerBtn");
  const lockOwnerBtn = $("lockOwnerBtn");
  const downloadQueenImgBtn = $("downloadQueenImgBtn");
  const ownerQueenPreview = $("ownerQueenPreview");
  const cycleGownBtn = $("cycleGownBtn");

  const knightPhotoInput = $("knightPhotoInput");
  const queenPhotoInput = $("queenPhotoInput");

  const joystickArea = $("joystickArea");
  const joystickKnob = $("joystickKnob");

  localStorage.removeItem("queensGarden_ownerUnlocked");

  // =========================================================
  // 3. DREAMY SPRING MUSIC, CONTINUOUS GUITAR LOOP, BIRDS & CAT
  // =========================================================
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.masterFilter = null;
      this.started = false;
      this.stepIndex = 0;
      this.guitarStep = 0;
      this.guitarTimer = null;
      this.lastFootstepTime = 0;
      this.lastCatMeow = 0;
    }

    startAmbientLoop() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
          this.masterFilter = this.ctx.createBiquadFilter();
          this.masterFilter.type = "lowpass";
          this.masterFilter.frequency.value = 1550;
          this.masterFilter.connect(this.ctx.destination);
        }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      if (this.started || !this.ctx) return;
      this.started = true;
      this.runMusicLoop();
      this.runBirdLoop();
      this.runCatLoop();
    }

    playMusicNote(freq, duration, volume = 0.036, delay = 0) {
      if (!this.ctx || !this.masterFilter) return;
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(this.masterFilter);
      osc.start(now);
      osc.stop(now + duration + 0.05);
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

    runMusicLoop() {
      const lead = [
        698.46, 880.00, 1046.50, 987.77, 880.00, 698.46, 783.99, 659.25,
        587.33, 698.46, 880.00, 783.99, 698.46, 587.33, 523.25, 0,
        466.16, 587.33, 698.46, 880.00, 783.99, 698.46, 659.25, 587.33,
        523.25, 659.25, 783.99, 1046.50, 880.00, 783.99, 698.46, 0
      ];
      const harpArp = [
        [174.61, 261.63, 349.23, 440.00],
        [146.83, 220.00, 293.66, 349.23],
        [116.54, 174.61, 233.08, 293.66],
        [130.81, 196.00, 261.63, 329.63]
      ];

      const tick = () => {
        if (!knight.playingGuitar) {
          const idx = this.stepIndex % lead.length;
          const note = lead[idx];
          if (note > 0) this.playMusicNote(note, 1.05, 0.034, 0);
          if (idx % 2 === 0) {
            const chord = harpArp[Math.floor(idx / 8) % harpArp.length];
            this.playMusicNote(chord[(idx / 2) % chord.length], 1.35, 0.028, 0);
          }
          this.stepIndex++;
        }
        setTimeout(tick, 440);
      };
      tick();
    }

    startGuitarLoop() {
      this.stopGuitarLoop();
      this.startAmbientLoop();
      const chords = [
        [196.00, 246.94, 293.66, 392.00, 493.88],
        [146.83, 220.00, 293.66, 369.99, 440.00],
        [164.81, 246.94, 329.63, 392.00, 493.88],
        [130.81, 196.00, 261.63, 329.63, 392.00]
      ];
      const vocalMelody = [
        392.00, 493.88, 587.33, 523.25,
        440.00, 493.88, 587.33, 493.88,
        392.00, 440.00, 493.88, 659.25,
        587.33, 523.25, 493.88, 392.00
      ];

      const strumBar = () => {
        if (!knight.playingGuitar) {
          this.guitarTimer = null;
          return;
        }
        const b = this.guitarStep % 8;
        const chord = chords[b % chords.length];
        chord.forEach((strFreq, sIdx) => {
          this.playSfx(strFreq, 0.85, "triangle", 0.044, sIdx * 0.028);
        });
        const v1 = vocalMelody[(b * 2) % vocalMelody.length];
        const v2 = vocalMelody[(b * 2 + 1) % vocalMelody.length];
        this.playSfx(v1, 0.44, "sine", 0.068, 0.05);
        this.playSfx(v2, 0.46, "sine", 0.068, 0.50);

        this.guitarStep++;
        this.guitarTimer = setTimeout(strumBar, 950);
      };
      strumBar();
    }

    stopGuitarLoop() {
      if (this.guitarTimer) {
        clearTimeout(this.guitarTimer);
        this.guitarTimer = null;
      }
    }

    runBirdLoop() {
      const chirp = () => {
        const base = 1850 + Math.random() * 650;
        this.playSfx(base, 0.09, "sine", 0.024, 0, base * 1.18);
        this.playSfx(base * 1.25, 0.11, "sine", 0.024, 0.11, base * 1.4);
        if (Math.random() > 0.4) {
          this.playSfx(base * 1.15, 0.09, "sine", 0.018, 0.25, base * 1.02);
        }
        setTimeout(chirp, 2800 + Math.random() * 2800);
      };
      setTimeout(chirp, 1200);
    }

    playCatMeow() {
      if (!this.ctx) return;
      const now = performance.now();
      if (now - this.lastCatMeow < 1500) return;
      this.lastCatMeow = now;

      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(430, t);
      osc.frequency.exponentialRampToValueAtTime(790, t + 0.16);
      osc.frequency.exponentialRampToValueAtTime(440, t + 0.56);

      filter.type = "bandpass";
      filter.Q.value = 3.2;
      filter.frequency.setValueAtTime(920, t);
      filter.frequency.exponentialRampToValueAtTime(1950, t + 0.18);
      filter.frequency.exponentialRampToValueAtTime(860, t + 0.56);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.16, t + 0.06);
      gain.gain.linearRampToValueAtTime(0.12, t + 0.34);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.62);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.65);
    }

    runCatLoop() {
      const loopCat = () => {
        const actor = getActiveActor();
        if (dist(actor, WORLD.picnicSpot) < 1000 || Math.random() < 0.45) {
          this.playCatMeow();
        }
        setTimeout(loopCat, 5500 + Math.random() * 4500);
      };
      setTimeout(loopCat, 3000);
    }

    playFootstep(onHorse) {
      if (!this.ctx) return;
      const now = performance.now();
      const minGap = onHorse ? 230 : 300;
      if (now - this.lastFootstepTime < minGap) return;
      this.lastFootstepTime = now;
      if (onHorse) {
        this.playSfx(140, 0.08, "triangle", 0.032, 0, 90);
        this.playSfx(190, 0.07, "triangle", 0.028, 0.09, 120);
      } else {
        this.playSfx(125 + Math.random() * 25, 0.06, "sine", 0.018);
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
  // 4. PORTRAITS & SESSION OWNER LOCK
  // =========================================================
  let queenFaceImg = null;
  let queenFaceDataUrl = null;
  let knightFaceImg = null;
  let knightFaceDataUrl = null;
  let queenGownIndex = parseInt(localStorage.getItem(QUEEN_GOWN_KEY) || "0", 10) || 0;
  queenGownIndex = ((queenGownIndex % GOWN_STYLES.length) + GOWN_STYLES.length) % GOWN_STYLES.length;

  let isOwnerUnlocked = false;
  let verifiedSessionPass = "";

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

  function setPreviewElement(el, dataUrl) {
    if (!el || !dataUrl) return;
    el.innerHTML = "";
    const img = document.createElement("img");
    img.src = dataUrl;
    img.alt = "Portrait";
    el.appendChild(img);
  }

  const savedQueenFace = localStorage.getItem(QUEEN_FACE_KEY);
  if (savedQueenFace) {
    queenFaceDataUrl = savedQueenFace;
    loadImageFromDataUrl(savedQueenFace, (img) => {
      queenFaceImg = img;
    });
    setPreviewElement(ownerQueenPreview, savedQueenFace);
  } else {
    const bundledImg = new Image();
    bundledImg.onload = () => {
      if (!queenFaceImg) queenFaceImg = bundledImg;
    };
    bundledImg.src = "queen-face.jpg";
  }

  // =========================================================
  // 5. WORLD ENTITIES & SEPARATED SPRING KINGDOM (4800 x 2800)
  // =========================================================
  const defaultZoom = window.innerWidth < 640 ? 0.78 : 0.98;

  const state = {
    time: 0,
    playerRole: "knight",
    liveConnected: false,
    knightOnline: true,
    queenOnline: false,
    unreadChat: 0,
    camera: {
      x: 2400,
      y: 1240,
      zoom: defaultZoom,
      targetZoom: defaultZoom,
      fullMapView: false
    },
    keys: {},
    joystick: { active: false, dx: 0, dy: 0 },
    autoPath: [],
    autoArriveCb: null,
    particles: [],
    floatingIcons: [],
    speechBubbles: {
      queen: { text: "", timer: 0 },
      knight: { text: "", timer: 0 }
    },
    queenGifts: 0,
    queenJoyTimer: 0,
    queenDanceTimer: 0,
    knightDanceTimer: 0,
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
    speed: 300,
    facing: 1,
    walkPhase: 0,
    moving: false,
    riding: false,
    speaking: false,
    onPicnicMat: false,
    returningToThrone: false
  };

  const knight = {
    x: 2400,
    y: 1480,
    targetX: 2400,
    targetY: 1480,
    speed: 325,
    facing: 1,
    walkPhase: 0,
    moving: false,
    riding: false,
    speaking: false,
    playingGuitar: false,
    bowTimer: 0
  };

  const horse = {
    x: WORLD.stableHome.x,
    y: WORLD.stableHome.y,
    targetX: WORLD.stableHome.x,
    targetY: WORLD.stableHome.y,
    facing: 1,
    gaitPhase: 0,
    speed: 510,
    moving: false,
    returningHome: false
  };

  const obstacles = [
    { x: 2400, y: 1240, r: 128 },
    { x: 1000, y: 2040, r: 225 },
    { x: 3150, y: 2150, r: 310 }
  ];

  const grassTufts = Array.from({ length: 200 }, (_, i) => ({
    x: ((i * 541) % 4550) + 120,
    y: ((i * 683) % 1960) + 720,
    size: 0.9 + (i % 3) * 0.3
  }));

  const sakuraPetals = Array.from({ length: 56 }, (_, i) => ({
    x: 3820 + (i * 53) % 820,
    y: 1560 + (i * 67) % 820,
    vy: 28 + (i % 4) * 10,
    swayOffset: Math.random() * Math.PI * 2,
    size: 9 + (i % 3) * 3
  }));

  const FLOWER_PALETTE = [
    { name: "Rose", petal: "#ff6ea4", center: "#ffe57f" },
    { name: "Tulip", petal: "#ff946b", center: "#fff3b0" },
    { name: "Lavender", petal: "#b887ff", center: "#f7e8ff" },
    { name: "Daisy", petal: "#ffffff", center: "#ffd55c" },
    { name: "Bluebell", petal: "#73bcff", center: "#ffffff" },
    { name: "Peony", petal: "#ff8ab8", center: "#ffd6e7" }
  ];

  const flowers = [];
  (function initFlowers() {
    const seedCols = 8;
    const seedRows = 4;
    for (let r = 0; r < seedRows; r++) {
      for (let c = 0; c < seedCols; c++) {
        if (c === 3 && (r === 1 || r === 2)) continue;
        const fx = 3240 + c * 165 + ((r % 2) * 30);
        const fy = 890 + r * 135 + (Math.cos(c * 4 + r) * 12);
        const style = FLOWER_PALETTE[(r * seedCols + c) % FLOWER_PALETTE.length];
        flowers.push({
          x: fx,
          y: fy,
          style,
          picked: false,
          regrowTimer: 0,
          swayOffset: Math.random() * Math.PI * 2,
          scale: 2.0 + Math.random() * 0.35
        });
      }
    }
  })();

  const FRUIT_TYPES = [
    { key: "apple", color: "#ff5062", highlight: "#ffb2ba", leaf: "#56b85d" },
    { key: "orange", color: "#ff9833", highlight: "#ffd099", leaf: "#4ead56" },
    { key: "peach", color: "#ff8e8e", highlight: "#ffd9c9", leaf: "#61c266" }
  ];

  const fruitTrees = [];
  (function initOrchard() {
    const coords = [
      [440, 960], [800, 945], [1160, 955], [1490, 965],
      [420, 1210], [780, 1195], [1140, 1205], [1480, 1220],
      [600, 1410], [1000, 1405], [1360, 1415]
    ];
    coords.forEach(([x, y], idx) => {
      const fType = FRUIT_TYPES[idx % FRUIT_TYPES.length];
      fruitTrees.push({
        x,
        y,
        fruitType: fType,
        shakeTimer: 0,
        swayOffset: idx * 0.9,
        fruits: [
          { ox: -54, oy: -145, picked: false, regrow: 0 },
          { ox: 44, oy: -158, picked: false, regrow: 0 },
          { ox: -8, oy: -108, picked: false, regrow: 0 },
          { ox: 56, oy: -115, picked: false, regrow: 0 }
        ]
      });
      obstacles.push({ x, y: y - 8, r: 44 });
    });
  })();

  const butterflies = Array.from({ length: 24 }, (_, i) => {
    const atPicnic = i >= 18;
    const hx = atPicnic ? WORLD.picnicSpot.x : WORLD.flowerCenter.x;
    const hy = atPicnic ? WORLD.picnicSpot.y - 40 : WORLD.flowerCenter.y;
    return {
      x: hx + (Math.random() - 0.5) * 460,
      y: hy + (Math.random() - 0.5) * 260,
      homeX: hx,
      homeY: hy,
      angle: Math.random() * Math.PI * 2,
      speed: 42 + Math.random() * 32,
      color: ["#ff8ec4", "#ffe47a", "#9ce0ff", "#d4b0ff"][i % 4],
      wingPhase: Math.random() * Math.PI * 2
    };
  });

  const birds = Array.from({ length: 13 }, (_, i) => ({
    x: 200 + Math.random() * 4400,
    y: 90 + (i % 5) * 58,
    vx: (i % 2 === 0 ? 1 : -1) * (60 + Math.random() * 45),
    flap: Math.random() * Math.PI * 2,
    bodyColor: ["#ffffff", "#d9efff", "#ffe2ef", "#fff5d1"][i % 4],
    wingColor: ["#e6e0f0", "#b6dbff", "#f7bfd8", "#f2de9b"][i % 4],
    scale: 1.15 + (i % 3) * 0.2
  }));

  const clouds = Array.from({ length: 13 }, (_, i) => ({
    x: i * 380 + 40,
    y: 70 + (i % 3) * 55,
    scale: 1.35 + (i % 3) * 0.4,
    speed: 10 + (i % 4) * 3
  }));

  // =========================================================
  // 6. CHAT, VOICE NOTES & LIVE WEBRTC + SPEAKING INDICATOR
  // =========================================================
  let rtcPc = null;
  let localStream = null;
  let voiceCallActive = false;
  let mediaRecorder = null;
  let recordedChunks = [];
  let isRecordingNote = false;
  let micAnalyser = null;
  let micDataArray = null;
  let localSpeakingState = false;

  function appendChatMessage(senderRole, text, audioDataUrl = null) {
    if (!chatMessages) return;
    const item = document.createElement("div");
    item.className = `chat-msg ${senderRole === "queen" ? "queen-msg" : "knight-msg"}`;

    const senderLabel = document.createElement("span");
    senderLabel.className = "chat-sender";
    senderLabel.textContent = senderRole === "queen" ? "Queen" : "Knight";
    item.appendChild(senderLabel);

    if (text) {
      const body = document.createElement("div");
      body.textContent = text;
      item.appendChild(body);
    }

    if (audioDataUrl) {
      const audio = document.createElement("audio");
      audio.controls = true;
      audio.src = audioDataUrl;
      item.appendChild(audio);
    }

    chatMessages.appendChild(item);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    if (text) {
      state.speechBubbles[senderRole] = {
        text: text.length > 36 ? text.slice(0, 34) + "…" : text,
        timer: 4.2
      };
    }

    if (chatPanel && chatPanel.classList.contains("hidden") && senderRole !== state.playerRole) {
      state.unreadChat++;
      if (chatUnreadBadge) {
        chatUnreadBadge.textContent = String(state.unreadChat);
        chatUnreadBadge.classList.remove("hidden");
      }
    }
  }

  on(chatToggleBtn, "click", (e) => {
    e.currentTarget.blur();
    if (!chatPanel) return;
    const isHidden = chatPanel.classList.toggle("hidden");
    if (!isHidden) {
      state.unreadChat = 0;
      if (chatUnreadBadge) chatUnreadBadge.classList.add("hidden");
      if (chatInput) chatInput.focus();
    }
  });

  on(closeChatBtn, "click", () => {
    if (chatPanel) chatPanel.classList.add("hidden");
  });

  on(chatForm, "submit", (e) => {
    e.preventDefault();
    if (!chatInput) return;
    const text = chatInput.value.trim();
    if (!text) return;
    chatInput.value = "";
    if (state.liveConnected) {
      netSend({ type: "chat", text });
    } else {
      appendChatMessage(state.playerRole, text);
    }
  });

  on(voiceNoteBtn, "click", async () => {
    sound.startAmbientLoop();
    if (isRecordingNote && mediaRecorder) {
      isRecordingNote = false;
      voiceNoteBtn.classList.remove("recording");
      mediaRecorder.stop();
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      recordedChunks = [];
      mediaRecorder = new MediaRecorder(stream);
      mediaRecorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) recordedChunks.push(ev.data);
      };
      mediaRecorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(recordedChunks, { type: mediaRecorder.mimeType || "audio/webm" });
        const reader = new FileReader();
        reader.onloadend = () => {
          const dataUrl = reader.result;
          if (state.liveConnected) {
            netSend({ type: "voice_note", audioDataUrl: dataUrl });
          } else {
            appendChatMessage(state.playerRole, "", dataUrl);
          }
        };
        reader.readAsDataURL(blob);
      };
      mediaRecorder.start();
      isRecordingNote = true;
      voiceNoteBtn.classList.add("recording");
      setTimeout(() => {
        if (isRecordingNote && mediaRecorder && mediaRecorder.state === "recording") {
          voiceNoteBtn.click();
        }
      }, 9000);
    } catch {}
  });

  async function setupPeerConnection(isInitiator) {
    if (rtcPc) {
      try { rtcPc.close(); } catch {}
    }
    rtcPc = new RTCPeerConnection({
      iceServers: [{ urls: "stun:stun.l.google.com:19302" }]
    });

    if (localStream) {
      localStream.getTracks().forEach((tr) => rtcPc.addTrack(tr, localStream));
    }

    rtcPc.ontrack = (ev) => {
      if (remoteAudio && ev.streams[0]) {
        remoteAudio.srcObject = ev.streams[0];
        remoteAudio.play().catch(() => {});
      }
    };

    rtcPc.onicecandidate = (ev) => {
      if (ev.candidate) {
        netSend({ type: "rtc_signal", signal: { candidate: ev.candidate } });
      }
    };

    if (isInitiator) {
      const offer = await rtcPc.createOffer();
      await rtcPc.setLocalDescription(offer);
      netSend({ type: "rtc_signal", signal: { sdp: rtcPc.localDescription } });
    }
  }

  async function handleRtcSignal(signal) {
    if (!signal) return;
    if (signal.bye) {
      if (rtcPc) { try { rtcPc.close(); } catch {} rtcPc = null; }
      return;
    }

    if (signal.sdp) {
      if (!rtcPc) {
        await setupPeerConnection(false);
      }
      await rtcPc.setRemoteDescription(new RTCSessionDescription(signal.sdp));
      if (signal.sdp.type === "offer") {
        const answer = await rtcPc.createAnswer();
        await rtcPc.setLocalDescription(answer);
        netSend({ type: "rtc_signal", signal: { sdp: rtcPc.localDescription } });
      }
    } else if (signal.candidate && rtcPc) {
      try {
        await rtcPc.addIceCandidate(new RTCIceCandidate(signal.candidate));
      } catch {}
    }
  }

  function setLocalSpeaking(isSpeaking) {
    if (state.playerRole === "queen") queen.speaking = isSpeaking;
    else knight.speaking = isSpeaking;
    if (localSpeakingState !== isSpeaking) {
      localSpeakingState = isSpeaking;
      netSend({ type: "speaking", active: isSpeaking });
    }
  }

  function stopVoiceCall() {
    voiceCallActive = false;
    micAnalyser = null;
    micDataArray = null;
    setLocalSpeaking(false);
    if (localStream) {
      localStream.getTracks().forEach((t) => t.stop());
      localStream = null;
    }
    if (rtcPc) {
      try { rtcPc.close(); } catch {}
      rtcPc = null;
    }
    netSend({ type: "rtc_signal", signal: { bye: true } });
    if (voiceCallBtn) {
      voiceCallBtn.classList.remove("voice-live");
      voiceCallBtn.setAttribute("aria-pressed", "false");
    }
  }

  on(voiceCallBtn, "click", async (e) => {
    e.currentTarget.blur();
    sound.startAmbientLoop();
    if (voiceCallActive) {
      stopVoiceCall();
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;

    try {
      localStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      voiceCallActive = true;
      voiceCallBtn.classList.add("voice-live");
      voiceCallBtn.setAttribute("aria-pressed", "true");

      if (sound.ctx) {
        const src = sound.ctx.createMediaStreamSource(localStream);
        micAnalyser = sound.ctx.createAnalyser();
        micAnalyser.fftSize = 256;
        micDataArray = new Uint8Array(micAnalyser.frequencyBinCount);
        src.connect(micAnalyser);
      }

      setLocalSpeaking(true);
      if (state.liveConnected) {
        await setupPeerConnection(true);
      }
    } catch {}
  });

  // =========================================================
  // 7. LIVE MULTIPLAYER WEBSOCKET CLIENT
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
        verifiedSessionPass = "";
        state.playerRole = "knight";
        syncOwnerVisibility();
        if (pinErrorMsg) {
          pinErrorMsg.textContent = "Incorrect password.";
          pinErrorMsg.classList.remove("hidden");
        }
        return;
      }

      if (msg.type === "knight_busy") {
        if (knightBusyMsg) {
          knightBusyMsg.textContent = "Another Knight is currently visiting.";
          knightBusyMsg.classList.remove("hidden");
        }
        showModal(welcomeModal);
        return;
      }

      if (msg.type === "joined") {
        if (knightBusyMsg) knightBusyMsg.classList.add("hidden");
        const s = msg.state;
        state.queenOnline = s.queen.online;
        state.knightOnline = s.knight.online;
        state.queenGifts = s.queenGifts || 0;
        queenGownIndex = s.queen.gownIndex || queenGownIndex;

        queen.x = queen.targetX = s.queen.x;
        queen.y = queen.targetY = s.queen.y;
        queen.riding = s.queen.riding;
        queen.speaking = Boolean(s.queen.speaking);
        queen.onPicnicMat = Boolean(s.queen.onPicnicMat);

        knight.x = knight.targetX = s.knight.x;
        knight.y = knight.targetY = s.knight.y;
        knight.riding = s.knight.riding;
        knight.speaking = Boolean(s.knight.speaking);
        knight.playingGuitar = Boolean(s.knight.playingGuitar);
        if (knight.playingGuitar) sound.startGuitarLoop();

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
        if (voiceCallActive) {
          netSend({ type: "speaking", active: true });
          setupPeerConnection(true).catch(() => {});
        }
        updateHud();
        return;
      }

      if (msg.type === "knight_joined") {
        state.knightOnline = true;
        knight.x = knight.targetX = msg.knight.x;
        knight.y = knight.targetY = msg.knight.y;
        knight.riding = false;
        knight.playingGuitar = false;
        if (voiceCallActive) {
          setupPeerConnection(true).catch(() => {});
        }
        return;
      }

      if (msg.type === "knight_left") {
        state.knightOnline = false;
        knightFaceImg = null;
        knight.riding = false;
        knight.speaking = false;
        knight.playingGuitar = false;
        sound.stopGuitarLoop();
        if (!queen.riding && dist(horse, WORLD.stableHome) > 15) {
          horse.returningHome = true;
        }
        updateHud();
        return;
      }

      if (msg.type === "queen_online") {
        state.queenOnline = msg.online;
        if (!msg.online) {
          queen.speaking = false;
          queen.onPicnicMat = false;
        }
        return;
      }

      if (msg.type === "speaking") {
        if (msg.role === "queen") queen.speaking = msg.active;
        if (msg.role === "knight") knight.speaking = msg.active;
        return;
      }

      if (msg.type === "picnic_invite" && state.playerRole === "queen") {
        if (queenInvitePrompt && !queen.onPicnicMat) {
          queenInvitePrompt.classList.remove("hidden");
        }
        return;
      }

      if (msg.type === "picnic_state") {
        if (typeof msg.playingGuitar === "boolean" && state.playerRole !== "knight") {
          knight.playingGuitar = msg.playingGuitar;
          if (knight.playingGuitar) sound.startGuitarLoop();
          else sound.stopGuitarLoop();
        }
        if (typeof msg.queenOnMat === "boolean" && state.playerRole !== "queen") {
          queen.onPicnicMat = msg.queenOnMat;
        }
        updateHud();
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

      if (msg.type === "chat") {
        appendChatMessage(msg.sender, msg.text);
        return;
      }

      if (msg.type === "voice_note") {
        appendChatMessage(msg.sender, "", msg.audioDataUrl);
        return;
      }

      if (msg.type === "rtc_signal") {
        handleRtcSignal(msg.signal).catch(() => {});
        return;
      }

      if (msg.type === "emote_action") {
        const who = msg.role === "queen" ? queen : knight;
        if (msg.kind === "dance") {
          if (msg.role === "queen") state.queenDanceTimer = 2.0;
          else state.knightDanceTimer = 2.0;
        }
        spawnSparkles(who.x, who.y - 80, msg.color || "#ffe082", 14);
        spawnIconFloat(who.x, who.y - 215, msg.kind || "heart", msg.color || "#ff86b8");
        return;
      }

      if (msg.type === "sync") {
        if (msg.from === "knight" && state.playerRole === "queen") {
          knight.targetX = msg.knight.x;
          knight.targetY = msg.knight.y;
          knight.facing = msg.knight.facing;
          knight.moving = msg.knight.moving;
          knight.riding = msg.knight.riding;
          knight.speaking = Boolean(msg.knight.speaking);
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
          queen.speaking = Boolean(msg.queen.speaking);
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
          spawnSparkles(f.x, f.y - 24, f.style.petal, 10);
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
        spawnSparkles(queen.x, queen.y - 90, "#ff99c8", 20);
        spawnIconFloat(queen.x, queen.y - 220, "heart", "#ff74a8");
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
  // 8. OWNER LOGIN & RELIABLE HTTP PASSWORD CHECK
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
        visitLabel.textContent = state.playerRole === "queen" ? "Throne" : "Queen";
      }
    }
  }

  function openOwnerPasswordPrompt() {
    if (!ownerPinModal) return;
    if (pinErrorMsg) pinErrorMsg.classList.add("hidden");
    if (ownerPinInput) ownerPinInput.value = "";
    if (submitPinBtn) {
      submitPinBtn.disabled = false;
      submitPinBtn.textContent = "Enter as Queen";
    }

    if (location.protocol === "file:") {
      const existingLocal = localStorage.getItem(LOCAL_PASS_KEY);
      if (pinModalTitle) {
        pinModalTitle.textContent = existingLocal ? "Queen Login" : "Set Queen Password";
      }
    } else if (pinModalTitle) {
      pinModalTitle.textContent = "Queen Login";
    }

    showModal(ownerPinModal);
    setTimeout(() => { if (ownerPinInput) ownerPinInput.focus(); }, 80);
  }

  on(enterQueenBtn, "click", (e) => {
    e.currentTarget.blur();
    sound.startAmbientLoop();
    openOwnerPasswordPrompt();
  });

  on(closePinModal, "click", () => hideModal(ownerPinModal));

  function activateQueenCharacter(password, isLiveServer) {
    isOwnerUnlocked = true;
    verifiedSessionPass = password;
    state.playerRole = "queen";
    clearAutoPath();
    hideModal(ownerPinModal);
    hideModal(welcomeModal);
    syncOwnerVisibility();
    updateHud();

    state.camera.x = queen.x;
    state.camera.y = queen.y - 80;
    spawnSparkles(queen.x, queen.y - 95, "#ffe082", 16);

    if (isLiveServer) {
      connectLiveSocket("queen", password);
    }
  }

  function verifyLocally(entered) {
    const savedLocal = localStorage.getItem(LOCAL_PASS_KEY);
    if (!savedLocal) {
      localStorage.setItem(LOCAL_PASS_KEY, entered);
      activateQueenCharacter(entered, false);
    } else if (entered === savedLocal) {
      activateQueenCharacter(entered, false);
    } else if (pinErrorMsg) {
      pinErrorMsg.textContent = "Incorrect password.";
      pinErrorMsg.classList.remove("hidden");
    }
  }

  async function handlePasswordSubmit() {
    if (!ownerPinInput) return;
    const entered = ownerPinInput.value.trim();
    if (!entered) return;
    if (pinErrorMsg) pinErrorMsg.classList.add("hidden");

    if (location.protocol === "file:") {
      verifyLocally(entered);
      return;
    }

    if (submitPinBtn) {
      submitPinBtn.disabled = true;
      submitPinBtn.textContent = "Checking...";
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 35000);

    try {
      const res = await fetch("/api/verify-pin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin: entered }),
        signal: controller.signal
      });
      clearTimeout(timer);

      if (res.status === 404 || res.status === 405) {
        // Running on static preview server (like VS Code Live Server) without Node server.js
        verifyLocally(entered);
        return;
      }

      const data = await res.json();
      if (data.ok) {
        activateQueenCharacter(entered, true);
      } else if (pinErrorMsg) {
        pinErrorMsg.textContent = "Incorrect password.";
        pinErrorMsg.classList.remove("hidden");
      }
    } catch {
      clearTimeout(timer);
      if (pinErrorMsg) {
        pinErrorMsg.textContent = "Could not connect — click Enter as Queen again.";
        pinErrorMsg.classList.remove("hidden");
      }
    } finally {
      if (submitPinBtn) {
        submitPinBtn.disabled = false;
        submitPinBtn.textContent = "Enter as Queen";
      }
    }
  }

  on(submitPinBtn, "click", handlePasswordSubmit);
  on(ownerPinInput, "keydown", (e) => {
    if (e.key === "Enter") handlePasswordSubmit();
  });

  on(lockOwnerBtn, "click", () => {
    isOwnerUnlocked = false;
    verifiedSessionPass = "";
    state.playerRole = "knight";
    hideModal(ownerModal);
    syncOwnerVisibility();
    connectLiveSocket("knight");
  });

  on(downloadQueenImgBtn, "click", () => {
    if (!queenFaceDataUrl) return;
    const a = document.createElement("a");
    a.href = queenFaceDataUrl;
    a.download = "queen-face.jpg";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  });

  // =========================================================
  // 9. ZOOM & UI HELPERS
  // =========================================================
  function getFitMapZoom() {
    const vw = canvas.clientWidth || window.innerWidth;
    const vh = canvas.clientHeight || window.innerHeight;
    return Math.max(0.14, Math.min(vw / WORLD.width, vh / WORLD.height) * 0.96);
  }

  function setTargetZoom(nextZoom) {
    const minZ = Math.min(0.25, getFitMapZoom());
    const maxZ = 1.65;
    state.camera.targetZoom = Math.max(minZ, Math.min(maxZ, nextZoom));
    state.camera.fullMapView = state.camera.targetZoom <= getFitMapZoom() * 1.06;
    if (fullMapBtn) fullMapBtn.classList.toggle("active", state.camera.fullMapView);
  }

  on(zoomOutBtn, "click", (e) => {
    e.currentTarget.blur();
    sound.startAmbientLoop();
    setTargetZoom(state.camera.targetZoom * 0.78);
  });

  on(zoomInBtn, "click", (e) => {
    e.currentTarget.blur();
    sound.startAmbientLoop();
    setTargetZoom(state.camera.targetZoom * 1.25);
  });

  on(fullMapBtn, "click", (e) => {
    e.currentTarget.blur();
    sound.startAmbientLoop();
    if (state.camera.fullMapView) {
      setTargetZoom(window.innerWidth < 640 ? 0.78 : 0.98);
    } else {
      setTargetZoom(getFitMapZoom());
    }
  });

  function setBasketCount(el, num) {
    if (!el) return;
    const b = el.querySelector("b");
    if (b) b.textContent = String(num);
  }

  function isKnightOnPicnicMat() {
    return dist(knight, WORLD.picnicSpot) < 340 && !knight.riding;
  }

  function updateHud() {
    setBasketCount(hudFlowers, state.basket.flower);
    setBasketCount(hudApples, state.basket.apple);
    setBasketCount(hudOranges, state.basket.orange);
    setBasketCount(hudPeaches, state.basket.peach);
    setBasketCount(hudGifts, state.queenGifts);

    if (btnHorseRiding) {
      const isRider = state.playerRole === "queen" ? queen.riding : knight.riding;
      btnHorseRiding.classList.toggle("riding-active", isRider);
      const labelEl = btnHorseRiding.querySelector(".ctrl-label");
      if (labelEl) {
        if (state.playerRole === "queen") {
          labelEl.textContent = queen.riding ? "Dismount" : "Horse";
        } else if (!knight.riding) {
          labelEl.textContent = "Horse";
        } else if (!queen.riding && dist(horse, queen) < 200) {
          labelEl.textContent = "Together";
        } else {
          labelEl.textContent = "Dismount";
        }
      }
    }

    // Strict role visibility:
    // Invite Queen & Stop Guitar ONLY for Knight; Leave Mat ONLY for Queen!
    const showInvite = state.playerRole === "knight" && isKnightOnPicnicMat() && !queen.onPicnicMat;
    const showStop = state.playerRole === "knight" && knight.playingGuitar;
    const showLeave = state.playerRole === "queen" && queen.onPicnicMat;

    if (btnInviteQueen) btnInviteQueen.classList.toggle("hidden", !showInvite);
    if (btnStopGuitar) btnStopGuitar.classList.toggle("hidden", !showStop);
    if (btnLeavePicnic) btnLeavePicnic.classList.toggle("hidden", !showLeave);
    if (picnicBar) picnicBar.classList.toggle("hidden", !showInvite && !showStop && !showLeave);
  }

  function spawnSparkles(x, y, color = "#ffd966", count = 12) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 40 + Math.random() * 90;
      state.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 28,
        life: 0.8 + Math.random() * 0.4,
        maxLife: 1.2,
        size: 5 + Math.random() * 5,
        color,
        kind: "sparkle"
      });
    }
  }

  function spawnIconFloat(x, y, kind = "heart", color = "#ff85b8") {
    state.floatingIcons.push({
      x,
      y,
      vy: -44,
      life: 1.5,
      maxLife: 1.5,
      kind,
      color
    });
  }

  function dist(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  // =========================================================
  // 10. PICNIC MAT INVITE, GUITAR LOOP & LEAVE CONTROLS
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

  function startKnightGuitarLoop() {
    if (knight.riding) dismountHorse();
    clearAutoPath();
    knight.playingGuitar = true;
    knight.x = knight.targetX = WORLD.picnicSpot.x - 135;
    knight.y = knight.targetY = WORLD.picnicSpot.y + 85;
    knight.facing = 1;
    knight.moving = false;
    sound.startGuitarLoop();
    sound.playCatMeow();
    spawnSparkles(knight.x, knight.y - 60, "#ff9ed2", 16);
    netSend({ type: "picnic_state", playingGuitar: true });
    sendMoveUpdate();
    updateHud();
  }

  function stopKnightGuitarLoop() {
    if (!knight.playingGuitar) return;
    knight.playingGuitar = false;
    sound.stopGuitarLoop();
    netSend({ type: "picnic_state", playingGuitar: false });
    updateHud();
  }

  function seatQueenOnPicnicMat() {
    if (queen.riding) {
      queen.riding = false;
      horse.returningHome = true;
    }
    clearAutoPath();
    queen.onPicnicMat = true;
    queen.returningToThrone = false;
    queen.x = queen.targetX = WORLD.picnicSpot.x + 125;
    queen.y = queen.targetY = WORLD.picnicSpot.y + 80;
    queen.facing = -1;
    queen.moving = false;
    sound.playGiftSparkle();
    spawnSparkles(queen.x, queen.y - 70, "#ffb3d6", 18);
    netSend({ type: "picnic_state", queenOnMat: true });
    sendMoveUpdate();
    updateHud();
  }

  function queenLeavePicnicMat() {
    queen.onPicnicMat = false;
    if (!state.liveConnected) {
      queen.returningToThrone = true;
    } else {
      queen.x = WORLD.picnicSpot.x - 360;
      queen.y = WORLD.picnicSpot.y + 110;
      netSend({ type: "picnic_state", queenOnMat: false });
      sendMoveUpdate();
    }
    updateHud();
  }

  on(btnInviteQueen, "click", (e) => {
    e.currentTarget.blur();
    sound.startAmbientLoop();
    if (state.liveConnected && state.queenOnline) {
      netSend({ type: "picnic_invite" });
      spawnIconFloat(knight.x, knight.y - 220, "heart", "#ff7eb3");
    } else {
      seatQueenOnPicnicMat();
    }
  });

  on(btnStopGuitar, "click", (e) => {
    e.currentTarget.blur();
    stopKnightGuitarLoop();
  });

  on(btnLeavePicnic, "click", (e) => {
    e.currentTarget.blur();
    queenLeavePicnicMat();
  });

  on(acceptPicnicBtn, "click", () => {
    if (queenInvitePrompt) queenInvitePrompt.classList.add("hidden");
    seatQueenOnPicnicMat();
  });

  on(declinePicnicBtn, "click", () => {
    if (queenInvitePrompt) queenInvitePrompt.classList.add("hidden");
  });

  function mountHorse() {
    if (state.playerRole === "knight" && knight.playingGuitar) return;
    if (state.playerRole === "queen" && queen.onPicnicMat) return;
    horse.returningHome = false;
    if (state.playerRole === "queen") {
      queen.riding = true;
      queen.returningToThrone = false;
      queen.x = horse.x;
      queen.y = horse.y;
      sound.playHorseWhinny();
      spawnSparkles(horse.x, horse.y - 70, "#ff9ecb", 14);
    } else {
      knight.riding = true;
      knight.x = horse.x;
      knight.y = horse.y;
      sound.playHorseWhinny();
      spawnSparkles(horse.x, horse.y - 70, "#ffe084", 14);
    }
    sendMoveUpdate();
    updateHud();
  }

  function queenJoinRide() {
    horse.returningHome = false;
    queen.riding = true;
    queen.onPicnicMat = false;
    queen.returningToThrone = false;
    queen.x = horse.x;
    queen.y = horse.y;
    sound.playGiftSparkle();
    spawnSparkles(horse.x, horse.y - 90, "#ff9ecb", 18);
    spawnIconFloat(horse.x, horse.y - 210, "heart", "#ff7eb3");
    sendMoveUpdate();
    updateHud();
  }

  function dismountHorse() {
    if (state.playerRole === "queen") {
      queen.riding = false;
      queen.x = horse.x + 85;
      queen.y = horse.y + 24;
      if (!knight.riding) horse.returningHome = true;
      spawnSparkles(horse.x, horse.y - 45, "#ffd6eb", 10);
      sendMoveUpdate();
      updateHud();
      return;
    }

    const wasQueenRiding = queen.riding;
    knight.riding = false;
    knight.x = horse.x - 90;
    knight.y = horse.y + 30;
    knight.facing = 1;
    horse.returningHome = true;

    if (wasQueenRiding) {
      queen.riding = false;
      queen.x = horse.x + 85;
      queen.y = horse.y + 20;
      if (!state.queenOnline) queen.returningToThrone = true;
    }
    spawnSparkles(horse.x, horse.y - 45, "#dceeff", 10);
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
      spawnIconFloat(queen.x, queen.y - 210, "star", "#ffd966");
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
      spawnSparkles(queen.x, queen.y - 90, "#ff99c8", 20);
      spawnIconFloat(queen.x, queen.y - 215, "heart", "#ff74a8");
    }
    updateHud();
    return true;
  }

  function collectOrInteract() {
    sound.startAmbientLoop();
    const actor = getActiveActor();
    const isQueenPlayer = state.playerRole === "queen";

    if (dist(actor, WORLD.picnicSpot) < 340) {
      if (isQueenPlayer) {
        if (!queen.onPicnicMat) seatQueenOnPicnicMat();
      } else {
        if (!knight.playingGuitar) startKnightGuitarLoop();
      }
      return;
    }

    if (!isQueenPlayer && dist(actor, queen) < 200 && !queen.riding) {
      if (knight.riding) {
        queenJoinRide();
        return;
      }
      offerGiftsToQueen();
      return;
    }

    if (dist(actor, WORLD.swanLake) < 420) {
      sound.playPickFlower();
      spawnSparkles(WORLD.swanLake.x, WORLD.swanLake.y - 20, "#bce8ff", 16);
      spawnIconFloat(WORLD.swanLake.x, WORLD.swanLake.y - 80, "heart", "#8ad8ff");
      netSend({ type: "emote_action", kind: "heart", color: "#8ad8ff" });
      return;
    }

    const flower = findNearestFlower(actor.x, actor.y, 165);
    if (flower) {
      flower.picked = true;
      flower.regrowTimer = 12;
      state.basket.flower += 1;
      sound.playPickFlower();
      spawnSparkles(flower.x, flower.y - 28, flower.style.petal, 14);
      spawnIconFloat(actor.x, actor.y - 200, "flower", flower.style.petal);
      netSend({ type: "pick_flower", index: flowers.indexOf(flower) });
      updateHud();
      return;
    }

    const tree = findNearestFruitTree(actor.x, actor.y, 205);
    if (tree) {
      const fruitIdx = tree.fruits.findIndex((f) => !f.picked);
      if (fruitIdx !== -1) {
        const ripe = tree.fruits[fruitIdx];
        ripe.picked = true;
        ripe.regrow = 14;
        tree.shakeTimer = 0.5;
        state.basket[tree.fruitType.key] += 1;
        sound.playPickFruit();
        spawnSparkles(tree.x + ripe.ox, tree.y + ripe.oy, tree.fruitType.color, 14);
        spawnIconFloat(actor.x, actor.y - 205, "star", tree.fruitType.color);
        netSend({ type: "pick_fruit", treeIdx: fruitTrees.indexOf(tree), fruitIdx });
        updateHud();
      }
    }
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

  function canWalkNow() {
    if (state.playerRole === "knight" && knight.playingGuitar) return false;
    if (state.playerRole === "queen" && queen.onPicnicMat) return false;
    return true;
  }

  on(btnFruitGarden, "click", (e) => {
    e.currentTarget.blur();
    sound.startAmbientLoop();
    if (!canWalkNow()) return;
    const actor = getActiveActor();
    const searchFrom = actor.x < 1720 ? actor : WORLD.orchardCenter;
    const targetTree = findNearestFruitTree(searchFrom.x, searchFrom.y, 1600);
    const dest = targetTree
      ? { x: targetTree.x, y: targetTree.y + 92 }
      : { x: WORLD.orchardCenter.x, y: WORLD.orchardCenter.y };

    const waypoints = [];
    if (actor.x > 1800) {
      waypoints.push({ x: 2150, y: 1180 });
      waypoints.push({ x: 1680, y: 1180 });
    }
    waypoints.push(dest);
    setAutoWaypoints(waypoints);
  });

  on(btnHorseRiding, "click", (e) => {
    e.currentTarget.blur();
    sound.startAmbientLoop();
    if (!canWalkNow()) return;
    if (state.playerRole === "queen") {
      if (!queen.riding) {
        if (dist(queen, horse) < 160) mountHorse();
        else {
          const waypoints = [];
          if (queen.x > 1800) waypoints.push({ x: 1680, y: 2040 });
          waypoints.push({ x: horse.x, y: horse.y });
          setAutoWaypoints(waypoints, () => mountHorse());
        }
      } else {
        dismountHorse();
      }
      return;
    }

    if (!knight.riding) {
      if (dist(knight, horse) < 160) mountHorse();
      else {
        const waypoints = [];
        if (knight.x > 1800) waypoints.push({ x: 1680, y: 2040 });
        waypoints.push({ x: horse.x, y: horse.y });
        setAutoWaypoints(waypoints, () => mountHorse());
      }
    } else if (!queen.riding && dist(horse, queen) < 200) {
      queenJoinRide();
    } else {
      dismountHorse();
    }
  });

  on(btnFlowerGarden, "click", (e) => {
    e.currentTarget.blur();
    sound.startAmbientLoop();
    if (!canWalkNow()) return;
    const actor = getActiveActor();
    const searchFrom = actor.x > 3080 ? actor : WORLD.flowerCenter;
    const targetFlower = findNearestFlower(searchFrom.x, searchFrom.y, 1600);
    const dest = targetFlower
      ? { x: targetFlower.x, y: targetFlower.y + 42 }
      : { x: WORLD.flowerCenter.x, y: WORLD.flowerCenter.y };

    const waypoints = [];
    if (actor.x < 3050) {
      waypoints.push({ x: 2640, y: 1180 });
      waypoints.push({ x: 3120, y: 1180 });
    }
    waypoints.push(dest);
    setAutoWaypoints(waypoints);
  });

  on(btnSwanPond, "click", (e) => {
    e.currentTarget.blur();
    sound.startAmbientLoop();
    if (!canWalkNow()) return;
    const waypoints = [];
    const actor = getActiveActor();
    if (actor.y > 1900 && actor.x > 3500) {
      waypoints.push({ x: 3780, y: 1700 });
    }
    waypoints.push({ x: 2880, y: 1760 });
    setAutoWaypoints(waypoints);
  });

  on(btnPicnic, "click", (e) => {
    e.currentTarget.blur();
    sound.startAmbientLoop();
    if (!canWalkNow()) return;
    const waypoints = [];
    const actor = getActiveActor();
    if (actor.x < 3750) {
      waypoints.push({ x: 2400, y: 1680 });
      waypoints.push({ x: 3820, y: 1960 });
    }
    waypoints.push({ x: WORLD.picnicSpot.x - 40, y: WORLD.picnicSpot.y + 85 });
    setAutoWaypoints(waypoints, () => sound.playCatMeow());
  });

  on(btnCollect, "click", (e) => {
    e.currentTarget.blur();
    collectOrInteract();
  });

  on(btnDance, "click", (e) => {
    e.currentTarget.blur();
    sound.startAmbientLoop();
    if (!canWalkNow()) return;
    sound.playGiftSparkle();
    const who = state.playerRole === "queen" ? queen : knight;
    if (state.playerRole === "queen") state.queenDanceTimer = 2.2;
    else state.knightDanceTimer = 2.2;
    spawnSparkles(who.x, who.y - 80, "#ff9ed2", 18);
    spawnIconFloat(who.x, who.y - 210, "note", "#f072ad");
    netSend({ type: "emote_action", kind: "dance", color: "#f072ad" });
  });

  on(btnVisitQueen, "click", (e) => {
    e.currentTarget.blur();
    sound.startAmbientLoop();
    if (!canWalkNow()) return;
    if (state.playerRole === "queen") {
      setAutoWalk(WORLD.throne.x, WORLD.throne.y);
      return;
    }

    if (queen.riding) {
      setAutoWalk(WORLD.throne.x, WORLD.throne.y + 100);
      return;
    }

    const actor = getActiveActor();
    const waypoints = [];
    if (actor.y > 1280 && Math.abs(actor.x - 2400) < 260) {
      waypoints.push({ x: 2210, y: 1220 });
    }
    waypoints.push({ x: queen.x, y: queen.y + 105 });

    setAutoWaypoints(waypoints, () => {
      if (knight.riding) queenJoinRide();
      else offerGiftsToQueen();
    });
  });

  // =========================================================
  // 11. KEYBOARD, TOUCH/CURSOR WALK, PINCH & WHEEL ZOOM
  // =========================================================
  window.addEventListener("keydown", (e) => {
    if (document.activeElement === ownerPinInput || document.activeElement === chatInput) return;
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
    if (!canWalkNow()) return;
    const w = screenToWorld(clientX, clientY);
    const clampedX = Math.max(120, Math.min(WORLD.width - 120, w.x));
    const clampedY = Math.max(690, Math.min(WORLD.height - 95, w.y));

    if (allowQuickInteract) {
      if (state.playerRole === "knight" && dist(w, queen) < 105 && !queen.riding) {
        setAutoWalk(queen.x, queen.y + 105, () => {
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
    sound.startAmbientLoop();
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
    if (state.joystick.active) clearAutoPath();
  }

  on(joystickArea, "pointerdown", (e) => {
    e.stopPropagation();
    sound.startAmbientLoop();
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
  // 12. MODALS & PHOTO UPLOAD HANDLERS
  // =========================================================
  on(enterKnightBtn, "click", (e) => {
    e.currentTarget.blur();
    sound.startAmbientLoop();
    state.playerRole = "knight";
    hideModal(welcomeModal);
    syncOwnerVisibility();
    connectLiveSocket("knight");
  });

  on(knightPhotoBtn, "click", (e) => {
    e.currentTarget.blur();
    sound.startAmbientLoop();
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
      setPreviewElement(welcomeKnightPreview, dataUrl);
      if (state.playerRole === "knight") {
        netSend({ type: "knight_photo", dataUrl });
      }
    });
    e.target.value = "";
  });

  on(queenOwnerBtn, "click", (e) => {
    e.currentTarget.blur();
    if (!isOwnerUnlocked) return;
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
      setPreviewElement(ownerQueenPreview, dataUrl);
      if (state.playerRole === "queen") {
        netSend({ type: "queen_photo", dataUrl });
      }
      spawnSparkles(queen.x, queen.y - 95, "#ffe082", 16);
    });
    e.target.value = "";
  });

  on(cycleGownBtn, "click", () => {
    if (!isOwnerUnlocked) return;
    queenGownIndex = (queenGownIndex + 1) % GOWN_STYLES.length;
    localStorage.setItem(QUEEN_GOWN_KEY, String(queenGownIndex));
    netSend({ type: "queen_gown", index: queenGownIndex });
    spawnSparkles(queen.x, queen.y - 60, GOWN_STYLES[queenGownIndex].main, 14);
  });

  // =========================================================
  // 13. SIMULATION UPDATE
  // =========================================================
  function moveWithCollisions(entity, dx, dy, steerAroundTarget = null) {
    entity.x += dx;
    entity.y += dy;

    entity.x = Math.max(120, Math.min(WORLD.width - 120, entity.x));
    entity.y = Math.max(680, Math.min(WORLD.height - 95, entity.y));

    if (entity.x > 1620 && entity.x < 3180 && entity.y < 710) {
      entity.y = 710;
    }

    const isRider = state.playerRole === "queen" ? queen.riding : knight.riding;
    const actorR = isRider ? 48 : 34;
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

    if (knight.playingGuitar && Math.random() < 0.065) {
      spawnIconFloat(knight.x + (Math.random() - 0.5) * 40, knight.y - 210, "note", "#f072ad");
    }
    if (queen.onPicnicMat && knight.playingGuitar && Math.random() < 0.045) {
      spawnIconFloat(queen.x + (Math.random() - 0.5) * 40, queen.y - 210, "heart", "#ff7eb3");
    }

    if (voiceCallActive) {
      if (micAnalyser && micDataArray) {
        micAnalyser.getByteFrequencyData(micDataArray);
        let sum = 0;
        for (let i = 0; i < micDataArray.length; i++) sum += micDataArray[i];
        const avg = sum / micDataArray.length;
        setLocalSpeaking(avg > 3 || voiceCallActive);
      } else {
        setLocalSpeaking(true);
      }
    }

    for (const cl of clouds) {
      cl.x += cl.speed * dt;
      if (cl.x > WORLD.width + 260) cl.x = -260;
    }

    for (const sp of sakuraPetals) {
      sp.y += sp.vy * dt;
      sp.x += Math.sin(state.time * 1.8 + sp.swayOffset) * 24 * dt;
      if (sp.y > 2450) {
        sp.y = 1560;
        sp.x = 3820 + Math.random() * 820;
      }
    }

    for (const b of butterflies) {
      b.wingPhase += dt * 16;
      b.angle += (Math.random() - 0.5) * dt * 3.5;
      b.x += Math.cos(b.angle) * b.speed * dt;
      b.y += Math.sin(b.angle) * b.speed * dt;
      if (Math.hypot(b.x - b.homeX, b.y - b.homeY) > 440) {
        b.angle = Math.atan2(b.homeY - b.y, b.homeX - b.x);
      }
    }

    for (const bd of birds) {
      bd.flap += dt * 9;
      bd.x += bd.vx * dt;
      bd.y += Math.sin(state.time * 1.5 + bd.x * 0.005) * 14 * dt;
      if (bd.x > WORLD.width + 140) bd.x = -140;
      if (bd.x < -140) bd.x = WORLD.width + 140;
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
    if (canWalkNow() && document.activeElement !== ownerPinInput && document.activeElement !== chatInput) {
      if (state.keys["w"] || state.keys["arrowup"]) iy -= 1;
      if (state.keys["s"] || state.keys["arrowdown"]) iy += 1;
      if (state.keys["a"] || state.keys["arrowleft"]) ix -= 1;
      if (state.keys["d"] || state.keys["arrowright"]) ix += 1;
    }

    if (canWalkNow() && state.joystick.active) {
      ix += state.joystick.dx;
      iy += state.joystick.dy;
    }

    const active = getActiveActor();
    let mag = Math.hypot(ix, iy);
    let currentTarget = null;

    if (mag > 0.05) {
      ix /= mag;
      iy /= mag;
    } else if (canWalkNow() && state.autoPath.length > 0) {
      currentTarget = state.autoPath[0];
      const dx = currentTarget.x - active.x;
      const dy = currentTarget.y - active.y;
      const d = Math.hypot(dx, dy);
      if (d < 24) {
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

    const isMoving = canWalkNow() && mag > 0.05;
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
            x: horse.x - horse.facing * 48,
            y: horse.y + 16,
            vx: -horse.facing * 32 + (Math.random() - 0.5) * 20,
            vy: -16 - Math.random() * 18,
            life: 0.48,
            maxLife: 0.48,
            size: 9 + Math.random() * 5,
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
        const trotSpd = 290;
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
    } else if (state.playerRole === "knight" && queen.returningToThrone && !queen.riding && !queen.onPicnicMat) {
      const dx = WORLD.throne.x - queen.x;
      const dy = WORLD.throne.y - queen.y;
      const d = Math.hypot(dx, dy);
      if (d < 10) {
        queen.x = WORLD.throne.x;
        queen.y = WORLD.throne.y;
        queen.returningToThrone = false;
        queen.facing = 1;
      } else {
        const spd = 230;
        queen.x += (dx / d) * spd * dt;
        queen.y += (dy / d) * spd * dt;
        if (Math.abs(dx) > 4) queen.facing = dx > 0 ? 1 : -1;
      }
    }

    if (knight.bowTimer > 0) knight.bowTimer = Math.max(0, knight.bowTimer - dt);
    if (state.queenJoyTimer > 0) state.queenJoyTimer = Math.max(0, state.queenJoyTimer - dt);
    if (state.queenDanceTimer > 0) state.queenDanceTimer = Math.max(0, state.queenDanceTimer - dt);
    if (state.knightDanceTimer > 0) state.knightDanceTimer = Math.max(0, state.knightDanceTimer - dt);
    if (state.speechBubbles.queen.timer > 0) state.speechBubbles.queen.timer = Math.max(0, state.speechBubbles.queen.timer - dt);
    if (state.speechBubbles.knight.timer > 0) state.speechBubbles.knight.timer = Math.max(0, state.speechBubbles.knight.timer - dt);

    updateHud();

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) state.particles.splice(i, 1);
    }
    for (let i = state.floatingIcons.length - 1; i >= 0; i--) {
      const ic = state.floatingIcons[i];
      ic.y += ic.vy * dt;
      ic.life -= dt;
      if (ic.life <= 0) state.floatingIcons.splice(i, 1);
    }

    state.camera.zoom += (state.camera.targetZoom - state.camera.zoom) * Math.min(1, dt * 8.5);

    const vw = canvas.clientWidth;
    const vh = canvas.clientHeight;
    const halfW = (vw / 2) / state.camera.zoom;
    const halfH = (vh / 2) / state.camera.zoom;

    let desiredCamX = (knight.playingGuitar || queen.onPicnicMat) && dist(active, WORLD.picnicSpot) < 380
      ? WORLD.picnicSpot.x
      : active.x;
    let desiredCamY = (knight.playingGuitar || queen.onPicnicMat) && dist(active, WORLD.picnicSpot) < 380
      ? WORLD.picnicSpot.y - 20
      : active.y - 80;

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
  // 14. 2D CARTOON RENDERER (SEPARATE FENCED ZONES + BIGGGG)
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

  function drawBackgroundAndSky() {
    const grassGrad = ctx.createLinearGradient(0, 360, 0, WORLD.height);
    grassGrad.addColorStop(0, "#83d977");
    grassGrad.addColorStop(0.5, "#67c468");
    grassGrad.addColorStop(1, "#51ad56");
    ctx.fillStyle = grassGrad;
    ctx.fillRect(0, 0, WORLD.width, WORLD.height);

    const skyGrad = ctx.createLinearGradient(0, 0, 0, 480);
    skyGrad.addColorStop(0, "#9fdcff");
    skyGrad.addColorStop(0.6, "#d7f2ff");
    skyGrad.addColorStop(1, "#fff8e8");
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, WORLD.width, 485);

    ctx.save();
    const sunX = 3950;
    const sunY = 145;
    const sunHalo = ctx.createRadialGradient(sunX, sunY, 30, sunX, sunY, 220);
    sunHalo.addColorStop(0, "rgba(255, 244, 150, 0.96)");
    sunHalo.addColorStop(0.45, "rgba(255, 232, 130, 0.42)");
    sunHalo.addColorStop(1, "rgba(255, 232, 130, 0)");
    ctx.fillStyle = sunHalo;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 220, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffe875";
    ctx.beginPath();
    ctx.arc(sunX, sunY, 68, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = "#9ae084";
    ctx.beginPath();
    ctx.moveTo(0, 470);
    ctx.quadraticCurveTo(700, 310, 1450, 435);
    ctx.quadraticCurveTo(2400, 270, 3350, 430);
    ctx.quadraticCurveTo(4100, 315, WORLD.width, 445);
    ctx.lineTo(WORLD.width, 570);
    ctx.lineTo(0, 570);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#81d275";
    ctx.beginPath();
    ctx.moveTo(0, 515);
    ctx.quadraticCurveTo(1100, 405, 2200, 500);
    ctx.quadraticCurveTo(3300, 395, 4350, 495);
    ctx.lineTo(WORLD.width, 510);
    ctx.lineTo(WORLD.width, 620);
    ctx.lineTo(0, 620);
    ctx.closePath();
    ctx.fill();

    for (const cl of clouds) {
      ctx.save();
      ctx.translate(cl.x, cl.y);
      ctx.scale(cl.scale, cl.scale);
      ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
      ctx.beginPath();
      ctx.arc(0, 0, 36, 0, Math.PI * 2);
      ctx.arc(36, -12, 42, 0, Math.PI * 2);
      ctx.arc(78, 2, 32, 0, Math.PI * 2);
      ctx.arc(-36, 8, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (const bd of birds) {
      drawDetailedBird(bd);
    }

    ctx.strokeStyle = "#5bb55c";
    ctx.lineWidth = 3.5;
    ctx.lineCap = "round";
    for (const gt of grassTufts) {
      ctx.beginPath();
      ctx.moveTo(gt.x, gt.y);
      ctx.lineTo(gt.x - 6 * gt.size, gt.y - 12 * gt.size);
      ctx.moveTo(gt.x, gt.y);
      ctx.lineTo(gt.x + 1, gt.y - 14 * gt.size);
      ctx.moveTo(gt.x, gt.y);
      ctx.lineTo(gt.x + 7 * gt.size, gt.y - 11 * gt.size);
      ctx.stroke();
    }

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#e6d2be";
    ctx.lineWidth = 120;

    ctx.beginPath();
    ctx.moveTo(2400, 740);
    ctx.lineTo(2400, 2380);
    ctx.moveTo(2400, 1180);
    ctx.lineTo(960, 1180);
    ctx.moveTo(2400, 1180);
    ctx.lineTo(3840, 1180);
    ctx.moveTo(2400, 2040);
    ctx.lineTo(1680, 2040);
    ctx.moveTo(2400, 1680);
    ctx.lineTo(3660, 1680);
    ctx.quadraticCurveTo(3800, 1700, 3820, 1960);
    ctx.lineTo(4220, 2220);
    ctx.moveTo(2880, 1680);
    ctx.lineTo(2880, 1810);
    ctx.stroke();

    ctx.strokeStyle = "#fbf1e6";
    ctx.lineWidth = 82;
    ctx.beginPath();
    ctx.moveTo(2400, 740);
    ctx.lineTo(2400, 2380);
    ctx.moveTo(2400, 1180);
    ctx.lineTo(960, 1180);
    ctx.moveTo(2400, 1180);
    ctx.lineTo(3840, 1180);
    ctx.moveTo(2400, 2040);
    ctx.lineTo(1680, 2040);
    ctx.moveTo(2400, 1680);
    ctx.lineTo(3660, 1680);
    ctx.quadraticCurveTo(3800, 1700, 3820, 1960);
    ctx.lineTo(4220, 2220);
    ctx.moveTo(2880, 1680);
    ctx.lineTo(2880, 1810);
    ctx.stroke();

    ctx.fillStyle = "#f4e6d6";
    ctx.beginPath();
    ctx.arc(2400, 1240, 250, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#d9c4b0";
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.restore();

    drawProperOrchardEnclosure();
    drawProperFlowerGardenEnclosure();
    drawProperBarnEnclosure();
    drawHugeSwanLake();
    drawProperPicnicEnclosure();

    const borderTrees = [
      [120, 620, "#63be65"], [140, 1620, "#f9c5d9"], [140, 2580, "#63be65"],
      [4680, 640, "#f9c5d9"], [4680, 1520, "#63be65"], [4660, 2600, "#63be65"]
    ];
    for (const [tx, ty, col] of borderTrees) {
      drawSwayingSpringTree(tx, ty, col);
    }
  }

  function drawDetailedBird(bd) {
    ctx.save();
    ctx.translate(bd.x, bd.y);
    const dir = bd.vx >= 0 ? 1 : -1;
    ctx.scale(dir * bd.scale, bd.scale);
    const wingBeat = Math.sin(bd.flap) * 14;

    ctx.fillStyle = bd.wingColor;
    ctx.beginPath();
    ctx.moveTo(-2, -3);
    ctx.quadraticCurveTo(-14, -18 + wingBeat, -22, -6 + wingBeat * 0.7);
    ctx.quadraticCurveTo(-10, -2, -2, 0);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = bd.wingColor;
    ctx.beginPath();
    ctx.moveTo(-14, 1);
    ctx.lineTo(-27, -5);
    ctx.lineTo(-24, 5);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = bd.bodyColor;
    ctx.beginPath();
    ctx.ellipse(0, 2, 16, 9, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(13, -3, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffae52";
    ctx.beginPath();
    ctx.moveTo(19, -4);
    ctx.lineTo(26, -1);
    ctx.lineTo(19, 1);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#4b3856";
    ctx.beginPath();
    ctx.arc(15, -4, 1.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = bd.wingColor;
    ctx.beginPath();
    ctx.moveTo(2, 0);
    ctx.quadraticCurveTo(-8, -22 - wingBeat, -16, -8 - wingBeat * 0.6);
    ctx.quadraticCurveTo(-4, 4, 2, 3);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  function drawSwayingSpringTree(x, y, canopyColor) {
    const sway = Math.sin(state.time * 1.4 + x * 0.01) * 7;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = "rgba(32, 74, 34, 0.22)";
    ctx.beginPath();
    ctx.ellipse(0, 12, 74, 26, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#a37452";
    drawRoundedRect(-20, -104, 40, 114, 12);
    ctx.fill();

    ctx.translate(sway, 0);
    ctx.fillStyle = canopyColor;
    ctx.beginPath();
    ctx.arc(0, -150, 84, 0, Math.PI * 2);
    ctx.arc(-58, -112, 60, 0, Math.PI * 2);
    ctx.arc(58, -112, 60, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawCuteFencePerimeter(x, y, w, h, gateSide, gatePos, postColor, railColor, flowerDots = false) {
    ctx.save();
    ctx.strokeStyle = railColor;
    ctx.lineWidth = 10;
    ctx.lineJoin = "round";

    const gapHalf = 135;
    ctx.beginPath();
    if (gateSide === "right") {
      ctx.moveTo(x + w, gatePos - gapHalf);
      ctx.lineTo(x + w, y);
      ctx.lineTo(x, y);
      ctx.lineTo(x, y + h);
      ctx.lineTo(x + w, y + h);
      ctx.lineTo(x + w, gatePos + gapHalf);
    } else if (gateSide === "left") {
      ctx.moveTo(x, gatePos - gapHalf);
      ctx.lineTo(x, y);
      ctx.lineTo(x + w, y);
      ctx.lineTo(x + w, y + h);
      ctx.lineTo(x, y + h);
      ctx.lineTo(x, gatePos + gapHalf);
    }
    ctx.stroke();

    const drawPost = (px, py) => {
      ctx.fillStyle = postColor;
      ctx.strokeStyle = "rgba(110, 80, 95, 0.25)";
      ctx.lineWidth = 2.5;
      drawRoundedRect(px - 10, py - 24, 20, 32, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffe587";
      ctx.beginPath();
      ctx.arc(px, py - 26, 6, 0, Math.PI * 2);
      ctx.fill();
      if (flowerDots) {
        ctx.fillStyle = "#ff85b5";
        ctx.beginPath();
        ctx.arc(px - 7, py - 8, 5, 0, Math.PI * 2);
        ctx.arc(px + 7, py - 5, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    for (let px = x; px <= x + w; px += 180) {
      drawPost(px, y);
      drawPost(px, y + h);
    }
    for (let py = y + 160; py < y + h; py += 160) {
      if (!(gateSide === "left" && Math.abs(py - gatePos) < gapHalf + 20)) drawPost(x, py);
      if (!(gateSide === "right" && Math.abs(py - gatePos) < gapHalf + 20)) drawPost(x + w, py);
    }
    ctx.restore();
  }

  function drawOrnateArchGate(x, y, pillarColor, archColor, crestColor, labelText) {
    ctx.save();
    ctx.translate(x, y);

    for (const py of [-135, 135]) {
      ctx.fillStyle = pillarColor;
      ctx.strokeStyle = "#cdb8a6";
      ctx.lineWidth = 4;
      drawRoundedRect(-22, py - 84, 44, 92, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = crestColor;
      ctx.beginPath();
      ctx.arc(0, py - 92, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.strokeStyle = archColor;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(0, -215);
    ctx.quadraticCurveTo(-45, -275, 0, -275);
    ctx.quadraticCurveTo(45, -275, 0, -215);
    ctx.stroke();

    ctx.fillStyle = "#fffaf4";
    ctx.strokeStyle = crestColor;
    ctx.lineWidth = 4;
    drawRoundedRect(-90, -265, 180, 44, 15);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#4b3856";
    ctx.font = "bold 18px Quicksand, Nunito, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(labelText, 0, -243);
    ctx.restore();
  }

  function drawProperOrchardEnclosure() {
    ctx.save();
    ctx.fillStyle = "#70cb6c";
    drawRoundedRect(240, 780, 1440, 720, 56);
    ctx.fill();
    ctx.restore();

    drawCuteFencePerimeter(240, 780, 1440, 720, "right", 1180, "#f5ebe0", "#c48d64", false);
    drawOrnateArchGate(1680, 1180, "#f5ebe0", "#b8825a", "#f2b25c", "Fruit Orchard");
  }

  function drawProperBarnEnclosure() {
    ctx.save();
    ctx.fillStyle = "#6ec86b";
    drawRoundedRect(300, 1740, 1380, 820, 56);
    ctx.fill();
    ctx.restore();

    drawCuteFencePerimeter(300, 1740, 1380, 820, "right", 2040, "#fff5eb", "#d9a97e", false);
    drawOrnateArchGate(1680, 2040, "#fff5eb", "#d9a97e", "#f5cf64", "Royal Stables");
  }

  function drawProperFlowerGardenEnclosure() {
    ctx.save();
    ctx.fillStyle = "#76d474";
    drawRoundedRect(3120, 780, 1440, 680, 56);
    ctx.fill();
    ctx.restore();

    drawCuteFencePerimeter(3120, 780, 1440, 680, "left", 1180, "#ffffff", "#f5b8d4", true);
    drawOrnateArchGate(3120, 1180, "#fff8f4", "#f29bc2", "#f5cf6b", "Flower Garden");
  }

  function drawProperPicnicEnclosure() {
    ctx.save();
    ctx.fillStyle = "#79d677";
    drawRoundedRect(3820, 1720, 840, 920, 56);
    ctx.fill();
    ctx.restore();

    drawCuteFencePerimeter(3820, 1720, 840, 920, "left", 1980, "#fff7fb", "#f6a9ca", true);
    drawOrnateArchGate(3820, 1980, "#fff7fb", "#f6a9ca", "#ffb3d0", "Sakura Picnic");
  }

  function drawHugeSwanLake() {
    const lx = WORLD.swanLake.x;
    const ly = WORLD.swanLake.y;
    ctx.save();
    ctx.translate(lx, ly);

    ctx.fillStyle = "#efe0d0";
    ctx.strokeStyle = "#d5c0ad";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.ellipse(0, 0, 535, 345, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "#fff9f5";
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.ellipse(0, 0, 555, 362, 0, -Math.PI * 0.52, Math.PI * 1.24);
    ctx.stroke();

    const waterGrad = ctx.createRadialGradient(-60, -40, 40, 0, 0, 500);
    waterGrad.addColorStop(0, "#a6ecff");
    waterGrad.addColorStop(0.7, "#6bc7f0");
    waterGrad.addColorStop(1, "#4aa8d8");
    ctx.fillStyle = waterGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, 495, 310, 0, 0, Math.PI * 2);
    ctx.fill();

    const rip = (state.time * 32) % 90;
    ctx.strokeStyle = `rgba(255, 255, 255, ${0.5 - rip / 180})`;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 180 + rip, 105 + rip * 0.5, 0, 0, Math.PI * 2);
    ctx.stroke();

    const pads = [[-295, -80], [310, 75], [-245, 145], [275, -115], [40, 195]];
    for (const [px, py] of pads) {
      ctx.fillStyle = "#52b36b";
      ctx.beginPath();
      ctx.arc(px, py, 26, 0.3, Math.PI * 2 - 0.3);
      ctx.lineTo(px, py);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#ffa8ce";
      ctx.beginPath();
      ctx.arc(px + 4, py - 5, 11, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "#d19d72";
    ctx.strokeStyle = "#a37048";
    ctx.lineWidth = 4.5;
    drawRoundedRect(-350, -370, 165, 92, 14);
    ctx.fill();
    ctx.stroke();

    drawBigDetailedSwan(Math.sin(state.time * 0.6) * 85 - 110, -25, 1);
    drawBigDetailedSwan(Math.cos(state.time * 0.55) * 80 + 135, 55, -1);

    const bankFlowers = 30;
    for (let i = 0; i < bankFlowers; i++) {
      const a = (Math.PI * 2 * i) / bankFlowers;
      if (a > -Math.PI * 0.78 && a < -Math.PI * 0.52) continue;
      if (a > Math.PI * 1.22 && a < Math.PI * 1.48) continue;
      const fx = Math.cos(a) * 572;
      const fy = Math.sin(a) * 378;
      const pal = FLOWER_PALETTE[i % FLOWER_PALETTE.length];
      ctx.fillStyle = "#48a65a";
      ctx.beginPath();
      ctx.arc(fx, fy + 6, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = pal.petal;
      for (let p = 0; p < 5; p++) {
        const pa = (Math.PI * 2 * p) / 5;
        ctx.beginPath();
        ctx.arc(fx + Math.cos(pa) * 10, fy - 4 + Math.sin(pa) * 10, 7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = pal.center;
      ctx.beginPath();
      ctx.arc(fx, fy - 4, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawBigDetailedSwan(x, y, dir) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir * 2.1, 2.1);

    ctx.strokeStyle = "rgba(255,255,255,0.6)";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, 12, 34, 11, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#dce6f2";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(0, 2, 28, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-22, 0);
    ctx.lineTo(-36, -12);
    ctx.lineTo(-28, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#f7faff";
    ctx.beginPath();
    ctx.ellipse(-4, -2, 19, 10, -0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 7.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(16, -2);
    ctx.bezierCurveTo(30, -14, 24, -30, 17, -34);
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(17, -34, 7.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ff9d42";
    ctx.beginPath();
    ctx.moveTo(22, -36);
    ctx.lineTo(32, -33);
    ctx.lineTo(22, -30);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#4b3856";
    ctx.beginPath();
    ctx.arc(19, -35.5, 1.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // BIGGGGGGGGGGG PICNIC MAT + FRUIT BASKET + RICH RED VELVET CAKE + BOUQUET + CUTE CAT
  function drawSakuraPicnicMat() {
    const px = WORLD.picnicSpot.x;
    const py = WORLD.picnicSpot.y;

    ctx.save();
    ctx.translate(px, py);

    ctx.fillStyle = "rgba(32, 74, 34, 0.22)";
    ctx.beginPath();
    ctx.ellipse(0, 88, 330, 140, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#fff9fc";
    ctx.strokeStyle = "#f29ec4";
    ctx.lineWidth = 10;
    drawRoundedRect(-310, -80, 620, 320, 38);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "rgba(247, 168, 203, 0.36)";
    for (let x = -286; x < 286; x += 68) {
      for (let y = -60; y < 220; y += 56) {
        if ((Math.floor((x + 286) / 68) + Math.floor((y + 60) / 56)) % 2 === 0) {
          ctx.fillRect(x, y, 60, 48);
        }
      }
    }

    // Big Fruit Basket
    ctx.fillStyle = "#d9a268";
    ctx.strokeStyle = "#a3703d";
    ctx.lineWidth = 4;
    drawRoundedRect(-235, 145, 98, 64, 16);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-186, 145, 34, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = "#ff5566";
    ctx.beginPath(); ctx.arc(-208, 140, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ff9d3b";
    ctx.beginPath(); ctx.arc(-186, 132, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ff8fa3";
    ctx.beginPath(); ctx.arc(-162, 142, 14, 0, Math.PI * 2); ctx.fill();

    // Rich RED 3-Tiered Cake with Cream Frosting!
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.ellipse(0, 188, 64, 24, 0, 0, Math.PI * 2); ctx.fill();
    // Tier 1 (Deep Red)
    ctx.fillStyle = "#d92b48";
    ctx.strokeStyle = "#b01c35";
    ctx.lineWidth = 2.5;
    drawRoundedRect(-46, 150, 92, 36, 12);
    ctx.fill();
    ctx.stroke();
    // Cream Trim 1
    ctx.fillStyle = "#fff8f4";
    drawRoundedRect(-46, 148, 92, 8, 4);
    ctx.fill();
    // Tier 2 (Vibrant Red)
    ctx.fillStyle = "#e63956";
    drawRoundedRect(-33, 120, 66, 32, 10);
    ctx.fill();
    ctx.stroke();
    // Cream Trim 2
    ctx.fillStyle = "#fff8f4";
    drawRoundedRect(-33, 118, 66, 7, 4);
    ctx.fill();
    // Tier 3 (Bright Strawberry Red)
    ctx.fillStyle = "#f24966";
    drawRoundedRect(-21, 94, 42, 26, 9);
    ctx.fill();
    ctx.stroke();
    // Top Cream & Red Berry
    ctx.fillStyle = "#fff8f4";
    drawRoundedRect(-21, 92, 42, 7, 4);
    ctx.fill();
    ctx.fillStyle = "#c71633";
    ctx.beginPath(); ctx.arc(0, 86, 8.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#52b36b";
    ctx.beginPath(); ctx.ellipse(4, 78, 5, 2.5, 0.4, 0, Math.PI * 2); ctx.fill();

    // Big Bouquet of Flowers
    ctx.save();
    ctx.translate(150, 168);
    ctx.fillStyle = "#fce0ee";
    ctx.beginPath();
    ctx.moveTo(-24, 38);
    ctx.lineTo(-34, -18);
    ctx.lineTo(24, -18);
    ctx.lineTo(12, 38);
    ctx.closePath();
    ctx.fill();
    const bCols = ["#ff6ba5", "#ffd65c", "#b890ff", "#ff9270", "#7ac9ff"];
    bCols.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(-22 + i * 11, -22 - (i % 2) * 12, 12, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    drawPicnicCat(242, 186);

    ctx.restore();
  }

  function drawGiantSakuraTree() {
    const px = WORLD.picnicSpot.x;
    const py = WORLD.picnicSpot.y - 108;
    const treeSway = Math.sin(state.time * 1.25) * 14;

    ctx.save();
    ctx.translate(px, py);

    ctx.fillStyle = "#7a5246";
    ctx.beginPath();
    ctx.moveTo(-66, 36);
    ctx.quadraticCurveTo(-42, -195, -48, -365);
    ctx.lineTo(48, -365);
    ctx.quadraticCurveTo(42, -195, 70, 36);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#7a5246";
    ctx.lineWidth = 30;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-24, -325);
    ctx.quadraticCurveTo(-165, -395, -245, -455);
    ctx.moveTo(24, -325);
    ctx.quadraticCurveTo(165, -395, 245, -455);
    ctx.stroke();

    ctx.translate(treeSway, 0);
    ctx.fillStyle = "#ffaccf";
    ctx.beginPath();
    ctx.arc(0, -495, 250, 0, Math.PI * 2);
    ctx.arc(-215, -395, 180, 0, Math.PI * 2);
    ctx.arc(215, -395, 180, 0, Math.PI * 2);
    ctx.arc(-115, -580, 165, 0, Math.PI * 2);
    ctx.arc(120, -580, 165, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffd6e8";
    ctx.beginPath();
    ctx.arc(-65, -545, 140, 0, Math.PI * 2);
    ctx.arc(135, -450, 125, 0, Math.PI * 2);
    ctx.arc(-170, -420, 112, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    for (const sp of sakuraPetals) {
      ctx.save();
      ctx.translate(sp.x, sp.y);
      ctx.rotate(state.time * 2 + sp.swayOffset);
      ctx.fillStyle = "rgba(255, 186, 214, 0.92)";
      ctx.beginPath();
      ctx.ellipse(0, 0, sp.size, sp.size * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawPicnicCat(x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1.45, 1.45);
    const tailWag = Math.sin(state.time * 4.2) * 9;
    const blink = Math.sin(state.time * 1.4) > 0.94;

    ctx.strokeStyle = "#f7c488";
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(12, 6);
    ctx.quadraticCurveTo(32, -4 + tailWag, 28, -18 + tailWag);
    ctx.stroke();

    ctx.fillStyle = "#ffd8a8";
    ctx.strokeStyle = "#d99f62";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 18, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, -24, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-13, -34);
    ctx.lineTo(-16, -48);
    ctx.lineTo(-4, -38);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(13, -34);
    ctx.lineTo(16, -48);
    ctx.lineTo(4, -38);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#4b3856";
    if (blink) {
      ctx.fillRect(-7, -26, 4, 1.5);
      ctx.fillRect(3, -26, 4, 1.5);
    } else {
      ctx.beginPath();
      ctx.arc(-5, -26, 2.3, 0, Math.PI * 2);
      ctx.arc(5, -26, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#ff85a8";
    ctx.beginPath();
    ctx.arc(0, -21, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawReallyBigCastle() {
    ctx.save();
    const cx = 2400;
    const baseY = 685;

    ctx.fillStyle = "rgba(32, 74, 34, 0.24)";
    ctx.beginPath();
    ctx.ellipse(cx, baseY + 20, 760, 62, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#f6e7ef";
    ctx.strokeStyle = "#d9bed0";
    ctx.lineWidth = 4.5;
    drawRoundedRect(cx - 680, baseY - 240, 1360, 240, 16);
    ctx.fill();
    ctx.stroke();

    for (let bx = cx - 640; bx <= cx + 600; bx += 52) {
      ctx.fillStyle = "#f9edf3";
      drawRoundedRect(bx, baseY - 264, 30, 28, 5);
      ctx.fill();
      ctx.stroke();
    }

    drawCastleTurret(cx - 650, baseY, 134, 370, "#a6d2ff", 125);
    drawCastleTurret(cx + 650, baseY, 134, 370, "#a6d2ff", 125);

    ctx.fillStyle = "#faeff4";
    ctx.strokeStyle = "#dbc0d1";
    ctx.lineWidth = 4.5;
    drawRoundedRect(cx - 500, baseY - 340, 1000, 340, 18);
    ctx.fill();
    ctx.stroke();

    drawCastleTurret(cx - 470, baseY, 128, 445, "#cbb7ff", 135);
    drawCastleTurret(cx + 470, baseY, 128, 445, "#cbb7ff", 135);

    drawCastleTurret(cx - 275, baseY, 122, 510, "#f29bc1", 142);
    drawCastleTurret(cx + 275, baseY, 122, 510, "#f29bc1", 142);

    ctx.fillStyle = "#fff5f9";
    ctx.strokeStyle = "#dcc0d0";
    ctx.lineWidth = 5;
    drawRoundedRect(cx - 195, baseY - 460, 390, 460, 18);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#ef90ba";
    ctx.beginPath();
    ctx.moveTo(cx - 216, baseY - 455);
    ctx.lineTo(cx, baseY - 675);
    ctx.lineTo(cx + 216, baseY - 455);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#d4739f";
    ctx.lineWidth = 4.5;
    ctx.stroke();

    const wave = Math.sin(state.time * 4) * 9;
    ctx.strokeStyle = "#f4ca64";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(cx, baseY - 675);
    ctx.lineTo(cx, baseY - 735);
    ctx.stroke();

    ctx.fillStyle = "#ffd76e";
    ctx.beginPath();
    ctx.moveTo(cx, baseY - 732);
    ctx.quadraticCurveTo(cx + 42, baseY - 740 + wave, cx + 82, baseY - 716 - wave * 0.5);
    ctx.lineTo(cx + 66, baseY - 702);
    ctx.lineTo(cx + 82, baseY - 686 - wave * 0.5);
    ctx.quadraticCurveTo(cx + 42, baseY - 698 + wave, cx, baseY - 692);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#c4e6ff";
    ctx.strokeStyle = "#f0c969";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, baseY - 335, 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    for (const wx of [cx - 375, cx - 115, cx + 115, cx + 375, cx - 565, cx + 565]) {
      ctx.fillStyle = "#bce2ff";
      ctx.strokeStyle = "#e6c373";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(wx, baseY - 205, 24, Math.PI, 0);
      ctx.lineTo(wx + 24, baseY - 135);
      ctx.lineTo(wx - 24, baseY - 135);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    ctx.fillStyle = "#b78365";
    ctx.strokeStyle = "#f2cf72";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx, baseY - 102, 68, Math.PI, 0);
    ctx.lineTo(cx + 68, baseY);
    ctx.lineTo(cx - 68, baseY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx, baseY - 170);
    ctx.lineTo(cx, baseY);
    ctx.stroke();

    ctx.save();
    const bannerY = baseY - 230;
    ctx.fillStyle = "#fff8ee";
    ctx.strokeStyle = "#ecc25d";
    ctx.lineWidth = 5;
    drawRoundedRect(cx - 178, bannerY - 29, 356, 58, 16);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#6d3b69";
    ctx.font = "bold 30px Georgia, 'Times New Roman', serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("Sima Queendom", cx, bannerY + 1);
    ctx.restore();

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
    ctx.arc(x, baseY - height + 78, 18, Math.PI, 0);
    ctx.lineTo(x + 18, baseY - height + 122);
    ctx.lineTo(x - 18, baseY - height + 122);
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

    ctx.fillStyle = "#f7d46d";
    ctx.beginPath();
    ctx.arc(x, baseY - height - roofHeight - 6, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawRoyalThroneArea() {
    const tx = WORLD.throne.x;
    const ty = WORLD.throne.y;
    ctx.save();

    ctx.fillStyle = "#eb82ae";
    drawRoundedRect(tx - 68, 700, 136, 225, 16);
    ctx.fill();
    ctx.strokeStyle = "#f7d574";
    ctx.lineWidth = 5;
    ctx.strokeRect(tx - 58, 705, 116, 212);

    ctx.fillStyle = "#fff7f2";
    ctx.strokeStyle = "#ebd1de";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(tx, ty + 14, 186, 80, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    for (const px of [tx - 145, tx + 145]) {
      ctx.fillStyle = "#fdf4f8";
      ctx.strokeStyle = "#e3c8d8";
      ctx.lineWidth = 3.5;
      drawRoundedRect(px - 15, ty - 122, 30, 122, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ff9bc5";
      ctx.beginPath();
      ctx.arc(px, ty - 134, 24, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "#f6ce67";
    ctx.strokeStyle = "#cfa03b";
    ctx.lineWidth = 4;
    drawRoundedRect(tx - 46, ty - 136, 92, 116, 24);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#e26d9f";
    drawRoundedRect(tx - 33, ty - 120, 66, 78, 18);
    ctx.fill();

    ctx.fillStyle = "#f6ce67";
    drawRoundedRect(tx - 52, ty - 46, 104, 28, 10);
    ctx.fill();
    ctx.stroke();

    if (state.queenGifts > 0) {
      ctx.fillStyle = "#d9a97b";
      ctx.beginPath();
      ctx.ellipse(tx + 90, ty + 20, 28, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ff8fb9";
      ctx.beginPath();
      ctx.arc(tx + 82, ty + 8, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ff6d7a";
      ctx.beginPath();
      ctx.arc(tx + 98, ty + 10, 9, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawHorseStable() {
    const sx = 1000;
    const sy = 2080;
    ctx.save();
    ctx.translate(sx, sy);

    ctx.fillStyle = "#f4d47c";
    ctx.strokeStyle = "#d3ad52";
    ctx.lineWidth = 5;
    drawRoundedRect(-440, 150, 132, 78, 14);
    ctx.fill();
    ctx.stroke();
    drawRoundedRect(-385, 86, 115, 70, 14);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#fff1e2";
    ctx.strokeStyle = "#cca17d";
    ctx.lineWidth = 7;
    drawRoundedRect(-310, -235, 620, 325, 22);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#8a624a";
    drawRoundedRect(-110, -145, 220, 235, 22);
    ctx.fill();

    ctx.fillStyle = "#f0a2bf";
    ctx.beginPath();
    ctx.moveTo(-360, -220);
    ctx.lineTo(0, -435);
    ctx.lineTo(360, -220);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#d481a0";
    ctx.stroke();

    ctx.fillStyle = "#bde4ff";
    ctx.strokeStyle = "#f5cf64";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, -285, 40, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "#f5cf64";
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(0, -184, 24, Math.PI * 0.2, Math.PI * 0.8, true);
    ctx.stroke();

    ctx.restore();
  }

  function drawFountain() {
    const fx = 2400;
    const fy = 1240;
    ctx.save();
    ctx.translate(fx, fy);

    ctx.fillStyle = "#f9f1ed";
    ctx.strokeStyle = "#d7c3cf";
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.ellipse(0, 14, 126, 74, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#9fdcf9";
    ctx.beginPath();
    ctx.ellipse(0, 10, 104, 56, 0, 0, Math.PI * 2);
    ctx.fill();

    const rip = (state.time * 32) % 62;
    ctx.strokeStyle = `rgba(255,255,255,${1 - rip / 62})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 10, 26 + rip, (26 + rip) * 0.55, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "#fff7f5";
    ctx.strokeStyle = "#d9c5d1";
    ctx.lineWidth = 4.5;
    drawRoundedRect(-22, -88, 44, 96, 12);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(0, -64, 54, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "rgba(225, 247, 255, 0.92)";
    ctx.lineWidth = 5;
    for (let i = -1; i <= 1; i += 2) {
      const arcShift = Math.sin(state.time * 6 + i) * 6;
      ctx.beginPath();
      ctx.moveTo(0, -98);
      ctx.quadraticCurveTo(i * 42, -135 + arcShift, i * 68, 8);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawFlower(f) {
    ctx.save();
    ctx.translate(f.x, f.y);
    const sway = Math.sin(state.time * 2.4 + f.swayOffset) * 5.5;

    if (f.picked) {
      ctx.fillStyle = "#4fa16c";
      ctx.beginPath();
      ctx.ellipse(-7, -5, 10, 5.5, -0.5, 0, Math.PI * 2);
      ctx.ellipse(7, -5, 10, 5.5, 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    ctx.scale(f.scale, f.scale);

    ctx.fillStyle = "#3f9c5d";
    ctx.beginPath();
    ctx.ellipse(-9, 2, 10, 5, -0.4, 0, Math.PI * 2);
    ctx.ellipse(9, 2, 10, 5, 0.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#44ad66";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.quadraticCurveTo(sway * 0.5, -12, sway, -24);
    ctx.stroke();

    ctx.translate(sway, -26);
    ctx.fillStyle = f.style.petal;
    for (let i = 0; i < 5; i++) {
      const a = (Math.PI * 2 * i) / 5;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 8.5, Math.sin(a) * 8.5, 7, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = f.style.center;
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawFruitTree(tree) {
    ctx.save();
    const windSway = Math.sin(state.time * 1.6 + tree.swayOffset) * 7;
    const shake = tree.shakeTimer > 0 ? Math.sin(tree.shakeTimer * 45) * 7 : 0;
    ctx.translate(tree.x, tree.y);

    ctx.fillStyle = "rgba(32, 74, 34, 0.24)";
    ctx.beginPath();
    ctx.ellipse(0, 14, 96, 32, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#9c6d4a";
    drawRoundedRect(-24, -112, 48, 122, 14);
    ctx.fill();

    ctx.translate(windSway + shake, 0);
    ctx.fillStyle = tree.fruitType.leaf;
    ctx.beginPath();
    ctx.arc(0, -165, 98, 0, Math.PI * 2);
    ctx.arc(-68, -122, 70, 0, Math.PI * 2);
    ctx.arc(68, -122, 70, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
    ctx.beginPath();
    ctx.arc(-26, -195, 54, 0, Math.PI * 2);
    ctx.fill();

    for (const fr of tree.fruits) {
      if (fr.picked) continue;
      ctx.fillStyle = tree.fruitType.color;
      ctx.beginPath();
      ctx.arc(fr.ox, fr.oy, 17, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = tree.fruitType.highlight;
      ctx.beginPath();
      ctx.arc(fr.ox - 5, fr.oy - 5, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#4fa363";
      ctx.beginPath();
      ctx.ellipse(fr.ox + 4, fr.oy - 18, 8, 4, 0.4, 0, Math.PI * 2);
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
      ctx.fillStyle = "rgba(255,255,255,0.58)";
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

  function drawSpeakingIndicator(x, y) {
    ctx.save();
    ctx.translate(x, y);
    const pulse = 1 + Math.sin(state.time * 9) * 0.08;
    ctx.scale(pulse, pulse);

    ctx.fillStyle = "rgba(255, 250, 246, 0.96)";
    ctx.strokeStyle = "#62d48f";
    ctx.lineWidth = 3;
    drawRoundedRect(-48, -18, 96, 32, 16);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#268f51";
    for (let i = -2; i <= 2; i++) {
      const h = 6 + Math.abs(Math.sin(state.time * 12 + i * 1.1)) * 12;
      drawRoundedRect(i * 10 - 2.5, -2 - h / 2, 5, h, 2.5);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawSpeechBubble(x, y, text) {
    if (!text) return;
    ctx.save();
    ctx.font = "bold 17px Quicksand, Nunito, sans-serif";
    const tw = Math.min(280, ctx.measureText(text).width + 30);
    const bx = x - tw / 2;
    const by = y - 280;
    ctx.fillStyle = "rgba(255, 251, 247, 0.96)";
    ctx.strokeStyle = "#e8b4cf";
    ctx.lineWidth = 2.8;
    drawRoundedRect(bx, by, tw, 38, 16);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#4b3856";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, x, by + 19);
    ctx.restore();
  }

  function drawQueenBody(x, y, facing, ridingMode = false, sittingMode = false) {
    const gown = GOWN_STYLES[queenGownIndex];
    const walkBob = (!ridingMode && !sittingMode && queen.moving) ? Math.abs(Math.sin(queen.walkPhase)) * 4 : 0;
    const musicSway = sittingMode ? Math.sin(state.time * (knight.playingGuitar ? 4.2 : 2.2)) * (knight.playingGuitar ? 0.16 : 0.05) : 0;
    const danceSway = state.queenDanceTimer > 0 ? Math.sin(state.time * 16) * 0.16 : 0;
    const danceHop = state.queenDanceTimer > 0 ? Math.abs(Math.sin(state.time * 12)) * 14 : 0;
    const bob = (ridingMode || sittingMode) ? 0 : Math.sin(state.time * 2.8) * 2.5 + walkBob;
    const joyHop = state.queenJoyTimer > 0 ? Math.abs(Math.sin(state.time * 12)) * 14 : 0;
    const sitOffset = sittingMode ? 24 : 0;

    ctx.save();
    ctx.translate(x, y + sitOffset - joyHop - danceHop);
    if (musicSway) ctx.rotate(musicSway);
    else if (danceSway) ctx.rotate(danceSway);
    ctx.scale(2.5, 2.5);

    if (!ridingMode && !sittingMode) {
      ctx.fillStyle = "rgba(32, 74, 34, 0.24)";
      ctx.beginPath();
      ctx.ellipse(0, 7, 26, 9, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    const capeWave = Math.sin(state.time * 4) * 3;
    ctx.fillStyle = gown.sash;
    ctx.beginPath();
    ctx.moveTo(-12, -44 + bob);
    ctx.quadraticCurveTo(-30, -10 + bob, -28 + capeWave, 10 + bob);
    ctx.lineTo(28 + capeWave, 10 + bob);
    ctx.quadraticCurveTo(30, -10 + bob, 12, -44 + bob);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = gown.main;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (ridingMode || sittingMode) {
      ctx.moveTo(-12, -28 + bob);
      ctx.quadraticCurveTo(-34, -2 + bob, -28, 12 + bob);
      ctx.quadraticCurveTo(0, 18 + bob, 28, 12 + bob);
      ctx.quadraticCurveTo(34, -2 + bob, 12, -28 + bob);
    } else {
      ctx.moveTo(-11, -30 + bob);
      ctx.quadraticCurveTo(-34, -4 + bob, -28, 7 + bob);
      ctx.quadraticCurveTo(0, 14 + bob, 28, 7 + bob);
      ctx.quadraticCurveTo(34, -4 + bob, 11, -30 + bob);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = gown.light;
    ctx.beginPath();
    ctx.moveTo(-6, -30 + bob);
    ctx.lineTo(-14, 8 + bob);
    ctx.lineTo(14, 8 + bob);
    ctx.lineTo(6, -30 + bob);
    ctx.closePath();
    ctx.fill();

    const armSwing = (!ridingMode && !sittingMode && queen.moving)
      ? Math.sin(queen.walkPhase) * 3
      : (sittingMode && knight.playingGuitar ? Math.sin(state.time * 4.2) * 3.5 : 0);
    ctx.strokeStyle = "#ffe6dc";
    ctx.lineWidth = 4.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-14, -39 + bob);
    ctx.lineTo(-20, -24 + bob + armSwing);
    ctx.moveTo(14, -39 + bob);
    ctx.lineTo(20, -24 + bob - armSwing);
    ctx.stroke();

    ctx.fillStyle = gown.sash;
    drawRoundedRect(-11, -47 + bob, 22, 19, 7);
    ctx.fill();
    ctx.fillStyle = gown.trim;
    drawRoundedRect(-11, -31 + bob, 22, 4, 2);
    ctx.fill();

    ctx.fillStyle = gown.light;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(-15, -41 + bob, 6.5, 0, Math.PI * 2);
    ctx.arc(15, -41 + bob, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#6e473b";
    ctx.beginPath();
    ctx.arc(0, -62 + bob, 20.5, 0, Math.PI * 2);
    ctx.fill();

    drawFaceWindow(0, -62 + bob, 17, queenFaceImg, "#f7d46e", "#f9e3ee");

    ctx.save();
    ctx.translate(0, -82 + bob);
    ctx.fillStyle = "#f7cf5b";
    ctx.strokeStyle = "#d19f2e";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-13, 4);
    ctx.lineTo(-15, -10);
    ctx.lineTo(-6, -2);
    ctx.lineTo(0, -15);
    ctx.lineTo(6, -2);
    ctx.lineTo(15, -10);
    ctx.lineTo(13, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#ff7fb2";
    ctx.beginPath(); ctx.arc(0, -4, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#85d4ff";
    ctx.beginPath();
    ctx.arc(-8, -2, 2, 0, Math.PI * 2);
    ctx.arc(8, -2, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.restore();

    if (queen.speaking && !ridingMode) {
      drawSpeakingIndicator(x, y - 270);
    }
  }

  function drawKnightBody(x, y, facing, ridingMode = false, guitarMode = false) {
    const stride = (!ridingMode && !guitarMode && knight.moving) ? Math.sin(knight.walkPhase) * 7 : 0;
    const bob = (!ridingMode && !guitarMode && knight.moving) ? Math.abs(Math.cos(knight.walkPhase)) * 3.5 : 0;
    const bowLean = knight.bowTimer > 0 ? Math.sin((knight.bowTimer / 0.9) * Math.PI) * 0.28 : 0;
    const danceSway = state.knightDanceTimer > 0 ? Math.sin(state.time * 16) * 0.16 : 0;
    const danceHop = state.knightDanceTimer > 0 ? Math.abs(Math.sin(state.time * 12)) * 14 : 0;
    const guitarSway = guitarMode ? Math.sin(state.time * 4) * 0.06 : 0;
    const sitOffset = guitarMode ? 24 : 0;

    ctx.save();
    ctx.translate(x, y + sitOffset - bob * 1.6 - danceHop);
    ctx.scale(2.48, 2.48);
    if (bowLean > 0) ctx.rotate(facing * bowLean);
    else if (danceSway) ctx.rotate(danceSway);
    else if (guitarSway) ctx.rotate(guitarSway);

    if (!ridingMode && !guitarMode) {
      ctx.fillStyle = "rgba(32, 74, 34, 0.24)";
      ctx.beginPath();
      ctx.ellipse(0, 7 + bob, 22, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#7e8da8";
      drawRoundedRect(-11, -15 + stride * 0.65, 9, 19, 4);
      ctx.fill();
      drawRoundedRect(2, -15 - stride * 0.65, 9, 19, 4);
      ctx.fill();

      ctx.fillStyle = "#b5c4db";
      ctx.beginPath();
      ctx.arc(-6.5, -8 + stride * 0.65, 3.5, 0, Math.PI * 2);
      ctx.arc(6.5, -8 - stride * 0.65, 3.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (guitarMode) {
      ctx.fillStyle = "#7e8da8";
      drawRoundedRect(-18, -8, 16, 10, 5);
      ctx.fill();
      drawRoundedRect(2, -8, 16, 10, 5);
      ctx.fill();
    }

    const capeWave = (knight.moving || ridingMode) ? Math.sin(state.time * 10) * 6 : 0;
    ctx.fillStyle = "#5c8ed8";
    ctx.beginPath();
    ctx.moveTo(-facing * 7, -46);
    ctx.quadraticCurveTo(-facing * (28 + capeWave), -20, -facing * (24 + capeWave), 5);
    ctx.lineTo(-facing * 2, -6);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#dce7f5";
    ctx.strokeStyle = "#8d9fb8";
    ctx.lineWidth = 2;
    drawRoundedRect(-14, -48, 28, 32, 9);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#8a624a";
    drawRoundedRect(-14, -24, 28, 5, 2);
    ctx.fill();
    ctx.fillStyle = "#f4cb62";
    drawRoundedRect(-4, -25, 8, 7, 2);
    ctx.fill();

    if (!guitarMode) {
      const armSw = !ridingMode && knight.moving ? Math.sin(knight.walkPhase) * 4 : 0;
      ctx.strokeStyle = "#b6c5dc";
      ctx.lineWidth = 5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-14, -41);
      ctx.lineTo(-19, -24 + armSw);
      ctx.moveTo(14, -41);
      ctx.lineTo(19, -24 - armSw);
      ctx.stroke();
    }

    ctx.fillStyle = "#f4cb62";
    ctx.beginPath();
    ctx.arc(0, -35, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#c8d6ea";
    ctx.strokeStyle = "#8d9fb8";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(-15, -42, 7.5, 0, Math.PI * 2);
    ctx.arc(15, -42, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (guitarMode) {
      ctx.save();
      ctx.translate(2, -23);
      ctx.rotate(-0.22);
      ctx.fillStyle = "#8a5a3c";
      drawRoundedRect(6, -3, 24, 5, 2);
      ctx.fill();
      ctx.fillStyle = "#d99357";
      ctx.strokeStyle = "#9c6030";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(-6, 0, 11, 9, 0, 0, Math.PI * 2);
      ctx.ellipse(3, 0, 8, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#59351c";
      ctx.beginPath();
      ctx.arc(-1, 0, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      const strumY = Math.sin(state.time * 14) * 4;
      ctx.strokeStyle = "#b6c5dc";
      ctx.lineWidth = 4.6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-14, -40);
      ctx.lineTo(-4, -22 + strumY);
      ctx.moveTo(14, -40);
      ctx.lineTo(18, -28);
      ctx.stroke();
    }

    const carried = state.basket.flower + state.basket.apple + state.basket.orange + state.basket.peach;
    if (carried > 0 && !ridingMode && !guitarMode && state.playerRole === "knight") {
      ctx.fillStyle = "#dca973";
      ctx.strokeStyle = "#a87747";
      ctx.lineWidth = 1.8;
      drawRoundedRect(facing * 12 - 8, -26, 16, 12, 4);
      ctx.fill();
      ctx.stroke();
    }

    ctx.fillStyle = "#b8c7dc";
    ctx.beginPath();
    ctx.arc(0, -64, 21, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#f28db6";
    ctx.beginPath();
    ctx.ellipse(-facing * 6, -87, 13, 6.5, -facing * 0.35, 0, Math.PI * 2);
    ctx.fill();

    drawFaceWindow(0, -63, 17, knightFaceImg, "#dce8f7", "#e8eff7");

    ctx.fillStyle = "#c9d6e8";
    ctx.strokeStyle = "#8d9fb8";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, -67, 19.5, Math.PI * 1.1, Math.PI * 1.9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();

    if (knight.speaking && !ridingMode) {
      drawSpeakingIndicator(x, y - 270);
    }
  }

  function drawHorseAndRiders() {
    const horseScale = 2.45;
    const bob = horse.moving ? Math.abs(Math.sin(horse.gaitPhase)) * 9 : Math.sin(state.time * 2.2) * 2;
    const legSwing = horse.moving ? Math.sin(horse.gaitPhase) * 13 : 0;

    ctx.save();
    ctx.translate(horse.x, horse.y);

    ctx.save();
    ctx.scale(horseScale, horseScale);

    ctx.fillStyle = "rgba(32, 74, 34, 0.24)";
    ctx.beginPath();
    ctx.ellipse(0, 9, 44, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(0, -bob / horseScale);
    ctx.scale(horse.facing, 1);

    const tailWave = Math.sin(state.time * (horse.moving ? 14 : 3)) * 6;
    ctx.fillStyle = "#f6d786";
    ctx.beginPath();
    ctx.moveTo(-36, -36);
    ctx.quadraticCurveTo(-58, -24 + tailWave, -54, -2 + tailWave);
    ctx.quadraticCurveTo(-42, -10, -34, -28);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#ebd8ca";
    drawRoundedRect(-27 + legSwing * 0.6, -16, 10, 25, 5);
    ctx.fill();
    drawRoundedRect(15 - legSwing * 0.6, -16, 10, 25, 5);
    ctx.fill();

    ctx.fillStyle = "#fff8f2";
    ctx.strokeStyle = "#e0cbbe";
    ctx.lineWidth = 2.4;
    drawRoundedRect(-38, -44, 74, 34, 16);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#f39fc2";
    drawRoundedRect(-25, -46, 46, 21, 8);
    ctx.fill();
    ctx.strokeStyle = "#f7d46e";
    ctx.lineWidth = 2.2;
    ctx.strokeRect(-23, -44, 42, 15);

    ctx.fillStyle = "#fff5ed";
    ctx.strokeStyle = "#e0cbbe";
    ctx.lineWidth = 2;
    drawRoundedRect(-29 - legSwing * 0.7, -14, 10, 25, 5);
    ctx.fill();
    ctx.stroke();
    drawRoundedRect(19 + legSwing * 0.7, -14, 10, 25, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#fff8f2";
    ctx.strokeStyle = "#e0cbbe";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(21, -35);
    ctx.quadraticCurveTo(36, -66, 44, -70);
    ctx.lineTo(56, -54);
    ctx.quadraticCurveTo(46, -32, 32, -20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#f6d786";
    ctx.beginPath();
    ctx.moveTo(19, -41);
    ctx.quadraticCurveTo(24, -66, 40, -74);
    ctx.quadraticCurveTo(32, -54, 25, -36);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#fff8f2";
    ctx.beginPath();
    ctx.ellipse(47, -60, 17, 11.5, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(37, -69);
    ctx.lineTo(41, -80);
    ctx.lineTo(46, -68);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#4b3856";
    ctx.beginPath(); ctx.arc(48, -63, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255, 158, 192, 0.55)";
    ctx.beginPath(); ctx.arc(44, -57, 3.6, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = "#f5cb62";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(56, -54);
    ctx.lineTo(15, -42);
    ctx.stroke();

    ctx.restore();
    ctx.restore();

    if (queen.riding) {
      drawQueenBody(-horse.facing * 32, -72 - bob, horse.facing, true, false);
      if (queen.speaking) drawSpeakingIndicator(-horse.facing * 32, -325 - bob);
    }
    if (knight.riding) {
      drawKnightBody(horse.facing * 26, -72 - bob, horse.facing, true, false);
      if (knight.speaking) drawSpeakingIndicator(horse.facing * 26, -325 - bob);
    }

    ctx.restore();
  }

  function drawButterflies() {
    for (const b of butterflies) {
      const wing = Math.abs(Math.sin(b.wingPhase)) * 10 + 4;
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.ellipse(-5, 0, wing, 7, -0.3, 0, Math.PI * 2);
      ctx.ellipse(5, 0, wing, 7, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawParticlesAndIcons() {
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

    for (const ic of state.floatingIcons) {
      const alpha = Math.max(0, ic.life / ic.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(ic.x, ic.y);
      ctx.fillStyle = ic.color;
      if (ic.kind === "heart") {
        ctx.beginPath();
        ctx.moveTo(0, 9);
        ctx.bezierCurveTo(-16, -4, -16, -18, 0, -9);
        ctx.bezierCurveTo(16, -18, 16, -4, 0, 9);
        ctx.fill();
      } else if (ic.kind === "note") {
        ctx.beginPath();
        ctx.arc(-6, 7, 6, 0, Math.PI * 2);
        ctx.arc(8, 5, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = ic.color;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(-1, 7);
        ctx.lineTo(-1, -12);
        ctx.lineTo(13, -14);
        ctx.lineTo(13, 5);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, 9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function render() {
    const vw = canvas.clientWidth;
    const vh = canvas.clientHeight;
    ctx.fillStyle = "#51ad56";
    ctx.fillRect(0, 0, vw, vh);

    ctx.save();
    ctx.translate(vw / 2, vh / 2);
    ctx.scale(state.camera.zoom, state.camera.zoom);
    ctx.translate(-state.camera.x, -state.camera.y);

    drawBackgroundAndSky();
    drawReallyBigCastle();
    drawRoyalThroneArea();
    drawHorseStable();
    drawSakuraPicnicMat();

    const drawables = [];

    for (const f of flowers) {
      drawables.push({ y: f.y, draw: () => drawFlower(f) });
    }
    for (const t of fruitTrees) {
      drawables.push({ y: t.y, draw: () => drawFruitTree(t) });
    }
    drawables.push({ y: 1240, draw: drawFountain });
    drawables.push({ y: WORLD.picnicSpot.y - 108, draw: drawGiantSakuraTree });
    drawables.push({ y: horse.y, draw: drawHorseAndRiders });

    if (!queen.riding) {
      drawables.push({
        y: queen.y,
        draw: () => drawQueenBody(queen.x, queen.y, queen.facing, false, queen.onPicnicMat)
      });
    }
    const showKnight = !state.liveConnected || state.playerRole === "knight" || state.knightOnline;
    if (showKnight && !knight.riding) {
      drawables.push({
        y: knight.y,
        draw: () => drawKnightBody(knight.x, knight.y, knight.facing, false, knight.playingGuitar)
      });
    }

    drawables.sort((a, b) => a.y - b.y);
    for (const item of drawables) {
      item.draw();
    }

    drawButterflies();
    drawParticlesAndIcons();

    if (state.speechBubbles.queen.timer > 0) {
      drawSpeechBubble(queen.x, queen.y, state.speechBubbles.queen.text);
    }
    if (showKnight && state.speechBubbles.knight.timer > 0) {
      drawSpeechBubble(knight.x, knight.y, state.speechBubbles.knight.text);
    }

    ctx.restore();
  }

  // =========================================================
  // 15. MAIN GAME LOOP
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