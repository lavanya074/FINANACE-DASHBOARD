import type { TransactionType } from "../types";
import { Plus } from "lucide-react";

type FormDataType = {
  date: string;
  description: string;
  amount: string;
  category: string;
  type: TransactionType;
};

type AddTransactionFormProps = {
  isDark: boolean;
  formData: FormDataType;
  setFormData: React.Dispatch<React.SetStateAction<FormDataType>>;
  addTransaction: () => void;
};

function AddTransactionForm({
  isDark,
  formData,
  setFormData,
  addTransaction,
}: AddTransactionFormProps) {
  return (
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
  );
}

export default AddTransactionForm;