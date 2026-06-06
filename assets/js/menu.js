const menus = [
  { label: "Dashboard", page: "dashboard", url: "pages/dashboard.html", icon: "layout-dashboard" },
  { label: "Transaksi", page: "transactions", url: "pages/transactions.html", icon: "receipt" },
  { label: "Tambah Transaksi", page: "transaction-form", url: "pages/transaction-form.html", icon: "plus-circle" },
  { label: "Kategori", page: "categories", url: "pages/categories.html", icon: "tags" },
  { label: "Metode Bayar", page: "payment-methods", url: "pages/payment-methods.html", icon: "credit-card" },
  { label: "Laporan", page: "reports", url: "pages/reports.html", icon: "bar-chart" },
  { label: "Pengaturan", page: "settings", url: "pages/settings.html", icon: "settings" }
];

const iconMap = {
  "layout-dashboard": "M3 13h8V3H3v10Zm0 8h8v-6H3v6Zm10 0h8V11h-8v10Zm0-18v6h8V3h-8Z",
  receipt: "M6 2h12v20l-3-2-3 2-3-2-3 2V2Zm3 6h6M9 12h6M9 16h4",
  "plus-circle": "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-13v8M8 12h8",
  tags: "M4 4h7l9 9-7 7-9-9V4Zm4 4h.01M13 4l7 7",
  "credit-card": "M3 6h18v12H3V6Zm0 4h18M7 15h4",
  "bar-chart": "M5 20V10M12 20V4M19 20v-7",
  settings: "M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm0-13v3M12 18.5v3M4.22 4.22l2.12 2.12M17.66 17.66l2.12 2.12M1.5 12h3M19.5 12h3M4.22 19.78l2.12-2.12M17.66 6.34l2.12-2.12"
};

function renderIcon(name, className = "h-5 w-5") {
  const path = iconMap[name] || iconMap["layout-dashboard"];
  return `<svg class="${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"></path></svg>`;
}

function renderMenus() {
  const sidebarMenu = document.getElementById("sidebar-menu");
  const mobileMenu = document.getElementById("mobile-menu");

  if (sidebarMenu) {
    sidebarMenu.innerHTML = menus.map((menu) => `
      <button type="button" class="menu-link app-focus flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900" data-route="${menu.page}" aria-label="Buka ${menu.label}">
        ${renderIcon(menu.icon)}
        <span>${menu.label}</span>
      </button>
    `).join("");
  }

  if (mobileMenu) {
    const mobileItems = menus.filter((menu) => ["dashboard", "transactions", "transaction-form", "reports", "settings"].includes(menu.page));
    mobileMenu.innerHTML = mobileItems.map((menu) => `
      <button type="button" class="menu-link app-focus flex min-w-0 flex-col items-center gap-1 rounded-xl px-1 py-1.5 text-xs font-semibold text-slate-500" data-route="${menu.page}" aria-label="Buka ${menu.label}">
        ${renderIcon(menu.icon, "h-5 w-5")}
        <span class="max-w-full truncate">${menu.page === "transaction-form" ? "Tambah" : menu.label}</span>
      </button>
    `).join("");
  }
}
