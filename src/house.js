import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

// Coordinates in metres. The open facade faces +Z, the equipment wall +X.
export function build(canvas) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-6, 6, 4, -4, 0.1, 80);
  const sky = new T.HemisphereLight(0xe3f2ff, 0xffdebc, 1.7);
  const key = new T.DirectionalLight(0xffedcf, 2.3);
  key.position.set(5, 10, 6);
  const rim = new T.DirectionalLight(0x94baff, 1.2);
  rim.position.set(-4, 6, -7);
  scene.add(sky, key, rim);
  const parts = new Map();
  const lamp = new T.MeshBasicMaterial(),
    glass = new T.MeshBasicMaterial();
  const dark = "#262931",
    trim = "#414349",
    oak = "#aa7045",
    white = "#e3e0d6",
    wall = new T.MeshBasicMaterial({ color: "#ffffff" });
  function add(geometry, mat, x, y, z, rx = 0, ry = 0, rz = 0) {
    geometry.applyMatrix4(
      new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz)),
    );
    geometry.translate(x, y, z);
    if (!parts.has(mat)) parts.set(mat, []);
    parts.get(mat).push(geometry.index ? geometry.toNonIndexed() : geometry);
  }
  function box(m, x, y, z, w, h, d, ...rotation) {
    add(new T.BoxGeometry(w, h, d), m, x, y, z, ...rotation);
  }
  const rod = (m, x, y, z, r, h) =>
    add(new T.CylinderGeometry(r, r, h, 10), m, x, y, z);
  box(dark, 0, -0.17, 0, 9.6, 0.32, 7.4);
  box("#797c78", 0, 0, 0, 9.5, 0.07, 7.3);
  box("#aaa399", -0.2, 0.17, 0.1, 7.6, 0.32, 5.8);
  for (let i = 0; i < 3; i++) {
    box("#a69f92", -0.55, 0.25 - i * 0.09, 3 + i * 0.24, 3.7, 0.1, 0.36);
    box(lamp, -0.55, 0.205 - i * 0.09, 3.17 + i * 0.24, 3.55, 0.035, 0.02);
  }
  // Structural shell and timber soffit
  box(wall, 0, 1.76, -2.37, 7, 2.9, 0.2);
  box(wall, -3.4, 1.76, 0, 0.2, 2.9, 4.8);
  box(wall, 3.4, 1.76, 0, 0.2, 2.9, 4.8);
  box(dark, 0, 3.2, 0, 7, 0.22, 4.9);
  box(dark, 0, 3.04, 2.48, 7.64, 0.18, 1.13);
  box(oak, 0, 2.94, 2.49, 7.53, 0.035, 1.07);
  for (const x of [-3.45, 2.77]) {
    box("#543e32", x + 0.27, 1.64, 2.31, 0.89, 2.62, 0.25);
    for (let i = 0; i < 8; i++)
      box(oak, x - 0.11 + i * 0.11, 1.64, 2.49, 0.07, 2.62, 0.14);
  }
  for (let i = 0; i < 6; i++)
    box(dark, -2.72 + i * 1.05, 1.64, 2.34, 0.057, 2.62, 0.09);
  box(dark, 0, 0.36, 2.34, 6, 0.08, 0.1);
  // Living room, dining area and pendants
  box("#8e664d", 0, 1.61, -2.22, 6.8, 2.58, 0.06);
  for (let i = 0; i < 28; i++)
    box(oak, -3 + i * 0.13, 1.64, -2.14, 0.084, 2.62, 0.08);
  box("#c7b9a5", 1.3, 0.36, 0.72, 3.4, 0.02, 2.3);
  box("#836e61", 1.28, 0.61, -0.22, 2.75, 0.47, 0.96);
  for (let i = 0; i < 3; i++) {
    box("#e2d9c9", 0.4 + i * 0.88, 0.82, -0.16, 0.85, 0.24, 0.83);
    box("#c7b8a4", 0.4 + i * 0.88, 1.12, -0.58, 0.85, 0.67, 0.21, -0.1);
  }
  rod(oak, 1.2, 0.78, 1.1, 0.61, 0.08);
  rod(dark, 1.2, 0.56, 1.1, 0.13, 0.4);
  box(oak, -1.59, 1.12, 0.92, 1.84, 0.09, 0.94);
  for (const x of [-2.21, -1.04])
    for (const z of [0.54, 1.3]) {
      box(dark, x, 0.72, z, 0.08, 0.8, 0.08);
      const dir = z > 1 ? 1 : -1;
      box(oak, x, 0.77, z + dir * 0.34, 0.48, 0.09, 0.5);
      box(oak, x, 1.03, z + dir * 0.55, 0.48, 0.54, 0.07);
      rod(trim, x, 0.54, z + dir * 0.34, 0.06, 0.44);
    }
  for (const x of [-1.56, 1.44]) {
    rod(dark, x, 2.6, 0.85, 0.018, 0.83);
    rod(dark, x, 2.19, 0.85, 0.3, 0.14);
    rod(lamp, x, 2.11, 0.85, 0.28, 0.04);
    const light = new T.PointLight(0xffaa54, 0, 5);
    light.position.set(x, 2, 0.85);
    scene.add(light);
  }
  // Window frames around the remaining elevations
  function windowUnit(x, y, z, w, h, side) {
    const dir = Math.sign(side ? x : z);
    const pane = (m, a, b, offset) =>
      box(
        m,
        x + (side ? dir * offset : 0),
        y,
        z + (side ? 0 : dir * offset),
        side ? 0.055 : a,
        b,
        side ? a : 0.055,
      );
    pane(dark, w, h, 0);
    pane(glass, w - 0.15, h - 0.15, 0.045);
    pane(dark, 0.047, h, 0.08);
  }
  windowUnit(3.51, 1.76, -0.88, 1.58, 1.42, true);
  windowUnit(-3.51, 1.74, 0, 3, 1.62, true);
  for (const x of [-1.9, 1.9]) windowUnit(x, 1.75, -2.49, 2.23, 1.5, false);
  // Sloping clerestory, roof and cell grid
  const slope = 0.29,
    tilt = -Math.atan(slope),
    height = (x) => 4.42 - x * slope;
  for (let i = 0; i < 70; i++) {
    const x = -3.45 + i * 0.1,
      h = height(x) - 3.29;
    box(i % 10 === 0 ? dark : glass, x, 3.3 + h / 2, 2.28, 0.101, h, 0.1);
    box(wall, x, 3.3 + h / 2, -0.04, 0.101, h, 4.55);
  }
  function roof(m, x, z, w, d, offset, thickness) {
    box(
      m,
      x,
      height(x) + offset,
      z,
      w * Math.hypot(1, slope),
      thickness,
      d,
      0,
      0,
      tilt,
    );
  }
  roof(dark, 0, 0, 7.77, 5.59, 0, 0.18);
  roof("#686b72", 0, 0, 7.79, 5.61, 0.1, 0.048);
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 3; j++) {
      const x = (i - 1.5) * 1.73,
        z = (j - 1) * 1.56;
      roof("#c3d4db", x, z, 1.7, 1.54, 0.17, 0.07);
      roof(
        (i + j) % 2 ? "#123364" : "#183c72",
        x,
        z,
        1.645,
        1.487,
        0.214,
        0.025,
      );
    }
  for (let i = 1; i < 24; i++)
    roof("#6d8ba4", -3.46 + (i * 6.92) / 24, 0, 0.01, 4.63, 0.231, 0.005);
  for (let i = 1; i < 18; i++)
    roof("#6d8ba4", 0, -2.34 + (i * 4.68) / 18, 6.87, 0.01, 0.231, 0.005);
  // Inverter, distribution board and battery
  box(white, 3.68, 2.18, 1.52, 0.36, 0.84, 0.74);
  box(dark, 3.87, 2.07, 1.52, 0.015, 0.2, 0.39);
  box("#68efac", 3.89, 2.07, 1.52, 0.015, 0.04, 0.18);
  box("#d3d6d5", 3.68, 1.31, 0.38, 0.35, 0.6, 0.69);
  box(dark, 3.865, 1.32, 0.38, 0.035, 0.24, 0.55);
  for (let i = 0; i < 5; i++)
    box(white, 3.89, 1.33, 0.18 + i * 0.1, 0.025, 0.14, 0.05);
  box(white, 3.79, 0.82, 1.61, 0.57, 0.95, 1.01);
  box(dark, 4.08, 0.97, 1.61, 0.02, 0.14, 0.68);
  for (let i = 0; i < 5; i++)
    box("#83e887", 4.1, 0.97, 1.37 + i * 0.12, 0.025, 0.07, 0.085);
  // Planted beds and small trees
  let seed = 73;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const greens = ["#558348", "#7b9e4a", "#385937", "#95aa50"];
  for (const [x, z] of [
    [-4.14, 0],
    [4.1, -2.45],
    [-3.24, 3.28],
    [2.98, 3.28],
    [0, -3.06],
  ]) {
    const side = Math.abs(x) > 4;
    box(dark, x, 0.16, z, side ? 1.1 : 2.9, 0.28, side ? 2.4 : 0.72);
    for (let i = 0; i < 80; i++) {
      const leaf = new T.SphereGeometry(1, 5, 4).scale(
        0.052,
        0.17 + random() * 0.31,
        0.05,
      );
      add(
        leaf,
        greens[i % 4],
        x + (random() - 0.5) * (side ? 0.8 : 2.55),
        0.49,
        z + (random() - 0.5) * (side ? 1.94 : 0.45),
        random() * 1.8 - 0.9,
        random() * 3,
        random() * 1.8 - 0.9,
      );
    }
    if (side) {
      rod("#6a4933", x, 1.69, z, 0.085, 3);
      for (let i = 0; i < 52; i++) {
        const a = i * 2.4,
          r = random() * 0.83;
        add(
          new T.IcosahedronGeometry(0.21 + random() * 0.26, 1),
          greens[i % 4],
          x + r * Math.cos(a),
          2.65 + random() * 1.48 - r * 0.5,
          z + r * Math.sin(a),
        );
      }
    }
  }
  for (const [m, geos] of parts) {
    const mesh = new T.Mesh(
      mergeGeometries(geos),
      typeof m === "string" ? new T.MeshLambertMaterial({ color: m }) : m,
    );
    scene.add(mesh);
    geos.forEach((g) => g.dispose());
  }
  parts.clear();
  return function draw(angle, night) {
    const width = Math.round(
      Math.min(1680, canvas.clientWidth * Math.min(devicePixelRatio, 2)),
    );
    if (canvas.width !== width)
      renderer.setSize(width, Math.round((width * 870) / 1254), false);
    const extent = 6.66;
    camera.left = -extent;
    camera.right = extent;
    camera.top = (extent * 870) / 1254;
    camera.bottom = -camera.top;
    camera.updateProjectionMatrix();
    camera.position.set(Math.sin(angle) * 18, 9.55, Math.cos(angle) * 18);
    camera.lookAt(0, 3.08, 0);
    sky.intensity = night ? 0.52 : 1.76;
    key.intensity = night ? 0.28 : 2.12;
    key.color.set(night ? 0x84aaff : 0xffefd3);
    lamp.color.set(night ? 0xffe398 : 0x878787);
    glass.color.set(night ? 0xffb453 : 0x577284);
    scene.children.forEach((o) => {
      if (o.isPointLight) o.intensity = night ? 9 : 0;
    });
    renderer.render(scene, camera);
    return (x, y, z) => {
      const point = new T.Vector3(x, y, z).project(camera);
      return [627 * (1 + point.x), 435 * (1 - point.y)];
    };
  };
}
