const menu = document.querySelector(".menu");
const nav = document.querySelector("#nav");
function setMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  nav.classList.toggle("open", open);
}
menu.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
document.addEventListener("click", e => {
  if (!menu.contains(e.target)) setMenu(false);
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && nav.classList.contains("open")) {
    setMenu(false);
    menu.focus();
  }
});

const copy = document.querySelector("#copy");
const address = document.querySelector(".email a");
const statusText = document.querySelector(".email [role=status]");
let clearMessage;
copy.addEventListener("click", async () => {
  copy.classList.remove("copied");
  try {
    await navigator.clipboard.writeText(address.textContent);
    copy.classList.add("copied");
    statusText.textContent = "Email copied";
  } catch {
    const selection = window.getSelection();
    selection.selectAllChildren(address);
    statusText.textContent = "Email selected. Copy it manually.";
  }
  clearTimeout(clearMessage);
  clearMessage = setTimeout(() => {
    statusText.textContent = "";
    copy.classList.remove("copied");
  }, 3000);
});

// Two interfering waves, sampled along fine lines and at regular points.
const canvas = document.querySelector("#field");
const ctx = canvas.getContext("2d");
const motion = document.querySelector("#motion");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let paused = reduced.matches;
let visible = false;
let frame, last, width, height, compact;
let time = 0;
const { sin, cos, PI } = Math;

function draw() {
  ctx.clearRect(0, 0, width, height);
  const start = compact ? -width * .13 : Math.max(380, width / 2 - Math.min(width * .054, 120));
  const span = width - start;
  const columns = compact ? 104 : 175;
  const rows = compact ? 60 : 86;
  const fade = ctx.createLinearGradient(start, 0, width, 0);
  fade.addColorStop(0, "transparent");
  fade.addColorStop(width <= 1000 ? .25 : .21, "#2463ff");
  fade.addColorStop(.61, "#123bff");
  fade.addColorStop(1, "#265bff");
  const drift = .26 * sin(time * .7);

  for (let row = 0; row <= rows; row++) {
    const v = row / rows;
    const depth = sin(PI * v);
    const cyan = v < .25;
    const points = new Path2D();
    ctx.beginPath();
    for (let col = 0; col <= columns; col++) {
      const u = col / columns;
      const x = start + span * u;
      const a = (u * 1.29 + v * .52 - .32) * 2 * PI + drift;
      const b = (u * 2.13 - v * .29 + .11) * 2 * PI + .4 * sin(time);
      const amp = .08 + .18 * sin(PI * u * .86);
      const wave = amp * sin(a) + .082 * sin(b) + .036 * cos(2 * a + time * .63);
      const y = height * (.56 - .19 * u + .27 * (v - .5) - .80 * wave);
      ctx.lineTo(x, y);
      const r = (compact ? .7 : 1) * (.7 + .72 * v + .31 * sin(a + b));
      points.moveTo(x + r, y);
      points.arc(x, y, r, 0, 2 * PI);
    }
    ctx.strokeStyle = fade;
    ctx.lineWidth = compact ? .38 : .55;
    ctx.globalAlpha = .31 + depth * .26;
    ctx.stroke();
    ctx.globalAlpha = .64 + depth * .32;
    ctx.fillStyle = cyan ? "#00a5e9" : fade;
    ctx.fill(points);
  }
  ctx.globalAlpha = 1;
  // Fade the surface as it approaches the text.
  ctx.globalCompositeOperation = "destination-in";
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, width, height);
  ctx.globalCompositeOperation = "source-over";
}
function resize() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  width = canvas.clientWidth;
  height = canvas.clientHeight;
  compact = width <= 700;
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  draw();
}
function animate(now) {
  if (now - last >= 40) {
    time += Math.min((now - last) / 1000, .1);
    last = now;
    draw();
  }
  frame = requestAnimationFrame(animate);
}
function syncMotion() {
  cancelAnimationFrame(frame);
  motion.classList.toggle("paused", paused);
  motion.title = paused ? "Play animation" : "Pause animation";
  motion.setAttribute("aria-label", motion.title);
  if (visible && !paused && !document.hidden) {
    last = performance.now();
    frame = requestAnimationFrame(animate);
  }
}
motion.addEventListener("click", () => {
  paused = !paused;
  syncMotion();
});
reduced.addEventListener("change", () => {
  paused = reduced.matches;
  syncMotion();
});
document.addEventListener("visibilitychange", syncMotion);
new ResizeObserver(resize).observe(canvas);
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  syncMotion();
}).observe(canvas);
