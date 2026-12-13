import "./style.css";
import vehicles from "./data/vehicles.json";

export { vehicles };

export const POWER = {
  hybrid: "Hybrid",
  electric: "Electric",
  gasoline: "Gasoline",
};

export const yuan = (n) => "¥" + Math.round(n).toLocaleString("en-US");

export const priceRange = (v) =>
  v.min === v.max ? yuan(v.min) : `${yuan(v.min)} – ${yuan(v.max)}`;

export const carUrl = (v) => `car.html?id=${v.id}`;
export const driveUrl = (v) => `test-drive.html?id=${v.id}`;

export const findVehicle = (id) => vehicles.find((v) => String(v.id) === String(id));

export const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const NAV = [
  ["index.html", "All Models", "home"],
  ["index.html#hybrid", "Hybrid"],
  ["index.html#electric", "Electric"],
  ["index.html#gasoline", "Gasoline"],
  ["test-drive.html", "Book a Test Drive", "drive"],
];

export function layout(active) {
  const header = document.createElement("header");
  header.className = "site-header";
  header.innerHTML = `
    <div class="wrap header-inner">
      <a class="brand" href="index.html" aria-label="Liyana home"><img src="Liyana.svg" alt="Liyana" width="200" height="40"></a>
      <button class="menu-toggle" aria-label="Menu" aria-expanded="false"><span></span><span></span><span></span></button>
      <nav>${NAV.map(([href, label, key]) => `<a href="${href}"${key && key === active ? ' class="active"' : ""}>${label}</a>`).join("")}</nav>
    </div>`;
  const toggle = header.querySelector(".menu-toggle");
  toggle.onclick = () => {
    const open = header.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open);
  };
  header.querySelectorAll("nav a").forEach((a) => (a.onclick = () => header.classList.remove("open")));
  document.body.prepend(header);

  const footer = document.createElement("footer");
  footer.className = "site-footer";
  footer.innerHTML = `
    <div class="wrap footer-top">
      <ul>
        <li><a href="index.html#hybrid">Hybrid models</a></li>
        <li><a href="index.html#electric">Electric models</a></li>
        <li><a href="index.html#gasoline">Gasoline models</a></li>
      </ul>
      <ul>
        <li><a href="test-drive.html">Book a Test Drive</a></li>
        <li><a href="index.html">All Models</a></li>
      </ul>
      <img class="footer-badge" src="Liyana-Badge.svg" alt="" width="96" height="57">
    </div>
    <div class="wrap footer-bottom">
      © ${new Date().getFullYear()} Liyana · Prices shown are manufacturer guide prices in China (CNY) and may differ locally.
    </div>`;
  document.body.append(footer);
}
