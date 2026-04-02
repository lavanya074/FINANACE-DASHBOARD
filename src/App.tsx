import { useEffect, useMemo, useState } from "react";
import type { Role, Transaction, TransactionType } from "./types";
import { mockTransactions } from "./data/mockTransactions";
import Header from "./components/Header";
import SummaryCards from "./components/SummaryCards";
import ChartsSection from "./components/chartsSection";
import InsightsSection from "./components/InsightsSection";
import AddTransactionForm from "./components/AddTransactionForm";
import TransactionsSection from "./components/TransactionsSection";

const STORAGE_KEY = "finance_dashboard_transactions";
const THEME_KEY = "finance_dashboard_theme";
const COLORS = ["#2563eb", "#16a34a", "#dc2626", "#f59e0b", "#7c3aed", "#0891b2"];

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);
}

function App() {
  const [transactions, setTransactions] = useState<Transaction[]>(mockTransactions);
  const [role, setRole] = useState<Role>("viewer");
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | TransactionType>("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [sortBy, setSortBy] = useState<
    "date-desc" | "date-asc" | "amount-desc" | "amount-asc"
  >("date-desc");
  const [darkMode, setDarkMode] = useState(false);
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    date: "",
    description: "",
    amount: "",
    category: "",
    type: "expense" as TransactionType,
  });

  useEffect(() => {
    const savedTheme = localStorage.getItem(THEME_KEY);

    setTimeout(() => {
      setTransactions(mockTransactions);

      if (savedTheme === "dark") {
        setDarkMode(true);
      }

      setLoading(false);
    }, 800);
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem(THEME_KEY, darkMode ? "dark" : "light");
  }, [darkMode]);

  const categories = useMemo(() => {
    return Array.from(new Set(transactions.map((t) => t.category))).sort();
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    const filtered = transactions.filter((item) => {
      const matchesSearch =
        item.description.toLowerCase().includes(search.toLowerCase()) ||
        item.category.toLowerCase().includes(search.toLowerCase()) ||
        item.date.includes(search);

      const matchesType = typeFilter === "all" || item.type === typeFilter;
      const matchesCategory = categoryFilter === "all" || item.category === categoryFilter;

      return matchesSearch && matchesType && matchesCategory;
    });

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case "date-asc":
          return a.date.localeCompare(b.date);
        case "date-desc":
          return b.date.localeCompare(a.date);
        case "amount-asc":
          return a.amount - b.amount;
        case "amount-desc":
          return b.amount - a.amount;
        default:
          return 0;
      }
    });
  }, [transactions, search, typeFilter, categoryFilter, sortBy]);

  const totalIncome = useMemo(() => {
    return transactions
      .filter((item) => item.type === "income")
      .reduce((sum, item) => sum + item.amount, 0);
  }, [transactions]);

  const totalExpense = useMemo(() => {
    return transactions
      .filter((item) => item.type === "expense")
      .reduce((sum, item) => sum + item.amount, 0);
  }, [transactions]);

  const totalBalance = totalIncome - totalExpense;

  const categoryData = useMemo(() => {
    const grouped: Record<string, number> = {};

    transactions
      .filter((item) => item.type === "expense")
      .forEach((item) => {
        grouped[item.category] = (grouped[item.category] || 0) + item.amount;
      });

    return Object.entries(grouped).map(([name, value]) => ({
      name,
      value,
    }));
  }, [transactions]);

  const monthlyData = useMemo(() => {
    const grouped: Record<string, { income: number; expense: number; balance: number }> = {};

    transactions.forEach((item) => {
      const month = item.date.slice(0, 7);

      if (!grouped[month]) {
        grouped[month] = { income: 0, expense: 0, balance: 0 };
      }

      if (item.type === "income") {
        grouped[month].income += item.amount;
        grouped[month].balance += item.amount;
      } else {
        grouped[month].expense += item.amount;
        grouped[month].balance -= item.amount;
      }
    });

    return Object.entries(grouped).map(([month, values]) => ({
      month,
      ...values,
    }));
  }, [transactions]);

  const highestCategory = useMemo(() => {
    if (categoryData.length === 0) return "No data";
    return categoryData.reduce((prev, current) =>
      prev.value > current.value ? prev : current
    ).name;
  }, [categoryData]);

  const monthlyComparison = useMemo(() => {
    if (monthlyData.length < 2) return "Not enough data";
    const sorted = [...monthlyData].sort((a, b) => a.month.localeCompare(b.month));
    const last = sorted[sorted.length - 1];
    const previous = sorted[sorted.length - 2];

    const diff = last.expense - previous.expense;

    if (diff > 0) return `Spending increased by ${formatCurrency(diff)} from last month`;
    if (diff < 0) return `Spending decreased by ${formatCurrency(Math.abs(diff))} from last month`;
    return "Spending stayed the same as last month";
  }, [monthlyData]);

  const addTransaction = () => {
    if (!formData.date || !formData.description || !formData.amount || !formData.category) {
      alert("Please fill all fields");
      return;
    }

    if (Number(formData.amount) <= 0) {
      alert("Amount must be greater than 0");
      return;
    }

    const newTransaction: Transaction = {
      id: Date.now().toString(),
      date: formData.date,
      description: formData.description,
      amount: Number(formData.amount),
      category: formData.category,
      type: formData.type,
    };

    setTransactions((prev) => [newTransaction, ...prev]);

    setFormData({
      date: "",
      description: "",
      amount: "",
      category: "",
      type: "expense",
    });
  };

  const deleteTransaction = (id: string) => {
    setTransactions((prev) => prev.filter((item) => item.id !== id));
  };

  const exportCSV = () => {
    if (transactions.length === 0) {
      alert("No transactions to export");
      return;
    }

    const headers = ["Date", "Description", "Amount", "Category", "Type"];
    const rows = transactions.map((t) => [t.date, t.description, t.amount, t.category, t.type]);

    const csvContent = [headers, ...rows].map((row) => row.join(",")).join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "transactions.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const isDark = darkMode;

  return (
    <div
      className={`min-h-screen p-4 md:p-6 transition-colors duration-300 ${
        isDark ? "bg-slate-950 text-white" : "bg-slate-100 text-slate-900"
      }`}
    >
      <div className="mx-auto max-w-7xl">
        <Header
          role={role}
          setRole={setRole}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          exportCSV={exportCSV}
        />

        <SummaryCards
          totalBalance={totalBalance}
          totalIncome={totalIncome}
          totalExpense={totalExpense}
          isDark={isDark}
          formatCurrency={formatCurrency}
        />

        <ChartsSection
          isDark={isDark}
          monthlyData={monthlyData}
          categoryData={categoryData}
          colors={COLORS}
        />

        <InsightsSection
          isDark={isDark}
          highestCategory={highestCategory}
          monthlyComparison={monthlyComparison}
          totalExpense={totalExpense}
          totalIncome={totalIncome}
        />

        {role === "admin" && (
          <AddTransactionForm
            isDark={isDark}
            formData={formData}
            setFormData={setFormData}
            addTransaction={addTransaction}
          />
        )}

        <TransactionsSection
          isDark={isDark}
          search={search}
          setSearch={setSearch}
          typeFilter={typeFilter}
          setTypeFilter={setTypeFilter}
          categoryFilter={categoryFilter}
          setCategoryFilter={setCategoryFilter}
          sortBy={sortBy}
          setSortBy={setSortBy}
          categories={categories}
          filteredTransactions={filteredTransactions}
          role={role}
          loading={loading}
          formatCurrency={formatCurrency}
          deleteTransaction={deleteTransaction}
        />
      </div>
    </div>
  );
}

export default App;