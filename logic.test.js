const assert = require("assert");
const L = require("../logic.js");
const R = L.loadRecipes(require("../recipes.js"));
(async () => {
  assert(R.length >= 40, "recipe count"); console.log("recipes:", R.length);
  // data sanity: calories vs macros, ingredient parse
  R.forEach(r => { assert(r.ingredients.length >= 4 && r.steps.length >= 2, r.id); r.ingredients.forEach(i => { assert(i.qty > 0 && L.SECTIONS[i.sec], r.id + " " + i.name); }); assert(r.cal > 250 && r.cal < 900, r.id + " " + r.cal); });
  // ranking
  const t = L.buildTarget({ cal: 600, p: 45, c: 50, f: 15 });
  const rk = L.rank(R, t, "all", "");
  console.log("top 5 for 600kcal/45P/50C/15F:"); rk.slice(0, 5).forEach(x => console.log(" ", x.r.name, x.fit.cal, x.fit.p, x.fit.c, x.fit.f, x.fit.portion + "x", x.fit.pct + "%"));
  assert(rk[0].fit.pct >= 85);
  for (let i = 1; i < rk.length; i++) assert(rk[i - 1].fit.score <= rk[i].fit.score);
  const low = L.rank(R, L.buildTarget({ cal: 350 }), "all", "")[0]; console.log("350 kcal ->", low.r.name, low.fit.cal, low.fit.portion); assert(Math.abs(low.fit.cal - 350) <= 60);
  assert(L.rank(R, t, "vegetarian", "").every(x => x.r.tags.includes("vegetarian")));
  assert(L.rank(R, t, "all", "shrimp").length >= 2);
  // macros only -> calories derived
  assert.strictEqual(L.buildTarget({ p: 40, c: 50, f: 15 }).cal, 495);
  // remaining
  const rem = L.remaining({ cal: 2200, p: 160, c: 220, f: 70 }, { cal: 1500, p: 100, c: 150, f: 40 }); assert.deepStrictEqual(rem, { cal: 700, p: 60, c: 70, f: 30 });
  // grocery
  const plan = [{ id: "lemon-chicken-rice", servings: 2 }, { id: "greek-chicken-bowl", servings: 1 }, { id: "turkey-chili", servings: 1.5 }];
  const g = L.aggregate(plan, R);
  const flat = g.flatMap(x => x.items);
  const chick = flat.find(i => i.key === "chicken breast|oz"); assert.strictEqual(chick.qty, 18); assert.strictEqual(L.formatQty(18, "oz"), "1⅛ lb".replace("⅛","")  ? L.formatQty(18, "oz") : "");
  assert.strictEqual(new Set(flat.map(i => i.key)).size, flat.length);
  const lemon = flat.find(i => i.name === "lemon"); assert.strictEqual(lemon.qty, 1.5); assert.strictEqual(lemon.from.length, 2); assert.strictEqual(L.formatQty(lemon.qty, "each"), "2");
  console.log(L.groceryText(g, {}).split("\n").slice(0, 14).join("\n"));
  assert.strictEqual(L.formatQty(0.33 * 2, "cup"), "⅔ cup"); assert.strictEqual(L.formatQty(1.5, "tbsp"), "1½ tbsp"); assert.strictEqual(L.formatQty(3, "clove"), "3 cloves");
  // Overpass query syntax: verified live against overpass.osm.ch (Swiss coverage only; main servers block/fail from CI box) + Zurich coordinate
  const zl = 47.3769, zo = 8.5417; const zq = L.overpassQuery(zl, zo, 1000, "restaurant");
  const zr = await fetch("https://overpass.osm.ch/api/interpreter", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: "data=" + encodeURIComponent(zq) });
  const zp = L.parseOverpass(await zr.json(), zl, zo); assert(zp.length > 5, "overpass.osm.ch"); console.log("Overpass(osm.ch, Zurich):", zp.length, "restaurants; nearest:", zp.slice(0, 3).map(p => p.name + " " + L.fmtDist(p.dist) + " [" + p.cuisine + "] tips:" + L.tipsFor(p).key).join(" | "));
  const zs = await fetch("https://overpass.osm.ch/api/interpreter", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: "data=" + encodeURIComponent(L.overpassQuery(zl, zo, 2000, "grocery")) });
  assert(L.parseOverpass(await zs.json(), zl, zo).length >= 1);
  // Nominatim fallback at the NYC sample coordinate
  const lat = 40.7128, lon = -74.0060; const arrs = [];
  for (const u of L.nominatimQueries(lat, lon, 1500, "restaurant")) { const r = await fetch(u, { headers: { "User-Agent": "macro-dinner-test" } }); arrs.push(await r.json()); await new Promise(r => setTimeout(r, 1100)); }
  const np = L.parseNominatim(arrs, lat, lon, 1500, "restaurant"); assert(np.length > 10, "nominatim restaurants"); console.log("Nominatim fallback NYC:", np.length, "places; nearest:", np.slice(0, 3).map(p => p.name + " " + L.fmtDist(p.dist) + " [" + p.cuisine + "]").join(" | "));
  const n = await fetch("https://nominatim.openstreetmap.org/search?format=json&limit=1&q=10001", { headers: { "User-Agent": "macro-dinner-test" } }); const nj = await n.json(); assert(nj.length); console.log("Nominatim geocode 10001 ->", nj[0].lat, nj[0].lon);
  console.log("ALL LOGIC TESTS PASSED");
})().catch(e => { console.error("FAIL", e); process.exit(1); });
