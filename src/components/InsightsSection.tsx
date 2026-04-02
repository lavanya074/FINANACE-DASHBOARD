type InsightsSectionProps = {
  isDark: boolean;
  highestCategory: string;
  monthlyComparison: string;
  totalExpense: number;
  totalIncome: number;
};

function InsightsSection({
  isDark,
  highestCategory,
  monthlyComparison,
  totalExpense,
  totalIncome,
}: InsightsSectionProps) {
  return (
    <div className={`mb-6 rounded-2xl p-6 shadow ${isDark ? "bg-slate-900" : "bg-white"}`}>
      <h3 className="mb-4 text-xl font-semibold">Insights</h3>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className={`rounded-xl p-4 ${isDark ? "bg-slate-800" : "bg-slate-50"}`}>
          <p className={isDark ? "text-slate-400" : "text-slate-500"}>
            Highest Spending Category
          </p>
          <p className="mt-2 text-lg font-bold">{highestCategory}</p>
        </div>

        <div className={`rounded-xl p-4 ${isDark ? "bg-slate-800" : "bg-slate-50"}`}>
          <p className={isDark ? "text-slate-400" : "text-slate-500"}>
            Monthly Comparison
          </p>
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
  );
}

export default InsightsSection;