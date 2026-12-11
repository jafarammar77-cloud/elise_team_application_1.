/*
 * Imagine live-edit overlay. Contract: docs/design-build/LIVE_EDIT.md section 5.
 *
 * Loaded inside an iframe by two hosts: the frontend injects it into design-page iframes, and
 * the generated app loads its byte-identical copy in development. It talks to the host page
 * only by postMessage ({source: "imagine-edit", type, ...}), trusts only messages whose source
 * is window.parent, draws only in its own fixed layer, and changes the page only to apply an
 * op the host asked for (or the text the user is typing). Plain text only: nothing here ever
 * writes HTML.
 *
 * Elements are identified by data-eid. Elements without one are not selectable. The shapes of a drawing carry
 * one too: a click selects the whole drawing first, a click inside a selected drawing (or a double click) the shape.
 */
(function () {
  "use strict";
  if (window.__imagineEdit) return;

  var VERSION = "1";
  var SRC = "imagine-edit";
  var ATTRS = ["href", "src", "alt", "title", "placeholder", "aria-label", "target", "rel"];
  var NON_TEXT = { INPUT: 1, TEXTAREA: 1, SELECT: 1, IMG: 1, SVG: 1, VIDEO: 1, AUDIO: 1, CANVAS: 1, IFRAME: 1, HR: 1, BR: 1 };
  var INK = "#0a0a0a"; // neutral on purpose: it must read on light AND dark pages, so it carries a white halo

  var enabled = false;
  var editable = true; // false: select and reference elements, never start editing their text (built-site screens)
  var selected = null; // the selected element
  var editing = null; // { el, before }
  var removed = {}; // op id -> { node, parent, next } for revert of delete
  var layer, hoverBox, selBox, chip;

  // ── plumbing ──────────────────────────────────────────────────────────────────────────────
  function post(msg) {
    msg.source = SRC;
    try {
      window.parent.postMessage(msg, "*");
    } catch (_) {}
  }
  function uid() {
    var a = new Uint8Array(9);
    (window.crypto || window.msCrypto).getRandomValues(a);
    var s = "";
    for (var i = 0; i < a.length; i++) s += (a[i] % 36).toString(36);
    return "op_" + s + Date.now().toString(36).slice(-4);
  }
  function esc(v) {
    return window.CSS && CSS.escape ? CSS.escape(v) : String(v).replace(/["\\]/g, "\\$&");
  }
  function byEid(eid) {
    return document.querySelectorAll('[data-eid="' + esc(eid) + '"]');
  }
  function inLayer(el) {
    return layer && layer.contains(el);
  }
  function eidTarget(node) {
    var el = node && node.nodeType === 1 ? node : node && node.parentElement;
    while (el && el !== document.documentElement) {
      if (inLayer(el)) return null;
      if (el.hasAttribute && el.hasAttribute("data-eid")) return el;
      el = el.parentElement;
    }
    return null;
  }
  // A drawing is selected whole first, as in a design tool; its shapes once it (or one of them) is selected.
  function drawingOf(el) {
    var svg = el && el.closest ? el.closest("svg") : null;
    return svg && svg !== el && svg.hasAttribute("data-eid") ? svg : null;
  }
  // A decoration that covers most of the frame (a background drawing positioned past the edges, an empty overlay) would
  // take every click meant for what lies under it; the element under it at the pointer is the one meant.
  function isCover(el) {
    if (!el || (el.textContent || "").trim()) return false;
    if (/^(IMG|VIDEO|PICTURE|CANVAS|INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(el.tagName)) return false; // content, never decoration
    var r = el.getBoundingClientRect();
    var area = Math.max(1, window.innerWidth * window.innerHeight);
    return r.width * r.height >= 0.5 * area;
  }
  function underPointer(node, x, y) {
    var el = eidTarget(node);
    if (!isCover(el) || typeof document.elementsFromPoint !== "function") return el;
    var stack = document.elementsFromPoint(x, y);
    for (var i = 0; i < stack.length; i++) {
      var cand = eidTarget(stack[i]);
      if (cand && cand !== el && !el.contains(cand) && !isCover(cand)) return cand;
    }
    return el;
  }
  function pick(node, deep, x, y) {
    var el = x === undefined ? eidTarget(node) : underPointer(node, x, y);
    var svg = drawingOf(el);
    if (!svg || deep || (selected && (selected === svg || svg.contains(selected)))) return el;
    return svg;
  }
  function isLeafText(el) {
    if (NON_TEXT[el.tagName] || el.closest("svg")) return false;
    if (el.children.length > 0) return false;
    return !!(el.textContent || "").trim();
  }
  function rectOf(el) {
    var r = el.getBoundingClientRect();
    return { x: r.left, y: r.top, width: r.width, height: r.height };
  }
  function info(el) {
    var attrs = {};
    ATTRS.forEach(function (n) {
      if (el.hasAttribute(n)) attrs[n] = el.getAttribute(n);
    });
    var cs = window.getComputedStyle(el);
    var leaf = isLeafText(el);
    return {
      type: "select",
      eid: el.getAttribute("data-eid"),
      tag: el.tagName.toLowerCase(),
      text: leaf ? el.textContent.trim() : null,
      editableText: leaf,
      classes: el.getAttribute("class") || "",
      attrs: attrs,
      rect: rectOf(el),
      instances: byEid(el.getAttribute("data-eid")).length,
      route: location.pathname,
      computed: { fontSize: cs.fontSize, fontWeight: cs.fontWeight, textAlign: cs.textAlign, color: cs.color, backgroundColor: cs.backgroundColor },
    };
  }

  // ── the drawing layer (never touches the page's own markup or styles) ────────────────────
  function box(solid) {
    var b = document.createElement("div");
    b.style.cssText =
      "position:fixed;pointer-events:none;box-sizing:border-box;display:none;border-radius:3px;border:" +
      (solid ? "2px solid " : "1px dashed ") + INK + ";" +
      (solid ? "box-shadow:0 0 0 1px rgba(255,255,255,.9),0 0 0 3px rgba(10,10,10,.12);" : "background:rgba(10,10,10,.04);box-shadow:0 0 0 1px rgba(255,255,255,.7);");
    return b;
  }
  function ensureLayer() {
    if (layer) return;
    layer = document.createElement("div");
    layer.id = "__imagine-edit-layer";
    layer.style.cssText = "position:fixed;left:0;top:0;width:0;height:0;z-index:2147483647;pointer-events:none;";
    hoverBox = box(false);
    selBox = box(true);
    chip = document.createElement("div");
    chip.style.cssText =
      "position:fixed;pointer-events:none;display:none;font:12px/1 system-ui,sans-serif;color:#fff;background:" + INK + ";padding:4px 8px;border-radius:999px;box-shadow:0 0 0 1px rgba(255,255,255,.85);white-space:nowrap;";
    layer.appendChild(hoverBox);
    layer.appendChild(selBox);
    layer.appendChild(chip);
    document.documentElement.appendChild(layer);
  }
  function place(b, el) {
    if (!el || !document.contains(el)) {
      b.style.display = "none";
      return;
    }
    var r = el.getBoundingClientRect();
    b.style.display = "block";
    b.style.left = r.left + "px";
    b.style.top = r.top + "px";
    b.style.width = r.width + "px";
    b.style.height = r.height + "px";
  }
  function paintSelected() {
    place(selBox, selected);
    if (selected && document.contains(selected)) {
      var r = selected.getBoundingClientRect();
      var name = selected.tagName.toLowerCase();
      if (chip.textContent !== name) chip.textContent = name; // only on change: it is a mutation
      chip.style.display = "block";
      chip.style.left = r.left + "px";
      chip.style.top = Math.max(0, r.top - 20) + "px";
    } else {
      chip.style.display = "none";
    }
  }
  var raf = 0;
  var lastRectKey = "";
  function schedulePaint() {
    if (raf) return;
    raf = requestAnimationFrame(function () {
      raf = 0;
      if (!enabled) return;
      paintSelected();
      if (selected && document.contains(selected)) {
        var rect = rectOf(selected);
        var key = [rect.x, rect.y, rect.width, rect.height].map(Math.round).join(",");
        if (key !== lastRectKey) {
          lastRectKey = key;
          post({ type: "rect", eid: selected.getAttribute("data-eid"), rect: rect });
        }
      }
    });
  }

  // ── selection and inline text editing ────────────────────────────────────────────────────
  function select(el) {
    selected = el;
    lastRectKey = "";
    ensureLayer();
    paintSelected();
    if (el) post(info(el));
    else post({ type: "deselect" });
  }

  function startEdit(el) {
    if (editing || !editable || !el || !isLeafText(el)) return;
    editing = { el: el, before: el.textContent.trim() };
    el.setAttribute("contenteditable", "plaintext-only");
    if (el.contentEditable !== "plaintext-only") el.setAttribute("contenteditable", "true");
    el.setAttribute("spellcheck", "false");
    el.focus();
    var sel = window.getSelection();
    var range = document.createRange();
    range.selectNodeContents(el);
    sel.removeAllRanges();
    sel.addRange(range);
  }
  function endEdit(commit) {
    if (!editing) return;
    var el = editing.el;
    var before = editing.before;
    editing = null;
    var after = (el.textContent || "").replace(/\s+/g, " ").trim();
    el.removeAttribute("contenteditable");
    el.removeAttribute("spellcheck");
    if (!commit || after === before) {
      if (!commit) el.textContent = before;
      return;
    }
    el.textContent = after;
    post({ type: "op", op: { id: uid(), eid: el.getAttribute("data-eid"), op: "text", before: before, text: after, instances: byEid(el.getAttribute("data-eid")).length } });
    schedulePaint();
  }

  // ── events ───────────────────────────────────────────────────────────────────────────────
  var SWALLOW = ["mousedown", "mouseup", "pointerdown", "pointerup", "touchstart", "touchend", "auxclick", "contextmenu", "submit", "dragstart"];
  function insideEdit(e) {
    return editing && editing.el.contains(e.target);
  }
  function stop(e) {
    e.preventDefault();
    e.stopPropagation();
    if (e.stopImmediatePropagation) e.stopImmediatePropagation();
  }
  function onSwallow(e) {
    if (!enabled || insideEdit(e)) return;
    if (e.type === "submit" || eidTarget(e.target)) stop(e);
  }
  function onClick(e) {
    if (!enabled || insideEdit(e)) return;
    if (editing) endEdit(true);
    var el = pick(e.target, false, e.clientX, e.clientY);
    stop(e);
    if (el) select(el);
  }
  function onDblClick(e) {
    if (!enabled || insideEdit(e)) return;
    var el = pick(e.target, true, e.clientX, e.clientY);
    if (!el) return;
    stop(e);
    if (el !== selected) select(el);
    startEdit(el);
  }
  function onMove(e) {
    if (!enabled || editing) return;
    ensureLayer();
    place(hoverBox, pick(e.target, false, e.clientX, e.clientY));
  }
  function onKey(e) {
    if (!enabled) return;
    if (editing) {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        endEdit(true);
      } else if (e.key === "Escape") {
        e.preventDefault();
        endEdit(false);
      }
      return;
    }
    if (e.key === "Enter" && selected && isLeafText(selected)) {
      e.preventDefault();
      startEdit(selected);
    } else if (e.key === "Escape" && selected) {
      select(null);
    }
  }
  // The pointer left the frame: no element is under it any more.
  function onLeave() {
    if (hoverBox) hoverBox.style.display = "none";
  }
  function onBlur(e) {
    if (editing && e.target === editing.el) endEdit(true);
  }
  function onPaste(e) {
    if (!editing || !editing.el.contains(e.target)) return;
    e.preventDefault();
    var t = (e.clipboardData && e.clipboardData.getData("text/plain")) || "";
    document.execCommand("insertText", false, t.replace(/\s+/g, " "));
  }

  function listen(on) {
    var m = on ? "addEventListener" : "removeEventListener";
    SWALLOW.forEach(function (t) {
      document[m](t, onSwallow, true);
    });
    document[m]("click", onClick, true);
    document[m]("dblclick", onDblClick, true);
    document[m]("mousemove", onMove, true);
    document.documentElement[m]("mouseleave", onLeave);
    window[m]("blur", onLeave);
    document[m]("keydown", onKey, true);
    document[m]("focusout", onBlur, true);
    document[m]("paste", onPaste, true);
    window[m]("scroll", schedulePaint, true);
    window[m]("resize", schedulePaint);
  }

  function enable(on) {
    if (on === enabled) return;
    enabled = on;
    listen(on);
    if (on) {
      ensureLayer();
      layer.style.display = "block";
    } else {
      endEdit(false);
      selected = null;
      if (layer) {
        layer.style.display = "none";
        hoverBox.style.display = selBox.style.display = chip.style.display = "none";
      }
    }
  }

  // ── applying ops the host sends (optimistic updates and undo) ────────────────────────────
  function classes(el, add, remove) {
    (remove || []).forEach(function (c) {
      el.classList.remove(c);
    });
    (add || []).forEach(function (c) {
      el.classList.add(c);
    });
  }
  function apply(op, undo) {
    if (op.op === "delete" && undo) {
      // The element is no longer in the document, so it cannot be found by its eid: put it back.
      var s = removed[op.id];
      if (s && s.parent && !document.contains(s.node)) s.parent.insertBefore(s.node, s.next);
      delete removed[op.id];
      schedulePaint();
      return;
    }
    var els = byEid(op.eid);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (op.op === "text") {
        if (isLeafText(el) || !el.children.length) el.textContent = undo ? op.before : op.text;
      } else if (op.op === "class") {
        undo ? classes(el, op.remove, op.add) : classes(el, op.add, op.remove);
      } else if (op.op === "attr") {
        var v = undo ? op.before : op.value;
        if (v === null || v === undefined) el.removeAttribute(op.name);
        else el.setAttribute(op.name, v);
      } else if (op.op === "delete") {
        removed[op.id] = { node: el, parent: el.parentNode, next: el.nextSibling };
        el.remove();
        if (selected === el) select(null);
      } else if (op.op === "move") {
        var dir = undo ? (op.dir === "up" ? "down" : "up") : op.dir;
        var sib = dir === "up" ? prevEl(el) : nextEl(el);
        if (sib) dir === "up" ? el.parentNode.insertBefore(el, sib) : el.parentNode.insertBefore(sib, el);
      }
    }
    schedulePaint();
  }
  function prevEl(el) {
    var s = el.previousElementSibling;
    return s && !inLayer(s) ? s : null;
  }
  function nextEl(el) {
    var s = el.nextElementSibling;
    return s && !inLayer(s) ? s : null;
  }

  window.addEventListener("message", function (e) {
    if (e.source !== window.parent) return;
    var d = e.data;
    if (!d || d.source !== SRC) return;
    if (d.type === "enable") {
      editable = d.editable !== false;
      if (!editable && editing) endEdit(false);
      enable(!!d.on);
    }
    else if (d.type === "select") {
      var el = d.eid ? byEid(d.eid)[0] : null;
      if (el) {
        el.scrollIntoView({ block: "nearest" });
        select(el);
      } else select(null);
    } else if (d.type === "apply" && Array.isArray(d.ops)) d.ops.forEach(function (o) { apply(o, false); });
    else if (d.type === "revert" && Array.isArray(d.ops)) d.ops.slice().reverse().forEach(function (o) { apply(o, true); });
  });

  // Keep the outline on the element when the page re-renders (HMR, client navigation).
  new MutationObserver(function (records) {
    if (records.some(function (r) { return !inLayer(r.target); })) sendStats();
    if (!enabled || !selected) return;
    // Our own layer changes are mutations too; reacting to them would loop.
    var foreign = records.some(function (r) { return !inLayer(r.target); });
    if (!foreign) return;
    if (!document.contains(selected)) {
      var eid = selected.getAttribute("data-eid");
      var again = eid && !editing ? byEid(eid)[0] : null;
      if (again) {
        selected = again;
        schedulePaint();
      } else {
        select(null);
      }
    } else schedulePaint();
  }).observe(document.documentElement, { childList: true, subtree: true });

  // Coverage: how many elements on this page carry a data-eid (so can be edited). The host compares
  // it with how many the approved design had for the same route and shows "N of M editable".
  // Sent when the count changes, after the page has stopped changing for a moment.
  var lastStats = -1;
  var lastHeight = -1;
  var statsTimer = 0;
  function sendStats() {
    clearTimeout(statsTimer);
    statsTimer = setTimeout(function () {
      var n = document.querySelectorAll("[data-eid]").length;
      // The document's real height, so the host can size a site frame on its canvas to the whole page. Rounded, and only
      // re-sent when it moves by a few pixels.
      var h = Math.max(document.documentElement.scrollHeight || 0, document.body ? document.body.scrollHeight : 0);
      if (n !== lastStats || Math.abs(h - lastHeight) > 8) {
        lastStats = n;
        lastHeight = h;
        post({ type: "stats", route: location.pathname, total: n, height: Math.round(h) });
      }
    }, 400);
  }
  if (typeof ResizeObserver === "function") {
    try { new ResizeObserver(sendStats).observe(document.documentElement); } catch (e) { /* no observer: stats still go out on route changes */ }
  }
  function announceRoute() {
    post({ type: "route", route: location.pathname });
    sendStats();
  }
  ["pushState", "replaceState"].forEach(function (k) {
    var orig = history[k];
    history[k] = function () {
      var r = orig.apply(this, arguments);
      setTimeout(announceRoute, 0);
      return r;
    };
  });
  window.addEventListener("popstate", announceRoute);

  window.__imagineEdit = { version: VERSION };
  post({ type: "ready", version: VERSION, route: location.pathname });
  sendStats();
})();
