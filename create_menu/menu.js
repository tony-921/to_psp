async function loadNaviMenu(jsonPath = "./menu.json", containerId = "navi_menu") {
  const container = document.getElementById(containerId);
  if (!container) return;

  try {
    const response = await fetch(jsonPath, { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} while loading ${jsonPath}`);
    }

    const items = await response.json();
    if (!Array.isArray(items)) {
      throw new Error("Menu JSON root must be an array.");
    }

    const nav = document.createElement("nav");
    nav.setAttribute("aria-label", "Main navigation");
    nav.appendChild(buildMenuList(items));

    container.replaceChildren(nav);
  } catch (err) {
    console.error("Failed to build navigation menu:", err);
    container.textContent = "Unable to load menu.";
  }
}

function buildMenuList(items) {
  const ul = document.createElement("ul");

  for (const item of items) {
    if (!item || typeof item.label !== "string") continue;

    const li = document.createElement("li");
    const link = document.createElement("a");
    link.textContent = item.label;

    if (typeof item.href === "string" && isSafeHref(item.href)) {
      link.href = item.href;
    } else {
      link.href = "#";
    }

    li.appendChild(link);

    if (Array.isArray(item.children) && item.children.length > 0) {
      li.appendChild(buildMenuList(item.children));
    }

    ul.appendChild(li);
  }

  return ul;
}

function isSafeHref(href) {
  const trimmed = href.trim();
  if (trimmed.startsWith("#") || trimmed.startsWith("/") || trimmed.startsWith("./") || trimmed.startsWith("../")) {
    return true;
  }
  try {
    const url = new URL(trimmed, window.location.origin);
    return url.protocol === "http:" || url.protocol === "https:" || url.protocol === "mailto:";
  } catch {
    return false;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  loadNaviMenu();
});
