// O GitHub Pages não conhece as rotas do React Router (/membros, /grupos...).
// Copiar o index.html para 404.html faz o Pages devolver a aplicação nessas rotas,
// e o React Router assume a partir daí.
import { copyFileSync } from "node:fs";
copyFileSync("dist/index.html", "dist/404.html");
console.log("dist/404.html criado");
