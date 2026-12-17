// Orthographic view of the unit sphere with illustrative keys, not evaluation data.
(function () {
  const canvas = document.getElementById("cap-plate");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const root = document.documentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const { PI, cos, sin, acos, sqrt, max, min } = Math;
  const tau = 2 * PI;
  const k = Number(document.getElementById("cap-kappa-in").defaultValue);
  let dx = 0,
    dy = 0,
    tx = 0,
    ty = 0,
    frame = 0;
  let w, h, ink, blue, paper, hot, small;
  const serif = "Newsreader, Georgia, serif";
  function line(points, color, width = 1, alpha = 1, dash = []) {
    ctx.beginPath();
    for (const p of points) ctx.lineTo(p[0], p[1]);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.globalAlpha = alpha;
    ctx.setLineDash(dash);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
  }
  function letter(
    text,
    x,
    y,
    size,
    color = ink,
    align = "center",
    font = serif,
  ) {
    ctx.font = size + "px " + font;
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
  }
  function dot(x, y, r, fill, stroke = paper, weight = 1) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, tau);
    ctx.fillStyle = fill;
    ctx.fill();
    if (weight) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = weight;
      ctx.stroke();
    }
  }
  // A 3D section of the unit sphere. The angular boundary is u·w=κ.
  const keys = Array.from({ length: 92 }, (_, i) => {
    const z = (i + 0.5) / 92,
      r = sqrt(1 - z * z),
      a = i * PI * (3 - sqrt(5));
    return [r * cos(a), r * sin(a), z];
  });
  function cap() {
    const angle = 0.76 + dx * 0.58,
      tilt = 0.48 - dy * 0.29;
    const sa = sin(angle),
      ca = cos(angle),
      sb = sin(tilt),
      cb = cos(tilt);
    const radius = min(h * 0.453, w * 0.356),
      cx = w * 0.49,
      cy = h * 0.522;
    const u = [sa * cb, -ca * cb, sb];
    const ux = (a, b) => [
      cx + radius * (a * sa + b * ca),
      cy + radius * (-a * ca + b * sa),
    ];
    const pole = ux(cb, 0),
      tip = ux(1.125, 0);
    const theta = acos(k);
    // Draw front and back arcs separately to keep the graticule legible.
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.scale(radius, radius);
    const ring = (t, front, alpha, width, color) => {
      const r = sqrt(1 - t * t),
        cross = (-t * sb) / (r * cb);
      if (front ? cross >= 1 : cross <= -1) return;
      const start = Math.asin(max(-1, min(1, cross)));
      ctx.beginPath();
      ctx.ellipse(
        0,
        -t * cb,
        r,
        r * sb,
        0,
        front ? start : PI - start,
        front ? PI - start : tau + start,
      );
      ctx.lineWidth = width / radius;
      ctx.strokeStyle = color;
      ctx.globalAlpha = alpha;
      ctx.stroke();
    };
    const count = small ? 68 : 115;
    for (let j = 1; j < count; j++)
      ring(cos((PI * j) / count), false, 0.15, 0.6, blue);
    // Meridians of the visible hemisphere.
    for (let j = 0; j < (small ? 44 : 72); j++) {
      const t = (j * tau) / (small ? 44 : 72),
        s = sin(t),
        c = cos(t);
      const end = Math.atan2(s * cb, sb) + PI / 2;
      ctx.beginPath();
      for (let i = 0; i <= 80; i++) {
        const a = (i * end) / 80;
        ctx.lineTo(sin(a) * c, -cos(a) * cb + sin(a) * s * sb);
      }
      ctx.strokeStyle = blue;
      ctx.lineWidth = 0.57 / radius;
      ctx.globalAlpha = 0.34;
      ctx.stroke();
    }
    for (let j = 1; j < count; j++) {
      const t = cos((PI * j) / count);
      const g = (max(0, t - k) / (1 - k)) ** 2;
      ring(t, true, 0.52 + g * 0.45, 0.73 + g * 0.85, t > k ? ink : blue);
    }
    const bands = small ? 46 : 82;
    for (let j = 1; j < bands; j++) {
      const t = cos((theta * j) / bands),
        gate = ((t - k) / (1 - k)) ** 2;
      ring(t, true, 0.14 + 0.8 * gate, 1.1, blue);
    }
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.arc(0, 0, 1, 0, tau);
    ctx.strokeStyle = blue;
    ctx.lineWidth = 0.95 / radius;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, -k * cb, sqrt(1 - k * k), sqrt(1 - k * k) * sb, 0, 0, tau);
    ctx.fillStyle = blue;
    ctx.globalAlpha = 0.09;
    ctx.fill();
    ctx.setLineDash([3 / radius, 4 / radius]);
    ring(k, false, 0.76, 1.25, blue);
    ctx.setLineDash([]);
    ring(k, true, 1, 1.8, blue);
    ctx.restore();
    const edge = sqrt(1 - k * k);
    const left = ux(k * cb, -edge),
      right = ux(k * cb, edge);
    line([left, [cx, cy], right], blue, 0.85, 0.64, [3, 4]);
    line([[cx, cy], pole], blue, 1.1, 0.9, [3, 3]);
    for (const [x, y, z] of keys) {
      const sim = x * u[0] + y * u[1] + z * u[2];
      const g = (max(0, sim - k) / (1 - k)) ** 2;
      if (g > 0)
        dot(
          cx + x * radius,
          cy + y * radius,
          (small ? 2.3 : 2.9) + 2 * g,
          hot,
          paper,
          1,
        );
      else
        dot(
          cx + x * radius,
          cy + y * radius,
          small ? 1.35 : 1.9,
          paper,
          blue,
          0.95,
        );
    }
    dot(cx, cy, 2.3, ink);
    line([pole, tip], ink, 1.35);
    dot(...pole, 3.6, ink, paper, 1.2);
    line([ux(1.125 - 0.045, -0.024), tip, ux(1.125 - 0.045, 0.024)], ink, 1.25);
    letter("u", tip[0] + 10, max(11, tip[1] - 3), small ? 15 : 20, ink);
  }
  function draw() {
    if (!canvas?.clientWidth || !ctx) return;
    const d = min(3, max(2, devicePixelRatio || 1));
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    small = w < 415;
    if (
      canvas.width !== Math.round(w * d) ||
      canvas.height !== Math.round(h * d)
    ) {
      canvas.width = Math.round(w * d);
      canvas.height = Math.round(h * d);
    }
    ctx.setTransform(d, 0, 0, d, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.lineJoin = "round";
    const theme = getComputedStyle(root);
    const token = (name) => theme.getPropertyValue(name).trim();
    paper = token("--paper");
    ink = token("--ink");
    blue = token("--accent");
    hot = root.dataset.theme === "night" ? "#ffbf7a" : "#bd4a16";
    cap();
  }
  function move() {
    dx += (tx - dx) * 0.14;
    dy += (ty - dy) * 0.14;
    const done = Math.abs(tx - dx) + Math.abs(ty - dy) < 0.001;
    if (done) {
      dx = tx;
      dy = ty;
    }
    draw();
    frame = done ? 0 : requestAnimationFrame(move);
  }
  function aim(x, y) {
    tx = x;
    ty = y;
    if (!frame) frame = requestAnimationFrame(move);
  }
  canvas.addEventListener("pointermove", (e) => {
    if (reduced.matches || e.pointerType === "touch") return;
    const r = canvas.getBoundingClientRect();
    aim(
      ((e.clientX - r.left) * 2) / r.width - 1,
      ((e.clientY - r.top) * 2) / r.height - 1,
    );
  });
  canvas.addEventListener("pointerleave", () => {
    if (dx || dy || tx || ty) aim(0, 0);
  });
  canvas.hidden = false;
  window.addEventListener("paperkit:theme", draw);
  if ("ResizeObserver" in window) new ResizeObserver(draw).observe(canvas);
  else window.addEventListener("resize", draw);
  document.fonts.ready.then(draw);
  draw();
})();
