import { resolve } from "node:path";

export default {
  base: "./",
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, "index.html"),
        car: resolve(import.meta.dirname, "car.html"),
        testDrive: resolve(import.meta.dirname, "test-drive.html"),
      },
    },
  },
};
