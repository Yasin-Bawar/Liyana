# Liyana

English Liyana car showroom built with Vite and vanilla JavaScript.

Use Node.js 24 and run `npm ci`, then `npm run dev`.
Run `npm run build` to generate the static site in `dist/` and `npm run preview` to check it locally.

## Pages

- `index.html`: all 27 Liyana models, grouped into Hybrid, Electric and Gasoline.
- `car.html?id=<id>`: "View Details": price, photo and the full specification table (English), with a "Show differences only" switch.
- `test-drive.html?id=<id>`: "Book a Test Drive" form (model, name, phone, city).

## Data

- `src/data/vehicles.json`: model names, guide prices (CNY), drivetrain and photo path.
- `public/data/specs/<id>.json`: specification tables, translated to English.
- `public/images/cars/<id>.png`: car photos. `public/images/hero.jpg`: landing banner.

## Settings (`src/config.js`)

- `bookingEndpoint`: URL that receives each test drive request as a JSON POST.
- `bookingEmail`: if no endpoint is set, the form opens the visitor's email app addressed here.
- `cities`: optional list of cities for the form; when empty, visitors type their city.

If neither `bookingEndpoint` nor `bookingEmail` is set, the form only shows the request on screen.
