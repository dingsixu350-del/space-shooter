/* ==========================================================================
   星际守卫者 / 우주 수호자 - Core Game Engine
   Pure HTML5 Canvas + Web Audio API (Zero External Dependencies)
   ========================================================================== */

(() => {
  "use strict";

  const LOGICAL_WIDTH = 900;
  const LOGICAL_HEIGHT = 680;
  const HIGH_SCORE_KEY = "star_guardian_high_score_v1";
  const MAX_LIVES = 5;
  const INITIAL_LIVES = 3;
  const MAX_SHIELD = 2;
  const MAX_WEAPON_LEVEL = 4;

  // Stage configurations (5 progressively harder stages)
  const STAGES = [
    {
      id: 1,
      name: "第1关: 星云前哨 / 1단계: 성운 전초기지",
      subtitle: "侦察编队接近中 / 정찰 편대 접근 중",
      quota: 14,
      spawnInterval: 1.15,
      maxOnScreen: 5,
      enemyPool: ["scout", "scout", "dart"],
      nebulaColor: "rgba(56, 189, 248, 0.10)",
      bossType: null,
    },
    {
      id: 2,
      name: "第2关: 小行星防线 / 2단계: 소행성 방어선",
      subtitle: "突击编队与重型轰炸机出没 / 돌격 편대 및 폭격기 출현",
      quota: 18,
      spawnInterval: 0.98,
      maxOnScreen: 6,
      enemyPool: ["scout", "dart", "zigzag", "zigzag", "bomber"],
      nebulaColor: "rgba(99, 102, 241, 0.12)",
      bossType: null,
    },
    {
      id: 3,
      name: "第3关: 脉冲星走廊 / 3단계: 펄사 회랑",
      subtitle: "警告：星域旗舰已锁定 / 경고: 성역 기함 포착",
      quota: 18,
      spawnInterval: 0.9,
      maxOnScreen: 7,
      enemyPool: ["zigzag", "sniper", "sniper", "bomber", "dart"],
      nebulaColor: "rgba(168, 85, 247, 0.13)",
      bossType: "midboss",
    },
    {
      id: 4,
      name: "第4关: 暗物质裂隙 / 4단계: 암흑 물질 균열",
      subtitle: "高能幽灵机群突袭 / 고에너지 팬텀 편대 기습",
      quota: 22,
      spawnInterval: 0.78,
      maxOnScreen: 8,
      enemyPool: ["sniper", "phantom", "phantom", "bomber", "cruiser"],
      nebulaColor: "rgba(236, 72, 153, 0.12)",
      bossType: null,
    },
    {
      id: 5,
      name: "第5关: 母舰核心 / 5단계: 모함 코어",
      subtitle: "最终决战：虚空毁灭者 / 최종 결전: 공허 파괴자",
      quota: 16,
      spawnInterval: 0.72,
      maxOnScreen: 8,
      enemyPool: ["phantom", "sniper", "cruiser", "bomber"],
      nebulaColor: "rgba(244, 63, 94, 0.14)",
      bossType: "finalboss",
    },
  ];

  // Enemy definitions
  const ENEMY_TYPES = {
    scout: {
      name: "侦察机 / 정찰기",
      w: 36,
      h: 36,
      hp: 18,
      speedY: 135,
      score: 100,
      fireRate: 1.9,
      color: "#38bdf8",
      accent: "#bae6fd",
    },
    dart: {
      name: "疾风战机 / 질풍 전투기",
      w: 34,
      h: 38,
      hp: 24,
      speedY: 185,
      score: 140,
      fireRate: 1.65,
      color: "#22d3ee",
      accent: "#a5f3fc",
    },
    zigzag: {
      name: "突击机 / 돌격기",
      w: 40,
      h: 40,
      hp: 32,
      speedY: 120,
      score: 180,
      fireRate: 1.45,
      color: "#a855f7",
      accent: "#e9d5ff",
    },
    sniper: {
      name: "脉冲狙击机 / 펄사 저격기",
      w: 42,
      h: 44,
      hp: 40,
      speedY: 105,
      score: 240,
      fireRate: 1.75,
      color: "#f472b6",
      accent: "#fbcfe8",
    },
    bomber: {
      name: "重装轰炸机 / 중장 폭격기",
      w: 54,
      h: 48,
      hp: 68,
      speedY: 82,
      score: 300,
      fireRate: 1.85,
      color: "#fb923c",
      accent: "#fed7aa",
    },
    phantom: {
      name: "幽灵截击机 / 팬텀 요격기",
      w: 42,
      h: 42,
      hp: 48,
      speedY: 150,
      score: 280,
      fireRate: 1.25,
      color: "#ec4899",
      accent: "#f9a8d4",
    },
    cruiser: {
      name: "暗物质巡洋舰 / 암흑 물질 순양함",
      w: 64,
      h: 56,
      hp: 115,
      speedY: 66,
      score: 480,
      fireRate: 1.9,
      color: "#f43f5e",
      accent: "#fecdd3",
    },
  };

  const BOSS_CONFIGS = {
    midboss: {
      name: "跃迁战列舰 · 猎户座 / 워프 전함 · 오리온",
      w: 170,
      h: 110,
      maxHp: 560,
      score: 2500,
      color: "#a855f7",
      coreColor: "#38bdf8",
    },
    finalboss: {
      name: "虚空母舰 · 毁灭者 / 공허 모함 · 파괴자",
      w: 228,
      h: 136,
      maxHp: 1300,
      score: 6000,
      color: "#f43f5e",
      coreColor: "#fbbf24",
    },
  };

  const POWERUP_TYPES = {
    heal: {
      label: "生命恢复 +1 / 생명력 +1",
      short: "+HP",
      color: "#34d399",
      glow: "rgba(52, 211, 153, 0.75)",
    },
    weapon: {
      label: "火力升级 / 화력 업그레이드",
      short: "PWR",
      color: "#f472b6",
      glow: "rgba(244, 114, 182, 0.75)",
    },
    shield: {
      label: "护盾充能 / 보호막 충전",
      short: "SHD",
      color: "#38bdf8",
      glow: "rgba(56, 189, 248, 0.75)",
    },
  };

  /* ------------------------------------------------------------------------
     Web Audio Procedural Synthesizer (BGM + SFX, 100% Offline)
     ------------------------------------------------------------------------ */
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.enabled = true;
      this.bgmTimer = null;
      this.bgmStep = 0;
      this.isBossMusic = false;
      this.noiseBuffer = null;
    }

    init() {
      if (this.ctx) {
        if (this.ctx.state === "suspended") {
          this.ctx.resume().catch(() => {});
        }
        return;
      }
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      try {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.enabled ? 0.36 : 0;
        this.masterGain.connect(this.ctx.destination);
        this.noiseBuffer = this._createNoiseBuffer();
      } catch (_err) {
        this.ctx = null;
      }
    }

    _createNoiseBuffer() {
      if (!this.ctx) return null;
      const sampleRate = this.ctx.sampleRate;
      const buffer = this.ctx.createBuffer(1, sampleRate * 0.6, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      return buffer;
    }

    setEnabled(flag) {
      this.enabled = Boolean(flag);
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(
          this.enabled ? 0.36 : 0,
          this.ctx.currentTime,
          0.03
        );
      }
      if (!this.enabled) {
        this.stopBgm();
      }
    }

    playShoot(level = 1) {
      if (!this.enabled) return;
      this.init();
      if (!this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = level >= 3 ? "sawtooth" : "triangle";
      const startFreq = 760 + level * 55;
      osc.frequency.setValueAtTime(startFreq, now);
      osc.frequency.exponentialRampToValueAtTime(190, now + 0.085);

      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.095);
    }

    playHit() {
      if (!this.enabled) return;
      this.init();
      if (!this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.05);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.06);
    }

    playExplosion(scale = 1) {
      if (!this.enabled) return;
      this.init();
      if (!this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      const duration = Math.min(0.55, 0.22 * scale);

      if (this.noiseBuffer) {
        const noise = this.ctx.createBufferSource();
        noise.buffer = this.noiseBuffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(950, now);
        filter.frequency.exponentialRampToValueAtTime(120, now + duration);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(Math.min(0.45, 0.22 * scale), now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);
        noise.start(now);
        noise.stop(now + duration);
      }

      const sub = this.ctx.createOscillator();
      const subGain = this.ctx.createGain();
      sub.type = "sine";
      sub.frequency.setValueAtTime(130, now);
      sub.frequency.exponentialRampToValueAtTime(34, now + duration);
      subGain.gain.setValueAtTime(0.26, now);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      sub.connect(subGain);
      subGain.connect(this.masterGain);
      sub.start(now);
      sub.stop(now + duration);
    }

    playPowerup() {
      if (!this.enabled) return;
      this.init();
      if (!this.ctx || !this.masterGain) return;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      const now = this.ctx.currentTime;
      notes.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        const t = now + idx * 0.055;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.16, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(t);
        osc.stop(t + 0.15);
      });
    }

    playDamage() {
      if (!this.enabled) return;
      this.init();
      if (!this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(210, now);
      osc.frequency.linearRampToValueAtTime(75, now + 0.25);
      gain.gain.setValueAtTime(0.28, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.27);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.28);
    }

    playBossWarning() {
      if (!this.enabled) return;
      this.init();
      if (!this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      for (let i = 0; i < 3; i++) {
        const t = now + i * 0.28;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "square";
        osc.frequency.setValueAtTime(320, t);
        osc.frequency.linearRampToValueAtTime(520, t + 0.12);
        osc.frequency.linearRampToValueAtTime(280, t + 0.24);
        gain.gain.setValueAtTime(0.14, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(t);
        osc.stop(t + 0.26);
      }
    }

    playVictory() {
      if (!this.enabled) return;
      this.init();
      if (!this.ctx || !this.masterGain) return;
      const melody = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5];
      const now = this.ctx.currentTime;
      melody.forEach((freq, idx) => {
        const t = now + idx * 0.11;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.2, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(t);
        osc.stop(t + 0.36);
      });
    }

    startBgm(isBoss = false) {
      this.isBossMusic = isBoss;
      if (!this.enabled) return;
      this.init();
      if (!this.ctx || !this.masterGain) return;
      this.stopBgm();
      const intervalMs = isBoss ? 145 : 185;
      const bassPattern = isBoss
        ? [110, 110, 146.83, 130.81, 110, 110, 164.81, 146.83]
        : [130.81, 130.81, 155.56, 174.61, 130.81, 130.81, 196.0, 174.61];
      const arpPattern = isBoss
        ? [440, 523.25, 659.25, 587.33, 440, 523.25, 698.46, 659.25]
        : [523.25, 622.25, 783.99, 622.25, 523.25, 698.46, 783.99, 932.33];

      this.bgmTimer = window.setInterval(() => {
        if (!this.enabled || !this.ctx || this.ctx.state !== "running") return;
        const step = this.bgmStep % bassPattern.length;
        const now = this.ctx.currentTime;

        // Synth bass pulse
        const bass = this.ctx.createOscillator();
        const bassGain = this.ctx.createGain();
        bass.type = "sawtooth";
        bass.frequency.setValueAtTime(bassPattern[step], now);
        const bassFilter = this.ctx.createBiquadFilter();
        bassFilter.type = "lowpass";
        bassFilter.frequency.setValueAtTime(isBoss ? 520 : 380, now);

        bassGain.gain.setValueAtTime(0.11, now);
        bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

        bass.connect(bassFilter);
        bassFilter.connect(bassGain);
        bassGain.connect(this.masterGain);
        bass.start(now);
        bass.stop(now + 0.15);

        // High sci-fi arpeggio on alternating beats
        if (this.bgmStep % 2 === 0) {
          const arp = this.ctx.createOscillator();
          const arpGain = this.ctx.createGain();
          arp.type = "triangle";
          arp.frequency.setValueAtTime(arpPattern[step], now);
          arpGain.gain.setValueAtTime(0.055, now);
          arpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
          arp.connect(arpGain);
          arpGain.connect(this.masterGain);
          arp.start(now);
          arp.stop(now + 0.17);
        }

        this.bgmStep++;
      }, intervalMs);
    }

    stopBgm() {
      if (this.bgmTimer !== null) {
        window.clearInterval(this.bgmTimer);
        this.bgmTimer = null;
      }
    }
  }

  /* ------------------------------------------------------------------------
     Utility Helpers
     ------------------------------------------------------------------------ */
  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function randRange(min, max) {
    return min + Math.random() * (max - min);
  }

  function rectsOverlap(a, b) {
    return (
      a.x - a.w * 0.5 < b.x + b.w * 0.5 &&
      a.x + a.w * 0.5 > b.x - b.w * 0.5 &&
      a.y - a.h * 0.5 < b.y + b.h * 0.5 &&
      a.y + a.h * 0.5 > b.y - b.h * 0.5
    );
  }

  function loadHighScore() {
    try {
      const raw = window.localStorage.getItem(HIGH_SCORE_KEY);
      const parsed = Number.parseInt(raw || "0", 10);
      return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
    } catch (_err) {
      return 0;
    }
  }

  function saveHighScore(value) {
    try {
      window.localStorage.setItem(HIGH_SCORE_KEY, String(Math.floor(value)));
    } catch (_err) {
      // Ignore storage restriction errors safely
    }
  }

  /* ------------------------------------------------------------------------
     Main Game Controller
     ------------------------------------------------------------------------ */
  class StarGuardianGame {
    constructor() {
      this.canvas = document.getElementById("gameCanvas");
      this.ctx = this.canvas ? this.canvas.getContext("2d") : null;

      // DOM elements
      this.els = {
        stageLabel: document.getElementById("stageLabel"),
        scoreValue: document.getElementById("scoreValue"),
        highScoreValue: document.getElementById("highScoreValue"),
        livesValue: document.getElementById("livesValue"),
        shieldBar: document.getElementById("shieldBar"),
        shieldText: document.getElementById("shieldText"),
        weaponValue: document.getElementById("weaponValue"),
        stageProgressBar: document.getElementById("stageProgressBar"),
        stageNumberText: document.getElementById("stageNumberText"),
        soundToggleBtn: document.getElementById("soundToggleBtn"),
        soundBtnText: document.getElementById("soundBtnText"),
        pauseBtn: document.getElementById("pauseBtn"),
        pauseBtnText: document.getElementById("pauseBtnText"),
        bannerOverlay: document.getElementById("bannerOverlay"),
        bannerTitle: document.getElementById("bannerTitle"),
        bannerSubtitle: document.getElementById("bannerSubtitle"),
        bossHud: document.getElementById("bossHud"),
        bossName: document.getElementById("bossName"),
        bossHpPercent: document.getElementById("bossHpPercent"),
        bossHpBar: document.getElementById("bossHpBar"),
        startScreen: document.getElementById("startScreen"),
        startHighScore: document.getElementById("startHighScore"),
        startBtn: document.getElementById("startBtn"),
        pauseScreen: document.getElementById("pauseScreen"),
        resumeBtn: document.getElementById("resumeBtn"),
        pauseRestartBtn: document.getElementById("pauseRestartBtn"),
        pauseMenuBtn: document.getElementById("pauseMenuBtn"),
        resultScreen: document.getElementById("resultScreen"),
        resultTag: document.getElementById("resultTag"),
        resultTitle: document.getElementById("resultTitle"),
        resultSubtitle: document.getElementById("resultSubtitle"),
        newRecordBadge: document.getElementById("newRecordBadge"),
        finalScore: document.getElementById("finalScore"),
        finalHighScore: document.getElementById("finalHighScore"),
        finalStage: document.getElementById("finalStage"),
        finalKills: document.getElementById("finalKills"),
        restartBtn: document.getElementById("restartBtn"),
        resultMenuBtn: document.getElementById("resultMenuBtn"),
        errorOverlay: document.getElementById("errorOverlay"),
        errorMessage: document.getElementById("errorMessage"),
        errorReloadBtn: document.getElementById("errorReloadBtn"),
        touchControls: document.getElementById("touchControls"),
        touchJoystickArea: document.getElementById("touchJoystickArea"),
        joystickKnob: document.getElementById("joystickKnob"),
        touchFireBtn: document.getElementById("touchFireBtn"),
        autoFireToggleBtn: document.getElementById("autoFireToggleBtn"),
      };

      if (!this.canvas || !this.ctx) {
        this.showError(
          "无法初始化 2D 渲染画布，请更换现代浏览器。 / 2D 캔버스를 초기화할 수 없습니다. 최신 브라우저를 사용해 주세요."
        );
        return;
      }

      this.sound = new SoundEngine();
      this.state = "menu"; // menu | playing | paused | gameover | victory
      this.highScore = loadHighScore();
      this.newRecord = false;
      this.score = 0;
      this.kills = 0;
      this.stageIndex = 0;
      this.stageKills = 0;
      this.stageTransitionTimer = 0;
      this.spawnTimer = 0;
      this.screenShake = 0;
      this.bannerTimer = 0;
      this.warpBoost = 0;
      this.time = 0;
      this.lastFrameTime = 0;

      // Input state
      this.keys = new Set();
      this.touchVec = { x: 0, y: 0, active: false, pointerId: null };
      this.touchFiring = false;
      this.autoFire = false;

      // Game entities
      this.stars = [];
      this.nebulae = [];
      this.player = null;
      this.playerBullets = [];
      this.enemyBullets = [];
      this.enemies = [];
      this.boss = null;
      this.powerups = [];
      this.particles = [];
      this.shockwaves = [];
      this.floatingTexts = [];

      this._initBackdrop();
      this._resetPlayer();
      this._bindEvents();
      this._updateHud();
      this._renderLoop(0);
    }

    showError(message) {
      if (this.els.errorMessage && this.els.errorOverlay) {
        this.els.errorMessage.textContent = message;
        this.els.errorOverlay.classList.remove("hidden");
      }
    }

    _initBackdrop() {
      this.stars = [];
      const layerCounts = [70, 45, 25];
      layerCounts.forEach((count, layerIdx) => {
        for (let i = 0; i < count; i++) {
          this.stars.push({
            x: Math.random() * LOGICAL_WIDTH,
            y: Math.random() * LOGICAL_HEIGHT,
            size: layerIdx === 0 ? 1.1 : layerIdx === 1 ? 1.8 : 2.6,
            speed: layerIdx === 0 ? 28 : layerIdx === 1 ? 65 : 130,
            alpha: randRange(0.35, 0.95),
            twinkleSpeed: randRange(1.5, 4.2),
            phase: Math.random() * Math.PI * 2,
          });
        }
      });

      this.nebulae = [
        { x: 220, y: 180, r: 240, speed: 12 },
        { x: 690, y: 420, r: 280, speed: 16 },
        { x: 460, y: 80, r: 210, speed: 10 },
      ];
    }

    _resetPlayer() {
      this.player = {
        x: LOGICAL_WIDTH * 0.5,
        y: LOGICAL_HEIGHT - 86,
        w: 44,
        h: 48,
        speed: 370,
        lives: INITIAL_LIVES,
        shield: 0,
        weaponLevel: 1,
        fireCooldown: 0,
        invulnTimer: 0,
        bank: 0,
        muzzleFlash: 0,
      };
    }

    _bindEvents() {
      window.addEventListener("keydown", (e) => {
        if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space", " "].includes(e.key)) {
          e.preventDefault();
        }
        const code = e.code || e.key;
        this.keys.add(code);

        if (code === "KeyP" || code === "Escape") {
          if (this.state === "playing") {
            this.pauseGame();
          } else if (this.state === "paused") {
            this.resumeGame();
          }
        } else if (code === "KeyM") {
          this.toggleSound();
        }
      });

      window.addEventListener("keyup", (e) => {
        const code = e.code || e.key;
        this.keys.delete(code);
      });

      window.addEventListener("blur", () => {
        this.keys.clear();
        this.touchFiring = false;
        if (this.state === "playing") {
          this.pauseGame();
        }
      });

      // Buttons
      const blurActive = () => {
        if (document.activeElement && typeof document.activeElement.blur === "function") {
          document.activeElement.blur();
        }
      };

      this.els.startBtn.addEventListener("click", () => {
        blurActive();
        this.startNewGame();
      });
      this.els.pauseBtn.addEventListener("click", () => {
        blurActive();
        if (this.state === "playing") this.pauseGame();
        else if (this.state === "paused") this.resumeGame();
      });
      this.els.resumeBtn.addEventListener("click", () => {
        blurActive();
        this.resumeGame();
      });
      this.els.pauseRestartBtn.addEventListener("click", () => {
        blurActive();
        this.startNewGame();
      });
      this.els.pauseMenuBtn.addEventListener("click", () => {
        blurActive();
        this.returnToMenu();
      });
      this.els.restartBtn.addEventListener("click", () => {
        blurActive();
        this.startNewGame();
      });
      this.els.resultMenuBtn.addEventListener("click", () => {
        blurActive();
        this.returnToMenu();
      });
      this.els.soundToggleBtn.addEventListener("click", () => {
        blurActive();
        this.toggleSound();
      });
      this.els.errorReloadBtn.addEventListener("click", () => window.location.reload());

      // Touch detection & Virtual Joystick
      const enableTouchUI = () => {
        this.els.touchControls.classList.add("active");
      };

      window.addEventListener("touchstart", enableTouchUI, { passive: true, once: true });

      const joyArea = this.els.touchJoystickArea;
      const maxRadius = 34;

      const updateJoystick = (clientX, clientY) => {
        const rect = joyArea.getBoundingClientRect();
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + rect.height * 0.5;
        let dx = clientX - cx;
        let dy = clientY - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > maxRadius) {
          dx = (dx / dist) * maxRadius;
          dy = (dy / dist) * maxRadius;
        }
        this.touchVec.x = dx / maxRadius;
        this.touchVec.y = dy / maxRadius;
        this.els.joystickKnob.style.transform = `translate(${dx}px, ${dy}px)`;
      };

      const resetJoystick = () => {
        this.touchVec.x = 0;
        this.touchVec.y = 0;
        this.touchVec.active = false;
        this.touchVec.pointerId = null;
        this.els.joystickKnob.style.transform = "translate(0px, 0px)";
      };

      joyArea.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        enableTouchUI();
        this.touchVec.active = true;
        this.touchVec.pointerId = e.pointerId;
        joyArea.setPointerCapture(e.pointerId);
        updateJoystick(e.clientX, e.clientY);
      });

      joyArea.addEventListener("pointermove", (e) => {
        if (!this.touchVec.active || e.pointerId !== this.touchVec.pointerId) return;
        updateJoystick(e.clientX, e.clientY);
      });

      joyArea.addEventListener("pointerup", (e) => {
        if (e.pointerId === this.touchVec.pointerId) resetJoystick();
      });
      joyArea.addEventListener("pointercancel", resetJoystick);

      // Touch fire button
      const fireBtn = this.els.touchFireBtn;
      fireBtn.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        this.sound.init();
        this.touchFiring = true;
        fireBtn.classList.add("pressed");
      });
      const releaseFire = () => {
        this.touchFiring = false;
        fireBtn.classList.remove("pressed");
      };
      fireBtn.addEventListener("pointerup", releaseFire);
      fireBtn.addEventListener("pointercancel", releaseFire);
      fireBtn.addEventListener("pointerleave", releaseFire);

      this.els.autoFireToggleBtn.addEventListener("click", () => {
        this.autoFire = !this.autoFire;
        this.els.autoFireToggleBtn.textContent = this.autoFire
          ? "自动射击: 开 / 자동 발사: 켜짐"
          : "自动射击: 关 / 자동 발사: 꺼짐";
      });
    }

    toggleSound() {
      this.sound.setEnabled(!this.sound.enabled);
      this.els.soundBtnText.textContent = this.sound.enabled
        ? "音效: 开 / 사운드: 켜짐"
        : "音效: 关 / 사운드: 꺼짐";
      const iconEl = this.els.soundToggleBtn.querySelector(".btn-icon");
      if (iconEl) iconEl.textContent = this.sound.enabled ? "🔊" : "🔇";

      if (this.sound.enabled && this.state === "playing") {
        this.sound.startBgm(Boolean(this.boss));
      }
    }

    startNewGame() {
      this.sound.init();
      this.state = "playing";
      this.score = 0;
      this.kills = 0;
      this.newRecord = false;
      this.stageIndex = 0;
      this.stageKills = 0;
      this.stageTransitionTimer = 0;
      this.spawnTimer = 0.6;
      this.screenShake = 0;
      this.warpBoost = 1.4;

      this._resetPlayer();
      this.playerBullets = [];
      this.enemyBullets = [];
      this.enemies = [];
      this.boss = null;
      this.powerups = [];
      this.particles = [];
      this.shockwaves = [];
      this.floatingTexts = [];

      this.els.startScreen.classList.add("hidden");
      this.els.pauseScreen.classList.add("hidden");
      this.els.resultScreen.classList.add("hidden");
      this.els.bossHud.classList.add("hidden");
      this.els.pauseBtn.disabled = false;
      this.els.pauseBtnText.textContent = "暂停游戏 / 일시 정지";

      const st = STAGES[0];
      this.showBanner(st.name, st.subtitle, 2.5);
      this.sound.startBgm(false);
      this._updateHud();
    }

    pauseGame() {
      if (this.state !== "playing") return;
      this.state = "paused";
      this.sound.stopBgm();
      this.els.pauseScreen.classList.remove("hidden");
      this.els.pauseBtnText.textContent = "继续游戏 / 게임 계속";
    }

    resumeGame() {
      if (this.state !== "paused") return;
      this.state = "playing";
      this.els.pauseScreen.classList.add("hidden");
      this.els.pauseBtnText.textContent = "暂停游戏 / 일시 정지";
      this.sound.startBgm(Boolean(this.boss));
    }

    returnToMenu() {
      this.state = "menu";
      this.sound.stopBgm();
      this.boss = null;
      this.els.pauseScreen.classList.add("hidden");
      this.els.resultScreen.classList.add("hidden");
      this.els.bossHud.classList.add("hidden");
      this.els.startScreen.classList.remove("hidden");
      this.els.pauseBtn.disabled = true;
      this._updateHud();
    }

    endGame(isVictory) {
      this.state = isVictory ? "victory" : "gameover";
      this.sound.stopBgm();
      this.els.pauseBtn.disabled = true;
      this.els.bossHud.classList.add("hidden");

      if (this.score > this.highScore) {
        this.highScore = this.score;
        this.newRecord = true;
        saveHighScore(this.highScore);
      }

      if (isVictory) {
        this.sound.playVictory();
        this.els.resultTag.textContent = "VICTORY REPORT // 凯旋报告 / 승리 보고서";
        this.els.resultTitle.textContent = "游戏胜利 / 게임 승리";
        this.els.resultTitle.className = "modal-title victory";
        this.els.resultSubtitle.innerHTML =
          "恭喜指挥官！您已摧毁虚空母舰，成功守护星际防线！<br />축하합니다, 사령관님! 공허 모함을 파괴하고 우주 방어선을 지켜냈습니다!";
      } else {
        this.els.resultTag.textContent = "MISSION FAILED // 战损报告 / 임무 실패 보고";
        this.els.resultTitle.textContent = "游戏结束 / 게임 종료";
        this.els.resultTitle.className = "modal-title danger";
        this.els.resultSubtitle.innerHTML =
          "战机已失去战斗能力，请整备武装再次出击！<br />전투기가 전투 불능 상태가 되었습니다. 재정비 후 다시 출격하세요!";
      }

      this.els.newRecordBadge.classList.toggle("hidden", !this.newRecord);
      this.els.finalScore.textContent = this.score.toLocaleString();
      this.els.finalHighScore.textContent = this.highScore.toLocaleString();
      this.els.finalStage.textContent = `${this.stageIndex + 1} / ${STAGES.length}`;
      this.els.finalKills.textContent = String(this.kills);
      this.els.resultScreen.classList.remove("hidden");
      this._updateHud();
    }

    showBanner(title, subtitle, duration = 2.4) {
      this.bannerTimer = duration;
      this.els.bannerTitle.textContent = title;
      this.els.bannerSubtitle.textContent = subtitle;
      this.els.bannerOverlay.classList.remove("hidden");
    }

    _updateHud() {
      const stage = STAGES[this.stageIndex] || STAGES[0];
      this.els.stageLabel.textContent = stage.name;
      this.els.scoreValue.textContent = String(this.score).padStart(6, "0");
      this.els.highScoreValue.textContent = String(this.highScore).padStart(6, "0");
      this.els.startHighScore.textContent = String(this.highScore).padStart(6, "0");

      // Lives pips
      let pipsHtml = "";
      const lives = this.player ? this.player.lives : INITIAL_LIVES;
      const displaySlots = Math.max(INITIAL_LIVES, lives);
      for (let i = 0; i < displaySlots; i++) {
        pipsHtml += `<span class="life-pip ${i < lives ? "" : "lost"}" aria-hidden="true">♥</span>`;
      }
      this.els.livesValue.innerHTML = pipsHtml;

      // Shield bar
      const shield = this.player ? this.player.shield : 0;
      this.els.shieldBar.style.width = `${(shield / MAX_SHIELD) * 100}%`;
      this.els.shieldText.textContent = `${shield} / ${MAX_SHIELD}`;

      // Weapon level
      const wLv = this.player ? this.player.weaponLevel : 1;
      this.els.weaponValue.textContent = `LV.${wLv}`;

      // Stage progress
      const pct = this.boss
        ? 100
        : Math.min(100, Math.round((this.stageKills / stage.quota) * 100));
      this.els.stageProgressBar.style.width = `${pct}%`;
      this.els.stageNumberText.textContent = `第${stage.id}关 / ${stage.id}단계`;

      // Boss HUD
      if (this.boss) {
        const hpRatio = Math.max(0, this.boss.hp / this.boss.maxHp);
        this.els.bossHud.classList.remove("hidden");
        this.els.bossName.textContent = this.boss.name;
        this.els.bossHpPercent.textContent = `${Math.ceil(hpRatio * 100)}%`;
        this.els.bossHpBar.style.width = `${hpRatio * 100}%`;
      } else {
        this.els.bossHud.classList.add("hidden");
      }
    }

    _addScore(points, x, y, color = "#67e8f9") {
      this.score += points;
      if (this.score > this.highScore) {
        this.highScore = this.score;
        this.newRecord = true;
        saveHighScore(this.highScore);
      }
      if (x !== undefined && y !== undefined) {
        this.floatingTexts.push({
          x,
          y,
          text: `+${points}`,
          color,
          life: 0.75,
          maxLife: 0.75,
        });
      }
    }

    _spawnExplosion(x, y, color = "#38bdf8", scale = 1, count = 20) {
      this.shockwaves.push({
        x,
        y,
        r: 6 * scale,
        maxR: 48 * scale,
        color,
        life: 0.35,
        maxLife: 0.35,
      });

      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = randRange(40, 240) * scale;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: randRange(2, 5.2) * Math.min(1.5, scale),
          color: i % 3 === 0 ? "#ffffff" : i % 2 === 0 ? color : "#fbbf24",
          life: randRange(0.28, 0.65),
          maxLife: 0.65,
        });
      }
    }

    _spawnPowerup(x, y, forceType = null) {
      const roll = Math.random();
      let type = forceType;
      if (!type) {
        if (roll < 0.34) type = "heal";
        else if (roll < 0.7) type = "weapon";
        else type = "shield";
      }
      this.powerups.push({
        x: clamp(x, 36, LOGICAL_WIDTH - 36),
        y,
        w: 30,
        h: 30,
        vy: 105,
        type,
        pulse: Math.random() * Math.PI * 2,
      });
    }

    _spawnEnemy(typeKey) {
      const cfg = ENEMY_TYPES[typeKey];
      if (!cfg) return;
      const margin = cfg.w * 0.7 + 16;
      const x = randRange(margin, LOGICAL_WIDTH - margin);
      this.enemies.push({
        type: typeKey,
        x,
        y: -cfg.h,
        w: cfg.w,
        h: cfg.h,
        hp: cfg.hp,
        maxHp: cfg.hp,
        speedY: cfg.speedY,
        vx: typeKey === "dart" ? randRange(-110, 110) : 0,
        score: cfg.score,
        fireRate: cfg.fireRate,
        fireTimer: randRange(0.45, cfg.fireRate),
        phase: Math.random() * Math.PI * 2,
        age: 0,
        hitFlash: 0,
        color: cfg.color,
        accent: cfg.accent,
      });
    }

    _spawnBoss(bossKey) {
      const cfg = BOSS_CONFIGS[bossKey];
      if (!cfg) return;
      this.enemies = [];
      this.boss = {
        key: bossKey,
        name: cfg.name,
        x: LOGICAL_WIDTH * 0.5,
        y: -cfg.h,
        targetY: 112,
        w: cfg.w,
        h: cfg.h,
        hp: cfg.maxHp,
        maxHp: cfg.maxHp,
        score: cfg.score,
        color: cfg.color,
        coreColor: cfg.coreColor,
        vx: bossKey === "finalboss" ? 130 : 105,
        attackTimer: 1.4,
        patternIndex: 0,
        spiralAngle: 0,
        laserCharge: 0,
        laserActive: 0,
        laserX: LOGICAL_WIDTH * 0.5,
        hitFlash: 0,
        minionTimer: 5.5,
      };
      this.sound.playBossWarning();
      this.sound.startBgm(true);
      this.showBanner("警告：大型首领来袭！ / 경고: 대형 보스 출현!", cfg.name, 3.0);
    }

    _firePlayerWeapons() {
      const p = this.player;
      const lv = p.weaponLevel;
      const baseDamage = 15;
      p.muzzleFlash = 0.08;
      p.fireCooldown = lv === 4 ? 0.12 : 0.155;
      this.sound.playShoot(lv);

      const addBolt = (xOff, yOff, vx, vy, color = "#67e8f9", dmg = baseDamage) => {
        this.playerBullets.push({
          x: p.x + xOff,
          y: p.y + yOff,
          vx,
          vy,
          w: 6,
          h: 20,
          damage: dmg,
          color,
        });
      };

      if (lv === 1) {
        addBolt(-10, -22, 0, -680, "#67e8f9", 14);
        addBolt(10, -22, 0, -680, "#67e8f9", 14);
      } else if (lv === 2) {
        addBolt(-13, -20, 0, -720, "#38bdf8", 14);
        addBolt(0, -28, 0, -750, "#a5f3fc", 16);
        addBolt(13, -20, 0, -720, "#38bdf8", 14);
      } else if (lv === 3) {
        addBolt(-14, -18, 0, -740, "#67e8f9", 15);
        addBolt(0, -28, 0, -770, "#f472b6", 17);
        addBolt(14, -18, 0, -740, "#67e8f9", 15);
        addBolt(-18, -12, -135, -690, "#c084fc", 12);
        addBolt(18, -12, 135, -690, "#c084fc", 12);
      } else {
        // LV.4 Quantum Overdrive
        addBolt(-16, -18, 0, -790, "#67e8f9", 16);
        addBolt(-5, -28, 0, -820, "#f472b6", 17);
        addBolt(5, -28, 0, -820, "#f472b6", 17);
        addBolt(16, -18, 0, -790, "#67e8f9", 16);
        addBolt(-22, -10, -165, -720, "#fbbf24", 13);
        addBolt(22, -10, 165, -720, "#fbbf24", 13);
      }
    }

    _spawnEnemyBullet(x, y, vx, vy, color = "#fb7185", radius = 5.5) {
      this.enemyBullets.push({
        x,
        y,
        vx,
        vy,
        w: radius * 2,
        h: radius * 2,
        r: radius,
        color,
      });
    }

    _damagePlayer() {
      const p = this.player;
      if (!p || p.invulnTimer > 0) return;

      if (p.shield > 0) {
        p.shield--;
        p.invulnTimer = 1.0;
        this.screenShake = 8;
        this.sound.playHit();
        this._spawnExplosion(p.x, p.y, "#38bdf8", 1.15, 22);
        this.floatingTexts.push({
          x: p.x,
          y: p.y - 26,
          text: "护盾抵挡 / 보호막 방어",
          color: "#67e8f9",
          life: 0.9,
          maxLife: 0.9,
        });
        return;
      }

      p.lives--;
      p.weaponLevel = Math.max(1, p.weaponLevel - 1);
      p.invulnTimer = 1.7;
      this.screenShake = 14;
      this.sound.playDamage();
      this._spawnExplosion(p.x, p.y, "#fb7185", 1.4, 28);

      if (p.lives <= 0) {
        this.endGame(false);
      }
    }

    _advanceStageOrWin() {
      if (this.stageIndex >= STAGES.length - 1) {
        this.endGame(true);
        return;
      }
      this.stageIndex++;
      this.stageKills = 0;
      this.stageTransitionTimer = 2.2;
      this.warpBoost = 2.0;
      const nextStage = STAGES[this.stageIndex];
      this.sound.startBgm(false);
      this.showBanner(nextStage.name, nextStage.subtitle, 2.7);
    }

    _update(dt) {
      this.time += dt;

      // Update cosmic background in all states for living sci-fi feel
      const speedMul = 1 + this.warpBoost * 2.5;
      this.warpBoost = Math.max(0, this.warpBoost - dt * 1.1);

      for (const s of this.stars) {
        s.y += s.speed * speedMul * dt;
        if (s.y > LOGICAL_HEIGHT + 4) {
          s.y = -4;
          s.x = Math.random() * LOGICAL_WIDTH;
        }
      }
      for (const n of this.nebulae) {
        n.y += n.speed * speedMul * dt;
        if (n.y - n.r > LOGICAL_HEIGHT) {
          n.y = -n.r;
          n.x = randRange(120, LOGICAL_WIDTH - 120);
        }
      }

      if (this.state !== "playing") return;

      if (this.bannerTimer > 0) {
        this.bannerTimer -= dt;
        if (this.bannerTimer <= 0) {
          this.els.bannerOverlay.classList.add("hidden");
        }
      }

      if (this.screenShake > 0) {
        this.screenShake = Math.max(0, this.screenShake - dt * 28);
      }

      this._updatePlayer(dt);
      this._updateStageSpawning(dt);
      this._updateBullets(dt);
      this._updateEnemies(dt);
      this._updateBoss(dt);
      this._updatePowerups(dt);
      this._updateEffects(dt);
      this._updateHud();
    }

    _updatePlayer(dt) {
      const p = this.player;
      let moveX = 0;
      let moveY = 0;

      if (this.keys.has("ArrowLeft") || this.keys.has("KeyA")) moveX -= 1;
      if (this.keys.has("ArrowRight") || this.keys.has("KeyD")) moveX += 1;
      if (this.keys.has("ArrowUp") || this.keys.has("KeyW")) moveY -= 1;
      if (this.keys.has("ArrowDown") || this.keys.has("KeyS")) moveY += 1;

      if (this.touchVec.active) {
        moveX += this.touchVec.x;
        moveY += this.touchVec.y;
      }

      const len = Math.hypot(moveX, moveY);
      if (len > 1) {
        moveX /= len;
        moveY /= len;
      }

      p.x = clamp(p.x + moveX * p.speed * dt, p.w * 0.5 + 8, LOGICAL_WIDTH - p.w * 0.5 - 8);
      p.y = clamp(p.y + moveY * p.speed * dt, p.h * 0.5 + 32, LOGICAL_HEIGHT - p.h * 0.5 - 12);

      // Smooth wing banking visual
      p.bank += (moveX * 0.28 - p.bank) * Math.min(1, dt * 12);

      if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);
      if (p.muzzleFlash > 0) p.muzzleFlash = Math.max(0, p.muzzleFlash - dt);
      if (p.fireCooldown > 0) p.fireCooldown -= dt;

      const wantsFire =
        this.keys.has("Space") || this.keys.has(" ") || this.touchFiring || this.autoFire;
      if (wantsFire && p.fireCooldown <= 0) {
        this._firePlayerWeapons();
      }
    }

    _updateStageSpawning(dt) {
      const stage = STAGES[this.stageIndex];
      if (this.boss) return;

      if (this.stageTransitionTimer > 0) {
        this.stageTransitionTimer -= dt;
        return;
      }

      // Check stage completion / boss trigger
      if (this.stageKills >= stage.quota) {
        if (this.enemies.length === 0) {
          if (stage.bossType) {
            this._spawnBoss(stage.bossType);
          } else {
            this._advanceStageOrWin();
          }
        }
        return;
      }

      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0 && this.enemies.length < stage.maxOnScreen) {
        const pool = stage.enemyPool;
        const pick = pool[Math.floor(Math.random() * pool.length)];
        this._spawnEnemy(pick);
        this.spawnTimer = stage.spawnInterval * randRange(0.75, 1.2);
      }
    }

    _updateBullets(dt) {
      // Player bullets
      for (let i = this.playerBullets.length - 1; i >= 0; i--) {
        const b = this.playerBullets[i];
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        if (b.y < -30 || b.x < -30 || b.x > LOGICAL_WIDTH + 30) {
          this.playerBullets.splice(i, 1);
          continue;
        }

        // Hit enemies
        let consumed = false;
        for (let j = this.enemies.length - 1; j >= 0; j--) {
          const e = this.enemies[j];
          if (rectsOverlap(b, e)) {
            e.hp -= b.damage;
            e.hitFlash = 0.08;
            consumed = true;
            this._spawnExplosion(b.x, b.y, b.color, 0.35, 4);

            if (e.hp <= 0) {
              this._destroyEnemy(j);
            } else {
              this.sound.playHit();
            }
            break;
          }
        }

        // Hit boss
        if (!consumed && this.boss && this.boss.y >= this.boss.targetY - 20) {
          if (rectsOverlap(b, this.boss)) {
            this.boss.hp -= b.damage;
            this.boss.hitFlash = 0.07;
            consumed = true;
            this._spawnExplosion(b.x, b.y, "#fde047", 0.35, 5);
            if (this.boss.hp <= 0) {
              this._destroyBoss();
            }
          }
        }

        if (consumed) {
          this.playerBullets.splice(i, 1);
        }
      }

      // Enemy bullets
      const playerHitbox = {
        x: this.player.x,
        y: this.player.y,
        w: this.player.w * 0.62,
        h: this.player.h * 0.62,
      };

      for (let i = this.enemyBullets.length - 1; i >= 0; i--) {
        const eb = this.enemyBullets[i];
        eb.x += eb.vx * dt;
        eb.y += eb.vy * dt;
        if (
          eb.y > LOGICAL_HEIGHT + 30 ||
          eb.y < -40 ||
          eb.x < -40 ||
          eb.x > LOGICAL_WIDTH + 40
        ) {
          this.enemyBullets.splice(i, 1);
          continue;
        }

        if (rectsOverlap(eb, playerHitbox)) {
          this.enemyBullets.splice(i, 1);
          this._damagePlayer();
        }
      }
    }

    _destroyEnemy(index) {
      const e = this.enemies[index];
      this.enemies.splice(index, 1);
      this.kills++;
      this.stageKills++;
      this.sound.playExplosion(e.type === "cruiser" || e.type === "bomber" ? 1.35 : 0.9);
      this._spawnExplosion(e.x, e.y, e.color, e.type === "cruiser" ? 1.45 : 1.0, 18);
      this._addScore(e.score, e.x, e.y, e.accent);

      // Power-up drop chance
      const dropChance = e.type === "cruiser" || e.type === "bomber" ? 0.38 : 0.18;
      if (Math.random() < dropChance) {
        this._spawnPowerup(e.x, e.y);
      }
    }

    _destroyBoss() {
      const b = this.boss;
      this.boss = null;
      this.kills++;
      this.enemyBullets = [];
      this.screenShake = 22;
      this.sound.playExplosion(2.2);
      this._spawnExplosion(b.x, b.y, b.color, 2.3, 55);
      this._spawnExplosion(b.x - 55, b.y + 18, "#fbbf24", 1.7, 28);
      this._spawnExplosion(b.x + 55, b.y + 18, "#38bdf8", 1.7, 28);
      this._addScore(b.score, b.x, b.y, "#fbbf24");

      // Mid-boss drops helpful rewards before Stage 4
      if (b.key === "midboss") {
        this._spawnPowerup(b.x - 36, b.y, "weapon");
        this._spawnPowerup(b.x + 36, b.y, "heal");
      }
      this._advanceStageOrWin();
    }

    _updateEnemies(dt) {
      const playerHitbox = {
        x: this.player.x,
        y: this.player.y,
        w: this.player.w * 0.72,
        h: this.player.h * 0.72,
      };

      for (let i = this.enemies.length - 1; i >= 0; i--) {
        const e = this.enemies[i];
        e.age += dt;
        if (e.hitFlash > 0) e.hitFlash -= dt;

        // Movement behaviors
        if (e.type === "zigzag" || e.type === "phantom") {
          const amp = e.type === "phantom" ? 195 : 135;
          const freq = e.type === "phantom" ? 4.2 : 3.0;
          e.x += Math.sin(e.age * freq + e.phase) * amp * dt;
          e.y += e.speedY * dt;
        } else if (e.type === "sniper") {
          if (e.y < 155) {
            e.y += e.speedY * 1.45 * dt;
          } else {
            e.y += e.speedY * 0.42 * dt;
            e.x += Math.sin(e.age * 1.8 + e.phase) * 75 * dt;
          }
        } else {
          e.x += e.vx * dt;
          e.y += e.speedY * dt;
        }

        e.x = clamp(e.x, e.w * 0.5 + 8, LOGICAL_WIDTH - e.w * 0.5 - 8);
        if (e.x <= e.w * 0.5 + 9 || e.x >= LOGICAL_WIDTH - e.w * 0.5 - 9) {
          e.vx *= -1;
        }

        // Firing patterns
        e.fireTimer -= dt;
        if (e.fireTimer <= 0 && e.y > 24 && e.y < LOGICAL_HEIGHT - 140) {
          e.fireTimer = e.fireRate * randRange(0.85, 1.2);
          this._fireEnemyPattern(e);
        }

        if (rectsOverlap(e, playerHitbox)) {
          this._spawnExplosion(e.x, e.y, e.color, 1.0, 16);
          this.enemies.splice(i, 1);
          this._damagePlayer();
          continue;
        }

        if (e.y > LOGICAL_HEIGHT + e.h) {
          this.enemies.splice(i, 1);
        }
      }
    }

    _fireEnemyPattern(e) {
      const dx = this.player.x - e.x;
      const dy = this.player.y - e.y;
      const dist = Math.max(1, Math.hypot(dx, dy));
      const aimSpeed = 250 + this.stageIndex * 22;

      if (e.type === "scout") {
        this._spawnEnemyBullet(e.x, e.y + 18, 0, 235 + this.stageIndex * 18, "#fb7185", 5);
      } else if (e.type === "dart") {
        this._spawnEnemyBullet(
          e.x,
          e.y + 16,
          (dx / dist) * aimSpeed * 0.78,
          (dy / dist) * aimSpeed,
          "#38bdf8",
          5
        );
      } else if (e.type === "zigzag" || e.type === "sniper") {
        const vx = (dx / dist) * aimSpeed;
        const vy = (dy / dist) * aimSpeed;
        this._spawnEnemyBullet(e.x - 8, e.y + 16, vx, vy, "#e879f9", 5.5);
        if (e.type === "sniper") {
          this._spawnEnemyBullet(e.x + 8, e.y + 16, vx * 1.08, vy * 1.08, "#f472b6", 5.5);
        }
      } else if (e.type === "bomber") {
        this._spawnEnemyBullet(e.x - 14, e.y + 20, -65, 240, "#fb923c", 6.5);
        this._spawnEnemyBullet(e.x + 14, e.y + 20, 65, 240, "#fb923c", 6.5);
      } else if (e.type === "phantom") {
        const baseAngle = Math.atan2(dy, dx);
        [-0.24, 0, 0.24].forEach((offset) => {
          const a = baseAngle + offset;
          this._spawnEnemyBullet(
            e.x,
            e.y + 16,
            Math.cos(a) * aimSpeed,
            Math.sin(a) * aimSpeed,
            "#f472b6",
            5.5
          );
        });
      } else if (e.type === "cruiser") {
        const count = 8;
        for (let i = 0; i < count; i++) {
          const a = (Math.PI * 2 * i) / count + this.time;
          this._spawnEnemyBullet(
            e.x,
            e.y + 10,
            Math.cos(a) * 195,
            Math.sin(a) * 195,
            "#fb7185",
            6
          );
        }
      }
    }

    _updateBoss(dt) {
      const b = this.boss;
      if (!b) return;
      if (b.hitFlash > 0) b.hitFlash -= dt;

      if (b.y < b.targetY) {
        b.y += 110 * dt;
        return;
      }

      const phase2 = b.hp < b.maxHp * 0.5;
      const moveSpeed = phase2 ? b.vx * 1.32 : b.vx;
      b.x += moveSpeed * dt;
      if (b.x < b.w * 0.5 + 24) {
        b.x = b.w * 0.5 + 24;
        b.vx = Math.abs(b.vx);
      } else if (b.x > LOGICAL_WIDTH - b.w * 0.5 - 24) {
        b.x = LOGICAL_WIDTH - b.w * 0.5 - 24;
        b.vx = -Math.abs(b.vx);
      }

      // Boss laser beam attack (Final Boss)
      if (b.laserCharge > 0) {
        b.laserCharge -= dt;
        b.laserX += (this.player.x - b.laserX) * Math.min(1, dt * 1.8);
        if (b.laserCharge <= 0) {
          b.laserActive = 0.85;
          this.screenShake = 9;
        }
      } else if (b.laserActive > 0) {
        b.laserActive -= dt;
        if (
          Math.abs(this.player.x - b.laserX) < 26 &&
          this.player.y > b.y + 30
        ) {
          this._damagePlayer();
        }
      }

      // Periodically drop support powerup during prolonged final boss fight
      b.minionTimer -= dt;
      if (b.minionTimer <= 0) {
        b.minionTimer = 8.5;
        if (b.key === "finalboss") {
          this._spawnPowerup(randRange(120, LOGICAL_WIDTH - 120), -20);
        }
      }

      b.attackTimer -= dt;
      if (b.attackTimer <= 0) {
        const pIdx = b.patternIndex % (b.key === "finalboss" ? 4 : 3);
        b.patternIndex++;

        if (pIdx === 0) {
          // Fan spread
          const count = b.key === "finalboss" ? (phase2 ? 9 : 7) : 5;
          for (let i = 0; i < count; i++) {
            const angle = Math.PI * 0.25 + (Math.PI * 0.5 * i) / (count - 1);
            this._spawnEnemyBullet(
              b.x,
              b.y + 42,
              Math.cos(angle) * 260,
              Math.sin(angle) * 260,
              "#fb7185",
              6.5
            );
          }
          b.attackTimer = phase2 ? 1.05 : 1.35;
        } else if (pIdx === 1) {
          // Twin aimed plasma streams
          const dx = this.player.x - b.x;
          const dy = this.player.y - b.y;
          const base = Math.atan2(dy, dx);
          [-0.14, 0, 0.14].forEach((off) => {
            this._spawnEnemyBullet(
              b.x - 52,
              b.y + 36,
              Math.cos(base + off) * 300,
              Math.sin(base + off) * 300,
              "#c084fc",
              6
            );
            this._spawnEnemyBullet(
              b.x + 52,
              b.y + 36,
              Math.cos(base + off) * 300,
              Math.sin(base + off) * 300,
              "#c084fc",
              6
            );
          });
          b.attackTimer = phase2 ? 1.0 : 1.3;
        } else if (pIdx === 2) {
          // Radial ring burst
          const count = b.key === "finalboss" ? 14 : 10;
          b.spiralAngle += 0.35;
          for (let i = 0; i < count; i++) {
            const a = (Math.PI * 2 * i) / count + b.spiralAngle;
            this._spawnEnemyBullet(
              b.x,
              b.y + 20,
              Math.cos(a) * 215,
              Math.sin(a) * 215,
              "#fbbf24",
              6.5
            );
          }
          b.attackTimer = phase2 ? 1.15 : 1.45;
        } else {
          // Charged Hyper-Beam telegraph
          b.laserCharge = 1.05;
          b.laserX = this.player.x;
          b.attackTimer = 2.15;
        }
      }

      // Body collision with player
      const playerHitbox = {
        x: this.player.x,
        y: this.player.y,
        w: this.player.w * 0.7,
        h: this.player.h * 0.7,
      };
      if (rectsOverlap(b, playerHitbox)) {
        this._damagePlayer();
      }
    }

    _updatePowerups(dt) {
      for (let i = this.powerups.length - 1; i >= 0; i--) {
        const pu = this.powerups[i];
        pu.y += pu.vy * dt;
        pu.pulse += dt * 5;

        if (rectsOverlap(pu, this.player)) {
          this._collectPowerup(pu);
          this.powerups.splice(i, 1);
          continue;
        }
        if (pu.y > LOGICAL_HEIGHT + 40) {
          this.powerups.splice(i, 1);
        }
      }
    }

    _collectPowerup(pu) {
      const p = this.player;
      const cfg = POWERUP_TYPES[pu.type];
      this.sound.playPowerup();

      if (pu.type === "heal") {
        if (p.lives < MAX_LIVES) {
          p.lives++;
        } else {
          this._addScore(300);
        }
      } else if (pu.type === "weapon") {
        if (p.weaponLevel < MAX_WEAPON_LEVEL) {
          p.weaponLevel++;
        } else {
          this._addScore(350);
        }
      } else if (pu.type === "shield") {
        if (p.shield < MAX_SHIELD) {
          p.shield++;
        } else {
          this._addScore(300);
        }
      }

      this._addScore(100);
      this._spawnExplosion(pu.x, pu.y, cfg.color, 0.85, 14);
      this.floatingTexts.push({
        x: pu.x,
        y: pu.y - 18,
        text: cfg.label,
        color: cfg.color,
        life: 1.15,
        maxLife: 1.15,
      });
    }

    _updateEffects(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const pt = this.particles[i];
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vx *= 0.96;
        pt.vy *= 0.96;
        pt.life -= dt;
        if (pt.life <= 0) this.particles.splice(i, 1);
      }

      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        const sw = this.shockwaves[i];
        sw.life -= dt;
        const t = 1 - sw.life / sw.maxLife;
        sw.r = 6 + (sw.maxR - 6) * t;
        if (sw.life <= 0) this.shockwaves.splice(i, 1);
      }

      for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
        const ft = this.floatingTexts[i];
        ft.y -= 36 * dt;
        ft.life -= dt;
        if (ft.life <= 0) this.floatingTexts.splice(i, 1);
      }
    }

    /* ----------------------------------------------------------------------
       Rendering Pipeline
       ---------------------------------------------------------------------- */
    _render() {
      const ctx = this.ctx;
      ctx.save();

      // Deep space base gradient
      const bgGrad = ctx.createLinearGradient(0, 0, 0, LOGICAL_HEIGHT);
      bgGrad.addColorStop(0, "#030712");
      bgGrad.addColorStop(0.55, "#060e24");
      bgGrad.addColorStop(1, "#020510");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

      if (this.screenShake > 0.2) {
        const sx = (Math.random() - 0.5) * this.screenShake;
        const sy = (Math.random() - 0.5) * this.screenShake;
        ctx.translate(sx, sy);
      }

      // Nebula clouds
      const stage = STAGES[this.stageIndex] || STAGES[0];
      for (const n of this.nebulae) {
        const grad = ctx.createRadialGradient(n.x, n.y, 10, n.x, n.y, n.r);
        grad.addColorStop(0, stage.nebulaColor);
        grad.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Subtle holographic grid lines
      ctx.strokeStyle = "rgba(56, 189, 248, 0.04)";
      ctx.lineWidth = 1;
      const gridOff = (this.time * 40) % 60;
      for (let y = gridOff; y < LOGICAL_HEIGHT; y += 60) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(LOGICAL_WIDTH, y);
        ctx.stroke();
      }

      // Twinkling parallax stars
      for (const s of this.stars) {
        const alpha = s.alpha * (0.7 + 0.3 * Math.sin(this.time * s.twinkleSpeed + s.phase));
        ctx.fillStyle = `rgba(226, 232, 240, ${alpha.toFixed(2)})`;
        if (this.warpBoost > 0.2) {
          ctx.fillRect(s.x, s.y, s.size, s.size + this.warpBoost * 16);
        } else {
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.size * 0.55, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Draw Power-ups
      for (const pu of this.powerups) {
        this._drawPowerup(ctx, pu);
      }

      // Draw Bullets (additive glow)
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (const b of this.playerBullets) {
        ctx.shadowColor = b.color;
        ctx.shadowBlur = 12;
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(b.x - 2, b.y - 10, 4, 20);
        ctx.fillStyle = b.color;
        ctx.fillRect(b.x - 3.5, b.y - 11, 7, 22);
      }
      for (const eb of this.enemyBullets) {
        ctx.shadowColor = eb.color;
        ctx.shadowBlur = 12;
        ctx.fillStyle = eb.color;
        ctx.beginPath();
        ctx.arc(eb.x, eb.y, eb.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(eb.x, eb.y, eb.r * 0.48, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Draw Enemies & Boss
      for (const e of this.enemies) {
        this._drawEnemy(ctx, e);
      }
      if (this.boss) {
        this._drawBoss(ctx, this.boss);
      }

      // Draw Player Fighter
      if (this.player && this.state !== "gameover") {
        this._drawPlayer(ctx, this.player);
      }

      // Shockwaves & Explosions
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (const sw of this.shockwaves) {
        const a = Math.max(0, sw.life / sw.maxLife);
        ctx.strokeStyle = sw.color;
        ctx.globalAlpha = a * 0.85;
        ctx.lineWidth = 3 * a + 1;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (const pt of this.particles) {
        const a = Math.max(0, pt.life / pt.maxLife);
        ctx.globalAlpha = a;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size * a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Floating score & pickup text
      ctx.font = "bold 13px 'Segoe UI', 'PingFang SC', 'Malgun Gothic', sans-serif";
      ctx.textAlign = "center";
      for (const ft of this.floatingTexts) {
        ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x, ft.y);
      }
      ctx.globalAlpha = 1;

      ctx.restore();
    }

    _drawPlayer(ctx, p) {
      if (p.invulnTimer > 0 && Math.floor(this.time * 18) % 2 === 0) {
        ctx.save();
        ctx.globalAlpha = 0.35;
      } else {
        ctx.save();
      }

      ctx.translate(p.x, p.y);
      ctx.transform(1 - Math.abs(p.bank) * 0.22, 0, p.bank * 0.2, 1, 0, 0);

      // Animated twin plasma thrusters
      const flameLen = 14 + Math.sin(this.time * 42) * 5;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      [-9, 9].forEach((tx) => {
        const grad = ctx.createLinearGradient(tx, 16, tx, 16 + flameLen);
        grad.addColorStop(0, "#ffffff");
        grad.addColorStop(0.35, "#38bdf8");
        grad.addColorStop(1, "rgba(56, 189, 248, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(tx - 4.5, 16);
        ctx.lineTo(tx + 4.5, 16);
        ctx.lineTo(tx, 16 + flameLen);
        ctx.closePath();
        ctx.fill();
      });
      ctx.restore();

      // Main fuselage & swept wings
      ctx.shadowColor = "#38bdf8";
      ctx.shadowBlur = 14;
      ctx.fillStyle = "#e2e8f0";
      ctx.beginPath();
      ctx.moveTo(0, -26);
      ctx.lineTo(8, -8);
      ctx.lineTo(24, 10);
      ctx.lineTo(20, 19);
      ctx.lineTo(7, 13);
      ctx.lineTo(4, 20);
      ctx.lineTo(-4, 20);
      ctx.lineTo(-7, 13);
      ctx.lineTo(-20, 19);
      ctx.lineTo(-24, 10);
      ctx.lineTo(-8, -8);
      ctx.closePath();
      ctx.fill();

      // Wing tech trim
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#0284c7";
      ctx.beginPath();
      ctx.moveTo(-7, -2);
      ctx.lineTo(-21, 10);
      ctx.lineTo(-17, 15);
      ctx.lineTo(-6, 8);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(7, -2);
      ctx.lineTo(21, 10);
      ctx.lineTo(17, 15);
      ctx.lineTo(6, 8);
      ctx.closePath();
      ctx.fill();

      // Canopy cockpit
      const canopyGrad = ctx.createLinearGradient(0, -14, 0, 5);
      canopyGrad.addColorStop(0, "#67e8f9");
      canopyGrad.addColorStop(1, "#0369a1");
      ctx.fillStyle = canopyGrad;
      ctx.beginPath();
      ctx.ellipse(0, -4, 4.5, 10, 0, 0, Math.PI * 2);
      ctx.fill();

      // Muzzle flash
      if (p.muzzleFlash > 0) {
        ctx.fillStyle = "rgba(103, 232, 249, 0.85)";
        ctx.beginPath();
        ctx.arc(0, -28, 7, 0, Math.PI * 2);
        ctx.fill();
      }

      // Active Energy Shield bubble
      if (p.shield > 0) {
        ctx.strokeStyle = p.shield >= 2 ? "#67e8f9" : "#38bdf8";
        ctx.lineWidth = 2.4;
        ctx.shadowColor = "#38bdf8";
        ctx.shadowBlur = 16;
        ctx.fillStyle = "rgba(56, 189, 248, 0.14)";
        ctx.beginPath();
        ctx.arc(0, 0, 32 + Math.sin(this.time * 8) * 1.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      ctx.restore();
    }

    _drawEnemy(ctx, e) {
      ctx.save();
      ctx.translate(e.x, e.y);

      const fill = e.hitFlash > 0 ? "#ffffff" : e.color;
      ctx.shadowColor = e.color;
      ctx.shadowBlur = 12;
      ctx.fillStyle = fill;

      if (e.type === "bomber" || e.type === "cruiser") {
        // Heavy armored hull
        const hw = e.w * 0.5;
        const hh = e.h * 0.5;
        ctx.beginPath();
        ctx.moveTo(0, hh);
        ctx.lineTo(hw, 0);
        ctx.lineTo(hw * 0.7, -hh);
        ctx.lineTo(-hw * 0.7, -hh);
        ctx.lineTo(-hw, 0);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = e.hitFlash > 0 ? "#ffffff" : "#0f172a";
        ctx.fillRect(-hw * 0.35, -hh * 0.45, hw * 0.7, hh * 0.7);
        ctx.fillStyle = e.accent;
        ctx.beginPath();
        ctx.arc(0, 2, 6, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Sleek alien interceptor
        const hw = e.w * 0.5;
        const hh = e.h * 0.5;
        ctx.beginPath();
        ctx.moveTo(0, hh);
        ctx.lineTo(hw, -hh * 0.45);
        ctx.lineTo(hw * 0.35, -hh);
        ctx.lineTo(0, -hh * 0.5);
        ctx.lineTo(-hw * 0.35, -hh);
        ctx.lineTo(-hw, -hh * 0.45);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = e.accent;
        ctx.beginPath();
        ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Small health bar for damaged multi-hit ships
      if (e.hp < e.maxHp) {
        const bw = e.w * 0.85;
        ctx.shadowBlur = 0;
        ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
        ctx.fillRect(-bw * 0.5, -e.h * 0.5 - 9, bw, 4);
        ctx.fillStyle = "#fb7185";
        ctx.fillRect(-bw * 0.5, -e.h * 0.5 - 9, bw * Math.max(0, e.hp / e.maxHp), 4);
      }

      ctx.restore();
    }

    _drawBoss(ctx, b) {
      // Telegraph / Active Mega Laser Beam
      if (b.laserCharge > 0) {
        ctx.save();
        ctx.strokeStyle = "rgba(251, 191, 36, 0.75)";
        ctx.setLineDash([8, 8]);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(b.laserX, b.y + 42);
        ctx.lineTo(b.laserX, LOGICAL_HEIGHT);
        ctx.stroke();
        ctx.restore();
      } else if (b.laserActive > 0) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.fillStyle = "rgba(244, 63, 94, 0.35)";
        ctx.fillRect(b.laserX - 28, b.y + 42, 56, LOGICAL_HEIGHT - b.y);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(b.laserX - 9, b.y + 42, 18, LOGICAL_HEIGHT - b.y);
        ctx.restore();
      }

      ctx.save();
      ctx.translate(b.x, b.y);
      const hw = b.w * 0.5;
      const hh = b.h * 0.5;
      const phase2 = b.hp < b.maxHp * 0.5;

      ctx.shadowColor = b.color;
      ctx.shadowBlur = 22;
      ctx.fillStyle = b.hitFlash > 0 ? "#ffffff" : "#1e1b4b";
      ctx.strokeStyle = phase2 ? "#fbbf24" : b.color;
      ctx.lineWidth = 3;

      ctx.beginPath();
      ctx.moveTo(0, hh);
      ctx.lineTo(hw * 0.45, hh * 0.55);
      ctx.lineTo(hw, -hh * 0.1);
      ctx.lineTo(hw * 0.78, -hh);
      ctx.lineTo(hw * 0.25, -hh * 0.65);
      ctx.lineTo(-hw * 0.25, -hh * 0.65);
      ctx.lineTo(-hw * 0.78, -hh);
      ctx.lineTo(-hw, -hh * 0.1);
      ctx.lineTo(-hw * 0.45, hh * 0.55);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Wing weapon pods
      ctx.fillStyle = b.color;
      ctx.fillRect(-hw * 0.62, 6, 18, 28);
      ctx.fillRect(hw * 0.62 - 18, 6, 18, 28);

      // Pulsing energy reactor core
      const coreR = 16 + Math.sin(this.time * 7) * 3;
      const coreGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, coreR);
      coreGrad.addColorStop(0, "#ffffff");
      coreGrad.addColorStop(0.5, phase2 ? "#fbbf24" : b.coreColor);
      coreGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(0, 0, coreR, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    _drawPowerup(ctx, pu) {
      const cfg = POWERUP_TYPES[pu.type];
      ctx.save();
      ctx.translate(pu.x, pu.y);
      const scale = 1 + Math.sin(pu.pulse) * 0.08;
      ctx.scale(scale, scale);

      ctx.shadowColor = cfg.glow;
      ctx.shadowBlur = 16;
      ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
      ctx.strokeStyle = cfg.color;
      ctx.lineWidth = 2.4;

      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i - Math.PI / 6;
        const px = Math.cos(a) * 16;
        const py = Math.sin(a) * 16;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.shadowBlur = 0;
      ctx.fillStyle = cfg.color;
      ctx.font = "bold 10px 'Segoe UI', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(cfg.short, 0, 1);

      ctx.restore();
    }

    _renderLoop(timestamp) {
      if (!this.lastFrameTime) this.lastFrameTime = timestamp;
      const dt = Math.min(0.05, Math.max(0, (timestamp - this.lastFrameTime) / 1000));
      this.lastFrameTime = timestamp;

      this._update(dt);
      this._render();
      window.requestAnimationFrame((t) => this._renderLoop(t));
    }
  }

  window.addEventListener("DOMContentLoaded", () => {
    window.__STAR_GUARDIAN__ = new StarGuardianGame();
  });
})();
