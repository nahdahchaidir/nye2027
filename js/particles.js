// High-FPS Canvas 2D FX Engine:
// Kembang api (peony, ring, heart, willow), petasan sparks & smoke, BBQ embers & smoke, confetti, ambient sparklers

const FIREWORK_PALETTES = [
  ["#ffd166", "#ff9f1c", "#fff3b0"],
  ["#ff6b9d", "#ff8fab", "#ffe5ec"],
  ["#60a5fa", "#a78bfa", "#e0e7ff"],
  ["#2ec4b6", "#80ffdb", "#e0fbfc"],
  ["#ff5d8f", "#ffd166", "#83e377"],
  ["#f72585", "#7209b7", "#4cc9f0"]
];

export class PartyFXCanvas {
  constructor(canvas, audio, options = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.audio = audio;
    this.reducedMotion = Boolean(options.reducedMotion);
    this.onFlash = options.onFlash || (() => {});

    this.width = 1440;
    this.height = 820;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.rockets = [];
    this.particles = [];
    this.smokes = [];
    this.confetti = [];
    this.floatingIcons = [];

    this.ambientSparkleTimer = 0;
    this.ambientSmokeTimer = 0;
    this.bbqHeatBoost = 0;
    this.sparklerBoost = 0;
    this.anchors = {
      sparkler: { nx: 0.09, ny: 0.58 },
      bbq: { nx: 0.746, ny: 0.76 },
      petasan: { nx: 0.21, ny: 0.82 }
    };
    this.rafId = null;
    this.lastTime = performance.now();

    this.resize();
    window.addEventListener("resize", () => this.resize());
  }

  setAnchors(anchors) {
    if (!anchors) return;
    this.anchors = { ...this.anchors, ...anchors };
  }

