document.querySelector("#year").textContent = new Date().getFullYear();
const figure = document.querySelector("figure");
const scene = figure.querySelector(".scene");
const image = scene.querySelector("img"),
  canvas = scene.querySelector("canvas");
const facade = image.cloneNode(false);
facade.className = "facade";
facade.alt = "";
image.after(facade);
const foliage = document.createElement("span");
foliage.className = "foliage";
const leaves = image.cloneNode(false);
leaves.alt = "";
foliage.append(leaves);
image.after(foliage);
const controls = figure.querySelector("figcaption [role=group]");
const rotate = scene.querySelector(".rotate"),
  orbit = figure.querySelector(".orbit");
const caption = figure.querySelector("small"),
  statusText = document.querySelector("#status");
const daytime = caption.textContent;
const lines = document.querySelector("#lines");
const home = 0.74;
let angle = home,
  night = false,
  draw,
  loading = false,
  unavailable = false;
controls.hidden = rotate.hidden = false;

// All paths use the same coordinate system as the responsive images.
function path(points, style, delay = 0) {
  const element = document.createElementNS(
    "http://www.w3.org/2000/svg",
    "path",
  );
  element.setAttribute("class", style);
  element.setAttribute("d", "M" + points.map((p) => p.join(" ")).join(" L"));
  element.setAttribute("pathLength", 100);
  element.style.animationDelay = delay + "s";
  lines.append(element);
}
function wire(points, delay) {
  path(points, "wire");
  path(points, "core");
  path(points, "pulse", delay);
}
function diagram(project) {
  lines.replaceChildren();
  const sideVisible = !project || Math.sin(angle) > 0.18;
  const panel = project ? project(1.5, 4.25, 0.4) : [819, 149];
  if (!night) {
    for (const delta of [-58, 0, 58]) {
      const ray = [
        [975 + delta * 0.28, 115],
        [panel[0] + delta, panel[1]],
      ];
      path(ray, "beam");
      if (!delta) path(ray, "pulse");
    }
  }
  // Hide connections behind the equipment wall as the camera orbits.
  if (!sideVisible) return;
  const route = (points) => points.map((p) => project(...p));
  const solar = project
    ? route([
        [2.6, 3.91, 1.52],
        [3.94, 3.45, 1.52],
        [3.94, 2.6, 1.52],
      ])
    : [
        [625, 211],
        [705, 269],
        [711, 275],
        [803, 282],
        [812, 287],
        [817, 298],
        [817, 386],
      ];
  const battery = project
    ? route([
        [3.8, 1.76, 1.52],
        [3.8, 1.53, 1.52],
        [3.8, 1.53, 1.8],
        [3.8, 1.3, 1.8],
      ])
    : [
        [803, 466],
        [803, 494],
        [808, 503],
        [856, 503],
        [864, 510],
        [864, 527],
      ];
  const board = project
    ? route([
        [3.77, 2.18, 1.14],
        [3.77, 2.18, 0.38],
        [3.77, 1.61, 0.38],
      ])
    : [
        [767, 425],
        [738, 425],
        [728, 434],
        [728, 500],
      ];
  const house = project
    ? route([
        [3.73, 1.01, 0.38],
        [3.73, 0.41, 0.38],
        [3.73, 0.41, 2.57],
        [3.2, 0.41, 2.57],
      ])
    : [
        [728, 550],
        [728, 592],
        [719, 600],
        [688, 600],
        [688, 608],
        [594, 599],
        [594, 567],
      ];
  if (!night) wire(solar, 0);
  wire(night ? battery.reverse() : battery, night ? 0 : 0.45);
  wire(board, night ? 0.36 : 0.45);
  wire(house, 0.92);
  if (!project) {
    const rect = document.createElementNS(lines.namespaceURI, "rect");
    for (const [key, value] of Object.entries({
      x: 706,
      y: 500,
      width: 44,
      height: 50,
      rx: 5,
      fill: "#ddd",
      stroke: "#444",
      "stroke-width": 3,
    }))
      rect.setAttribute(key, value);
    lines.append(rect);
    path(
      [
        [715, 524],
        [741, 524],
      ],
      "wire",
    );
    path(
      [
        [719, 524],
        [737, 524],
      ],
      "core",
    );
  }
}
function refresh() {
  diagram(canvas.hidden ? null : draw(angle, night));
}
const modes = controls.querySelectorAll("button");
modes.forEach(
  (button, index) =>
    (button.onclick = () => {
      night = index === 1;
      figure.classList.toggle("night", night);
      modes.forEach((item) =>
        item.setAttribute("aria-pressed", String(item === button)),
      );
      const name = night ? "noite" : "dia";
      image.srcset =
        "assets/" + name + "-sm.webp 700w, assets/" + name + ".webp 1254w";
      image.src = "assets/" + name + ".webp";
      leaves.srcset = image.srcset;
      leaves.src = image.src;
      caption.textContent = night
        ? "A bateria envia energia ao inversor e o quadro distribui para a casa."
        : daytime;
      refresh();
    }),
);
function photo() {
  canvas.hidden = orbit.hidden = true;
  figure.classList.remove("interactive");
  angle = home;
  statusText.textContent = "";
  refresh();
}
function fallback() {
  photo();
  unavailable = rotate.hidden = true;
  statusText.textContent =
    "3D indisponível neste dispositivo. Use Dia e Noite para ver o fluxo de energia.";
}
canvas.addEventListener("webglcontextlost", fallback);
async function explore() {
  if (loading || unavailable || !canvas.hidden) return;
  loading = true;
  rotate.textContent = "Abrindo 3D…";
  try {
    if (!draw)
      draw = (await import("./assets/house.js?v=white1")).build(canvas);
    canvas.hidden = orbit.hidden = false;
    figure.classList.add("interactive");
    refresh();
    statusText.textContent = "Arraste a casa ou use as setas para girar.";
  } catch (error) {
    console.warn(error);
    fallback();
  } finally {
    loading = false;
    rotate.textContent = "↻ Girar em 3D";
  }
}
rotate.onclick = async () => {
  await explore();
  if (!canvas.hidden) orbit.children[0].focus({ preventScroll: true });
};
orbit.children[1].onclick = () => {
  photo();
  rotate.focus({ preventScroll: true });
};
function turn(delta) {
  angle += delta;
  refresh();
}
orbit.children[0].onclick = () => turn(-Math.PI / 8);
orbit.children[2].onclick = () => turn(Math.PI / 8);
figure.addEventListener("keydown", (event) => {
  if (canvas.hidden) return;
  if (event.key === "Escape") orbit.children[1].click();
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    turn(event.key === "ArrowLeft" ? -0.16 : 0.16);
  }
});
let drag, frame;
scene.onpointerdown = (e) => {
  if (
    !e.isPrimary ||
    e.button !== 0 ||
    e.target.closest("button") ||
    unavailable
  )
    return;
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, angle };
  scene.setPointerCapture(e.pointerId);
};
scene.onpointermove = (e) => {
  if (!drag || drag.id !== e.pointerId) return;
  const dx = e.clientX - drag.x;
  if (
    canvas.hidden &&
    !loading &&
    (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - drag.y))
  )
    return;
  angle = drag.angle - (dx / scene.clientWidth) * Math.PI * 2;
  if (canvas.hidden) explore();
  else if (!frame)
    frame = requestAnimationFrame(() => {
      frame = 0;
      refresh();
    });
};
scene.onlostpointercapture = () => {
  drag = null;
};
new ResizeObserver(() => {
  if (!canvas.hidden) refresh();
}).observe(scene);
new IntersectionObserver(([entry]) =>
  figure.classList.toggle("paused", !entry.isIntersecting),
).observe(scene);
refresh();
