const initialData = {
  transactions: [
    { id: 1, date: "2026-06-06", type: "income", category: "Penjualan", paymentMethod: "QRIS", amount: 250000, note: "Penjualan harian", status: "completed" },
    { id: 2, date: "2026-06-06", type: "expense", category: "Operasional", paymentMethod: "Cash", amount: 85000, note: "Belanja kemasan", status: "completed" },
    { id: 3, date: "2026-06-05", type: "income", category: "Jasa", paymentMethod: "Transfer Bank", amount: 450000, note: "Pembayaran invoice desain", status: "completed" },
    { id: 4, date: "2026-06-05", type: "expense", category: "Transportasi", paymentMethod: "E-Wallet", amount: 42000, note: "Kirim barang", status: "completed" },
    { id: 5, date: "2026-06-04", type: "expense", category: "Gaji", paymentMethod: "Transfer Bank", amount: 300000, note: "Helper harian", status: "pending" },
    { id: 6, date: "2026-06-03", type: "income", category: "Penjualan", paymentMethod: "Kartu Debit", amount: 180000, note: "Penjualan offline", status: "completed" }
  ],
  categories: [
    { id: 1, name: "Penjualan", type: "income", isDefault: true },
    { id: 2, name: "Jasa", type: "income", isDefault: true },
    { id: 3, name: "Operasional", type: "expense", isDefault: true },
    { id: 4, name: "Transportasi", type: "expense", isDefault: true },
    { id: 5, name: "Gaji", type: "expense", isDefault: true },
    { id: 6, name: "Bonus", type: "income", isDefault: false }
  ],
  paymentMethods: [
    { id: 1, name: "Cash", icon: "CSH", isDefault: true, isActive: true },
    { id: 2, name: "Transfer Bank", icon: "BNK", isDefault: true, isActive: true },
    { id: 3, name: "QRIS", icon: "QRS", isDefault: true, isActive: true },
    { id: 4, name: "E-Wallet", icon: "EWL", isDefault: true, isActive: true },
    { id: 5, name: "Kartu Debit", icon: "DBT", isDefault: true, isActive: true },
    { id: 6, name: "Kartu Kredit", icon: "CRD", isDefault: true, isActive: false }
  ],
  businessSettings: {
    businessName: "Toko Sari Makmur",
    currency: "IDR",
    dateFormat: "id-ID",
    monthlyTarget: 12000000,
    theme: "light"
  }
};

const storageKey = "cashflowHarianState";

function getStoredState() {
  const savedState = localStorage.getItem(storageKey);
  if (!savedState) {
    return structuredClone(initialData);
  }

  try {
    return JSON.parse(savedState);
  } catch (error) {
    return structuredClone(initialData);
  }
}

const state = getStoredState();

function saveState() {
  localStorage.setItem(storageKey, JSON.stringify(state));
}

function resetState() {
  localStorage.setItem(storageKey, JSON.stringify(initialData));
}
