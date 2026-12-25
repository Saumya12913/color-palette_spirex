const palette = document.getElementById("palette");
const statusBox = document.getElementById("status");
const colours = Array.from({ length: 5 }, () => ({ rgb: [0, 0, 0], locked: false }));
let timer;

const random = (min, max) => Math.random() * (max - min) + min;

function hslToRgb(h, s, l) {
  s /= 100; l /= 100;
  const a = s * Math.min(l, 1 - l);
  const f = n => {
    const k = (n + h / 30) % 12;
    return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
  };
  return [f(0), f(8), f(4)];
}

const toHex = rgb => "#" + rgb.map(v => v.toString(16).padStart(2, "0")).join("").toUpperCase();
const toRgb = rgb => `rgb(${rgb.join(", ")})`;

// Pick black or white text, whichever has more contrast
function textColour(rgb) {
  const [r, g, b] = rgb.map(v => {
    v /= 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.179 ? "#000000" : "#FFFFFF";
}

function generate() {
  const baseHue = random(0, 360);
  const step = [25, 45, 72, 150][Math.floor(random(0, 4))];
  colours.forEach((c, i) => {
    if (c.locked) return;
    const hue = (baseHue + i * step + random(-8, 8) + 360) % 360;
    c.rgb = hslToRgb(hue, random(45, 85), 22 + i * 14 + random(-5, 5));
  });
  render();
}

function render() {
  colours.forEach((c, i) => {
    const el = palette.children[i];
    const bg = toHex(c.rgb);
    const fg = textColour(c.rgb);
    el.style.backgroundColor = bg;
    el.style.color = fg;
    el.style.setProperty("--bg", bg);
    el.querySelector(".hex").textContent = bg;
    el.querySelector(".rgb").textContent = toRgb(c.rgb);
    const lock = el.querySelector(".lock");
    lock.setAttribute("aria-pressed", c.locked);
    lock.firstChild.textContent = c.locked ? "Locked" : "Lock";
  });
}

function showStatus(message) {
  statusBox.textContent = message;
  clearTimeout(timer);
  timer = setTimeout(() => (statusBox.textContent = ""), 1500);
}

async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
    showStatus(`Copied ${text}`);
  } catch {
    showStatus(`Copy failed. Code: ${text}`);
  }
}

colours.forEach((c, i) => {
  const el = document.createElement("section");
  el.className = "swatch";
  el.innerHTML = `
    <button type="button" class="code hex" title="Copy HEX code"></button>
    <button type="button" class="code rgb" title="Copy RGB code"></button>
    <button type="button" class="lock"><span></span></button>`;
  el.addEventListener("click", e => {
    const button = e.target.closest("button");
    if (!button) return;
    if (button.classList.contains("lock")) {
      c.locked = !c.locked;
      render();
    } else {
      copy(button.textContent);
    }
  });
  palette.appendChild(el);
});

document.getElementById("generate").addEventListener("click", generate);
document.addEventListener("keydown", e => {
  // A focused button already uses Space for its own click
  if (e.code !== "Space" || e.repeat || e.target.closest("button")) return;
  e.preventDefault();
  generate();
});

generate();
