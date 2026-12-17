/* =========================================================================
   FedFew Monograph — Interactive STCH-Set Simulator & Empirical Benchmarks
   Zero build tools · Pure SVG + Vanilla JS · Reuses PaperKit from ./kit/
   ========================================================================= */
(function () {
  var NS = "http://www.w3.org/2000/svg";

  function isZh() {
    return document.documentElement.getAttribute("data-blog-lang") === "zh";
  }

  function svgEl(tag, attrs, parent, text) {
    var n = document.createElementNS(NS, tag);
    if (attrs) {
      for (var k in attrs) {
        if (attrs[k] !== undefined && attrs[k] !== null) n.setAttribute(k, attrs[k]);
      }
    }
    if (text !== undefined) n.textContent = text;
    if (parent) parent.appendChild(n);
    return n;
  }

  /* -----------------------------------------------------------------------
     0a. Hero Inline BibTeX Expander
     ----------------------------------------------------------------------- */
  (function initHeroBibtex() {
    var btn = document.getElementById("hero-bib-toggle");
    var panel = document.getElementById("hero-bib-panel");
    if (!btn || !panel) return;
    btn.addEventListener("click", function () {
      var open = panel.hidden;
      panel.hidden = !open;
      btn.setAttribute("aria-expanded", String(open));
    });
  })();

  /* -----------------------------------------------------------------------
     0b. Copy-Safe Mineral Syntax Highlighting
     ----------------------------------------------------------------------- */
  (function initCodeHighlight() {
    function esc(s) {
      return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    }
    function hiPy(line) {
      var re = /(#[^\n]*)|("""[^"]*"""|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|\b(import|from|as|def|return|if|else|for|in|None|True|False)\b|\b(np|logsumexp|float|ndarray)\b|\b(\d+(?:\.\d+)?(?:e-?\d+)?)\b|(\.)([a-zA-Z_]\w*)(?=\()/g;
      var out = "", last = 0, m;
      while ((m = re.exec(line)) !== null) {
        if (m.index > last) out += esc(line.slice(last, m.index));
        if (m[1]) out += '<span class="tok-com">' + esc(m[1]) + "</span>";
        else if (m[2]) out += '<span class="tok-str">' + esc(m[2]) + "</span>";
        else if (m[3]) out += '<span class="tok-kw">' + esc(m[3]) + "</span>";
        else if (m[4]) out += '<span class="tok-fn">' + esc(m[4]) + "</span>";
        else if (m[5]) out += '<span class="tok-num">' + esc(m[5]) + "</span>";
        else if (m[6]) out += "." + '<span class="tok-fn">' + esc(m[7]) + "</span>";
        last = re.lastIndex;
      }
      if (last < line.length) out += esc(line.slice(last));
      return out.replace(/(<span class="tok-kw">def<\/span>\s+)([a-zA-Z_]\w*)/, '$1<span class="tok-fn">$2</span>');
    }
    function hiBash(line) {
      var re = /(#[^\n]*)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|\b(git|clone|cd|uv|sync|run|bash)\b|(\s)(--?[a-zA-Z0-9_-]+)|\b(\d+(?:\.\d+)?)\b/g;
      var out = "", last = 0, m;
      while ((m = re.exec(line)) !== null) {
        if (m.index > last) out += esc(line.slice(last, m.index));
        if (m[1]) out += '<span class="tok-com">' + esc(m[1]) + "</span>";
        else if (m[2]) out += '<span class="tok-str">' + esc(m[2]) + "</span>";
        else if (m[3]) out += '<span class="tok-kw">' + esc(m[3]) + "</span>";
        else if (m[4]) out += m[4] + '<span class="tok-fn">' + esc(m[5]) + "</span>";
        else if (m[6]) out += '<span class="tok-num">' + esc(m[6]) + "</span>";
        last = re.lastIndex;
      }
      if (last < line.length) out += esc(line.slice(last));
      return out;
    }
    function hiYaml(line) {
      var mCom = line.match(/^(\s*[a-zA-Z_][\w]*:)(\s*)([^#]*?)(#.*)?$/);
      if (mCom) {
        var val = mCom[3];
        var valHtml = /^\s*\d+(?:\.\d+)?\s*$/.test(val)
          ? '<span class="tok-num">' + esc(val) + "</span>"
          : '<span class="tok-str">' + esc(val) + "</span>";
        return '<span class="tok-kw">' + esc(mCom[1]) + "</span>" + esc(mCom[2]) + valHtml +
          (mCom[4] ? '<span class="tok-com">' + esc(mCom[4]) + "</span>" : "");
      }
      if (/^\s*#/.test(line)) return '<span class="tok-com">' + esc(line) + "</span>";
      return esc(line);
    }
    function hiBib(line) {
      var mEntry = line.match(/^(@\w+)(\{)([^,]+)(,)$/);
      if (mEntry) return '<span class="tok-kw">' + esc(mEntry[1]) + '</span>{<span class="tok-fn">' + esc(mEntry[3]) + "</span>,";
      var mField = line.match(/^(\s*)(\w+)(\s*=\s*\{)([^}]*)(\},?)$/);
      if (mField) {
        var isNum = /^\d+$/.test(mField[4].trim());
        return mField[1] + '<span class="tok-kw">' + esc(mField[2]) + "</span>" + esc(mField[3]) +
          '<span class="' + (isNum ? "tok-num" : "tok-str") + '">' + esc(mField[4]) + "</span>" + esc(mField[5]);
      }
      return esc(line);
    }

    document.querySelectorAll("pre[data-code-lang]").forEach(function (pre) {
      var lang = pre.getAttribute("data-code-lang");
      var code = pre.querySelector("code");
      if (!code) return;
      var fn = lang === "python" ? hiPy : (lang === "bash" ? hiBash : (lang === "yaml" ? hiYaml : hiBib));
      var lines = code.textContent.split("\n");
      if (lang === "bibtex") {
        code.innerHTML = lines.map(fn).join("\n");
      } else {
        pre.classList.add("has-ln");
        code.innerHTML = lines.map(function (ln) {
          return '<span class="cl">' + fn(ln) + "</span>";
        }).join("\n");
      }
    });
  })();

  /* -----------------------------------------------------------------------
     1. Above-the-Fold Three-Paradigm Strip (#hero-paradigm-svg)
     ----------------------------------------------------------------------- */
  (function initHeroParadigms() {
    var svg = document.getElementById("hero-paradigm-svg");
    if (!svg) return;
    var narrow = window.matchMedia("(max-width: 760px)");

    function drawParadigms() {
      var zh = isZh();
      var stacked = narrow.matches;
      svg.innerHTML = "";

      var panels = [
        {
          kicker: zh ? "① 单全局模型 (1-for-M)" : "1. Single Global (1-for-M)",
          methods: "FedAvg · FedProx · FedMGDA",
          cost: zh ? "1 个模型 · O(d) 通信" : "1 model · O(d) comm",
          verdict: zh ? "忽视异构冲突，单点折中" : "No personalization on Non-IID",
          kind: "global",
          tone: "urgent"
        },
        {
          kicker: zh ? "② 一人一模型 (M-for-M)" : "2. Per-Client Copies (M-for-M)",
          methods: "FedRep · APFL · Ditto",
          cost: zh ? "M 个副本 · O(Md) 状态" : "M models · O(Md) state",
          verdict: zh ? "副本线性膨胀，无帕累托保证" : "Scales with M; heuristic mixing",
          kind: "perclient",
          tone: "warn"
        },
        {
          kicker: zh ? "③ 少服务多 FedFew (K-for-M)" : "3. FedFew (K-for-M, K = 3 ≪ M)",
          methods: "STCH-Set · Dual-Layer Weights",
          cost: zh ? "仅 K=3 个模型 · M/K 存储缩减" : "Only K=3 models · M/K storage cut",
          verdict: zh ? "软路由 + 困难提权 · ε-帕累托最优" : "Soft routing + ε-Pareto guarantee",
          kind: "fedfew",
          tone: "ours"
        }
      ];

      if (stacked) {
        svg.setAttribute("viewBox", "0 0 520 396");
      } else {
        svg.setAttribute("viewBox", "0 0 960 202");
      }

      panels.forEach(function (p, idx) {
        var bx = stacked ? 6 : idx * 322 + 4;
        var by = stacked ? idx * 131 + 4 : 4;
        var bw = stacked ? 508 : 308;
        var bh = stacked ? 123 : 192;

        var isOurs = p.tone === "ours";
        svgEl("rect", {
          x: bx, y: by, width: bw, height: bh, rx: 5,
          fill: isOurs ? "var(--m-accent-soft)" : "var(--m-surface)",
          stroke: isOurs ? "var(--m-accent)" : "var(--m-border)",
          "stroke-width": isOurs ? 1.5 : 1
        }, svg);

        svgEl("text", {
          x: bx + 13, y: by + 19,
          fill: isOurs ? "var(--m-accent)" : "var(--m-fg)",
          "font-size": 12.5, "font-weight": 700
        }, svg, p.kicker);

        svgEl("text", {
          x: bx + 13, y: by + 34,
          fill: "var(--m-muted)", "font-size": 10.5, "font-family": "var(--m-font-mono)"
        }, svg, p.methods);

        // Mini diagram area
        var cy = stacked ? by + 67 : by + 98;
        var leftX = bx + 42;
        var rightX = bx + bw - 44;
        var midX = (leftX + rightX) / 2;

        // 5 client nodes on right
        var clientYs = stacked
          ? [cy - 20, cy - 10, cy, cy + 10, cy + 20]
          : [cy - 34, cy - 17, cy, cy + 17, cy + 34];

        if (p.kind === "global") {
          var sx = leftX + 26;
          clientYs.forEach(function (y, ci) {
            var bad = ci === 0 || ci === 4;
            svgEl("line", {
              x1: sx, y1: cy, x2: rightX - 16, y2: y,
              stroke: bad ? "var(--m-urgent)" : "var(--m-border-strong)",
              "stroke-width": 1.3,
              "stroke-dasharray": bad ? "3 3" : null
            }, svg);
            svgEl("circle", {
              cx: rightX - 16, cy: y, r: 4.5,
              fill: bad ? "var(--m-urgent-soft)" : "var(--m-surface)",
              stroke: bad ? "var(--m-urgent)" : "var(--m-teal)", "stroke-width": 1.5
            }, svg);
          });
          svgEl("circle", { cx: sx, cy: cy, r: 8.5, fill: "var(--m-muted)" }, svg);
          svgEl("text", { x: sx, y: cy + 3.5, "text-anchor": "middle", fill: "#fff", "font-size": 10, "font-family": "var(--m-font-mono)", "font-weight": 700 }, svg, "θ");
        } else if (p.kind === "perclient") {
          var sx2 = leftX + 26;
          clientYs.forEach(function (y) {
            svgEl("line", {
              x1: sx2, y1: y, x2: rightX - 16, y2: y,
              stroke: "var(--m-warn)", "stroke-width": 1.2, "stroke-dasharray": "3 2"
            }, svg);
            svgEl("circle", { cx: sx2, cy: y, r: 4.2, fill: "var(--m-warn)" }, svg);
            svgEl("circle", {
              cx: rightX - 16, cy: y, r: 4.5,
              fill: "var(--m-surface)", stroke: "var(--m-teal)", "stroke-width": 1.5
            }, svg);
          });
          svgEl("text", { x: midX, y: cy - (stacked ? 12 : 24), "text-anchor": "middle", fill: "var(--m-warn)", "font-size": 10.5, "font-family": "var(--m-font-mono)" }, svg, "M copies");
        } else {
          var sx3 = leftX + 28;
          var serverYs = stacked ? [cy - 15, cy, cy + 15] : [cy - 24, cy, cy + 24];
          var mapK = [0, 0, 1, 2, 2];
          clientYs.forEach(function (y, ci) {
            var bestK = mapK[ci];
            serverYs.forEach(function (sy, ki) {
              var main = ki === bestK;
              if (main || Math.abs(ki - bestK) === 1) {
                svgEl("line", {
                  x1: sx3, y1: sy, x2: rightX - 16, y2: y,
                  stroke: main ? "var(--m-accent)" : "var(--m-teal)",
                  "stroke-width": main ? 1.85 : 0.75,
                  "stroke-opacity": main ? "0.9" : "0.28"
                }, svg);
              }
            });
            var hard = ci === 4;
            if (hard) {
              svgEl("circle", { cx: rightX - 16, cy: y, r: 7.5, fill: "none", stroke: "var(--m-accent)", "stroke-width": 1.1, "stroke-opacity": "0.55" }, svg);
            }
            svgEl("circle", {
              cx: rightX - 16, cy: y, r: 4.6,
              fill: "var(--m-surface)", stroke: "var(--m-teal)", "stroke-width": 1.7
            }, svg);
          });
          serverYs.forEach(function (sy, ki) {
            svgEl("circle", { cx: sx3, cy: sy, r: 6.6, fill: "var(--m-accent)" }, svg);
            svgEl("text", { x: sx3, y: sy + 3.2, "text-anchor": "middle", fill: "#fff", "font-size": 8.8, "font-family": "var(--m-font-mono)", "font-weight": 700 }, svg, "θ" + (ki + 1));
          });
          svgEl("text", { x: midX, y: cy - (stacked ? 14 : 28), "text-anchor": "middle", fill: "var(--m-accent)", "font-size": 10.5, "font-family": "var(--m-font-mono)", "font-weight": 700 }, svg, "αᵢ · wᵢₖ");
        }

        // Bottom two-line caption strip (zero horizontal collision)
        svgEl("text", {
          x: bx + 13, y: by + bh - 25,
          fill: "var(--m-muted)", "font-size": 10.6, "font-family": "var(--m-font-mono)"
        }, svg, p.cost);

        var vCol = p.tone === "ours" ? "var(--m-ok)" : (p.tone === "urgent" ? "var(--m-urgent)" : "var(--m-warn)");
        svgEl("text", {
          x: bx + 13, y: by + bh - 10,
          fill: vCol, "font-size": 11.2, "font-weight": 700
        }, svg, p.verdict);
      });
    }

    narrow.addEventListener("change", drawParadigms);
    window.addEventListener("paperkit:lang", drawParadigms);
    window.addEventListener("paperkit:theme", drawParadigms);
    drawParadigms();
  })();

  /* -----------------------------------------------------------------------
     2. §01 Interactive STCH-Set Dual-Layer Weight Simulator (#stch-svg)
     ----------------------------------------------------------------------- */
  (function initStchSimulator() {
    var svg = document.getElementById("stch-svg");
    if (!svg) return;

    var modeSeg = document.getElementById("stch-mode-seg");
    var kIn = document.getElementById("stch-k-in");
    var muIn = document.getElementById("stch-mu-in");
    var hetIn = document.getElementById("stch-het-in");
    var kRow = document.getElementById("stch-k-row");
    var muRow = document.getElementById("stch-mu-row");

    var mode = "fedfew";
    var selectedClient = 10; // Highlight boundary / minority client by default

    // 12 heterogeneous clients with preference positions along [0, 1] + minor local difficulty offset
    var basePrefs = [0.05, 0.11, 0.17, 0.24, 0.36, 0.44, 0.51, 0.59, 0.71, 0.80, 0.89, 0.96];
    var baseDiff = [0.07, 0.06, 0.08, 0.07, 0.09, 0.06, 0.08, 0.10, 0.09, 0.11, 0.135, 0.145];

    function paretoF2(t) {
      return 1 - t - 0.13 * Math.sin(2 * Math.PI * t);
    }

    function clientLossAtModel(ci, modelT, het) {
      var pref = 0.5 + (basePrefs[ci] - 0.5) * het;
      var diff = baseDiff[ci];
      var dist = Math.abs(modelT - pref);
      return diff + het * (0.85 * dist * dist + 0.22 * dist);
    }

    function logSumExp(arr) {
      var m = -Infinity;
      for (var i = 0; i < arr.length; i++) if (arr[i] > m) m = arr[i];
      var s = 0;
      for (var j = 0; j < arr.length; j++) s += Math.exp(arr[j] - m);
      return m + Math.log(s);
    }

    function solveModelPositions(K, mu, het, curMode) {
      if (curMode === "fedavg" || K === 1) {
        return [0.47];
      }
      if (curMode === "ifca") {
        // Hard clustering from random / skewed initialization often leaves a dead or clumped cluster
        // leaving minority tail clients (ci=10, 11) poorly covered — matching Table 2 medical collapse
        var ifcaPresets = {
          2: [0.19, 0.48],
          3: [0.15, 0.39, 0.54],
          4: [0.13, 0.28, 0.46, 0.59],
          5: [0.11, 0.23, 0.39, 0.51, 0.63]
        };
        return (ifcaPresets[K] || [0.15, 0.39, 0.54]).slice();
      }

      // FedFew: optimize K positions on [0.04, 0.96] by gradient descent on exact STCH-Set objective
      var ts = [];
      for (var k = 0; k < K; k++) ts.push((k + 0.5) / K);
      var effMu = Math.max(0.008, mu);
      for (var step = 0; step < 90; step++) {
        // Compute losses [M, K]
        var losses = basePrefs.map(function (_, ci) {
          return ts.map(function (tk) { return clientLossAtModel(ci, tk, het); });
        });
        var logS = losses.map(function (row) {
          return logSumExp(row.map(function (L) { return -L / effMu; }));
        });
        var logSumInvS = logSumExp(logS.map(function (ls) { return -ls; }));
        var alpha = logS.map(function (ls) { return Math.exp(-ls - logSumInvS); });
        var wik = losses.map(function (row, ci) {
          return row.map(function (L) { return Math.exp(-L / effMu - logS[ci]); });
        });

        var lr = 0.26 * (1 - 0.5 * (step / 90));
        for (var kk = 0; kk < K; kk++) {
          var grad = 0;
          for (var ci2 = 0; ci2 < basePrefs.length; ci2++) {
            var pref = 0.5 + (basePrefs[ci2] - 0.5) * het;
            var d = ts[kk] - pref;
            var dL = het * (1.7 * d + (d >= 0 ? 0.22 : -0.22));
            grad += alpha[ci2] * wik[ci2][kk] * dL;
          }
          ts[kk] = Math.max(0.04, Math.min(0.96, ts[kk] - lr * grad));
        }
      }
      ts.sort(function (a, b) { return a - b; });
      return ts;
    }

    function drawSimulator() {
      var zh = isZh();
      var K = mode === "fedavg" ? 1 : parseInt(kIn.value, 10);
      var mu = mode === "ifca" ? 0.0008 : Math.pow(10, parseFloat(muIn.value));
      var het = parseFloat(hetIn.value);

      kRow.classList.toggle("is-disabled", mode === "fedavg");
      muRow.classList.toggle("is-disabled", mode !== "fedfew");

      document.getElementById("stch-k-val").textContent = String(K);
      document.getElementById("stch-mu-val").textContent = mode === "ifca"
        ? "→ 0 (Hard)"
        : (mu < 0.01 ? mu.toFixed(4) : mu.toFixed(3));
      document.getElementById("stch-het-val").textContent = het.toFixed(2);

      var modelTs = solveModelPositions(K, mu, het, mode);
      var M = basePrefs.length;

      // Exact log-space dual-layer weights
      var losses = [];
      var logS = [];
      for (var i = 0; i < M; i++) {
        var row = modelTs.map(function (tk) { return clientLossAtModel(i, tk, het); });
        losses.push(row);
        logS.push(logSumExp(row.map(function (L) { return -L / mu; })));
      }
      var logSumInvS = logSumExp(logS.map(function (ls) { return -ls; }));
      var alpha = mode === "fedavg"
        ? basePrefs.map(function () { return 1 / M; })
        : logS.map(function (ls) { return Math.exp(-ls - logSumInvS); });
      var wik = losses.map(function (row, ci) {
        if (mode === "ifca") {
          var best = 0;
          for (var j = 1; j < row.length; j++) if (row[j] < row[best]) best = j;
          return row.map(function (_, j) { return j === best ? 1 : 0; });
        }
        return row.map(function (L) { return Math.exp(-L / mu - logS[ci]); });
      });

      // Summary metrics
      var minLosses = losses.map(function (row) { return Math.min.apply(null, row); });
      var worstLoss = Math.max.apply(null, minLosses);
      var meanEnt = 0;
      if (K > 1) {
        for (var ci3 = 0; ci3 < M; ci3++) {
          var h = 0;
          for (var kk2 = 0; kk2 < K; kk2++) {
            var p = wik[ci3][kk2];
            if (p > 1e-9) h -= p * Math.log(p);
          }
          meanEnt += h / M;
        }
      }
      var maxAlpha = Math.max.apply(null, alpha);
      var boost = maxAlpha / (1 / M);

      var worstBox = document.getElementById("ro-worst-box");
      worstBox.className = "p-readout " + (worstLoss < 0.20 ? "ff-readout-ok" : "ff-readout-urgent");
      document.getElementById("ro-worst-val").textContent = worstLoss.toFixed(3);
      document.getElementById("ro-ent-val").textContent = mode === "fedavg"
        ? (zh ? "单模型 · α 均匀" : "Single · Uniform α")
        : (meanEnt.toFixed(2) + " · " + boost.toFixed(1) + "× α_max");

      // Render 2D Loss Space SVG (600 x 322)
      svg.innerHTML = "";
      var L = 54, R = 566, T = 22, B = 252;
      var X = function (u) { return L + u * (R - L); };
      var Y = function (v) { return B - v * (B - T); };
      var fPt = function (t) { return [X(t), Y(paretoF2(t))]; };

      // Grid lines
      for (var g = 0; g <= 4; g++) {
        var gv = g / 4;
        svgEl("line", { x1: L, x2: R, y1: Y(gv), y2: Y(gv), stroke: "var(--m-border)", "stroke-width": 1 }, svg);
      }
      svgEl("line", { x1: L, x2: L, y1: T - 6, y2: B, stroke: "var(--m-border-strong)", "stroke-width": 1.2 }, svg);
      svgEl("line", { x1: L, x2: R + 8, y1: B, y2: B, stroke: "var(--m-border-strong)", "stroke-width": 1.2 }, svg);

      // Feasible Pareto front curve
      var dFront = "";
      for (var s = 0; s <= 140; s++) {
        var st = s / 140;
        var pt = fPt(st);
        dFront += (s === 0 ? "M" : "L") + pt[0].toFixed(1) + " " + pt[1].toFixed(1);
      }
      svgEl("path", { d: dFront, fill: "none", stroke: "var(--m-accent)", "stroke-width": 2.1, "stroke-opacity": "0.85" }, svg);

      // Axis labels
      svgEl("text", { x: L + 6, y: T + 6, fill: "var(--m-muted)", "font-size": 11, "font-family": "var(--m-font-mono)" }, svg,
        zh ? "目标维度 B 损失 L_B(θ)" : "Objective-B Loss L_B(θ)");
      svgEl("text", { x: R, y: B - 7, "text-anchor": "end", fill: "var(--m-muted)", "font-size": 11, "font-family": "var(--m-font-mono)" }, svg,
        zh ? "目标维度 A 损失 L_A(θ) →" : "Objective-A Loss L_A(θ) →");

      // Model screen coords on Pareto front
      var modelPts = modelTs.map(function (tk) {
        if (mode === "fedavg") return [X(0.49), Y(paretoF2(0.49) + 0.08)];
        return fPt(tk);
      });

      // Client screen coords (spread across preference curve inside feasible region)
      var clientPts = basePrefs.map(function (bp, ci) {
        var pref = 0.5 + (bp - 0.5) * het;
        var offset = 0.11 + baseDiff[ci] * 0.75 + (ci % 2 ? 0.035 : 0.0);
        var cx = Math.min(0.98, pref + offset * 0.62);
        var cy = Math.min(0.98, paretoF2(pref) + offset * 0.78);
        return [X(cx), Y(cy)];
      });

      // Draw routing lines w_{ik}
      clientPts.forEach(function (cp, ci) {
        modelPts.forEach(function (mp, ki) {
          var w = wik[ci][ki];
          if (w < 0.06) return;
          var isSel = ci === selectedClient;
          svgEl("line", {
            x1: cp[0], y1: cp[1], x2: mp[0], y2: mp[1],
            stroke: isSel ? "var(--m-accent)" : "var(--m-teal)",
            "stroke-width": (isSel ? 1.3 : 0.7) + 2.2 * w,
            "stroke-opacity": isSel ? Math.min(1, 0.35 + 0.75 * w) : (0.14 + 0.48 * w),
            "stroke-dasharray": mode === "ifca" ? "4 2" : null
          }, svg);
        });
      });

      // Draw client nodes with outer importance halo alpha_i
      clientPts.forEach(function (cp, ci) {
        var aRatio = alpha[ci] / (1 / M); // 1.0 = uniform
        var poorlyServed = minLosses[ci] > 0.21;
        var haloR = 5 + Math.min(10, aRatio * 3.2);
        var isSel = ci === selectedClient;

        var gNode = svgEl("g", { style: "cursor:pointer" }, svg);
        if (mode === "fedfew" && aRatio > 1.05) {
          svgEl("circle", {
            cx: cp[0], cy: cp[1], r: haloR,
            fill: "var(--m-accent)", "fill-opacity": Math.min(0.26, 0.08 * aRatio),
            stroke: "var(--m-accent)", "stroke-width": 1, "stroke-opacity": "0.45"
          }, gNode);
        }
        if (isSel) {
          svgEl("circle", {
            cx: cp[0], cy: cp[1], r: haloR + 3.5,
            fill: "none", stroke: "var(--m-fg)", "stroke-width": 1.4, "stroke-dasharray": "3 2"
          }, gNode);
        }
        svgEl("circle", {
          cx: cp[0], cy: cp[1], r: isSel ? 5.6 : 4.5,
          fill: poorlyServed ? "var(--m-urgent-soft)" : "var(--m-surface)",
          stroke: poorlyServed ? "var(--m-urgent)" : "var(--m-teal)",
          "stroke-width": isSel ? 2.2 : 1.7
        }, gNode);
        svgEl("text", {
          x: cp[0] + 7, y: cp[1] - 6,
          fill: isSel ? "var(--m-fg)" : "var(--m-muted)",
          "font-size": isSel ? 10.5 : 9.5,
          "font-weight": isSel ? 700 : 500,
          "font-family": "var(--m-font-mono)"
        }, gNode, "C" + (ci + 1));

        gNode.addEventListener("click", function () {
          selectedClient = ci;
          drawSimulator();
        });
      });

      // Draw K server models on Pareto front
      modelPts.forEach(function (mp, ki) {
        svgEl("circle", {
          cx: mp[0], cy: mp[1], r: 7.4,
          fill: mode === "fedavg" ? "var(--m-warn)" : "var(--m-accent)",
          stroke: "var(--m-surface)", "stroke-width": 1.8
        }, svg);
        svgEl("text", {
          x: mp[0], y: mp[1] + 3.4, "text-anchor": "middle",
          fill: "#ffffff", "font-size": 9.5, "font-weight": 700, "font-family": "var(--m-font-mono)"
        }, svg, mode === "fedavg" ? "θ" : ("θ" + (ki + 1)));
      });

      // Bottom inspector strip inside SVG for selectedClient
      svgEl("rect", {
        x: 12, y: 268, width: 576, height: 44, rx: 4,
        fill: "var(--m-spine)", stroke: "var(--m-border)"
      }, svg);
      var selW = wik[selectedClient].map(function (w, idx) {
        return "w_" + (idx + 1) + "=" + (w * 100).toFixed(0) + "%";
      }).join("  ");
      var selBoost = (alpha[selectedClient] / (1 / M)).toFixed(2) + "×";
      var line1 = zh
        ? ("已选客户端 C" + (selectedClient + 1) + "（点击图中任意 C1–C12 切换） · 最优模型损失 min_k L = " + minLosses[selectedClient].toFixed(3))
        : ("Selected Client C" + (selectedClient + 1) + " (click any C1–C12 node) · Best-model loss min_k L = " + minLosses[selectedClient].toFixed(3));
      var line2 = zh
        ? ("外层困难提权 α_" + (selectedClient + 1) + " = " + (alpha[selectedClient] * 100).toFixed(1) + "% (" + selBoost + " 均匀基准)   |   内层软路由: " + selW)
        : ("Outer weight α_" + (selectedClient + 1) + " = " + (alpha[selectedClient] * 100).toFixed(1) + "% (" + selBoost + " uniform)   |   Inner routing: " + selW);

      svgEl("text", { x: 22, y: 285, fill: "var(--m-fg)", "font-size": 11, "font-weight": 700 }, svg, line1);
      svgEl("text", { x: 22, y: 303, fill: "var(--m-accent)", "font-size": 10.6, "font-family": "var(--m-font-mono)", "font-weight": 600 }, svg, line2);
    }

    if (modeSeg) {
      modeSeg.querySelectorAll("button[data-mode]").forEach(function (b) {
        b.addEventListener("click", function () {
          mode = b.getAttribute("data-mode");
          modeSeg.querySelectorAll("button").forEach(function (x) {
            var on = x === b;
            x.classList.toggle("active", on);
            x.setAttribute("aria-pressed", String(on));
          });
          drawSimulator();
        });
      });
    }
    [kIn, muIn, hetIn].forEach(function (inp) {
      if (inp) inp.addEventListener("input", drawSimulator);
    });
    window.addEventListener("paperkit:lang", drawSimulator);
    window.addEventListener("paperkit:theme", drawSimulator);
    drawSimulator();
  })();

  /* -----------------------------------------------------------------------
     3. Empirical Charts (§02 Benchmarks, §03 Medical & Fairness, §04 Scaling)
     ----------------------------------------------------------------------- */
  var FALLBACK_DATA = {
    overall: {
      columns: [
        "CIFAR-100 (Path, M=10)", "CIFAR-100 (Path, M=20)", "FEMNIST (M=20)",
        "CIFAR-10 (M=10)", "CIFAR-10 (M=20)", "CIFAR-100 (M=10)",
        "CIFAR-100 (M=20)", "TinyImageNet (M=10)", "AG News (M=20)"
      ],
      methods: [
        { method: "FedAvg", ours: false, mean: [29.00, 28.57, 96.65, 61.36, 61.26, 30.84, 31.10, 13.49, 88.90] },
        { method: "FedProx", ours: false, mean: [28.56, 28.11, 96.51, 60.87, 61.38, 30.74, 30.90, 13.64, 83.42] },
        { method: "FedMTL", ours: false, mean: [65.33, 59.65, 100.00, 85.92, 85.75, 46.28, 44.79, 23.49, 94.10] },
        { method: "APFL", ours: false, mean: [64.69, 59.97, 99.93, 88.38, 87.36, 48.30, 46.67, 24.26, 94.26] },
        { method: "Ditto", ours: false, mean: [65.32, 59.61, 100.00, 85.97, 85.72, 46.19, 44.89, 23.45, 94.06] },
        { method: "FedRep", ours: false, mean: [66.50, 61.46, 100.00, 87.36, 86.94, 48.26, 46.46, 27.24, 94.68] },
        { method: "FedAMP", ours: false, mean: [65.41, 59.66, 100.00, 85.96, 85.93, 46.13, 45.00, 23.32, 94.17] },
        { method: "IFCA", ours: false, mean: [42.34, 43.89, 99.46, 77.27, 73.35, 34.09, 29.80, 15.24, 90.63] },
        { method: "FedFew (Ours)", ours: true, mean: [65.47, 64.98, 100.00, 88.17, 88.26, 50.44, 53.69, 30.31, 96.07] }
      ]
    },
    medical: {
      datasets: ["Kvasir (M=5)", "FedISIC (M=6)"],
      methods: [
        { method: "Local-only", ours: false, kvasir: { avg: 92.16, min: 80.49 }, fedisic: { avg: 65.37, min: 41.08 } },
        { method: "FedAvg", ours: false, kvasir: { avg: 85.96, min: 82.20 }, fedisic: { avg: 64.71, min: 48.50 } },
        { method: "FedProx", ours: false, kvasir: { avg: 79.91, min: 57.51 }, fedisic: { avg: 65.46, min: 42.93 } },
        { method: "FedMTL", ours: false, kvasir: { avg: 92.46, min: 82.20 }, fedisic: { avg: 69.20, min: 54.19 } },
        { method: "APFL", ours: false, kvasir: { avg: 91.97, min: 82.20 }, fedisic: { avg: 67.83, min: 52.92 } },
        { method: "Ditto", ours: false, kvasir: { avg: 92.37, min: 80.73 }, fedisic: { avg: 69.51, min: 52.20 } },
        { method: "FedRep", ours: false, kvasir: { avg: 92.71, min: 82.93 }, fedisic: { avg: 64.38, min: 47.96 } },
        { method: "FedAMP", ours: false, kvasir: { avg: 92.76, min: 82.20 }, fedisic: { avg: 67.41, min: 45.84 } },
        { method: "IFCA", ours: false, kvasir: { avg: 82.05, min: 40.24 }, fedisic: { avg: 53.61, min: 23.23 } },
        { method: "FedFew (Ours)", ours: true, kvasir: { avg: 92.84, min: 83.90 }, fedisic: { avg: 69.57, min: 55.40 } }
      ]
    },
    jain_fairness: {
      columns: ["CIFAR-10 Dir-10", "CIFAR-10 Dir-20", "CIFAR-10 Pat-10", "CIFAR-100 Dir-10", "CIFAR-100 Dir-20", "CIFAR-100 Pat-20", "Kvasir", "FedISIC"],
      methods: [
        { method: "FedAvg", ours: false, values: [0.981, 0.981, 0.982, 0.995, 0.982, 0.977, 0.999, 0.945] },
        { method: "APFL", ours: false, values: [0.992, 0.985, 0.996, 0.995, 0.988, 0.996, 0.994, 0.950] },
        { method: "Ditto", ours: false, values: [0.984, 0.982, 0.997, 0.994, 0.987, 0.996, 0.994, 0.951] },
        { method: "FedRep", ours: false, values: [0.990, 0.985, 0.997, 0.995, 0.991, 0.996, 0.995, 0.938] },
        { method: "IFCA (K=3)", ours: false, values: [0.992, 0.974, 0.985, 0.973, 0.984, 0.993, 0.934, 0.873] },
        { method: "FedFew (Ours)", ours: true, values: [0.992, 0.990, 0.997, 0.996, 0.992, 0.997, 0.996, 0.958] }
      ]
    },
    vary_k: {
      k: ["K=1", "K=2", "K=3", "K=4", "K=5"],
      agnews: { min: [84.5, 73.8, 83.9, 78.0, 86.3], mean: [96.4, 95.7, 96.0, 95.7, 96.2] },
      kvasir: { min: [79.5, 82.4, 83.9, 82.9, 81.2], mean: [91.6, 92.2, 92.9, 92.6, 92.5] }
    },
    comm_tradeoff: {
      configs: ["LE=1 (2000 rds)", "LE=2 (1000 rds)", "LE=4 (500 rds)", "LE=8 (250 rds)", "LE=16 (125 rds)"],
      comm_rounds: [2000, 1000, 500, 250, 125],
      mean_acc: [88.1, 88.3, 88.2, 87.8, 87.8]
    },
    mu_sensitivity: {
      mu_labels: ["1e-3", "1e-2", "1e-1", "1.0"],
      inner_entropy: [0.012, 1.000, 1.098, 1.099],
      max_inner_weight: [0.997, 0.456, 0.334, 0.333],
      outer_alpha_cv: [0.361, 0.265, 0.080, 0.009]
    }
  };

  function mountAllCharts(D) {
    var curOverallSuite = "practical";
    var curMedSuite = "medical";
    var curAblation = "comm";

    function findMethod(list, prefix) {
      for (var i = 0; i < list.length; i++) {
        if (list[i].method.indexOf(prefix) === 0) return list[i];
      }
      return null;
    }

    function renderOverall() {
      var zh = isZh();
      var idxs = curOverallSuite === "practical" ? [4, 5, 6, 7, 8] : [0, 1, 2, 3];
      var cats = curOverallSuite === "practical"
        ? ["CIFAR-10 (M=20)", "CIFAR-100 (M=10)", "CIFAR-100 (M=20)", "TinyImageNet", "AG News (M=20)"]
        : ["CIFAR-100 Path (M=10)", "CIFAR-100 Path (M=20)", "FEMNIST (M=20)", "CIFAR-10 (M=10)"];

      var picked = [
        { key: "FedAvg", label: "FedAvg (K=1)", color: "muted" },
        { key: "IFCA", label: "IFCA (Hard K=3)", color: "urgent" },
        { key: "APFL", label: "APFL (M models)", color: "warn" },
        { key: "FedRep", label: "FedRep (M heads)", color: "teal" },
        { key: "FedFew", label: "FedFew (Ours, K=3)", ours: true }
      ];

      var series = picked.map(function (p) {
        var row = findMethod(D.overall.methods, p.key);
        return {
          label: p.label,
          color: p.color,
          ours: !!p.ours,
          values: idxs.map(function (idx) { return row ? row.mean[idx] : 0; })
        };
      });

      PaperKit.mountChart("#chart-overall", {
        type: "bar",
        title: curOverallSuite === "practical"
          ? (zh ? "实用异构设置平均测试准确率 (%) · K = 3" : "Mean Client Test Accuracy under Practical Non-IID (%) · K = 3")
          : (zh ? "极端病态偏斜与自然用户划分测试准确率 (%)" : "Mean Client Test Accuracy under Pathological & Natural Splits (%)"),
        unit: "%",
        digits: 2,
        min: 10,
        max: 105,
        categories: cats,
        series: series
      });
    }

    function renderMedical() {
      var zh = isZh();
      if (curMedSuite === "medical") {
        var pickedMed = [
          { key: "Local-only", label: "Local-only", color: "muted" },
          { key: "FedAvg", label: "FedAvg (K=1)", color: "warn" },
          { key: "IFCA", label: "IFCA (Hard K=3)", color: "urgent" },
          { key: "FedMTL", label: "FedMTL", color: "teal" },
          { key: "Ditto", label: "Ditto (M models)", color: "muted" },
          { key: "FedFew", label: "FedFew (Ours, K=3)", ours: true }
        ];
        PaperKit.mountChart("#chart-medical", {
          type: "bar",
          unit: "%",
          digits: 2,
          categories: [
            zh ? "Kvasir 消化内镜 (M=5)" : "Kvasir Endoscopy (M=5)",
            zh ? "FedISIC 皮肤多中心 (M=6)" : "FedISIC Multi-Center (M=6)"
          ],
          metrics: [
            {
              id: "min",
              label: zh ? "最差医院下限 (Min)" : "Worst-Hospital Min (%)",
              title: zh ? "跨院最弱中心保底准确率 Min (%) · 越高越稳健" : "Worst-Case Medical Center Accuracy Min (%) · Higher Prevents Collapse",
              min: 15,
              max: 92
            },
            {
              id: "avg",
              label: zh ? "跨院平均精度 (Avg)" : "Cross-Center Avg (%)",
              title: zh ? "跨院平均诊断准确率 Avg (%) · ResNet-18" : "Average Medical Center Accuracy Avg (%) · ResNet-18",
              min: 45,
              max: 98
            }
          ],
          series: pickedMed.map(function (p) {
            var row = findMethod(D.medical.methods, p.key);
            return {
              label: p.label,
              color: p.color,
              ours: !!p.ours,
              values: {
                min: row ? [row.kvasir.min, row.fedisic.min] : [0, 0],
                avg: row ? [row.kvasir.avg, row.fedisic.avg] : [0, 0]
              }
            };
          })
        });
      } else {
        var jf = D.jain_fairness;
        var keep = ["FedAvg", "IFCA", "FedRep", "Ditto", "FedFew"];
        var cols = [1, 4, 6, 7]; // CIFAR-10 Dir-20, CIFAR-100 Dir-20, Kvasir, FedISIC
        PaperKit.mountChart("#chart-medical", {
          type: "bar",
          title: zh ? "Jain 客户端公平性指数 J ∈ [0, 1]（1.000 为绝对公平）" : "Jain's Client Fairness Index J ∈ [0, 1] (1.000 = Perfect Equity)",
          unit: "",
          digits: 3,
          min: 0.85,
          max: 1.005,
          categories: cols.map(function (c) { return jf.columns[c]; }),
          series: keep.map(function (k) {
            var r = findMethod(jf.methods, k);
            return {
              label: r ? r.method : k,
              ours: !!(r && r.ours),
              color: k === "IFCA" ? "urgent" : (k === "FedRep" ? "teal" : (k === "Ditto" ? "warn" : "muted")),
              values: cols.map(function (c) { return r ? r.values[c] : 0; })
            };
          })
        });
      }
    }

    function renderAblation() {
      var zh = isZh();
      if (curAblation === "comm") {
        var ct = D.comm_tradeoff;
        PaperKit.mountChart("#chart-ablation", {
          type: "line",
          categories: ct.configs,
          metrics: [
            {
              id: "acc",
              label: zh ? "平均准确率 (%)" : "Mean Accuracy (%)",
              title: zh ? "固定 2000 次本地更新：通信轮次缩减 16× 下精度保持 87.8%–88.3%" : "Constant 2000 Local Updates: Mean Accuracy Holds at 87.8%–88.3% Across 16× Comm Cut",
              unit: "%",
              digits: 1,
              min: 60,
              max: 92
            },
            {
              id: "rounds",
              label: zh ? "所需通信轮次" : "Comm Rounds Needed",
              title: zh ? "达到同等收敛所需的全局通信轮次（越低越省带宽）" : "Global Communication Rounds Required (Lower = Higher Bandwidth Savings)",
              unit: " rds",
              digits: 0,
              lowerBetter: true,
              min: 0,
              max: 2150
            }
          ],
          series: [
            {
              label: "FedAvg (2000 rds baseline)",
              color: "warn",
              dashed: true,
              values: { acc: [61.3, 61.3, 61.3, 61.3, 61.3], rounds: [2000, 2000, 2000, 2000, 2000] }
            },
            {
              label: "FedFew (K=3, STCH-Set)",
              ours: true,
              values: { acc: ct.mean_acc, rounds: ct.comm_rounds }
            }
          ]
        });
      } else if (curAblation === "varyk") {
        var vk = D.vary_k;
        PaperKit.mountChart("#chart-ablation", {
          type: "line",
          title: zh ? "服务器模型数 K = 1..5 对平均与最差客户端准确率的影响 (Suppl. Table 5)" : "Impact of Shared Model Count K = 1..5 on Mean & Worst-Client Accuracy (%)",
          unit: "%",
          digits: 1,
          min: 72,
          max: 98,
          categories: vk.k,
          series: [
            { label: "AG News · Mean", color: "teal", values: vk.agnews.mean },
            { label: "Kvasir · Mean (Peaks K=3)", ours: true, values: vk.kvasir.mean },
            { label: "AG News · Worst-Client Min (Peaks K=5)", color: "warn", dashed: true, values: vk.agnews.min },
            { label: "Kvasir · Worst-Client Min (Peaks K=3)", color: "ok", dashed: true, values: vk.kvasir.min }
          ]
        });
      } else {
        var ms = D.mu_sensitivity;
        PaperKit.mountChart("#chart-ablation", {
          type: "line",
          title: zh ? "平滑参数 μ 从 10⁻³ 到 1.0：内层软路由熵与最大权重连续桥接硬聚类与软选择" : "Smoothing μ Bridge (10⁻³ → 1.0): Inner Routing Entropy, Max Weight & Outer α_i Diversity",
          unit: "",
          digits: 3,
          min: 0,
          max: 1.18,
          categories: ms.mu_labels.map(function (m) { return "μ = " + m; }),
          series: [
            { label: zh ? "内层路由熵 H(w_ik) [软选择程度]" : "Inner Routing Entropy H(w_ik)", ours: true, values: ms.inner_entropy },
            { label: zh ? "最大匹配权重 max_k w_ik [μ→0 趋近 1.0 硬聚类]" : "Max Inner Weight max_k w_ik (1.0 = Hard)", color: "urgent", dashed: true, values: ms.max_inner_weight },
            { label: zh ? "外层权重变异系数 CV(α_i) [困难客户端区分度]" : "Outer Weight Diversity CV(α_i)", color: "teal", values: ms.outer_alpha_cv }
          ]
        });
      }
    }

    function bindSeg(segId, attr, setter, redraw) {
      var seg = document.getElementById(segId);
      if (!seg) return;
      seg.querySelectorAll("button[" + attr + "]").forEach(function (b) {
        b.addEventListener("click", function () {
          setter(b.getAttribute(attr));
          seg.querySelectorAll("button").forEach(function (x) {
            var on = x === b;
            x.classList.toggle("active", on);
            x.setAttribute("aria-pressed", String(on));
          });
          redraw();
        });
      });
    }

    bindSeg("bench-suite-seg", "data-suite", function (v) { curOverallSuite = v; }, renderOverall);
    bindSeg("med-suite-seg", "data-suite", function (v) { curMedSuite = v; }, renderMedical);
    bindSeg("ablation-seg", "data-ablation", function (v) { curAblation = v; }, renderAblation);

    window.addEventListener("paperkit:lang", function () {
      renderOverall();
      renderMedical();
      renderAblation();
    });

    renderOverall();
    renderMedical();
    renderAblation();
  }

  // Paint immediately with verified embedded snapshot, then hydrate from synced JSON if served over HTTP
  mountAllCharts(FALLBACK_DATA);
  if (window.fetch && location.protocol.indexOf("http") === 0) {
    fetch("./data/fedfew_benchmarks.json")
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { if (d && d.overall) mountAllCharts(d); })
      .catch(function () {});
  }
})();
