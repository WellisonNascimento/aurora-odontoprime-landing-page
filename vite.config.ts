import path from "node:path";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import { structuredDataJson } from "./src/lib/structuredData";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Política de segurança aplicada somente ao build de produção.
 * Como os scripts são servidos como arquivos (não inline), `script-src 'self'`
 * basta e não há hash para recalcular a cada mudança.
 * Em produção, replique também como cabeçalho HTTP e adicione
 * frame-ancestors, HSTS, X-Content-Type-Options e Permissions-Policy no servidor.
 */
const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data: https://images.pexels.com",
  "font-src 'self' data:",
  "connect-src 'self'",
  "form-action 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-src 'none'",
  "manifest-src 'self'",
].join("; ");

function contentSecurityPolicy(): Plugin {
  return {
    name: "aurora:csp",
    apply: "build",
    transformIndexHtml: {
      order: "post",
      handler: () => [
        {
          tag: "meta",
          attrs: { "http-equiv": "Content-Security-Policy", content: CONTENT_SECURITY_POLICY },
          injectTo: "head-prepend",
        },
      ],
    },
  };
}

/** Injeta o JSON-LD (Dentist + FAQPage) gerado do conteúdo, em dev e no build. */
function structuredData(): Plugin {
  return {
    name: "aurora:structured-data",
    transformIndexHtml: () => [
      {
        tag: "script",
        attrs: { type: "application/ld+json" },
        children: structuredDataJson(),
        injectTo: "head",
      },
    ],
  };
}

// https://vite.dev/config/
export default defineConfig({
  base: "./",
  plugins: [react(), contentSecurityPolicy(), structuredData()],
  resolve: {
    alias: { "@": path.resolve(__dirname, "src") },
  },
  build: {
    target: "es2020",
    cssCodeSplit: false,
  },
});
