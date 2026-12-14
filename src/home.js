import { layout, vehicles, POWER, POWER_COPY, yuan, carUrl, driveUrl, esc, ARROW, ctaBand, revealOnScroll } from "./common.js";

layout("home");

// Live figures for the glass card in the hero.
document.querySelector(".hero-facts").innerHTML = [
  [vehicles.length, "Models"],
  [Object.keys(POWER).filter((k) => vehicles.some((v) => v.power === k)).length, "Powertrains"],
  [yuan(Math.min(...vehicles.map((v) => v.min))), "Starting price"],
]
  .map(([n, l]) => `<div><dt>${n}</dt><dd>${l}</dd></div>`)
  .join("");

const main = document.querySelector("#models");
const groups = Object.entries(POWER)
  .map(([key, label]) => ({ key, label, list: vehicles.filter((v) => v.power === key) }))
  .filter((g) => g.list.length);

// Hero image for each category tile: its most expensive model.
const lead = (list) => [...list].sort((a, b) => b.max - a.max)[0];

main.innerHTML = `
  <section class="intro wrap">
    <div class="intro-head" data-reveal>
      <p class="eyebrow">Find your Liyana</p>
      <h2>${vehicles.length} models. Three ways to drive.</h2>
    </div>
    <div class="power-tiles">
      ${groups
        .map(
          (g, i) => `
        <a class="power-tile" href="#${g.key}" data-reveal style="--d:${i * 80}ms">
          <span class="power-count">${String(g.list.length).padStart(2, "0")} models</span>
          <strong>${g.label}</strong>
          <span class="power-from">From ${yuan(Math.min(...g.list.map((v) => v.min)))}</span>
          <img src="${lead(g.list).img}" alt="" loading="lazy" width="960" height="480">
          <span class="power-go">${ARROW}</span>
        </a>`,
        )
        .join("")}
    </div>
  </section>
  ${groups
    .map(
      (g, gi) => `
    <section class="range wrap" id="${g.key}">
      <div class="range-head" data-reveal>
        <div>
          <p class="eyebrow">${String(gi + 1).padStart(2, "0")} · ${g.list.length} models</p>
          <h2>${g.label}</h2>
        </div>
        <p class="range-copy">${POWER_COPY[g.key]}</p>
      </div>
      <div class="grid">
        ${g.list
          .map(
            (v, i) => `
          <article class="card" data-reveal style="--d:${(i % 3) * 70}ms">
            <div class="card-media"><img src="${v.img}" alt="${esc(v.name)}" loading="lazy" width="960" height="480"></div>
            <div class="card-body">
              <div class="card-title">
                <h3><a class="stretch" href="${carUrl(v)}">${esc(v.name)}</a></h3>
                <span class="tag tag-${g.key}">${g.label}</span>
              </div>
              <p class="card-price"><span>From</span> ${yuan(v.min)}</p>
              <div class="card-actions">
                <span class="link-arrow">View details ${ARROW}</span>
                <a class="btn btn-outline btn-sm" href="${driveUrl(v)}">Test drive</a>
              </div>
            </div>
          </article>`,
          )
          .join("")}
      </div>
    </section>`,
    )
    .join("")}
  ${ctaBand()}`;

revealOnScroll(main);
if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
