(() => {
  const storageKey = "bodyvital.lang";

  const state = {
    lang: null,
    dict: null,
    basePrefix: window.location.pathname.includes("pages") ? "../" : "",
    ready: null,
  };

  function getByPath(obj, path) {
    return path.split(".").reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);
  }

  function t(key) {
    if (!state.dict) return undefined;
    return getByPath(state.dict, key);
  }

  async function loadLanguage(lang) {
    const url = `${state.basePrefix}assets/i18n/${lang}.json`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Failed to load i18n file: ${url}`);
    state.dict = await res.json();
    state.lang = lang;
    document.documentElement.lang = lang;
  }

  function applyTranslations(root = document) {
    if (!state.dict) return;

    root.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      const value = t(key);
      if (value === undefined) {
        console.warn(`[i18n] Missing key: ${key}`);
        return;
      }
      el.textContent = String(value);
    });

    root.querySelectorAll("[data-i18n-html]").forEach((el) => {
      const key = el.getAttribute("data-i18n-html");
      const value = t(key);
      if (value === undefined) {
        console.warn(`[i18n] Missing key: ${key}`);
        return;
      }
      el.innerHTML = String(value);
    });

    const attrMap = [
      ["data-i18n-alt", "alt"],
      ["data-i18n-title", "title"],
      ["data-i18n-placeholder", "placeholder"],
      ["data-i18n-aria-label", "aria-label"],
    ];

    for (const [dataAttr, targetAttr] of attrMap) {
      root.querySelectorAll(`[${dataAttr}]`).forEach((el) => {
        const key = el.getAttribute(dataAttr);
        const value = t(key);
        if (value === undefined) {
          console.warn(`[i18n] Missing key: ${key}`);
          return;
        }
        el.setAttribute(targetAttr, String(value));
      });
    }

    root.querySelectorAll("meta[data-i18n-content]").forEach((el) => {
      const key = el.getAttribute("data-i18n-content");
      const value = t(key);
      if (value === undefined) {
        console.warn(`[i18n] Missing key: ${key}`);
        return;
      }
      el.setAttribute("content", String(value));
    });
  }

  function resolveInitialLanguage() {
    const urlLang = new URLSearchParams(window.location.search).get("lang");
    if (urlLang) return urlLang;

    const stored = localStorage.getItem(storageKey);
    if (stored) return stored;

    return "de";
  }

  async function setLanguage(lang) {
    localStorage.setItem(storageKey, lang);
    await loadLanguage(lang);
    applyTranslations(document);
    updateLanguageSwitcher(document);
  }

  function updateLanguageSwitcher(root = document) {
    const buttons = root.querySelectorAll(".lang-btn[data-lang]");
    if (!buttons.length) return;
    buttons.forEach((btn) => {
      const isActive = btn.getAttribute("data-lang") === state.lang;
      btn.classList.toggle("is-active", isActive);
      btn.setAttribute("aria-pressed", isActive ? "true" : "false");
    });
  }

  async function init() {
    const lang = resolveInitialLanguage();
    await loadLanguage(lang);
    applyTranslations(document);
    updateLanguageSwitcher(document);
  }

  state.ready = init().catch((err) => console.error("[i18n] init failed:", err));

  window.i18n = {
    get lang() {
      return state.lang;
    },
    t,
    setLanguage,
    applyTranslations,
  };

  window.i18nReady = state.ready;
  window.i18nApply = (root) => applyTranslations(root || document);

  document.addEventListener("click", async (event) => {
    const button = event.target.closest(".lang-btn[data-lang]");
    if (!button) return;
    const lang = button.getAttribute("data-lang");
    if (!lang || lang === state.lang) return;

    try {
      await setLanguage(lang);
    } catch (err) {
      console.error("[i18n] Failed to switch language:", err);
    }
  });
})();
