/* Pure logic (works in browser and Node). */
(function (root) {
  var L = {};
  var SECTIONS = { P:"Produce", M:"Meat & Seafood", D:"Dairy & Eggs", G:"Grains, Bread & Pasta", C:"Canned & Pantry", S:"Spices, Oils & Sauces", F:"Frozen" };
  var SECTION_ORDER = ["P","M","D","G","C","F","S"];
  L.SECTIONS = SECTIONS; L.SECTION_ORDER = SECTION_ORDER;

  L.round5 = function (n) { return Math.round(n / 5) * 5; };
  L.calcCalories = function (p, c, f) { return Math.round(4 * (p || 0) + 4 * (c || 0) + 9 * (f || 0)); };

  /* Turn raw dataset into usable recipe objects. */
  L.loadRecipes = function (raw) {
    return raw.map(function (r) {
      return Object.assign({}, r, {
        cal: L.round5(L.calcCalories(r.p, r.c, r.f)),
        ingredients: r.ing.map(function (s) {
          var a = s.split("|");
          return { name: a[0], qty: parseFloat(a[1]), unit: a[2], sec: a[3] };
        })
      });
    });
  };

  var num = function (v) { var n = parseFloat(v); return isFinite(n) && n > 0 ? n : null; };

  /* Normalise user inputs -> target {cal,p,c,f}; cal derived from macros if blank. */
  L.buildTarget = function (inp) {
    var t = { cal: num(inp.cal), p: num(inp.p), c: num(inp.c), f: num(inp.f) };
    if (!t.cal && t.p && t.c && t.f) t.cal = L.calcCalories(t.p, t.c, t.f);
    return t;
  };
  /* Daily target minus already eaten -> what's left for dinner (never below 0). */
  L.remaining = function (daily, eaten) {
    var out = {};
    ["cal","p","c","f"].forEach(function (k) {
      var d = num(daily[k]); var e = parseFloat(eaten[k]) || 0;
      out[k] = d ? Math.max(0, Math.round(d - e)) : null;
      if (out[k] === 0) out[k] = null;
    });
    return out;
  };
  L.hasTarget = function (t) { return !!(t.cal || t.p || t.c || t.f); };

  var WEIGHTS = { cal: 2, p: 1.5, c: 1, f: 1 };
  var PORTIONS = [0.5, 0.75, 1, 1.25, 1.5, 2];

  /* Deviation (0 = perfect) of a recipe at a given portion vs target. */
  L.deviation = function (r, t, portion) {
    var sum = 0, w = 0;
    ["cal","p","c","f"].forEach(function (k) {
      if (!t[k]) return;
      var val = r[k] * portion;
      var denom = Math.max(t[k], k === "cal" ? 200 : 10);
      sum += WEIGHTS[k] * Math.min(2, Math.abs(val - t[k]) / denom);
      w += WEIGHTS[k];
    });
    return w ? sum / w : 0;
  };

  L.fit = function (r, t) {
    var best = null;
    PORTIONS.forEach(function (pt) {
      var d = L.deviation(r, t, pt) + 0.02 * Math.abs(pt - 1);
      if (!best || d < best.score) best = { portion: pt, score: d, dev: L.deviation(r, t, pt) };
    });
    var cal = r.cal * best.portion;
    return {
      portion: best.portion, score: best.score,
      pct: Math.max(0, Math.round(100 - best.dev * 100)),
      cal: L.round5(cal), p: Math.round(r.p * best.portion), c: Math.round(r.c * best.portion), f: Math.round(r.f * best.portion)
    };
  };

  /* Filters: all | quick | vegetarian | chicken | beef | seafood | pork-turkey */
  L.matchesFilter = function (r, flt) {
    if (!flt || flt === "all") return true;
    var tg = r.tags;
    if (flt === "quick") return r.time <= 30;
    if (flt === "vegetarian") return tg.indexOf("vegetarian") >= 0;
    if (flt === "chicken") return tg.indexOf("chicken") >= 0;
    if (flt === "beef") return tg.indexOf("beef") >= 0;
    if (flt === "seafood") return tg.indexOf("seafood") >= 0 || tg.indexOf("fish") >= 0;
    if (flt === "pork-turkey") return tg.indexOf("pork") >= 0 || tg.indexOf("turkey") >= 0;
    return true;
  };

  L.rank = function (recipes, target, flt, query) {
    var q = (query || "").trim().toLowerCase();
    return recipes.filter(function (r) {
      if (!L.matchesFilter(r, flt)) return false;
      if (q && (r.name + " " + r.ingredients.map(function (i) { return i.name; }).join(" ")).toLowerCase().indexOf(q) < 0) return false;
      return true;
    }).map(function (r) { return { r: r, fit: L.fit(r, target) }; })
      .sort(function (a, b) { return a.fit.score - b.fit.score; });
  };

  /* ---- Grocery ---- */
  L.aggregate = function (plan, recipes) {
    var byId = {}; recipes.forEach(function (r) { byId[r.id] = r; });
    var map = {};
    plan.forEach(function (it) {
      var r = byId[it.id]; if (!r) return;
      r.ingredients.forEach(function (ing) {
        var key = (ing.name + "|" + ing.unit).toLowerCase();
        if (!map[key]) map[key] = { key: key, name: ing.name, unit: ing.unit, sec: ing.sec, qty: 0, from: [] };
        map[key].qty += ing.qty * it.servings;
        if (map[key].from.indexOf(r.name) < 0) map[key].from.push(r.name);
      });
    });
    var groups = {};
    Object.keys(map).forEach(function (k) { (groups[map[k].sec] = groups[map[k].sec] || []).push(map[k]); });
    return SECTION_ORDER.filter(function (s) { return groups[s]; }).map(function (s) {
      return { sec: s, title: SECTIONS[s], items: groups[s].sort(function (a, b) { return a.name.localeCompare(b.name); }) };
    });
  };

  var FRACS = [[0,""],[0.25,"¼"],[0.33,"⅓"],[0.5,"½"],[0.67,"⅔"],[0.75,"¾"],[1,""]];
  function fmtNum(n) {
    var whole = Math.floor(n + 1e-9), frac = n - whole;
    var best = FRACS[0], bd = 9;
    FRACS.forEach(function (f) { var d = Math.abs(f[0] - frac); if (d < bd) { bd = d; best = f; } });
    if (best[0] === 1) { whole += 1; best = FRACS[0]; }
    if (whole === 0 && !best[1]) return "¼";
    return (whole ? String(whole) : "") + best[1];
  }
  var PLURAL = { each: "", clove: "cloves", slice: "slices", leaf: "leaves", link: "links", spear: "spears", stalk: "stalks", can: "cans" };
  /* Human quantity text, e.g. "1½ lb", "3 cloves". Whole-ish items are rounded up (you buy whole things). */
  L.formatQty = function (qty, unit) {
    var q = qty, u = unit;
    if (u === "oz" && q >= 16) { var lb = Math.floor(q / 16), oz = Math.round(q - lb * 16); if (oz === 16) { lb++; oz = 0; } return lb + " lb" + (oz ? " " + oz + " oz" : ""); }
    if (u === "each") { q = Math.ceil(q - 0.05); return String(q); }
    if (["clove","slice","leaf","link","spear","stalk"].indexOf(u) >= 0) {
      q = Math.ceil(q - 0.05); return q + " " + (q === 1 ? u : PLURAL[u]);
    }
    if (u === "can") { return fmtNum(q) + " " + (q > 1 ? "cans" : "can"); }
    return fmtNum(q) + " " + u;
  };

  L.groceryText = function (groups, checkedMap, brandFn) {
    var out = ["Grocery list"];
    groups.forEach(function (g) {
      var items = g.items.filter(function (i) { return !(checkedMap && checkedMap[i.key]); });
      if (!items.length) return;
      out.push("", g.title.toUpperCase());
      items.forEach(function (i) { var b = brandFn && brandFn(i.name); out.push("☐ " + i.name + " — " + L.formatQty(i.qty, i.unit) + (b ? " (" + b + ")" : "")); });
    });
    return out.join("\n");
  };

  /* ---- Geo / Overpass ---- */
  L.haversine = function (lat1, lon1, lat2, lon2) {
    var R = 6371000, toR = Math.PI / 180;
    var dLat = (lat2 - lat1) * toR, dLon = (lon2 - lon1) * toR;
    var a = Math.sin(dLat/2)*Math.sin(dLat/2) + Math.cos(lat1*toR)*Math.cos(lat2*toR)*Math.sin(dLon/2)*Math.sin(dLon/2);
    return 2 * R * Math.asin(Math.sqrt(a));
  };
  L.fmtDist = function (m, imperial) {
    if (imperial !== false) { var mi = m / 1609.344; return mi < 0.1 ? Math.round(m * 3.281 / 10) * 10 + " ft" : mi.toFixed(mi < 10 ? 1 : 0) + " mi"; }
    return m < 1000 ? Math.round(m / 10) * 10 + " m" : (m / 1000).toFixed(1) + " km";
  };
  /* Every named place across the FULL typed radius, fetched in distance rings (0-2, 2-5, 5-10, 10-25, 25-50 mi)
     with a per-ring cap. Overpass output isn't sorted by distance, so one big capped query could drop nearby
     places; rings keep nearby places complete (nearest ring allows up to 700) and still include far "hole in
     the wall" places. Includes restaurants, fast food, cafés and food courts; nodes, ways, relations. */
  L.EAT_AMENITIES = "restaurant|fast_food|cafe|food_court";
  L.overpassQuery = function (lat, lon, radius, kind) {
    var g = kind === "grocery";
    var ll = lat.toFixed(5) + "," + lon.toFixed(5);
    var f = g ? '["shop"~"^(supermarket|greengrocer)$"]' : '["amenity"~"^(' + L.EAT_AMENITIES + ')$"]';
    var R = Math.round(radius), q = '[out:json][timeout:90];', prev = 0;
    var bounds = [3219, 8047, 16093, 40234, 80467];
    for (var i = 0; i < bounds.length; i++) {
      var b = Math.min(bounds[i], R);
      var sel = function (r) { return 'nwr' + f + '["name"](around:' + r + ',' + ll + ')'; };
      q += (prev === 0 ? sel(b) : '(' + sel(b) + ';-' + sel(prev) + ';)') + ';out center tags ' + (prev === 0 ? (g ? 200 : 1500) : (g ? 100 : 500)) + ';';
      prev = b; if (b >= R) break;
    }
    return q;
  };
  L.MAX_RADIUS_MI = 50; L.MIN_RADIUS_MI = 1; L.DEFAULT_RADIUS_MI = 10;
  L.clampMiles = function (v) { var n = parseFloat(v); if (!isFinite(n)) n = L.DEFAULT_RADIUS_MI; return Math.min(L.MAX_RADIUS_MI, Math.max(L.MIN_RADIUS_MI, Math.round(n * 10) / 10)); };
  L.milesToMeters = function (mi) { return mi * 1609.344; };

  /* ---- Chain matching + meal ranking ---- */
  L.norm = function (s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/['’`.]/g, "").replace(/&/g, " ").replace(/[^a-z0-9]+/g, " ").replace(/\s+/g, " ").trim();
  };
  L.matchChain = function (place, chains) {
    var names = [place.brand, place.name].filter(Boolean).map(L.norm);
    for (var i = 0; i < chains.length; i++) {
      var a = chains[i].a;
      for (var j = 0; j < a.length; j++) {
        var al = L.norm(a[j]);
        for (var k = 0; k < names.length; k++) if (names[k] === al || names[k].indexOf(al + " ") === 0) return chains[i];
      }
    }
    return null;
  };
  function toMeal(it) { return { name: it[0], main: it[0], cal: it[1], p: it[2], c: it[3], f: it[4] }; }
  function add(name, parts) { var m = { name: name, cal: 0, p: 0, c: 0, f: 0 }; parts.forEach(function (x) { m.cal += x[1]; m.p += x[2]; m.c += x[3]; m.f += x[4]; }); m.p = Math.round(m.p); m.c = Math.round(m.c); m.f = Math.round(m.f); return m; }
  /* Build-your-own: cartesian product of option groups (an option with an empty name = "none"). */
  L.buildOptions = function (build) {
    var out = [];
    (function rec(gi, picked) {
      if (gi === build.groups.length) {
        var base = picked[0][0], rest = picked.slice(1).map(function (x) { return x[0]; }).filter(Boolean);
        var m = add(base + (rest.length ? ": " + rest.join(", ") : ""), picked); m.main = m.name; m.build = true; out.push(m); return;
      }
      build.groups[gi].forEach(function (o) { rec(gi + 1, picked.concat([o])); });
    })(0, []);
    return out;
  };
  /* Every orderable option for a chain: each main, main + 1 side, main + 2 different sides,
     two-entree plates (chain.plates) and build-your-own combinations (chain.build). Cached. */
  L.chainOptions = function (chain) {
    if (chain._opts) return chain._opts;
    var items = chain.items || [], mains = items.filter(function (i) { return i[5] !== "s"; }), sides = items.filter(function (i) { return i[5] === "s"; });
    var out = [];
    mains.forEach(function (m) {
      if (!chain.sideRequired) out.push(toMeal(m));
      sides.forEach(function (s, si) {
        var a = add(m[0] + " + " + s[0], [m, s]); a.main = m[0]; out.push(a);
        if (!chain.plates) sides.slice(si + 1).forEach(function (s2) { var b = add(m[0] + " + " + s[0] + " + " + s2[0], [m, s, s2]); b.main = m[0]; out.push(b); });
      });
    });
    if (chain.plates) mains.forEach(function (m, mi) { mains.slice(mi + 1).forEach(function (m2) { sides.forEach(function (s) {
      var a = add("Plate: " + m[0] + " + " + m2[0] + " + " + s[0], [m, m2, s]); a.main = a.name; out.push(a); }); }); });
    if (chain.pairs) mains.forEach(function (m, mi) { mains.slice(mi).forEach(function (m2) {
      if (m === m2 && /^\d/.test(m[0])) return;
      var a = add(m[0] === m2[0] ? "2× " + m[0] : m[0] + " + " + m2[0], [m, m2]); a.main = a.name; out.push(a); }); });
    if (chain.build) out = out.concat(L.buildOptions(chain.build));
    chain._opts = out; return out;
  };
  L.cuisineOptions = function (meals) { return meals.map(toMeal); };
  L.mealOptions = function (items) { return L.chainOptions({ items: items }); };

  /* "Fits" rule. Calories within ±cal%; protein no less than target−pLo and no more than target+pHi;
     carbs and fat within ±max(cfMin g, cf%). Only the numbers the user entered are checked. */
  L.TOL = {
    strict: { label: "Strict", cal: 0.10, pLo: 0.10, pHi: 0.30, cf: 0.15, cfMin: 6 },
    normal: { label: "Normal", cal: 0.15, pLo: 0.15, pHi: 0.50, cf: 0.25, cfMin: 10 },
    loose:  { label: "Loose",  cal: 0.25, pLo: 0.25, pHi: 0.80, cf: 0.40, cfMin: 15 }
  };
  L.fits = function (m, t, tolKey) {
    var T = L.TOL[tolKey] || L.TOL.normal;
    if (t.cal && Math.abs(m.cal - t.cal) > t.cal * T.cal) return false;
    if (t.p && (m.p < t.p - Math.max(4, t.p * T.pLo) || m.p > t.p + Math.max(10, t.p * T.pHi))) return false;
    if (t.c && Math.abs(m.c - t.c) > Math.max(T.cfMin, t.c * T.cf)) return false;
    if (t.f && Math.abs(m.f - t.f) > Math.max(T.cfMin, t.f * T.cf)) return false;
    return L.hasTarget(t);
  };
  /* Score + filter a list of candidate meals. Returns {fits:[...], closest:[...], all:[...]} sorted by fit. */
  L.evaluate = function (cands, t, tolKey) {
    var seen = {}, all = cands.map(function (m) {
      var d = L.deviation(m, t, 1); return { meal: m, score: d, pct: Math.max(0, Math.round(100 - d * 100)), fits: L.fits(m, t, tolKey) };
    }).sort(function (a, b) { return a.score - b.score; }).filter(function (x) { if (seen[x.meal.name]) return false; seen[x.meal.name] = 1; return true; });
    var fits = all.filter(function (x) { return x.fits; });
    return { fits: fits, closest: fits.length ? [] : all.slice(0, 3), all: all };
  };
  L.topMeals = function (items, t, n) { return L.evaluate(L.mealOptions(items), t).all.slice(0, n || 3); };
  /* Cuisine for estimates: OSM cuisine tags, then keywords in the name, else "default"
     (generic American / diner-style). Always an Estimate. */
  /* ordered: specific cuisines before generic words like grill/kitchen */
  L.NAME_CUISINES = [
    ["pizza", ["pizza", "pizzeria", "pies"]], ["thai", ["thai"]], ["sushi", ["sushi", "poke", "omakase"]], ["japanese", ["japanese", "hibachi", "teriyaki", "izakaya", "ramen"]],
    ["vietnamese", ["pho", "vietnamese", "banh mi"]], ["korean", ["korean", "seoul", "bibimbap"]],
    ["chinese", ["chinese", "wok", "dumpling", "szechuan", "sichuan", "hunan", "chow"]], ["mexican", ["taco", "tacos", "taqueria", "burrito", "mexican", "cantina", "tortas", "carnitas", "birria"]],
    ["indian", ["indian", "curry", "tandoor", "tandoori", "masala", "biryani"]], ["greek", ["greek", "souvlaki"]],
    ["middle_eastern", ["halal", "shawarma", "kebab", "kabob", "falafel", "gyro", "gyros", "mediterranean", "lebanese", "turkish", "pita"]],
    ["bbq", ["bbq", "barbecue", "barbeque", "smokehouse"]], ["steak_house", ["steakhouse", "steak house", "steak"]], ["seafood", ["seafood", "lobster", "oyster", "crab", "fish"]],
    ["chicken", ["wings", "wing", "chicken"]], ["burger", ["burger", "burgers", "hamburger", "smash"]], ["sandwich", ["deli", "sandwich", "sandwiches", "sub", "subs", "hoagie", "panini"]],
    ["salad", ["salad", "salads"]], ["breakfast", ["diner", "breakfast", "brunch", "pancake", "waffle", "bagel", "bagels"]], ["coffee_shop", ["cafe", "coffee", "bakery", "espresso", "donut", "doughnuts"]],
    ["italian", ["italian", "pasta", "trattoria", "ristorante", "cucina", "osteria"]], ["american", ["grill", "grille", "tavern", "pub", "bistro", "american", "kitchen", "eatery", "bar"]]
  ];
  L.cuisineGuess = function (place) {
    var tip = L.tipsFor(place); if (tip.cuisineKnown) return { key: tip.key, how: "tagged" };
    var n = " " + L.norm(place.name) + " ";
    for (var i = 0; i < L.NAME_CUISINES.length; i++) {
      var kws = L.NAME_CUISINES[i][1];
      for (var j = 0; j < kws.length; j++) { var k = L.norm(kws[j].replace("\\", "")); if (k && n.indexOf(" " + k) >= 0) return { key: L.NAME_CUISINES[i][0], how: "name" }; }
    }
    if (place.kind === "cafe") return { key: "coffee_shop", how: "type" };
    return { key: "default", how: "generic" };
  };
  L.cuisineKey = function (place) { return L.cuisineGuess(place).key; };
  L.placeOptions = function (place, menus, t, tolKey) {
    var ch = L.matchChain(place, menus.CHAINS), key = ch ? null : L.cuisineKey(place);
    var ev = L.evaluate(ch ? L.chainOptions(ch) : L.cuisineOptions(menus.CUISINE_MEALS[key]), t, tolKey);
    ev.chain = ch; ev.key = key; ev.est = !ch || !ch.v; ev.local = !ch; return ev;
  };
  /* "Best matches near you": one best meal per place (nearest location of each chain + nearby local places
     with a known cuisine). Options that meet the target rank first; then fit, distance, verified data. */
  L.bestMatches = function (places, menus, t, opts) {
    opts = opts || {}; var limit = opts.limit || 10, localMax = opts.localMax || 400;
    var chainsSeen = {}, localCount = 0, cands = [];
    places.forEach(function (p) {
      var ch = L.matchChain(p, menus.CHAINS);
      if (ch) { if (chainsSeen[ch.id]) return; chainsSeen[ch.id] = 1; }
      else { if (localCount >= localMax) return; localCount++; }
      var ev = L.placeOptions(p, menus, t, opts.tol), b = ev.all[0]; if (!b) return;
      cands.push({ place: p, chain: ch, est: ev.est, local: ev.local, meal: b.meal, pct: b.pct, fits: b.fits, nFits: ev.fits.length,
        rank: b.score + (b.fits ? 0 : 0.5) + p.dist / 1609.344 * 0.006 + (ev.local ? 0.04 : ev.est ? 0.01 : 0) });
    });
    return cands.sort(function (a, b) { return a.rank - b.rank; }).slice(0, limit);
  };

  /* ---- Grocery products / store brands ---- */
  L.productFor = function (name, products) { return { brand: products.PRODUCTS[name] || "", loose: products.LOOSE.indexOf(name) >= 0 }; };
  L.storeBrandFor = function (storeName, products) {
    var n = L.norm(storeName);
    for (var i = 0; i < products.STORES.length; i++) {
      var st = products.STORES[i];
      for (var j = 0; j < st.m.length; j++) { var m = L.norm(st.m[j]); if (n === m || n.indexOf(m + " ") === 0 || n.indexOf(" " + m) >= 0) return st; }
    }
    return null;
  };

  L.OVERPASS_ENDPOINTS = ["https://overpass-api.de/api/interpreter", "https://overpass.kumi.systems/api/interpreter", "https://overpass.private.coffee/api/interpreter"];

  L.parseOverpass = function (json, lat, lon) {
    var seen = {};
    return (json.elements || []).map(function (e) {
      var t = e.tags || {}; var la = e.lat != null ? e.lat : e.center && e.center.lat; var lo = e.lon != null ? e.lon : e.center && e.center.lon;
      if (la == null || lo == null || !t.name) return null;
      var addr = [t["addr:housenumber"], t["addr:street"]].filter(Boolean).join(" ");
      return {
        id: e.type + e.id, name: t.name, lat: la, lon: lo,
        kind: t.amenity || t.shop, cuisine: t.cuisine ? t.cuisine.split(";").map(function (s) { return s.trim().toLowerCase(); }) : [],
        brand: t.brand || "", addr: addr, website: t.website || t["contact:website"] || "", phone: t.phone || t["contact:phone"] || "",
        hours: t.opening_hours || "", dist: L.haversine(lat, lon, la, lo), diet: { vegetarian: t["diet:vegetarian"], vegan: t["diet:vegan"] }
      };
    }).filter(function (x) {
      if (!x) return false; var k = x.name.toLowerCase() + Math.round(x.lat * 2000) + Math.round(x.lon * 2000);
      if (seen[k]) return false; seen[k] = 1; return true;
    }).sort(function (a, b) { return a.dist - b.dist; });
  };


  /* Fallback when Overpass mirrors are down: Nominatim bounded search (max ~40 results per query). */
  L.nominatimQueries = function (lat, lon, radius, kind) {
    var dLat = radius / 111320, dLon = radius / (111320 * Math.cos(lat * Math.PI / 180));
    var vb = [lon - dLon, lat + dLat, lon + dLon, lat - dLat].map(function (x) { return x.toFixed(5); }).join(",");
    var terms = kind === "grocery" ? ["supermarket", "grocery store"] : ["restaurant", "fast food", "cafe"];
    return terms.map(function (t) { return "https://nominatim.openstreetmap.org/search?format=jsonv2&limit=40&bounded=1&extratags=1&q=" + encodeURIComponent(t) + "&viewbox=" + vb; });
  };
  L.parseNominatim = function (arrays, lat, lon, radius, kind) {
    var els = [];
    arrays.forEach(function (arr) {
      (arr || []).forEach(function (x) {
        var okType = kind === "grocery" ? (x.category === "shop" && /^(supermarket|greengrocer)$/.test(x.type)) : (x.category === "amenity" && /^(restaurant|fast_food|cafe|food_court)$/.test(x.type));
        if (!okType || !x.name) return;
        var ex = x.extratags || {};
        els.push({ type: x.osm_type, id: x.osm_id, lat: parseFloat(x.lat), lon: parseFloat(x.lon), tags: { name: x.name, amenity: x.category === "amenity" ? x.type : undefined, shop: x.category === "shop" ? x.type : undefined,
          cuisine: ex.cuisine, opening_hours: ex.opening_hours, phone: ex.phone || ex["contact:phone"], website: ex.website || ex["contact:website"], "diet:vegetarian": ex["diet:vegetarian"], "diet:vegan": ex["diet:vegan"] } });
      });
    });
    return L.parseOverpass({ elements: els }, lat, lon).filter(function (p) { return p.dist <= radius * 1.05; });
  };

  L.appleMapsUrl = function (p) { return "https://maps.apple.com/?q=" + encodeURIComponent(p.name) + "&ll=" + p.lat + "," + p.lon; };
  L.googleMapsUrl = function (p) { return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(p.name) + "%20" + p.lat + "," + p.lon; };

  /* ---- General order ideas by cuisine (NOT real menu data) ---- */
  var TIPS = {
    american: ["Grilled chicken sandwich or burger, no mayo-based sauce; swap fries for a side salad or fruit", "Steak or grilled chicken with a vegetable and a baked potato", "Ask for dressings and sauces on the side"],
    burger: ["Single patty burger, skip the cheese or sauce, lettuce wrap or bun top removed", "Grilled chicken sandwich over a fried one", "Side salad instead of fries"],
    pizza: ["2 slices thin crust with veggies or chicken + a side salad", "Skip extra cheese, sausage and pepperoni to cut fat", "Many places offer a grilled chicken salad for more protein"],
    italian: ["Grilled chicken or fish with vegetables; half portion of pasta (or take half home)", "Choose marinara over cream sauces (alfredo, vodka)", "Minestrone or a side salad to fill up"],
    mexican: ["Burrito bowl or salad: chicken or steak, beans, fajita veggies, salsa; go light on cheese/sour cream", "Grilled (not fried) fish or chicken tacos on corn tortillas", "Skip the chips or limit to a handful"],
    chinese: ["Steamed or stir-fried chicken, shrimp or tofu with vegetables; sauce on the side", "Steamed rice rather than fried rice; keep the portion to about a cup", "Broth-based soups (hot & sour, wonton)"],
    japanese: ["Sashimi, nigiri or a poke-style bowl; edamame and miso soup on the side", "Teriyaki chicken or salmon with the sauce on the side", "Limit tempura and 'crunchy/spicy mayo' rolls"],
    sushi: ["Sashimi or nigiri plus a seaweed salad and miso soup", "Rolls with fish and vegetables; avoid tempura/cream cheese rolls"],
    thai: ["Grilled chicken satay, larb, or stir-fry with vegetables and light sauce", "Tom yum soup; ask for brown/jasmine rice in a measured portion", "Curries are often high in fat (coconut milk); choose smaller portions"],
    indian: ["Tandoori chicken or fish with dal and a bit of rice", "Chana masala or dal for plant protein", "Cream-based dishes (butter chicken, korma) are higher in fat; go half portion"],
    mediterranean: ["Chicken or steak souvlaki/kebab plate with salad and a little rice", "Hummus with veggies, grilled fish, Greek salad", "Light on feta, fried falafel and extra pita"],
    greek: ["Grilled chicken or fish with Greek salad and a small portion of rice or potatoes", "Skip fried items (saganaki, gyro fries)"],
    sandwich: ["Turkey, chicken or roast beef on whole-grain, lots of veggies, mustard over mayo", "Protein-style or open-faced option; side of fruit or soup"],
    salad: ["Add grilled chicken, fish or beans; dressing on the side or vinaigrette", "Go easy on croutons, candied nuts and cheese"],
    seafood: ["Grilled or broiled fish with steamed vegetables and a side of rice or potatoes", "Avoid fried baskets and heavy butter sauces", "Shrimp cocktail or ceviche as a lean starter"],
    steak_house: ["Sirloin or filet (6-8 oz) with a vegetable and baked potato", "Skip bread basket and butter-based sauces"],
    chicken: ["Grilled chicken (not fried), regular or small portion with a veggie side", "Ask for sauce on the side"],
    sandwich_chain: ["Foot-long is often too big: pick a 6-inch with lean meat, veggies, mustard"],
    korean: ["Bibimbap with extra veggies and lean protein, go light on sauce; grilled bulgogi or galbi with lettuce wraps", "Soups/stews (sundubu, kimchi jjigae) with a small rice"],
    vietnamese: ["Pho with lean beef or chicken, extra vegetables; limit noodles if carbs are tight", "Fresh summer rolls; grilled meat with vermicelli bowls (light on sauce)"],
    middle_eastern: ["Chicken shawarma or kebab plate with salad; sauces on the side", "Hummus + veggies"],
    breakfast: ["Egg-white or veggie omelet, side fruit, whole-grain toast", "Skip syrup-heavy items and large pastries"],
    coffee_shop: ["Protein box or egg bites, plain Greek yogurt; unsweetened drinks"],
    bbq: ["Smoked chicken, turkey or brisket (lean cut) with green beans or slaw; sauce on the side", "Skip fried sides and large cornbread"],
    default: ["Look for grilled, baked, steamed or roasted proteins; ask for sauces and dressings on the side", "Pick a vegetable or salad side instead of fries", "Share or box half of oversized entrées", "Water or unsweetened drinks save 150-300 kcal"]
  };
  var ALIASES = { burger:"burger", hamburger:"burger", pizza:"pizza", italian:"italian", pasta:"italian", mexican:"mexican", tex_mex:"mexican", taco:"mexican", burrito:"mexican", tacos:"mexican", chinese:"chinese", asian:"chinese", japanese:"japanese", sushi:"sushi", ramen:"japanese", thai:"thai", indian:"indian", mediterranean:"mediterranean", greek:"greek", sandwich:"sandwich", sub:"sandwich", deli:"sandwich", salad:"salad", seafood:"seafood", fish:"seafood", steak_house:"steak_house", steak:"steak_house", chicken:"chicken", fried_chicken:"chicken", wings:"chicken", korean:"korean", vietnamese:"vietnamese", pho:"vietnamese", lebanese:"middle_eastern", turkish:"middle_eastern", middle_eastern:"middle_eastern", kebab:"middle_eastern", arab:"middle_eastern", breakfast:"breakfast", brunch:"breakfast", coffee_shop:"coffee_shop", bbq:"bbq", barbecue:"bbq", american:"american", regional:"american" };
  L.tipsFor = function (place) {
    var key = null;
    for (var i = 0; i < place.cuisine.length && !key; i++) key = ALIASES[place.cuisine[i].replace(/\s+/g, "_")] || null;
    if (!key) { var n = place.name.toLowerCase(); Object.keys(ALIASES).forEach(function (a) { if (!key && n.indexOf(a.replace("_"," ")) >= 0) key = ALIASES[a]; }); }
    return { key: key || "default", cuisineKnown: !!key, tips: TIPS[key || "default"] };
  };
  L.prettyCuisine = function (c) { return c.replace(/_/g, " ").replace(/\b\w/g, function (m) { return m.toUpperCase(); }); };

  /* How much to aim for when eating out (rough guide from the dinner target). */
  L.eatOutGuide = function (t) {
    if (!L.hasTarget(t)) return "";
    var parts = [];
    if (t.cal) parts.push("~" + t.cal + " kcal");
    if (t.p) parts.push(t.p + "g protein");
    if (t.c) parts.push(t.c + "g carbs");
    if (t.f) parts.push(t.f + "g fat");
    return parts.join(" · ");
  };

  if (typeof module !== "undefined" && module.exports) module.exports = L; else root.MDLogic = L;
})(typeof self !== "undefined" ? self : this);
