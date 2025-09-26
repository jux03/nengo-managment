## Simple Mountain Management App (Local Only)

This app runs on your PC with you as the only super admin. Manage bookings, expenses, salaries, employees, visualize monthly/yearly charts, and download yearly CSV reports.

- Backend: Node/Express + SQLite
- Frontend: React (UMD) + Chart.js served statically by Express

### Run
1. Open terminal in project root, then:
```
cd server
npm install
npm run seed
npm run dev
```
2. Open `http://localhost:3001/`

### Features
- Bookings: name, package, number of clients, email, phone, amount paid, date
- Expenses: category, description, amount, date
- Salaries: employee name, month (YYYY-MM), amount, date paid
- Employees: simple list for reference
- Charts: Monthly bars for Income, Expenses, Salaries + Net line; pick year
- Reports: Download yearly CSV summary (Income, Expenses, Salaries, Net)

### Excel Import (optional)
1. Put your Excel file at: `server/data/Nengo Account Book.xlsx`
2. Expected sheet names (first found wins):
   - Bookings: `Bookings` | `Income` | `Sales`
   - Expenses: `Expenses` | `Costs`
   - Salaries: `Salaries` | `Payroll` | `Wages`
3. Common column headers detected automatically (case-insensitive):
   - Bookings: `Name`, `Package` (or `Pagage`), `Number of Clients`, `Email`, `Phone`, `Amount Paid`, `Date`
   - Expenses: `Category`, `Description`, `Amount`, `Date`
   - Salaries: `Employee Name`, `Month`, `Amount`, `Date Paid`
4. Import from the UI: click `Import Excel` (top-right). Or run:
```
cd server
npm run import
```

### API
- GET/POST/PUT/DELETE `/api/bookings`
- GET/POST/PUT/DELETE `/api/expenses`
- GET/POST/PUT/DELETE `/api/salaries`
- GET `/api/employees`
- Stats: `/api/stats/monthly?year=YYYY`, `/api/stats/yearly`
- CSV: `/api/report.csv?year=YYYY`

### Data Storage
- SQLite file `server/data.sqlite` is created automatically.

### Notes
- All data stays on your machine.
- To reset data, delete `server/data.sqlite` and re-run `npm run seed`.


# nengo-managment
