const routeState = {
  currentPage: "dashboard",
  params: {}
};

const pageHandlers = {
  dashboard: initDashboardPage,
  transactions: initTransactionsPage,
  "transaction-form": initTransactionFormPage,
  categories: initCategoriesPage,
  "payment-methods": initPaymentMethodsPage,
  reports: initReportsPage,
  settings: initSettingsPage
};

document.addEventListener("DOMContentLoaded", initApp);

async function initApp() {
  await loadComponent("components/sidebar.html", "sidebar");
  await loadComponent("components/topbar.html", "topbar");
  await loadComponent("components/mobile-nav.html", "mobile-nav");
  renderMenus();
  bindGlobalNavigation();

  const initialPage = getPageFromHash() || "dashboard";
  await navigateTo(initialPage, parseHashParams());
  window.addEventListener("hashchange", () => navigateTo(getPageFromHash() || "dashboard", parseHashParams(), true));
}

async function loadComponent(componentUrl, targetId) {
  const target = document.getElementById(targetId);
  const response = await fetch(componentUrl);
  target.innerHTML = await response.text();
}

async function loadPage(pageUrl) {
  const appContent = document.getElementById("app-content");
  appContent.innerHTML = `<div class="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500 shadow-sm">Memuat halaman...</div>`;
  const response = await fetch(pageUrl);
  if (!response.ok) {
    throw new Error(`Halaman tidak ditemukan: ${pageUrl}`);
  }
  appContent.innerHTML = await response.text();
}

async function navigateTo(page, params = {}, fromHash = false) {
  const menu = menus.find((item) => item.page === page) || menus[0];
  routeState.currentPage = menu.page;
  routeState.params = params || {};

  if (!fromHash) {
    const query = new URLSearchParams(routeState.params).toString();
    location.hash = query ? `${menu.page}?${query}` : menu.page;
  }

  try {
    await loadPage(menu.url);
    setActiveMenu(menu.page);
    setTopbarTitle(menu.label);
    const handler = pageHandlers[menu.page];
    if (handler) {
      handler();
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  } catch (error) {
    document.getElementById("app-content").innerHTML = createEmptyState("Halaman gagal dimuat", error.message);
  }
}

function getPageFromHash() {
  return location.hash.replace("#", "").split("?")[0];
}

function parseHashParams() {
  const query = location.hash.split("?")[1] || "";
  return Object.fromEntries(new URLSearchParams(query));
}

function bindGlobalNavigation() {
  document.body.addEventListener("click", (event) => {
    const routeButton = event.target.closest("[data-route]");
    if (routeButton) {
      navigateTo(routeButton.dataset.route, getDataParams(routeButton));
    }
  });
}

function getDataParams(element) {
  const params = {};
  Object.keys(element.dataset).forEach((key) => {
    if (key !== "route") {
      params[key] = element.dataset[key];
    }
  });
  return params;
}

function setActiveMenu(page) {
  document.querySelectorAll(".menu-link").forEach((link) => {
    const isActive = link.dataset.route === page;
    link.classList.toggle("bg-emerald-50", isActive);
    link.classList.toggle("text-emerald-700", isActive);
    link.classList.toggle("text-slate-600", !isActive);
    link.setAttribute("aria-current", isActive ? "page" : "false");
  });
}

function setTopbarTitle(title) {
  const titleElement = document.getElementById("topbar-title");
  if (titleElement) {
    titleElement.textContent = title;
  }
}

function showToast(message, type = "success") {
  const root = document.getElementById("toast-root");
  const tone = type === "error" ? "border-rose-200 bg-rose-50 text-rose-800" : "border-emerald-200 bg-emerald-50 text-emerald-800";
  const toast = document.createElement("div");
  toast.className = `fixed right-4 top-4 z-[60] max-w-sm rounded-2xl border px-4 py-3 text-sm font-semibold shadow-soft ${tone}`;
  toast.textContent = message;
  root.appendChild(toast);
  setTimeout(() => toast.remove(), 2600);
}

function showConfirmModal(message, onConfirm, title = "Konfirmasi Hapus") {
  const root = document.getElementById("modal-root");
  root.innerHTML = `
    <div class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
      <div class="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <h2 id="confirm-title" class="text-lg font-semibold text-slate-900">${title}</h2>
        <p class="mt-2 text-sm leading-6 text-slate-600">${message}</p>
        <div class="mt-6 flex justify-end gap-3">
          <button type="button" class="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50" data-modal-cancel>Batal</button>
          <button type="button" class="rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-rose-700" data-modal-confirm>Hapus</button>
        </div>
      </div>
    </div>
  `;
  root.querySelector("[data-modal-cancel]").addEventListener("click", closeModal);
  root.querySelector("[data-modal-confirm]").addEventListener("click", () => {
    onConfirm();
    closeModal();
  });
}

function showFormModal(title, contentHtml, onSubmit) {
  const root = document.getElementById("modal-root");
  root.innerHTML = `
    <div class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4" role="dialog" aria-modal="true" aria-labelledby="form-modal-title">
      <div class="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <h2 id="form-modal-title" class="text-lg font-semibold text-slate-900">${title}</h2>
        <form id="form-modal-form" class="mt-5 space-y-4">${contentHtml}
          <div class="flex justify-end gap-3 pt-2">
            <button type="button" class="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50" data-modal-cancel>Batal</button>
            <button type="submit" class="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700">Simpan</button>
          </div>
        </form>
      </div>
    </div>
  `;
  root.querySelector("[data-modal-cancel]").addEventListener("click", closeModal);
  root.querySelector("#form-modal-form").addEventListener("submit", (event) => {
    event.preventDefault();
    onSubmit(new FormData(event.currentTarget));
    closeModal();
  });
}

function showInfoModal(title, contentHtml) {
  const root = document.getElementById("modal-root");
  root.innerHTML = `
    <div class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4" role="dialog" aria-modal="true" aria-labelledby="info-modal-title">
      <div class="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <h2 id="info-modal-title" class="text-lg font-semibold text-slate-900">${title}</h2>
        <div class="mt-5">${contentHtml}</div>
        <div class="mt-6 flex justify-end">
          <button type="button" class="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700" data-modal-cancel>Tutup</button>
        </div>
      </div>
    </div>
  `;
  root.querySelector("[data-modal-cancel]").addEventListener("click", closeModal);
}


function closeModal() {
  document.getElementById("modal-root").innerHTML = "";
}

function formatCurrency(amount) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(amount);
}

