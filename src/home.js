import { layout, vehicles, POWER, priceRange, carUrl, driveUrl, esc } from "./common.js";

layout("home");

const main = document.querySelector("#models");
for (const [key, label] of Object.entries(POWER)) {
  const list = vehicles.filter((v) => v.power === key);
  if (!list.length) continue;
  const section = document.createElement("section");
  section.className = "range";
  section.id = key;
  section.innerHTML = `<h2>${label}</h2><div class="grid">${list
    .map(
      (v) => `
      <article class="card">
        <a class="card-link" href="${carUrl(v)}" aria-label="${esc(v.name)} details"></a>
        <h3>${esc(v.name)}</h3>
        <p class="price">${priceRange(v)}</p>
        <img src="${v.img}" alt="${esc(v.name)}" loading="lazy" width="960" height="480">
        <div class="card-btns">
          <a class="btn" href="${carUrl(v)}">View Details</a>
          <a class="btn" href="${driveUrl(v)}">Book a Test Drive</a>
        </div>
      </article>`,
    )
    .join("")}</div>`;
  main.append(section);
}

if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
