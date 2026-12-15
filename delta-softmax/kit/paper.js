/* =========================================================================
   Paper Showcase Kit — Minimal Runtime (Zero dependencies, pure vanilla JS)
   1. Day / Night theme sync (shared key 'pg-web-theme' with guo-ping.com)
   2. EN / ZH bilingual switch ('pg-web-lang' + URL ?lang=zh|en override)
   3. Sticky nav sliding ink underline + section scroll-spy
   4. 4.4% cursor porcelain sheen on .p-card / .kpi-box
   5. Declarative [data-codebox] tabs + 1-click clipboard copy
   6. PaperKit.mountChart(el, spec): SVG grouped-bar & line charts + hover
      tooltip + auto-synced 3-line academic <details> table
   ========================================================================= */
(function () {
  var root = document.documentElement;
  var NS = "http://www.w3.org/2000/svg";

  // 1. Theme (shared with guo-ping.com)
  function applyTheme(t) {
    root.setAttribute("data-theme", t);
    var btn = document.getElementById("theme-toggle");
    if (btn) {
      var night = t === "night";
      btn.textContent = night ? "☀" : "☾";
      btn.title = night ? "Porcelain Day" : "Soft Mineral Night";
    }
  }
  var savedTheme = "day";
  try {
    savedTheme = localStorage.getItem("pg-web-theme") || root.getAttribute("data-theme") || "day";
  } catch (e) {}
  applyTheme(savedTheme === "night" ? "night" : "day");

  var themeBtn = document.getElementById("theme-toggle");
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "night" ? "day" : "night";
      try { localStorage.setItem("pg-web-theme", next); } catch (e) {}
      applyTheme(next);
      window.dispatchEvent(new CustomEvent("paperkit:theme", { detail: next }));
    });
  }

  // 2. Bilingual Switch (?lang=zh|en overrides localStorage)
  function detectInitialLang() {
    try {
      var q = new URLSearchParams(window.location.search).get("lang");
      if (q === "zh" || q === "en") return q;
      var s = localStorage.getItem("pg-web-lang");
      if (s === "zh" || s === "en") return s;
    } catch (e) {}
    return root.getAttribute("data-blog-lang") === "zh" ? "zh" : "en";
  }

  function applyLang(lang) {
    var l = lang === "zh" ? "zh" : "en";
    root.setAttribute("data-blog-lang", l);
    var btns = document.querySelectorAll("[data-set-lang]");
    for (var i = 0; i < btns.length; i++) {
      var active = btns[i].getAttribute("data-set-lang") === l;
      btns[i].classList.toggle("active", active);
      btns[i].setAttribute("aria-pressed", String(active));
    }
    window.dispatchEvent(new CustomEvent("paperkit:lang", { detail: l }));
  }
  applyLang(detectInitialLang());

  document.addEventListener("click", function (e) {
    var btn = e.target.closest && e.target.closest("[data-set-lang]");
    if (!btn) return;
    var next = btn.getAttribute("data-set-lang");
    try { localStorage.setItem("pg-web-lang", next); } catch (err) {}
    applyLang(next);
  });

  // 3. Topbar Sliding Ink + Scroll-Spy
  var nav = document.querySelector(".folio-nav");
  var ink = nav ? nav.querySelector(".folio-ink") : null;
  var navLinks = nav ? Array.prototype.slice.call(nav.querySelectorAll("a[href^='#']")) : [];
  var activeLink = nav ? nav.querySelector("a.active") || navLinks[0] : null;

  function moveInk(el) {
    if (!nav || !ink || !el) return;
    var nr = nav.getBoundingClientRect();
    var er = el.getBoundingClientRect();
    if (!er.width) return;
    ink.style.width = Math.round(er.width) + "px";
    ink.style.transform = "translateX(" + Math.round(er.left - nr.left + nav.scrollLeft) + "px)";
    ink.style.opacity = "1";
    nav.setAttribute("data-ready", "1");
  }

  function setActiveNav(el) {
    if (!el) return;
    activeLink = el;
    navLinks.forEach(function (a) { a.classList.toggle("active", a === el); });
    moveInk(el);
  }

  if (nav && navLinks.length) {
    setActiveNav(activeLink);
    navLinks.forEach(function (a) {
      a.addEventListener("mouseenter", function () { moveInk(a); });
    });
    nav.addEventListener("mouseleave", function () { moveInk(activeLink); });
    window.addEventListener("resize", function () { moveInk(activeLink); });
    window.addEventListener("paperkit:lang", function () { setTimeout(function () { moveInk(activeLink); }, 20); });

    if ("IntersectionObserver" in window) {
      var spy = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (ent) {
            if (!ent.isIntersecting) return;
            var hit = navLinks.find(function (a) { return a.getAttribute("href") === "#" + ent.target.id; });
            if (hit) setActiveNav(hit);
          });
        },
        { rootMargin: "-35% 0px -55% 0px" }
      );
      navLinks.forEach(function (a) {
        var sec = document.getElementById(a.getAttribute("href").slice(1));
        if (sec) spy.observe(sec);
      });
    }
  }

  // 4. Porcelain Cursor Sheen
  document.addEventListener(
    "pointermove",
    function (e) {
      var card = e.target && e.target.closest && e.target.closest(".p-card, .kpi-box");
      if (!card) return;
      var r = card.getBoundingClientRect();
      card.classList.add("has-spot");
      card.style.setProperty("--mx", e.clientX - r.left + "px");
      card.style.setProperty("--my", e.clientY - r.top + "px");
    },
    { passive: true }
  );

  // 5. Clipboard + Declarative Codeboxes ([data-codebox])
  function copyText(text, btn) {
    var done = function (ok) {
      if (!btn) return;
      var prev = btn.getAttribute("data-orig") || btn.textContent;
      btn.setAttribute("data-orig", prev);
      btn.textContent = ok ? "Copied ✓" : "Failed";
      btn.classList.toggle("is-copied", ok);
      clearTimeout(btn._t);
      btn._t = setTimeout(function () {
        btn.textContent = prev;
        btn.classList.remove("is-copied");
      }, 1600);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
    } else {
      try {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.left = "-9999px";
        document.body.appendChild(ta);
        ta.select();
        done(document.execCommand("copy"));
        document.body.removeChild(ta);
      } catch (e) { done(false); }
    }
  }

  document.querySelectorAll("[data-codebox]").forEach(function (box) {
    var tabs = box.querySelectorAll("[data-tab]");
    var panes = box.querySelectorAll("[data-pane]");
    var copyBtn = box.querySelector("[data-copy]");
    tabs.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-tab");
        tabs.forEach(function (t) {
          var on = t === btn;
          t.classList.toggle("active", on);
          t.setAttribute("aria-pressed", String(on));
        });
        panes.forEach(function (p) {
          if (p.getAttribute("data-pane") === id) p.removeAttribute("hidden");
          else p.setAttribute("hidden", "");
        });
      });
    });
    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        var visible = box.querySelector("pre:not([hidden])") || box.querySelector("pre");
        if (visible) copyText(visible.textContent.trim(), copyBtn);
      });
    }
  });

  // 6. Declarative SVG Chart + Auto-Synced Three-Line Table
  var PALETTE = {
    ours: "var(--m-accent)",
    teal: "var(--m-teal)",
    ok: "var(--m-ok)",
    warn: "var(--m-warn)",
    urgent: "var(--m-urgent)",
    muted: "var(--m-muted)"
  };

  function svgEl(tag, attrs, parent) {
    var node = document.createElementNS(NS, tag);
    for (var k in attrs) if (attrs[k] !== undefined) node.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(node);
    return node;
  }

  function fmtNum(v, digits) {
    return typeof v === "number" ? v.toFixed(digits === undefined ? 1 : digits) : String(v);
  }

  function mountChart(container, spec) {
    if (typeof container === "string") container = document.querySelector(container);
    if (!container || !spec) return;

    var metrics = spec.metrics || [{ id: "default", label: spec.title || "" }];
    var curMetric = metrics[0];
    var digits = spec.digits === undefined ? 1 : spec.digits;

    container.classList.add("p-card", "p-chart-card");
    container.innerHTML = "";

    // Toolbar: Title + optional Metric Segmented Control
    var bar = document.createElement("div");
    bar.className = "p-toolbar";
    var titleEl = document.createElement("h3");
    titleEl.className = "p-chart-title";
    bar.appendChild(titleEl);

    if (metrics.length > 1) {
      var seg = document.createElement("div");
      seg.className = "p-seg";
      metrics.forEach(function (m, idx) {
        var b = document.createElement("button");
        b.type = "button";
        b.textContent = m.label;
        b.setAttribute("aria-pressed", String(idx === 0));
        b.addEventListener("click", function () {
          curMetric = m;
          Array.prototype.forEach.call(seg.children, function (c) {
            c.setAttribute("aria-pressed", String(c === b));
          });
          render();
        });
        seg.appendChild(b);
      });
      bar.appendChild(seg);
    }
    container.appendChild(bar);

    // Legend
    var legend = document.createElement("div");
    legend.className = "p-legend";
    (spec.series || []).forEach(function (s) {
      var item = document.createElement("span");
      item.className = "p-legend-item";
      var sw = document.createElement("i");
      sw.className = "p-swatch";
      sw.style.background = PALETTE[s.color] || s.color || (s.ours ? PALETTE.ours : PALETTE.muted);
      item.appendChild(sw);
      item.appendChild(document.createTextNode(s.label));
      legend.appendChild(item);
    });
    container.appendChild(legend);

    var svg = svgEl("svg", { class: "p-chart-svg", viewBox: "0 0 680 280", role: "img" }, container);
    var tip = document.createElement("div");
    tip.className = "p-tip";
    container.appendChild(tip);

    // Auto-synced collapsible 3-line data table
    var det = document.createElement("details");
    det.className = "p-raw-table";
    var sum = document.createElement("summary");
    sum.innerHTML = '<span data-lang="en">View exact table</span><span data-lang="zh">查看精确数据表</span>';
    det.appendChild(sum);
    var tw = document.createElement("div");
    tw.className = "table-wrap";
    var tbl = document.createElement("table");
    tbl.className = "monograph-table";
    tw.appendChild(tbl);
    det.appendChild(tw);
    container.appendChild(det);

    function showTip(ev, html) {
      tip.innerHTML = html;
      var r = container.getBoundingClientRect();
      var left = Math.min(r.width - 190, Math.max(8, ev.clientX - r.left + 12));
      var top = Math.max(8, ev.clientY - r.top - 64);
      tip.style.left = left + "px";
      tip.style.top = top + "px";
      tip.classList.add("on");
    }

    function render() {
      svg.innerHTML = "";
      var mId = curMetric.id;
      var d = curMetric.digits === undefined ? digits : curMetric.digits;
      var unit = curMetric.unit !== undefined ? curMetric.unit : (spec.unit || "");
      titleEl.textContent = curMetric.title || spec.title || "";

      var W = 680, H = 280, P = { l: 52, r: 18, t: 18, b: 236 };
      var series = spec.series || [];
      var cats = spec.categories || [];

      // Gather Y domain
      var vals = [];
      series.forEach(function (s) {
        var arr = Array.isArray(s.values) ? s.values : s.values[mId] || [];
        arr.forEach(function (v) { if (typeof v === "number") vals.push(v); });
      });
      var lo = curMetric.min !== undefined ? curMetric.min : (spec.min !== undefined ? spec.min : (spec.type === "bar" ? 0 : Math.min.apply(null, vals)));
      var hi = curMetric.max !== undefined ? curMetric.max : (spec.max !== undefined ? spec.max : Math.max.apply(null, vals) * 1.08);
      if (!(hi > lo)) { lo = 0; hi = 1; }
      var Y = function (v) { return P.b - ((v - lo) / (hi - lo)) * (P.b - P.t); };

      // Horizontal hairlines
      var ticks = 4;
      for (var t = 0; t <= ticks; t++) {
        var tv = lo + ((hi - lo) * t) / ticks;
        var ty = Y(tv);
        svgEl("line", { x1: P.l, x2: W - P.r, y1: ty, y2: ty, stroke: "var(--m-border)" }, svg);
        var lbl = svgEl("text", { x: P.l - 8, y: ty + 4, "text-anchor": "end", fill: "var(--m-muted)", "font-size": 11, "font-family": "var(--m-font-mono)" }, svg);
        lbl.textContent = fmtNum(tv, hi - lo >= 20 ? 0 : d);
      }

      if (spec.type === "line") {
        var X = function (i) { return cats.length <= 1 ? P.l : P.l + (i / (cats.length - 1)) * (W - P.l - P.r); };
        cats.forEach(function (c, i) {
          var tx = svgEl("text", { x: X(i), y: P.b + 20, "text-anchor": "middle", fill: "var(--m-muted)", "font-size": 11.5, "font-family": "var(--m-font-mono)" }, svg);
          tx.textContent = c;
        });

        series.forEach(function (s) {
          var arr = Array.isArray(s.values) ? s.values : s.values[mId] || [];
          var col = PALETTE[s.color] || s.color || (s.ours ? PALETTE.ours : PALETTE.muted);
          var path = "";
          arr.forEach(function (v, i) {
            if (typeof v !== "number") return;
            path += (path ? "L" : "M") + X(i).toFixed(1) + " " + Y(v).toFixed(1);
          });
          svgEl("path", {
            d: path,
            fill: "none",
            stroke: col,
            "stroke-width": s.ours ? 2.4 : 1.7,
            "stroke-dasharray": s.dashed ? "5 4" : undefined
          }, svg);
          arr.forEach(function (v, i) {
            if (typeof v !== "number") return;
            svgEl("circle", {
              cx: X(i), cy: Y(v), r: s.ours ? 3.8 : 2.8,
              fill: s.ours ? "var(--m-surface)" : col,
              stroke: col, "stroke-width": s.ours ? 2 : 1
            }, svg);
          });
        });

        // Column hover targets
        cats.forEach(function (c, i) {
          var colW = (W - P.l - P.r) / Math.max(1, cats.length - 1);
          var hit = svgEl("rect", { x: X(i) - colW / 2, y: P.t, width: colW, height: P.b - P.t, fill: "transparent" }, svg);
          hit.addEventListener("pointermove", function (ev) {
            var lines = ["<b>" + c + "</b>"];
            series.forEach(function (s) {
              var arr = Array.isArray(s.values) ? s.values : s.values[mId] || [];
              if (arr[i] != null) lines.push(s.label + ": <b>" + (typeof arr[i] === "number" ? fmtNum(arr[i], d) + unit : String(arr[i])) + "</b>");
            });
            showTip(ev, lines.join("<br>"));
          });
          hit.addEventListener("pointerleave", function () { tip.classList.remove("on"); });
        });
      } else {
        // Grouped Bar Chart (default)
        var gw = (W - P.l - P.r) / Math.max(1, cats.length);
        var bgap = cats.length === 1 ? 14 : 4;
        var maxBw = cats.length === 1 ? 56 : 38;
        var bw = Math.min(maxBw, (gw * 0.72 - Math.max(0, series.length - 1) * bgap) / Math.max(1, series.length));
        var maxChars = 0;
        series.forEach(function (s) {
          var arr = Array.isArray(s.values) ? s.values : s.values[mId] || [];
          arr.forEach(function (v) {
            if (typeof v === "number") maxChars = Math.max(maxChars, fmtNum(v, d).length);
          });
        });
        var showVals = spec.showBarValues !== undefined
          ? !!spec.showBarValues
          : (bw + bgap >= maxChars * 6.8 + 8);

        cats.forEach(function (c, ci) {
          var cx = P.l + gw * (ci + 0.5);
          var startX = cx - (series.length * bw + (series.length - 1) * bgap) / 2;

          series.forEach(function (s, si) {
            var arr = Array.isArray(s.values) ? s.values : s.values[mId] || [];
            var v = arr[ci];
            if (typeof v !== "number") return;
            var col = PALETTE[s.color] || s.color || (s.ours ? PALETTE.ours : PALETTE.muted);
            var x = startX + si * (bw + bgap);
            var y = Y(v);
            svgEl("rect", {
              x: x, y: y, width: bw, height: Math.max(1, P.b - y), rx: 3,
              fill: col, "fill-opacity": s.ours ? "0.92" : "0.35"
            }, svg);
            if (showVals) {
              var vt = svgEl("text", {
                x: x + bw / 2, y: y - 5, "text-anchor": "middle",
                fill: s.ours ? "var(--m-accent)" : "var(--m-muted)",
                "font-size": 11, "font-weight": s.ours ? 700 : 500, "font-family": "var(--m-font-mono)"
              }, svg);
              vt.textContent = fmtNum(v, d);
            }
          });

          var ct = svgEl("text", { x: cx, y: P.b + 20, "text-anchor": "middle", fill: "var(--m-fg)", "font-size": 12.5, "font-weight": 600 }, svg);
          ct.textContent = c;

          // Auto delta label when 2 series (Baseline -> Ours)
          if (series.length === 2) {
            var a0 = (Array.isArray(series[0].values) ? series[0].values : series[0].values[mId] || [])[ci];
            var a1 = (Array.isArray(series[1].values) ? series[1].values : series[1].values[mId] || [])[ci];
            if (typeof a0 === "number" && typeof a1 === "number") {
              var diff = a1 - a0;
              var dt = svgEl("text", { x: cx, y: P.b + 36, "text-anchor": "middle", fill: "var(--m-ok)", "font-size": 11, "font-weight": 700, "font-family": "var(--m-font-mono)" }, svg);
              dt.textContent = (diff >= 0 ? "+" : "") + fmtNum(diff, d) + unit;
            }
          }

          var hit = svgEl("rect", { x: cx - gw / 2, y: P.t, width: gw, height: P.b - P.t, fill: "transparent" }, svg);
          hit.addEventListener("pointermove", function (ev) {
            var lines = ["<b>" + c + "</b>"];
            series.forEach(function (s) {
              var arr = Array.isArray(s.values) ? s.values : s.values[mId] || [];
              if (arr[ci] != null) lines.push(s.label + ": <b>" + (typeof arr[ci] === "number" ? fmtNum(arr[ci], d) + unit : String(arr[ci])) + "</b>");
            });
            showTip(ev, lines.join("<br>"));
          });
          hit.addEventListener("pointerleave", function () { tip.classList.remove("on"); });
        });
      }

      // Sync 3-line academic HTML table from identical data
      var thead = "<thead><tr><th>Method / Series</th>" +
        cats.map(function (c) { return '<th class="num">' + c + "</th>"; }).join("") +
        "</tr></thead>";
      var lowerBetter = !!(curMetric.lowerBetter || spec.lowerBetter);
      var bestPerCol = cats.map(function (_, ci) {
        var colVals = series.map(function (s) {
          var arr = Array.isArray(s.values) ? s.values : s.values[mId] || [];
          return arr[ci];
        }).filter(function (v) { return typeof v === "number"; });
        return lowerBetter ? Math.min.apply(null, colVals) : Math.max.apply(null, colVals);
      });
      var tbody = "<tbody>" + series.map(function (s) {
        var arr = Array.isArray(s.values) ? s.values : s.values[mId] || [];
        var cells = cats.map(function (_, ci) {
          var v = arr[ci];
          var isBest = typeof v === "number" && Math.abs(v - bestPerCol[ci]) < 1e-9;
          var cellText = v == null ? "—" : (typeof v === "number" ? fmtNum(v, d) + unit : String(v));
          return '<td class="num' + (isBest ? " best" : "") + '">' + cellText + "</td>";
        }).join("");
        return "<tr" + (s.ours ? ' class="ours"' : "") + "><td>" + s.label + "</td>" + cells + "</tr>";
      }).join("") + "</tbody>";
      tbl.innerHTML = thead + tbody;
    }

    render();
    return { refresh: render };
  }

  window.PaperKit = {
    mountChart: mountChart,
    copyText: copyText,
    applyLang: applyLang,
    applyTheme: applyTheme
  };
})();
