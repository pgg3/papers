/* =========================================================================
   Delta-Softmax Showcase — Page-Specific Interactive Mechanisms & Data Views
   Zero build tools · Pure SVG + Vanilla JS · Reuses PaperKit from ../../kit/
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
     0a. Hero Inline BibTeX Expander (#hero-bib-toggle / #hero-bib-panel)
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
     0b. Restrained Mineral Syntax Highlighting (Zero-dependency, copy-safe)
     ----------------------------------------------------------------------- */
  (function initCodeHighlight() {
    function esc(s) {
      return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    }
    function hiPy(line) {
      var re = /(#[^\n]*)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|\b(import|from|as|def|return|if|else|for|in|None|True|False)\b|\b(torch|F|int|float|str|bool|Tensor|AutoTokenizer|Qwen35DeltaSoftmaxForCausalLM|print)\b|\b(\d+(?:\.\d+)?(?:e-?\d+)?)\b|(\.)([a-zA-Z_]\w*)(?=\()/g;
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
      var re = /(#[^\n]*)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|\b(pip|install|python|mlx_lm\.generate)\b|(\s)(--?[a-zA-Z0-9_-]+)|\b(\d+(?:\.\d+)?)\b/g;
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
      var fn = lang === "python" ? hiPy : (lang === "bash" ? hiBash : hiBib);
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
     0. Hero Above-the-Fold Intuition Strip (#hero-intuition-svg)
     ----------------------------------------------------------------------- */
  (function initHeroIntuition() {
    var svg = document.getElementById("hero-intuition-svg");
    var toggleBtn = document.getElementById("hero-anim-toggle");
    if (!svg) return;

    // Show the complete comparison at rest. Start playback on demand.
    var paused = true;
    var narrow = window.matchMedia("(max-width: 850px)");
    var timeline = [0, 1, 2, 3, 4, 5, 6, 7, 7];
    var tickIdx = 7;
    var timer = null;

    function syncBtn() {
      if (!toggleBtn) return;
      var stepNum = timeline[tickIdx] + 1;
      toggleBtn.classList.toggle("is-primary", paused);
      if (isZh()) {
        toggleBtn.textContent = (paused ? "▶ 播放 · " : "❚❚ 暂停 · ") + stepNum + "/8";
      } else {
        toggleBtn.textContent = (paused ? "▶ Play · " : "❚❚ Pause · ") + stepNum + "/8";
      }
    }

    var pages = [
      { fact: true,  lbl: "★ 1" },
      { fact: false, lbl: "···" },
      { fact: true,  lbl: "★ 2" },
      { fact: false, lbl: "···" },
      { fact: false, lbl: "···" },
      { fact: true,  lbl: "★ 3" },
      { fact: false, lbl: "···" },
      { fact: true,  lbl: "★ 4" }
    ];

    function drawHero() {
      svg.innerHTML = "";
      var zh = isZh();
      var step = timeline[tickIdx];
      var nPages = step + 1; // 1..8

      var rows = [
        {
          y: 12,
          title: zh ? "全量注意力 (Full KV)" : "Full Attention",
          sub: zh ? "草稿与事实全部堆积" : "Keeps every draft forever",
          mode: "append"
        },
        {
          y: 68,
          title: zh ? "按时间衰减 / 滑窗" : "Age Decay / Window",
          sub: zh ? "越早的记忆越模糊" : "Fades older tokens equally",
          mode: "scalar"
        },
        {
          y: 124,
          title: "Delta-Softmax",
          sub: zh ? "只删旧草稿 · 关键事实零损耗" : "Drops drafts · Keeps ★ at 100%",
          mode: "delta"
        }
      ];

      var compact = narrow.matches;
      svg.setAttribute("viewBox", compact ? "0 0 360 372" : "0 0 980 172");
      rows.forEach(function (r, idx) {
        if (compact) r.y = 44 + idx * 124;
        var titleY = compact ? r.y - 44 : r.y;
        svgEl("text", { x: 8, y: titleY + 15, fill: "var(--m-fg)", "font-size": 13, "font-weight": 700 }, svg, r.title);
        svgEl("text", { x: 8, y: titleY + 32, fill: "var(--m-muted)", "font-size": 11 }, svg, r.sub);

        var x0 = compact ? 8 : 198, bw = compact ? 39 : 52, bh = 32, gap = compact ? 4 : 7;

        if (r.mode === "append" || r.mode === "scalar") {
          for (var i = 0; i < 8; i++) {
            var bx = x0 + i * (bw + gap);
            if (i >= nPages) {
              svgEl("rect", {
                x: bx, y: r.y + 3, width: bw, height: bh, rx: 5,
                fill: "none", stroke: "var(--m-border)", "stroke-dasharray": "3 3"
              }, svg);
              continue;
            }
            var p = pages[i];
            var age = nPages - 1 - i;
            var alpha = r.mode === "scalar" ? Math.max(0.14, Math.exp(-0.42 * age)) : 1.0;
            var lostFact = r.mode === "scalar" && p.fact && alpha < 0.45;

            var strokeCol = lostFact
              ? "var(--m-urgent)"
              : (p.fact ? "var(--m-ok)" : "var(--m-warn)");
            var fillCol = lostFact
              ? "var(--m-urgent-soft)"
              : (p.fact ? "var(--m-ok-soft)" : "var(--m-warn-soft)");

            svgEl("rect", {
              x: bx, y: r.y + 3, width: bw, height: bh, rx: 5,
              fill: fillCol,
              "fill-opacity": r.mode === "scalar" ? Math.max(0.22, alpha).toFixed(2) : "0.95",
              stroke: strokeCol,
              "stroke-width": p.fact ? 1.7 : 1.3,
              "stroke-dasharray": (!p.fact || lostFact) ? "4 3" : undefined,
              "stroke-opacity": r.mode === "scalar" ? Math.max(0.35, alpha).toFixed(2) : "0.95"
            }, svg);

            svgEl("text", {
              x: bx + bw / 2, y: r.y + 24, "text-anchor": "middle",
              fill: strokeCol,
              "fill-opacity": r.mode === "scalar" ? Math.max(0.38, alpha).toFixed(2) : "1",
              "font-size": p.fact ? 12.5 : 13,
              "font-family": "var(--m-font-mono)",
              "font-weight": p.fact ? 700 : 500
            }, svg, lostFact ? (p.lbl + "?") : p.lbl);
          }
        } else {
          // Delta-Softmax: crisp 4-slot fixed memory frame
          var poolW = 4 * bw + 3 * gap + 12;
          svgEl("rect", {
            x: x0 - 6, y: r.y - 2, width: poolW, height: bh + 10, rx: 7,
            fill: "var(--m-ok-soft)", stroke: "var(--m-ok-border)", "stroke-width": 1.4
          }, svg);

          var alive = [];
          var evictedCount = 0;
          for (var j = 0; j < nPages; j++) {
            var isStaleDraft = !pages[j].fact && (nPages - 1 - j) >= 1;
            if (isStaleDraft) evictedCount++;
            else alive.push(j);
          }
          while (alive.length > 4) { alive.shift(); evictedCount++; }

          for (var s = 0; s < 4; s++) {
            var sx = x0 + s * (bw + gap);
            if (s < alive.length) {
              var pg = pages[alive[s]];
              var c = pg.fact ? "var(--m-ok)" : "var(--m-warn)";
              svgEl("rect", {
                x: sx, y: r.y + 3, width: bw, height: bh, rx: 5,
                fill: "var(--m-surface)", stroke: c, "stroke-width": 1.8,
                "stroke-dasharray": pg.fact ? undefined : "4 3"
              }, svg);
              svgEl("text", {
                x: sx + bw / 2, y: r.y + 24, "text-anchor": "middle",
                fill: c, "font-size": 12.5, "font-family": "var(--m-font-mono)", "font-weight": 700
              }, svg, pg.lbl);
            } else {
              svgEl("rect", {
                x: sx, y: r.y + 3, width: bw, height: bh, rx: 5,
                fill: "var(--m-surface)", stroke: "var(--m-border)", "stroke-dasharray": "3 3"
              }, svg);
            }
          }

          if (evictedCount > 0) {
            var noteX = x0 + poolW + 10;
            svgEl("text", {
              x: noteX, y: r.y + 23, fill: "var(--m-muted)", "font-size": 11.5, "font-weight": 600
            }, svg, zh ? ("✕ 已自动清空 " + evictedCount + " 页旧草稿") : ("✕ " + evictedCount + " old drafts cleared"));
          }
        }

        // Right-hand outcome summary (clean bar + plain-language verdict)
        var rx = compact ? 8 : 696;
        if (compact) r.y += 38;
        if (r.mode === "append") {
          var colA = nPages >= 6 ? "var(--m-urgent)" : "var(--m-warn)";
          svgEl("rect", { x: rx, y: r.y + 11, width: 88, height: 14, rx: 4, fill: "var(--m-recess)" }, svg);
          svgEl("rect", { x: rx, y: r.y + 11, width: Math.round(88 * (nPages / 8)), height: 14, rx: 4, fill: colA, "fill-opacity": "0.8" }, svg);
          svgEl("text", { x: rx + 98, y: r.y + 23, fill: colA, "font-size": 12, "font-weight": 700 },
            svg, zh ? (nPages + "/8 页 · 显存一直涨") : (nPages + "/8 Pages · Grows O(T)"));
        } else if (r.mode === "scalar") {
          svgEl("rect", { x: rx, y: r.y + 11, width: 88, height: 14, rx: 4, fill: "var(--m-urgent-soft)", stroke: "var(--m-urgent-border)" }, svg);
          svgEl("text", { x: rx + 44, y: r.y + 22, "text-anchor": "middle", fill: "var(--m-urgent)", "font-size": 10, "font-family": "var(--m-font-mono)", "font-weight": 700 },
            svg, "★1? ★2?");
          svgEl("text", { x: rx + 98, y: r.y + 23, fill: "var(--m-urgent)", "font-size": 12, "font-weight": 700 },
            svg, zh ? "早期 ★ 事实被遗忘" : "Early ★ Facts Faded");
        } else {
          var usedSlots = Math.min(4, Math.max(1, nPages));
          svgEl("rect", { x: rx, y: r.y + 11, width: 88, height: 14, rx: 4, fill: "var(--m-recess)" }, svg);
          svgEl("rect", { x: rx, y: r.y + 11, width: Math.round(88 * (usedSlots / 8)), height: 14, rx: 4, fill: "var(--m-ok)", "fill-opacity": "0.88" }, svg);
          svgEl("line", { x1: rx + 44, x2: rx + 44, y1: r.y + 6, y2: r.y + 30, stroke: "var(--m-accent)", "stroke-width": 1.8, "stroke-dasharray": "3 2" }, svg);
          svgEl("text", { x: rx + 98, y: r.y + 23, fill: "var(--m-ok)", "font-size": 12, "font-weight": 700 },
            svg, zh ? "固定 4 槽上限 · ★ 全保留" : "Capped (4 Slots) · All ★ Kept");
        }
      });
      syncBtn();
    }

    function startLoop() {
      clearInterval(timer);
      if (paused) return;
      timer = setInterval(function () {
        tickIdx = (tickIdx + 1) % timeline.length;
        drawHero();
      }, 1050);
    }

    if (toggleBtn) {
      toggleBtn.addEventListener("click", function () {
        paused = !paused;
        syncBtn();
        startLoop();
      });
    }

    window.addEventListener("paperkit:lang", function () {
      syncBtn();
      drawHero();
    });

    narrow.addEventListener("change", drawHero);
    drawHero();
  })();

  /* -----------------------------------------------------------------------
     1. §01 Spherical-Cap Selective Erasure Simulator (#cap-svg)
     ----------------------------------------------------------------------- */
  (function initSphericalCap() {
    var svg = document.getElementById("cap-svg");
    if (!svg) return;

    var stacked = window.matchMedia("(max-width: 620px)");
    var kapIn = document.getElementById("cap-kappa-in");
    var betIn = document.getElementById("cap-beta-in");
    var gamIn = document.getElementById("cap-gamma-in");
    var kapRow = document.getElementById("cap-kappa-row");
    var betRow = document.getElementById("cap-beta-row");
    var gamRow = document.getElementById("cap-gamma-row");
    var modeSeg = document.getElementById("cap-mode-seg");
    var formulaEl = document.getElementById("cap-formula");
    var mode = "delta"; // "delta" | "linear" | "relu0" | "writeonly"
    var angDeg = 26;    // Steered directly by dragging/clicking u_hat on the unit circle

    // Co-aged pages on unit circle: D1-D3 inside target cone; F1-F4 outside cone (F1/F4 at ~60° so κ=0 leaks onto them)
    var pages = [
      { id: "D1", deg: 13,  draft: true,  en: "Draft D1",  zh: "草稿 D1" },
      { id: "D2", deg: 26,  draft: true,  en: "Draft D2",  zh: "草稿 D2" },
      { id: "D3", deg: 39,  draft: true,  en: "Draft D3",  zh: "草稿 D3" },
      { id: "F1", deg: 86,  draft: false, en: "★ Fact F1", zh: "★ 事实 F1" },
      { id: "F2", deg: 166, draft: false, en: "★ Fact F2", zh: "★ 事实 F2" },
      { id: "F3", deg: 236, draft: false, en: "★ Fact F3", zh: "★ 事实 F3" },
      { id: "F4", deg: 324, draft: false, en: "★ Fact F4", zh: "★ 事实 F4" }
    ];

    function evalDamage(cosVal, kap, beta, gamma) {
      if (mode === "writeonly") {
        // Static write-time gate: fixed log g_p when written, zero cross-step overwrite erasure for τ > pB
        return 0;
      }
      if (mode === "linear") {
        // Global scalar decay: ΔE_{τ,p} = β_τ = -ln f_τ (independent of κ, γ_p, and key direction)
        return beta;
      }
      if (mode === "relu0") {
        // Unthresholded ReLU (κ = 0): ΔE_{τ,p} = β_τ γ_p ReLU(u_τ^T w_p)
        return cosVal <= 0 ? 0 : beta * gamma * cosVal;
      }
      // Delta-Softmax (κ > 0): ΔE_{τ,p} = β_τ γ_p [ReLU(u_τ^T w_p - κ) / (1 - κ)]^2
      if (cosVal <= kap) return 0;
      var h = (cosVal - kap) / Math.max(1e-4, 1 - kap);
      return beta * gamma * h * h;
    }

    function updateFormula() {
      if (!formulaEl) return;
      var zh = isZh();
      var M = 'xmlns="http://www.w3.org/1998/Math/MathML"';
      var uSym = '<mstyle scriptlevel="1"><msub><mover accent="true"><mi>u</mi><mo stretchy="false">&#x02C6;</mo></mover><mi>&tau;</mi></msub></mstyle>';
      var wSym = '<mstyle scriptlevel="1"><msub><mover accent="true"><mi>w</mi><mo stretchy="false">&#x02C6;</mo></mover><mi>p</mi></msub></mstyle>';
      var uDotW =
        '<msubsup><mover accent="true"><mi>u</mi><mo stretchy="false">&#x02C6;</mo></mover><mi>&tau;</mi><mi mathvariant="normal">&top;</mi></msubsup>' +
        '<mspace width="0.08em"/>' + wSym;

      var eqRow = "";
      var legendRow = "";
      if (mode === "delta") {
        eqRow =
          "<math " + M + "><mrow>" +
          "<mi>&Delta;</mi><msub><mi>E</mi><mrow><mi>&tau;</mi><mo>,</mo><mi>p</mi></mrow></msub>" +
          "<mo>=</mo>" +
          "<msub><mi>&beta;</mi><mi>&tau;</mi></msub><msub><mi>&gamma;</mi><mi>p</mi></msub>" +
          "<msup><mrow><mo>(</mo><mfrac>" +
          "<mrow><mi mathvariant=\"normal\">ReLU</mi><mo>(</mo>" + uDotW + "<mo>&minus;</mo><mi>&kappa;</mi><mo>)</mo></mrow>" +
          "<mrow><mn>1</mn><mo>&minus;</mo><mi>&kappa;</mi></mrow>" +
          "</mfrac><mo>)</mo></mrow><mn>2</mn></msup>" +
          "</mrow></math>" +
          '<span class="ds-formula-pill ok">' + (zh ? "扇区外严格 = 0" : "Exact 0 outside") + "</span>";
        legendRow = zh
          ? ("<span><math " + M + ">" + uSym + "</math>：擦除 <strong>Query</strong>（圆盘蓝箭头）</span><span><math " + M + ">" + wSym + "</math>：历史页 <strong>Key</strong>（圆周各点）</span>")
          : ("<span><math " + M + ">" + uSym + "</math>: Erase <strong>Query</strong> (blue arrow)</span><span><math " + M + ">" + wSym + "</math>: Page <strong>Key</strong> (circle dots)</span>");
      } else if (mode === "linear") {
        eqRow =
          "<math " + M + "><mrow>" +
          "<mi>&Delta;</mi><msub><mi>E</mi><mrow><mi>&tau;</mi><mo>,</mo><mi>p</mi></mrow></msub>" +
          "<mo>=</mo><msub><mi>&beta;</mi><mi>&tau;</mi></msub>" +
          "<mspace width=\"0.45em\"/><mo>(</mo><mo>=</mo><mo>&minus;</mo><mi mathvariant=\"normal\">ln</mi><mspace width=\"0.14em\"/><msub><mi>f</mi><mi>&tau;</mi></msub><mo>)</mo>" +
          "</mrow></math>" +
          '<span class="ds-formula-pill urgent">' + (zh ? "无 <i>&kappa;</i>, <i>&gamma;</i><sub>p</sub> &middot; 全员同衰" : "No <i>&kappa;</i>, <i>&gamma;</i><sub>p</sub> &middot; Uniform") + "</span>";
        legendRow = zh
          ? "<span>无擦除 <strong>Query</strong> / 页 <strong>Key</strong> 匹配，对所有历史页无差别衰减</span>"
          : "<span>No Erase <strong>Query</strong> or Page <strong>Key</strong> matching — decays all pages equally</span>";
      } else if (mode === "writeonly") {
        eqRow =
          "<math " + M + "><mrow>" +
          "<mi>&Delta;</mi><msub><mi>E</mi><mrow><mi>&tau;</mi><mo>,</mo><mi>p</mi></mrow></msub>" +
          "<mo>&equiv;</mo><mn>0</mn>" +
          "<mspace width=\"0.45em\"/><mo>(</mo><mi>&tau;</mi><mo>&gt;</mo><mi>p</mi><mi>B</mi><mo>;</mo><mspace width=\"0.22em\"/><mi mathvariant=\"normal\">log</mi><mspace width=\"0.14em\"/><msub><mi>g</mi><mi>p</mi></msub><mspace width=\"0.22em\"/><mtext>" + (zh ? "写入锁死" : "fixed at write") + "</mtext><mo>)</mo>" +
          "</mrow></math>" +
          '<span class="ds-formula-pill urgent">' + (zh ? "零事后擦除 &middot; 旧值滞留" : "Write-once &middot; No overwrite") + "</span>";
        legendRow = zh
          ? "<span>写入时静态打分（不含后续时刻 <i>&tau;</i>），后续发生变量覆写或草稿闭合时无法回溯擦除</span>"
          : "<span>Scored once at write time (independent of future <i>&tau;</i>) — cannot retroactively erase overwritten bindings</span>";
      } else {
        eqRow =
          "<math " + M + "><mrow>" +
          "<mi>&Delta;</mi><msub><mi>E</mi><mrow><mi>&tau;</mi><mo>,</mo><mi>p</mi></mrow></msub>" +
          "<mo>=</mo><msub><mi>&beta;</mi><mi>&tau;</mi></msub><msub><mi>&gamma;</mi><mi>p</mi></msub>" +
          "<mi mathvariant=\"normal\">ReLU</mi><mo>(</mo>" + uDotW + "<mo>)</mo>" +
          "</mrow></math>" +
          '<span class="ds-formula-pill urgent">' + (zh ? "<i>&kappa;</i> &equiv; 0 &middot; 半球漏损" : "<i>&kappa;</i> &equiv; 0 &middot; Half-space leak") + "</span>";
        legendRow = zh
          ? ("<span><math " + M + ">" + uSym + "</math>：擦除 <strong>Query</strong>（圆盘蓝箭头）</span><span><math " + M + ">" + wSym + "</math>：历史页 <strong>Key</strong>（无阈值保护）</span>")
          : ("<span><math " + M + ">" + uSym + "</math>: Erase <strong>Query</strong> (blue arrow)</span><span><math " + M + ">" + wSym + "</math>: Page <strong>Key</strong> (unprotected)</span>");
      }
      formulaEl.innerHTML =
        '<div class="ds-formula-main">' + eqRow + "</div>" +
        '<div class="ds-formula-legend">' + legendRow + "</div>";
    }

    function render() {
      var kap = parseFloat(kapIn.value);
      var beta = parseFloat(betIn.value);
      var gamma = parseFloat(gamIn.value);
      var zh = isZh();

      var hasKap = mode === "delta";
      var hasBet = mode !== "writeonly";
      var hasGam = mode === "delta" || mode === "relu0";
      kapIn.disabled = !hasKap;
      betIn.disabled = !hasBet;
      gamIn.disabled = !hasGam;
      if (kapRow) kapRow.classList.toggle("is-disabled", !hasKap);
      if (betRow) betRow.classList.toggle("is-disabled", !hasBet);
      if (gamRow) gamRow.classList.toggle("is-disabled", !hasGam);

      document.getElementById("cap-kappa-val").textContent = hasKap
        ? kap.toFixed(2)
        : (mode === "relu0" ? "0 (固定)" : "—");
      if (!zh && !hasKap) {
        document.getElementById("cap-kappa-val").textContent = mode === "relu0" ? "0 (fixed)" : "—";
      }
      document.getElementById("cap-beta-val").textContent = hasBet ? beta.toFixed(1) : "0 (锁死)";
      if (!zh && !hasBet) {
        document.getElementById("cap-beta-val").textContent = "0 (locked)";
      }
      document.getElementById("cap-gamma-val").textContent = hasGam ? gamma.toFixed(2) : "—";

      svg.innerHTML = "";
      var cx = 148, cy = 166, R = 104;
      var adjustable = mode !== "linear" && mode !== "writeonly";
      svg.setAttribute("aria-valuenow", angDeg);
      svg.setAttribute("aria-valuetext", angDeg + "°");
      svg.setAttribute("aria-disabled", String(!adjustable));
      svg.setAttribute("viewBox", stacked.matches ? "-12 0 320 640" : "0 0 620 315");
      var uRad = (-angDeg * Math.PI) / 180;

      // Title above unit sphere
      svgEl("text", { x: cx, y: 20, "text-anchor": "middle", fill: "var(--m-fg)", "font-size": 12.5, "font-weight": 700 },
        svg, mode === "linear"
          ? (zh ? "无擦除 Query（全圆无差别衰减）" : "No Erase Query (uniform decay)")
          : (mode === "writeonly"
            ? (zh ? "无跨步擦除 Query（写入后分数锁死）" : "No cross-step Erase Query (write-locked)")
            : (zh ? "拖拽蓝色擦除 Query 箭头" : "Drag blue Erase Query arrow")));

      // Base unit circle & axes
      svgEl("circle", { cx: cx, cy: cy, r: R, fill: "var(--m-recess)", "fill-opacity": "0.45", stroke: "var(--m-border-strong)", "stroke-width": 1.4 }, svg);
      svgEl("line", { x1: cx - R - 10, x2: cx + R + 10, y1: cy, y2: cy, stroke: "var(--m-border)" }, svg);
      svgEl("line", { x1: cx, x2: cx, y1: cy - R - 10, y2: cy + R + 10, stroke: "var(--m-border)" }, svg);

      // Shaded erasure region on unit circle
      var effKap = mode === "delta" ? kap : 0;
      if (mode === "linear") {
        svgEl("circle", { cx: cx, cy: cy, r: R, fill: "var(--m-urgent)", "fill-opacity": "0.16", stroke: "var(--m-urgent)", "stroke-dasharray": "4 3" }, svg);
      } else if (mode === "delta" || mode === "relu0") {
        var half = Math.acos(Math.max(-1, Math.min(1, effKap)));
        var a1 = uRad - half, a2 = uRad + half;
        var x1 = cx + R * Math.cos(a1), y1 = cy + R * Math.sin(a1);
        var x2 = cx + R * Math.cos(a2), y2 = cy + R * Math.sin(a2);
        var largeArc = half * 2 > Math.PI ? 1 : 0;
        var sectorD = "M " + cx + " " + cy + " L " + x1.toFixed(1) + " " + y1.toFixed(1) +
          " A " + R + " " + R + " 0 " + largeArc + " 1 " + x2.toFixed(1) + " " + y2.toFixed(1) + " Z";
        svgEl("path", { d: sectorD, fill: "var(--m-urgent)", "fill-opacity": "0.15", stroke: "var(--m-urgent)", "stroke-width": 1.2, "stroke-opacity": "0.55" }, svg);
        svgEl("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: "var(--m-urgent)", "stroke-width": 1.4, "stroke-dasharray": "4 3" }, svg);
      }

      // Erase query vector u_hat
      if (mode === "delta" || mode === "relu0") {
        var ux = cx + (R - 4) * Math.cos(uRad);
        var uy = cy + (R - 4) * Math.sin(uRad);
        svgEl("line", { x1: cx, y1: cy, x2: ux, y2: uy, stroke: "var(--m-accent)", "stroke-width": 2.6 }, svg);
        svgEl("circle", { cx: ux, cy: uy, r: 6.5, fill: "var(--m-accent)", stroke: "var(--m-surface)", "stroke-width": 2, style: "cursor:grab" }, svg);
        var perpRad = uRad - Math.PI / 2;
        var lblX = cx + R * 0.52 * Math.cos(uRad) + 15 * Math.cos(perpRad);
        var lblY = cy + R * 0.52 * Math.sin(uRad) + 15 * Math.sin(perpRad) + 4;
        svgEl("text", {
          x: lblX - 3, y: lblY,
          "text-anchor": "middle", fill: "var(--m-accent)", "font-size": 13, "font-weight": 700, "font-style": "italic", "font-family": "Georgia, serif"
        }, svg, "u");
        svgEl("polyline", {
          points: (lblX - 6.5).toFixed(1) + "," + (lblY - 9.5).toFixed(1) + " " + (lblX - 3).toFixed(1) + "," + (lblY - 12.8).toFixed(1) + " " + (lblX + 0.5).toFixed(1) + "," + (lblY - 9.5).toFixed(1),
          fill: "none", stroke: "var(--m-accent)", "stroke-width": 1.4, "stroke-linecap": "round", "stroke-linejoin": "round"
        }, svg);
        svgEl("text", {
          x: lblX + 3, y: lblY + 3,
          fill: "var(--m-accent)", "font-size": 9.5, "font-weight": 700, "font-style": "italic", "font-family": "Georgia, serif"
        }, svg, "τ");
      }

      // Compute exact ΔE and surviving weight exp(-ΔE) for each page (100% consistent with plotted curve)
      var maxFactLoss = 0;
      var d2Surv = 1;
      var computed = pages.map(function (p) {
        var pRad = (-p.deg * Math.PI) / 180;
        var cosSim = Math.cos((p.deg - angDeg) * Math.PI / 180);
        var dmg = evalDamage(cosSim, kap, beta, gamma);
        var surv = Math.exp(-dmg);
        if (!p.draft) maxFactLoss = Math.max(maxFactLoss, 1 - surv);
        if (p.id === "D2") d2Surv = surv;
        return { p: p, rad: pRad, cos: cosSim, dmg: dmg, surv: surv };
      });

      computed.forEach(function (item) {
        var px = cx + R * Math.cos(item.rad);
        var py = cy + R * Math.sin(item.rad);
        var evicted = item.surv < 0.01;
        var unharmed = item.dmg === 0;
        var col = item.p.draft
          ? (evicted ? "var(--m-urgent)" : "var(--m-warn)")
          : (unharmed ? "var(--m-ok)" : "var(--m-urgent)");
        svgEl("circle", {
          cx: px, cy: py, r: item.p.draft ? 5.2 : 5.6,
          fill: evicted ? "var(--m-surface)" : col,
          "fill-opacity": evicted ? "1" : Math.max(0.28, item.surv).toFixed(2),
          stroke: col, "stroke-width": 2,
          "stroke-dasharray": evicted ? "2 2" : undefined
        }, svg);
        var lx = cx + (R + 17) * Math.cos(item.rad);
        var ly = cy + (R + 17) * Math.sin(item.rad) + 3.5;
        svgEl("text", {
          x: lx, y: ly, "text-anchor": "middle", fill: col,
          "font-size": 10, "font-weight": 700, "font-family": "var(--m-font-mono)"
        }, svg, item.p.id);
      });

      // Legend beneath circle
      svgEl("text", { x: cx, y: 298, "text-anchor": "middle", fill: "var(--m-muted)", "font-size": 11.2, "font-weight": 600 },
        svg, zh ? "页 Key： ● 事实 F1–F4    ◌ 草稿 D1–D3" : "Page Keys:  ● Facts F1–F4   ◌ Drafts D1–D3");

      // Keep the steering circle in its original coordinates and stack the plots beneath it.
      var plots = svgEl("g", stacked.matches ? { transform: "translate(-314 322)" } : {}, svg);
      // Top-right: Exact ΔE_{τ,p}(cos θ) curve (y-axis fixed to 0..8 so β_τ and γ_p visibly scale curve height!)
      var kL = 334, kR = 602, kT = 30, kB = 116, yMax = 8.0;
      svgEl("text", { x: kL, y: 19, fill: "var(--m-fg)", "font-size": 12, "font-weight": 700 },
        plots, zh ? "擦除量 ΔE(cos θ)" : "Erasure ΔE(cos θ)");
      svgEl("line", { x1: kL, x2: kR, y1: kB, y2: kB, stroke: "var(--m-border-strong)" }, plots);
      var kX = function (c) { return kL + ((c + 1) / 2) * (kR - kL); };
      var kY = function (v) { return kB - Math.min(1, Math.max(0, v) / yMax) * (kB - kT); };

      if (mode === "delta" || mode === "relu0") {
        var cut = mode === "delta" ? kap : 0;
        svgEl("rect", { x: kL, y: kT, width: kX(cut) - kL, height: kB - kT, fill: "var(--m-ok-soft)" }, plots);
        svgEl("line", { x1: kX(cut), x2: kX(cut), y1: kT, y2: kB, stroke: "var(--m-urgent)", "stroke-dasharray": "3 3" }, plots);
        svgEl("text", { x: (kL + kX(cut)) / 2, y: kT + 18, "text-anchor": "middle", fill: "var(--m-ok)", "font-size": 11, "font-weight": 700 },
          plots, zh ? "严格 0 衰减" : "Exact 0");
      } else if (mode === "writeonly") {
        svgEl("text", { x: (kL + kR) / 2, y: kT + 42, "text-anchor": "middle", fill: "var(--m-urgent)", "font-size": 11, "font-weight": 700 },
          plots, zh ? "跨步 ΔE ≡ 0（无法回溯擦除被覆写旧值）" : "Cross-step ΔE ≡ 0 (overwritten drafts stay stuck)");
      }

      // Reference dashed threshold line ΔE = ln(100) ≈ 4.61 (eviction level < 1%)
      var evictY = kY(Math.log(100));
      svgEl("line", { x1: kL, x2: kR, y1: evictY, y2: evictY, stroke: "var(--m-border)", "stroke-dasharray": "2 3" }, plots);

      var pathD = "";
      for (var s = 0; s <= 100; s++) {
        var cVal = -1 + (2 * s) / 100;
        var yVal = evalDamage(cVal, kap, beta, gamma);
        pathD += (s ? "L" : "M") + kX(cVal).toFixed(1) + " " + kY(yVal).toFixed(1);
      }
      svgEl("path", { d: pathD, fill: "none", stroke: mode === "delta" ? "var(--m-accent)" : "var(--m-urgent)", "stroke-width": 2.2 }, plots);
      [-1, 0, kap, 1].forEach(function (tk, idx) {
        if (idx === 2 && mode !== "delta") return;
        if (idx === 1 && mode === "delta" && Math.abs(kap) < 0.14) return;
        svgEl("text", { x: kX(tk), y: kB + 13, "text-anchor": "middle", fill: idx === 2 ? "var(--m-urgent)" : "var(--m-muted)", "font-size": 9.5, "font-family": "var(--m-font-mono)" },
          plots, idx === 2 ? "κ=" + kap.toFixed(2) : String(tk));
      });

      // Every page dot now lies 100% ON the curve ΔE(cos θ)
      computed.forEach(function (item) {
        svgEl("circle", {
          cx: kX(item.cos), cy: kY(item.dmg), r: 3.8,
          fill: item.p.draft ? "var(--m-warn)" : (item.dmg === 0 ? "var(--m-ok)" : "var(--m-urgent)"),
          stroke: "var(--m-surface)", "stroke-width": 1
        }, plots);
      });

      // Bottom-right: Surviving weight exp(-ΔE_{τ,p}) bars across all 7 pages
      var bL = 408, bR = 558, bT = 164, rowH = 20;
      svgEl("text", { x: 334, y: 151, fill: "var(--m-fg)", "font-size": 12, "font-weight": 700 },
        plots, zh ? "存活权重 exp(−ΔE)" : "Survival exp(−ΔE)");

      var epsX = bL + 0.01 * (bR - bL);
      svgEl("line", { x1: epsX, x2: epsX, y1: bT - 4, y2: bT + 7 * rowH - 2, stroke: "var(--m-urgent)", "stroke-dasharray": "2 2" }, plots);

      computed.forEach(function (item, idx) {
        var ry = bT + idx * rowH;
        var evicted = item.surv < 0.01;
        var barCol = item.p.draft
          ? (evicted ? "var(--m-urgent)" : "var(--m-warn)")
          : (item.dmg === 0 ? "var(--m-ok)" : "var(--m-urgent)");

        svgEl("text", { x: 334, y: ry + 11, fill: item.p.draft ? "var(--m-muted)" : "var(--m-fg)", "font-size": 11, "font-weight": item.p.draft ? 500 : 700 },
          plots, zh ? item.p.zh : item.p.en);
        svgEl("rect", { x: bL, y: ry + 1, width: bR - bL, height: 12, rx: 3, fill: "var(--m-recess)" }, plots);
        svgEl("rect", {
          x: bL, y: ry + 1, width: Math.max(evicted ? 2 : 3, item.surv * (bR - bL)), height: 12, rx: 3,
          fill: barCol, "fill-opacity": evicted ? "0.35" : "0.88"
        }, plots);
        var pctTxt = evicted ? (zh ? "✕ 已删" : "✕ 0%") : (item.surv * 100).toFixed(item.surv > 0.999 ? 0 : 1) + "%";
        svgEl("text", { x: bR + 6, y: ry + 11, fill: barCol, "font-size": 10.5, "font-weight": 700, "font-family": "var(--m-font-mono)" }, plots, pctTxt);
      });

      // Sync 2 clean numeric readout cards
      var driftBox = document.getElementById("ro-drift-box");
      var driftVal = document.getElementById("ro-drift-val");
      if (maxFactLoss < 1e-7) {
        driftBox.className = "p-readout ds-readout-ok";
        driftVal.textContent = zh ? "0.0% 零损耗" : "0.0% Loss";
      } else {
        driftBox.className = "p-readout ds-readout-urgent";
        driftVal.textContent = "-" + (maxFactLoss * 100).toFixed(1) + "% " + (zh ? "误伤" : "Lost");
      }

      var draftBox = document.getElementById("ro-draft-box");
      var draftText = mode === "writeonly"
        ? (zh ? "100% 滞留未删" : "100% Stuck")
        : (d2Surv < 0.01
          ? (zh ? "已清空 (<1%)" : "Cleared (<1%)")
          : ((d2Surv * 100).toFixed(1) + "%"));
      if (draftBox) {
        draftBox.className = (mode === "writeonly" || d2Surv >= 0.1)
          ? "p-readout ds-readout-urgent"
          : "p-readout ds-readout-accent";
      }
      document.getElementById("ro-draft-val").textContent = draftText;
    }

    // Direct pointer dragging/clicking on unit circle to steer erase query u_hat
    var dragging = false;
    function steerFromEvent(ev) {
      if (mode === "linear" || mode === "writeonly") return;
      var pt = svg.createSVGPoint();
      pt.x = ev.clientX;
      pt.y = ev.clientY;
      var ctm = svg.getScreenCTM();
      if (!ctm) return;
      var loc = pt.matrixTransform(ctm.inverse());
      if (loc.x > 295) return;
      var dx = loc.x - 148, dy = loc.y - 166;
      if (dx * dx + dy * dy < 25) return;
      angDeg = Math.round(((-Math.atan2(dy, dx) * 180) / Math.PI + 360) % 360);
      render();
    }
    svg.addEventListener("pointerdown", function (ev) {
      var ctm = svg.getScreenCTM();
      if (!ctm) return;
      var pt = svg.createSVGPoint();
      pt.x = ev.clientX; pt.y = ev.clientY;
      var loc = pt.matrixTransform(ctm.inverse());
      if (loc.x <= 290 && loc.y < 315) {
        dragging = true;
        steerFromEvent(ev);
      }
    });
    window.addEventListener("pointermove", function (ev) { if (dragging) steerFromEvent(ev); });
    window.addEventListener("pointerup", function () { dragging = false; });
    window.addEventListener("pointercancel", function () { dragging = false; });
    svg.addEventListener("keydown", function (ev) {
      if (mode === "linear" || mode === "writeonly") return;
      var step = ev.shiftKey ? 10 : 1;
      if (ev.key === "ArrowRight" || ev.key === "ArrowUp") angDeg = (angDeg + step) % 360;
      else if (ev.key === "ArrowLeft" || ev.key === "ArrowDown") angDeg = (angDeg - step + 360) % 360;
      else if (ev.key === "Home") angDeg = 0;
      else if (ev.key === "End") angDeg = 359;
      else return;
      ev.preventDefault();
      render();
    });
    stacked.addEventListener("change", render);

    if (modeSeg) {
      modeSeg.querySelectorAll("button").forEach(function (btn) {
        btn.addEventListener("click", function () {
          mode = btn.getAttribute("data-mode");
          modeSeg.querySelectorAll("button").forEach(function (b) {
            var on = b === btn;
            b.classList.toggle("active", on);
            b.setAttribute("aria-pressed", String(on));
          });
          updateFormula();
          render();
        });
      });
    }

    [kapIn, betIn, gamIn].forEach(function (el) { el.addEventListener("input", render); });
    window.addEventListener("paperkit:lang", function () {
      updateFormula();
      render();
    });
    updateFormula();
    render();
  })();

  /* -----------------------------------------------------------------------
     2. §02 Minimal 2-Step Split: (1) Weight Match & (2) Position Match
     ----------------------------------------------------------------------- */
  (function initPagedEviction() {
    var svg = document.getElementById("page-svg");
    if (!svg) return;

    var massIn = document.getElementById("pg-mass-in");
    var massVal = document.getElementById("pg-mass-val");
    var tabSeg = document.getElementById("evict-tab-seg");
    var eqBox = document.getElementById("pg-eq-box");
    var curTab = "weight"; // "weight" | "rope"
    try {
      if (new URLSearchParams(window.location.search).get("s2") === "rope") {
        curTab = "rope";
        if (tabSeg) {
          tabSeg.querySelectorAll("button").forEach(function (b) {
            var on = b.getAttribute("data-step-tab") === "rope";
            b.classList.toggle("active", on);
            b.setAttribute("aria-pressed", String(on));
          });
        }
      }
    } catch (e) {}

    function render() {
      var wDraft = parseFloat(massIn.value); // 0.002 .. 0.500
      var zh = isZh();
      massVal.textContent = wDraft.toFixed(3);

      // Softmax over 3 pages: [Fact 1 (wt=1), Draft (wt=wDraft), Fact 2 (wt=1)] with equal base score
      var trainDen = 1 + wDraft + 1;
      var pTrainFact = 1 / trainDen;       // e.g. 49.95% at wDraft=0.002
      var pInferFact = 0.5;                // 50.00% after physically deleting Draft
      var gapPct = Math.abs(pInferFact - pTrainFact) * 200; // total L1 difference in %
      var smallErr = wDraft <= 0.03;

      // Top right explicit formula + plain-language symbol note
      var M = 'xmlns="http://www.w3.org/1998/Math/MathML"';
      if (eqBox) {
        if (curTab === "weight") {
          eqBox.innerHTML =
            "<math " + M + "><mrow>" +
            "<msub><mi>&alpha;</mi><mi>p</mi></msub><mo>=</mo>" +
            "<mfrac>" +
            "<mrow><msup><mi>e</mi><msub><mi>&ell;</mi><mi>p</mi></msub></msup><msup><mi>e</mi><msub><mi>s</mi><mi>p</mi></msub></msup></mrow>" +
            "<mrow><msub><mo>&sum;</mo><mi>q</mi></msub><msup><mi>e</mi><msub><mi>&ell;</mi><mi>q</mi></msub></msup><msup><mi>e</mi><msub><mi>s</mi><mi>q</mi></msub></msup></mrow>" +
            "</mfrac>" +
            "</mrow></math>" +
            '<span class="ds-s2-eq-note">' +
            (zh ? "<i>e</i><sup>&ell;<sub><i>p</i></sub></sup> 乘在 Softmax 分子分母上（<i>s<sub>p</sub></i> 为原 QK 打分）" : "<i>e</i><sup>&ell;<sub><i>p</i></sub></sup> scales Softmax numerator &amp; denominator (<i>s<sub>p</sub></i> = QK score)") +
            "</span>" +
            '<span class="ds-formula-pill ' + (smallErr ? "ok" : "urgent") + '">' +
            (zh ? ("α 仅差 " + gapPct.toFixed(2) + "%") : ("α Gap " + gapPct.toFixed(2) + "%")) +
            "</span>";
        } else {
          var evictedNow = wDraft < 0.01;
          eqBox.innerHTML =
            "<math " + M + "><mrow>" +
            "<msub><mi>t</mi><mi mathvariant=\"normal\">surv</mi></msub><mo>(</mo><mi>n</mi><mo>,</mo><mi>j</mi><mo>)</mo>" +
            "<mo>=</mo><mi>n</mi><mi>B</mi><mo>+</mo><mi>j</mi><mo>,</mo>" +
            "<mspace width=\"0.42em\"/><mi>n</mi><mo>=</mo>" +
            "<mrow><munder><mo>&sum;</mo><mrow><mi>q</mi><mo>&lt;</mo><mi>p</mi></mrow></munder><mi mathvariant=\"double-struck\">I</mi><mo>[</mo><msup><mi>e</mi><msub><mi>&ell;</mi><mi>q</mi></msub></msup><mo>&ge;</mo><mi>&varepsilon;</mi><mo>]</mo></mrow>" +
            "</mrow></math>" +
            '<span class="ds-s2-eq-note">' +
            (zh ? "仅对存活页（<i>e</i><sup>&ell;<sub><i>q</i></sub></sup> &ge; 0.01）连续编号，已删页零空洞（论文式 4）" : "Indexes surviving pages (<i>e</i><sup>&ell;<sub><i>q</i></sub></sup> &ge; 0.01) contiguously — zero rotary holes (Eq. 4)") +
            "</span>" +
            '<span class="ds-formula-pill ' + (evictedNow ? "ok" : "urgent") + '">' +
            (evictedNow
              ? (zh ? "exp(ℓ) < 0.01 · 已删页紧缩 (0 空洞)" : "exp(ℓ) < 0.01 · Evicted (0 Holes)")
              : (zh ? "exp(ℓ) ≥ 0.01 · 未达删页阈值" : "exp(ℓ) ≥ 0.01 · Kept at Page 1")) +
            "</span>";
        }
      }

      svg.innerHTML = "";

      if (curTab === "weight") {
        // =================================================================
        // TAB 1: Why Softmax Weights Match (3 Big Cards + 2 Big Bar Pairs)
        // =================================================================
        var row1Y = 24, row2Y = 142, cardW = 122, cardH = 58, gapX = 16, startX = 128;

        // Left row labels
        svgEl("text", { x: 10, y: row1Y + 24, fill: "var(--m-accent)", "font-size": 13.5, "font-weight": 700 },
          svg, zh ? "训练（不删页）" : "Training");
        svgEl("text", { x: 10, y: row1Y + 43, fill: "var(--m-muted)", "font-size": 11 },
          svg, zh ? "并行算整张表" : "Full GPU matrix");

        svgEl("text", { x: 10, y: row2Y + 24, fill: "var(--m-ok)", "font-size": 13.5, "font-weight": 700 },
          svg, zh ? "推理（真删页）" : "Inference");
        svgEl("text", { x: 10, y: row2Y + 43, fill: "var(--m-muted)", "font-size": 11 },
          svg, zh ? "拔掉草稿省显存" : "Physical eviction");

        var items = [
          { fact: true,  title: zh ? "★ 事实 1" : "★ Fact 1", wt: "1.0" },
          { fact: false, title: zh ? "旧草稿"   : "Old Draft", wt: wDraft.toFixed(3) },
          { fact: true,  title: zh ? "★ 事实 2" : "★ Fact 2", wt: "1.0" }
        ];

        items.forEach(function (it, idx) {
          var x = startX + idx * (cardW + gapX);
          var cx = x + cardW / 2;

          // Top Row: Training Card (all 3 pages stay in matrix)
          svgEl("rect", {
            x: x, y: row1Y, width: cardW, height: cardH, rx: 7,
            fill: it.fact ? "var(--m-surface)" : "var(--m-recess)",
            stroke: it.fact ? "var(--m-accent)" : "var(--m-border-strong)",
            "stroke-width": it.fact ? 1.8 : 1.4
          }, svg);
          svgEl("text", {
            x: cx, y: row1Y + 24, "text-anchor": "middle",
            fill: it.fact ? "var(--m-fg)" : "var(--m-muted)",
            "font-size": 13, "font-weight": 700
          }, svg, it.title);
          svgEl("text", {
            x: cx, y: row1Y + 44, "text-anchor": "middle",
            fill: it.fact ? "var(--m-accent)" : (smallErr ? "var(--m-muted)" : "var(--m-urgent)"),
            "font-size": 11.5, "font-family": "var(--m-font-mono)", "font-weight": 700
          }, svg, "exp(ℓ) = " + it.wt);

          if (it.fact) {
            // Vertical arrow straight down to Inference slot
            svgEl("line", {
              x1: cx, y1: row1Y + cardH + 4, x2: cx, y2: row2Y - 6,
              stroke: "var(--m-ok)", "stroke-width": 2
            }, svg);
            svgEl("polygon", {
              points: (cx - 4.5) + "," + (row2Y - 9) + " " + (cx + 4.5) + "," + (row2Y - 9) + " " + cx + "," + (row2Y - 2),
              fill: "var(--m-ok)"
            }, svg);

            // Bottom Row: Surviving Inference Slot
            svgEl("rect", {
              x: x, y: row2Y, width: cardW, height: cardH, rx: 7,
              fill: "var(--m-ok-soft)", stroke: "var(--m-ok)", "stroke-width": 1.8
            }, svg);
            svgEl("text", {
              x: cx, y: row2Y + 25, "text-anchor": "middle",
              fill: "var(--m-fg)", "font-size": 13, "font-weight": 700
            }, svg, it.title);
            svgEl("text", {
              x: cx, y: row2Y + 44, "text-anchor": "middle",
              fill: "var(--m-ok)", "font-size": 11.5, "font-weight": 700
            }, svg, zh ? "保留在显存" : "Kept in RAM");
          } else {
            // Middle Draft: Physically evicted!
            svgEl("line", {
              x1: cx, y1: row1Y + cardH + 4, x2: cx, y2: row1Y + cardH + 22,
              stroke: "var(--m-urgent)", "stroke-width": 1.6, "stroke-dasharray": "3 3"
            }, svg);
            svgEl("rect", {
              x: x, y: row2Y, width: cardW, height: cardH, rx: 7,
              fill: "none", stroke: "var(--m-urgent)", "stroke-width": 1.4, "stroke-dasharray": "5 4"
            }, svg);
            svgEl("text", {
              x: cx, y: row2Y + 26, "text-anchor": "middle",
              fill: "var(--m-urgent)", "font-size": 12.5, "font-weight": 700
            }, svg, zh ? "✂ 物理拔除" : "✂ Evicted");
            svgEl("text", {
              x: cx, y: row2Y + 44, "text-anchor": "middle",
              fill: "var(--m-muted)", "font-size": 11
            }, svg, zh ? "槽位已释放复用" : "Slot freed");
          }
        });

        // Right Panel: Crisp Softmax α_p Calculation + Bars
        var rx = 556, rw = 354;
        svgEl("rect", {
          x: rx, y: 14, width: rw, height: 198, rx: 8,
          fill: "var(--m-spine)", stroke: "var(--m-border)"
        }, svg);
        svgEl("text", { x: rx + 16, y: 37, fill: "var(--m-fg)", "font-size": 12.8, "font-weight": 700 },
          svg, zh ? "每条事实分到的注意力 α" : "Attention Share α per Fact");

        // Legend
        svgEl("rect", { x: rx + 218, y: 27, width: 10, height: 10, rx: 2, fill: "var(--m-accent)" }, svg);
        svgEl("text", { x: rx + 232, y: 36, fill: "var(--m-muted)", "font-size": 11 }, svg, zh ? "训练" : "Train");
        svgEl("rect", { x: rx + 274, y: 27, width: 10, height: 10, rx: 2, fill: "var(--m-ok)" }, svg);
        svgEl("text", { x: rx + 288, y: 36, fill: "var(--m-muted)", "font-size": 11 }, svg, zh ? "推理" : "Infer");

        // Live concrete denominator plug-in so the reader sees HOW α is computed!
        svgEl("text", { x: rx + 16, y: 58, fill: "var(--m-accent)", "font-size": 11, "font-family": "var(--m-font-mono)", "font-weight": 600 },
          svg, (zh ? "训练 α = 1 / (1 + " : "Train α = 1 / (1 + ") + wDraft.toFixed(3) + " + 1) = " + (pTrainFact * 100).toFixed(2) + "%");
        svgEl("text", { x: rx + 16, y: 75, fill: "var(--m-ok)", "font-size": 11, "font-family": "var(--m-font-mono)", "font-weight": 600 },
          svg, zh ? "推理 α = 1 / (1 + 1)         = 50.00% (分母拔掉草稿)" : "Infer α = 1 / (1 + 1)         = 50.00% (draft removed)");

        [
          { name: zh ? "★ 事实 1" : "★ Fact 1", y: 94 },
          { name: zh ? "★ 事实 2" : "★ Fact 2", y: 140 }
        ].forEach(function (row) {
          svgEl("text", { x: rx + 16, y: row.y + 15, fill: "var(--m-fg)", "font-size": 12.2, "font-weight": 700 }, svg, row.name);
          var bx = rx + 84, maxW = 182;
          var wTrain = Math.round(maxW * (pTrainFact / 0.55));
          var wInfer = Math.round(maxW * (pInferFact / 0.55));

          svgEl("rect", { x: bx, y: row.y + 1, width: wTrain, height: 11, rx: 3, fill: "var(--m-accent)" }, svg);
          svgEl("text", { x: bx + wTrain + 7, y: row.y + 10, fill: "var(--m-accent)", "font-size": 10.8, "font-family": "var(--m-font-mono)", "font-weight": 700 },
            svg, (pTrainFact * 100).toFixed(2) + "%");

          svgEl("rect", { x: bx, y: row.y + 16, width: wInfer, height: 11, rx: 3, fill: "var(--m-ok)" }, svg);
          svgEl("text", { x: bx + wInfer + 7, y: row.y + 25, fill: "var(--m-ok)", "font-size": 10.8, "font-family": "var(--m-font-mono)", "font-weight": 700 },
            svg, (pInferFact * 100).toFixed(2) + "%");
        });

        svgEl("text", {
          x: rx + 16, y: 196,
          fill: smallErr ? "var(--m-ok)" : "var(--m-urgent)",
          "font-size": 12, "font-weight": 700
        }, svg, smallErr
          ? (zh ? "✓ 分母里 +0.002 与直接删掉它几乎没区别" : "✓ +0.002 in denominator ≈ deleting the term")
          : (zh ? "⚠ 草稿 exp(ℓ) 还很大，此时删掉分母就会失真" : "⚠ Draft exp(ℓ) still large — deleting shifts denominator"));

      } else {
        // =================================================================
        // TAB 2: Survival-Time RoPE t_surv(n, j) = nB + j (Paper Eq. 4 & operator.py)
        // =================================================================
        var isEvicted = wDraft < 0.01;
        var rows = [
          {
            y: 16,
            lbl: zh ? "并行训练 (FA2)" : "Parallel Training",
            sub: zh ? "稠密连续页 0..2" : "Dense pages 0..2",
            col: "var(--m-accent)",
            kind: "train"
          },
          {
            y: 90,
            lbl: zh ? "传统墙钟 RoPE" : "Wall-Clock RoPE",
            sub: zh ? "物理删页后" : "After eviction",
            col: "var(--m-urgent)",
            kind: "bad"
          },
          {
            y: 164,
            lbl: "Survival-Time RoPE",
            sub: zh ? "存活页重编号 (式 4)" : "nB + j (Paper Eq. 4)",
            col: "var(--m-ok)",
            kind: "infer"
          }
        ];

        rows.forEach(function (r) {
          svgEl("text", { x: 10, y: r.y + 21, fill: r.col, "font-size": 12.8, "font-weight": 700 }, svg, r.lbl);
          svgEl("text", { x: 10, y: r.y + 39, fill: "var(--m-muted)", "font-size": 11 }, svg, r.sub);

          var x1 = 152, x2 = 308, x3 = 464, cw = 136, ch = 48;

          if (r.kind === "train") {
            // [★1 · Page 0 (0..15)]  [Draft · Page 1 (16..31)]  [★2 · Page 2 (32..47)]
            svgEl("rect", { x: x1, y: r.y, width: cw, height: ch, rx: 7, fill: "var(--m-surface)", stroke: "var(--m-accent)", "stroke-width": 1.6 }, svg);
            svgEl("text", { x: x1 + cw / 2, y: r.y + 22, "text-anchor": "middle", fill: "var(--m-fg)", "font-size": 12.2, "font-weight": 700 }, svg, "★1 · n = 0");
            svgEl("text", { x: x1 + cw / 2, y: r.y + 39, "text-anchor": "middle", fill: "var(--m-muted)", "font-size": 10.5, "font-family": "var(--m-font-mono)" }, svg, "pos 0..15");

            svgEl("rect", { x: x2, y: r.y, width: cw, height: ch, rx: 7, fill: "var(--m-recess)", stroke: "var(--m-border-strong)" }, svg);
            svgEl("text", { x: x2 + cw / 2, y: r.y + 22, "text-anchor": "middle", fill: "var(--m-muted)", "font-size": 11.2, "font-weight": 700 },
              svg, (zh ? "草稿 exp(ℓ)=" : "Draft exp(ℓ)=") + wDraft.toFixed(3));
            svgEl("text", { x: x2 + cw / 2, y: r.y + 39, "text-anchor": "middle", fill: "var(--m-muted)", "font-size": 10.5, "font-family": "var(--m-font-mono)" }, svg, "pos 16..31");

            svgEl("rect", { x: x3, y: r.y, width: cw, height: ch, rx: 7, fill: "var(--m-surface)", stroke: "var(--m-accent)", "stroke-width": 1.6 }, svg);
            svgEl("text", { x: x3 + cw / 2, y: r.y + 22, "text-anchor": "middle", fill: "var(--m-accent)", "font-size": 12.2, "font-weight": 700 }, svg, "★2 · n = 2");
            svgEl("text", { x: x3 + cw / 2, y: r.y + 39, "text-anchor": "middle", fill: "var(--m-muted)", "font-size": 10.5, "font-family": "var(--m-font-mono)" }, svg, "pos 32..47");

            svgEl("text", { x: 616, y: r.y + 30, fill: "var(--m-accent)", "font-size": 12, "font-weight": 700 },
              svg, zh ? "标准连续整数 RoPE（100% 兼容 FA2）" : "Standard contiguous RoPE (100% FA2)");
          } else if (r.kind === "bad") {
            // [★1: pos 0..15]  [✕ Hole 16..31]  [★2: pos 32..262K]
            svgEl("rect", { x: x1, y: r.y, width: cw, height: ch, rx: 7, fill: "var(--m-surface)", stroke: "var(--m-muted)", "stroke-width": 1.4 }, svg);
            svgEl("text", { x: x1 + cw / 2, y: r.y + 22, "text-anchor": "middle", fill: "var(--m-fg)", "font-size": 12.2, "font-weight": 700 }, svg, "★1 · pos 0..15");
            svgEl("text", { x: x1 + cw / 2, y: r.y + 39, "text-anchor": "middle", fill: "var(--m-muted)", "font-size": 10.5 }, svg, zh ? "早期系统前提" : "Early anchor");

            svgEl("rect", { x: x2, y: r.y, width: cw, height: ch, rx: 7, fill: "var(--m-urgent-soft)", stroke: "var(--m-urgent)", "stroke-width": 1.4, "stroke-dasharray": "4 3" }, svg);
            svgEl("text", { x: x2 + cw / 2, y: r.y + 30, "text-anchor": "middle", fill: "var(--m-urgent)", "font-size": 12.2, "font-weight": 700 },
              svg, zh ? "✕ 删页留相位空洞" : "✕ Rotary Phase Hole");

            svgEl("rect", { x: x3, y: r.y, width: cw, height: ch, rx: 7, fill: "var(--m-surface)", stroke: "var(--m-urgent)", "stroke-width": 1.6 }, svg);
            svgEl("text", { x: x3 + cw / 2, y: r.y + 22, "text-anchor": "middle", fill: "var(--m-urgent)", "font-size": 12, "font-weight": 700 }, svg, "★2 · pos → 262K");
            svgEl("text", { x: x3 + cw / 2, y: r.y + 39, "text-anchor": "middle", fill: "var(--m-urgent)", "font-size": 10.5 }, svg, zh ? "超出训练距离上限" : "Exceeds train horizon");

            svgEl("text", { x: 616, y: r.y + 30, fill: "var(--m-urgent)", "font-size": 12, "font-weight": 700 },
              svg, zh ? "✗ 空洞断层 + 长流相对距离越界崩坏！" : "✗ Phase holes + OOD distance collapse!");
          } else {
            if (isEvicted) {
              // [★1: n=0 (0..15)]  --------->  [★2: n=1 (16..31)]
              svgEl("rect", { x: x1, y: r.y, width: cw, height: ch, rx: 7, fill: "var(--m-ok-soft)", stroke: "var(--m-ok)", "stroke-width": 1.8 }, svg);
              svgEl("text", { x: x1 + cw / 2, y: r.y + 22, "text-anchor": "middle", fill: "var(--m-fg)", "font-size": 12.2, "font-weight": 700 }, svg, "★1 · n = 0");
              svgEl("text", { x: x1 + cw / 2, y: r.y + 39, "text-anchor": "middle", fill: "var(--m-ok)", "font-size": 10.5, "font-family": "var(--m-font-mono)", "font-weight": 700 }, svg, "t_surv 0..15");

              svgEl("line", { x1: x1 + cw + 12, y1: r.y + ch / 2, x2: x3 - 14, y2: r.y + ch / 2, stroke: "var(--m-ok)", "stroke-width": 2.2 }, svg);
              svgEl("polygon", {
                points: (x3 - 17) + "," + (r.y + ch / 2 - 5) + " " + (x3 - 17) + "," + (r.y + ch / 2 + 5) + " " + (x3 - 8) + "," + (r.y + ch / 2),
                fill: "var(--m-ok)"
              }, svg);
              svgEl("text", { x: (x1 + cw + x3) / 2, y: r.y + ch / 2 - 8, "text-anchor": "middle", fill: "var(--m-ok)", "font-size": 10.8, "font-weight": 700 },
                svg, zh ? "exp(ℓ) < 0.01 删页紧缩" : "exp(ℓ) < 0.01 · evicted");

              svgEl("rect", { x: x3, y: r.y, width: cw, height: ch, rx: 7, fill: "var(--m-ok-soft)", stroke: "var(--m-ok)", "stroke-width": 1.8 }, svg);
              svgEl("text", { x: x3 + cw / 2, y: r.y + 22, "text-anchor": "middle", fill: "var(--m-ok)", "font-size": 12.2, "font-weight": 700 }, svg, "★2 · n = 1");
              svgEl("text", { x: x3 + cw / 2, y: r.y + 39, "text-anchor": "middle", fill: "var(--m-ok)", "font-size": 10.5, "font-family": "var(--m-font-mono)", "font-weight": 700 }, svg, "t_surv 16..31");

              svgEl("text", { x: 616, y: r.y + 30, fill: "var(--m-ok)", "font-size": 12, "font-weight": 700 },
                svg, zh ? "✓ 零空洞有界距离 [0, P_act·B]，对齐训练！" : "✓ Zero holes! Bounded in [0, P_act·B]");
            } else {
              // wDraft >= 0.01: Draft has not crossed eviction cutoff ε = 0.01 yet, so all 3 pages remain contiguous!
              svgEl("rect", { x: x1, y: r.y, width: cw, height: ch, rx: 7, fill: "var(--m-ok-soft)", stroke: "var(--m-ok)", "stroke-width": 1.6 }, svg);
              svgEl("text", { x: x1 + cw / 2, y: r.y + 22, "text-anchor": "middle", fill: "var(--m-fg)", "font-size": 12.2, "font-weight": 700 }, svg, "★1 · n = 0");
              svgEl("text", { x: x1 + cw / 2, y: r.y + 39, "text-anchor": "middle", fill: "var(--m-ok)", "font-size": 10.5, "font-family": "var(--m-font-mono)" }, svg, "t_surv 0..15");

              svgEl("rect", { x: x2, y: r.y, width: cw, height: ch, rx: 7, fill: "var(--m-warn-soft)", stroke: "var(--m-warn)", "stroke-width": 1.5, "stroke-dasharray": "4 3" }, svg);
              svgEl("text", { x: x2 + cw / 2, y: r.y + 22, "text-anchor": "middle", fill: "var(--m-warn)", "font-size": 11.8, "font-weight": 700 }, svg, zh ? "草稿存活 · n = 1" : "Draft alive · n = 1");
              svgEl("text", { x: x2 + cw / 2, y: r.y + 39, "text-anchor": "middle", fill: "var(--m-warn)", "font-size": 10.5, "font-family": "var(--m-font-mono)" }, svg, "t_surv 16..31");

              svgEl("rect", { x: x3, y: r.y, width: cw, height: ch, rx: 7, fill: "var(--m-ok-soft)", stroke: "var(--m-ok)", "stroke-width": 1.6 }, svg);
              svgEl("text", { x: x3 + cw / 2, y: r.y + 22, "text-anchor": "middle", fill: "var(--m-ok)", "font-size": 12.2, "font-weight": 700 }, svg, "★2 · n = 2");
              svgEl("text", { x: x3 + cw / 2, y: r.y + 39, "text-anchor": "middle", fill: "var(--m-ok)", "font-size": 10.5, "font-family": "var(--m-font-mono)" }, svg, "t_surv 32..47");

              svgEl("text", { x: 616, y: r.y + 30, fill: "var(--m-warn)", "font-size": 12, "font-weight": 700 },
                svg, zh ? "exp(ℓ) ≥ 0.01：未达删页阈值，暂留 n=1" : "exp(ℓ) ≥ 0.01: Draft above ε, kept at n=1");
            }
          }
        });
      }
    }

    if (tabSeg) {
      tabSeg.querySelectorAll("button").forEach(function (btn) {
        btn.addEventListener("click", function () {
          curTab = btn.getAttribute("data-step-tab");
          tabSeg.querySelectorAll("button").forEach(function (b) {
            var on = b === btn;
            b.classList.toggle("active", on);
            b.setAttribute("aria-pressed", String(on));
          });
          render();
        });
      });
    }

    massIn.addEventListener("input", render);
    window.addEventListener("paperkit:lang", render);
    render();
  })();

  /* -----------------------------------------------------------------------
     Shared helpers: Side-by-Side Chart + Live 3-Line Table renderers
     - mountSideBySide : Line charts (wraps PaperKit.mountChart)
     - mountDotPlot    : Cleveland Dot / Dumbbell comparison (LongBench / EvalScope)
     - mountPareto     : 2D Pareto Frontier scatter (345M / 125M)
     - mountHeatmap    : Annotated Recall x Kept-KV matrix (8x Super-Rank)
     ----------------------------------------------------------------------- */
  function attachPlot(grid, svg) {
    var plot = document.createElement("div");
    plot.className = "ds-scroll-plot";
    plot.appendChild(svg);
    grid.appendChild(plot);
  }

  function buildCardShell(sel, title, legendItems, metrics, onMetric) {
    var box = document.querySelector(sel);
    if (!box) return null;
    box.classList.add("p-card", "p-chart-card");
    box.innerHTML = "";

    var bar = document.createElement("div");
    bar.className = "p-toolbar";
    var titleEl = document.createElement("h3");
    titleEl.className = "p-chart-title";
    titleEl.textContent = title || "";
    bar.appendChild(titleEl);

    if (metrics && metrics.length > 1) {
      var seg = document.createElement("div");
      seg.className = "p-seg";
      metrics.forEach(function (m, idx) {
        var b = document.createElement("button");
        b.type = "button";
        b.textContent = m.label;
        b.setAttribute("aria-pressed", String(idx === 0));
        b.addEventListener("click", function () {
          Array.prototype.forEach.call(seg.children, function (c) {
            c.setAttribute("aria-pressed", String(c === b));
          });
          if (onMetric) onMetric(m);
        });
        seg.appendChild(b);
      });
      bar.appendChild(seg);
    }
    box.appendChild(bar);

    if (legendItems && legendItems.length) {
      var legend = document.createElement("div");
      legend.className = "p-legend";
      legendItems.forEach(function (it) {
        var item = document.createElement("span");
        item.className = "p-legend-item";
        var sw = document.createElement("i");
        sw.className = "p-swatch";
        if (it.ablation) {
          sw.style.background = "var(--m-warn-soft)";
          sw.style.border = "1.5px dashed var(--m-warn)";
        } else if (it.ring) {
          sw.style.background = "var(--m-surface)";
          sw.style.border = "2px solid " + it.color;
          sw.style.borderRadius = "999px";
        } else if (it.dashed) {
          sw.style.background = "transparent";
          sw.style.borderTop = "2px dashed " + it.color;
          sw.style.height = "0";
          sw.style.width = "14px";
        } else {
          sw.style.background = it.color;
          if (it.circle) sw.style.borderRadius = "999px";
        }
        item.appendChild(sw);
        item.appendChild(document.createTextNode(it.label));
        legend.appendChild(item);
      });
      box.appendChild(legend);
    }

    var grid = document.createElement("div");
    grid.className = "ds-split-body";
    var svg = svgEl("svg", { class: "p-chart-svg", viewBox: "0 0 680 280", role: "img" });
    attachPlot(grid, svg);
    var tw = document.createElement("div");
    tw.className = "table-wrap";
    var tbl = document.createElement("table");
    tbl.className = "monograph-table";
    tw.appendChild(tbl);
    grid.appendChild(tw);
    box.appendChild(grid);

    var tip = document.createElement("div");
    tip.className = "p-tip";
    box.appendChild(tip);

    function showTip(ev, html) {
      tip.innerHTML = html;
      var r = box.getBoundingClientRect();
      var left = Math.min(r.width - 210, Math.max(8, ev.clientX - r.left + 12));
      var top = Math.max(8, ev.clientY - r.top - 64);
      tip.style.left = left + "px";
      tip.style.top = top + "px";
      tip.classList.add("on");
    }
    function hideTip() { tip.classList.remove("on"); }

    return { box: box, titleEl: titleEl, svg: svg, tbl: tbl, showTip: showTip, hideTip: hideTip };
  }

  function shortMethod(label) {
    return String(label)
      .replace("Qwen3.5-9B (Full Memory)", "Full KV")
      .replace("StreamingLLM (640 MB)", "Streaming (640M)")
      .replace("Delta-Softmax (Unlimited)", "DS (Unlim)")
      .replace("Delta-Softmax (2048 MB Pool)", "DS (2048M)")
      .replace("Delta-Softmax (2048 MB)", "DS (2048M)")
      .replace("Delta-Softmax (640 MB Pool)", "DS (640M)")
      .replace("Delta-Softmax (640 MB)", "DS (640M)")
      .replace("Gated DeltaNet-H (3:1)", "GDN-H 3:1")
      .replace("Delta-Softmax (κ≡0, Hard)", "DS (κ=0)")
      .replace("Delta-Softmax-H 3:1 (Hard)", "DS-H 3:1")
      .replace("Delta-Softmax-H 3:1 (B=16)", "DS-H 3:1")
      .replace("Delta-Softmax (Hard, B=16)", "DS (Hard)")
      .replace("Delta-Softmax (Hard Evict)", "DS (Hard)")
      .replace("Delta-Softmax (Soft)", "DS (Soft)")
      .replace("Delta-Softmax (B=16)", "DS (B=16)")
      .replace("Delta-Softmax (B=1)", "DS (B=1)")
      .replace("FoX (Scalar Decay)", "FoX (Decay)");
  }

  function fillTable(tbl, cols, rows) {
    // cols: [{ label, lowerBetter, digits, unit }]
    // rows: [{ label, ours, cells: [val, ...] }]
    var best = cols.map(function (c, ci) {
      var nums = rows.map(function (r) { return r.cells[ci]; }).filter(function (v) { return typeof v === "number"; });
      if (!nums.length) return null;
      return c.lowerBetter ? Math.min.apply(null, nums) : Math.max.apply(null, nums);
    });
    var thead = "<thead><tr><th>Method</th>" + cols.map(function (c) {
      return '<th class="num">' + c.label + "</th>";
    }).join("") + "</tr></thead>";
    var tbody = "<tbody>" + rows.map(function (r) {
      var tds = cols.map(function (c, ci) {
        var v = r.cells[ci];
        var isBest = typeof v === "number" && best[ci] !== null && Math.abs(v - best[ci]) < 1e-9;
        var txt = v == null ? "—" : (typeof v === "number" ? v.toFixed(c.digits === undefined ? 1 : c.digits) + (c.unit || "") : String(v));
        return '<td class="num' + (isBest ? " best" : "") + '">' + txt + "</td>";
      }).join("");
      return "<tr" + (r.ours ? ' class="ours"' : "") + "><td>" + shortMethod(r.label) + "</td>" + tds + "</tr>";
    }).join("") + "</tbody>";
    tbl.innerHTML = thead + tbody;
  }

  function mountSideBySide(sel, spec) {
    var api = PaperKit.mountChart(sel, spec);
    var box = document.querySelector(sel);
    if (!box) return api;
    var svg = box.querySelector("svg.p-chart-svg");
    var det = box.querySelector("details.p-raw-table");
    var wrap = det && det.querySelector(".table-wrap");
    if (svg && wrap) {
      var shortenTableRows = function () {
        var tbl = wrap.querySelector("table");
        if (!tbl) return;
        var th0 = tbl.querySelector("thead th:first-child");
        if (th0) th0.textContent = "Method";
        tbl.querySelectorAll("tbody td:first-child").forEach(function (td) {
          td.textContent = shortMethod(td.textContent);
        });
      };
      shortenTableRows();
      // Keep shortened labels when internal metric tabs re-render the table
      box.querySelectorAll(".p-toolbar .p-seg button").forEach(function (b) {
        b.addEventListener("click", function () { setTimeout(shortenTableRows, 0); });
      });
      var grid = document.createElement("div");
      grid.className = "ds-split-body";
      svg.parentNode.insertBefore(grid, svg);
      attachPlot(grid, svg);
      grid.appendChild(wrap);
      det.remove();
    }
    return api;
  }

  // Cleveland Horizontal Dot / Dumbbell Plot (ideal for comparing multiple variants vs Full KV per task)
  function mountDotPlot(sel, spec) {
    var legendItems = spec.series.map(function (s) {
      return { label: s.label, color: s.color, ring: s.id === "full", circle: s.id !== "full" };
    });
    var ui = buildCardShell(sel, spec.title, legendItems);
    if (!ui) return;

    var W = 680, H = 280;
    var P = { l: 128, r: 84, t: 22, b: 242 };
    var cats = spec.categories;
    var lo = spec.min, hi = spec.max;
    var X = function (v) { return P.l + ((v - lo) / (hi - lo)) * (W - P.l - P.r); };
    var rowStep = (P.b - P.t) / Math.max(1, cats.length);

    // Vertical grid ticks
    (spec.ticks || []).forEach(function (tv) {
      var tx = X(tv);
      svgEl("line", { x1: tx, x2: tx, y1: P.t, y2: P.b, stroke: "var(--m-border)" }, ui.svg);
      svgEl("text", {
        x: tx, y: P.b + 20, "text-anchor": "middle",
        fill: "var(--m-muted)", "font-size": 13, "font-family": "var(--m-font-mono)"
      }, ui.svg, tv + "%");
    });

    // Delta column header
    svgEl("text", {
      x: W - 8, y: P.t - 5, "text-anchor": "end",
      fill: "var(--m-muted)", "font-size": 12, "font-family": "var(--m-font-mono)", "font-weight": 600
    }, ui.svg, spec.deltaHeader || "Δ vs Full");

    cats.forEach(function (cat, ci) {
      var cy = P.t + rowStep * (ci + 0.5);

      // Subtle alternating row band
      if (ci % 2 === 1) {
        svgEl("rect", {
          x: P.l, y: cy - rowStep / 2, width: W - P.l - P.r, height: rowStep,
          fill: "var(--m-spine)", "fill-opacity": 0.55
        }, ui.svg);
      }

      // Row label
      svgEl("text", {
        x: P.l - 12, y: cy + 5, "text-anchor": "end",
        fill: ci === cats.length - 1 ? "var(--m-fg)" : "var(--m-fg-2)",
        "font-size": 13.8, "font-weight": ci === cats.length - 1 ? 700 : 600
      }, ui.svg, cat);

      // Horizontal baseline track spanning min..max of row values
      var rowVals = spec.series.map(function (s) { return s.values[ci]; }).filter(function (v) { return typeof v === "number"; });
      var rMin = Math.min.apply(null, rowVals);
      var rMax = Math.max.apply(null, rowVals);
      svgEl("line", {
        x1: X(rMin), x2: X(rMax), y1: cy, y2: cy,
        stroke: "var(--m-border-strong)", "stroke-width": 2, "stroke-opacity": 0.45
      }, ui.svg);

      // Accent dumbbell connector between Full KV reference and primary Delta-Softmax config
      var fullS = spec.series.find(function (s) { return s.id === "full"; });
      var cmpS = spec.series.find(function (s) { return s.id === spec.deltaTargetId; });
      if (fullS && cmpS && typeof fullS.values[ci] === "number" && typeof cmpS.values[ci] === "number") {
        var xA = X(fullS.values[ci]), xB = X(cmpS.values[ci]);
        var diff = cmpS.values[ci] - fullS.values[ci];
        svgEl("line", {
          x1: xA, x2: xB, y1: cy, y2: cy,
          stroke: diff >= 0 ? "var(--c-ours-2)" : "var(--c-base-warn)",
          "stroke-width": 4, "stroke-linecap": "round", "stroke-opacity": 0.65
        }, ui.svg);

        var sign = diff > 0.005 ? "+" : "";
        svgEl("text", {
          x: W - 8, y: cy + 5, "text-anchor": "end",
          fill: diff >= -0.005 ? "var(--m-accent)" : "var(--m-muted)",
          "font-size": 13.5, "font-family": "var(--m-font-mono)", "font-weight": 700
        }, ui.svg, sign + diff.toFixed(spec.digits === undefined ? 2 : spec.digits) + "%");
      }

      // Keep EVERY dot strictly on the horizontal rail y = cy (use concentric sizing on exact ties)
      var tieTotal = {};
      var tieSeen = {};
      spec.series.forEach(function (s) {
        var v = s.values[ci];
        if (typeof v !== "number") return;
        var k = Math.round(X(v));
        tieTotal[k] = (tieTotal[k] || 0) + 1;
      });
      spec.series.forEach(function (s) {
        var v = s.values[ci];
        if (typeof v !== "number") return;
        var px = X(v);
        var k = Math.round(px);
        var idx = tieSeen[k] || 0;
        tieSeen[k] = idx + 1;
        var nTie = tieTotal[k] || 1;

        if (s.id === "full") {
          svgEl("circle", {
            cx: px, cy: cy, r: nTie > 1 ? 6.4 : 5.6,
            fill: "var(--m-surface)", stroke: s.color, "stroke-width": 2.2
          }, ui.svg);
        } else if (s.id === "stream640") {
          var dsz = 5.2;
          svgEl("polygon", {
            points: px + "," + (cy - dsz) + " " + (px + dsz) + "," + cy + " " + px + "," + (cy + dsz) + " " + (px - dsz) + "," + cy,
            fill: s.color, stroke: "var(--m-surface)", "stroke-width": 1.3
          }, ui.svg);
        } else {
          var r = nTie > 1 ? Math.max(3.1, 6.2 - idx * 2.4) : 5.4;
          svgEl("circle", {
            cx: px, cy: cy, r: r,
            fill: s.color, stroke: "var(--m-surface)", "stroke-width": idx > 0 ? 1.0 : 1.4
          }, ui.svg);
        }
      });

      // Row hover zone
      var hit = svgEl("rect", {
        x: P.l, y: cy - rowStep / 2, width: W - P.l - 4, height: rowStep, fill: "transparent"
      }, ui.svg);
      hit.addEventListener("pointermove", function (ev) {
        var lines = ["<b>" + cat + "</b>"];
        spec.series.forEach(function (s) {
          var v = s.values[ci];
          if (typeof v === "number") lines.push(s.label + ": <b>" + v.toFixed(spec.digits === undefined ? 2 : spec.digits) + "%</b>");
        });
        ui.showTip(ev, lines.join("<br>"));
      });
      hit.addEventListener("pointerleave", ui.hideTip);
    });

    // Right-side live table (uses compact headers when provided so 6-col tables never wrap/overflow)
    var tHeaders = spec.tableHeaders || cats;
    fillTable(
      ui.tbl,
      tHeaders.map(function (c) { return { label: c, lowerBetter: false, digits: spec.digits === undefined ? 2 : spec.digits, unit: "%" }; }),
      spec.series.map(function (s) { return { label: s.label, ours: s.ours, cells: s.values }; })
    );
  }

  // 2D Pareto Frontier Scatter Plot (345M Quality vs KV %; 125M Speed vs Train VRAM)
  function mountPareto(sel, spec) {
    var cur = spec.views[0];
    var ui = buildCardShell(sel, cur.title, spec.legend, spec.views, function (m) {
      cur = m;
      render();
    });
    if (!ui) return;

    // Right-side multi-metric table is always visible with ALL key columns at once
    fillTable(ui.tbl, spec.tableCols, spec.tableRows);

    function render() {
      ui.svg.innerHTML = "";
      ui.titleEl.textContent = cur.title;

      ui.svg.setAttribute("viewBox", "0 0 680 296");
      var W = 680, H = 296;
      var P = { l: 62, r: 22, t: 22, b: 242 };
      var xLo = cur.xMin, xHi = cur.xMax, yLo = cur.yMin, yHi = cur.yMax;
      var X = function (v) { return P.l + ((v - xLo) / (xHi - xLo)) * (W - P.l - P.r); };
      var Y = function (v) { return P.b - ((v - yLo) / (yHi - yLo)) * (P.b - P.t); };

      // Grid lines & ticks
      cur.xTicks.forEach(function (xv) {
        var px = X(xv);
        svgEl("line", { x1: px, x2: px, y1: P.t, y2: P.b, stroke: "var(--m-border)" }, ui.svg);
        svgEl("text", {
          x: px, y: P.b + 19, "text-anchor": "middle",
          fill: "var(--m-muted)", "font-size": 13, "font-family": "var(--m-font-mono)"
        }, ui.svg, xv + (cur.xUnit || ""));
      });
      cur.yTicks.forEach(function (yv) {
        var py = Y(yv);
        svgEl("line", { x1: P.l, x2: W - P.r, y1: py, y2: py, stroke: "var(--m-border)" }, ui.svg);
        svgEl("text", {
          x: P.l - 9, y: py + 4.5, "text-anchor": "end",
          fill: "var(--m-muted)", "font-size": 13, "font-family": "var(--m-font-mono)"
        }, ui.svg, yv);
      });

      // Axis titles
      svgEl("text", {
        x: (P.l + W - P.r) / 2, y: H - 8, "text-anchor": "middle",
        fill: "var(--m-fg-2)", "font-size": 13.5, "font-weight": 600
      }, ui.svg, cur.xLabel);
      svgEl("text", {
        x: 16, y: (P.t + P.b) / 2, "text-anchor": "middle",
        transform: "rotate(-90 16 " + ((P.t + P.b) / 2) + ")",
        fill: "var(--m-fg-2)", "font-size": 13.5, "font-weight": 600
      }, ui.svg, cur.yLabel);

      // Optimal corner badge (pill for crisp readability at side-by-side scale)
      if (cur.cornerHint) {
        var pillW = Math.round(cur.cornerHint.length * 8.2 + 22);
        var pillH = 26;
        var pillX = P.l + 8;
        var pillY = cur.cornerPos === "tl" ? P.t + 6 : P.b - pillH - 6;
        svgEl("rect", {
          x: pillX, y: pillY, width: pillW, height: pillH, rx: 5,
          fill: "var(--m-accent-soft)", stroke: "var(--m-accent-border)"
        }, ui.svg);
        svgEl("text", {
          x: pillX + 11, y: pillY + 17.5, fill: "var(--m-accent)", "font-size": 13.5,
          "font-family": "var(--m-font-sans)", "font-weight": 700
        }, ui.svg, cur.cornerHint);
      }

      // Optional horizontal reference line (e.g., Gated DeltaNet linear-state baseline)
      if (cur.refLine) {
        var ry = Y(cur.refLine.y);
        svgEl("line", {
          x1: P.l, x2: W - P.r, y1: ry, y2: ry,
          stroke: cur.refLine.color, "stroke-width": 1.8, "stroke-dasharray": "6 4"
        }, ui.svg);
        svgEl("text", {
          x: W - P.r - 4, y: ry - 7, "text-anchor": "end",
          fill: cur.refLine.color, "font-size": 13, "font-weight": 700
        }, ui.svg, cur.refLine.label);
      }

      // Optional transition arrows (e.g., Soft -> Hard or B=1 -> B=16)
      (cur.arrows || []).forEach(function (ar) {
        var x1 = X(ar.x1), y1 = Y(ar.y1), x2 = X(ar.x2), y2 = Y(ar.y2);
        var dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
        var ux = dx / len, uy = dy / len;
        var sx = x1 + ux * 11, sy = y1 + uy * 11;
        var ex = x2 - ux * 13, ey = y2 - uy * 13;
        svgEl("line", {
          x1: sx, y1: sy, x2: ex, y2: ey,
          stroke: "var(--c-ours-2)", "stroke-width": 2, "stroke-dasharray": "4 3"
        }, ui.svg);
        var px = -uy, py = ux;
        svgEl("polygon", {
          points: (ex + ux * 4) + "," + (ey + uy * 4) + " " + (ex - ux * 5 + px * 4) + "," + (ey - uy * 5 + py * 4) + " " + (ex - ux * 5 - px * 4) + "," + (ey - uy * 5 - py * 4),
          fill: "var(--c-ours-2)"
        }, ui.svg);
        if (ar.label) {
          svgEl("text", {
            x: (sx + ex) / 2 + (ar.lx || 0), y: (sy + ey) / 2 + (ar.ly || -10),
            "text-anchor": "middle", fill: "var(--m-accent)",
            "font-size": 12.5, "font-family": "var(--m-font-mono)", "font-weight": 700
          }, ui.svg, ar.label);
        }
      });

      // Scatter points
      cur.points.forEach(function (pt) {
        var px = X(pt.x), py = Y(pt.y);
        if (pt.hero) {
          svgEl("circle", { cx: px, cy: py, r: 14, fill: pt.color, "fill-opacity": 0.14 }, ui.svg);
        }
        var dot = svgEl("circle", {
          cx: px, cy: py, r: pt.hero ? 8 : (pt.ours ? 7 : 6.2),
          fill: pt.ours ? pt.color : "var(--m-surface)",
          stroke: pt.ours ? "var(--m-surface)" : pt.color,
          "stroke-width": pt.ours ? 1.8 : 2.6,
          style: "cursor:pointer"
        }, ui.svg);

        // Callout label
        svgEl("text", {
          x: px + (pt.dx || 0), y: py + (pt.dy || -12),
          "text-anchor": pt.anchor || "middle",
          fill: pt.hero ? "var(--m-fg)" : (pt.ours ? "var(--m-accent)" : "var(--m-muted)"),
          "font-size": pt.hero ? 14 : 13, "font-weight": pt.ours ? 700 : 600
        }, ui.svg, pt.shortLabel);

        dot.addEventListener("pointermove", function (ev) {
          ui.showTip(ev, "<b>" + pt.label + "</b><br>" + pt.tip);
        });
        dot.addEventListener("pointerleave", ui.hideTip);
      });
    }

    render();
  }

  // Annotated Recall x Kept-KV Heatmap Matrix (8x Super-Rank Extrapolation)
  function mountHeatmap(sel, spec) {
    var curTable = spec.tableViews[0];
    var buildCols = function (view) {
      return spec.cols.map(function (c) {
        return { label: c.label, lowerBetter: !!view.lowerBetter, digits: c.digits, unit: c.unit };
      });
    };
    var ui = buildCardShell(sel, spec.title, spec.legend, spec.tableViews, function (m) {
      curTable = m;
      fillTable(ui.tbl, buildCols(curTable), curTable.rows);
    });
    if (!ui) return;

    ui.svg.setAttribute("viewBox", "0 0 680 296");
    var W = 680, H = 296;
    var P = { l: 138, r: 12, t: 36, b: 286 };
    var nCols = spec.cols.length, nRows = spec.rows.length;
    var cw = (W - P.l - P.r) / nCols;
    var ch = (P.b - P.t) / nRows;
    var gap = 5;

    // Column headers
    spec.cols.forEach(function (c, ci) {
      svgEl("text", {
        x: P.l + ci * cw + cw / 2, y: P.t - 12, "text-anchor": "middle",
        fill: "var(--m-fg)", "font-size": 13.5, "font-weight": 700
      }, ui.svg, c.label);
    });

    spec.rows.forEach(function (r, ri) {
      var ry = P.t + ri * ch;
      svgEl("text", {
        x: P.l - 10, y: ry + ch / 2 + 5, "text-anchor": "end",
        fill: r.ours ? "var(--m-fg)" : "var(--m-muted)",
        "font-size": 13.5, "font-weight": r.ours ? 700 : 600
      }, ui.svg, shortMethod(r.label));

      r.recall.forEach(function (acc, ci) {
        var rx = P.l + ci * cw + gap / 2;
        var tw = cw - gap, th = ch - gap;
        var kept = r.kept[ci];

        var fillCol, txtCol, strokeCol;
        if (r.ours) {
          fillCol = r.isHero ? "var(--hm-ours-hi)" : "var(--hm-ours-mid)";
          txtCol = "var(--hm-ours-fg)";
          strokeCol = r.isHero ? "var(--c-ours-3)" : "var(--m-border)";
        } else if (r.ablation) {
          fillCol = "var(--m-warn-soft)";
          txtCol = "var(--m-fg)";
          strokeCol = "var(--m-warn)";
        } else if (acc >= 90) {
          fillCol = "var(--hm-base-hi)";
          txtCol = "var(--hm-base-fg)";
          strokeCol = "var(--m-border)";
        } else if (acc >= 45) {
          fillCol = "var(--hm-base-mid)";
          txtCol = "var(--hm-base-fg)";
          strokeCol = "var(--m-border)";
        } else {
          fillCol = "var(--hm-base-lo)";
          txtCol = "var(--hm-base-lo-fg)";
          strokeCol = "var(--m-border)";
        }

        var g = svgEl("g", { style: "cursor:pointer" }, ui.svg);
        svgEl("rect", {
          x: rx, y: ry + gap / 2, width: tw, height: th, rx: 5,
          fill: fillCol, stroke: strokeCol, "stroke-width": r.isHero ? 1.2 : 1,
          "stroke-dasharray": r.ablation ? "4 3" : undefined
        }, g);

        var hasSub = r.isHero && typeof kept === "number";
        svgEl("text", {
          x: rx + tw / 2, y: ry + gap / 2 + th / 2 + (hasSub ? -2 : 5),
          "text-anchor": "middle", fill: txtCol,
          "font-size": 13.5, "font-family": "var(--m-font-mono)", "font-weight": r.ours ? 700 : 600
        }, g, acc.toFixed(1) + "%");

        if (hasSub) {
          svgEl("text", {
            x: rx + tw / 2, y: ry + gap / 2 + th / 2 + 12,
            "text-anchor": "middle", fill: txtCol, "fill-opacity": 0.88,
            "font-size": 10.8, "font-family": "var(--m-font-mono)", "font-weight": 600
          }, g, kept.toFixed(1) + "% KV");
        }

        g.addEventListener("pointermove", function (ev) {
          var keptStr = typeof kept === "number" ? kept.toFixed(1) + "% pages kept" : "Fixed linear state";
          var extra = (ci === 2 && r.k256Pair) ? ("<br>Cold / Hot: <b>" + r.k256Pair + "%</b>") : "";
          ui.showTip(ev, "<b>" + r.label + " · " + spec.cols[ci].label + "</b><br>Recall (3-seed): <b>" + acc.toFixed(1) + "%</b>" + extra + "<br>Memory: <b>" + keptStr + "</b>");
        });
        g.addEventListener("pointerleave", ui.hideTip);
      });
    });

    fillTable(ui.tbl, buildCols(curTable), curTable.rows);
  }

  /* -----------------------------------------------------------------------
     3. §03 Qwen3.5-9B-DeltaSoftmax Empirical Dashboards (Real JSON)
     ----------------------------------------------------------------------- */
  fetch("./data/exp3_qwen35_9b.json?v=20261221a")
    .then(function (r) { return r.json(); })
    .then(function (d) {
      // 3A. 4K -> 262K Peak State Memory & Decode Speed Line Chart
      var colorMap = {
        full: "var(--c-base-warn)",
        unlim: "var(--c-ours-1)",
        cap2048: "var(--c-ours-2)",
        cap640: "var(--c-ours-3)"
      };
      mountSideBySide("#chart-9b-curve", {
        type: "line",
        categories: d.curve_262k.categories,
        metrics: [
          {
            id: "active_mb",
            label: "Active State (MB)",
            title: "Qwen3.5-9B Active State Memory: 4K → 262K (MB, ↓)",
            unit: "",
            digits: 1,
            min: 0,
            max: 8800,
            lowerBetter: true
          },
          {
            id: "allocated_mb",
            label: "Allocated State (MB)",
            title: "Allocated Physical State Footprint: 4K → 262K (MB, ↓)",
            unit: "",
            digits: 1,
            min: 0,
            max: 8800,
            lowerBetter: true
          },
          {
            id: "decode_tok_s",
            label: "BF16 Decode (tok/s)",
            title: "Steady-State BF16 Decode Speed: 4K → 262K (tok/s, ↑)",
            unit: "",
            digits: 2,
            min: 24,
            max: 38,
            lowerBetter: false
          }
        ],
        series: d.curve_262k.series.map(function (s) {
          return {
            label: s.label,
            ours: !!s.ours,
            color: colorMap[s.id],
            dashed: s.id === "full",
            values: {
              active_mb: s.active_mb,
              allocated_mb: s.allocated_mb,
              decode_tok_s: s.decode_tok_s
            }
          };
        })
      });

      // 3B. Switchable 9B Suites: Dot/Dumbbell (LongBench, EvalScope) + Decay Curve (RULER)
      var lbColors = {
        full: "var(--c-base-1)",
        stream640: "var(--c-base-warn)",
        unlim: "var(--c-ours-1)",
        cap2048: "var(--c-ours-2)",
        cap640: "var(--c-ours-3)"
      };

      function renderSuite9b(key) {
        if (key === "longbench") {
          mountDotPlot("#chart-9b-bench", {
            title: "LongBench v2 Accuracy vs. Full KV (503 Qs, 32K CoT, %)",
            min: 28, max: 66, ticks: [30, 40, 50, 60], digits: 2,
            deltaTargetId: "cap2048", deltaHeader: "2 GB vs Full",
            categories: d.longbench_v2.categories,
            tableHeaders: ["Short", "Med", "Long", "Overall"],
            series: d.longbench_v2.series.map(function (s) {
              return { id: s.id, label: s.label, ours: !!s.ours, color: lbColors[s.id], values: [s.short, s.medium, s.long, s.overall] };
            })
          });
        } else if (key === "evalscope") {
          mountDotPlot("#chart-9b-bench", {
            title: "Official EvalScope 5-Task Reasoning vs. Full KV (BF16, %)",
            min: 58, max: 95, ticks: [60, 70, 80, 90], digits: 2,
            deltaTargetId: "unlim", deltaHeader: "Unlim vs Full",
            categories: d.evalscope_5task.categories,
            tableHeaders: ["GPQA", "HMMT-F", "HMMT-N", "IFEval", "IFB", "Avg"],
            series: d.evalscope_5task.series.map(function (s) {
              return { id: s.id, label: s.label, ours: !!s.ours, color: lbColors[s.id], values: s.scores };
            })
          });
        } else {
          mountSideBySide("#chart-9b-bench", {
            type: "line",
            title: "NVIDIA RULER-500 13-Task Retrieval Across 4K → 128K (500/task, %, ↑)",
            unit: "%",
            digits: 1,
            min: 20,
            max: 102,
            categories: d.ruler_128k.categories,
            series: d.ruler_128k.series.map(function (s) {
              return {
                label: s.label,
                ours: !!s.ours,
                color: lbColors[s.id],
                dashed: !s.ours,
                values: s.values
              };
            })
          });
        }
      }

      renderSuite9b("longbench");
      var seg9b = document.getElementById("bench-9b-seg");
      if (seg9b) {
        seg9b.querySelectorAll("button").forEach(function (btn) {
          btn.addEventListener("click", function () {
            var key = btn.getAttribute("data-suite");
            seg9b.querySelectorAll("button").forEach(function (b) {
              var on = b === btn;
              b.classList.toggle("active", on);
              b.setAttribute("aria-pressed", String(on));
            });
            renderSuite9b(key);
          });
        });
      }
    });

  /* -----------------------------------------------------------------------
     4. §04 345M / 125M Pretraining (2D Pareto) & 8x Overwriting (Heatmap)
     ----------------------------------------------------------------------- */
  fetch("./data/exp12_pretrain_synth.json?v=20261221a")
    .then(function (r) { return r.json(); })
    .then(function (d) {
      var by345 = function (id) { return d.matched_345m.find(function (r) { return r.id === id; }); };
      var rTf = by345("tf"), rGdn = by345("gdn"), rGdnH = by345("gdn_h1"), rSoft = by345("ds_soft"), rHard = by345("ds_hard"), rHyb = by345("hyb_hard");

      var by125 = function (id) { return d.granularity_125m.find(function (r) { return r.id === id; }); };
      var gTf = by125("transformer_125M"), gGdn = by125("gated_deltanet_125M"), gGdnH = by125("gated_deltanet_h1_125M");
      var gB1 = by125("delta_softmax_125M_b1"), gB16 = by125("delta_softmax_125M"), gHyb = by125("hybrid_125M");

      var pickSyn = ["transformer_pp", "fox", "gated_deltanet", "delta_softmax_k0", "delta_softmax_soft", "delta_softmax_hard"];
      var rowsSyn = pickSyn.map(function (id) { return d.synthetic.find(function (r) { return r.id === id; }); });

      function renderSuitePre(key) {
        if (key === "m345") {
          mountPareto("#chart-pretrain", {
            legend: [
              { label: "Transformer++", color: "var(--c-base-1)", ring: true },
              { label: "Gated DeltaNet (Linear)", color: "var(--c-base-2)", dashed: true },
              { label: "GDN-H 3:1", color: "var(--c-base-2)", ring: true },
              { label: "DS (Soft)", color: "var(--c-ours-1)", circle: true },
              { label: "DS (Hard B=16)", color: "var(--c-ours-2)", circle: true },
              { label: "DS-H 3:1 (Hard)", color: "var(--c-ours-3)", circle: true }
            ],
            tableCols: [
              { label: "KV%", lowerBetter: true, digits: 1, unit: "%" },
              { label: "FW↓", lowerBetter: true, digits: 2 },
              { label: "PG19↓", lowerBetter: true, digits: 2 },
              { label: "Wiki↓", lowerBetter: true, digits: 2 },
              { label: "8-Task↑", lowerBetter: false, digits: 1, unit: "%" }
            ],
            tableRows: [rTf, rGdn, rGdnH, rSoft, rHard, rHyb].map(function (r) {
              return {
                label: r.label,
                ours: !!r.ours,
                cells: [r.active_kv_pct === null ? "Linear" : r.active_kv_pct, r.fineweb_ppl, r.pg19_16k_ppl, r.wikitext_ppl, r.zeroshot_8task_acc]
              };
            }),
            views: [
              {
                label: "FineWeb PPL ↓",
                title: "345M Pareto Frontier: FineWeb-Edu 4K PPL vs. Active KV %",
                xLabel: "Active Attention KV vs. 24L Full Attention (%, ↓)", xUnit: "%", xMin: 0, xMax: 112, xTicks: [0, 25, 50, 75, 100],
                yLabel: "FineWeb-Edu PPL (↓)", yMin: 12.05, yMax: 13.4, yTicks: [12.4, 12.8, 13.2],
                cornerHint: "↙ Better: lower PPL & less KV", cornerPos: "bl",
                refLine: { y: rGdn.fineweb_ppl, color: "var(--c-base-2)", label: "Gated DeltaNet (Linear): " + rGdn.fineweb_ppl.toFixed(2) },
                arrows: [{ x1: 100, y1: rSoft.fineweb_ppl, x2: rHard.active_kv_pct, y2: rHard.fineweb_ppl, label: "−50.8% KV · Δ=0.00", lx: -12, ly: -15 }],
                points: [
                  { x: 100, y: rTf.fineweb_ppl, color: "var(--c-base-1)", ours: false, label: rTf.label, shortLabel: "Transformer++", dx: -12, dy: 22, anchor: "end", tip: "KV: 100% · PPL: 13.05" },
                  { x: rGdnH.active_kv_pct, y: rGdnH.fineweb_ppl, color: "var(--c-base-2)", ours: false, label: rGdnH.label, shortLabel: "GDN-H 3:1 (25%, 12.50)", dx: 12, dy: -15, anchor: "start", tip: "KV: 25.0% · PPL: 12.50 · 8-Task: 44.5%" },
                  { x: 100, y: rSoft.fineweb_ppl, color: "var(--c-ours-1)", ours: true, label: rSoft.label, shortLabel: "DS Soft", dx: 4, dy: -16, anchor: "middle", tip: "KV: 100% · PPL: 13.16" },
                  { x: rHard.active_kv_pct, y: rHard.fineweb_ppl, color: "var(--c-ours-2)", ours: true, label: rHard.label, shortLabel: "DS Hard (49.2%)", dx: 0, dy: 24, anchor: "middle", tip: "KV: 49.2% · PPL: 13.16" },
                  { x: rHyb.active_kv_pct, y: rHyb.fineweb_ppl, color: "var(--c-ours-3)", ours: true, hero: true, label: rHyb.label, shortLabel: "DS-H 3:1 (11.9%, 12.45)", dx: 12, dy: 24, anchor: "start", tip: "KV: 11.9% · PPL: 12.45 (Best) · 8-Task: 45.6%" }
                ]
              },
              {
                label: "PG19 16K ↓",
                title: "345M 4× Length Extrapolation: PG19 Test 16K PPL vs. Active KV %",
                xLabel: "Active Attention KV vs. 24L Full Attention (%, ↓)", xUnit: "%", xMin: 0, xMax: 112, xTicks: [0, 25, 50, 75, 100],
                yLabel: "PG19 16K PPL (↓)", yMin: 11, yMax: 50, yTicks: [20, 30, 40, 50],
                cornerHint: "↙ Better: lower PPL & less KV", cornerPos: "bl",
                refLine: { y: rGdn.pg19_16k_ppl, color: "var(--c-base-2)", label: "Gated DeltaNet (Linear): " + rGdn.pg19_16k_ppl.toFixed(2) },
                arrows: [{ x1: 100, y1: rSoft.pg19_16k_ppl, x2: rHard.active_kv_pct, y2: rHard.pg19_16k_ppl, label: "−3.5 PPL", lx: -16, ly: -15 }],
                points: [
                  { x: 100, y: rTf.pg19_16k_ppl, color: "var(--c-base-1)", ours: false, label: rTf.label, shortLabel: "Transformer++ (46.6)", dx: -14, dy: 5, anchor: "end", tip: "KV: 100% · PG19 16K: 46.62" },
                  { x: rGdnH.active_kv_pct, y: rGdnH.pg19_16k_ppl, color: "var(--c-base-2)", ours: false, label: rGdnH.label, shortLabel: "GDN-H 3:1 (21.2)", dx: 12, dy: 2, anchor: "start", tip: "KV: 25.0% · PG19 16K: 21.17" },
                  { x: 100, y: rSoft.pg19_16k_ppl, color: "var(--c-ours-1)", ours: true, label: rSoft.label, shortLabel: "DS Soft (27.2)", dx: 12, dy: -16, anchor: "end", tip: "KV: 100% · PG19 16K: 27.22" },
                  { x: rHard.active_kv_pct, y: rHard.pg19_16k_ppl, color: "var(--c-ours-2)", ours: true, label: rHard.label, shortLabel: "DS Hard (23.7)", dx: 0, dy: -16, anchor: "middle", tip: "KV: 49.2% · PG19 16K: 23.74" },
                  { x: rHyb.active_kv_pct, y: rHyb.pg19_16k_ppl, color: "var(--c-ours-3)", ours: true, hero: true, label: rHyb.label, shortLabel: "DS-H 3:1 (22.6)", dx: -10, dy: -18, anchor: "start", tip: "KV: 11.9% · PG19 16K: 22.62" }
                ]
              },
              {
                label: "WikiText PPL ↓",
                title: "345M Downstream WikiText Word Perplexity vs. Active KV %",
                xLabel: "Active Attention KV vs. 24L Full Attention (%, ↓)", xUnit: "%", xMin: 0, xMax: 112, xTicks: [0, 25, 50, 75, 100],
                yLabel: "WikiText PPL (↓)", yMin: 28.0, yMax: 32.0, yTicks: [29, 30, 31, 32],
                cornerHint: "↙ Better: lower PPL & less KV", cornerPos: "bl",
                refLine: { y: rGdn.wikitext_ppl, color: "var(--c-base-2)", label: "Gated DeltaNet (Linear): " + rGdn.wikitext_ppl.toFixed(2) },
                arrows: [{ x1: 100, y1: rSoft.wikitext_ppl, x2: rHard.active_kv_pct, y2: rHard.wikitext_ppl, label: "−50.8% KV · Δ=0.01", lx: -12, ly: -15 }],
                points: [
                  { x: 100, y: rTf.wikitext_ppl, color: "var(--c-base-1)", ours: false, label: rTf.label, shortLabel: "Transformer++", dx: -12, dy: -14, anchor: "end", tip: "KV: 100% · WikiText: 31.54" },
                  { x: rGdnH.active_kv_pct, y: rGdnH.wikitext_ppl, color: "var(--c-base-2)", ours: false, label: rGdnH.label, shortLabel: "GDN-H 3:1 (29.44)", dx: 12, dy: -13, anchor: "start", tip: "KV: 25.0% · WikiText: 29.44" },
                  { x: 100, y: rSoft.wikitext_ppl, color: "var(--c-ours-1)", ours: true, label: rSoft.label, shortLabel: "DS Soft", dx: -12, dy: 24, anchor: "end", tip: "KV: 100% · WikiText: 31.20" },
                  { x: rHard.active_kv_pct, y: rHard.wikitext_ppl, color: "var(--c-ours-2)", ours: true, label: rHard.label, shortLabel: "DS Hard (49.2%)", dx: 0, dy: 24, anchor: "middle", tip: "KV: 49.2% · WikiText: 31.19" },
                  { x: rHyb.active_kv_pct, y: rHyb.wikitext_ppl, color: "var(--c-ours-3)", ours: true, hero: true, label: rHyb.label, shortLabel: "DS-H 3:1 (29.13)", dx: 16, dy: 5, anchor: "start", tip: "KV: 11.9% · WikiText: 29.13 (Best)" }
                ]
              }
            ]
          });
        } else if (key === "m125") {
          mountPareto("#chart-pretrain", {
            legend: [
              { label: "Transformer++", color: "var(--c-base-1)", ring: true },
              { label: "Gated DeltaNet", color: "var(--c-base-2)", ring: true },
              { label: "GDN-H 3:1", color: "var(--c-base-warn)", ring: true },
              { label: "DS (B=1)", color: "var(--c-ours-1)", circle: true },
              { label: "DS (B=16)", color: "var(--c-ours-2)", circle: true },
              { label: "DS-H 3:1 (B=16)", color: "var(--c-ours-3)", circle: true }
            ],
            tableCols: [
              { label: "PPL↓", lowerBetter: true, digits: 2 },
              { label: "KV%↓", lowerBetter: true, digits: 1, unit: "%" },
              { label: "VRAM↓", lowerBetter: true, digits: 1, unit: "G" },
              { label: "K tok/s↑", lowerBetter: false, digits: 1 }
            ],
            tableRows: [gTf, gGdn, gGdnH, gB1, gB16, gHyb].map(function (r) {
              return {
                label: r.label,
                ours: !!r.ours,
                cells: [r.hard_ppl, r.active_kv_pct === null ? "Linear" : r.active_kv_pct, r.train_mem_gib, r.train_ktps]
              };
            }),
            views: [
              {
                label: "VRAM vs Speed",
                title: "125M Training Efficiency: Throughput (↑) vs. Peak VRAM (↓)",
                xLabel: "Single-GPU Peak Training VRAM (GiB, ↓)", xUnit: "G", xMin: 10, xMax: 48, xTicks: [15, 25, 35, 45],
                yLabel: "Train Speed (K tok/s, ↑)", yMin: 35, yMax: 212, yTicks: [50, 100, 150, 200],
                cornerHint: "↖ Better: faster & less VRAM", cornerPos: "tl",
                arrows: [{ x1: gB1.train_mem_gib, y1: gB1.train_ktps, x2: gB16.train_mem_gib, y2: gB16.train_ktps, label: "−2.54× VRAM · +56% speed", lx: 34, ly: -20 }],
                points: [
                  { x: gTf.train_mem_gib, y: gTf.train_ktps, color: "var(--c-base-1)", ours: false, label: gTf.label, shortLabel: "Transformer++", dx: 14, dy: 5, anchor: "start", tip: "VRAM: 16.0 GiB · 173.0K tok/s · PPL 19.80" },
                  { x: gGdnH.train_mem_gib, y: gGdnH.train_ktps, color: "var(--c-base-warn)", ours: false, label: gGdnH.label, shortLabel: "GDN-H 3:1", dx: -12, dy: 4, anchor: "end", tip: "VRAM: 15.7 GiB · 146.8K tok/s · PPL 18.54 · 25.0% KV" },
                  { x: gGdn.train_mem_gib, y: gGdn.train_ktps, color: "var(--c-base-2)", ours: false, label: gGdn.label, shortLabel: "Gated DeltaNet", dx: 14, dy: 4, anchor: "start", tip: "VRAM: 16.9 GiB · 144.7K tok/s · PPL 18.57" },
                  { x: gB1.train_mem_gib, y: gB1.train_ktps, color: "var(--c-ours-1)", ours: true, label: gB1.label, shortLabel: "DS (B=1, 44G)", dx: -8, dy: -16, anchor: "end", tip: "VRAM: 44.0 GiB · 51.8K tok/s · PPL 19.77" },
                  { x: gB16.train_mem_gib, y: gB16.train_ktps, color: "var(--c-ours-2)", ours: true, label: gB16.label, shortLabel: "DS (B=16, 17.3G)", dx: -6, dy: 24, anchor: "start", tip: "VRAM: 17.3 GiB · 80.9K tok/s · 46.7% KV" },
                  { x: gHyb.train_mem_gib, y: gHyb.train_ktps, color: "var(--c-ours-3)", ours: true, hero: true, label: gHyb.label, shortLabel: "DS-H 3:1 (PPL 18.51)", dx: 16, dy: 5, anchor: "start", tip: "VRAM: 17.0 GiB · 123.4K tok/s · PPL 18.51 · 10.5% KV" }
                ]
              }
            ]
          });
        } else {
          var synCols = [
            { label: "K32 8×", lowerBetter: false, digits: 1, unit: "%" },
            { label: "K256 4×", lowerBetter: false, digits: 1, unit: "%" },
            { label: "K256 8×", lowerBetter: false, digits: 1, unit: "%" },
            { label: "Scratch", lowerBetter: false, digits: 1, unit: "%" }
          ];
          var kvCell = function (v) { return v === null ? "Linear" : v; };
          mountHeatmap("#chart-pretrain", {
            title: "Zero-Shot 8× Super-Rank Extrapolation (3-Seed Mean: Recall % & KV)",
            legend: [
              { label: "Baseline", color: "var(--hm-base-hi)" },
              { label: "Ablation (κ≡0)", color: "var(--m-warn)", ablation: true },
              { label: "DS (Soft)", color: "var(--hm-ours-mid)" },
              { label: "DS (Hard Evict)", color: "var(--hm-ours-hi)" }
            ],
            cols: synCols,
            rows: rowsSyn.map(function (r) {
              return {
                label: r.label,
                ours: !!r.ours,
                ablation: !!r.ablation,
                isHero: r.id === "delta_softmax_hard",
                k256Pair: r.k256_8x_pair,
                recall: [r.k32_8x_acc, r.k256_4x_acc, r.k256_8x_avg, r.scratch_4x_acc],
                kept: [r.k32_8x_kept_pct, r.k256_4x_kept_pct, r.k256_8x_kept_pct, r.scratch_4x_kept_pct]
              };
            }),
            tableViews: [
              {
                label: "Recall % ↑",
                lowerBetter: false,
                rows: rowsSyn.map(function (r) {
                  return { label: r.label, ours: !!r.ours, cells: [r.k32_8x_acc, r.k256_4x_acc, r.k256_8x_avg, r.scratch_4x_acc] };
                })
              },
              {
                label: "Kept KV % ↓",
                lowerBetter: true,
                rows: rowsSyn.map(function (r) {
                  return { label: r.label, ours: !!r.ours, cells: [kvCell(r.k32_8x_kept_pct), kvCell(r.k256_4x_kept_pct), kvCell(r.k256_8x_kept_pct), kvCell(r.scratch_4x_kept_pct)] };
                })
              }
            ]
          });
        }
      }

      renderSuitePre("m345");
      var segPre = document.getElementById("pretrain-suite-seg");
      if (segPre) {
        segPre.querySelectorAll("button").forEach(function (btn) {
          btn.addEventListener("click", function () {
            var key = btn.getAttribute("data-suite");
            segPre.querySelectorAll("button").forEach(function (b) {
              var on = b === btn;
              b.classList.toggle("active", on);
              b.setAttribute("aria-pressed", String(on));
            });
            renderSuitePre(key);
          });
        });
      }
    });

  /* -----------------------------------------------------------------------
     5. Optional Video Walkthrough Slot Auto-Hydration (#video-walkthrough)
     ----------------------------------------------------------------------- */
  (function initVideoSlot() {
    var box = document.getElementById("video-walkthrough");
    if (!box) return;
    var url = (box.getAttribute("data-video-url") || "").trim();
    if (!url) return;
    var wrap = document.createElement("div");
    wrap.className = "p-video";
    wrap.style.marginBottom = "20px";
    if (/\.(mp4|webm|mov)(\?|$)/i.test(url)) {
      var v = document.createElement("video");
      v.src = url;
      v.controls = true;
      v.preload = "metadata";
      wrap.appendChild(v);
    } else {
      var f = document.createElement("iframe");
      f.src = url;
      f.allowFullscreen = true;
      f.loading = "lazy";
      f.title = "Delta-Softmax Walkthrough";
      wrap.appendChild(f);
    }
    box.removeAttribute("hidden");
    box.innerHTML = "";
    box.appendChild(wrap);
  })();
})();