function formatDate(date) {
  return new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(date));
}

function getTypeLabel(type) {
  return type === "income" ? "Pemasukan" : "Pengeluaran";
}

function getTypeBadge(type) {
  const className = type === "income" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700";
  return `<span class="rounded-full px-3 py-1 text-xs font-medium ${className}">${getTypeLabel(type)}</span>`;
}

function createEmptyState(title = "Belum ada data", message = "Tambahkan data pertama untuk mulai menggunakan aplikasi.") {
  return `<div class="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
    <h3 class="text-base font-semibold text-slate-900">${title}</h3>
    <p class="mt-2 text-sm text-slate-500">${message}</p>
  </div>`;
}

function getTransactionCountBy(field, value) {
  return state.transactions.filter((transaction) => transaction[field] === value).length;
}

function initDashboardPage() {
  renderDashboard();
}

function initTransactionsPage() {
  renderTransactions();
  document.getElementById("transaction-search").addEventListener("input", renderTransactions);
  document.getElementById("transaction-type-filter").addEventListener("change", renderTransactions);
}

function initTransactionFormPage() {
  renderTransactionForm();
}

function initCategoriesPage() {
  renderCategories();
  document.getElementById("category-filter").addEventListener("change", renderCategories);
}

function initPaymentMethodsPage() {
  renderPaymentMethods();
}

function initReportsPage() {
  renderReports();
}

function initSettingsPage() {
  renderSettings();
}

