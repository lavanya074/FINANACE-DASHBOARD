# Finance Dashboard

A responsive financial dashboard built with React, TypeScript, Vite, Tailwind CSS, Recharts, and Lucide React.  
It helps users track their financial activity, explore transactions, and understand spending patterns through charts and insights.

## Live Demo
https://finanace-dashboard-vercel-fl4bmzpbx-lavanya074s-projects.vercel.app

## Features

### Core Features
- Dashboard summary cards for Total Balance, Total Income, and Total Expenses
- Time-based visualization with Monthly Balance Trend
- Categorical visualization with Spending Breakdown
- Transactions table with:
  - Date
  - Description
  - Category
  - Type
  - Amount
- Search transactions
- Filter by transaction type
- Filter by category
- Sort by date and amount
- Basic role-based UI:
  - Viewer can only view data
  - Admin can add and delete transactions
- Insights section with:
  - Highest spending category
  - Monthly comparison
  - Financial observation
- Responsive design
- Empty state handling

### Optional Enhancements
- Dark mode toggle
- CSV export
- Mock loading state
- Local storage persistence
- Component-based architecture for better maintainability and scalability

## Tech Stack

- React
- TypeScript
- Vite
- Tailwind CSS
- Recharts
- Lucide React

## Project Structure

```text
src/
  components/
    Header.tsx
    SummaryCards.tsx
    ChartsSection.tsx
    InsightsSection.tsx
    AddTransactionForm.tsx
    TransactionsSection.tsx
  data/
    mockTransactions.ts
  types/
    index.ts
  App.tsx
  main.tsx
  index.css