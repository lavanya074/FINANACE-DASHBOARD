import type { Role } from "../types";
import { Download, Moon, Sun } from "lucide-react";

type HeaderProps = {
  role: Role;
  setRole: (role: Role) => void;
  darkMode: boolean;
  setDarkMode: React.Dispatch<React.SetStateAction<boolean>>;
  exportCSV: () => void;
};

function Header({
  role,
  setRole,
  darkMode,
  setDarkMode,
  exportCSV,
}: HeaderProps) {
  const isDark = darkMode;

  return (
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
          <label className={isDark ? "text-slate-200" : "text-slate-700"}>
            Role
          </label>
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
  );
}

export default Header;