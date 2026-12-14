import { layout, vehicles, findVehicle, POWER, priceRange, esc } from "./common.js";
import { config } from "./config.js";

layout("drive");

const form = document.querySelector(".drive-form");
const select = form.model;
const msg = form.querySelector(".form-msg");
const img = document.querySelector(".drive-car img");

select.innerHTML =
  `<option value="">Choose a model</option>` +
  Object.entries(POWER)
    .map(
      ([key, label]) =>
        `<optgroup label="${label}">${vehicles
          .filter((v) => v.power === key)
          .map((v) => `<option value="${v.id}">${esc(v.name)}</option>`)
          .join("")}</optgroup>`,
    )
    .join("");

const cityField = document.querySelector("#city-field");
cityField.insertAdjacentHTML(
  "beforeend",
  config.cities.length
    ? `<select name="city" required><option value="">Choose your city</option>${config.cities.map((c) => `<option>${esc(c)}</option>`).join("")}</select>`
    : `<input name="city" autocomplete="address-level2" placeholder="Your city" required>`,
);

function show(id) {
  const v = findVehicle(id);
  // No model chosen yet: show a car photo, but don't name a model the visitor hasn't picked.
  img.src = (v || vehicles[0]).img;
  img.alt = v ? v.name : "";
  const name = document.querySelector(".drive-name");
  name.textContent = v ? v.name : "Choose the model you'd like to drive";
  name.classList.toggle("is-empty", !v);
  document.querySelector(".drive-price").textContent = v ? priceRange(v) : "";
}

const initial = findVehicle(new URLSearchParams(location.search).get("id"));
if (initial) select.value = initial.id;
show(select.value);
select.onchange = () => {
  show(select.value);
  history.replaceState(null, "", select.value ? `?id=${select.value}` : location.pathname);
};

form.onsubmit = async (e) => {
  e.preventDefault();
  msg.className = "form-msg";
  const data = Object.fromEntries(new FormData(form));
  const v = findVehicle(data.model);
  const error = !v
    ? "Please choose a model."
    : !data.name.trim()
      ? "Please enter your name."
      : !/^[+\d][\d\s()-]{5,}$/.test(data.phone.trim())
        ? "Please enter a valid phone number."
        : !data.city.trim()
          ? "Please enter your city."
          : !form.agree.checked
            ? "Please tick the box to agree to be contacted."
            : "";
  if (error) {
    msg.textContent = error;
    msg.classList.add("error");
    return;
  }
  const request = { model: v.name, modelId: v.id, name: data.name.trim(), phone: data.phone.trim(), city: data.city.trim() };
  const summary = `Model: ${request.model}\nName: ${request.name}\nPhone: ${request.phone}\nCity: ${request.city}`;
  const button = form.querySelector("button");
  button.disabled = true;
  try {
    if (config.bookingEndpoint) {
      const res = await fetch(config.bookingEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request),
      });
      if (!res.ok) throw new Error(res.status);
      done(`Thank you, ${request.name}. Your test drive request for the ${request.model} has been sent. We will call you soon.`);
    } else if (config.bookingEmail) {
      location.href = `mailto:${config.bookingEmail}?subject=${encodeURIComponent("Test drive request: " + request.model)}&body=${encodeURIComponent(summary)}`;
      done(`Your email app should open with your request for the ${request.model}. Please press send to complete your booking.`);
    } else {
      done(`Thank you, ${request.name}. Please share these details with your Liyana sales advisor to confirm your test drive:\n\n${summary}`);
    }
  } catch {
    msg.textContent = "Sorry, your request could not be sent. Please try again.";
    msg.classList.add("error");
  } finally {
    button.disabled = false;
  }
};

function done(text) {
  msg.textContent = text;
  msg.classList.add("ok");
}
