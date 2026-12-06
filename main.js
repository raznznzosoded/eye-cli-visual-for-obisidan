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
      dusk: { iris: "#9a8da8", accent: "#7e96b0", sclera: "#ded7d4", background: "#090a10" },
      aurora: { iris: "#4ed9b0", accent: "#805fe8", sclera: "#d5fff1", background: "#03130f" },
      ember: { iris: "#ff873d", accent: "#d43c39", sclera: "#ffe5bf", background: "#160905" },
      violet: { iris: "#ac78ff", accent: "#eb75c6", sclera: "#f5e1ff", background: "#10071a" },
      ocean: { iris: "#248fba", accent: "#43dfd0", sclera: "#d3faf5", background: "#03101a" },
      gold: { iris: "#e9bb55", accent: "#a8833d", sclera: "#fff1ca", background: "#141006" },
      rose: { iris: "#f481a2", accent: "#a95582", sclera: "#ffe2ec", background: "#180912" },
      frost: { iris: "#9bc9ef", accent: "#718bd7", sclera: "#f1f8ff", background: "#08101b" }
    };
    var defaults = { preset: "blue", ...presets.blue, mode: "auto", speed: "slow", density: 150, fieldDensity: 58, fiberDensity: 70, glow: 35, cloudStretch: 0, farCloud: 100, impact: 100, localGlow: 0, glitch: 0, colorGlitch: 0, cornerSharpness: 50, cornerPoints: 0, tension: 0, eyeLength: 50, leftCornerHeight: 50, rightCornerHeight: 50, blink: true, dirt: 0, mapEnabled: false, mapSpeed: 25, mapDirection: "left", mapVisibility: 45, mapSoftness: 50, blackBackground: false, rainEnabled: false, rainSpeed: 50, rainDensity: 45, rainVisibility: 50, lashes: 25, browIntensity: 0, browBlur: 50, browScatter: 50 };
    var clamp = (n, a, b) => Math.max(a, Math.min(b, n));
    function normalize2(raw = {}) {
      if (!raw || typeof raw !== "object") raw = {};
      const preset = Object.hasOwn(presets, raw.preset) ? raw.preset : defaults.preset;
      const result = { ...defaults, ...presets[preset], preset, language: raw.language === "en" ? "en" : "ru" };
      for (const k of ["iris", "accent", "sclera", "background"]) if (typeof raw[k] === "string" && /^#[0-9a-f]{6}$/i.test(raw[k])) result[k] = raw[k];
      if (["auto", "pointer"].includes(raw.mode)) result.mode = raw.mode;
      if (["slow", "medium"].includes(raw.speed)) result.speed = raw.speed;
      if (typeof raw.density === "number" && Number.isFinite(raw.density)) result.density = clamp(Math.round(raw.density), 70, 160);
      for (const k of ["fieldDensity", "fiberDensity", "glow", "cloudStretch", "farCloud", "impact", "localGlow", "cornerSharpness", "cornerPoints", "tension", "eyeLength", "leftCornerHeight", "rightCornerHeight", "dirt", "mapSpeed", "mapVisibility", "mapSoftness", "rainSpeed", "rainDensity", "rainVisibility", "lashes", "browIntensity", "browBlur", "browScatter"]) if (typeof raw[k] === "number" && Number.isFinite(raw[k])) result[k] = clamp(Math.round(raw[k]), 0, 100);
      for (const k of ["glitch", "colorGlitch"]) if (typeof raw[k] === "number" && Number.isFinite(raw[k])) result[k] = clamp(Math.round(raw[k]), 0, 200);
      if (!(typeof raw.tension === "number" && Number.isFinite(raw.tension)) && raw.mood === "tense") result.tension = 100;
      if (typeof raw.blink === "boolean") result.blink = raw.blink;
      if (typeof raw.mapEnabled === "boolean") result.mapEnabled = raw.mapEnabled;
      if (typeof raw.rainEnabled === "boolean") result.rainEnabled = raw.rainEnabled;
      if (typeof raw.blackBackground === "boolean") result.blackBackground = raw.blackBackground;
      if (["left", "right", "up", "down"].includes(raw.mapDirection)) result.mapDirection = raw.mapDirection;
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
    function rainGlyph(col, row, time, rows, density, phase = time * 8.5) {
      if (!density || hash(col, 901) >= density / 100) return null;
      const length = 5 + Math.floor(hash(col, 902) * 9), period = Math.max(1, rows) + 2 * length + 8, rate = 0.65 + hash(col, 903) * 0.7, head = (Math.floor(phase * rate + hash(col, 904) * period) % period + period) % period - length;
      const age = head - row;
      if (age < 0 || age >= length) return null;
      const chars = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ:;+=*";
      return { char: chars[Math.floor(hash(col * 73 + row, Math.floor(time * 2) + 905) * chars.length)], light: age === 0 ? 1 : 0.15 + 0.65 * (1 - age / length) };
    }
    function cloudCoordinates(x, y, stretch) {
      return { x: x / (1 + stretch / 100 * 2), y };
    }
    function farVisibility(x, y, amount) {
      const r = Math.hypot(x, y), d = Math.max(0, r - 1);
      return Math.exp(-d * d * (1 - amount / 100) * 0.65);
    }
    function impactWave(age, amount) {
      return age >= 0 && age < 1.6 ? amount / 100 * Math.exp(-age * 2) * Math.sin(age * 10) : 0;
    }
    function localHighlight(col, row, amount) {
      return hash(Math.floor(col / 2) + 197, row + 31) > 0.985 ? amount / 100 : 0;
    }
    function glitchOffset(row, t, amount, colored = false) {
      if (!amount) return 0;
      const epoch = Math.floor(t * 8);
      if (hash(epoch, 13) < (colored ? 0.58 : 0.78)) return 0;
      const band = Math.floor(row / 2);
      return hash(band, epoch + 73) > (colored ? 0.88 : 0.95) ? (hash(band + 4, epoch) - 0.5) * amount / 100 : 0;
    }
    function rainbowEnvelope(progress) {
      return progress > 0 && progress < 1 ? 4 * progress * (1 - progress) : 0;
    }
    function mapOffset(time, speed, direction) {
      const d = time * speed * 8e-4;
      if (!d) return { x: 0, y: 0 };
      return { x: direction === "left" ? -d : direction === "right" ? d : 0, y: direction === "up" ? -d : direction === "down" ? d : 0 };
    }
    function mapField(x, y, softness) {
      const warpX = x + 0.33 * Math.sin(y * 1.3) + 0.18 * Math.sin(y * 3.1 + x), warpY = y + 0.28 * Math.sin(x * 1.1) + 0.14 * Math.sin(x * 2.7 - y);
      const a = Math.sin(warpX * 2.3) + Math.sin(warpY * 2.5) + 0.6 * Math.sin(warpX * 2.1 + warpY * 1.7);
      const edge = Math.abs(a - 0.25);
      return Math.max(0, 1 - edge / (0.2 + softness / 100 * 0.65));
    }
    function dirtGlyph(col, row, amount) {
      if (!amount) return null;
      const tx = Math.floor(col / 12), ty = Math.floor(row / 6), x = col - tx * 12, y = row - ty * 6;
      const seed = hash(tx + 507, ty + 911);
      if (seed >= amount / 100 * 0.24) return null;
      const size = hash(tx + 4, ty + 8) < 0.5 ? 1 + Math.floor(hash(tx + 2, ty + 7) * 2) : 5 + Math.floor(hash(tx + 8, ty + 4) * 4);
      if (x >= 4 || y >= 2 || y * 4 + x >= size) return null;
      return [".", ":", "+", "x"][Math.floor(hash(tx * 5 + x, ty * 5 + y) * 4)];
    }
    function eyeScale(w, h, s) {
      const width = 0.96 + (s.eyeLength - 50) * 4e-3, extreme = Math.max(Math.abs(s.leftCornerHeight - 50), Math.abs(s.rightCornerHeight - 50)) / 50;
      let scale = Math.min(w * 0.49 / Math.max(1, width + 0.3), h * (0.88 - 0.28 * extreme));
      if (s.lashes) {
        let top = 0;
        for (let i = 0; i <= 200; i++) {
          const x = width * (-1 + 2 * i / 200);
          top = Math.max(top, -upperEdge(x, { blink: 0 }, s) + s.lashes * 18e-4);
        }
        scale = Math.min(scale, h * 0.45 / (top + 0.075));
      }
      if (s.browIntensity) {
        let top = 0;
        for (let i = 0; i <= 200; i++) {
          const x = width * (-0.84 + 1.68 * i / 200), nx = x / width;
          top = Math.max(top, -upperEdge(x, { blink: 0 }, s) + 0.14 + 0.035 * (1 - nx * nx) + 0.025 + s.browScatter * 1e-3 + 8e-3 + s.browBlur * 5e-4);
        }
        scale = Math.min(scale, h * 0.45 / (top + 0.075));
      }
      return scale;
    }
    function upperEdge(x, pose, s) {
      const width = 0.96 + ((s.eyeLength ?? 50) - 50) * 4e-3, nx = x / width, arch = Math.max(0, 1 - nx * nx) ** (0.25 + (s.cornerSharpness ?? 50) * 5e-3), t = (s.tension ?? 0) / 100, left = ((s.leftCornerHeight ?? 50) - 50) * -3e-3, right = ((s.rightCornerHeight ?? 50) - 50) * -3e-3;
      return -0.025 + 0.08 * x + 0.025 * Math.sin(x * 4) + left * (1 - nx) / 2 + right * (1 + nx) / 2 - ((0.39 + 0.045 * x) * (1 - t) + (0.12 - 0.035 * nx) * t) * arch * (1 - pose.blink);
    }
    function browField(x, y, pose, s) {
      const width = 0.96 + (s.eyeLength - 50) * 4e-3, nx = x / width;
      if (Math.abs(nx) > 0.84 || !s.browIntensity) return 0;
      const scatter = s.browScatter / 100, center = upperEdge(x, pose, s) - 0.14 - 0.035 * (1 - nx * nx), spread = 0.025 + scatter * 0.1, blur = 8e-3 + s.browBlur * 5e-4, dist = Math.abs(y - center), edge = clamp((spread + blur - dist) / blur, 0, 1);
      return s.browIntensity / 100 * edge * Math.max(0, 1 - nx * nx) * (0.85 - 0.25 * scatter);
    }
    function sample(x, y, pose, s) {
      const width = 0.96 + ((s.eyeLength ?? 50) - 50) * 4e-3;
      const nx = x / width, arch = Math.max(0, 1 - nx * nx) ** (0.25 + (s.cornerSharpness ?? 50) * 5e-3);
      const t = (s.tension ?? 0) / 100, aperture = 1 - pose.blink;
      const left = ((s.leftCornerHeight ?? 50) - 50) * -3e-3, right = ((s.rightCornerHeight ?? 50) - 50) * -3e-3;
      const center = -0.025 + 0.08 * x + 0.025 * Math.sin(x * 4) + left * (1 - nx) / 2 + right * (1 + nx) / 2;
      let upper = center - ((0.39 + 0.045 * x) * (1 - t) + (0.12 - 0.035 * nx) * t) * arch * aperture;
      let lower = center + ((0.33 - 0.025 * x) * (1 - t) + (0.3 - 0.055 * nx) * t) * arch * aperture;
      const baseInside = Math.abs(x) < width && y >= upper && y <= lower;
      const extension = (s.cornerPoints ?? 0) * 3e-3, side = Math.sign(x) || 1, root = side * width * 0.82, tip = width + extension;
      let wedge = false;
      if (extension > 0 && Math.abs(x) >= Math.abs(root) && Math.abs(x) < tip) {
        const u = (Math.abs(x) - Math.abs(root)) / (tip - Math.abs(root));
        const rootNx = root / width, rootArch = Math.max(0, 1 - rootNx * rootNx) ** (0.25 + (s.cornerSharpness ?? 50) * 5e-3);
        const rootCenter = -0.025 + 0.08 * root + 0.025 * Math.sin(root * 4) + left * (1 - rootNx) / 2 + right * (1 + rootNx) / 2;
        const tipX = side * width, cornerCenter = -0.025 + 0.08 * tipX + 0.025 * Math.sin(tipX * 4) + (side < 0 ? left : right);
        const mid = rootCenter + (cornerCenter - rootCenter) * (Math.abs(x) - Math.abs(root)) / (width - Math.abs(root));
        const top = mid - ((0.39 + 0.045 * root) * (1 - t) + (0.12 - 0.035 * rootNx) * t) * rootArch * aperture * (1 - u), bottom = mid + ((0.33 - 0.025 * root) * (1 - t) + (0.3 - 0.055 * rootNx) * t) * rootArch * aperture * (1 - u);
        wedge = y >= top && y <= bottom;
        if (wedge && !baseInside) {
          upper = top;
          lower = bottom;
        }
      }
      if (!baseInside && !wedge) {
        const distance = y < upper ? upper - y : y - lower;
        const upperLid = y < upper, thickness = 0.065;
        const length = (s.lashes ?? 0) / 100 * 0.18, spacing = 0.085, rootX = Math.round(x / spacing) * spacing, dx2 = x - rootX;
        if (upperLid && Math.abs(rootX) < width * 0.88 && length > 0 && distance > 0.015 && distance < length && Math.abs(dx2 - distance * 0.22 * Math.sign(rootX || 1)) < 9e-3) return { region: "lash", light: 1 - distance / (length * 1.4) };
        if (Math.abs(x) < width - 0.02 && distance < thickness && distance > 8e-3) return { region: "lid", upper: upperLid, light: clamp((1 - distance / thickness) * arch, 0, 1) };
        return { region: "outside", light: 0 };
      }
      const ix = pose.x * 0.22 + 0.035, iy = pose.y * 0.1 - 0.015;
      const dx = x - ix, dy = y - iy;
      const r = Math.hypot(dx, dy);
      const angle = Math.atan2(dy, dx);
      if (r < 0.16) {
        const glint = Math.exp(-((dx + 0.048) ** 2 + (dy + 0.058) ** 2) / 12e-4);
        return { region: "pupil", light: glint };
      }
      if (r < 0.46 + 0.012 * Math.sin(angle * 5) + 8e-3 * Math.sin(angle * 11)) {
        const fibers = 0.5 + 0.5 * Math.sin(angle * 43 + Math.sin(angle * 17) * 2.1 + r * 2);
        const fine = 0.5 + 0.5 * Math.sin(angle * 91 + r * 4);
        const ring = Math.sin(r * 46 + angle * 3);
        const rim = Math.exp(-(((r - 0.45) / 0.024) ** 2));
        const collar = Math.exp(-(((r - 0.185) / 0.032) ** 2));
        const illumination = 0.22 * Math.sin(angle) + 0.12 * Math.cos(angle + 1.1);
        const glint = Math.exp(-((dx + 0.105) ** 2 + (dy + 0.115) ** 2) / 11e-4);
        return { region: "iris", light: clamp(0.24 + fibers * 0.45 + fine * 0.22 + ring * 0.1 + illumination - rim * 0.45 - collar * 0.16 + glint * 0.65, 0, 1), accent: fibers < 0.25, glint };
      }
      const edge = Math.min(y - upper, lower - y);
      const shadow = 0.4 * Math.exp(-edge / 0.045) + t * 0.22 * Math.exp(-(y - upper) / 0.1);
      return { region: "sclera", light: clamp(0.94 - 0.28 * Math.abs(x) - 0.27 * Math.abs(y) - shadow + 0.05 * Math.sin(x * 34 + y * 22), 0.12, 1) };
    }
    function fieldPoint(x, y, wave, t) {
      if (!wave) return { x, y };
      const r = Math.hypot(x, y) + 0.01;
      const d = clamp(wave, -1, 1) * 0.075 * Math.sin(r * 8 - t * 5) * Math.exp(-r * 0.7);
      return { x: x + x / r * d, y: y + y / r * d };
    }
    function chooseGlyph(tone, angle, noise) {
      if (tone < 0.16) return ".";
      if (tone < 0.28) return Math.abs(Math.cos(angle)) > 0.55 ? "-" : "_";
      if (tone < 0.4) return noise > 0.5 ? ":" : ".";
      if (tone < 0.52) return noise > 0.55 ? "+" : ":";
      if (tone < 0.68) return noise > 0.55 ? "x" : "+";
      if (tone < 0.82) return noise > 0.55 ? "X" : "x";
      return noise > 0.7 ? "*" : noise > 0.35 ? "#" : "%";
    }
    module2.exports = { presets, defaults, normalize: normalize2, gazeTarget, blinkAt, sample, hash, clamp, fieldPoint, chooseGlyph, cloudCoordinates, farVisibility, impactWave, localHighlight, glitchOffset, rainbowEnvelope, mapOffset, mapField, dirtGlyph, eyeScale, browField, rainGlyph };
  }
});

