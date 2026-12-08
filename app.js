(function () {
  "use strict";
  var L = window.MDLogic;
  var RECIPES = L.loadRecipes(window.RECIPES);
  var KIND = { fast_food: "Fast food", cafe: "Café", food_court: "Food court", restaurant: "Restaurant" };
  var MENUS = window.MENUS, PRODUCTS = window.PRODUCTS;
  var $app = document.getElementById("app");
  var $title = document.getElementById("title");
  var $back = document.getElementById("backBtn");

  /* ---------- state ---------- */
  var KEY = "macroDinner.v1";
  var DEF = { mode: "meal", meal: { cal: "", p: "", c: "", f: "" }, daily: { cal: "", p: "", c: "", f: "" }, eaten: { cal: "", p: "", c: "", f: "" },
    plan: [], checked: {}, radiusMi: 10, tol: "normal", store: null, lastLoc: null, iosHintDismissed: false };
  var S = load();
  function load() { try { var o = JSON.parse(localStorage.getItem(KEY)); return Object.assign({}, DEF, o || {}); } catch (e) { return Object.assign({}, DEF); } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  var ui = { view: "home", flt: "all", q: "", shown: 15 };
  var imperial = true; // miles

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function toast(msg) { var t = document.getElementById("toast"); t.textContent = msg; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(function () { t.hidden = true; }, 2200); }
  function target() { return S.mode === "day" ? L.remaining(S.daily, S.eaten) : L.buildTarget(S.meal); }
  function tgt() { return target(); }
  function macroLine(t) { return L.eatOutGuide(t) || "no target set"; }

  /* ---------- navigation ---------- */
  function go(view, replace) {
    ui.view = view;
    var st = { v: view };
    if (replace) history.replaceState(st, ""); else history.pushState(st, "");
    render(); window.scrollTo(0, 0);
  }
  window.addEventListener("popstate", function (e) { ui.view = (e.state && e.state.v) || "home"; render(); });
  $back.addEventListener("click", function () { history.back(); });
  history.replaceState({ v: "home" }, "");

  /* ---------- render ---------- */
  function render() {
    $back.hidden = ui.view === "home";
    var titles = { home: "Macro Dinner", out: "Eat out", in: "Eat in", grocery: "Grocery list" };
    $title.textContent = titles[ui.view] || "Macro Dinner";
    var fn = { home: viewHome, out: viewOut, "in": viewIn, grocery: viewGrocery }[ui.view] || viewHome;
    fn();
  }

  /* ---------- HOME ---------- */
  var deferredInstall = null;
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); deferredInstall = e; if (ui.view === "home") render(); });
  function isStandalone() { return window.navigator.standalone || (window.matchMedia && matchMedia("(display-mode: standalone)").matches); }
  function isIOS() { return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1); }

  function fields(group, prefix) {
    var v = S[group];
    return '<div class="grid">' +
      [["cal", "Calories", "kcal"], ["p", "Protein", "g"], ["c", "Carbs", "g"], ["f", "Fat", "g"]].map(function (x) {
        return '<label class="f">' + x[1] + ' (' + x[2] + ')<input inputmode="decimal" type="number" min="0" data-g="' + group + '" data-k="' + x[0] + '" value="' + esc(v[x[0]]) + '" placeholder="' + (x[0] === "cal" ? "e.g. 650" : "e.g. 40") + '"></label>';
      }).join("") + "</div>";
  }

  function viewHome() {
    var h = "";
    if (!isStandalone()) {
      if (deferredInstall) h += '<div class="card row sp"><span><b>Install this app</b><br><span class="small mute">Add it to your home screen</span></span><button class="btn sm" data-act="install">Install</button></div>';
      else if (isIOS() && !S.iosHintDismissed) h += '<div class="card small"><b>Install on iPhone:</b> in Safari tap <b>Share</b> (square with arrow) → <b>Add to Home Screen</b>. <button class="linkbtn" data-act="dismissIos">Got it</button></div>';
    }
    h += '<div class="card"><h2>Your numbers</h2>' +
      '<div class="seg"><button data-act="mode" data-m="meal" class="' + (S.mode === "meal" ? "on" : "") + '">Dinner target</button><button data-act="mode" data-m="day" class="' + (S.mode === "day" ? "on" : "") + '">Daily − eaten so far</button></div>';
    if (S.mode === "meal") {
      h += '<p class="small mute" style="margin-top:0">Calories and/or macros for this meal. Leave any blank to ignore it. If you only enter macros, calories are calculated.</p>' + fields("meal");
    } else {
      h += '<h3 style="margin-top:0">Daily targets</h3>' + fields("daily") + '<h3>Eaten so far today</h3>' + fields("eaten") + '<div id="left" style="margin-top:12px"></div>';
    }
    h += '</div>';
    h += '<div class="choices"><button class="choice" data-act="goOut"><span class="em">🍽️</span><b>Eat out</b><span class="s">Nearby restaurants + macro-friendly orders</span></button>' +
      '<button class="choice" data-act="goIn"><span class="em">🥘</span><b>Eat in</b><span class="s">Dinner ideas + grocery list</span></button></div>';
    h += '<p class="small mute" style="text-align:center">Nutrition numbers in this app are estimates, not medical advice. Your entries are saved on this device only.</p>';
    $app.innerHTML = h;
    updateLeft();
  }
  function updateLeft() {
    var el = document.getElementById("left"); if (!el) return;
    var t = L.remaining(S.daily, S.eaten);
    if (!t.cal && !t.p && !t.c && !t.f) { el.innerHTML = '<span class="mute small">Enter your daily targets to see what\'s left for dinner.</span>'; return; }
    el.innerHTML = '<b>Left for dinner:</b><div class="macros"><div><b>' + (t.cal || "–") + '</b>kcal</div><div><b>' + (t.p || "–") + '</b>protein</div><div><b>' + (t.c || "–") + '</b>carbs</div><div><b>' + (t.f || "–") + '</b>fat</div></div>';
  }
  document.addEventListener("input", function (e) {
    var el = e.target; if (!el.dataset || !el.dataset.g) return;
    S[el.dataset.g][el.dataset.k] = el.value; save(); updateLeft();
  });

  function needTarget() { if (!L.hasTarget(tgt())) { toast("Enter calories or macros first"); return true; } return false; }

  /* ---------- helpers: places (restaurants / stores) ---------- */
  var P = { out: mk(), store: mk() };
  function mk() { return { status: "idle", places: [], loc: null, error: "", type: "all", cuisine: "all", shown: 25, manual: false }; }

  function getPos() {
    return new Promise(function (res, rej) {
      if (!navigator.geolocation) return rej({ code: 0, message: "Location isn't available on this device/browser." });
      navigator.geolocation.getCurrentPosition(function (p) { res({ lat: p.coords.latitude, lon: p.coords.longitude }); }, rej, { enableHighAccuracy: false, timeout: 12000, maximumAge: 300000 });
    });
  }
  function geoErr(e) {
    if (e && e.code === 1) return "Location permission was denied. You can allow it in your browser/phone settings, or just type a city or ZIP below.";
    if (e && e.code === 3) return "Finding your location timed out. Try again or type a city or ZIP below.";
    return (e && e.message) || "Couldn't get your location. Type a city or ZIP below.";
  }
  function fetchTimeout(url, opts, ms) {
    var ctl = new AbortController(); var t = setTimeout(function () { ctl.abort(); }, ms);
    return fetch(url, Object.assign({ signal: ctl.signal }, opts || {})).finally(function () { clearTimeout(t); });
  }
  function nominatimFallback(lat, lon, radius, kind) {
    var qs = L.nominatimQueries(lat, lon, radius, kind === "grocery" ? "grocery" : "restaurant");
    var out = [];
    return qs.reduce(function (p, url) {
      return p.then(function () { return new Promise(function (r) { setTimeout(r, out.length ? 1100 : 0); }); })
        .then(function () { return fetchTimeout(url, { headers: { "Accept": "application/json" } }, 15000); })
        .then(function (r) { if (!r.ok) throw new Error("Place search failed (" + r.status + ")"); return r.json(); })
        .then(function (j) { out.push(j); });
    }, Promise.resolve()).then(function () { return L.parseNominatim(out, lat, lon, radius, kind === "grocery" ? "grocery" : "restaurant"); });
  }
  function overpass(lat, lon, radius, kind) {
    var q = L.overpassQuery(lat, lon, radius, kind), i = 0, last;
    function next() {
      if (i >= L.OVERPASS_ENDPOINTS.length) {
        // all Overpass mirrors failed: fall back to a plain Nominatim search (fewer results, no guarantee of full coverage)
        return nominatimFallback(lat, lon, radius, kind).catch(function () { return Promise.reject(last || new Error("Map data service unavailable")); });
      }
      var ep = L.OVERPASS_ENDPOINTS[i++];
      return fetchTimeout(ep, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: "data=" + encodeURIComponent(q) }, 45000)
        .then(function (r) { if (!r.ok) throw new Error("Map service busy (" + r.status + ")"); return r.json(); })
        .then(function (j) { if (!j.elements) throw new Error((j.error || "Map service error")); return L.parseOverpass(j, lat, lon); })
        .catch(function (e) { last = e; return next(); });
    }
    return next();
  }
  function geocode(q) {
    var zip = /^\s*(\d{5})(-\d{4})?\s*$/.exec(q); // bare 5-digit ZIP -> US postal code (otherwise it matches other countries)
    var url = "https://nominatim.openstreetmap.org/search?format=json&limit=1&" + (zip ? "postalcode=" + zip[1] + "&countrycodes=us" : "q=" + encodeURIComponent(q));
    return fetchTimeout(url, { headers: { "Accept": "application/json" } }, 15000)
      .then(function (r) { if (!r.ok) throw new Error("Address lookup failed"); return r.json(); })
      .then(function (a) { if (!a.length) throw new Error("Couldn't find that place. Try a ZIP code or 'City, State'."); return { lat: parseFloat(a[0].lat), lon: parseFloat(a[0].lon), label: a[0].display_name.split(",").slice(0, 3).join(",") }; });
  }

  function refreshPlaces(kind) { if (kind === "out" && ui.view === "out") viewOut(); else if (kind === "store" && (ui.view === "grocery" || ui.view === "in")) renderStoreBox(); }

  function runSearch(kind, loc) {
    var st = P[kind]; st.status = "loading"; st.loc = loc; st.error = ""; st.shown = 25; refreshPlaces(kind);
    S.lastLoc = loc; save();
    var rad = L.milesToMeters(L.clampMiles(S.radiusMi));
    return overpass(loc.lat, loc.lon, rad, kind === "out" ? "restaurant" : "grocery").then(function (pl) {
      pl = pl.filter(function (x) { return kind === "out" ? (x.kind === "restaurant" || x.kind === "fast_food" || x.kind === "cafe" || x.kind === "food_court") : (x.kind === "supermarket" || x.kind === "greengrocer"); });
      st.places = pl; st.status = "done"; st.type = "all"; st.cuisine = "all";
      try { localStorage.setItem("macroDinner.cache." + kind, JSON.stringify({ t: Date.now(), loc: loc, radiusMi: S.radiusMi, places: pl.slice(0, 80) })); } catch (e) {}
    }).catch(function (e) {
      st.status = "error"; st.error = (navigator.onLine === false ? "You're offline. " : "") + (e && e.message ? e.message : "Couldn't load nearby places.");
    }).then(function () { refreshPlaces(kind); });
  }
  function useMyLocation(kind) {
    var st = P[kind]; st.status = "locating"; st.error = ""; refreshPlaces(kind);
    getPos().then(function (p) { p.label = "Your location"; return runSearch(kind, p); }).catch(function (e) {
      st.status = "needloc"; st.error = geoErr(e); st.manual = true; refreshPlaces(kind);
    });
  }
  function manualSearch(kind, q) {
    if (!q.trim()) { toast("Type a city or ZIP"); return; }
    var st = P[kind]; st.status = "locating"; st.error = ""; refreshPlaces(kind);
    geocode(q.trim()).then(function (loc) { return runSearch(kind, loc); }).catch(function (e) { st.status = "needloc"; st.error = e.message || "Lookup failed"; st.manual = true; refreshPlaces(kind); });
  }
  function locControls(kind) {
    var st = P[kind];
    var h = '<div class="row" style="gap:8px"><button class="btn" data-act="locate" data-kind="' + kind + '" style="flex:2">📍 ' + (st.status === "idle" ? "Use my location" : "Refresh near me") + '</button>' +
      '<label class="f" style="flex:1">Miles<input type="number" inputmode="decimal" min="' + L.MIN_RADIUS_MI + '" max="' + L.MAX_RADIUS_MI + '" step="1" data-act="radius" data-kind="' + kind + '" value="' + L.clampMiles(S.radiusMi) + '" aria-label="Search radius in miles" style="margin-top:2px;padding:12px 8px;text-align:center"></label></div>';
    if (st.manual || st.status === "needloc") {
      h += '<form data-act="manual" data-kind="' + kind + '" style="margin-top:10px"><label class="f">Or enter a city / ZIP<div class="row"><input name="q" type="text" placeholder="e.g. 10001 or Austin, TX" autocomplete="postal-code" enterkeyhint="search"><button class="btn sm" style="margin-top:4px">Search</button></div></label></form>';
    } else if (st.status !== "loading" && st.status !== "locating") {
      h += '<button class="linkbtn" data-act="showManual" data-kind="' + kind + '">Search a different city / ZIP</button>';
    }
    if (S.lastLoc && st.status === "idle") {
      h += '<button class="linkbtn" data-act="useLast" data-kind="' + kind + '" style="display:block">Use last location (' + esc(S.lastLoc.label || "saved") + ')</button>';
    }
    return h;
  }

  /* ---------- EAT OUT ---------- */
  function viewOut() {
    var st = P.out, t = tgt();
    var h = '<div class="card"><h2>Find restaurants nearby</h2>';
    if (L.hasTarget(t)) h += '<p class="mute small" style="margin-top:0">Your dinner target: <b>' + esc(macroLine(t)) + '</b></p>';
    h += locControls("out") + '<div class="small mute" style="margin:12px 0 6px">How close should meals be?</div>' + tolSeg() + '</div>';
    h += '<div class="note"><b>Published nutrition</b> = checked against the chain\'s official nutrition info. <b>Est.</b> = chain values compiled from published data but not re-checked. <b>Estimate</b> = local place, based on comparable dishes of that cuisine. A meal "fits" when calories are within ' + Math.round(L.TOL[S.tol || "normal"].cal * 100) + '% and each macro you entered is close.</div>';
    if (st.status === "locating") h += '<div class="card"><span class="spin"></span>Finding your location…</div>';
    if (st.status === "loading") h += '<div class="card"><span class="spin"></span>Searching nearby restaurants…</div>';
    if ((st.status === "needloc" || st.status === "error") && st.error) h += '<div class="card err">' + esc(st.error) + (st.status === "error" ? '<br><button class="linkbtn" data-act="retry" data-kind="out">Try again</button>' : "") + '</div>';
    if (st.status === "done") h += bestMatchesHtml() + '<h2 style="margin:18px 2px 8px">All nearby restaurants</h2>' + placesList("out");
    var keep = document.querySelector('form[data-act="manual"] input[name=q]'); var kv = keep ? keep.value : "";
    $app.innerHTML = h;
    var ni = document.querySelector('form[data-act="manual"] input[name=q]'); if (ni && kv) ni.value = kv;
  }
  function cuisineCounts(list) { var m = {}; list.forEach(function (p) { p.cuisine.forEach(function (c) { m[c] = (m[c] || 0) + 1; }); }); return Object.keys(m).sort(function (a, b) { return m[b] - m[a]; }).slice(0, 14); }
  function placesList(kind) {
    var st = P[kind], list = st.places;
    if (!list.length) return '<div class="card">No ' + (kind === "out" ? "restaurants" : "stores") + ' found within this radius. Try more miles or another place (map data is volunteer-maintained, so coverage varies).</div>';
    var h = "";
    var filt = list.filter(function (p) {
      if (kind === "out") { if (st.type !== "all" && p.kind !== st.type) return false; if (st.cuisine !== "all" && p.cuisine.indexOf(st.cuisine) < 0) return false; }
      return true;
    });
    if (kind === "out") {
      var cs = cuisineCounts(list);
      h += '<div class="chips">' + [["all", "All"], ["restaurant", "Sit-down"], ["fast_food", "Fast food"], ["cafe", "Cafés"], ["food_court", "Food courts"]].map(function (x) { return '<button class="chip ' + (st.type === x[0] ? "on" : "") + '" data-act="ptype" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join("") + '</div>';
      if (cs.length) h += '<div class="chips"><button class="chip ' + (st.cuisine === "all" ? "on" : "") + '" data-act="pcuisine" data-v="all">Any cuisine</button>' + cs.map(function (c) { return '<button class="chip ' + (st.cuisine === c ? "on" : "") + '" data-act="pcuisine" data-v="' + esc(c) + '">' + esc(L.prettyCuisine(c)) + '</button>'; }).join("") + '</div>';
    }
    h += '<p class="small mute">' + filt.length + ' found near ' + esc(st.loc.label || "you") + ', closest first. Data © OpenStreetMap contributors.</p>';
    filt.slice(0, st.shown).forEach(function (p) { h += placeCard(p, kind); });
    if (filt.length > st.shown) h += '<button class="btn alt" data-act="morePlaces" data-kind="' + kind + '">Show more</button>';
    return h;
  }
  function placeCard(p, kind) {
    var h = '<div class="card place"><div class="row sp"><span class="rname">' + esc(p.name) + '</span><span class="pill">' + L.fmtDist(p.dist, imperial) + '</span></div>';
    var meta = [];
    if (kind === "out") { meta.push(KIND[p.kind] || "Restaurant"); p.cuisine.slice(0, 3).forEach(function (c) { meta.push(L.prettyCuisine(c)); }); if (p.diet.vegan === "yes" || p.diet.vegan === "only") meta.push("Vegan options"); else if (p.diet.vegetarian === "yes" || p.diet.vegetarian === "only") meta.push("Vegetarian options"); }
    else meta.push(p.kind === "greengrocer" ? "Produce" : "Supermarket");
    h += '<div class="small mute">' + esc(meta.join(" · ")) + (p.addr ? " · " + esc(p.addr) : "") + '</div>';
    if (p.hours) h += '<div class="small mute">Hours: ' + esc(p.hours.length > 70 ? p.hours.slice(0, 70) + "…" : p.hours) + '</div>';
    h += '<div class="acts"><a class="btn sm" target="_blank" rel="noopener" href="' + (isIOS() ? L.appleMapsUrl(p) : L.googleMapsUrl(p)) + '">Open in ' + (isIOS() ? "Apple" : "Google") + ' Maps</a>' +
      '<a class="btn sm alt" target="_blank" rel="noopener" href="' + (isIOS() ? L.googleMapsUrl(p) : L.appleMapsUrl(p)) + '">' + (isIOS() ? "Google" : "Apple") + ' Maps</a>' +
      (p.phone ? '<a class="btn sm alt" href="tel:' + esc(p.phone.replace(/[^+\d]/g, "")) + '">Call</a>' : "") +
      (/^https?:\/\//.test(p.website) ? '<a class="btn sm alt" target="_blank" rel="noopener" href="' + esc(p.website) + '">Website</a>' : "") + '</div>';
    if (kind === "out") h += mealsForPlace(p);
    if (kind === "store") {
      var sb = L.storeBrandFor(p.name, PRODUCTS), picked = S.store && S.store.id === p.id;
      if (sb) h += '<div class="small" style="margin-top:6px">Store brand: <b>' + esc(sb.brand) + '</b></div>';
      h += '<button class="btn sm ' + (picked ? "" : "alt") + '" style="margin-top:8px" data-act="pickStore" data-id="' + esc(p.id) + '" data-name="' + esc(p.name) + '">' + (picked ? "✓ Shopping here" : "Shop here") + '</button>';
    }
    if (kind === "out") {
      var tp = L.tipsFor(p);
      h += '<details><summary>Ordering tips</summary><ul class="t">' + tp.tips.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + '</ul>' +
        '<p class="small mute">' + (tp.cuisineKnown ? "General tips for this cuisine type" : "General healthy-ordering tips") + '.' + (L.hasTarget(tgt()) ? " Aim for " + esc(macroLine(tgt())) + "." : "") + '</p></details>';
    }
    return h + "</div>";
  }


  function macroBox(m) { return '<div class="macros"><div><b>' + m.cal + '</b>kcal</div><div><b>' + m.p + 'g</b>protein</div><div><b>' + m.c + 'g</b>carbs</div><div><b>' + m.f + 'g</b>fat</div></div>'; }
  function badge(est, local) { return local ? '<span class="pill warn">Estimate</span>' : est ? '<span class="pill warn">Est.</span>' : '<span class="pill ok">Published nutrition</span>'; }
  function mapsBtn(p) { return '<a class="btn sm" target="_blank" rel="noopener" href="' + (isIOS() ? L.appleMapsUrl(p) : L.googleMapsUrl(p)) + '">Directions</a>'; }
  function localCuisineLabel(p) {
    var g = L.cuisineGuess(p);
    if (g.key === "default") return "typical American / diner-style";
    return "typical " + esc(L.prettyCuisine(g.key.replace("_", " "))) + (g.how === "name" ? " (guessed from name)" : "");
  }
  function tolSeg() {
    return '<div class="seg small-seg" role="group" aria-label="How close a meal must be">' + ["strict", "normal", "loose"].map(function (k) {
      return '<button data-act="tol" data-v="' + k + '" class="' + ((S.tol || "normal") === k ? "on" : "") + '">' + L.TOL[k].label + '</button>'; }).join("") + '</div>';
  }
  function bestMatchesHtml() {
    var t = tgt(), best = L.bestMatches(P.out.places, MENUS, t, { limit: 10, tol: S.tol });
    if (!best.length) return '<div class="card">No chain restaurants or places with a known cuisine nearby to match meals. Try more miles, or see the list below.</div>';
    var h = '<h2 class="sec">Best matches near you</h2>';
    best.forEach(function (b, i) {
      h += '<div class="card match"><div class="row sp" style="align-items:flex-start"><span class="rname">' + (i === 0 ? "⭐ " : "") + esc(b.meal.name) + '</span><span class="fitb' + (b.fits ? "" : " off") + '">' + b.pct + '%</span></div>' +
        '<div class="small" style="margin:4px 0 6px"><b>' + esc(b.chain ? b.chain.name : b.place.name) + '</b> · ' + L.fmtDist(b.place.dist, imperial) + (b.place.addr ? ' · ' + esc(b.place.addr) : '') + '</div>' +
        badge(b.est, b.local) + (b.local ? '<span class="small mute"> ' + localCuisineLabel(b.place) + '</span>' : '') +
        (b.nFits > 1 ? '<span class="small mute"> · ' + b.nFits + ' options fit here</span>' : '') + macroBox(b.meal) + mapsBtn(b.place) + '</div>';
    });
    return h;
  }
  function mealRow(x) {
    return '<div class="meal"><div class="row sp" style="align-items:flex-start"><span>' + esc(x.meal.name) + '</span><span class="fitb sm' + (x.fits ? "" : " off") + '">' + x.pct + '%</span></div><div class="small mute">' + x.meal.cal + ' kcal · P ' + x.meal.p + 'g · C ' + x.meal.c + 'g · F ' + x.meal.f + 'g</div></div>';
  }
  var SHOW_FIRST = 5, SHOW_CAP = 150;
  function mealsForPlace(p) {
    var t = tgt(), ev = L.placeOptions(p, MENUS, t, S.tol), open = P.out.expanded && P.out.expanded[p.id];
    var guess = ev.chain ? null : L.cuisineGuess(p);
    var title = ev.chain ? esc(ev.chain.name) : (ev.key === "default" ? "Typical American / diner-style meals" : "Typical " + esc(L.prettyCuisine(ev.key.replace("_", " "))) + " meals") + (guess && guess.how === "name" ? " (cuisine guessed from name)" : "");
    var h = '<div class="opts"><div class="row sp"><b class="small">' + title + '</b>' + badge(ev.est, ev.local) + '</div>';
    if (ev.fits.length) {
      h += '<div class="count">' + ev.fits.length + ' option' + (ev.fits.length > 1 ? "s" : "") + ' fit your target</div>';
      var list = open ? ev.fits.slice(0, SHOW_CAP) : ev.fits.slice(0, SHOW_FIRST);
      list.forEach(function (x) { h += mealRow(x); });
      if (open && ev.fits.length > SHOW_CAP) h += '<div class="small mute">Showing the best ' + SHOW_CAP + ' of ' + ev.fits.length + '.</div>';
      if (ev.fits.length > SHOW_FIRST) h += '<button class="linkbtn" data-act="expand" data-id="' + esc(p.id) + '">' + (open ? "Show fewer" : "Show all " + ev.fits.length + " options") + '</button>';
    } else {
      h += '<div class="count off">No options fit (' + L.TOL[S.tol || "normal"].label.toLowerCase() + '). Closest options:</div>';
      ev.closest.forEach(function (x) { h += mealRow(x); });
    }
    return h + '</div>';
  }
  function storeBrandLine() { var s = S.store && L.storeBrandFor(S.store.name, PRODUCTS); return s || null; }

  /* ---------- EAT IN ---------- */
  function inPlan(id) { return S.plan.filter(function (x) { return x.id === id; })[0]; }
  function viewIn() {
    var t = tgt();
    var ranked = L.rank(RECIPES, t, ui.flt, ui.q);
    var flts = [["all", "All"], ["quick", "≤30 min"], ["vegetarian", "Vegetarian"], ["chicken", "Chicken"], ["beef", "Beef"], ["seafood", "Seafood"], ["pork-turkey", "Pork / Turkey"]];
    var h = '<div class="card"><div class="small mute">Dinner target</div><b>' + esc(macroLine(t)) + '</b>' +
      '<p class="small mute" style="margin:6px 0 0">Ranked by closeness to your target. Each idea shows a suggested portion size that gets closest. Tap <b>Add to plan</b> on one or more dinners to build your grocery list.</p></div>';
    h += '<div class="note">Calories and macros are <b>estimates</b> for typical ingredients and brands. Actual values vary.</div>';
    h += '<div class="card" id="storeBox"></div>';
    h += '<input type="search" id="rq" placeholder="Search dinners or ingredients" value="' + esc(ui.q) + '" style="margin:0 0 10px">';
    h += '<div class="chips">' + flts.map(function (x) { return '<button class="chip ' + (ui.flt === x[0] ? "on" : "") + '" data-act="flt" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join("") + '</div>';
    if (!ranked.length) h += '<div class="card">No dinners match. Try clearing the search or filter.</div>';
    ranked.slice(0, ui.shown).forEach(function (x) { h += recipeCard(x.r, x.fit, t); });
    if (ranked.length > ui.shown) h += '<button class="btn alt" data-act="moreRecipes">Show more (' + (ranked.length - ui.shown) + ')</button>';
    if (S.plan.length) h += '<button class="btn fab" data-act="goGrocery">🛒 Grocery list (' + S.plan.length + ' dinner' + (S.plan.length > 1 ? "s" : "") + ')</button>';
    var q = document.getElementById("rq"), focus = q && document.activeElement === q;
    $app.innerHTML = h;
    renderStoreBox();
    var nq = document.getElementById("rq");
    if (focus && nq) { nq.focus(); nq.setSelectionRange(nq.value.length, nq.value.length); }
  }
  function pf(n) { return n === Math.round(n) ? String(n) : String(+n.toFixed(2)); }
  function recipeCard(r, fit, t) {
    var inP = inPlan(r.id), hasT = L.hasTarget(t);
    var h = '<div class="card"><div class="row sp"><span class="rname">' + esc(r.name) + '</span>' + (hasT ? '<span class="fit">' + fit.pct + '%</span>' : "") + '</div>';
    h += '<div class="small mute">⏱ ' + r.time + ' min · ' + r.tags.map(esc).join(" · ") + '</div>';
    h += '<div class="small" style="margin-top:6px">' + (hasT ? 'Suggested portion: <b>' + pf(fit.portion) + '×</b> serving' : 'Per 1 serving') + '</div>';
    var m = hasT ? fit : { cal: r.cal, p: r.p, c: r.c, f: r.f };
    h += '<div class="macros"><div><b>' + m.cal + '</b>kcal</div><div><b>' + m.p + 'g</b>protein</div><div><b>' + m.c + 'g</b>carbs</div><div><b>' + m.f + 'g</b>fat</div></div>';
    if (hasT && fit.portion !== 1) h += '<div class="small mute">1 serving = ' + r.cal + ' kcal · P' + r.p + ' C' + r.c + ' F' + r.f + '</div>';
    h += '<details><summary>Ingredients &amp; steps</summary><h3>Ingredients (1 serving)</h3><ul class="t">' + r.ingredients.map(function (i) { return "<li>" + esc(L.formatQty(i.qty, i.unit)) + " " + esc(i.name) + "</li>"; }).join("") + '</ul><h3>Steps</h3><ol>' + r.steps.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + '</ol></details>';
    h += '<button class="btn ' + (inP ? "alt" : "") + '" style="margin-top:10px" data-act="togglePlan" data-id="' + r.id + '" data-portion="' + fit.portion + '">' + (inP ? "✓ In plan (tap to remove)" : "Add to plan") + '</button></div>';
    return h;
  }

  /* ---------- GROCERY ---------- */
  function viewGrocery() {
    var h = "";
    if (!S.plan.length) {
      $app.innerHTML = '<div class="card">Your plan is empty. Pick dinners in <b>Eat in</b> to build a grocery list.</div><button class="btn" data-act="goIn">Browse dinner ideas</button>';
      return;
    }
    var groups = L.aggregate(S.plan, RECIPES);
    h += '<div class="card"><h2>Your dinners</h2>';
    S.plan.forEach(function (it) {
      var r = RECIPES.filter(function (x) { return x.id === it.id; })[0]; if (!r) return;
      h += '<div style="padding:8px 0;border-top:1px solid var(--line)"><div class="row sp"><span><b>' + esc(r.name) + '</b><div class="small mute">' + L.round5(r.cal * it.servings) + ' kcal · P' + Math.round(r.p * it.servings) + ' C' + Math.round(r.c * it.servings) + ' F' + Math.round(r.f * it.servings) + ' total</div></span>' +
        '<span class="step"><button data-act="serv" data-id="' + r.id + '" data-d="-0.5" aria-label="Fewer servings">−</button><span>' + pf(it.servings) + '</span><button data-act="serv" data-id="' + r.id + '" data-d="0.5" aria-label="More servings">+</button></span></div>' +
        '<button class="linkbtn" data-act="rm" data-id="' + r.id + '">Remove</button></div>';
    });
    h += '<p class="small mute" style="margin-bottom:0">Servings scale the list. Use 3 servings to cover three dinners or three people. Macros are estimates.</p></div>';
    h += '<div class="card" id="storeBox"></div>';
    var sbl = storeBrandLine();
    if (S.store) h += '<div class="note">Shopping at <b>' + esc(S.store.name) + '</b>.' + (sbl && sbl.own ? ' This store mostly sells its own brand, so look for the ' + esc(sbl.brand) + ' version of each item.' : sbl ? ' Store-brand options (' + esc(sbl.brand) + ') are listed under each item.' : '') + '</div>';
    var total = 0, done = 0; groups.forEach(function (g) { g.items.forEach(function (i) { total++; if (S.checked[i.key]) done++; }); });
    h += '<div class="row sp" style="margin:4px 2px 8px"><b>' + done + ' of ' + total + ' checked</b><span><button class="linkbtn" data-act="clearChecked">Reset checks</button></span></div>';
    h += '<div class="row" style="gap:8px;margin-bottom:12px"><button class="btn" data-act="share">Share / copy list</button></div>';
    groups.forEach(function (g) {
      h += '<div class="card"><h2>' + esc(g.title) + '</h2>';
      g.items.forEach(function (i) {
        var c = !!S.checked[i.key];
        h += '<label class="item ' + (c ? "done" : "") + '"><input type="checkbox" data-act="chk" data-key="' + esc(i.key) + '" ' + (c ? "checked" : "") + '><span class="nm">' + esc(i.name) + productHtml(i.name) + '</span><span class="q">' + esc(L.formatQty(i.qty, i.unit)) + '</span></label>';
      });
      h += '</div>';
    });
    $app.innerHTML = h;
    renderStoreBox();
  }
  function productHtml(name) {
    var pr = L.productFor(name, PRODUCTS), sb = storeBrandLine(), h = "";
    if (pr.brand) h += '<span class="brand">' + esc(pr.brand) + '</span>';
    if (sb && !pr.loose && !sb.own) h += '<span class="brand sb">Store brand: ' + esc(sb.brand) + '</span>';
    return h;
  }
  function renderStoreBox() {
    var box = document.getElementById("storeBox"); if (!box) return; var st = P.store;
    var h = '<h2>🛒 Grocery stores near you</h2>' + (S.store ? '<p class="small" style="margin-top:0">Shopping at <b>' + esc(S.store.name) + '</b></p>' : '<p class="small mute" style="margin-top:0">Find a store, then tap <b>Shop here</b> to see its store brand next to each item.</p>') + locControls("store");
    if (st.status === "locating") h += '<p><span class="spin"></span>Finding your location…</p>';
    if (st.status === "loading") h += '<p><span class="spin"></span>Searching nearby stores…</p>';
    if ((st.status === "needloc" || st.status === "error") && st.error) h += '<p class="err">' + esc(st.error) + '</p>';
    if (st.status === "done") h += placesList("store");
    var keep = box.querySelector('input[name=q]'); var kv = keep ? keep.value : "";
    box.innerHTML = h; var ni = box.querySelector('input[name=q]'); if (ni && kv) ni.value = kv;
  }
  function shareList() {
    var text = L.groceryText(L.aggregate(S.plan, RECIPES), S.checked, function (n) { return L.productFor(n, PRODUCTS).brand; });
    if (navigator.share) { navigator.share({ title: "Grocery list", text: text }).catch(function () {}); return; }
    copyText(text);
  }
  function copyText(text) {
    function fallback() { var ta = document.createElement("textarea"); ta.value = text; ta.style.position = "fixed"; ta.style.opacity = 0; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); toast("List copied"); } catch (e) { toast("Couldn't copy"); } ta.remove(); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { toast("List copied"); }, fallback); else fallback();
  }

  /* ---------- events ---------- */
  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-act]"); if (!el) return;
    var a = el.dataset.act, kind = el.dataset.kind;
    if (el.tagName === "FORM" || el.tagName === "SELECT" || (el.tagName === "INPUT" && el.type === "checkbox")) return;
    switch (a) {
      case "mode": S.mode = el.dataset.m; save(); viewHome(); break;
      case "install": if (deferredInstall) { deferredInstall.prompt(); deferredInstall = null; } break;
      case "dismissIos": S.iosHintDismissed = true; save(); viewHome(); break;
      case "goOut": if (needTarget()) return; go("out"); if (P.out.status === "idle") useMyLocation("out"); break;
      case "goIn": if (ui.view === "home" && needTarget()) return; ui.shown = 15; go("in"); break;
      case "goGrocery": go("grocery"); break;
      case "locate": useMyLocation(kind); break;
      case "useLast": runSearch(kind, S.lastLoc); break;
      case "retry": if (P[kind].loc) runSearch(kind, P[kind].loc); else useMyLocation(kind); break;
      case "showManual": P[kind].manual = true; refreshPlaces(kind); break;
      case "ptype": P.out.type = el.dataset.v; P.out.shown = 25; viewOut(); break;
      case "pcuisine": P.out.cuisine = el.dataset.v; P.out.shown = 25; viewOut(); break;
      case "morePlaces": P[kind].shown += 25; refreshPlaces(kind); break;
      case "flt": ui.flt = el.dataset.v; ui.shown = 15; viewIn(); break;
      case "moreRecipes": ui.shown += 15; viewIn(); break;
      case "togglePlan":
        var id = el.dataset.id;
        if (inPlan(id)) S.plan = S.plan.filter(function (x) { return x.id !== id; });
        else S.plan.push({ id: id, servings: parseFloat(el.dataset.portion) || 1 });
        save(); var y = window.scrollY; viewIn(); window.scrollTo(0, y); break;
      case "serv": var it = inPlan(el.dataset.id); if (it) { it.servings = Math.max(0.5, Math.round((it.servings + parseFloat(el.dataset.d)) * 100) / 100); save(); var y2 = window.scrollY; viewGrocery(); window.scrollTo(0, y2); } break;
      case "rm": S.plan = S.plan.filter(function (x) { return x.id !== el.dataset.id; }); save(); viewGrocery(); break;
      case "clearChecked": S.checked = {}; save(); viewGrocery(); break;
      case "share": shareList(); break;
      case "tol": S.tol = el.dataset.v; save(); var y4 = window.scrollY; viewOut(); window.scrollTo(0, y4); break;
      case "expand": P.out.expanded = P.out.expanded || {}; P.out.expanded[el.dataset.id] = !P.out.expanded[el.dataset.id]; var y5 = window.scrollY; viewOut(); window.scrollTo(0, y5); break;
      case "pickStore": S.store = (S.store && S.store.id === el.dataset.id) ? null : { id: el.dataset.id, name: el.dataset.name }; save(); var y3 = window.scrollY; render(); window.scrollTo(0, y3); break;
    }
  });
  document.addEventListener("change", function (e) {
    var el = e.target;
    if (el.dataset.act === "chk") { if (el.checked) S.checked[el.dataset.key] = 1; else delete S.checked[el.dataset.key]; save(); var y = window.scrollY; viewGrocery(); window.scrollTo(0, y); }
    if (el.dataset.act === "radius") { S.radiusMi = L.clampMiles(el.value); el.value = S.radiusMi; save(); toast("Search radius: " + S.radiusMi + " mi"); var st = P[el.dataset.kind]; if (st.loc && st.status === "done") runSearch(el.dataset.kind, st.loc); }
  });
  document.addEventListener("submit", function (e) {
    var f = e.target; if (f.dataset.act !== "manual") return; e.preventDefault();
    manualSearch(f.dataset.kind, f.elements.q.value);
  });
  document.addEventListener("input", function (e) { if (e.target.id === "rq") { ui.q = e.target.value; ui.shown = 15; viewIn(); } });

  /* ---------- online status + service worker ---------- */
  var $net = document.getElementById("net");
  function netUpd() { $net.hidden = navigator.onLine !== false; }
  window.addEventListener("online", netUpd); window.addEventListener("offline", netUpd); netUpd();
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
    window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js").catch(function () {}); });
  }
  window.__MD = { S: S, P: P, RECIPES: RECIPES };
  render();
})();