  setReducedMotion(reduced) {
    this.reducedMotion = reduced;
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    this.width = rect.width;
    this.height = rect.height;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(rect.width * this.dpr);
    this.canvas.height = Math.round(rect.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  start() {
    if (this.rafId) return;
    this.lastTime = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.05, (now - this.lastTime) / 1000);
      this.lastTime = now;
      this.update(dt);
      this.render();
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  stop() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  // Launch firework toward normalized coordinates (nx: 0..1, ny: 0..1)
  launchFirework(nx = 0.2 + Math.random() * 0.6, ny = 0.14 + Math.random() * 0.28, shape = null) {
    const startX = this.width * (nx + (Math.random() - 0.5) * 0.12);
    const startY = this.height * 0.72;
    const targetX = this.width * nx;
    const targetY = this.height * ny;
    const palette = FIREWORK_PALETTES[Math.floor(Math.random() * FIREWORK_PALETTES.length)];
    const shapes = ["peony", "ring", "heart", "willow", "star"];
    const pickedShape = shape || shapes[Math.floor(Math.random() * shapes.length)];

    if (this.reducedMotion) {
      this.explode(targetX, targetY, palette, pickedShape, 0.55);
      return;
    }

    this.audio?.playLaunch();
    this.rockets.push({
      x: startX,
      y: startY,
      startX,
      startY,
      targetX,
      targetY,
      t: 0,
      duration: 0.52 + Math.random() * 0.28,
      color: palette[0],
      palette,
      shape: pickedShape,
      trail: []
    });
  }

  launchBarrage(count = 6) {
    this.sparklerBoost = 3.2;
    for (let i = 0; i < count; i++) {
      window.setTimeout(() => {
        const nx = 0.12 + (i / Math.max(1, count - 1)) * 0.76 + (Math.random() - 0.5) * 0.08;
        const ny = 0.12 + Math.random() * 0.26;
        const shape = i === Math.floor(count / 2) ? "heart" : null;
        this.launchFirework(Math.max(0.08, Math.min(0.92, nx)), ny, shape);
      }, i * 240);
    }
  }

  explode(x, y, palette, shape = "peony", scale = 1) {
    this.audio?.playBurst(scale);
    this.onFlash(palette[0]);

    const baseCount = this.reducedMotion ? 22 : Math.round((shape === "heart" ? 56 : 64) * scale);
    for (let i = 0; i < baseCount; i++) {
      let vx, vy;
      const color = palette[i % palette.length];
      if (shape === "heart") {
        const a = (i / baseCount) * Math.PI * 2;
        const hx = 16 * Math.pow(Math.sin(a), 3);
        const hy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a));
        const speed = (6.8 + Math.random() * 2.2) * scale;
        vx = hx * speed * 1.15;
        vy = hy * speed * 1.15;
      } else if (shape === "ring") {
        const a = (i / baseCount) * Math.PI * 2;
        const speed = (135 + Math.random() * 14) * scale;
        vx = Math.cos(a) * speed;
        vy = Math.sin(a) * speed;
      } else if (shape === "star") {
        const a = (i / baseCount) * Math.PI * 2;
        const r = i % 2 === 0 ? 1 : 0.48;
        const speed = (155 * r + Math.random() * 25) * scale;
        vx = Math.cos(a) * speed;
        vy = Math.sin(a) * speed;
      } else if (shape === "willow") {
        const a = Math.random() * Math.PI * 2;
        const speed = (55 + Math.random() * 110) * scale;
        vx = Math.cos(a) * speed;
        vy = Math.sin(a) * speed - 20;
      } else {
        const a = Math.random() * Math.PI * 2;
        const speed = (40 + Math.random() * 155) * scale;
        vx = Math.cos(a) * speed;
        vy = Math.sin(a) * speed;
      }

      this.particles.push({
        x,
        y,
        vx,
        vy,
        life: 0,
        maxLife: shape === "willow" ? 1.55 + Math.random() * 0.45 : 0.85 + Math.random() * 0.45,
        size: shape === "willow" ? 2.4 : 2.1 + Math.random() * 1.8,
        color,
        gravity: shape === "willow" ? 120 : 88,
        drag: shape === "willow" ? 0.96 : 0.94,
        twinkle: Math.random() > 0.35
      });
    }

    // Soft glow puff
    this.smokes.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 14,
      vy: -10,
      r: 14,
      maxR: 62 * scale,
      life: 0,
      maxLife: 0.9,
      color: palette[0],
      alpha: 0.28
    });
  }

  // Trigger petasan (firecracker string bursts) around normalized position
  triggerPetasan(nx = 0.22, ny = 0.78, pops = 7) {
    this.sparklerBoost = 2.0;
    for (let i = 0; i < pops; i++) {
      window.setTimeout(() => {
        const px = this.width * (nx + (Math.random() - 0.5) * 0.08);
        const py = this.height * (ny + (Math.random() - 0.5) * 0.05);
        this.audio?.playPetasanPop();

        // Red & gold crackling sparks
        const count = this.reducedMotion ? 10 : 20;
        for (let k = 0; k < count; k++) {
          const a = Math.random() * Math.PI * 2;
          const speed = 70 + Math.random() * 170;
          this.particles.push({
            x: px,
            y: py,
            vx: Math.cos(a) * speed,
            vy: Math.sin(a) * speed - 60,
            life: 0,
            maxLife: 0.35 + Math.random() * 0.3,
            size: 2.2 + Math.random() * 1.8,
            color: k % 2 === 0 ? "#ffd166" : "#ff4d6d",
            gravity: 260,
            drag: 0.92,
            twinkle: true
          });
        }

        // Paper shreds
        for (let s = 0; s < 5; s++) {
          this.confetti.push({
            x: px,
            y: py,
            vx: (Math.random() - 0.5) * 180,
            vy: -130 - Math.random() * 120,
            w: 7,
            h: 4,
            rot: Math.random() * Math.PI,
            vrot: (Math.random() - 0.5) * 12,
            life: 0,
            maxLife: 1.8,
            color: s % 2 === 0 ? "#ef233c" : "#ffd166"
          });
        }

        // Smoke puff
        this.smokes.push({
          x: px,
          y: py,
          vx: (Math.random() - 0.5) * 18,
          vy: -32 - Math.random() * 18,
          r: 10,
          maxR: 48,
          life: 0,
          maxLife: 1.4,
          color: "#d8dbe9",
          alpha: 0.42
        });
      }, i * 115);
    }
  }

  // Trigger BBQ sizzle embers & aromatic smoke
  triggerBBQBurst(nx = 0.74, ny = 0.69) {
    this.bbqHeatBoost = 2.8;
    const bx = this.width * nx;
    const by = this.height * ny;
    this.audio?.playSizzle();

    // Glowing embers
    for (let i = 0; i < (this.reducedMotion ? 8 : 26); i++) {
      this.particles.push({
        x: bx + (Math.random() - 0.5) * this.width * 0.06,
        y: by,
        vx: (Math.random() - 0.5) * 44,
        vy: -55 - Math.random() * 110,
        life: 0,
        maxLife: 0.9 + Math.random() * 0.7,
        size: 1.8 + Math.random() * 2.2,
        color: Math.random() > 0.4 ? "#ff9f1c" : "#ff5400",
        gravity: -28,
        drag: 0.97,
        twinkle: true
      });
    }

    // Thick cozy smoke puffs
    for (let s = 0; s < 5; s++) {
      this.smokes.push({
        x: bx + (Math.random() - 0.5) * 28,
        y: by - 6,
        vx: 10 + Math.random() * 18,
        vy: -42 - Math.random() * 24,
        r: 12,
        maxR: 54,
        life: 0,
        maxLife: 2.2 + Math.random() * 0.6,
        color: "#f4ede4",
        alpha: 0.34
      });
    }
  }

  // Burst hearts/sparkles around a specific normalized point (e.g. zoomed-in friend)
  burstSparkles(nx, ny, color = "#ffd166", emojis = ["✨", "💖"]) {
    const x = this.width * nx;
    const y = this.height * ny;
    this.audio?.playSparkle();
    for (let i = 0; i < (this.reducedMotion ? 8 : 18); i++) {
      const a = Math.random() * Math.PI * 2;
      const speed = 55 + Math.random() * 110;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed - 30,
        life: 0,
        maxLife: 0.65 + Math.random() * 0.35,
        size: 2.8,
        color: i % 2 === 0 ? color : "#fff",
        gravity: 40,
        drag: 0.94,
        twinkle: true
      });
    }
    for (let j = 0; j < 4; j++) {
      this.floatingIcons.push({
        x: x + (Math.random() - 0.5) * 56,
        y: y + (Math.random() - 0.5) * 20,
        vx: (Math.random() - 0.5) * 32,
        vy: -65 - Math.random() * 40,
        text: emojis[j % emojis.length],
        life: 0,
        maxLife: 1.45,
        size: 18 + Math.random() * 8
      });
    }
  }

  // Grand Midnight Confetti Shower
  spawnConfettiShower(count = 110) {
    const colors = ["#ffd166", "#ff6b9d", "#2ec4b6", "#b58cff", "#60a5fa", "#fff"];
    for (let i = 0; i < (this.reducedMotion ? 35 : count); i++) {
      this.confetti.push({
        x: Math.random() * this.width,
        y: -15 - Math.random() * this.height * 0.25,
        vx: (Math.random() - 0.5) * 90,
        vy: 85 + Math.random() * 120,
        w: 6 + Math.random() * 5,
        h: 4 + Math.random() * 4,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 9,
        life: 0,
        maxLife: 3.8 + Math.random() * 2.2,
        color: colors[i % colors.length]
      });
    }
  }

  emitFloatingIcon(nx, ny, text) {
    this.floatingIcons.push({
      x: this.width * nx + (Math.random() - 0.5) * 30,
      y: this.height * ny,
      vx: (Math.random() - 0.5) * 24,
      vy: -55 - Math.random() * 35,
      text,
      life: 0,
      maxLife: 1.8,
      size: 18 + Math.random() * 6
    });
  }

  update(dt) {
    if (this.bbqHeatBoost > 0) this.bbqHeatBoost = Math.max(0, this.bbqHeatBoost - dt);
    if (this.sparklerBoost > 0) this.sparklerBoost = Math.max(0, this.sparklerBoost - dt);

    // Ambient gentle sparkler glitter near left trio & BBQ smoke on right
    if (!this.reducedMotion) {
      this.ambientSparkleTimer += dt;
      if (this.ambientSparkleTimer > (this.sparklerBoost > 0 ? 0.045 : 0.11)) {
        this.ambientSparkleTimer = 0;
        const sx = this.width * this.anchors.sparkler.nx;
        const sy = this.height * this.anchors.sparkler.ny;
        this.particles.push({
          x: sx + (Math.random() - 0.5) * 6,
          y: sy + (Math.random() - 0.5) * 6,
          vx: (Math.random() - 0.5) * 95,
          vy: (Math.random() - 0.5) * 95 - 20,
          life: 0,
          maxLife: 0.25 + Math.random() * 0.22,
          size: 1.4 + Math.random() * 1.4,
          color: Math.random() > 0.35 ? "#ffd166" : "#fff8d6",
          gravity: 130,
          drag: 0.94,
          twinkle: true
        });
      }

      this.ambientSmokeTimer += dt;
      if (this.ambientSmokeTimer > (this.bbqHeatBoost > 0 ? 0.18 : 0.48)) {
        this.ambientSmokeTimer = 0;
        this.smokes.push({
          x: this.width * (this.anchors.bbq.nx + (Math.random() - 0.5) * 0.025),
          y: this.height * this.anchors.bbq.ny,
          vx: 8 + Math.random() * 10,
          vy: -24 - Math.random() * 14,
          r: 8,
          maxR: this.bbqHeatBoost > 0 ? 40 : 28,
          life: 0,
          maxLife: 2.1,
          color: "#f4ede4",
          alpha: this.bbqHeatBoost > 0 ? 0.22 : 0.12
        });
      }
    }

    // Rockets
    for (let i = this.rockets.length - 1; i >= 0; i--) {
      const r = this.rockets[i];
      r.t += dt / r.duration;
      const ease = 1 - Math.pow(1 - Math.min(1, r.t), 2.2);
      r.x = r.startX + (r.targetX - r.startX) * ease;
      r.y = r.startY + (r.targetY - r.startY) * ease;
      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 10) r.trail.shift();
      if (r.t >= 1) {
        this.explode(r.targetX, r.targetY, r.palette, r.shape, 1);
        this.rockets.splice(i, 1);
      }
    }

    // Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vx *= Math.pow(p.drag, dt * 60);
      p.vy *= Math.pow(p.drag, dt * 60);
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }

    // Smokes
    for (let i = this.smokes.length - 1; i >= 0; i--) {
      const s = this.smokes[i];
      s.life += dt;
      if (s.life >= s.maxLife) {
        this.smokes.splice(i, 1);
        continue;
      }
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.r += (s.maxR - s.r) * dt * 2.2;
    }

    // Confetti
    for (let i = this.confetti.length - 1; i >= 0; i--) {
      const c = this.confetti[i];
      c.life += dt;
      if (c.life >= c.maxLife || c.y > this.height + 24) {
        this.confetti.splice(i, 1);
        continue;
      }
      c.x += c.vx * dt + Math.sin(c.life * 6 + i) * 18 * dt;
      c.y += c.vy * dt;
      c.vy += 65 * dt;
      c.rot += c.vrot * dt;
    }

    // Floating icons
    for (let i = this.floatingIcons.length - 1; i >= 0; i--) {
      const f = this.floatingIcons[i];
      f.life += dt;
      if (f.life >= f.maxLife) {
        this.floatingIcons.splice(i, 1);
        continue;
      }
      f.x += f.vx * dt;
      f.y += f.vy * dt;
    }
  }

  render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    // Smokes first (soft layer behind sparks)
    for (const s of this.smokes) {
      const p = s.life / s.maxLife;
      const alpha = s.alpha * (1 - p);
      if (alpha <= 0.005) continue;
      const grad = ctx.createRadialGradient(s.x, s.y, 2, s.x, s.y, s.r);
      grad.addColorStop(0, this.hexToRgba(s.color, alpha));
      grad.addColorStop(1, this.hexToRgba(s.color, 0));
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Rocket trails
    for (const r of this.rockets) {
      if (r.trail.length > 1) {
        ctx.strokeStyle = this.hexToRgba(r.color, 0.72);
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(r.trail[0].x, r.trail[0].y);
        for (let i = 1; i < r.trail.length; i++) {
          ctx.lineTo(r.trail[i].x, r.trail[i].y);
        }
        ctx.stroke();
      }
      ctx.fillStyle = "#fff8d6";
      ctx.beginPath();
      ctx.arc(r.x, r.y, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Glowing particles
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const p of this.particles) {
      const progress = p.life / p.maxLife;
      let alpha = 1 - progress;
      if (p.twinkle && Math.random() > 0.72) alpha *= 0.45;
      ctx.fillStyle = this.hexToRgba(p.color, Math.max(0, alpha));
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (1 - progress * 0.4), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Confetti
    for (const c of this.confetti) {
      const alpha = 1 - Math.max(0, (c.life - c.maxLife * 0.7) / (c.maxLife * 0.3));
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.fillStyle = this.hexToRgba(c.color, alpha);
      ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
      ctx.restore();
    }

    // Floating emojis
    for (const f of this.floatingIcons) {
      const alpha = 1 - f.life / f.maxLife;
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.font = `${f.size}px system-ui, "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    }
  }

  hexToRgba(hex, alpha) {
    if (!hex || hex[0] !== "#") return `rgba(255,255,255,${alpha})`;
    const clean = hex.replace("#", "");
    const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
    const n = parseInt(full, 16);
    const r = (n >> 16) & 255;
    const g = (n >> 8) & 255;
    const b = n & 255;
    return `rgba(${r},${g},${b},${alpha})`;
  }
}