// src/i18n.js
var require_i18n = __commonJS({
  "src/i18n.js"(exports2, module2) {
    var english = {
      "\u0410\u043D\u0438\u043C\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0439 \u0433\u043B\u0430\u0437 \u0438\u0437 \u0441\u0438\u043C\u0432\u043E\u043B\u043E\u0432": "Animated ASCII eye",
      "\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438": "Open settings",
      "\u0417\u0430\u043A\u0440\u044B\u0442\u044C \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438": "Close settings",
      "\u041F\u0440\u0435\u0441\u0435\u0442": "Preset",
      "\u0413\u043E\u043B\u0443\u0431\u043E\u0439": "Blue",
      "\u041A\u0440\u0430\u0441\u043D\u044B\u0439": "Crimson",
      "\u0421\u043F\u043E\u043A\u043E\u0439\u043D\u044B\u0439": "Dusk",
      "\u0410\u0432\u0440\u043E\u0440\u0430": "Aurora",
      "\u0423\u0433\u043B\u0438": "Ember",
      "\u0410\u043C\u0435\u0442\u0438\u0441\u0442": "Amethyst",
      "\u041E\u043A\u0435\u0430\u043D": "Ocean",
      "\u0417\u043E\u043B\u043E\u0442\u043E": "Gold",
      "\u0420\u043E\u0437\u0430": "Rose",
      "\u0418\u043D\u0435\u0439": "Frost",
      "\u0412\u0437\u0433\u043B\u044F\u0434": "Gaze",
      "\u0410\u0432\u0442\u043E\u043D\u043E\u043C\u043D\u044B\u0439": "Autonomous",
      "\u0417\u0430 \u0443\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u0435\u043C": "Follow pointer",
      "\u0421\u043A\u043E\u0440\u043E\u0441\u0442\u044C": "Speed",
      "\u041C\u0435\u0434\u043B\u0435\u043D\u043D\u0430\u044F": "Slow",
      "\u0421\u0440\u0435\u0434\u043D\u044F\u044F": "Medium",
      "\u041D\u0430\u043F\u0440\u044F\u0436\u0435\u043D\u0438\u0435": "Tension",
      "\u0420\u0430\u0434\u0443\u0436\u043A\u0430": "Iris",
      "\u0410\u043A\u0446\u0435\u043D\u0442": "Accent",
      "\u0411\u0435\u043B\u043E\u043A": "Sclera",
      "\u0424\u043E\u043D": "Background",
      "\u041F\u043B\u043E\u0442\u043D\u043E\u0441\u0442\u044C \u0441\u0438\u043C\u0432\u043E\u043B\u043E\u0432": "Character density",
      "\u041F\u043B\u043E\u0442\u043D\u043E\u0441\u0442\u044C \u043E\u043A\u0440\u0443\u0436\u0435\u043D\u0438\u044F": "Surrounding density",
      "\u041F\u043B\u043E\u0442\u043D\u043E\u0441\u0442\u044C \u0432\u043E\u043B\u043E\u043A\u043E\u043D": "Fiber density",
      "\u0421\u0432\u0435\u0447\u0435\u043D\u0438\u0435": "Glow",
      "\u0420\u0430\u0441\u0442\u044F\u0436\u0435\u043D\u0438\u0435 \u043E\u0431\u043B\u0430\u043A\u043E\u0432": "Cloud stretch",
      "\u0412\u0438\u0434\u0438\u043C\u043E\u0441\u0442\u044C \u0434\u0430\u043B\u044C\u043D\u0438\u0445 \u043E\u0431\u043B\u0430\u043A\u043E\u0432": "Distant cloud visibility",
      "\u0421\u0438\u043B\u0430 \u0438\u043C\u043F\u0443\u043B\u044C\u0441\u0430": "Pulse strength",
      "\u041B\u043E\u043A\u0430\u043B\u044C\u043D\u043E\u0435 \u0441\u0432\u0435\u0447\u0435\u043D\u0438\u0435": "Local glow",
      "\u0413\u043B\u0438\u0442\u0447": "Glitch",
      "\u0426\u0432\u0435\u0442\u043D\u043E\u0439 \u0433\u043B\u0438\u0442\u0447": "Color glitch",
      "\u041E\u0441\u0442\u0440\u043E\u0442\u0430 \u0443\u0433\u043E\u043B\u043A\u043E\u0432": "Corner sharpness",
      "\u0424\u043E\u0440\u043C\u0430 \u0433\u043B\u0430\u0437\u0430": "Eye shape",
      "\u0417\u0430\u043E\u0441\u0442\u0440\u0451\u043D\u043D\u043E\u0441\u0442\u044C \u0443\u0433\u043E\u043B\u043A\u043E\u0432": "Corner pointiness",
      "\u0414\u043B\u0438\u043D\u0430 \u0433\u043B\u0430\u0437\u0430": "Eye length",
      "\u0412\u044B\u0441\u043E\u0442\u0430 \u043B\u0435\u0432\u043E\u0433\u043E \u0443\u0433\u043E\u043B\u043A\u0430": "Left corner height",
      "\u0412\u044B\u0441\u043E\u0442\u0430 \u043F\u0440\u0430\u0432\u043E\u0433\u043E \u0443\u0433\u043E\u043B\u043A\u0430": "Right corner height",
      "\u0420\u0435\u0441\u043D\u0438\u0446\u044B": "Eyelashes",
      "\u0411\u0440\u043E\u0432\u044C: \u0432\u0438\u0434\u0438\u043C\u043E\u0441\u0442\u044C": "Eyebrow visibility",
      "\u0411\u0440\u043E\u0432\u044C: \u043C\u044F\u0433\u043A\u043E\u0441\u0442\u044C": "Eyebrow softness",
      "\u0411\u0440\u043E\u0432\u044C: \u0440\u0430\u0441\u0441\u0435\u044F\u043D\u043D\u043E\u0441\u0442\u044C": "Eyebrow scatter",
      "\u0412\u0441\u0435\u0433\u0434\u0430 \u0447\u0451\u0440\u043D\u044B\u0439 \u0444\u043E\u043D": "Always black background",
      "\u0413\u0440\u044F\u0437\u044C": "Dirt",
      "\u0421\u0438\u043C\u0432\u043E\u043B\u044C\u043D\u044B\u0439 \u0434\u043E\u0436\u0434\u044C": "Character rain",
      "\u0412\u0438\u0434\u0438\u043C\u043E\u0441\u0442\u044C \u0434\u043E\u0436\u0434\u044F": "Rain visibility",
      "\u0421\u043A\u043E\u0440\u043E\u0441\u0442\u044C \u0434\u043E\u0436\u0434\u044F": "Rain speed",
      "\u041F\u043B\u043E\u0442\u043D\u043E\u0441\u0442\u044C \u0434\u043E\u0436\u0434\u044F": "Rain density",
      "\u041E\u0431\u043B\u0430\u0447\u043D\u0430\u044F \u043A\u0430\u0440\u0442\u0430": "Cloud map",
      "\u0421\u043A\u043E\u0440\u043E\u0441\u0442\u044C \u043A\u0430\u0440\u0442\u044B": "Map speed",
      "\u0412\u0438\u0434\u0438\u043C\u043E\u0441\u0442\u044C \u043A\u0430\u0440\u0442\u044B": "Map visibility",
      "\u041C\u044F\u0433\u043A\u043E\u0441\u0442\u044C \u043A\u0440\u0430\u0451\u0432 \u043A\u0430\u0440\u0442\u044B": "Map edge softness",
      "\u041D\u0430\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u0438\u0435 \u043A\u0430\u0440\u0442\u044B": "Map direction",
      "\u0412\u043B\u0435\u0432\u043E": "Left",
      "\u0412\u043F\u0440\u0430\u0432\u043E": "Right",
      "\u0412\u0432\u0435\u0440\u0445": "Up",
      "\u0412\u043D\u0438\u0437": "Down",
      "\u041C\u043E\u0440\u0433\u0430\u043D\u0438\u0435": "Blink",
      "\u0420\u0430\u0434\u0443\u0433\u0430 \u0433\u043B\u0430\u0437\u0430": "Eye rainbow",
      "\u0423\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044C \u043E\u0442\u0441\u043B\u0435\u0436\u0438\u0432\u0430\u0435\u0442\u0441\u044F \u0442\u043E\u043B\u044C\u043A\u043E \u0432\u043D\u0443\u0442\u0440\u0438 \u043E\u043A\u043D\u0430. \u041D\u0430 \u0441\u0435\u043D\u0441\u043E\u0440\u043D\u043E\u043C \u044D\u043A\u0440\u0430\u043D\u0435 \u0434\u043E\u0441\u0442\u0443\u043F\u043D\u043E \u043A\u0430\u0441\u0430\u043D\u0438\u0435; \u0430\u0432\u0442\u043E\u043D\u043E\u043C\u043D\u044B\u0439 \u0440\u0435\u0436\u0438\u043C \u0440\u0430\u0431\u043E\u0442\u0430\u0435\u0442 \u0431\u0435\u0437 \u0443\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044F.": "The pointer is tracked only inside the window. Touch is supported on touchscreens; autonomous mode works without a pointer.",
      "\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u0433\u043B\u0430\u0437": "Open eye",
      "\u041E\u0442\u043A\u0440\u044B\u0442\u044C ASCII Eye": "Open ASCII Eye",
      "ASCII Eye: \u043D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0441\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438": "ASCII Eye: failed to save settings"
    };
    function translate2(language, text) {
      return language === "en" ? english[text] || text : text;
    }
    module2.exports = { translate: translate2, english };
  }
});

