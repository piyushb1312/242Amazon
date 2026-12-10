import { PRODUCTS } from "./products.js";
import { db, configured, inr } from "./firebase.js";
import { collection, onSnapshot, addDoc, getDoc, doc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
const $ = s => document.querySelector(s), app = $("#app");
const e = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
let DB = null;
let DB_READY = !configured;
let DB_ERROR = null;
const norm = p => ({ status: "Available", units: 1, hidden: false, ...p, specs: Array.isArray(p.specs) ? p.specs.map(r => r.join(" | ")).join("\n") : (p.specs || "") });
const P = () => (configured ? (DB || []) : PRODUCTS).map(norm).filter(p => !p.hidden);
const specList = p => p.specs.split("\n").map(l => l.split("|").map(x => x.trim())).filter(r => r[0]).map(r => [r[0], r.slice(1).join(" | ")]);
const pic = p => p.thumb ? `<img src="${p.thumb}" alt="${e(p.name)}">` : `<img src="images/${p.id}.jpg" alt="${e(p.name)}" loading="lazy" onerror="var x=this.dataset.e||'jpg',n={jpg:'jpeg',jpeg:'png',png:'webp'}[x];if(n){this.dataset.e=n;this.src='images/${p.id}.'+n}else{this.parentNode.innerHTML='<span>${e(p.brand)[0]}</span>Photo coming soon'}">`;
const save = p => p.now ? Math.max(0, p.now - p.ask) : null;
if (!configured) {
  $("#bn").innerHTML = `<div class="banner">Preview mode: bidding is not connected yet (see README).</div>`;
} else {
  onSnapshot(collection(db, "products"), s => {
    DB = s.docs.map(d => ({ id: d.id, ...d.data() }));
    DB_READY = true;
    DB_ERROR = null;
    if (!document.activeElement?.closest?.("form")) route();
  }, err => {
    DB_READY = true;
    DB_ERROR = err;
    route();
  });
}
function card(p) { const s = save(p); return `<a class="card" href="#p-${p.id}" style="${p.status == "Sold" ? "opacity:.6" : ""}"><div class="ph">${pic(p)}</div><div class="cb"><span class="brand">${e(p.brand)}</span><b style="font-weight:400">${e(p.name)}</b><span class="note">${e(p.model)}</span><span class="price">${inr(p.ask)}</span><span class="old">Original price ${inr(p.buy)}</span>${s ? `<span class="save">${inr(s)} below new</span>` : ""}<span><span class="tag">${p.status}</span></span></div></a>`; }
function home() { const L = P(), cats = [...new Set(L.map(p => p.cat))];
  app.innerHTML = `<div class="hero"><div class="wrap"><span class="eyebrow">Premium Living. A New Beginning.</span><h1>Exceptional Finds. A New Beginning.</h1><p>A thoughtfully curated collection from 242, our first home together. As we move overseas following retirement from the Indian Navy, we invite you to discover pieces ready to become part of another home.</p><div class="stat"><div><b>${L.length}</b>product listings</div><div><b>${L.reduce((a, p) => a + (p.units || 1), 0)}</b>physical units</div></div><a class="btn" href="#catalogue">Explore the collection</a> <a class="btn alt" href="#how">How it works</a></div></div>
<section><div class="wrap"><h2>Featured</h2><div class="grid">${L.filter(p => p.feat).map(card).join("") || "<p>Browse the full collection to see everything on offer.</p>"}</div></div></section>
<section style="background:var(--beige)"><div class="wrap"><h2>Categories</h2><div class="grid">${cats.map(c => `<a class="card" href="#catalogue" data-cat="${e(c)}"><div class="cb"><b style="font-weight:400">${e(c)}</b><span class="note">${L.filter(p => p.cat == c).length} listing(s)</span></div></a>`).join("")}</div></div></section>
<section class="story">
  <div class="wrap">
    <span class="eyebrow">A PERSONAL NOTE</span>
    <h2>A Home, A Chapter, A New Beginning.</h2>

    <p>242 was our first government-allotted home together after getting married in 2024. It was where we set up our household and chose the appliances, electronics and everyday essentials that made it feel like home.</p>

    <p>With my retirement from the Indian Navy and our move overseas for a new professional chapter, we are now finding new homes for many of these belongings.</p>

    <p>Most of the household was purchased while setting up 242 in 2024; individual purchase dates are listed on the relevant product pages. We have taken care to maintain our belongings and are offering them in very good condition.</p>

    <p>Original invoices are available for applicable items. You are welcome to arrange an inspection in New Delhi before making a decision.</p>

    <p>We hope these pieces will be useful and well-loved in their next home.</p>
  </div>
</section>

<section>
  <div class="wrap">
    <h2>Pricing & Viewing</h2>
    <p>The asking price for each item is set by the owner. However, we welcome reasonable offers. Simply enter the price you are willing to pay in the Place a Bid section on the product page. You are welcome to offer a price below the asking price.</p>
    <p>To arrange a viewing, inspection or collection appointment, please contact the owner at <a href="tel:8449182126">8449182126</a>.</p>
    <p class="note">All offers are subject to the owner's review and confirmation. Submitting a bid does not constitute a confirmed sale.</p>
  </div>
</section>`;
  document.querySelectorAll("[data-cat]").forEach(a => a.onclick = () => window.CAT = a.dataset.cat); }
function catalogue() { const L = P(), u = k => [...new Set(L.map(p => p[k]))].filter(Boolean).sort(), o = a => a.map(x => `<option>${e(x)}</option>`).join("");
  app.innerHTML = `<section><div class="wrap"><h2>The Collection</h2><div class="filters"><input id="q" type="search" placeholder="Search products" aria-label="Search"><select id="fc"><option value="">All categories</option>${o(u("cat"))}</select><select id="fb"><option value="">All brands</option>${o(u("brand"))}</select><select id="ft"><option value="">All types</option>${o(u("type"))}</select><select id="fp"><option value="">Any price</option><option value="2000">Under ₹2,000</option><option value="15000">Under ₹15,000</option><option value="999999">₹15,000+</option></select><select id="fs"><option value="">All items</option><option>Available</option><option>Reserved</option><option>Sold</option></select><select id="so"><option value="f">Featured</option><option value="l">Price: low to high</option><option value="h">Price: high to low</option><option value="r">Recently added</option></select></div><div id="gr" class="grid"></div></div></section>`;
  if (window.CAT) { $("#fc").value = window.CAT; window.CAT = null; }
  const run = () => { const q = $("#q").value.toLowerCase(); let l = L.filter(p => (!q || (p.name + p.brand + p.model + p.type).toLowerCase().includes(q)) && (!$("#fc").value || p.cat == $("#fc").value) && (!$("#fb").value || p.brand == $("#fb").value) && (!$("#ft").value || p.type == $("#ft").value) && (!$("#fs").value || p.status == $("#fs").value));
    const f = $("#fp").value; if (f == "2000") l = l.filter(p => p.ask < 2000); else if (f == "15000") l = l.filter(p => p.ask < 15000); else if (f) l = l.filter(p => p.ask >= 15000);
    const s = $("#so").value; l.sort((a, b) => s == "l" ? a.ask - b.ask : s == "h" ? b.ask - a.ask : s == "r" ? (b.added || 0) - (a.added || 0) : (b.feat ? 1 : 0) - (a.feat ? 1 : 0) || (a.added || 0) - (b.added || 0));
    $("#gr").innerHTML = l.length ? l.map(card).join("") : "<p>No products match these filters. Try widening your selection.</p>"; };
  document.querySelectorAll(".filters select").forEach(x => x.onchange = run); $("#q").oninput = run; run(); }
function product(id) { const p = P().find(x => x.id == id); if (!p) return home(); const s = save(p), open = p.status == "Available" || p.status == "Reserved";
  app.innerHTML = `<section><div class="wrap"><a href="#catalogue" class="note">← Back to collection</a><div class="cols" style="margin-top:16px"><div><div class="ph" id="gm" style="aspect-ratio:1/1">${pic(p)}</div><div id="gt" style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap"></div><p class="note">Images are reference or seller photographs; actual item photographs will be added before final purchase.</p></div><div><span class="brand">${e(p.brand)} · ${e(p.model)}</span><h1 style="font-size:32px">${e(p.name)}</h1><div class="price" style="font-size:30px">${inr(p.ask)}</div><span class="tag">${p.status}</span>
<div class="scroll"><table><tr><td>Original purchase price</td><td>${inr(p.buy)}${p.units > 1 ? " (" + p.units + " units)" : ""}${p.est ? " (estimated)" : ""}</td></tr>${p.now ? `<tr><td>Current new price</td><td>${inr(p.now)} <span class="note">${p.nowNote ? "— " + e(p.nowNote) : ""}</span></td></tr>` : ""}<tr><td>Asking price</td><td>${inr(p.ask)}</td></tr>${s ? `<tr><td>Below new</td><td class="save">${inr(s)}</td></tr>` : ""}</table></div>
${open ? `<h3 style="margin-top:20px">Place your bid</h3><form id="f"><label>Your name<input name="name" required maxlength="80" autocomplete="name"></label><label>Phone number<input name="phone" type="tel" required minlength="8" maxlength="20" autocomplete="tel"></label><label>Email (optional)<input name="email" type="email" maxlength="120" autocomplete="email"></label><label>Your bid (₹)<input name="amount" type="number" min="1" max="9999999" required placeholder="Asking price: ${p.ask}"></label><label>Message (optional)<textarea name="message" rows="3" maxlength="500"></textarea></label><p><button class="btn" type="submit">Submit bid</button></p><p class="note">Bids are offers only. The seller will contact you to confirm, arrange inspection and agree payment directly.</p></form><p class="note">The asking price is set by the owner, but you are welcome to submit your own offer. To arrange a viewing or inspection, call <a href="tel:8449182126">8449182126</a>.</p><div id="of"></div></form><div id="of"></div>` : `<div class="flag">This item is no longer available.</div>`}</div></div>
<h3 style="margin-top:36px">Specifications</h3><div class="scroll"><table>${specList(p).map(r => `<tr><td>${e(r[0])}</td><td>${e(r[1])}</td></tr>`).join("") || "<tr><td>Details</td><td>To be confirmed</td></tr>"}</table></div>
<h3 style="margin-top:28px">Details</h3><div class="scroll"><table><tr><td>Condition</td><td>Seller reports good upkeep, no scratches or known maintenance issues</td></tr><tr><td>Purchase date</td><td>${e(p.date)}</td></tr><tr><td>Warranty</td><td>${e(p.warr)}</td></tr><tr><td>Accessories &amp; packaging</td><td>${e(p.box)}</td></tr><tr><td>Reason for sale</td><td>Overseas relocation following retirement from the Indian Navy, as we begin a new professional chapter.</td></tr><tr><td>Location</td><td>New Delhi, India</td></tr><tr><td>Inspection &amp; collection</td><td>By appointment, arranged directly with the seller</td></tr></table></div></div></section>`;
  if (configured && p.hasImgs) getDoc(doc(db, "productImages", p.id)).then(sn => { const im = sn.data()?.imgs || []; if (!im.length || !$("#gm")) return; const show = i => $("#gm").innerHTML = `<img src="${im[i]}" alt="${e(p.name)}">`; show(0);
    if (im.length > 1) { $("#gt").innerHTML = im.map((x, i) => `<img src="${x}" data-i="${i}" alt="Photo ${i + 1}" style="width:64px;height:64px;object-fit:cover;cursor:pointer;border:1px solid var(--line)">`).join(""); $("#gt").onclick = ev => { if (ev.target.dataset.i) show(+ev.target.dataset.i); }; } }).catch(() => {});
  const f = $("#f"); if (f) f.onsubmit = async ev => { ev.preventDefault(); const d = Object.fromEntries(new FormData(f)), b = f.querySelector("button");
    if (!configured) { $("#of").innerHTML = `<div class="ok">Preview mode: bidding is not connected yet, so nothing was sent.</div>`; return; }
    b.disabled = true; try { await addDoc(collection(db, ""), { pid: p.id, name: d.name.trim(), phone: d.phone.trim(), email: d.email.trim(), amount: Number(d.amount), message: d.message.trim(), createdAt: serverTimestamp(), status: "New" });
      f.remove(); $("#of").innerHTML = `<div class="ok"><b>Thank you, ${e(d.name.trim())}.</b> Your bid of ${inr(d.amount)} has been sent to the seller, who will contact you.</div>`; }
    catch (err) { b.disabled = false; $("#of").innerHTML = `<div class="ok">Sorry, your bid could not be sent. Please try again.</div>`; } }; }
function how() {
  app.innerHTML = `<section><div class="wrap">
    <h2>How it works</h2>
    <ol class="steps">
      <li>Browse the collection.</li>
      <li>Select a product.</li>
      <li>Place your bid with your name and contact number.</li>
      <li>The asking price is set by the owner, but you are welcome to make your own offer.</li>
      <li>The seller contacts you to discuss the offer and arrange a physical inspection.</li>
      <li>Confirm the final price.</li>
      <li>Complete payment directly with the seller.</li>
      <li>Arrange collection in New Delhi.</li>
    </ol>
    <div class="flag">For viewing, inspection or collection appointments, contact the owner at <a href="tel:8449182126">8449182126</a>. Payment and collection are agreed directly with the seller. This site does not process payments.</div>
  </div></section>`;
}
function route() {
  if (configured && !DB_READY) {
    app.innerHTML = `<section><div class="wrap"><h2>THE HOME EDIT</h2><p>Loading the collection...</p></div></section>`;
    return;
  }
  if (DB_ERROR) {
    app.innerHTML = `<section><div class="wrap"><h2>Unable to load the collection</h2><p>Please refresh the page or try again shortly.</p></div></section>`;
    return;
  }
  const h = location.hash.slice(1) || "home";
  if (h == "home") home();
  else if (h == "catalogue") catalogue();
  else if (h == "how") how();
  else if (h.startsWith("p-")) product(h.slice(2));
  else home();
}
addEventListener("hashchange", () => { scrollTo(0, 0); route(); }); route();
