type SummaryCardsProps = {
  totalBalance: number;
  totalIncome: number;
  totalExpense: number;
  isDark: boolean;
  formatCurrency: (value: number) => string;
};

function SummaryCards({
  totalBalance,
  totalIncome,
  totalExpense,
  isDark,
  formatCurrency,
}: SummaryCardsProps) {
  return (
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
  );
}

export default SummaryCards;