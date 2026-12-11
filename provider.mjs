const kinds = ["movie","audio"];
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

export const doors = {
    "home.getRows": (_params, catalog) => [{ id: "cuytv-plugin-own-server", title, items: items(catalog) }],
    "catalog.search": ({ query }, catalog) => {
        if (typeof query !== "string") throw new TypeError("La consulta debe ser texto");
        const text = query.trim().toLocaleLowerCase("es");
        return items(catalog).filter((item) => [item.title, ...item.genres]
            .some((field) => typeof field === "string" && field.toLocaleLowerCase("es").includes(text)));
    }
};
