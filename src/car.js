import { layout, findVehicle, POWER, priceRange, driveUrl, yuan, esc } from "./common.js";

layout();

const main = document.querySelector("#car");
const v = findVehicle(new URLSearchParams(location.search).get("id"));

if (!v) {
  main.innerHTML = `<div class="wrap empty"><h1>Vehicle not found</h1><p><a class="btn btn-primary" href="index.html">See all models</a></p></div>`;
} else {
  document.title = `Liyana | ${v.name}`;
  main.innerHTML = `
    <section class="detail-hero">
      <div class="wrap detail-hero-inner">
        <div class="detail-copy">
          <p class="eyebrow">Wuling Silver Badge · ${POWER[v.power]}</p>
          <h1>${esc(v.name)}</h1>
          <p class="detail-price">${priceRange(v)}</p>
          <p class="muted">Manufacturer guide price (China)</p>
          <div class="detail-actions">
            <a class="btn btn-primary" href="${driveUrl(v)}">Book a Test Drive</a>
            <a class="btn" href="#specs">Specifications</a>
          </div>
        </div>
        <img class="detail-car" src="${v.img}" alt="${esc(v.name)}" width="960" height="480">
      </div>
    </section>
    <div class="tabs"><div class="wrap"><a class="tab active" href="#specs">Specifications</a></div></div>
    <section class="wrap specs" id="specs">
      <div class="specs-head">
        <h2>${esc(v.name)} Specifications</h2>
        <label class="switch"><input type="checkbox" id="diff"><span></span>Show differences only</label>
      </div>
      <div class="table-scroll"><p class="muted">Loading specifications…</p></div>
      <p class="note"></p>
    </section>`;
  loadSpecs();
}

function formatPrice(value, label) {
  const n = parseFloat(String(value).replace(/[¥,]/g, ""));
  if (!Number.isFinite(n) || /[^\d.,¥\s]/.test(String(value))) return value;
  return yuan(n < 1000 || /10,000/.test(label) ? n * 10000 : n);
}

async function loadSpecs() {
  const box = main.querySelector(".table-scroll");
  let groups;
  try {
    const res = await fetch(`data/specs/${v.id}.json`);
    if (!res.ok) throw new Error(res.status);
    groups = await res.json();
  } catch {
    box.innerHTML = `<p class="muted">Specifications are not available for this model yet.</p>`;
    return;
  }
  const [info, ...rest] = groups;
  const trims = info.rows[0].values;
  const price = info.rows[1];
  const notes = [];
  const cols = trims.length;
  const cell = (x) => `<td>${esc(x || "–")}</td>`;
  let html = `<table class="spec-table" style="--cols:${cols}"><thead><tr><th>Trim</th>${trims.map((t) => `<th>${esc(t)}</th>`).join("")}</tr></thead><tbody>`;
  if (price) html += `<tr class="price-row"><td>Guide price</td>${price.values.map((p) => cell(formatPrice(p, price.name))).join("")}</tr>`;
  for (const g of rest) {
    if (!g.rows.length) {
      notes.push(g.name);
      continue;
    }
    html += `<tr class="group"><td colspan="${cols + 1}">${esc(g.name)}</td></tr>`;
    for (const r of g.rows) {
      const same = new Set(r.values.map((x) => x || "")).size === 1;
      html += `<tr${same ? ' class="same"' : ""}><td>${esc(r.name)}</td>${Array.from({ length: cols }, (_, i) => cell(r.values[i])).join("")}</tr>`;
    }
  }
  box.innerHTML = html + "</tbody></table>";
  main.querySelector(".note").textContent =
    (notes[0] && /standard/.test(notes[0]) ? notes[0] : "Key: ● standard, ○ optional, – not available.") +
    " Specifications are for reference only and may change without notice; the actual vehicle prevails.";
  main.querySelector("#diff").onchange = (e) => box.classList.toggle("diff-only", e.target.checked);
}
