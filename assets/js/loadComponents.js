function applyPathPrefixToUrls(container, pathPrefix) {
    if (!pathPrefix) return;

    const shouldPrefix = (value) => {
        if (!value) return false;
        if (value.startsWith(pathPrefix)) return false;
        if (value.startsWith("#")) return false;
        if (value.startsWith("/")) return false;
        if (value.startsWith("http://") || value.startsWith("https://")) return false;
        if (value.startsWith("mailto:") || value.startsWith("tel:")) return false;
        return true;
    };

    container.querySelectorAll("[src]").forEach((el) => {
        const value = el.getAttribute("src");
        if (!shouldPrefix(value)) return;
        el.setAttribute("src", pathPrefix + value);
    });

    container.querySelectorAll("[href]").forEach((el) => {
        const value = el.getAttribute("href");
        if (!shouldPrefix(value)) return;
        el.setAttribute("href", pathPrefix + value);
    });
}

async function loadComponent(selector, file, pathPrefix) {
    const element = document.querySelector(selector);
    
    if (!element) {
        console.warn(`Element ${selector} not found. Skipping ${file}`);
        return;
    }

    try {
        const response = await fetch(file);
        if (!response.ok) throw new Error(`Failed to load ${file}`);

        const data = await response.text();
        element.innerHTML = data;

        applyPathPrefixToUrls(element, pathPrefix);

        if (window.i18nReady) {
            await window.i18nReady;
        }
        if (window.i18nApply) {
            window.i18nApply(element);
        }
    } catch (error) {
        console.error(`Error loading ${file}:`, error);
    }
}

document.addEventListener("DOMContentLoaded", () => {
    let pathPrefix = window.location.pathname.includes("pages") ? "../" : "";  // If "pages" folder, go up one level
    const components = [
      
        { selector: "#header", file: pathPrefix + "components/header.html" },
        { selector: "#prices", file: pathPrefix + "components/plans.html" },
        { selector: "#services", file: pathPrefix + "components/services.html" },
        { selector: "#location", file: pathPrefix + "components/location.html" },
        { selector: "#footer", file: pathPrefix + "components/footer.html" },


       //  { selector: "#contact", file: "components/contact.html" } 
    ];

    components.forEach(({ selector, file }) => loadComponent(selector, file, pathPrefix));
});