function renderDashboard() {
  const today = "2026-06-06";
  const income = state.transactions.filter((item) => item.type === "income").reduce((sum, item) => sum + item.amount, 0);
  const expense = state.transactions.filter((item) => item.type === "expense").reduce((sum, item) => sum + item.amount, 0);
  const todayIncome = state.transactions.filter((item) => item.date === today && item.type === "income").reduce((sum, item) => sum + item.amount, 0);
  const todayExpense = state.transactions.filter((item) => item.date === today && item.type === "expense").reduce((sum, item) => sum + item.amount, 0);
  const latest = [...state.transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4);
  const chartItems = [...state.transactions].sort((a, b) => a.date.localeCompare(b.date)).slice(-7);
  const root = document.getElementById("dashboard-root");

  root.innerHTML = `
    <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      ${summaryCard("Total Saldo", formatCurrency(income - expense), "bg-emerald-50 text-emerald-700")}
      ${summaryCard("Pemasukan Hari Ini", formatCurrency(todayIncome), "bg-sky-50 text-sky-700")}
      ${summaryCard("Pengeluaran Hari Ini", formatCurrency(todayExpense), "bg-rose-50 text-rose-700")}
      ${summaryCard("Laba/Rugi Harian", formatCurrency(todayIncome - todayExpense), todayIncome - todayExpense >= 0 ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700")}
    </div>
    <div class="mt-6 grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
      <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-semibold text-slate-900">Grafik Cashflow</h2>
          <button type="button" class="text-sm font-semibold text-sky-700 hover:text-sky-800" data-route="reports">Lihat laporan</button>
        </div>
        <div class="mt-6 flex h-56 items-end gap-3 rounded-2xl bg-slate-50 p-4">
          ${renderCashflowBars(chartItems)}
        </div>
        <div class="mt-4 flex flex-wrap gap-3 text-xs font-semibold text-slate-500">
          <span class="inline-flex items-center gap-2"><span class="h-3 w-3 rounded-full bg-emerald-600"></span>Uang masuk</span>
          <span class="inline-flex items-center gap-2"><span class="h-3 w-3 rounded-full bg-rose-500"></span>Uang keluar</span>
        </div>
      </div>
      <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 class="text-lg font-semibold text-slate-900">Transaksi Terbaru</h2>
        <div class="mt-4 space-y-3">
          ${latest.map((item) => transactionMiniItem(item)).join("")}
        </div>
      </div>
    </div>
  `;
}

function renderCashflowBars(items) {
  const maxAmount = Math.max(...items.map((item) => item.amount), 1);
  return items.map((item) => {
    const height = Math.max(18, Math.round((item.amount / maxAmount) * 100));
    const color = item.type === "income" ? "bg-emerald-600" : "bg-rose-500";
    const label = item.type === "income" ? "Uang masuk" : "Uang keluar";
    return `<div class="flex min-w-0 flex-1 flex-col items-center gap-2">
      <div class="chart-bar w-full rounded-t-xl ${color}" style="height:${height}%" title="${label} ${formatCurrency(item.amount)}"></div>
      <span class="max-w-full truncate text-[11px] font-medium text-slate-500">${formatDate(item.date).split(" ")[0]}</span>
    </div>`;
  }).join("");
}

function summaryCard(label, value, tone) {
  return `<article class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
    <div class="inline-flex rounded-full px-3 py-1 text-xs font-semibold ${tone}">${label}</div>
    <p class="mt-4 text-2xl font-bold tracking-tight text-slate-900">${value}</p>
  </article>`;
}

function transactionMiniItem(item) {
  return `<button type="button" class="w-full rounded-2xl border border-slate-100 p-4 text-left hover:border-emerald-200 hover:bg-emerald-50/40" onclick="showTransactionDetail(${item.id})">
    <div class="flex items-start justify-between gap-3">
      <div>
        <p class="text-sm font-semibold text-slate-900">${item.category}</p>
        <p class="mt-1 text-xs text-slate-500">${formatDate(item.date)} - ${item.paymentMethod}</p>
      </div>
      <p class="text-sm font-bold ${item.type === "income" ? "text-emerald-700" : "text-rose-700"}">${item.type === "income" ? "+" : "-"}${formatCurrency(item.amount)}</p>
    </div>
  </button>`;
}

