// Build do Pages: monta dist/ com a pagina, os assets e o
// security.txt em dist/.well-known/security.txt, que e o caminho
// publicado conferido pelo uptime e pela auditoria.
import { mkdirSync, cpSync, existsSync, rmSync } from "node:fs";
rmSync("dist", { recursive: true, force: true });
mkdirSync("dist/.well-known", { recursive: true });
for (const p of ["index.html", "manifest.webmanifest", "robots.txt", "sitemap.xml", "icon.svg", "src", "data"]) {
  if (existsSync(p)) cpSync(p, "dist/" + p, { recursive: true });
}
cpSync(".well-known/security.txt", "dist/.well-known/security.txt");
console.log("build OK em dist/ com .well-known/security.txt");
