import type { Role, Transaction, TransactionType } from "../types";
import { Search, Trash2 } from "lucide-react";

type TransactionsSectionProps = {
  isDark: boolean;
  search: string;
  setSearch: React.Dispatch<React.SetStateAction<string>>;
  typeFilter: "all" | TransactionType;
  setTypeFilter: React.Dispatch<React.SetStateAction<"all" | TransactionType>>;
  categoryFilter: string;
  setCategoryFilter: React.Dispatch<React.SetStateAction<string>>;
  sortBy: "date-desc" | "date-asc" | "amount-desc" | "amount-asc";
  setSortBy: React.Dispatch<
    React.SetStateAction<"date-desc" | "date-asc" | "amount-desc" | "amount-asc">
  >;
  categories: string[];
  filteredTransactions: Transaction[];
  role: Role;
  loading: boolean;
  formatCurrency: (value: number) => string;
  deleteTransaction: (id: string) => void;
};

function TransactionsSection({
  isDark,
  search,
  setSearch,
  typeFilter,
  setTypeFilter,
  categoryFilter,
  setCategoryFilter,
  sortBy,
  setSortBy,
  categories,
  filteredTransactions,
  role,
  loading,
  formatCurrency,
  deleteTransaction,
}: TransactionsSectionProps) {
  return (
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
  );
}

export default TransactionsSection;