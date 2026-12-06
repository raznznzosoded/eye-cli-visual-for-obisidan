var __getOwnPropNames = Object.getOwnPropertyNames;
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};

// src/eye.js
var require_eye = __commonJS({
  "src/eye.js"(exports2, module2) {
    var presets = {
      blue: { iris: "#29bfff", accent: "#3347ec", sclera: "#d4f5ff", background: "#020714" },
      crimson: { iris: "#d52a42", accent: "#51d9c6", sclera: "#f2d5ce", background: "#0b0307" },
      dusk: { iris: "#9a8da8", accent: "#7e96b0", sclera: "#ded7d4", background: "#090a10" }
    };
    var defaults = { preset: "blue", ...presets.blue, mode: "auto", speed: "slow", density: 120, blink: true };
    var clamp = (n, a, b) => Math.max(a, Math.min(b, n));
    function normalize2(raw = {}) {
      if (!raw || typeof raw !== "object") raw = {};
      const preset = Object.hasOwn(presets, raw.preset) ? raw.preset : defaults.preset;
      const result = { ...defaults, ...presets[preset], preset };
      for (const k of ["iris", "accent", "sclera", "background"]) if (typeof raw[k] === "string" && /^#[0-9a-f]{6}$/i.test(raw[k])) result[k] = raw[k];
      if (["auto", "pointer"].includes(raw.mode)) result.mode = raw.mode;
      if (["slow", "medium"].includes(raw.speed)) result.speed = raw.speed;
      if (typeof raw.density === "number" && Number.isFinite(raw.density)) result.density = clamp(Math.round(raw.density), 70, 160);
      if (typeof raw.blink === "boolean") result.blink = raw.blink;
      return result;
    }
    function gazeTarget(x, y, w, h) {
      return { x: clamp(x / Math.max(1, w) * 2 - 1, -1, 1), y: clamp(y / Math.max(1, h) * 2 - 1, -1, 1) };
    }
    function blinkAt(t) {
      if (t < 0 || t > 0.24) return 0;
      return Math.sin(Math.PI * t / 0.24) ** 0.7;
    }
    function hash(x, y) {
      const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
      return n - Math.floor(n);
    }
    function sample(x, y, pose, s) {
      const arch = Math.sqrt(Math.max(0, 1 - (x / 0.96) ** 2));
      const center = -0.025 + 0.035 * x;
      const upper = center - 0.38 * arch * (1 - pose.blink);
      const lower = center + 0.32 * arch * (1 - pose.blink);
      if (Math.abs(x) >= 0.96 || y < upper || y > lower) return { region: "outside", light: 0 };
      const ix = pose.x * 0.22, iy = pose.y * 0.1 - 0.015;
      const dx = x - ix, dy = y - iy;
      const r = Math.hypot(dx, dy);
      const angle = Math.atan2(dy, dx);
      if (r < 0.16) {
        const glint = Math.exp(-((dx + 0.048) ** 2 + (dy + 0.058) ** 2) / 12e-4);
        return { region: "pupil", light: glint };
      }
      if (r < 0.39) {
        const fibers = 0.5 + 0.5 * Math.sin(angle * 43 + Math.sin(angle * 17) * 2.1 + r * 25);
        const fine = 0.5 + 0.5 * Math.sin(angle * 91 - r * 45);
        const ring = Math.sin(r * 46 + angle * 3);
        return { region: "iris", light: clamp(0.24 + fibers * 0.35 + fine * 0.15 + ring * 0.09, 0, 1), accent: fibers < 0.32 };
      }
      return { region: "sclera", light: clamp(0.75 - 0.45 * Math.abs(x) - 0.3 * Math.abs(y) + 0.12 * Math.sin(x * 34 + y * 22), 0.2, 1) };
    }
    module2.exports = { presets, defaults, normalize: normalize2, gazeTarget, blinkAt, sample, hash, clamp };
  }
});

// src/view.js
var require_view = __commonJS({
  "src/view.js"(exports2, module2) {
    var { presets, normalize: normalize2, sample, hash, gazeTarget, blinkAt } = require_eye();
    var glyphs = ".:;irsXA253hMH#@";
    function rgb(hex) {
      return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    }
    function color(hex, light, alpha = 1) {
      const c = rgb(hex).map((v) => Math.round(v * Math.max(0, Math.min(1, light))));
      return `rgba(${c.join(",")},${alpha})`;
    }
    var EyeDisplay2 = class {
      constructor(root, settings, onChange) {
        this.root = root;
        this.settings = normalize2(settings);
        this.onChange = onChange;
        this.pose = { x: 0, y: 0, blink: 0 };
        this.target = { x: 0, y: 0 };
        this.last = 0;
        this.nextLook = 0;
        this.nextBlink = 3;
        this.blinkStart = -1;
        this.visible = true;
        this.running = false;
        this.lastPointer = 0;
        this.doc = root.ownerDocument;
        this.win = this.doc.defaultView;
        root.innerHTML = "";
        root.classList.add("ascii-eye-shell");
        this.canvas = this.doc.createElement("canvas");
        this.canvas.className = "ascii-eye-canvas";
        this.canvas.setAttribute("aria-label", "\u0410\u043D\u0438\u043C\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0439 \u0433\u043B\u0430\u0437 \u0438\u0437 \u0441\u0438\u043C\u0432\u043E\u043B\u043E\u0432");
        root.appendChild(this.canvas);
        this.button = this.doc.createElement("button");
        this.button.className = "ascii-eye-toggle";
        this.button.textContent = "+";
        this.button.setAttribute("aria-label", "\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438");
        this.button.setAttribute("aria-expanded", "false");
        root.appendChild(this.button);
        this.panel = this.doc.createElement("div");
        this.panel.className = "ascii-eye-panel";
        this.panel.hidden = true;
        root.appendChild(this.panel);
        this.button.onclick = () => {
          this.panel.hidden = !this.panel.hidden;
          this.button.textContent = this.panel.hidden ? "+" : "\u2212";
          this.button.setAttribute("aria-expanded", String(!this.panel.hidden));
          this.button.setAttribute("aria-label", this.panel.hidden ? "\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438" : "\u0417\u0430\u043A\u0440\u044B\u0442\u044C \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438");
        };
        this.buildPanel();
        this.pointer = (e) => {
          if (this.settings.mode !== "pointer") return;
          const win = this.root.ownerDocument.defaultView;
          this.target = gazeTarget(e.clientX, e.clientY, win.innerWidth, win.innerHeight);
          this.lastPointer = this.win.performance.now();
        };
        this.doc = root.ownerDocument;
        this.doc.addEventListener("pointermove", this.pointer, { passive: true });
        this.doc.addEventListener("pointerdown", this.pointer, { passive: true });
        this.visibility = () => this.updateRunning();
        this.doc.addEventListener("visibilitychange", this.visibility);
        this.resize = new this.win.ResizeObserver(() => {
          this.needsMeasure = true;
          if (this.running) {
            this.measure();
            this.draw();
          }
        });
        this.resize.observe(root);
        this.intersection = new this.win.IntersectionObserver((entries) => {
          this.visible = entries[0].isIntersecting;
          this.updateRunning();
        });
        this.intersection.observe(root);
        this.measure();
        this.updateRunning();
      }
      buildPanel() {
        this.panel.innerHTML = "";
        const select = (title, key, opts) => {
          const label = this.doc.createElement("label");
          label.textContent = title;
          const el = this.doc.createElement("select");
          for (const [v, t] of opts) {
            const o = this.doc.createElement("option");
            o.value = v;
            o.textContent = t;
            el.appendChild(o);
          }
          el.value = this.settings[key];
          el.onchange = () => {
            if (key === "preset") this.settings = normalize2({ ...this.settings, ...presets[el.value], preset: el.value });
            else this.settings = normalize2({ ...this.settings, [key]: el.value });
            this.changed();
            this.buildPanel();
          };
          label.appendChild(el);
          this.panel.appendChild(label);
        };
        select("\u041F\u0440\u0435\u0441\u0435\u0442", "preset", [["blue", "\u0413\u043E\u043B\u0443\u0431\u043E\u0439"], ["crimson", "\u041A\u0440\u0430\u0441\u043D\u044B\u0439"], ["dusk", "\u0421\u043F\u043E\u043A\u043E\u0439\u043D\u044B\u0439"]]);
        select("\u0412\u0437\u0433\u043B\u044F\u0434", "mode", [["auto", "\u0410\u0432\u0442\u043E\u043D\u043E\u043C\u043D\u044B\u0439"], ["pointer", "\u0417\u0430 \u0443\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u0435\u043C"]]);
        select("\u0421\u043A\u043E\u0440\u043E\u0441\u0442\u044C", "speed", [["slow", "\u041C\u0435\u0434\u043B\u0435\u043D\u043D\u0430\u044F"], ["medium", "\u0421\u0440\u0435\u0434\u043D\u044F\u044F"]]);
        for (const [key, title] of [["iris", "\u0420\u0430\u0434\u0443\u0436\u043A\u0430"], ["accent", "\u0410\u043A\u0446\u0435\u043D\u0442"], ["sclera", "\u0411\u0435\u043B\u043E\u043A"], ["background", "\u0424\u043E\u043D"]]) {
          const label = this.doc.createElement("label");
          label.textContent = title;
          const input = this.doc.createElement("input");
          input.type = "color";
          input.value = this.settings[key];
          input.oninput = () => {
            this.settings[key] = input.value;
            this.changed();
          };
          label.appendChild(input);
          this.panel.appendChild(label);
        }
        const density = this.doc.createElement("label");
        density.textContent = "\u041F\u043B\u043E\u0442\u043D\u043E\u0441\u0442\u044C \u0441\u0438\u043C\u0432\u043E\u043B\u043E\u0432";
        const range = this.doc.createElement("input");
        range.type = "range";
        range.min = "70";
        range.max = "160";
        range.value = this.settings.density;
        range.oninput = () => {
          this.settings.density = +range.value;
          this.changed();
        };
        density.appendChild(range);
        this.panel.appendChild(density);
        const blink = this.doc.createElement("label");
        blink.textContent = "\u041C\u043E\u0440\u0433\u0430\u043D\u0438\u0435";
        const check = this.doc.createElement("input");
        check.type = "checkbox";
        check.checked = this.settings.blink;
        check.onchange = () => {
          this.settings.blink = check.checked;
          this.changed();
        };
        blink.appendChild(check);
        this.panel.appendChild(blink);
        const note = this.doc.createElement("div");
        note.className = "ascii-eye-note";
        note.textContent = "\u0423\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044C \u043E\u0442\u0441\u043B\u0435\u0436\u0438\u0432\u0430\u0435\u0442\u0441\u044F \u0442\u043E\u043B\u044C\u043A\u043E \u0432\u043D\u0443\u0442\u0440\u0438 \u043E\u043A\u043D\u0430. \u041D\u0430 \u0441\u0435\u043D\u0441\u043E\u0440\u043D\u043E\u043C \u044D\u043A\u0440\u0430\u043D\u0435 \u0434\u043E\u0441\u0442\u0443\u043F\u043D\u043E \u043A\u0430\u0441\u0430\u043D\u0438\u0435; \u0430\u0432\u0442\u043E\u043D\u043E\u043C\u043D\u044B\u0439 \u0440\u0435\u0436\u0438\u043C \u0440\u0430\u0431\u043E\u0442\u0430\u0435\u0442 \u0431\u0435\u0437 \u0443\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044F.";
        this.panel.appendChild(note);
      }
      changed() {
        this.settings = normalize2(this.settings);
        this.onChange({ ...this.settings });
        if (this.running) this.draw();
      }
      measure() {
        const rect = this.root.getBoundingClientRect();
        this.width = Math.max(1, rect.width);
        this.height = Math.max(1, rect.height);
        const dpr = Math.min(this.win.devicePixelRatio || 1, 2, Math.sqrt(4e6 / (this.width * this.height)), 16384 / this.width, 16384 / this.height);
        this.canvas.width = Math.max(1, Math.round(this.width * dpr));
        this.canvas.height = Math.max(1, Math.round(this.height * dpr));
        this.ctx = this.canvas.getContext("2d");
        this.ctx.setTransform(this.canvas.width / this.width, 0, 0, this.canvas.height / this.height, 0, 0);
        this.needsMeasure = false;
      }
      updateRunning() {
        const should = this.visible && !this.doc.hidden && this.root.isConnected;
        if (should && !this.running) {
          this.running = true;
          this.last = null;
          this.lastFrame = null;
          if (this.needsMeasure) this.measure();
          this.raf = this.win.requestAnimationFrame((t) => this.tick(t));
        } else if (!should && this.running) {
          this.running = false;
          this.win.cancelAnimationFrame(this.raf);
        }
      }
      tick(ms) {
        if (!this.running) return;
        if (this.lastFrame !== null && ms - this.lastFrame < 1e3 / 30) {
          this.raf = this.win.requestAnimationFrame((t2) => this.tick(t2));
          return;
        }
        this.lastFrame = ms;
        const dt = this.last !== null ? Math.min((ms - this.last) / 1e3, 0.08) : 0;
        this.last = ms;
        this.time = (this.time || 0) + dt;
        const t = this.time;
        if (this.settings.mode === "auto" && t >= this.nextLook) {
          this.target = { x: Math.random() * 1.7 - 0.85, y: Math.random() * 1.5 - 0.75 };
          this.nextLook = t + (this.settings.speed === "slow" ? 2.8 : 1.3) + Math.random() * 2.5;
        }
        const ease = 1 - Math.exp(-dt * (this.settings.speed === "slow" ? 1.5 : 2.8));
        this.pose.x += (this.target.x - this.pose.x) * ease;
        this.pose.y += (this.target.y - this.pose.y) * ease;
        if (this.settings.blink && t >= this.nextBlink) {
          this.blinkStart = t;
          this.nextBlink = t + 3 + Math.random() * 5;
        }
        this.pose.blink = this.settings.blink ? blinkAt(t - this.blinkStart) : 0;
        this.draw();
        this.raf = this.win.requestAnimationFrame((t2) => this.tick(t2));
      }
      draw() {
        if (!this.running || !this.ctx) return;
        const ctx = this.ctx, w = this.width, h = this.height, s = this.settings;
        ctx.fillStyle = s.background;
        ctx.fillRect(0, 0, w, h);
        const cols = s.density, cw = w / cols, font = Math.max(4, cw * 1.72), rows = Math.min(Math.ceil(h / (font * 0.98)), Math.floor(24e3 / cols)), ch = h / rows;
        ctx.font = `bold ${font}px monospace`;
        ctx.textBaseline = "middle";
        const scale = Math.min(w * 0.49, h * 0.88);
        const t = this.time || 0;
        for (let row = 0; row < rows; row++) {
          const py = (row + 0.5) * ch;
          for (let col = 0; col < cols; col++) {
            const px = (col + 0.5) * cw, x = (px - w / 2) / scale, y = (py - h / 2) / scale;
            const n = hash(col, row), a = sample(x, y, this.pose, s);
            let shade, light, char;
            if (a.region === "outside") {
              const cloud = Math.sin(x * 8 + y * 11 + t * 0.15) + Math.sin(x * 17 - y * 8) + Math.sin(y * 27 + x * 4);
              const spark = n > 0.965 || cloud > 1.8 && n > 0.55;
              if (!spark) continue;
              shade = n > 0.86 ? s.accent : s.iris;
              light = 0.15 + Math.max(0, cloud) * 0.12 + n * 0.14;
              char = glyphs[Math.floor(n * glyphs.length)];
            } else if (a.region === "pupil") {
              if (a.light < 0.09) continue;
              shade = s.sclera;
              light = a.light;
              char = "@";
            } else {
              shade = a.region === "sclera" ? s.sclera : a.accent ? s.accent : s.iris;
              light = (0.48 + 0.52 * a.light) * (0.82 + n * 0.18);
              char = glyphs[Math.min(glyphs.length - 1, Math.floor((0.36 + a.light * 0.55 + n * 0.08) * (glyphs.length - 1)))];
            }
            ctx.fillStyle = color(shade, light);
            ctx.fillText(char, px, py);
          }
        }
      }
      destroy() {
        this.running = false;
        this.win.cancelAnimationFrame(this.raf);
        this.resize.disconnect();
        this.intersection.disconnect();
        this.doc.removeEventListener("visibilitychange", this.visibility);
        this.doc.removeEventListener("pointermove", this.pointer);
        this.doc.removeEventListener("pointerdown", this.pointer);
        this.root.innerHTML = "";
      }
    };
    module2.exports = { EyeDisplay: EyeDisplay2 };
  }
});

// src/main.js
var { Plugin, ItemView } = require("obsidian");
var { normalize } = require_eye();
var { EyeDisplay } = require_view();
var VIEW = "ascii-eye-view";
var EyeView = class extends ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    this.plugin = plugin;
  }
  getViewType() {
    return VIEW;
  }
  getDisplayText() {
    return "ASCII Eye";
  }
  getIcon() {
    return "eye";
  }
  async onOpen() {
    this.contentEl.classList.add("ascii-eye-view");
    this.root = this.contentEl.createDiv();
    this.display = new EyeDisplay(this.root, this.plugin.settings, (s) => this.plugin.updateSettings(s, this));
  }
  async onClose() {
    if (this.display) {
      this.display.destroy();
      this.display = null;
    }
    if (this.root) {
      this.root.remove();
      this.root = null;
    }
  }
};
module.exports = class EyePlugin extends Plugin {
  async onload() {
    this.settings = normalize(await this.loadData());
    this.pendingSave = null;
    this.saveTimer = null;
    this.saving = null;
    this.registerView(VIEW, (leaf) => new EyeView(leaf, this));
    this.addRibbonIcon("eye", "\u041E\u0442\u043A\u0440\u044B\u0442\u044C ASCII Eye", () => this.activate());
    this.addCommand({ id: "open-ascii-eye", name: "\u041E\u0442\u043A\u0440\u044B\u0442\u044C ASCII Eye", callback: () => this.activate() });
  }
  updateSettings(settings, source) {
    this.settings = normalize(settings);
    for (const leaf of this.app.workspace.getLeavesOfType(VIEW)) {
      const view = leaf.view;
      if (view !== source && view.display) {
        view.display.settings = { ...this.settings };
        view.display.buildPanel();
        view.display.draw();
      }
    }
    this.pendingSave = { ...this.settings };
    clearTimeout(this.saveTimer);
    this.saveTimer = setTimeout(() => {
      this.saveTimer = null;
      this.flushSettings();
    }, 250);
  }
  flushSettings() {
    if (this.saving) return this.saving;
    if (!this.pendingSave) return Promise.resolve();
    const snapshot = this.pendingSave;
    this.pendingSave = null;
    let failed = false;
    this.saving = Promise.resolve().then(() => this.saveData(snapshot)).catch((error) => {
      failed = true;
      if (!this.pendingSave) this.pendingSave = snapshot;
      console.error("ASCII Eye: failed to save settings", error);
    }).then(() => {
      this.saving = null;
      if (this.pendingSave && !this.saveTimer && (!failed || this.pendingSave !== snapshot)) return this.flushSettings();
    });
    return this.saving;
  }
  async activate() {
    let leaf = this.app.workspace.getLeavesOfType(VIEW)[0];
    if (!leaf) {
      leaf = this.app.workspace.getLeaf("tab");
      await leaf.setViewState({ type: VIEW, active: true });
    }
    this.app.workspace.revealLeaf(leaf);
  }
  async onunload() {
    for (const leaf of this.app.workspace.getLeavesOfType(VIEW)) leaf.detach();
    clearTimeout(this.saveTimer);
    this.saveTimer = null;
    await this.flushSettings();
  }
};
