import { useEffect, useMemo, useState } from "react";
import type { Role, Transaction, TransactionType } from "./types";
import { mockTransactions } from "./data/mockTransactions";
import {
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
  BarChart,
  Bar,
} from "recharts";
import { Search, Plus, Trash2, Download, Moon, Sun } from "lucide-react";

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
  const [transactions, setTransactions] = useState<Transaction[]>([]);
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
  const saved = localStorage.getItem(STORAGE_KEY);
  const savedTheme = localStorage.getItem(THEME_KEY);

  setTimeout(() => {
    if (saved) {
      const parsed = JSON.parse(saved);

      if (Array.isArray(parsed) && parsed.length > 0) {
        setTransactions(parsed);
      } else {
        setTransactions(mockTransactions);
      }
    } else {
      setTransactions(mockTransactions);
    }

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
        <div
          className={`mb-6 flex flex-col gap-4 rounded-2xl p-6 shadow md:flex-row md:items-center md:justify-between ${
            isDark ? "bg-slate-900" : "bg-white"
          }`}
        >
          <div>
            <h1 className="text-3xl font-bold">Finance Dashboard</h1>
            <p className={isDark ? "text-slate-300" : "text-slate-600"}>
              Track and understand your financial activity
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setDarkMode((prev) => !prev)}
              className={`rounded-lg px-4 py-2 ${
                isDark ? "bg-slate-800" : "bg-slate-200"
              }`}
            >
              {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>

            <button
              onClick={exportCSV}
              className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700"
            >
              <Download className="h-4 w-4" />
              Export CSV
            </button>

            <div className="flex items-center gap-3">
              <label className={isDark ? "text-slate-200" : "text-slate-700"}>Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as Role)}
                className={`rounded-lg border px-4 py-2 ${
                  isDark
                    ? "border-slate-700 bg-slate-800 text-white"
                    : "border-slate-300 bg-white"
                }`}
              >
                <option value="viewer">Viewer</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>
        </div>

        <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className={`rounded-2xl p-6 shadow ${isDark ? "bg-slate-900" : "bg-white"}`}>
  <p className={isDark ? "text-slate-400" : "text-slate-500"}>Total Balance</p>
  <h2 className={`mt-2 text-3xl font-bold ${isDark ? "text-white" : "text-slate-900"}`}>
    {formatCurrency(totalBalance)}
  </h2>
</div>

<div className={`rounded-2xl p-6 shadow ${isDark ? "bg-slate-900" : "bg-white"}`}>
  <p className={isDark ? "text-slate-400" : "text-slate-500"}>Total Income</p>
  <h2 className="mt-2 text-3xl font-bold text-green-600">
    {formatCurrency(totalIncome)}
  </h2>
</div>

<div className={`rounded-2xl p-6 shadow ${isDark ? "bg-slate-900" : "bg-white"}`}>
  <p className={isDark ? "text-slate-400" : "text-slate-500"}>Total Expenses</p>
  <h2 className="mt-2 text-3xl font-bold text-red-600">
    {formatCurrency(totalExpense)}
  </h2>
