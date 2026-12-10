/**
 * NavanCore — Capa Unificada de Productos y Carrito (Supabase + Fallback Local)
 * Compartida por index.html, mayorista.html y admin.html
 */
window.NavanStore = (function () {
    const PRODUCTS_KEY = "navancore_products_v2";
    const CART_KEY = "navancore_cart_v2";

    const CATEGORIES = ["AirPods", "Headsets", "Cargadores", "Covers", "Smartwatch", "Accesorios"];

    // 14 productos estrella validados contra NavanCore.xlsm y mercado AAA en Managua
    const DEFAULT_PRODUCTS = [
        {
            id: 4,
            name: "AirPods Pro 2",
            category: "AirPods",
            price: 680,
            wholesale_price: 490,
            wholesale_min_qty: 3,
            description: "Calidad AAA. Animación pop-up iOS, control táctil y estuche de carga USB-C.",
            images: ["assets/catalogo/airpods-pro-2.png"],
            active: true,
            sort_order: 1
        },
        {
            id: 1,
            name: "AirPods 4ta Gen",
            category: "AirPods",
            price: 630,
            wholesale_price: 460,
            wholesale_min_qty: 3,
            description: "Calidad AAA. Diseño ergonómico de 4ta generación, sonido nítido y conexión rápida.",
            images: ["assets/catalogo/airpods-4ta.png"],
            active: true,
            sort_order: 2
        },
        {
            id: 2,
            name: "AirPods Max",
            category: "Headsets",
            price: 920,
            wholesale_price: 660,
            wholesale_min_qty: 3,
            description: "Calidad AAA. Diadema completa con almohadillas suaves, bajos potentes y Smart Case.",
            images: ["assets/catalogo/airpods-max.png"],
            active: true,
            sort_order: 3
        },
        {
            id: 3,
            name: "AirPods Max P9",
            category: "Headsets",
            price: 350,
            wholesale_price: 230,
            wholesale_min_qty: 5,
            description: "Diadema Bluetooth ligera estilo Max con excelente rendimiento para uso diario.",
            images: ["assets/catalogo/airpods-max-p9.png"],
            active: true,
            sort_order: 4
        },
        {
            id: 16,
            name: "JBL Tune 510BT",
            category: "Headsets",
            price: 560,
            wholesale_price: 380,
            wholesale_min_qty: 3,
            description: "Calidad AAA. Diadema plegable ligera con graves potentes y batería duradera.",
            images: ["assets/catalogo/jbl-tune-510bt.png"],
            active: true,
            sort_order: 5
        },
        {
            id: 6,
            name: "Audífono Celebrat A35",
            category: "Headsets",
            price: 580,
            wholesale_price: 370,
            wholesale_min_qty: 3,
            description: "Sonido envolvente, diadema resistente y almohadillas acolchadas de gran comodidad.",
            images: ["assets/catalogo/celebrat-a35.png"],
            active: true,
            sort_order: 6
        },
        {
            id: 7,
            name: "Battery Pack MagSafe",
            category: "Cargadores",
            price: 620,
            wholesale_price: 430,
            wholesale_min_qty: 3,
            description: "Batería portátil magnética sin cables para iPhone con fijación MagSafe.",
            images: ["assets/catalogo/battery-pack-magsafe.png"],
            active: true,
            sort_order: 7
        },
        {
            id: 18,
            name: "Kit Completo 35W Apple",
            category: "Cargadores",
            price: 350,
            wholesale_price: 230,
            wholesale_min_qty: 5,
            description: "Cubo doble puerto USB-C de 35W con cable incluido para carga rápida estable.",
            images: ["assets/catalogo/kit-completo-35w-apple.png"],
            active: true,
            sort_order: 8
        },
        {
            id: 19,
            name: "Kit Completo 45W Samsung",
            category: "Cargadores",
            price: 380,
            wholesale_price: 260,
            wholesale_min_qty: 5,
            description: "Kit Super Fast Charging 45W con cable USB-C a USB-C incluido.",
            images: ["assets/catalogo/kit-completo-45w-samsung.png"],
            active: true,
            sort_order: 9
        },
        {
            id: 11,
            name: "Cargador Samsung 25W Tipo C",
            category: "Cargadores",
            price: 290,
            wholesale_price: 200,
            wholesale_min_qty: 5,
            description: "Cargador rápido 25W Tipo C completo con cable incluido.",
            images: ["assets/catalogo/cargador-samsung-25w.png"],
            active: true,
            sort_order: 10
        },
        {
            id: 15,
            name: "iPhone Cover Magnético 14 / 15",
            category: "Covers",
            price: 340,
            wholesale_price: 230,
            wholesale_min_qty: 5,
            description: "Protector con aro magnético MagSafe integrado y bordes reforzados.",
            images: ["assets/catalogo/iphone-cover-magnetico-14-15.png"],
            active: true,
            sort_order: 11
        },
        {
            id: 14,
            name: "iPhone Cover 15 / 16 / 17 Pro Max",
            category: "Covers",
            price: 210,
            wholesale_price: 140,
            wholesale_min_qty: 5,
            description: "Funda protectora con ajuste preciso y protección elevada para cámaras.",
            images: ["assets/catalogo/iphone-cover-15-16-17-promax.png"],
            active: true,
            sort_order: 12
        },
        {
            id: 20,
            name: "Samsung Cover S24 / S25 / S26",
            category: "Covers",
            price: 190,
            wholesale_price: 125,
            wholesale_min_qty: 5,
            description: "Cover protector ligero y resistente para la serie Samsung Galaxy S.",
            images: ["assets/catalogo/samsung-cover-s24-s25-s26.png"],
            active: true,
            sort_order: 13
        },
        {
            id: 21,
            name: "Ultra Smartwatch P793",
            category: "Smartwatch",
            price: 650,
            wholesale_price: 450,
            wholesale_min_qty: 3,
            description: "Reloj inteligente estilo Ultra con llamadas Bluetooth, notificaciones y modo deportivo.",
            images: ["assets/catalogo/ultra-smartwatch-p793.png"],
            active: true,
            sort_order: 14
        }
    ];

    function normalizeProduct(p) {
        let imgs = [];
        if (Array.isArray(p.images)) {
            imgs = p.images.map(s => String(s || "").trim()).filter(Boolean);
        } else if (typeof p.images === "string" && p.images.trim()) {
            try {
                const parsed = JSON.parse(p.images);
                if (Array.isArray(parsed)) imgs = parsed.filter(Boolean);
                else imgs = [p.images.trim()];
            } catch (e) {
                imgs = [p.images.trim()];
            }
        }
        if (imgs.length === 0 && p.image) {
            imgs = [String(p.image).trim()];
        }
        return {
            id: Number(p.id),
            name: String(p.name || "").trim(),
            category: String(p.category || "Accesorios").trim(),
            price: Number(p.price) || 0,
            wholesale_price: Number(p.wholesale_price ?? p.wholesalePrice) || 0,
            wholesale_min_qty: Math.max(1, Number(p.wholesale_min_qty ?? p.wholesaleMinQty) || 3),
            description: String(p.description || "").trim(),
            images: imgs,
            image: imgs[0] || "assets/logo.png",
            active: p.active !== false,
            sort_order: Number(p.sort_order) || 0
        };
    }

    function readLocalProducts() {
        try {
            const raw = localStorage.getItem(PRODUCTS_KEY);
            if (!raw) {
                localStorage.setItem(PRODUCTS_KEY, JSON.stringify(DEFAULT_PRODUCTS));
                return DEFAULT_PRODUCTS.map(normalizeProduct);
            }
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed) && parsed.length > 0) {
                return parsed.map(normalizeProduct);
            }
        } catch (e) {}
        return DEFAULT_PRODUCTS.map(normalizeProduct);
    }

    function writeLocalProducts(list) {
        const clean = list.map(normalizeProduct);
        localStorage.setItem(PRODUCTS_KEY, JSON.stringify(clean));
        return clean;
    }

    async function getProducts(options = {}) {
        const includeInactive = Boolean(options.includeInactive);
        const client = window.NavanSupabase ? window.NavanSupabase.getClient() : null;
        const cfg = window.NavanSupabase ? window.NavanSupabase.getConfig() : { table: "products" };

        if (client) {
            try {
                let query = client.from(cfg.table).select("*").order("sort_order", { ascending: true }).order("id", { ascending: true });
                if (!includeInactive) {
                    query = query.eq("active", true);
                }
                const { data, error } = await query;
                if (!error && Array.isArray(data)) {
                    const normalized = data.map(normalizeProduct);
                    if (normalized.length > 0 || includeInactive) {
                        return { source: "supabase", items: normalized };
                    }
                }
            } catch (e) {
                console.warn("Supabase fallback a modo local:", e);
            }
        }

        let local = readLocalProducts();
        if (!includeInactive) {
            local = local.filter(p => p.active);
        }
        return { source: "local", items: local };
    }

    async function saveProduct(productData) {
        const client = window.NavanSupabase ? window.NavanSupabase.getClient() : null;
        const cfg = window.NavanSupabase ? window.NavanSupabase.getConfig() : { table: "products" };

        const payload = {
            name: String(productData.name || "").trim(),
            category: String(productData.category || "Accesorios").trim(),
            price: Number(productData.price) || 0,
            wholesale_price: Number(productData.wholesale_price) || 0,
            wholesale_min_qty: Math.max(1, Number(productData.wholesale_min_qty) || 3),
            description: String(productData.description || "").trim(),
            images: Array.isArray(productData.images) ? productData.images.filter(Boolean) : [],
            active: productData.active !== false,
            sort_order: Number(productData.sort_order) || 0
        };

        if (client) {
            if (productData.id) {
                const { data, error } = await client
                    .from(cfg.table)
                    .update(payload)
                    .eq("id", productData.id)
                    .select()
                    .single();
                if (error) throw error;
                return { source: "supabase", item: normalizeProduct(data) };
            } else {
                const { data, error } = await client
                    .from(cfg.table)
                    .insert(payload)
                    .select()
                    .single();
                if (error) throw error;
                return { source: "supabase", item: normalizeProduct(data) };
            }
        }

        // Modo local
        const list = readLocalProducts();
        if (productData.id) {
            const idx = list.findIndex(p => Number(p.id) === Number(productData.id));
            const updated = normalizeProduct({ ...payload, id: Number(productData.id) });
            if (idx >= 0) list[idx] = updated;
            else list.push(updated);
            writeLocalProducts(list);
            return { source: "local", item: updated };
        } else {
            const nextId = list.reduce((max, p) => Math.max(max, Number(p.id) || 0), 0) + 1;
            const created = normalizeProduct({ ...payload, id: nextId, sort_order: list.length + 1 });
            list.push(created);
            writeLocalProducts(list);
            return { source: "local", item: created };
        }
    }

    async function deleteProduct(id) {
        const client = window.NavanSupabase ? window.NavanSupabase.getClient() : null;
        const cfg = window.NavanSupabase ? window.NavanSupabase.getConfig() : { table: "products" };

        if (client) {
            const { error } = await client.from(cfg.table).delete().eq("id", id);
            if (error) throw error;
            return { source: "supabase" };
        }

        const list = readLocalProducts().filter(p => Number(p.id) !== Number(id));
        writeLocalProducts(list);
        return { source: "local" };
    }

    async function uploadImageFile(file) {
        const client = window.NavanSupabase ? window.NavanSupabase.getClient() : null;
        const cfg = window.NavanSupabase ? window.NavanSupabase.getConfig() : { bucket: "product-images" };

        if (client) {
            const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
            const filePath = `products/${Date.now()}_${safeName}`;
            const { error } = await client.storage.from(cfg.bucket).upload(filePath, file, {
                cacheControl: "3600",
                upsert: false
            });
            if (error) throw error;
            const { data } = client.storage.from(cfg.bucket).getPublicUrl(filePath);
            return { source: "supabase", url: data.publicUrl };
        }

        // Modo local: comprimir suavemente para no saturar localStorage
        const dataUrl = await compressImageToDataUrl(file, 800, 0.82);
        return { source: "local", url: dataUrl };
    }

    function compressImageToDataUrl(file, maxSize = 800, quality = 0.82) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onerror = () => reject(new Error("No se pudo leer la imagen."));
            reader.onload = () => {
                const img = new Image();
                img.onerror = () => resolve(reader.result);
                img.onload = () => {
                    let { width, height } = img;
                    if (width > maxSize || height > maxSize) {
                        const ratio = Math.min(maxSize / width, maxSize / height);
                        width = Math.round(width * ratio);
                        height = Math.round(height * ratio);
                    }
                    const canvas = document.createElement("canvas");
                    canvas.width = width;
                    canvas.height = height;
                    const ctx = canvas.getContext("2d");
                    ctx.drawImage(img, 0, 0, width, height);
                    const mime = file.type === "image/png" ? "image/png" : "image/jpeg";
                    resolve(canvas.toDataURL(mime, quality));
                };
                img.src = reader.result;
            };
            reader.readAsDataURL(file);
        });
    }

    async function syncLocalToSupabase() {
        const client = window.NavanSupabase ? window.NavanSupabase.getClient() : null;
        const cfg = window.NavanSupabase ? window.NavanSupabase.getConfig() : { table: "products" };
        if (!client) throw new Error("Primero configura tu URL y Anon Key de Supabase.");

        const local = readLocalProducts();
        const rows = local.map((p, idx) => ({
            name: p.name,
            category: p.category,
            price: p.price,
            wholesale_price: p.wholesale_price,
            wholesale_min_qty: p.wholesale_min_qty,
            description: p.description,
            images: p.images,
            active: p.active,
            sort_order: idx + 1
        }));

        const { data, error } = await client.from(cfg.table).insert(rows).select();
        if (error) throw error;
        return data.length;
    }

    function resetLocalDefaults() {
        writeLocalProducts(DEFAULT_PRODUCTS);
        return DEFAULT_PRODUCTS.map(normalizeProduct);
    }

    /* ---------- Carrito compartido entre index.html y mayorista.html ---------- */
    function getCart() {
        try {
            const raw = localStorage.getItem(CART_KEY);
            const parsed = JSON.parse(raw || "[]");
            return Array.isArray(parsed) ? parsed : [];
        } catch (e) {
            return [];
        }
    }

    function saveCart(items) {
        try {
            localStorage.setItem(CART_KEY, JSON.stringify(items));
        } catch (e) {}
        return items;
    }

    function formatNIO(amount) {
        return "C$" + Math.round(Number(amount) || 0).toLocaleString("es-NI");
    }

    return {
        CATEGORIES,
        DEFAULT_PRODUCTS,
        getProducts,
        saveProduct,
        deleteProduct,
        uploadImageFile,
        syncLocalToSupabase,
        resetLocalDefaults,
        getCart,
        saveCart,
        formatNIO
    };
})();
