(function () {
  "use strict";

  // ---------- state ----------
  const state = {
    dayId: null,
    showRoute: load("showRoute", false),
    alt: load("alt", {}), // { "dec-30": "A" }
  };
  function load(k, d) { try { const v = localStorage.getItem("nycmap:" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem("nycmap:" + k, JSON.stringify(v)); } catch (e) { /* ignore */ } }

  // ---------- helpers ----------
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

  function resolveStops(day) {
    let n = 0;
    return day.stops.map((s, i) => {
      if (s.noPin) return { idx: i, noPin: true, name: s.name, time: s.time, notes: s.notes };
      let src = s, altInfo = null;
      if (s.alternatives) {
        const key = state.alt[day.id] || s.alternatives.default;
        src = s.alternatives.options[key];
        altInfo = { label: s.alternatives.label, keys: Object.keys(s.alternatives.options), current: key, options: s.alternatives.options };
      }
      const isHome = src.place === "home";
      const p = isHome ? HOME : PLACES[src.place];
      return {
        idx: i, isHome, place: src.place, name: p.name, addr: p.addr, lat: p.lat, lon: p.lon,
        time: src.time, notes: src.notes, optional: !!src.optional, alt: altInfo,
        label: isHome ? "H" : String(++n),
      };
    });
  }

  // Google Maps wants a searchable string. Home is just its address.
  const gq = (s) => (s.isHome ? HOME.addr : s.name + ", " + s.addr);
  const travelmodeFor = (day) => (day.mode === "transit" ? "transit" : "driving");

  function dirUrl(from, to, mode) {
    const p = new URLSearchParams({ api: "1", origin: gq(from), destination: gq(to) });
    if (mode) p.set("travelmode", mode);
    return "https://www.google.com/maps/dir/?" + p.toString();
  }
  function dayUrl(day, pins) {
    if (pins.length < 2) return null;
    const p = new URLSearchParams({ api: "1", origin: gq(pins[0]), destination: gq(pins[pins.length - 1]) });
    const mids = pins.slice(1, -1).map(gq);
    if (mids.length) p.set("waypoints", mids.join("|"));
    if (day.mode === "driving") p.set("travelmode", "driving"); // no multi-stop transit in Google Maps
    return { url: "https://www.google.com/maps/dir/?" + p.toString(), waypoints: mids.length };
  }
  const prevPin = (pins, s) => { const i = pins.indexOf(s); return i > 0 ? pins[i - 1] : null; };
  const dirLabel = (day) => (day.mode === "transit" ? "Transit from " : "Directions from ");
  const shortName = (s) => (s.isHome ? "Home" : s.name);

  // ---------- map ----------
  const map = L.map("map", { zoomControl: true, tap: true });
  // CARTO Voyager now needs a free key (https://carto.com/basemaps/apikey/);
  // without one it serves "API KEY REQUIRED" watermarked tiles. Set the key in
  // data.js (CARTO_KEY); until then fall back to standard OpenStreetMap tiles.
  const OSM_ATTR = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
  if (typeof CARTO_KEY === "string" && CARTO_KEY) {
    L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png?key=" + encodeURIComponent(CARTO_KEY), {
      subdomains: "abcd",
      maxZoom: 20,
      attribution: OSM_ATTR + ' &copy; <a href="https://carto.com/attributions">CARTO</a>',
    }).addTo(map);
  } else {
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: OSM_ATTR }).addTo(map);
  }
  map.setView([40.75, -73.95], 11);

  const layer = L.layerGroup().addTo(map);
  let routeLine = null;
  let markerFor = new Map(); // stop -> marker

  function badgeHtml(s) {
    const cls = s.isHome ? "home" : s.optional ? "optional" : "";
    return '<div class="badge ' + cls + '">' + esc(s.label) + "</div>";
  }
  function icon(s) {
    return L.divIcon({ className: "pin-icon", html: badgeHtml(s), iconSize: [30, 30], iconAnchor: [15, 15], popupAnchor: [0, -14] });
  }

  function popupHtml(day, pins, visits) {
    // visits: one or more stops at this marker (home can appear several times a day)
    const s0 = visits[0];
    let h = '<div class="pop-name">' + esc(s0.name) + (s0.optional ? '<span class="tag">Optional</span>' : "") + "</div>";
    visits.forEach((s) => {
      if (s.time) h += '<div class="pop-time">' + esc(s.time) + "</div>";
      if (s.notes) h += '<div class="pop-notes">' + esc(s.notes) + "</div>";
    });
    h += '<div class="pop-addr">' + esc(s0.addr) + "</div>";
    const links = visits.map((s) => { const p = prevPin(pins, s); return p ? '<div><a href="' + esc(dirUrl(p, s, travelmodeFor(day))) + '" target="_blank" rel="noopener">' + esc(dirLabel(day) + shortName(p)) + "</a></div>" : ""; }).join("");
    if (links) h += '<div class="pop-links">' + links + "</div>";
    return h;
  }

  function drawMap(day, stops) {
    layer.clearLayers();
    markerFor = new Map();
    routeLine = null;
    const pins = stops.filter((s) => !s.noPin);

    // group home visits into one marker
    const groups = [];
    const homeGroup = [];
    pins.forEach((s) => { if (s.isHome) homeGroup.push(s); else groups.push([s]); });
    if (homeGroup.length) groups.unshift(homeGroup);

    groups.forEach((visits) => {
      const s = visits[0];
      const m = L.marker([s.lat, s.lon], { icon: icon(s), title: s.name, keyboard: true, zIndexOffset: s.isHome ? -100 : 0 })
        .bindPopup(popupHtml(day, pins, visits), { maxWidth: 280 });
      m.addTo(layer);
      visits.forEach((v) => markerFor.set(v, m));
    });

    if (pins.length >= 2) {
      routeLine = L.polyline(pins.map((s) => [s.lat, s.lon]), { color: "#b3261e", weight: 3, opacity: 0.8, dashArray: "6 8" });
      if (state.showRoute) routeLine.addTo(layer);
    }

    const pts = pins.map((s) => [s.lat, s.lon]);
    if (pts.length === 1) map.setView(pts[0], 15);
    else if (pts.length) map.fitBounds(L.latLngBounds(pts), { padding: [40, 40], maxZoom: 16 });
    return pins;
  }

  // ---------- panel ----------
  function renderPanel(day, stops, pins) {
    const panel = document.getElementById("panel");
    panel.innerHTML = "";

    const head = el("div", "day-head");
    head.appendChild(el("h2", null, esc(day.dow + " " + day.date + " — " + day.title)));
    head.appendChild(el("div", "meta", esc(day.transport)));
    if (day.dayNotes && day.dayNotes.length) {
      const ul = el("ul", "day-notes");
      day.dayNotes.forEach((n) => ul.appendChild(el("li", null, esc(n))));
      head.appendChild(ul);
    }
    panel.appendChild(head);

    const du = dayUrl(day, pins);
    const controls = el("div", "controls");
    if (du) {
      const a = el("a", "btn", "Open day in Google Maps");
      a.href = du.url; a.target = "_blank"; a.rel = "noopener";
      controls.appendChild(a);
    }
    if (pins.length >= 2) {
      const lab = el("label", "toggle");
      const cb = el("input"); cb.type = "checkbox"; cb.checked = state.showRoute;
      cb.addEventListener("change", () => {
        state.showRoute = cb.checked; save("showRoute", state.showRoute);
        if (!routeLine) return;
        if (state.showRoute) routeLine.addTo(layer); else layer.removeLayer(routeLine);
      });
      lab.appendChild(cb); lab.appendChild(document.createTextNode("Show route line"));
      controls.appendChild(lab);
    }
    panel.appendChild(controls);
    if (du && day.mode !== "driving") {
      panel.appendChild(el("p", "hint", "Google Maps can’t plan multi-stop transit, so this link opens the stops without a travel mode. Use each stop’s own transit link below."));
    }
    if (du && du.waypoints > 3) {
      panel.appendChild(el("p", "hint", "This day has " + du.waypoints + " waypoints. A phone browser may keep only the first 3; the Google Maps app supports more."));
    }

    const ol = el("ol", "stops");
    stops.forEach((s) => {
      const li = el("li", "stop" + (s.noPin ? " nopin" : ""));
      if (s.noPin) {
        li.appendChild(el("div", "badge note", "•"));
        const b = el("div", "body");
        b.appendChild(el("div", "name", esc(s.name) + '<span class="tag" style="color:var(--muted);border-color:var(--muted)">No pin</span>'));
        if (s.time) b.appendChild(el("div", "time", esc(s.time)));
        if (s.notes) b.appendChild(el("div", "notes", esc(s.notes)));
        li.appendChild(b); ol.appendChild(li); return;
      }
      li.appendChild(el("div", "badge " + (s.isHome ? "home" : s.optional ? "optional" : ""), esc(s.label)));
      const b = el("div", "body");
      b.appendChild(el("div", "name", esc(s.name) + (s.optional ? '<span class="tag">Optional</span>' : "")));
      if (s.time) b.appendChild(el("div", "time", esc(s.time)));
      if (s.notes) b.appendChild(el("div", "notes", esc(s.notes)));

      if (s.alt) {
        const seg = el("div", "seg"); seg.setAttribute("role", "group"); seg.setAttribute("aria-label", s.alt.label);
        s.alt.keys.forEach((k) => {
          const opt = s.alt.options[k]; const pl = PLACES[opt.place];
          const btn = el("button", null, esc(k + ": " + pl.name));
          btn.type = "button"; btn.setAttribute("aria-pressed", String(k === s.alt.current));
          btn.addEventListener("click", (e) => { e.stopPropagation(); state.alt[day.id] = k; save("alt", state.alt); showDay(day.id, false); });
          seg.appendChild(btn);
        });
        b.appendChild(seg);
      }

      const p = prevPin(pins, s);
      if (p) {
        const links = el("div", "links");
        const a = el("a", null, esc(dirLabel(day) + shortName(p)));
        a.href = dirUrl(p, s, travelmodeFor(day)); a.target = "_blank"; a.rel = "noopener";
        a.addEventListener("click", (e) => e.stopPropagation());
        links.appendChild(a); b.appendChild(links);
      }
      li.appendChild(b);
      li.tabIndex = 0;
      const focus = () => {
        const m = markerFor.get(s); if (!m) return;
        if (window.matchMedia("(max-width: 860px)").matches) document.getElementById("map").scrollIntoView({ behavior: "smooth", block: "start" });
        map.flyTo(m.getLatLng(), Math.max(map.getZoom(), 16), { duration: 0.6 });
        setTimeout(() => m.openPopup(), 650);
      };
      li.addEventListener("click", focus);
      li.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); focus(); } });
      ol.appendChild(li);
    });
    panel.appendChild(ol);
  }

  // ---------- tabs + routing ----------
  const tabs = document.getElementById("tabs");
  DAYS.forEach((d) => {
    const b = el("button", "tab", esc(d.dow + " " + d.date) + "<small>" + esc(d.title) + "</small>");
    b.type = "button"; b.setAttribute("role", "tab"); b.dataset.day = d.id;
    b.addEventListener("click", () => { if (location.hash !== "#" + d.id) location.hash = d.id; else showDay(d.id, true); });
    tabs.appendChild(b);
  });

  function showDay(id, fromNav) {
    const day = DAYS.find((d) => d.id === id) || DAYS[0];
    state.dayId = day.id;
    tabs.querySelectorAll(".tab").forEach((t) => {
      const on = t.dataset.day === day.id;
      t.setAttribute("aria-selected", String(on));
      if (on && fromNav) t.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
    });
    map.closePopup();
    const stops = resolveStops(day);
    const pins = drawMap(day, stops);
    renderPanel(day, stops, pins);
    document.title = day.date + " · NYC Trip Map";
  }

  function defaultDay() {
    // During the trip, open today's tab; otherwise the first day.
    const now = new Date();
    const mon = ["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"][now.getMonth()];
    const id = mon + "-" + now.getDate();
    return DAYS.some((d) => d.id === id) ? id : DAYS[0].id;
  }

  window.addEventListener("hashchange", () => showDay(location.hash.slice(1), true));
  showDay(location.hash.slice(1) || defaultDay(), true);
})();
