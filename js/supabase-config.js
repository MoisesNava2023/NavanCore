/**
 * NavanCore — Configuración de Supabase
 * ------------------------------------------------------------
 * Cuando crees tu proyecto en Supabase, puedes:
 *   A) Pegar tu URL y Anon Key aquí mismo (para producción), o
 *   B) Configurarlas visualmente desde admin.html (se guardan en el navegador).
 * Mientras ambos estén vacíos, la web y el admin funcionan al 100% en modo local.
 */
window.NAVANCORE_SUPABASE_DEFAULTS = {
    url: "https://bekpnsujivloppnoywkf.supabase.co",
    anonKey: "sb_publishable_6MgJ6pJtcDPfhUuNXWXUgQ_V7sM9fBX",
    table: "products",
    bucket: "product-images"
};

window.NavanSupabase = (function () {
    const CONFIG_KEY = "navancore_supabase_config_v1";
    let cachedClient = null;
    let cachedSignature = "";

    function cleanUrl(raw) {
        return String(raw || "")
            .trim()
            .replace(/\/rest\/v1\/?$/i, "")
            .replace(/\/+$/, "");
    }

    function getConfig() {
        let saved = {};
        try {
            saved = JSON.parse(localStorage.getItem(CONFIG_KEY) || "{}");
        } catch (e) {
            saved = {};
        }
        const defaults = window.NAVANCORE_SUPABASE_DEFAULTS || {};
        return {
            url: cleanUrl(saved.url || defaults.url || ""),
            anonKey: (saved.anonKey || defaults.anonKey || "").trim(),
            table: saved.table || defaults.table || "products",
            bucket: saved.bucket || defaults.bucket || "product-images"
        };
    }

    function saveConfig(cfg) {
        const clean = {
            url: cleanUrl(cfg.url || ""),
            anonKey: (cfg.anonKey || "").trim(),
            table: (cfg.table || "products").trim() || "products",
            bucket: (cfg.bucket || "product-images").trim() || "product-images"
        };
        localStorage.setItem(CONFIG_KEY, JSON.stringify(clean));
        cachedClient = null;
        cachedSignature = "";
        return clean;
    }

    function clearConfig() {
        localStorage.removeItem(CONFIG_KEY);
        cachedClient = null;
        cachedSignature = "";
    }

    function isConfigured() {
        const cfg = getConfig();
        return Boolean(cfg.url && cfg.anonKey && cfg.url.startsWith("http"));
    }

    function getClient() {
        const cfg = getConfig();
        if (!cfg.url || !cfg.anonKey) return null;
        if (!window.supabase || typeof window.supabase.createClient !== "function") {
            return null;
        }
        const sig = cfg.url + "::" + cfg.anonKey;
        if (!cachedClient || cachedSignature !== sig) {
            cachedClient = window.supabase.createClient(cfg.url, cfg.anonKey);
            cachedSignature = sig;
        }
        return cachedClient;
    }

    return {
        getConfig,
        saveConfig,
        clearConfig,
        isConfigured,
        getClient
    };
})();
