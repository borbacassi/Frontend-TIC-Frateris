import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Para o GitHub Pages, o site fica em https://usuario.github.io/nome-do-repositorio/
// Defina VITE_BASE=/nome-do-repositorio/ no build (o workflow já faz isso).
export default defineConfig({
  base: process.env.VITE_BASE ?? "/Frontend-TIC-Frateris/",
  plugins: [react(), tailwindcss()],
});