function renderTransactions() {
  const search = document.getElementById("transaction-search")?.value.toLowerCase() || "";
  const type = document.getElementById("transaction-type-filter")?.value || "all";
  const items = state.transactions.filter((item) => {
    const matchesType = type === "all" || item.type === type;
    const haystack = `${item.category} ${item.paymentMethod} ${item.note}`.toLowerCase();
    return matchesType && haystack.includes(search);
  });
  const root = document.getElementById("transactions-root");
  root.innerHTML = items.length ? `${renderTransactionTable(items)}${renderTransactionCards(items)}` : createEmptyState("Transaksi tidak ditemukan", "Ubah filter atau tambahkan transaksi baru.");
}

function renderTransactionTable(items) {
  return `<div class="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:block">
    <table class="min-w-full divide-y divide-slate-200">
      <thead class="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
        <tr><th class="px-4 py-3 text-left">Tanggal</th><th class="px-4 py-3 text-left">Tipe</th><th class="px-4 py-3 text-left">Kategori</th><th class="px-4 py-3 text-left">Metode</th><th class="px-4 py-3 text-right">Nominal</th><th class="px-4 py-3 text-left">Status</th><th class="px-4 py-3 text-right">Aksi</th></tr>
      </thead>
      <tbody class="divide-y divide-slate-100 text-sm">
        ${items.map((item) => `<tr>
          <td class="px-4 py-4 text-slate-600">${formatDate(item.date)}</td>
          <td class="px-4 py-4">${getTypeBadge(item.type)}</td>
          <td class="px-4 py-4 font-semibold text-slate-900">${item.category}</td>
          <td class="px-4 py-4 text-slate-600">${item.paymentMethod}</td>
          <td class="px-4 py-4 text-right font-bold ${item.type === "income" ? "text-emerald-700" : "text-rose-700"}">${formatCurrency(item.amount)}</td>
          <td class="px-4 py-4 text-slate-600">${item.status}</td>
          <td class="px-4 py-4"><div class="flex justify-end gap-2">${transactionActions(item.id)}</div></td>
        </tr>`).join("")}
      </tbody>
    </table>
  </div>`;
}

function renderTransactionCards(items) {
  return `<div class="space-y-3 md:hidden">${items.map((item) => `<article class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
    <div class="flex items-start justify-between gap-3">
      <div>${getTypeBadge(item.type)}<h2 class="mt-3 text-base font-semibold text-slate-900">${item.category}</h2><p class="mt-1 text-sm text-slate-500">${formatDate(item.date)} - ${item.paymentMethod}</p></div>
      <p class="text-base font-bold ${item.type === "income" ? "text-emerald-700" : "text-rose-700"}">${formatCurrency(item.amount)}</p>
    </div>
    <p class="mt-3 text-sm text-slate-600">${item.note}</p>
    <div class="mt-4 flex flex-wrap gap-2">${transactionActions(item.id)}</div>
  </article>`).join("")}</div>`;
}

function transactionActions(id) {
  return `<button type="button" class="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50" onclick="showTransactionDetail(${id})">Detail</button>
    <button type="button" class="rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-700 hover:bg-sky-100" data-route="transaction-form" data-mode="edit" data-id="${id}">Edit</button>
    <button type="button" class="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100" onclick="confirmDeleteTransaction(${id})">Hapus</button>`;
}

function showTransactionDetail(id) {
  const item = state.transactions.find((transaction) => transaction.id === id);
  showInfoModal("Detail Transaksi", `<div class="space-y-3 text-sm text-slate-600">
    <p><strong class="text-slate-900">Tanggal:</strong> ${formatDate(item.date)}</p>
    <p><strong class="text-slate-900">Tipe:</strong> ${getTypeLabel(item.type)}</p>
    <p><strong class="text-slate-900">Kategori:</strong> ${item.category}</p>
    <p><strong class="text-slate-900">Metode:</strong> ${item.paymentMethod}</p>
    <p><strong class="text-slate-900">Nominal:</strong> ${formatCurrency(item.amount)}</p>
    <p><strong class="text-slate-900">Catatan:</strong> ${item.note}</p>
  </div>`);
}

