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

type CategoryItem = {
  name: string;
  value: number;
};

type MonthlyItem = {
  month: string;
  income: number;
  expense: number;
  balance: number;
};

type ChartsSectionProps = {
  isDark: boolean;
  monthlyData: MonthlyItem[];
  categoryData: CategoryItem[];
  colors: string[];
};

function ChartsSection({
  isDark,
  monthlyData,
  categoryData,
  colors,
}: ChartsSectionProps) {
  return (
    <>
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
                      <Cell key={index} fill={colors[index % colors.length]} />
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
    </>
  );
}

export default ChartsSection;