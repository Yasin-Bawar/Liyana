import "./style.css";
import { cars } from "./models.js";

const modal = document.querySelector("dialog"),
  site = "https://www.sgmw.com.cn";
let grid, category;
cars.forEach(([name, price, path], i) => {
  if ([0, 7, 22].includes(i)) {
    category = { 0: "Hybrid", 7: "Electric", 22: "Gasoline" }[i];
    const section = document.createElement("section");
    section.id = category;
    section.innerHTML =
      "<h2>" + category + ' Models</h2><div class="grid"></div>';
    document.querySelector("main").append(section);
    grid = section.lastChild;
  }
  const card = document.createElement("article"),
    type = category;
  card.innerHTML = `<strong>${name}</strong><small>${price}</small><img alt="${name}" src="images/${i + 2}.png"><div class="row"><button>View Details</button><a href="${site + path}">Test Drive</a></div>`;
  card.querySelector("button").onclick = () => {
    modal.querySelector("small").textContent = "Wuling Silver Badge / " + type;
    modal.querySelector("h2").textContent = name;
    modal.querySelector("img").src = card.querySelector("img").src;
    modal.querySelector("p").textContent = price + " CNY";
    modal.querySelector("a").href = site + path;
    modal.showModal();
  };
  grid.append(card);
});
