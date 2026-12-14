import { layout, findVehicle, vehicles, POWER, priceRange, carUrl, driveUrl, yuan, esc, ARROW, ctaBand, revealOnScroll } from "./common.js";

layout();

const main = document.querySelector("#car");
const v = findVehicle(new URLSearchParams(location.search).get("id"));

if (!v) {
  main.innerHTML = `
    <section class="car-hero car-hero-empty">
      <div class="wrap">
        <p class="eyebrow eyebrow-light">Not found</p>
        <h1>We couldn't find that model.</h1>
        <a class="btn btn-light btn-lg" href="index.html#models">See all models ${ARROW}</a>
      </div>
    </section>`;
} else {
  document.title = `Liyana | ${v.name}`;
  const desc = `${v.name} (Liyana, ${POWER[v.power].toLowerCase()}): ${priceRange(v)}. Photos, key figures and full specifications at Liyana.`;
  document.querySelector('meta[name="description"]')?.setAttribute("content", desc);
  document.querySelector('meta[property="og:title"]')?.setAttribute("content", document.title);
  document.querySelector('meta[property="og:description"]')?.setAttribute("content", desc);
  const similar = vehicles.filter((x) => x.power === v.power && x.id !== v.id && x.name !== v.name).slice(0, 3);
  main.innerHTML = `
    <section class="car-hero" id="overview">
      <div class="wrap car-hero-grid">
        <div class="car-copy">
          <a class="back-link" href="index.html#${v.power}">← ${POWER[v.power]} models</a>
          <p class="eyebrow eyebrow-light">Liyana · ${POWER[v.power]}</p>
          <h1>${esc(v.name)}</h1>
          <p class="car-price"><span>From</span> ${yuan(v.min)}${v.max > v.min ? `<small> to ${yuan(v.max)}</small>` : ""}</p>
          <p class="car-price-note">Manufacturer guide price (China)</p>
          <div class="car-ctas">
            <a class="btn btn-light btn-lg" href="${driveUrl(v)}">Book a test drive ${ARROW}</a>
            <a class="btn btn-glass btn-lg" href="#specs">Specifications</a>
          </div>
        </div>
        <div class="car-stage"><img src="${v.img}" alt="${esc(v.name)}" width="960" height="480"></div>
      </div>
      <div class="wrap"><div class="highlights" hidden></div></div>
    </section>
    <nav class="subnav" aria-label="On this page">
      <div class="wrap subnav-inner">
        <strong class="subnav-name">${esc(v.name)}</strong>
        <div class="subnav-links">
          <a href="#overview">Overview</a>
          <a href="#specs">Specifications</a>
          ${similar.length ? `<a href="#similar">Similar models</a>` : ""}
        </div>
        <a class="btn btn-dark btn-sm" href="${driveUrl(v)}">Book a test drive</a>
      </div>
    </nav>
    <section class="wrap specs" id="specs">
      <div class="specs-head">
        <div>
          <p class="eyebrow">Specifications</p>
          <h2>Compare every trim</h2>
        </div>
        <label class="switch"><input type="checkbox" id="diff"><span></span>Show differences only</label>
      </div>
      <div class="table-scroll"><p class="muted">Loading specifications…</p></div>
      <p class="note"></p>
    </section>
    ${
      similar.length
        ? `<section class="wrap similar" id="similar">
      <div class="range-head"><div><p class="eyebrow">More ${POWER[v.power].toLowerCase()} models</p><h2>You may also like</h2></div></div>
      <div class="grid">${similar
        .map(
          (x, i) => `
        <article class="card" data-reveal style="--d:${i * 70}ms">
          <div class="card-media"><img src="${x.img}" alt="${esc(x.name)}" loading="lazy" width="960" height="480"></div>
          <div class="card-body">
            <div class="card-title"><h3><a class="stretch" href="${carUrl(x)}">${esc(x.name)}</a></h3><span class="tag tag-${x.power}">${POWER[x.power]}</span></div>
            <p class="card-price"><span>From</span> ${yuan(x.min)}</p>
            <div class="card-actions"><span class="link-arrow">View details ${ARROW}</span><a class="btn btn-outline btn-sm" href="${driveUrl(x)}">Test drive</a></div>
          </div>
        </article>`,
        )
        .join("")}</div>
    </section>`
        : ""
    }
    ${ctaBand(v)}`;
  revealOnScroll(main);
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

// Render a spec value with icons for standard / optional / not available.
function specValue(x) {
  const t = tidy(x);
  if (!t || /^[-–—\/]$/.test(t)) return `<span class="no" aria-label="Not available">—</span>`;
  if (/^[○O]$/.test(t)) return `<span class="opt">Optional</span>`;
  return esc(t)
    .replace(/●\s*/g, `<i class="yes" aria-label="Standard"></i>`)
    .replace(/○\s*/g, `<span class="opt">Optional</span> `);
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
  const cell = (x) => `<td>${specValue(x)}</td>`;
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
    "Key: ✓ standard, Optional = available at extra cost, — not available." +
    " Specifications are for reference only and may change without notice; the actual vehicle prevails.";
  main.querySelector("#diff").onchange = (e) => box.classList.toggle("diff-only", e.target.checked);
}
