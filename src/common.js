import "@fontsource-variable/manrope";
import "./style.css";
import vehicles from "./data/vehicles.json";

export { vehicles };

export const POWER = {
  hybrid: "Hybrid",
  electric: "Electric",
  gasoline: "Gasoline",
};

export const POWER_COPY = {
  hybrid: "Electric driving for the daily commute, with a petrol engine for longer trips.",
  electric: "Zero-emission driving, from compact city cars to family SUVs and MPVs.",
  gasoline: "Proven petrol engines that are simple to own and quick to refuel.",
};

export const yuan = (n) => "¥" + Math.round(n).toLocaleString("en-US");

export const priceRange = (v) =>
  v.min === v.max ? yuan(v.min) : `${yuan(v.min)} – ${yuan(v.max)}`;

export const carUrl = (v) => `car.html?id=${v.id}`;
export const driveUrl = (v) => `test-drive.html?id=${v.id}`;

export const findVehicle = (id) => vehicles.find((v) => String(v.id) === String(id));

export const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export const ARROW = `<svg class="icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h9.5M8.5 3.5 13 8l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const NAV = [
  ["index.html#models", "Models", "home"],
  ["index.html#hybrid", "Hybrid"],
  ["index.html#electric", "Electric"],
  ["index.html#gasoline", "Gasoline"],
];

export function ctaBand(v) {
  return `
    <section class="cta-band">
      <div class="wrap cta-inner">
        <div>
          <p class="eyebrow">Test drive</p>
          <h2>${v ? `Feel the ${esc(v.name)} on the road.` : "See it. Sit in it. Drive it."}</h2>
          <p class="cta-copy">Choose a model and leave your details, and a Liyana advisor will arrange your drive.</p>
        </div>
        <a class="btn btn-light btn-lg" href="${v ? driveUrl(v) : "test-drive.html"}">Book a test drive ${ARROW}</a>
      </div>
    </section>`;
}

export function layout(active) {
  const header = document.createElement("header");
  header.className = "site-header";
  header.innerHTML = `
    <div class="wrap header-inner">
      <a class="brand" href="index.html" aria-label="Liyana home"><img class="logo-dark" src="Liyana.svg" alt="Liyana" width="170" height="34"><img class="logo-light" src="Liyana-light.svg" alt="" width="170" height="34"></a>
      <nav class="main-nav">${NAV.map(([href, label, key]) => `<a href="${href}"${key && key === active ? ' class="active"' : ""}>${label}</a>`).join("")}<a class="nav-drive" href="test-drive.html">Book a test drive</a></nav>
      <a class="btn btn-dark btn-sm header-cta${active === "drive" ? " active" : ""}" href="test-drive.html">Book a test drive</a>
      <button class="menu-toggle" aria-label="Menu" aria-expanded="false"><span></span><span></span></button>
    </div>`;
  const toggle = header.querySelector(".menu-toggle");
  toggle.onclick = () => {
    const open = header.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open);
    document.body.classList.toggle("menu-open", open);
  };
  header.querySelectorAll("a").forEach(
    (a) =>
      (a.onclick = () => {
        header.classList.remove("open");
        document.body.classList.remove("menu-open");
        toggle.setAttribute("aria-expanded", "false");
      }),
  );
  const onScroll = () => header.classList.toggle("scrolled", scrollY > 8);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  document.body.prepend(header);

  const footer = document.createElement("footer");
  footer.className = "site-footer";
  footer.innerHTML = `
    <div class="wrap footer-top">
      <div class="footer-brand">
        <img src="Liyana-light.svg" alt="Liyana" width="170" height="34">
        <p>Quality, comfortable cars for every day.</p>
      </div>
      <div class="footer-cols">
        <div>
          <h4>Models</h4>
          <a href="index.html#hybrid">Hybrid</a>
          <a href="index.html#electric">Electric</a>
          <a href="index.html#gasoline">Gasoline</a>
        </div>
        <div>
          <h4>Explore</h4>
          <a href="index.html#models">All models</a>
          <a href="test-drive.html">Book a test drive</a>
        </div>
      </div>
    </div>
    <div class="wrap footer-bottom">
      <span>© ${new Date().getFullYear()} Liyana</span>
      <span>Prices shown are manufacturer guide prices in China (CNY) and may differ locally.</span>
    </div>`;
  document.body.append(footer);

  revealOnScroll();
}

// Fade content up as it scrolls into view.
export function revealOnScroll(root = document) {
  const items = root.querySelectorAll("[data-reveal]:not(.is-in)");
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    items.forEach((el) => el.classList.add("is-in"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }
      }),
    { rootMargin: "0px 0px -8% 0px" },
  );
  items.forEach((el) => io.observe(el));
}