function confirmDeleteTransaction(id) {
  const item = state.transactions.find((transaction) => transaction.id === id);
  showConfirmModal(`Apakah Anda yakin ingin menghapus transaksi ${item.category} senilai ${formatCurrency(item.amount)}?`, () => {
    state.transactions = state.transactions.filter((transaction) => transaction.id !== id);
    saveState();
    showToast("Transaksi berhasil dihapus.");
    refreshCurrentPage();
  });
}

function refreshCurrentPage() {
  const handler = pageHandlers[routeState.currentPage];
  if (handler) {
    handler();
  }
}

function renderTransactionForm() {
  const isEdit = routeState.params.mode === "edit";
  const editing = isEdit ? state.transactions.find((item) => String(item.id) === String(routeState.params.id)) : null;
  const title = isEdit ? "Edit Transaksi" : "Tambah Transaksi";
  document.getElementById("transaction-form-title").textContent = title;
  setTopbarTitle(title);
  const item = editing || { type: "income", amount: "", category: "", paymentMethod: "", date: "2026-06-06", note: "" };
  const categoryOptions = state.categories.map((category) => `<option value="${category.name}" ${item.category === category.name ? "selected" : ""}>${category.name}</option>`).join("");
  const methodOptions = state.paymentMethods.filter((method) => method.isActive || method.name === item.paymentMethod).map((method) => `<option value="${method.name}" ${item.paymentMethod === method.name ? "selected" : ""}>${method.name}</option>`).join("");

  document.getElementById("transaction-form-root").innerHTML = `
    <form id="transaction-form" class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div class="grid gap-4 md:grid-cols-2">
        ${fieldWrapper("Tipe Transaksi", `<select name="type" required class="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-50"><option value="income" ${item.type === "income" ? "selected" : ""}>Pemasukan</option><option value="expense" ${item.type === "expense" ? "selected" : ""}>Pengeluaran</option></select>`)}
        ${fieldWrapper("Nominal", `<input name="amount" type="number" min="1" required value="${item.amount}" class="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-50" placeholder="250000">`)}
        ${fieldWrapper("Kategori", `<select name="category" required class="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-50"><option value="">Pilih kategori</option>${categoryOptions}</select>`)}
        ${fieldWrapper("Metode Pembayaran", `<select name="paymentMethod" required class="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-50"><option value="">Pilih metode</option>${methodOptions}</select>`)}
        ${fieldWrapper("Tanggal", `<input name="date" type="date" required value="${item.date}" class="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-50">`)}
        ${fieldWrapper("Catatan", `<textarea name="note" rows="3" class="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-50" placeholder="Catatan transaksi">${item.note}</textarea>`)}
      </div>
      <div class="mt-6 flex flex-wrap justify-end gap-3">
        <button type="button" class="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50" data-route="transactions">Batal</button>
        <button type="reset" class="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Reset</button>
        <button type="submit" class="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700">Simpan Transaksi</button>
      </div>
    </form>`;

  document.getElementById("transaction-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload = {
      id: editing ? editing.id : Date.now(),
      date: form.get("date"),
      type: form.get("type"),
      category: form.get("category"),
      paymentMethod: form.get("paymentMethod"),
      amount: Number(form.get("amount")),
      note: form.get("note"),
      status: "completed"
    };
    if (editing) {
      state.transactions = state.transactions.map((transaction) => transaction.id === editing.id ? payload : transaction);
    } else {
      state.transactions.unshift(payload);
    }
    saveState();
    showToast(editing ? "Transaksi berhasil diperbarui." : "Transaksi berhasil ditambahkan.");
    navigateTo("transactions");
  });
}

function fieldWrapper(label, control) {
  return `<label class="block"><span class="mb-2 block text-sm font-semibold text-slate-700">${label}</span>${control}</label>`;
}

