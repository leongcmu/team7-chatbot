import { defineConfig } from "vite";

export default defineConfig({
  // Retain the playground TypeScript settings for JSX and browser APIs.
  define: {
    "process.env.NODE_ENV": JSON.stringify("production"),
  },
  build: {
    outDir: "dist/embed",
    lib: {
      entry: "src/embed.tsx",
      name: "EdulingChatbotEmbed",
      formats: ["iife"],
      fileName: () => "eduling-chatbot.js",
    },
  },
});
