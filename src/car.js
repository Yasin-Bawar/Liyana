import { layout, findVehicle, POWER, priceRange, driveUrl, yuan, esc } from "./common.js";

layout();

const main = document.querySelector("#car");
const v = findVehicle(new URLSearchParams(location.search).get("id"));

if (!v) {
  main.innerHTML = `<div class="wrap empty"><h1>Vehicle not found</h1><p><a class="btn btn-primary" href="index.html">See all models</a></p></div>`;
} else {
  document.title = `Liyana | ${v.name}`;
  const desc = `${v.name} (Wuling Silver Badge, ${POWER[v.power].toLowerCase()}): ${priceRange(v)}. Photos, key figures and full specifications at Liyana.`;
  document.querySelector('meta[name="description"]')?.setAttribute("content", desc);
  document.querySelector('meta[property="og:title"]')?.setAttribute("content", document.title);
  document.querySelector('meta[property="og:description"]')?.setAttribute("content", desc);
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
    <section class="wrap highlights" hidden></section>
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

// Tidy raw values: "4875*1880*1690" -> "4875 × 1880 × 1690", "2800.0" -> "2800".
function tidy(x) {
  const t = String(x ?? "").trim();
  if (/^\d+(\.\d+)?(\s*[*×xX]\s*\d+(\.\d+)?){2}$/.test(t)) return t.split(/\s*[*×xX]\s*/).map(tidy).join(" × ");
  if (/^\d+\.0+$/.test(t)) return t.replace(/\.0+$/, "");
  return t;
}

const num = (x) => {
  const m = String(x ?? "").replace(/,/g, "").match(/\d+(\.\d+)?/);
  return m ? parseFloat(m[0]) : NaN;
};
const fmt = (n) => (Math.round(n * 10) / 10).toLocaleString("en-US");

// Pick a few headline figures from the spec sheet (names differ between models).
function highlights(groups) {
  const rows = groups.flatMap((g) => g.rows);
  const find = (...res) => {
    for (const re of res) {
      const r = rows.find((row) => re.test(row.name) && row.values.some((x) => Number.isFinite(num(x))));
      if (r) return r;
    }
  };
  const nums = (r) => r.values.map(num).filter((n) => Number.isFinite(n) && n > 0);
  const maxOf = (r) => Math.max(...nums(r));
  // "60 – 510 km" when trims differ, "510 km" when they agree.
  const span = (r, unit, k = 1) => {
    const lo = Math.min(...nums(r)) * k, hi = maxOf(r) * k;
    return `${fmt(lo)}${fmt(lo) === fmt(hi) ? "" : ` – ${fmt(hi)}`} ${unit}`;
  };
  const out = [];

  let seats;
  const seatRow = find(/^Seats$/i);
  if (seatRow) seats = maxOf(seatRow);
  if (!seats) {
    const body = rows.find((r) => /Body structure/i.test(r.name));
    const m = body && String(body.values[0]).match(/(\d+)-seat/);
    if (m) seats = +m[1];
  }
  if (!seats) {
    const lay = rows.find((r) => /Seat layout/i.test(r.name));
    const parts = lay && String(lay.values[0]).match(/\d/g);
    if (parts && parts.length > 1) seats = parts.reduce((a, b) => a + +b, 0);
  }
  if (seats) out.push([fmt(seats), "Seats"]);

  const range = find(/CLTC electric range/i, /^CLTC range/i, /^Range \(km/i, /^Range/i);
  if (range) out.push([span(range, "km"), "Electric range (CLTC)"]);

  const kw = find(/^(Drive )?motor max power \(kW\)/i, /^Max power \(kW/i, /^Engine max power \(kW\)/i);
  const ps = !kw && find(/max power \(PS\)/i);
  const powerLabel = (r) => (v.power !== "gasoline" && /motor/i.test(r.name) ? "Motor power" : "Engine power");
  if (kw) out.push([span(kw, "kW"), powerLabel(kw)]);
  else if (ps) out.push([span(ps, "kW", 0.7355), powerLabel(ps)]);

  const size = find(/L × W × H/);
  if (size) out.push([tidy(size.values[0]), "L × W × H (mm)"]);

  const wb = find(/^Wheelbase/i);
  if (wb && out.length < 5) out.push([span(wb, "mm"), "Wheelbase"]);

  return out.slice(0, 5);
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
  const hl = highlights(groups);
  const hlBox = main.querySelector(".highlights");
  if (hl.length) {
    hlBox.innerHTML = hl.map(([value, label]) => `<div><strong${/ × /.test(value) ? ' class="dims"' : ""}>${esc(value)}</strong><span>${esc(label)}</span></div>`).join("");
    hlBox.hidden = false;
  }
  const [info, ...rest] = groups;
  const trims = info.rows[0].values;
  const price = info.rows[1];
  const notes = [];
  const cols = trims.length;
  const cell = (x) => `<td>${esc(tidy(x) || "–")}</td>`;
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
