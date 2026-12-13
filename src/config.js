// Site settings. Fill these in before going live.
export const config = {
  // Test drive requests are sent to this address via the visitor's email app.
  // Leave empty to show the request summary on screen instead.
  bookingEmail: "",
  // Optional: a URL that accepts a JSON POST of each test drive request
  // (for example a form service or your own backend). Used before bookingEmail.
  bookingEndpoint: "",
  // Cities offered in the test drive form, e.g. ["City A", "City B"].
  // Leave empty to let visitors type their city.
  cities: [],
};