function renderCategories() {
  const filter = document.getElementById("category-filter")?.value || "all";
  const items = state.categories.filter((category) => filter === "all" || category.type === filter);
  document.getElementById("categories-root").innerHTML = `<div class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
    ${items.map((category) => `<article class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:border-emerald-200 hover:shadow-md transition">
      <div class="flex items-start justify-between gap-3">
        <div>
          ${getTypeBadge(category.type)}
          <h2 class="mt-4 text-lg font-semibold text-slate-900">${category.name}</h2>
          <p class="mt-1 text-sm text-slate-500">${getTransactionCountBy("category", category.name)} transaksi terkait</p>
        </div>
        <span class="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">${category.isDefault ? "Default" : "Custom"}</span>
      </div>
      <div class="mt-5 flex gap-2">
        <button type="button" class="rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-700 hover:bg-sky-100" onclick="openCategoryModal(${category.id})">Edit</button>
        <button type="button" class="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100" onclick="confirmDeleteCategory(${category.id})">Hapus</button>
      </div>
    </article>`).join("")}
  </div>`;
  document.getElementById("add-category").onclick = () => openCategoryModal();
}

function openCategoryModal(id) {
  const editing = state.categories.find((category) => category.id === id);
  showFormModal(editing ? "Edit Kategori" : "Tambah Kategori", `
    ${fieldWrapper("Nama Kategori", `<input name="name" required value="${editing?.name || ""}" class="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-50" placeholder="Nama kategori">`)}
    ${fieldWrapper("Tipe Kategori", `<select name="type" required class="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-50"><option value="income" ${editing?.type === "income" ? "selected" : ""}>Pemasukan</option><option value="expense" ${editing?.type === "expense" ? "selected" : ""}>Pengeluaran</option></select>`)}
  `, (form) => {
    const payload = { id: editing ? editing.id : Date.now(), name: form.get("name"), type: form.get("type"), isDefault: editing?.isDefault || false };
    state.categories = editing ? state.categories.map((category) => category.id === editing.id ? payload : category) : [...state.categories, payload];
    saveState();
    showToast(editing ? "Kategori berhasil diperbarui." : "Kategori berhasil ditambahkan.");
    renderCategories();
  });
}

function confirmDeleteCategory(id) {
  const item = state.categories.find((category) => category.id === id);
  if (item.isDefault) {
    showToast("Kategori default tidak dapat dihapus.", "error");
    return;
  }
  showConfirmModal(`Apakah Anda yakin ingin menghapus kategori ${item.name}?`, () => {
    state.categories = state.categories.filter((category) => category.id !== id);
    saveState();
    showToast("Kategori berhasil dihapus.");
    renderCategories();
  });
}

function renderPaymentMethods() {
  document.getElementById("payment-methods-root").innerHTML = `<div class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
    ${state.paymentMethods.map((method) => `<article class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:border-emerald-200 hover:shadow-md transition">
      <div class="flex items-start justify-between gap-3">
        <div class="flex items-center gap-3">
          <div class="grid h-12 w-12 place-items-center rounded-2xl bg-slate-100 text-xs font-bold text-slate-700">${method.icon}</div>
          <div>
            <h2 class="text-lg font-semibold text-slate-900">${method.name}</h2>
            <p class="text-sm text-slate-500">${getTransactionCountBy("paymentMethod", method.name)} transaksi terkait</p>
          </div>
        </div>
        <span class="rounded-full px-3 py-1 text-xs font-medium ${method.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}">${method.isActive ? "Aktif" : "Nonaktif"}</span>
      </div>
      <div class="mt-5 flex flex-wrap gap-2">
        <button type="button" class="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50" onclick="togglePaymentMethod(${method.id})">${method.isActive ? "Nonaktifkan" : "Aktifkan"}</button>
        <button type="button" class="rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-700 hover:bg-sky-100" onclick="openPaymentMethodModal(${method.id})">Edit</button>
        <button type="button" class="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100" onclick="confirmDeletePaymentMethod(${method.id})">Hapus</button>
      </div>
    </article>`).join("")}
  </div>`;
  document.getElementById("add-payment-method").onclick = () => openPaymentMethodModal();
}

