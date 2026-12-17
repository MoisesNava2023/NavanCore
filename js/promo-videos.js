/**
 * NavanCore — Gestión de Videos Promocionales 16:9 (Supabase + Fallback Local)
 * Compartido por index.html (carrusel automático ligero) y admin.html (panel CRUD + subida a Supabase)
 */
window.NavanPromoVideos = (function () {
    const LOCAL_KEY = "navancore_promo_videos_v1";
    const TABLE_NAME = "promo_videos";
    const BUCKET_NAME = "promo-videos";

    const SEASONS = ["General", "Promociones", "Black Friday", "Navidad"];

    const DEFAULT_PROMO_VIDEOS = [
        {
            id: 1,
            slug: "promo-01-experiencia-navancore",
            title: "Experiencia Completa NavanCore",
            subtitle: "De Facebook a tu puerta: confirmación por WhatsApp, envío en ruta, tarjeta oficial y cambio garantizado.",
            season: "General",
            video_url: "assets/videos/promos/promo-01-experiencia-navancore.mp4",
            poster_url: "assets/videos/promos/promo-01-experiencia-navancore.jpg",
            active: true,
            sort_order: 1
        },
        {
            id: 2,
            slug: "promo-02-catalogo-mayorista",
            title: "Catálogo, Mejores Precios y Mayorista",
            subtitle: "Audio, relojes inteligentes, cargadores y accesorios al detalle o con tarifas mayoristas.",
            season: "General",
            video_url: "assets/videos/promos/promo-02-catalogo-mayorista.mp4",
            poster_url: "assets/videos/promos/promo-02-catalogo-mayorista.jpg",
            active: true,
            sort_order: 2
        },
        {
            id: 3,
            slug: "promo-03-servicios-integrales",
            title: "Servicios Profesionales Integrales",
            subtitle: "Soporte y Laptops, Seguridad CCTV 24/7 y Desarrollo de Sistemas con bases de datos Oracle.",
            season: "General",
            video_url: "assets/videos/promos/promo-03-servicios-integrales.mp4",
            poster_url: "assets/videos/promos/promo-03-servicios-integrales.jpg",
            active: true,
            sort_order: 3
        },
        {
            id: 4,
            slug: "promo-04-black-friday",
            title: "Black Friday NavanCore",
            subtitle: "Descuentos especiales en tecnología al detalle y mayorista con envío hasta tu puerta.",
            season: "Black Friday",
            video_url: "assets/videos/promos/promo-04-black-friday.mp4",
            poster_url: "assets/videos/promos/promo-04-black-friday.jpg",
            active: false,
            sort_order: 4
        },
        {
            id: 5,
            slug: "promo-05-navidad",
            title: "Navidad NavanCore",
            subtitle: "Regala tecnología con intención: audífonos, relojes y accesorios con garantía de cambio.",
            season: "Navidad",
            video_url: "assets/videos/promos/promo-05-navidad.mp4",
            poster_url: "assets/videos/promos/promo-05-navidad.jpg",
            active: false,
            sort_order: 5
        },
        {
            id: 6,
            slug: "promo-06-promociones",
            title: "Promociones Especiales NavanCore",
            subtitle: "Combos tecnológicos, ofertas de catálogo y precios exclusivos para emprendedores.",
            season: "Promociones",
            video_url: "assets/videos/promos/promo-06-promociones.mp4",
            poster_url: "assets/videos/promos/promo-06-promociones.jpg",
            active: false,
            sort_order: 6
        }
    ];

    function normalizeVideo(v) {
        return {
            id: Number(v.id) || 0,
            slug: String(v.slug || "").trim(),
            title: String(v.title || "Video Promocional").trim(),
            subtitle: String(v.subtitle || "").trim(),
            season: String(v.season || "General").trim(),
            video_url: String(v.video_url || "").trim(),
            poster_url: String(v.poster_url || "").trim(),
            active: v.active !== false,
            sort_order: Number(v.sort_order) || 0
        };
    }

    function readLocal() {
        try {
            const raw = localStorage.getItem(LOCAL_KEY);
            if (!raw) {
                localStorage.setItem(LOCAL_KEY, JSON.stringify(DEFAULT_PROMO_VIDEOS));
                return DEFAULT_PROMO_VIDEOS.map(normalizeVideo);
            }
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed) && parsed.length > 0) {
                return parsed.map(normalizeVideo);
            }
        } catch (e) {}
        return DEFAULT_PROMO_VIDEOS.map(normalizeVideo);
    }

    function writeLocal(list) {
        const clean = list.map(normalizeVideo);
        try {
            localStorage.setItem(LOCAL_KEY, JSON.stringify(clean));
        } catch (e) {}
        return clean;
    }

    async function getPromoVideos(options = {}) {
        const includeInactive = Boolean(options.includeInactive);
        const client = window.NavanSupabase ? window.NavanSupabase.getClient() : null;

        if (client) {
            try {
                let q = client
                    .from(TABLE_NAME)
                    .select("*")
                    .order("sort_order", { ascending: true })
                    .order("id", { ascending: true });
                if (!includeInactive) {
                    q = q.eq("active", true);
                }
                const { data, error } = await q;
                if (!error && Array.isArray(data)) {
                    const normalized = data.map(normalizeVideo);
                    if (normalized.length > 0 || includeInactive) {
                        return { source: "supabase", items: normalized };
                    }
                }
            } catch (e) {
                console.warn("Supabase promo_videos fallback a modo local:", e);
            }
        }

        let local = readLocal().sort((a, b) => (a.sort_order - b.sort_order) || (a.id - b.id));
        if (!includeInactive) {
            local = local.filter((v) => v.active);
        }
        return { source: "local", items: local };
    }

    async function savePromoVideo(videoData) {
        const client = window.NavanSupabase ? window.NavanSupabase.getClient() : null;
        const slugBase =
            String(videoData.slug || videoData.title || "video")
                .toLowerCase()
                .normalize("NFD")
                .replace(/[\u0300-\u036f]/g, "")
                .replace(/[^a-z0-9]+/g, "-")
                .replace(/^-|-$/g, "") || `promo-${Date.now()}`;

        const payload = {
            slug: videoData.slug ? String(videoData.slug).trim() : `${slugBase}-${Date.now().toString().slice(-4)}`,
            title: String(videoData.title || "").trim(),
            subtitle: String(videoData.subtitle || "").trim(),
            season: String(videoData.season || "General").trim(),
            video_url: String(videoData.video_url || "").trim(),
            poster_url: String(videoData.poster_url || "").trim(),
            active: videoData.active !== false,
            sort_order: Number(videoData.sort_order) || 1
        };

        if (client) {
            if (videoData.id) {
                const { data, error } = await client
                    .from(TABLE_NAME)
                    .update(payload)
                    .eq("id", videoData.id)
                    .select()
                    .single();
                if (error) throw error;
                return { source: "supabase", item: normalizeVideo(data) };
            } else {
                const { data, error } = await client
                    .from(TABLE_NAME)
                    .insert(payload)
                    .select()
                    .single();
                if (error) throw error;
                return { source: "supabase", item: normalizeVideo(data) };
            }
        }

        const list = readLocal();
        if (videoData.id) {
            const idx = list.findIndex((x) => Number(x.id) === Number(videoData.id));
            const updated = normalizeVideo({ ...payload, id: Number(videoData.id) });
            if (idx >= 0) list[idx] = updated;
            else list.push(updated);
            writeLocal(list);
            return { source: "local", item: updated };
        } else {
            const nextId = list.reduce((m, x) => Math.max(m, Number(x.id) || 0), 0) + 1;
            const created = normalizeVideo({ ...payload, id: nextId });
            list.push(created);
            writeLocal(list);
            return { source: "local", item: created };
        }
    }

    async function deletePromoVideo(id) {
        const client = window.NavanSupabase ? window.NavanSupabase.getClient() : null;
        if (client) {
            const { error } = await client.from(TABLE_NAME).delete().eq("id", id);
            if (error) throw error;
            return { source: "supabase" };
        }
        const list = readLocal().filter((x) => Number(x.id) !== Number(id));
        writeLocal(list);
        return { source: "local" };
    }

    async function uploadPromoFile(file, folder = "videos") {
        const client = window.NavanSupabase ? window.NavanSupabase.getClient() : null;
        if (!client) {
            throw new Error("Conecta e inicia sesión en Supabase para subir archivos de video.");
        }
        const safeName = String(file.name || "promo.mp4").replace(/[^a-zA-Z0-9._-]/g, "_");
        const filePath = `${folder}/${Date.now()}_${safeName}`;
        const { error } = await client.storage.from(BUCKET_NAME).upload(filePath, file, {
            cacheControl: "31536000",
            upsert: true,
            contentType: file.type || (folder === "videos" ? "video/mp4" : "image/jpeg")
        });
        if (error) throw error;
        const { data } = client.storage.from(BUCKET_NAME).getPublicUrl(filePath);
        return { source: "supabase", url: data.publicUrl, path: filePath };
    }

    /**
     * Botón de 1 clic desde admin.html:
     * Descarga los videos/posters locales empaquetados en assets/videos/promos/,
     * los sube al bucket Supabase `promo-videos` y los registra en la tabla `promo_videos`.
     */
    async function syncLocalPromosToSupabase(onProgress) {
        const client = window.NavanSupabase ? window.NavanSupabase.getClient() : null;
        if (!client) throw new Error("Primero configura e inicia sesión en Supabase.");

        let uploadedCount = 0;
        const total = DEFAULT_PROMO_VIDEOS.length;

        for (let i = 0; i < total; i++) {
            const item = DEFAULT_PROMO_VIDEOS[i];
            if (typeof onProgress === "function") {
                onProgress(`Subiendo ${i + 1}/${total}: ${item.title}...`);
            }

            let finalVideoUrl = item.video_url;
            let finalPosterUrl = item.poster_url;

            try {
                const vResp = await fetch(item.video_url);
                if (vResp.ok) {
                    const vBlob = await vResp.blob();
                    const vPath = `videos/${item.slug}.mp4`;
                    const { error: vErr } = await client.storage.from(BUCKET_NAME).upload(vPath, vBlob, {
                        cacheControl: "31536000",
                        upsert: true,
                        contentType: "video/mp4"
                    });
                    if (!vErr) {
                        finalVideoUrl = client.storage.from(BUCKET_NAME).getPublicUrl(vPath).data.publicUrl;
                    }
                }
            } catch (e) {
                console.warn("No se pudo subir MP4 local, se mantiene ruta:", item.slug, e);
            }

            try {
                if (item.poster_url) {
                    const pResp = await fetch(item.poster_url);
                    if (pResp.ok) {
                        const pBlob = await pResp.blob();
                        const pPath = `posters/${item.slug}.jpg`;
                        const { error: pErr } = await client.storage.from(BUCKET_NAME).upload(pPath, pBlob, {
                            cacheControl: "31536000",
                            upsert: true,
                            contentType: "image/jpeg"
                        });
                        if (!pErr) {
                            finalPosterUrl = client.storage.from(BUCKET_NAME).getPublicUrl(pPath).data.publicUrl;
                        }
                    }
                }
            } catch (e) {}

            const { error } = await client
                .from(TABLE_NAME)
                .upsert(
                    {
                        slug: item.slug,
                        title: item.title,
                        subtitle: item.subtitle,
                        season: item.season,
                        video_url: finalVideoUrl,
                        poster_url: finalPosterUrl,
                        active: item.active,
                        sort_order: item.sort_order
                    },
                    { onConflict: "slug" }
                );
            if (error) throw error;
            uploadedCount++;
        }

        return uploadedCount;
    }

    return {
        SEASONS,
        DEFAULT_PROMO_VIDEOS,
        getPromoVideos,
        savePromoVideo,
        deletePromoVideo,
        uploadPromoFile,
        syncLocalPromosToSupabase
    };
})();