</div>
        </div>

        <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className={`rounded-2xl p-6 shadow ${isDark ? "bg-slate-900" : "bg-white"}`}>
            <h3 className="mb-4 text-xl font-semibold">Monthly Balance Trend</h3>
            <div className="h-72">
              {monthlyData.length === 0 ? (
                <div className="flex h-full items-center justify-center text-slate-500">
                  No chart data available
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="balance" stroke="#2563eb" strokeWidth={3} />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          <div className={`rounded-2xl p-6 shadow ${isDark ? "bg-slate-900" : "bg-white"}`}>
            <h3 className="mb-4 text-xl font-semibold">Spending Breakdown</h3>
            <div className="h-72">
              {categoryData.length === 0 ? (
                <div className="flex h-full items-center justify-center text-slate-500">
                  No spending data available
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={categoryData} dataKey="value" nameKey="name" outerRadius={100} label>
                      {categoryData.map((_, index) => (
                        <Cell key={index} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>

        <div className={`mb-6 rounded-2xl p-6 shadow ${isDark ? "bg-slate-900" : "bg-white"}`}>
          <h3 className="mb-4 text-xl font-semibold">Monthly Comparison</h3>
          <div className="h-72">
            {monthlyData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-slate-500">
                No monthly comparison data
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="income" fill="#16a34a" />
                  <Bar dataKey="expense" fill="#dc2626" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className={`mb-6 rounded-2xl p-6 shadow ${isDark ? "bg-slate-900" : "bg-white"}`}>
          <h3 className="mb-4 text-xl font-semibold">Insights</h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className={`rounded-xl p-4 ${isDark ? "bg-slate-800" : "bg-slate-50"}`}>
              <p className={isDark ? "text-slate-400" : "text-slate-500"}>Highest Spending Category</p>
              <p className="mt-2 text-lg font-bold">{highestCategory}</p>
            </div>

            <div className={`rounded-xl p-4 ${isDark ? "bg-slate-800" : "bg-slate-50"}`}>
              <p className={isDark ? "text-slate-400" : "text-slate-500"}>Monthly Comparison</p>
              <p className="mt-2 text-lg font-bold">{monthlyComparison}</p>
            </div>

            <div className={`rounded-xl p-4 ${isDark ? "bg-slate-800" : "bg-slate-50"}`}>
              <p className={isDark ? "text-slate-400" : "text-slate-500"}>Observation</p>
              <p className="mt-2 text-lg font-bold">
                {totalExpense > totalIncome
                  ? "Expenses are higher than income."
                  : "Income is covering expenses well."}
              </p>
            </div>
          </div>
        </div>

        {role === "admin" && (
          <div className={`mb-6 rounded-2xl p-6 shadow ${isDark ? "bg-slate-900" : "bg-white"}`}>
            <div className="mb-4 flex items-center gap-2">
              <Plus className="h-5 w-5 text-blue-600" />
              <h3 className="text-xl font-semibold">Add Transaction</h3>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className={`rounded-lg border px-3 py-2 ${
                  isDark ? "border-slate-700 bg-slate-800 text-white" : "border-slate-300"
                }`}
              />
              <input
                type="text"
                placeholder="Description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className={`rounded-lg border px-3 py-2 ${
                  isDark ? "border-slate-700 bg-slate-800 text-white" : "border-slate-300"
                }`}
              />
              <input
                type="number"
                placeholder="Amount"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                className={`rounded-lg border px-3 py-2 ${
                  isDark ? "border-slate-700 bg-slate-800 text-white" : "border-slate-300"
                }`}
              />
              <input
                type="text"
                placeholder="Category"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className={`rounded-lg border px-3 py-2 ${
                  isDark ? "border-slate-700 bg-slate-800 text-white" : "border-slate-300"
                }`}
              />
              <select
                value={formData.type}
                onChange={(e) =>
                  setFormData({ ...formData, type: e.target.value as TransactionType })
                }
                className={`rounded-lg border px-3 py-2 ${
                  isDark ? "border-slate-700 bg-slate-800 text-white" : "border-slate-300"
                }`}
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </div>

            <button
              onClick={addTransaction}
              className="mt-4 rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
            >
              Add Transaction
            </button>
          </div>
        )}

        <div className={`rounded-2xl p-6 shadow ${isDark ? "bg-slate-900" : "bg-white"}`}>
          <h3 className="mb-4 text-xl font-semibold">Transactions</h3>

          <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-4">
            <div
              className={`flex items-center gap-2 rounded-lg border px-3 py-2 ${
                isDark ? "border-slate-700 bg-slate-800" : "border-slate-300 bg-white"
              }`}
            >
              <Search className="h-4 w-4 text-slate-500" />
              <input
                type="text"
                placeholder="Search transactions"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className={`w-full outline-none ${isDark ? "bg-slate-800 text-white" : "bg-white"}`}
              />
            </div>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as "all" | TransactionType)}
              className={`rounded-lg border px-3 py-2 ${
                isDark ? "border-slate-700 bg-slate-800 text-white" : "border-slate-300"
              }`}
            >
              <option value="all">All Types</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className={`rounded-lg border px-3 py-2 ${
                isDark ? "border-slate-700 bg-slate-800 text-white" : "border-slate-300"
              }`}
            >
              <option value="all">All Categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(
                  e.target.value as "date-desc" | "date-asc" | "amount-desc" | "amount-asc"
                )
              }
              className={`rounded-lg border px-3 py-2 ${
                isDark ? "border-slate-700 bg-slate-800 text-white" : "border-slate-300"
              }`}
            >
              <option value="date-desc">Newest First</option>
              <option value="date-asc">Oldest First</option>
              <option value="amount-desc">Highest Amount</option>
              <option value="amount-asc">Lowest Amount</option>
            </select>
          </div>

          {loading ? (
            <p className="rounded-lg bg-slate-50 p-4 text-slate-500">Loading transactions...</p>
          ) : filteredTransactions.length === 0 ? (
            <p className="rounded-lg bg-slate-50 p-4 text-slate-500">No transactions found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full border-collapse">
                <thead>
                  <tr className={`border-b text-left ${isDark ? "bg-slate-800" : "bg-slate-50"}`}>
                    <th className="p-3">Date</th>
                    <th className="p-3">Description</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Type</th>
                    <th className="p-3">Amount</th>
                    {role === "admin" && <th className="p-3">Action</th>}
                  </tr>
                </thead>
                <tbody>
                  {filteredTransactions.map((item) => (
                    <tr key={item.id} className="border-b">
                      <td className="p-3">{item.date}</td>
                      <td className="p-3">{item.description}</td>
                      <td className="p-3">{item.category}</td>
                      <td className="p-3">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            item.type === "income"
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {item.type}
                        </span>
                      </td>
                      <td className="p-3 font-medium">{formatCurrency(item.amount)}</td>
                      {role === "admin" && (
                        <td className="p-3">
                          <button
                            onClick={() => deleteTransaction(item.id)}
                            className="rounded-md p-2 text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;