function openPaymentMethodModal(id) {
  const editing = state.paymentMethods.find((method) => method.id === id);
  showFormModal(editing ? "Edit Metode Pembayaran" : "Tambah Metode Pembayaran", `
    ${fieldWrapper("Nama Metode", `<input name="name" required value="${editing?.name || ""}" class="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-50" placeholder="Nama metode">`)}
    ${fieldWrapper("Label Ikon", `<input name="icon" maxlength="3" required value="${editing?.icon || ""}" class="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-50" placeholder="QRS">`)}
  `, (form) => {
    const payload = { id: editing ? editing.id : Date.now(), name: form.get("name"), icon: form.get("icon").toUpperCase(), isDefault: editing?.isDefault || false, isActive: editing?.isActive ?? true };
    state.paymentMethods = editing ? state.paymentMethods.map((method) => method.id === editing.id ? payload : method) : [...state.paymentMethods, payload];
    saveState();
    showToast(editing ? "Metode pembayaran berhasil diperbarui." : "Metode pembayaran berhasil ditambahkan.");
    renderPaymentMethods();
  });
}

function togglePaymentMethod(id) {
  state.paymentMethods = state.paymentMethods.map((method) => method.id === id ? { ...method, isActive: !method.isActive } : method);
  saveState();
  showToast("Status metode pembayaran diperbarui.");
  renderPaymentMethods();
}

function confirmDeletePaymentMethod(id) {
  const item = state.paymentMethods.find((method) => method.id === id);
  if (item.isDefault) {
    showToast("Metode pembayaran default tidak dapat dihapus.", "error");
    return;
  }
  showConfirmModal(`Apakah Anda yakin ingin menghapus metode pembayaran ${item.name}?`, () => {
    state.paymentMethods = state.paymentMethods.filter((method) => method.id !== id);
    saveState();
    showToast("Metode pembayaran berhasil dihapus.");
    renderPaymentMethods();
  });
}

function renderReports() {
  const root = document.getElementById("reports-root");
  root.innerHTML = `
    <div class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <form id="report-filter" class="grid gap-4 md:grid-cols-[1fr_1fr_auto_auto] md:items-end">
        ${fieldWrapper("Tanggal Mulai", `<input name="startDate" type="date" value="2026-06-01" class="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-50">`)}
        ${fieldWrapper("Tanggal Akhir", `<input name="endDate" type="date" value="2026-06-06" class="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-50">`)}
        <button type="submit" class="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700">Filter</button>
        <button type="button" id="reset-report" class="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Reset</button>
      </form>
    </div>
    <div id="report-content" class="mt-6"></div>
  `;
  document.getElementById("report-filter").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    renderReportContent(form.get("startDate"), form.get("endDate"));
    showToast("Filter laporan diterapkan.");
  });
  document.getElementById("reset-report").addEventListener("click", () => {
    renderReports();
    showToast("Filter laporan direset.");
  });
  renderReportContent("2026-06-01", "2026-06-06");
}