// src/view.js
var require_view = __commonJS({
  "src/view.js"(exports2, module2) {
    var { presets, normalize: normalize2, sample, hash, gazeTarget, blinkAt, fieldPoint, chooseGlyph, cloudCoordinates, farVisibility, impactWave, localHighlight, glitchOffset, rainbowEnvelope, mapOffset, mapField, dirtGlyph, eyeScale, browField, rainGlyph } = require_eye();
    var { translate: translate2, english } = require_i18n();
    function clearOfEye(x, y, width, height, pose, s, wave, t) {
      for (let dx = -width; dx <= width + 1e-6; dx += width || 1) for (let dy = -height; dy <= height + 1e-6; dy += height || 1) {
        const p = fieldPoint(x + dx, y + dy, wave, t);
        if (sample(p.x, p.y, pose, s).region !== "outside") return false;
      }
      return true;
    }
    function rgb(hex) {
      return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    }
    function color(hex, light, alpha = 1) {
      const c = rgb(hex).map((v) => Math.round(v * Math.max(0, Math.min(1, light))));
      return `rgba(${c.join(",")},${alpha})`;
    }
    function irisColor(base, highlight, light) {
      const a = rgb(base), b = rgb(highlight), mix = Math.max(0, light - 0.42) * 0.8;
      return `rgb(${a.map((v, i) => Math.round(v * (0.45 + light * 0.55) * (1 - mix) + b[i] * mix)).join(",")})`;
    }
    function rainbowColor(original, hue, amount, light) {
      const parts = original.slice(original.indexOf("(") + 1, -1).split(","), base = parts.slice(0, 3).map(Number), h = (hue % 1 + 1) % 1 * 6;
      const c = [0, 4, 2].map((n) => Math.max(0, Math.min(1, Math.abs((h + n) % 6 - 3) - 1)));
      const channels = base.map((v, i) => Math.round(v * (1 - amount) + c[i] * 255 * (0.55 + 0.45 * light) * amount));
      return parts.length === 4 ? `rgba(${channels.join(",")},${parts[3]})` : `rgb(${channels.join(",")})`;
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
        this.blinkStart = null;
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
          this.updateLanguage();
        };
        this.buildPanel();
        this.updateLanguage();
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
        this.controls = {};
        const select = (title, key, opts) => {
          const label = this.doc.createElement("label");
          label.textContent = title;
          const el = this.doc.createElement("select");
          this.controls[key] = el;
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
            this.syncControls();
          };
          label.appendChild(el);
          this.panel.appendChild(label);
        };
        select("\u041F\u0440\u0435\u0441\u0435\u0442", "preset", [["blue", "\u0413\u043E\u043B\u0443\u0431\u043E\u0439"], ["crimson", "\u041A\u0440\u0430\u0441\u043D\u044B\u0439"], ["dusk", "\u0421\u043F\u043E\u043A\u043E\u0439\u043D\u044B\u0439"], ["aurora", "\u0410\u0432\u0440\u043E\u0440\u0430"], ["ember", "\u0423\u0433\u043B\u0438"], ["violet", "\u0410\u043C\u0435\u0442\u0438\u0441\u0442"], ["ocean", "\u041E\u043A\u0435\u0430\u043D"], ["gold", "\u0417\u043E\u043B\u043E\u0442\u043E"], ["rose", "\u0420\u043E\u0437\u0430"], ["frost", "\u0418\u043D\u0435\u0439"]]);
        select("\u0412\u0437\u0433\u043B\u044F\u0434", "mode", [["auto", "\u0410\u0432\u0442\u043E\u043D\u043E\u043C\u043D\u044B\u0439"], ["pointer", "\u0417\u0430 \u0443\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u0435\u043C"]]);
        select("\u0421\u043A\u043E\u0440\u043E\u0441\u0442\u044C", "speed", [["slow", "\u041C\u0435\u0434\u043B\u0435\u043D\u043D\u0430\u044F"], ["medium", "\u0421\u0440\u0435\u0434\u043D\u044F\u044F"]]);
        const slider = (parent, key, title) => {
          const label = this.doc.createElement("label");
          label.textContent = title;
          const input = this.doc.createElement("input");
          this.controls[key] = input;
          input.type = "range";
          input.min = "0";
          input.max = "100";
          input.value = this.settings[key];
          input.oninput = () => {
            this.settings[key] = +input.value;
            this.changed();
          };
          label.appendChild(input);
          parent.appendChild(label);
        };
        slider(this.panel, "tension", "\u041D\u0430\u043F\u0440\u044F\u0436\u0435\u043D\u0438\u0435");
        for (const [key, title] of [["iris", "\u0420\u0430\u0434\u0443\u0436\u043A\u0430"], ["accent", "\u0410\u043A\u0446\u0435\u043D\u0442"], ["sclera", "\u0411\u0435\u043B\u043E\u043A"], ["background", "\u0424\u043E\u043D"]]) {
          const label = this.doc.createElement("label");
          label.textContent = title;
          const input = this.doc.createElement("input");
          this.controls[key] = input;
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
        this.controls.density = range;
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
        for (const [key, title] of [["fieldDensity", "\u041F\u043B\u043E\u0442\u043D\u043E\u0441\u0442\u044C \u043E\u043A\u0440\u0443\u0436\u0435\u043D\u0438\u044F"], ["fiberDensity", "\u041F\u043B\u043E\u0442\u043D\u043E\u0441\u0442\u044C \u0432\u043E\u043B\u043E\u043A\u043E\u043D"], ["glow", "\u0421\u0432\u0435\u0447\u0435\u043D\u0438\u0435"], ["cloudStretch", "\u0420\u0430\u0441\u0442\u044F\u0436\u0435\u043D\u0438\u0435 \u043E\u0431\u043B\u0430\u043A\u043E\u0432"], ["farCloud", "\u0412\u0438\u0434\u0438\u043C\u043E\u0441\u0442\u044C \u0434\u0430\u043B\u044C\u043D\u0438\u0445 \u043E\u0431\u043B\u0430\u043A\u043E\u0432"], ["impact", "\u0421\u0438\u043B\u0430 \u0438\u043C\u043F\u0443\u043B\u044C\u0441\u0430"], ["localGlow", "\u041B\u043E\u043A\u0430\u043B\u044C\u043D\u043E\u0435 \u0441\u0432\u0435\u0447\u0435\u043D\u0438\u0435"], ["glitch", "\u0413\u043B\u0438\u0442\u0447"], ["colorGlitch", "\u0426\u0432\u0435\u0442\u043D\u043E\u0439 \u0433\u043B\u0438\u0442\u0447"], ["cornerSharpness", "\u041E\u0441\u0442\u0440\u043E\u0442\u0430 \u0443\u0433\u043E\u043B\u043A\u043E\u0432"]]) {
          const label = this.doc.createElement("label");
          label.textContent = title;
          const input = this.doc.createElement("input");
          this.controls[key] = input;
          input.type = "range";
          input.min = "0";
          input.max = key === "glitch" || key === "colorGlitch" ? "200" : "100";
          input.value = this.settings[key];
          input.oninput = () => {
            this.settings[key] = +input.value;
            this.changed();
          };
          label.appendChild(input);
          this.panel.appendChild(label);
        }
        const geometry = this.doc.createElement("details"), summary = this.doc.createElement("summary");
        summary.textContent = "\u0424\u043E\u0440\u043C\u0430 \u0433\u043B\u0430\u0437\u0430";
        geometry.appendChild(summary);
        for (const [key, title] of [["cornerPoints", "\u0417\u0430\u043E\u0441\u0442\u0440\u0451\u043D\u043D\u043E\u0441\u0442\u044C \u0443\u0433\u043E\u043B\u043A\u043E\u0432"], ["eyeLength", "\u0414\u043B\u0438\u043D\u0430 \u0433\u043B\u0430\u0437\u0430"], ["leftCornerHeight", "\u0412\u044B\u0441\u043E\u0442\u0430 \u043B\u0435\u0432\u043E\u0433\u043E \u0443\u0433\u043E\u043B\u043A\u0430"], ["rightCornerHeight", "\u0412\u044B\u0441\u043E\u0442\u0430 \u043F\u0440\u0430\u0432\u043E\u0433\u043E \u0443\u0433\u043E\u043B\u043A\u0430"]]) slider(geometry, key, title);
        this.panel.appendChild(geometry);
        slider(geometry, "lashes", "\u0420\u0435\u0441\u043D\u0438\u0446\u044B");
        for (const [key, title] of [["browIntensity", "\u0411\u0440\u043E\u0432\u044C: \u0432\u0438\u0434\u0438\u043C\u043E\u0441\u0442\u044C"], ["browBlur", "\u0411\u0440\u043E\u0432\u044C: \u043C\u044F\u0433\u043A\u043E\u0441\u0442\u044C"], ["browScatter", "\u0411\u0440\u043E\u0432\u044C: \u0440\u0430\u0441\u0441\u0435\u044F\u043D\u043D\u043E\u0441\u0442\u044C"]]) slider(geometry, key, title);
        const background = this.doc.createElement("details"), backgroundSummary = this.doc.createElement("summary");
        backgroundSummary.textContent = "\u0424\u043E\u043D";
        background.appendChild(backgroundSummary);
        this.panel.appendChild(background);
        for (const key of ["background", "fieldDensity", "cloudStretch", "farCloud"]) background.appendChild(this.controls[key].parentElement);
        const blackLabel = this.doc.createElement("label"), blackCheck = this.doc.createElement("input");
        blackLabel.textContent = "\u0412\u0441\u0435\u0433\u0434\u0430 \u0447\u0451\u0440\u043D\u044B\u0439 \u0444\u043E\u043D";
        blackCheck.type = "checkbox";
        blackCheck.checked = this.settings.blackBackground;
        this.controls.blackBackground = blackCheck;
        blackCheck.onchange = () => {
          this.settings.blackBackground = blackCheck.checked;
          this.changed();
        };
        blackLabel.appendChild(blackCheck);
        background.appendChild(blackLabel);
        slider(background, "dirt", "\u0413\u0440\u044F\u0437\u044C");
        const rainLabel = this.doc.createElement("label"), rainCheck = this.doc.createElement("input");
        rainLabel.textContent = "\u0421\u0438\u043C\u0432\u043E\u043B\u044C\u043D\u044B\u0439 \u0434\u043E\u0436\u0434\u044C";
        rainCheck.type = "checkbox";
        rainCheck.checked = this.settings.rainEnabled;
        this.controls.rainEnabled = rainCheck;
        rainCheck.onchange = () => {
          this.settings.rainEnabled = rainCheck.checked;
          this.changed();
        };
        rainLabel.appendChild(rainCheck);
        background.appendChild(rainLabel);
        for (const [key, title] of [["rainVisibility", "\u0412\u0438\u0434\u0438\u043C\u043E\u0441\u0442\u044C \u0434\u043E\u0436\u0434\u044F"], ["rainSpeed", "\u0421\u043A\u043E\u0440\u043E\u0441\u0442\u044C \u0434\u043E\u0436\u0434\u044F"], ["rainDensity", "\u041F\u043B\u043E\u0442\u043D\u043E\u0441\u0442\u044C \u0434\u043E\u0436\u0434\u044F"]]) slider(background, key, title);
        const mapLabel = this.doc.createElement("label"), mapCheck = this.doc.createElement("input");
        mapLabel.textContent = "\u041E\u0431\u043B\u0430\u0447\u043D\u0430\u044F \u043A\u0430\u0440\u0442\u0430";
        mapCheck.type = "checkbox";
        mapCheck.checked = this.settings.mapEnabled;
        this.controls.mapEnabled = mapCheck;
        mapCheck.onchange = () => {
          this.settings.mapEnabled = mapCheck.checked;
          this.changed();
        };
        mapLabel.appendChild(mapCheck);
        background.appendChild(mapLabel);
        for (const [key, title] of [["mapSpeed", "\u0421\u043A\u043E\u0440\u043E\u0441\u0442\u044C \u043A\u0430\u0440\u0442\u044B"], ["mapVisibility", "\u0412\u0438\u0434\u0438\u043C\u043E\u0441\u0442\u044C \u043A\u0430\u0440\u0442\u044B"], ["mapSoftness", "\u041C\u044F\u0433\u043A\u043E\u0441\u0442\u044C \u043A\u0440\u0430\u0451\u0432 \u043A\u0430\u0440\u0442\u044B"]]) slider(background, key, title);
        select("\u041D\u0430\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u0438\u0435 \u043A\u0430\u0440\u0442\u044B", "mapDirection", [["left", "\u0412\u043B\u0435\u0432\u043E"], ["right", "\u0412\u043F\u0440\u0430\u0432\u043E"], ["up", "\u0412\u0432\u0435\u0440\u0445"], ["down", "\u0412\u043D\u0438\u0437"]]);
        background.appendChild(this.controls.mapDirection.parentElement);
        const blink = this.doc.createElement("label");
        blink.textContent = "\u041C\u043E\u0440\u0433\u0430\u043D\u0438\u0435";
        const check = this.doc.createElement("input");
        this.controls.blink = check;
        check.type = "checkbox";
        check.checked = this.settings.blink;
        check.onchange = () => {
          this.settings.blink = check.checked;
          this.changed();
        };
        blink.appendChild(check);
        this.panel.appendChild(blink);
        const rainbow = this.doc.createElement("button");
        rainbow.textContent = "\u0420\u0430\u0434\u0443\u0433\u0430 \u0433\u043B\u0430\u0437\u0430";
        rainbow.type = "button";
        rainbow.onclick = () => this.triggerRainbow();
        this.panel.appendChild(rainbow);
        const note = this.doc.createElement("div");
        note.className = "ascii-eye-note";
        note.textContent = "\u0423\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044C \u043E\u0442\u0441\u043B\u0435\u0436\u0438\u0432\u0430\u0435\u0442\u0441\u044F \u0442\u043E\u043B\u044C\u043A\u043E \u0432\u043D\u0443\u0442\u0440\u0438 \u043E\u043A\u043D\u0430. \u041D\u0430 \u0441\u0435\u043D\u0441\u043E\u0440\u043D\u043E\u043C \u044D\u043A\u0440\u0430\u043D\u0435 \u0434\u043E\u0441\u0442\u0443\u043F\u043D\u043E \u043A\u0430\u0441\u0430\u043D\u0438\u0435; \u0430\u0432\u0442\u043E\u043D\u043E\u043C\u043D\u044B\u0439 \u0440\u0435\u0436\u0438\u043C \u0440\u0430\u0431\u043E\u0442\u0430\u0435\u0442 \u0431\u0435\u0437 \u0443\u043A\u0430\u0437\u0430\u0442\u0435\u043B\u044F.";
        this.panel.appendChild(note);
        this.languageButton = this.doc.createElement("button");
        this.languageButton.type = "button";
        this.languageButton.onclick = () => {
          this.settings.language = this.settings.language === "ru" ? "en" : "ru";
          this.updateLanguage();
          this.changed();
        };
        this.panel.appendChild(this.languageButton);
        this.translatable = [];
        const collect = (node) => {
          if (!node) return;
          const first = node.firstChild;
          const text = first && first.nodeType === 3 ? first.nodeValue : node.textContent;
          if (Object.hasOwn(english, text)) this.translatable.push({ node, text, textNode: first && first.nodeType === 3 ? first : null });
          for (const child of node.children || []) collect(child);
        };
        collect(this.panel);
      }
      updateLanguage() {
        const lang = this.settings.language;
        for (const { node, text, textNode } of this.translatable) {
          const value = translate2(lang, text);
          if (textNode) textNode.nodeValue = value;
          else node.textContent = value;
        }
        this.canvas.setAttribute("aria-label", translate2(lang, "\u0410\u043D\u0438\u043C\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0439 \u0433\u043B\u0430\u0437 \u0438\u0437 \u0441\u0438\u043C\u0432\u043E\u043B\u043E\u0432"));
        this.button.setAttribute("aria-label", translate2(lang, this.panel.hidden ? "\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438" : "\u0417\u0430\u043A\u0440\u044B\u0442\u044C \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438"));
        this.languageButton.textContent = lang === "ru" ? "ENG" : "\u0420\u0423\u0421";
        this.languageButton.setAttribute("aria-label", lang === "ru" ? "Switch language to English" : "\u041F\u0435\u0440\u0435\u043A\u043B\u044E\u0447\u0438\u0442\u044C \u044F\u0437\u044B\u043A \u043D\u0430 \u0440\u0443\u0441\u0441\u043A\u0438\u0439");
        this.languageButton.setAttribute("title", lang === "ru" ? "Switch language to English" : "\u041F\u0435\u0440\u0435\u043A\u043B\u044E\u0447\u0438\u0442\u044C \u044F\u0437\u044B\u043A \u043D\u0430 \u0440\u0443\u0441\u0441\u043A\u0438\u0439");
      }
      syncControls() {
        for (const [key, input] of Object.entries(this.controls)) {
          if (input.type === "checkbox") input.checked = this.settings[key];
          else input.value = String(this.settings[key]);
        }
        this.updateLanguage();
      }
      changed() {
        this.settings = normalize2(this.settings);
        this.onChange({ ...this.settings });
        if (this.running) this.draw();
      }
      triggerRainbow() {
        this.rainbowTime = this.time || 0;
        this.rainbowStart = this.rainbowTime;
        this.rainbowLast = this.running && this.win ? this.win.performance.now() : null;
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
          if (this.rainbowStart != null) this.rainbowLast = this.win.performance.now();
          if (this.needsMeasure) this.measure();
          this.raf = this.win.requestAnimationFrame((t) => this.tick(t));
        } else if (!should && this.running) {
          if (this.rainbowStart != null && this.rainbowLast != null) this.rainbowTime += Math.max(0, (this.win.performance.now() - this.rainbowLast) / 1e3);
          this.rainbowLast = null;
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
        const elapsed = this.last !== null ? Math.max(0, (ms - this.last) / 1e3) : 0, dt = Math.min(elapsed, 0.08);
        this.last = ms;
        this.time = (this.time || 0) + dt;
        this.rainTime = (this.rainTime || 0) + elapsed;
        this.rainPhase = (this.rainPhase || 0) + elapsed * (2 + this.settings.rainSpeed * 0.13);
        const t = this.time;
        const movement = mapOffset(dt, this.settings.mapSpeed, this.settings.mapDirection);
        this.mapPosition ??= { x: 0, y: 0 };
        this.mapPosition.x += movement.x;
        this.mapPosition.y += movement.y;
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
        this.pose.blink = this.settings.blink && this.blinkStart !== null ? blinkAt(t - this.blinkStart) : 0;
        if (this.rainbowStart != null) {
          if (this.rainbowLast != null) this.rainbowTime += Math.max(0, (ms - this.rainbowLast) / 1e3);
          this.rainbowLast = ms;
        }
        this.draw();
        this.raf = this.win.requestAnimationFrame((t2) => this.tick(t2));
      }
      draw() {
        if (!this.running || !this.ctx) return;
        const ctx = this.ctx, w = this.width, h = this.height, s = this.settings;
        ctx.fillStyle = s.blackBackground ? "#000000" : s.background;
        ctx.fillRect(0, 0, w, h);
        const cols = s.density, cw = w / cols, font = Math.max(4, cw * 1.52), rows = Math.max(1, Math.min(Math.ceil(h / (font * 0.9)), Math.floor(24e3 / cols))), ch = h / rows;
        ctx.font = `bold ${font}px monospace`;
        ctx.textBaseline = "middle";
        const scale = eyeScale(w, h, s), t = this.time || 0, age = t - this.blinkStart;
        const progress = this.rainbowStart == null ? 0 : ((this.rainbowTime ?? t) - this.rainbowStart) / 8;
        const wave = s.blink && this.blinkStart !== null ? impactWave(age, s.impact) : 0, rainbow = rainbowEnvelope(progress);
        const rainbowPhase = 4 * (3 * progress * progress - 2 * progress * progress * progress);
        if (this.rainbowStart != null && progress >= 1) this.rainbowStart = null;
        if (s.rainEnabled && s.rainVisibility && s.rainDensity) {
          for (let col = 0; col < cols; col++) for (let row = 0; row < rows; row++) {
            const drop = rainGlyph(col, row, this.rainTime || 0, rows, s.rainDensity, this.rainPhase || 0);
            if (!drop) continue;
            const px = (col + 0.5) * cw, py = (row + 0.5) * ch;
            if (!clearOfEye((px - w / 2 + cw * 0.5) / scale, (py - h / 2) / scale, cw * 0.65 / scale, font * 0.6 / scale, this.pose, s, wave, t)) continue;
            ctx.fillStyle = color(drop.light === 1 ? s.sclera : s.iris, drop.light, s.rainVisibility / 100);
            ctx.fillText(drop.char, px, py);
          }
        }
        if (s.mapEnabled && s.mapVisibility) {
          const offset = this.mapPosition || { x: 0, y: 0 }, stepX = cw, stepY = ch, ox = offset.x * scale, oy = offset.y * scale;
          for (let row = Math.floor(-oy / stepY) - 1; row < Math.ceil((h - oy) / stepY) + 1; row++) for (let col = Math.floor(-ox / stepX) - 1; col < Math.ceil((w - ox) / stepX) + 1; col++) {
            const px = col * stepX + ox, py = row * stepY + oy;
            const value = mapField(col * stepX / scale, row * stepY / scale, s.mapSoftness);
            if (value < 0.12) continue;
            if (!clearOfEye((px - w / 2 + cw * 0.5) / scale, (py - h / 2) / scale, cw * 0.65 / scale, font * 0.6 / scale, this.pose, s, wave, t)) continue;
            ctx.fillStyle = color(s.iris, 0.35 + value * 0.45, s.mapVisibility / 100 * 0.7);
            ctx.fillText(value > 0.75 ? "+" : value > 0.35 ? "-" : ".", px, py);
          }
        }
        if (s.glow) {
          const g = ctx.createRadialGradient(w * 0.49, h * 0.47, 0, w * 0.49, h * 0.47, scale * 1.35);
          g.addColorStop(0, color(s.iris, 0.5, s.glow / 220));
          g.addColorStop(0.55, color(s.accent, 0.35, s.glow / 350));
          g.addColorStop(1, color(s.background, 0, 0));
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, w, h);
        }
        for (let row = 0; row < rows; row++) {
          let previous = null;
          const py = (row + 0.5) * ch, shift = glitchOffset(row, t, s.glitch), colorShift = glitchOffset(row + 113, t + 7.13, s.colorGlitch, true), start = shift ? Math.floor(hash(Math.floor(row / 2), Math.floor(t * 8) + 9) * cols * 0.8) : 0, colorStart = colorShift ? Math.floor(hash(Math.floor(row / 2) + 113, Math.floor(t * 8) + 19) * cols * 0.8) : 0;
          for (let col = 0; col < cols; col++) {
            const px = (col + 0.5) * cw, baseX = (px - w / 2) / scale, baseY = (py - h / 2) / scale;
            const p = fieldPoint(baseX, baseY, wave, t), x = p.x, y = p.y;
            const n = hash(col, row), a = sample(x, y, this.pose, s);
            let shade, light, char;
            if (a.region === "outside") {
              const dirt = dirtGlyph(col, row, s.dirt);
              const cp = cloudCoordinates(x, y, s.cloudStretch);
              const cloud = Math.sin(cp.x * 7 + cp.y * 9 + t * 0.17) + Math.sin(cp.x * 15 - cp.y * 7 - t * 0.09) + Math.sin(cp.y * 21 + cp.x * 3);
              const threshold = s.fieldDensity / 100 * farVisibility(x, y, s.farCloud) * Math.min(1, 0.3 + Math.max(0, cloud) * 0.42);
              const brow = browField(x, y, this.pose, s);
              if (!dirt && !brow && n >= threshold) continue;
              const fleck = cloud > 1.1 && n > threshold * 0.56;
              shade = dirt ? s.sclera : brow ? s.accent : fleck && n > threshold * 0.85 ? s.sclera : n > threshold * 0.62 ? s.accent : s.iris;
              light = dirt ? 0.55 : brow ? 0.72 * brow : fleck ? 0.65 + Math.min(0.35, cloud * 0.12) : 0.22 + Math.max(0, cloud) * 0.15 + n * 0.16;
              char = dirt || (brow ? "-" : chooseGlyph(Math.min(0.98, 0.15 + Math.max(0, cloud) * 0.3), Math.atan2(y, x), n));
            } else if (a.region === "lash") {
              shade = s.iris;
              light = 0.7 * a.light;
              char = x < 0 ? "\\" : "/";
            } else if (a.region === "lid") {
              if (n > 0.75) continue;
              shade = s.iris;
              light = a.upper ? 0.1 + a.light * (0.35 - 0.25 * s.tension / 100) : 0.15 + a.light * 0.35;
              char = a.upper ? "_" : "-";
            } else if (a.region === "pupil") {
              if (a.light < 0.09) continue;
              shade = s.sclera;
              light = a.light;
              char = "*";
            } else if (a.region === "sclera") {
              shade = s.sclera;
              light = (0.12 + 0.88 * a.light) * (0.9 + n * 0.1);
              char = a.light < 0.45 ? "." : n < 0.17 ? "." : n < 0.37 ? ":" : n < 0.58 ? "+" : n < 0.77 ? "*" : n < 0.9 ? "x" : "-";
            } else {
              const angle = Math.atan2(y - this.pose.y * 0.1 + 0.015, x - this.pose.x * 0.22 - 0.035);
              shade = a.glint > 0.35 ? s.sclera : a.accent ? s.accent : s.iris;
              light = (0.32 + 0.68 * a.light) * (0.96 + n * 0.04);
              const tone = Math.max(0, Math.min(1, 0.22 + a.light * (0.5 + s.fiberDensity / 180)));
              const direction = Math.abs(Math.cos(angle)) > 0.8 ? "-" : Math.abs(Math.sin(angle)) > 0.8 ? "|" : Math.sin(angle) * Math.cos(angle) > 0 ? "\\" : "/";
              char = tone > 0.65 ? direction : chooseGlyph(tone, angle, 0.45);
            }
            const colored = colorShift && col >= colorStart && col < colorStart + cols * 0.18;
            const drawX = px + (shift && col >= start && col < start + cols * 0.18 ? shift * scale * 0.24 : 0) + (colored ? colorShift * scale * 0.24 : 0);
            if (a.region === "outside" && (dirtGlyph(col, row, s.dirt) || browField(x, y, this.pose, s)) && !clearOfEye((drawX - w / 2 + cw * 0.5) / scale, (py - h / 2) / scale, cw * 0.65 / scale, font * 0.6 / scale, this.pose, s, wave, t)) continue;
            let glyphColor = a.region === "iris" ? irisColor(shade, s.sclera, light) : color(shade, light);
            if (rainbow && a.region === "iris" && a.glint < 0.35) glyphColor = rainbowColor(glyphColor, Math.atan2(y - this.pose.y * 0.1 + 0.015, x - this.pose.x * 0.22 - 0.035) / (2 * Math.PI) + rainbowPhase, rainbow, light);
            if (colored) glyphColor = rainbowColor(glyphColor, hash(row, Math.floor(t * 8)), s.colorGlitch / 200, 1);
            ctx.fillStyle = glyphColor;
            ctx.fillText(char, drawX, py);
            const highlight = s.localGlow && previous && previous.col === col - 1 && Math.abs(drawX - previous.x - cw) < 0.01 && previous.cloud === (a.region === "outside") ? localHighlight(col, row, s.localGlow) : 0;
            if (highlight) {
              ctx.save();
              ctx.translate((previous.x + drawX) / 2, py);
              ctx.scale(cw * 3, ch * 0.8);
              const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
              g.addColorStop(0, color(shade, 1, highlight * 0.36));
              g.addColorStop(0.4, color(shade, 1, highlight * 0.16));
              g.addColorStop(1, color(shade, 1, 0));
              ctx.fillStyle = g;
              ctx.fillRect(-1, -1, 2, 2);
              ctx.restore();
              ctx.save();
              ctx.shadowColor = color(shade, 1, highlight * 0.9);
              ctx.shadowBlur = cw * 1.5;
              ctx.fillStyle = previous.color;
              ctx.fillText(previous.char, previous.x, py);
              ctx.fillStyle = glyphColor;
              ctx.fillText(char, drawX, py);
              ctx.restore();
              previous = null;
            } else previous = { col, x: drawX, char, color: glyphColor, cloud: a.region === "outside" };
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
    module2.exports = { EyeDisplay: EyeDisplay2, rainbowColor, clearOfEye };
  }
});

// src/main.js
var { Plugin, ItemView } = require("obsidian");
var { normalize } = require_eye();
var { EyeDisplay } = require_view();
var { translate } = require_i18n();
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
    const raw = await this.loadData();
    this.settings = normalize(raw === null ? { language: "en" } : raw);
    this.pendingSave = raw && Object.hasOwn(raw, "mood") ? { ...this.settings } : null;
    this.saveTimer = null;
    this.saving = null;
    if (this.pendingSave) this.flushSettings();
    this.registerView(VIEW, (leaf) => new EyeView(leaf, this));
    const name = translate(this.settings.language, "\u041E\u0442\u043A\u0440\u044B\u0442\u044C ASCII Eye");
    this.ribbon = this.addRibbonIcon("eye", name, () => this.activate());
    this.addCommand({ id: "open", name: translate(this.settings.language, "\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u0433\u043B\u0430\u0437"), callback: () => this.activate() });
  }
  // Obsidian owns the registered command name; it is localized on the next reload.
  updateSettings(settings, source) {
    this.settings = normalize(settings);
    const name = translate(this.settings.language, "\u041E\u0442\u043A\u0440\u044B\u0442\u044C ASCII Eye");
    if (this.ribbon) {
      this.ribbon.setAttribute("aria-label", name);
      this.ribbon.setAttribute("title", name);
    }
    for (const leaf of this.app.workspace.getLeavesOfType(VIEW)) {
      const view = leaf.view;
      if (view !== source && view.display) {
        view.display.settings = { ...this.settings };
        view.display.syncControls();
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
      console.error(translate(this.settings.language, "ASCII Eye: \u043D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0441\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438"), error);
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
    clearTimeout(this.saveTimer);
    this.saveTimer = null;
    await this.flushSettings();
  }
};
