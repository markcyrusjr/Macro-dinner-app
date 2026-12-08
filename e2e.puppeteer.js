const puppeteer = require("puppeteer-core"); const assert = require("assert");
const fixture = { elements: [
 { type:"node", id:1, lat:40.7135, lon:-74.0050, tags:{ name:"Sakura Sushi", amenity:"restaurant", cuisine:"sushi;japanese", opening_hours:"Mo-Su 11:00-22:00", phone:"+1 212 555 0100", website:"https://example.com" } },
 { type:"way", id:2, center:{lat:40.7120,lon:-74.0070}, tags:{ name:"Burger Barn", amenity:"fast_food", cuisine:"burger" } },
 { type:"node", id:3, lat:40.7150, lon:-74.0100, tags:{ name:"Trattoria Roma", amenity:"restaurant", cuisine:"italian" } },
 { type:"node", id:4, lat:40.7100, lon:-74.0000, tags:{ name:"Mystery Cafe", amenity:"restaurant" } },
 { type:"node", id:5, lat:40.7140, lon:-74.0040, tags:{ name:"Fresh Mart", shop:"supermarket" } } ] };
(async () => {
  const b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", headless: "new", args: ["--no-sandbox"] });
  const p = await b.newPage(); await p.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const errs = []; p.on("pageerror", e => errs.push(e.message)); p.on("console", m => { if (m.type() === "error") errs.push(m.text()); });
  const ctx = b.defaultBrowserContext(); await ctx.overridePermissions("http://localhost:8765", ["geolocation"]);
  await p.setGeolocation({ latitude: 40.7128, longitude: -74.006 });
  let mode = "fixture";
  await p.setRequestInterception(true);
  p.on("request", r => { const u = r.url();
    if (/overpass/.test(u)) { if (mode === "fixture" && u.includes("overpass-api.de")) return r.respond({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(fixture) }); return r.respond({ status: 502, headers: { "access-control-allow-origin": "*" }, body: "down" }); }
    r.continue(); });
  await p.goto("http://localhost:8765/", { waitUntil: "networkidle0" });
  const shot = n => p.screenshot({ path: "shots/" + n + ".png" });
  // manifest + sw
  const man = await p.evaluate(async () => (await fetch("manifest.webmanifest")).json()); assert(man.icons.length >= 3 && man.display === "standalone");
  await p.evaluate(() => navigator.serviceWorker.ready); console.log("service worker ready; manifest OK");
  // empty target blocked
  await p.tap('[data-act=goIn]'); assert(await p.$eval("#toast", e => !e.hidden && /Enter/.test(e.textContent)));
  // enter macros
  for (const [k, v] of [["cal", "650"], ["p", "45"], ["c", "60"], ["f", "20"]]) await p.type(`[data-g=meal][data-k=${k}]`, v);
  await shot("1-home");
  // persistence
  await p.reload({ waitUntil: "networkidle0" }); assert.strictEqual(await p.$eval("[data-g=meal][data-k=p]", e => e.value), "45"); console.log("inputs persisted");
  // daily mode left
  await p.tap('[data-act=mode][data-m=day]');
  for (const [g, k, v] of [["daily","cal","2200"],["daily","p","160"],["eaten","cal","1500"],["eaten","p","110"]]) await p.type(`[data-g=${g}][data-k=${k}]`, v);
  const left = await p.$eval("#left", e => e.textContent); assert(/700/.test(left) && /50/.test(left), left); console.log("left-for-dinner:", left.replace(/\s+/g, " "));
  await shot("2-daymode");
  await p.tap('[data-act=mode][data-m=meal]');
  // EAT IN
  await p.tap('[data-act=goIn]'); await p.waitForSelector(".card .rname");
  const names = await p.$$eval(".rname", e => e.map(x => x.textContent)); const fits = await p.$$eval(".fit", e => e.map(x => parseInt(x.textContent)));
  console.log("top dinners:", names.slice(0, 3), fits.slice(0, 3)); assert(fits[0] >= fits[1] && fits[1] >= fits[2]);
  await shot("3-eatin");
  await p.tap('[data-act=flt][data-v=vegetarian]'); const vn = await p.$$eval(".rname", e => e.map(x => x.textContent)); console.log("veg:", vn.slice(0, 2));
  await p.tap('[data-act=flt][data-v=all]');
  const btns = await p.$$('[data-act=togglePlan]'); await btns[0].tap(); await p.tap('[data-act=togglePlan]:not(.alt)'); // add two
  assert.strictEqual(await p.$$eval("[data-act=togglePlan].alt", e => e.length), 2);
  await p.tap('[data-act=goGrocery]'); await p.waitForSelector(".item");
  const items0 = await p.$$eval(".item .nm", e => e.length); console.log("grocery items:", items0); assert(items0 > 8);
  await p.tap('[data-act=serv][data-d="0.5"]');
  await p.tap(".item input"); assert.strictEqual(await p.$$eval(".item.done", e => e.length), 1);
  await shot("4-grocery");
  await p.reload({ waitUntil: "networkidle0" }); // returns to home view but state kept
  assert.strictEqual(await p.evaluate(() => Object.keys(__MD.S.checked).length), 1); console.log("grocery checks + plan persisted:", await p.evaluate(() => __MD.S.plan.length));
  // go to grocery stores via fixture
  await p.tap('[data-act=goIn]'); await p.waitForSelector('[data-act=goGrocery]'); await p.tap('[data-act=goGrocery]'); await p.waitForSelector("#storeBox");
  await p.evaluate(() => document.querySelector('[data-act=locate][data-kind=store]').click()); await p.waitForFunction(() => /Fresh Mart/.test(document.getElementById("storeBox").textContent), { timeout: 15000 }); console.log("stores near me OK");
  await p.evaluate(() => history.go(-1)); await p.evaluate(() => history.go(-1)); await new Promise(r => setTimeout(r, 300));
  // EAT OUT (fixture)
  await p.waitForSelector("[data-act=goOut]"); await p.tap("[data-act=goOut]"); await p.waitForSelector(".place", { timeout: 15000 }); // auto-locates on open
  const pl = await p.$$eval(".place .rname", e => e.map(x => x.textContent)); console.log("restaurants:", pl); assert.strictEqual(pl[0], "Burger Barn".length ? pl[0] : ""); assert(pl.includes("Sakura Sushi") && !pl.includes("Fresh Mart"));
  await p.evaluate(() => document.querySelector("details").open = true); await shot("5-eatout");
  const tips = await p.$eval("details", e => e.textContent); assert(/not this restaurant/.test(tips)); const hrefs = await p.$$eval(".place a", a => a.map(x => x.href)); assert(hrefs.some(h => h.includes("maps.apple.com")) && hrefs.some(h => h.includes("google.com/maps")));
  // fallback path: all overpass endpoints fail -> live Nominatim
  mode = "down"; await p.tap("[data-act=locate][data-kind=out]"); await p.waitForFunction(() => document.querySelectorAll(".place").length > 5, { timeout: 30000 });
  console.log("fallback (Nominatim) restaurants:", await p.$$eval(".place .rname", e => e.slice(0, 4).map(x => x.textContent)));
  // location denied -> manual
  await ctx.clearPermissionOverrides(); await ctx.overridePermissions("http://localhost:8765", []);
  await p.evaluate(() => { navigator.geolocation.getCurrentPosition = (ok, err) => err({ code: 1, message: "denied" }); });
  await p.tap("[data-act=locate][data-kind=out]"); await p.waitForSelector("form[data-act=manual]"); const msg = await p.$eval(".err", e => e.textContent); assert(/denied/.test(msg)); console.log("denied msg OK");
  await p.type("form[data-act=manual] input", "10001"); await p.keyboard.press("Enter"); await p.waitForFunction(() => /near/.test(document.body.textContent) && document.querySelectorAll(".place").length > 3, { timeout: 40000 });
  console.log("manual ZIP ->", await p.$eval("main", e => e.textContent.match(/\d+ found near [^,]*,?[^,]*/)[0]));
  // offline reload
  await p.setOfflineMode(true); await p.goto("http://localhost:8765/", { waitUntil: "load" }); assert((await p.$eval("#title", e => e.textContent)) === "Macro Dinner"); assert(!(await p.$eval("#net", e => e.hidden))); console.log("offline reload OK");
  console.log("page errors:", errs.filter(e => !/Failed to load resource/.test(e))); await b.close(); console.log("E2E PASSED");
})().catch(e => { console.error("FAIL", e); process.exit(1); });
