import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { doors } from "./provider.mjs";

const catalog = JSON.parse(await readFile(process.argv[2] ?? "catalog.example.json", "utf8"));
const port = Number(process.argv[3] ?? "8080");
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Puerto inválido");
const payload = JSON.stringify({ items: doors["home.getRows"]({}, catalog)[0].items });
createServer((request, response) => {
    if (request.method === "GET" && request.url === "/catalog.json") {
        response.writeHead(200, { "content-type": "application/json; charset=utf-8" });
        response.end(payload);
    } else {
        response.writeHead(404).end();
    }
}).listen(port, "127.0.0.1", () => console.log("Catálogo local en http://127.0.0.1:" + port + "/catalog.json"));
