// Mathematical frontispiece plate for FedFew: K-for-M Set Coverage on a Nonconvex Pareto Front.
// Illustrative geometric construction aligned with guo-ping.com Plate 03; empirical data is in §03-§04.
(function () {
  var canvas = document.getElementById("pareto-plate");
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext("2d");
  if (!ctx) return;

  var fallbackSvg = document.getElementById("pareto-plate-fallback");
  var root = document.documentElement;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  var PI = Math.PI;
  var tau = 2 * PI;
  var dx = 0, dy = 0, tx = 0, ty = 0, frame = 0;
  var w = 0, h = 0, small = false;
  var paper, ink, muted, blue, hot, teal;
  var serif = "Newsreader, Georgia, serif";
  var mono = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

  // Nonconvex Pareto curve (strictly decreasing since 0.28*pi < 1)
  function f2(t) {
    return 1 - t - 0.135 * Math.sin(tau * t);
  }

  function line(pts, color, width, alpha, dash) {
    if (!pts.length) return;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.strokeStyle = color;
    ctx.lineWidth = width || 1;
    ctx.globalAlpha = alpha === undefined ? 1 : alpha;
    ctx.setLineDash(dash || []);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
  }

  function dot(x, y, r, fill, stroke, weight) {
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

  function label(text, x, y, size, color, align, font) {
    ctx.font = size + "px " + (font || serif);
    ctx.textAlign = align || "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = color || ink;
    ctx.fillText(text, x, y);
  }

  function renderPlate() {
    var X = function (u) { return w * (0.135 + 0.755 * u); };
    var Y = function (v) { return h * (0.855 - 0.735 * v); };
    var xy = function (t) { return [X(t), Y(f2(t))]; };

    // Slight pointer modulation shifts K=3 model anchor positions smoothly along the front
    var shift = dx * 0.045;
    var kTs = [
      Math.max(0.10, Math.min(0.28, 0.18 + shift * 0.7)),
      Math.max(0.40, Math.min(0.64, 0.52 + shift)),
      Math.max(0.74, Math.min(0.92, 0.83 + shift * 0.7))
    ];

    // 1. Feasible region tint above Pareto front
    var front = [];
    for (var i = 0; i <= 200; i++) front.push(xy(i / 200));
    ctx.beginPath();
    for (var j = 0; j < front.length; j++) {
      if (j === 0) ctx.moveTo(front[j][0], front[j][1]);
      else ctx.lineTo(front[j][0], front[j][1]);
    }
    ctx.lineTo(X(1.02), Y(1.04));
    ctx.lineTo(X(0), Y(1.04));
    ctx.closePath();
    ctx.fillStyle = blue;
    ctx.globalAlpha = 0.048;
    ctx.fill();
    ctx.globalAlpha = 1;

    // 2. Nonconvex dent highlight (chord from t=0.50 to t=1.00 lies in infeasible region)
    ctx.beginPath();
    for (var n = 100; n <= 200; n++) {
      var p = front[n];
      if (n === 100) ctx.moveTo(p[0], p[1]);
      else ctx.lineTo(p[0], p[1]);
    }
    ctx.closePath();
    ctx.fillStyle = hot;
    ctx.globalAlpha = 0.11;
    ctx.fill();
    ctx.globalAlpha = 1;
    line([xy(0.5), xy(1.0)], hot, 1.15, 0.78, [4, 3]);

    // 3. Tchebycheff dominance cones (upper-right L-boxes) for the K = 3 shared models
    var kPts = kTs.map(xy);
    for (var k = 0; k < kPts.length; k++) {
      var kp = kPts[k];
      var topY = Y(1.03);
      var rightX = X(1.02);
      ctx.fillStyle = blue;
      ctx.globalAlpha = 0.042;
      ctx.fillRect(kp[0], topY, rightX - kp[0], kp[1] - topY);
      ctx.globalAlpha = 1;
      line([[kp[0], topY], kp, [rightX, kp[1]]], blue, 0.9, 0.42, [3, 3]);
    }

    // 4. Axes
    line([[X(0), Y(1.06)], [X(0), Y(0)], [X(1.06), Y(0)]], muted, 0.95, 0.72);

    // 5. M = 9 heterogeneous client target points & soft STCH-Set routing rays to best theta_k
    var clientTs = [0.07, 0.16, 0.27, 0.41, 0.53, 0.64, 0.75, 0.85, 0.94];
    var mu = 0.085 - dy * 0.025;
    for (var c = 0; c < clientTs.length; c++) {
      var ct = clientTs[c];
      // Client empirical optimum sits slightly inside feasible region near its preference direction
      var cx = ct + 0.045;
      var cy = f2(ct) + 0.055 + (c % 2 ? 0.018 : -0.008);
      var cScreen = [X(cx), Y(cy)];

      // Softmin routing weights w_{ik} = softmax(-d_{ik} / mu)
      var dists = kTs.map(function (kt) {
        return Math.hypot(ct - kt, f2(ct) - f2(kt));
      });
      var minD = Math.min.apply(null, dists);
      var exps = dists.map(function (d) { return Math.exp(-(d - minD) / Math.max(0.03, mu)); });
      var sumE = exps[0] + exps[1] + exps[2];

      for (var m = 0; m < 3; m++) {
        var w_ik = exps[m] / sumE;
        if (w_ik > 0.12) {
          line([cScreen, kPts[m]], teal, 0.8 + 1.3 * w_ik, 0.22 + 0.58 * w_ik);
        }
      }
      dot(cScreen[0], cScreen[1], small ? 2.2 : 2.7, paper, muted, 1.15);
    }

    // 6. Continuous Pareto front curve
    line(front, blue, small ? 1.8 : 2.25, 1);

    // 7. Single global consensus baseline (theta_avg) — trapped away from individual extremes
    var avgPt = [X(0.56), Y(0.64)];
    dot(avgPt[0], avgPt[1], small ? 3.2 : 3.8, paper, hot, 1.4);

    // 8. K = 3 shared server models {theta_1, theta_2, theta_3} on the Pareto front
    var sz = small ? 12 : 15;
    for (var idx = 0; idx < 3; idx++) {
      var pt = kPts[idx];
      dot(pt[0], pt[1], small ? 4.6 : 5.6, blue, paper, 1.7);
      label("θ" + (idx + 1), pt[0] - 9, pt[1] + 13, sz, ink, "center", "italic " + sz + "px " + serif);
    }

    // 9. Typography annotations
    label("L₂(θ)", X(-0.02), Y(1.08), small ? 12 : 14.5, ink, "left", "italic " + (small ? 12 : 14.5) + "px " + serif);
    label("L₁(θ)", X(1.05), Y(-0.055), small ? 12 : 14.5, ink, "right", "italic " + (small ? 12 : 14.5) + "px " + serif);
    label("θ_avg (K=1)", avgPt[0] + 8, avgPt[1] - 9, small ? 10 : 11.5, hot, "left", mono);
    label("K = 3 ≪ M", X(0.99), Y(0.97), small ? 10.5 : 12, blue, "right", mono);
  }

  function draw() {
    if (!canvas.clientWidth) return;
    var d = Math.min(3, Math.max(2, window.devicePixelRatio || 1));
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    small = w < 260;
    if (canvas.width !== Math.round(w * d) || canvas.height !== Math.round(h * d)) {
      canvas.width = Math.round(w * d);
      canvas.height = Math.round(h * d);
    }
    ctx.setTransform(d, 0, 0, d, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.lineJoin = "round";

    var style = getComputedStyle(root);
    var tok = function (n, fb) { return style.getPropertyValue(n).trim() || fb; };
    paper = tok("--paper", "#FBFBF9");
    ink = tok("--ink", "#101925");
    muted = tok("--muted", "#596577");
    blue = tok("--accent", "#214F97");
    var night = root.getAttribute("data-theme") === "night";
    hot = night ? "#ffbf7a" : "#bd4a16";
    teal = night ? "#7dc0c2" : "#356365";
    renderPlate();
  }

  function stepAnim() {
    dx += (tx - dx) * 0.14;
    dy += (ty - dy) * 0.14;
    var done = Math.abs(tx - dx) + Math.abs(ty - dy) < 0.001;
    if (done) { dx = tx; dy = ty; }
    draw();
    frame = done ? 0 : requestAnimationFrame(stepAnim);
  }

  function aim(x, y) {
    tx = x;
    ty = y;
    if (!frame) frame = requestAnimationFrame(stepAnim);
  }

  canvas.addEventListener("pointermove", function (e) {
    if (reduced.matches || e.pointerType === "touch") return;
    var r = canvas.getBoundingClientRect();
    aim(((e.clientX - r.left) * 2) / r.width - 1, ((e.clientY - r.top) * 2) / r.height - 1);
  });
  canvas.addEventListener("pointerleave", function () {
    if (dx || dy || tx || ty) aim(0, 0);
  });

  canvas.hidden = false;
  if (fallbackSvg) fallbackSvg.setAttribute("hidden", "");
  window.addEventListener("paperkit:theme", draw);
  if ("ResizeObserver" in window) new ResizeObserver(draw).observe(canvas);
  else window.addEventListener("resize", draw);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
  draw();
})();
