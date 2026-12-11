import { createHash } from "node:crypto";

function readM3u(text, origin) {
    const base = new URL(origin);
    if (base.protocol !== "https:" || base.username || base.password || base.hash) {
        throw new Error("Usa una URL HTTPS sin credenciales");
    }
    const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/).map(line => line.trim()).filter(Boolean);
    if (!/^#EXTM3U(?:\s|$)/.test(lines[0] ?? "") || lines.some(line => /^#EXT-X-/i.test(line))) {
        throw new Error("Se requiere una lista M3U de canales");
    }

    const items = new Map();
    let pending;
    for (const line of lines.slice(1)) {
        if (/^#EXTINF:/i.test(line)) {
            let quoted = false;
            let separator = -1;
            for (let index = 0; index < line.length; index++) {
                const character = line[index];
                if (character === '"') quoted = !quoted;
                if (character === "," && !quoted) {
                    separator = index;
                    break;
                }
            }
            pending = undefined;
            if (separator < 0) continue;
            const tags = Object.fromEntries([...line.slice(0, separator)
                .matchAll(/([a-z][a-z0-9-]*)\s*=\s*(?:"([^"]*)"|([^\s,]+))/gi)]
                .map(match => [match[1].toLowerCase(), match[2] ?? match[3]]));
            const title = line.slice(separator + 1).trim() || tags["tvg-name"]?.trim();
            if (title) pending = { title, tags, group: tags["group-title"]?.trim() };
        } else if (/^#EXTGRP:/i.test(line)) {
            if (pending && !pending.group) pending.group = line.slice(8).trim();
        } else if (!line.startsWith("#") && pending) {
            const { title, tags, group } = pending;
            pending = undefined;
            const address = URL.canParse(line, base) ? new URL(line, base) : null;
            if (!address || address.protocol !== "https:" || address.username || address.password || address.hash) continue;
            const radio = tags.radio?.toLowerCase() === "true" || tags["tvg-type"]?.toLowerCase() === "radio";
            const station = tags["tvg-id"]?.trim();
            const stableKey = station ? [base.host, base.pathname, station].join(":") : address.href;
            const id = createHash("sha256").update(stableKey).digest("hex");
            if (!items.has(id)) items.set(id, {
                id, title: title.slice(0, 120), kind: radio ? "radio" : "channel",
                genres: [(group || (radio ? "Radio" : "TV en vivo")).slice(0, 80)], videoUrl: address.href
            });
            if (items.size > 500) throw new RangeError("La lista admite hasta 500 canales");
        }
    }
    return { items: [...items.values()] };
}

const kinds = ["movie", "audio", "channel", "radio"];
const title = "Mi servidor";

function items(catalog) {
    if (!Array.isArray(catalog.items)) throw new TypeError("El catálogo requiere items");
    return catalog.items.filter((item) => {
        if (typeof item?.id !== "string" || typeof item.title !== "string" ||
            !Array.isArray(item.genres) || !kinds.includes(item.kind)) return false;
        try {
            const url = new URL(item.videoUrl);
            return url.protocol === "https:" && !url.username && !url.password;
        } catch {
            return false;
        }
    }).map((item) => ({ ...item, ref: "cuytv-plugin-own-server/" + item.id }));
}

const normalize = (text) => text.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase("es");

export const doors = {
    "playlist.import": ({ text, origin }) => {
        if (typeof text !== "string" || Buffer.byteLength(text) > 512 * 1024) {
            throw new TypeError("La lista M3U excede el tamaño permitido");
        }
        return readM3u(text, origin);
    },
    "home.getRows": (_params, catalog) => [{ id: "cuytv-plugin-own-server", title, items: items(catalog) }],
    "catalog.search": ({ query }, catalog) => {
        if (typeof query !== "string") throw new TypeError("La consulta debe ser texto");
        const text = normalize(query.trim());
        return items(catalog).filter((item) => [item.title, ...item.genres]
            .some((field) => typeof field === "string" && normalize(field).includes(text)));
    }
};


