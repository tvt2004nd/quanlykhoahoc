import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    // <--- Thêm phần này để buộc Vite pre-bundle qrcode.react
    include: ["qrcode.react"],
  },
});