function renderReportContent(startDate, endDate) {
  const items = state.transactions.filter((item) => item.date >= startDate && item.date <= endDate);
  const income = items.filter((item) => item.type === "income").reduce((sum, item) => sum + item.amount, 0);
  const expense = items.filter((item) => item.type === "expense").reduce((sum, item) => sum + item.amount, 0);
  const root = document.getElementById("report-content");
  root.innerHTML = `
    <div class="grid gap-4 md:grid-cols-3">
      ${summaryCard("Total Pemasukan", formatCurrency(income), "bg-emerald-50 text-emerald-700")}
      ${summaryCard("Total Pengeluaran", formatCurrency(expense), "bg-rose-50 text-rose-700")}
      ${summaryCard("Selisih Cashflow", formatCurrency(income - expense), income - expense >= 0 ? "bg-sky-50 text-sky-700" : "bg-rose-50 text-rose-700")}
    </div>
    <div class="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div class="flex items-center justify-between gap-3">
        <h2 class="text-lg font-semibold text-slate-900">Grafik Ringkas</h2>
        <button type="button" class="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50" onclick="showToast('Export visual laporan berhasil disimulasikan.')">Export Visual</button>
      </div>
      <div class="mt-6 grid h-44 grid-cols-2 items-end gap-4 rounded-2xl bg-slate-50 p-4">
        <div class="flex h-full flex-col justify-end gap-2">
          <div class="rounded-t-xl bg-emerald-600" style="height:${Math.max(20, Math.min(100, income / Math.max(income, expense, 1) * 100))}%"></div>
          <span class="text-center text-xs font-semibold text-emerald-700">Uang masuk</span>
        </div>
        <div class="flex h-full flex-col justify-end gap-2">
          <div class="rounded-t-xl bg-rose-500" style="height:${Math.max(20, Math.min(100, expense / Math.max(income, expense, 1) * 100))}%"></div>
          <span class="text-center text-xs font-semibold text-rose-700">Uang keluar</span>
        </div>
      </div>
    </div>
    <div class="mt-6">${items.length ? `${renderTransactionTable(items)}${renderTransactionCards(items)}` : createEmptyState("Tidak ada transaksi", "Tidak ada data pada rentang tanggal ini.")}</div>
  `;
}

function renderSettings() {
  const settings = state.businessSettings;
  document.getElementById("settings-root").innerHTML = `
    <form id="settings-form" class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div class="grid gap-4 md:grid-cols-2">
        ${fieldWrapper("Nama Bisnis", `<input name="businessName" required value="${settings.businessName}" class="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-50">`)}
        ${fieldWrapper("Mata Uang", `<select name="currency" class="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-50"><option value="IDR" ${settings.currency === "IDR" ? "selected" : ""}>IDR - Rupiah</option><option value="USD" ${settings.currency === "USD" ? "selected" : ""}>USD - Dollar</option></select>`)}
        ${fieldWrapper("Format Tanggal", `<select name="dateFormat" class="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-50"><option value="id-ID" ${settings.dateFormat === "id-ID" ? "selected" : ""}>Indonesia</option><option value="en-US" ${settings.dateFormat === "en-US" ? "selected" : ""}>English US</option></select>`)}
        ${fieldWrapper("Target Saldo Bulanan", `<input name="monthlyTarget" type="number" min="0" value="${settings.monthlyTarget}" class="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-50">`)}
        ${fieldWrapper("Tema Tampilan", `<select name="theme" class="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-4 focus:ring-emerald-50"><option value="light" ${settings.theme === "light" ? "selected" : ""}>Light</option><option value="soft" ${settings.theme === "soft" ? "selected" : ""}>Soft</option></select>`)}
      </div>
      <div class="mt-6 flex flex-wrap justify-end gap-3">
        <button type="button" id="edit-settings" class="rounded-xl border border-sky-200 bg-sky-50 px-4 py-2.5 text-sm font-semibold text-sky-700 hover:bg-sky-100">Edit Pengaturan</button>
        <button type="button" id="reset-settings" class="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Reset</button>
        <button type="submit" class="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700">Simpan</button>
      </div>
    </form>
  `;
  document.getElementById("edit-settings").addEventListener("click", () => showToast("Mode edit pengaturan aktif."));
  document.getElementById("reset-settings").addEventListener("click", () => {
    state.businessSettings = structuredClone(initialData.businessSettings);
    saveState();
    showToast("Pengaturan berhasil direset.");
    renderSettings();
  });
  document.getElementById("settings-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    state.businessSettings = {
      businessName: form.get("businessName"),
      currency: form.get("currency"),
      dateFormat: form.get("dateFormat"),
      monthlyTarget: Number(form.get("monthlyTarget")),
      theme: form.get("theme")
    };
    saveState();
    showToast("Pengaturan berhasil disimpan.");
  });
}
