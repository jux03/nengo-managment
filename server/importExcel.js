const path = require('path');
const fs = require('fs');
const XLSX = require('xlsx');
const { getDatabase } = require('./db');

function toDateString(v) {
  if (!v) return new Date().toISOString().slice(0, 10);
  if (typeof v === 'string') return v.slice(0, 10);
  if (typeof v === 'number') {
    // Excel date serial
    const epoch = new Date(Date.UTC(1899, 11, 30));
    const d = new Date(epoch.getTime() + v * 24 * 60 * 60 * 1000);
    return d.toISOString().slice(0, 10);
  }
  try { return new Date(v).toISOString().slice(0, 10); } catch (_) { return new Date().toISOString().slice(0, 10); }
}

async function importExcelFromDefaultLocation() {
  const filePath = path.join(__dirname, 'data', 'Nengo Account Book.xlsx');
  if (!fs.existsSync(filePath)) {
    throw new Error(`Excel file not found at ${filePath}`);
  }
  const wb = XLSX.readFile(filePath);
  const db = await getDatabase();

  let bookingsImported = 0;
  let expensesImported = 0;
  let salariesImported = 0;

  // Helper to read a sheet to JSON with lowercased keys
  const readSheet = (name) => {
    if (!wb.Sheets[name]) return [];
    const rows = XLSX.utils.sheet_to_json(wb.Sheets[name], { defval: '' });
    return rows.map((r) => {
      const lowered = {};
      Object.keys(r).forEach((k) => { lowered[k.toString().trim().toLowerCase()] = r[k]; });
      return lowered;
    });
  };

  // Try to map common sheet names
  const bookingSheets = ['bookings', 'booking', 'income', 'incomes', 'sales'];
  const expenseSheets = ['expenses', 'expense', 'costs'];
  const salarySheets = ['salaries', 'salary', 'payroll', 'wages'];

  function pickFirstAvailable(names) {
    for (const n of names) { if (wb.Sheets[n]) return n; }
    return null;
  }

  const bName = pickFirstAvailable(bookingSheets);
  const eName = pickFirstAvailable(expenseSheets);
  const sName = pickFirstAvailable(salarySheets);

  // Import bookings
  if (bName) {
    const rows = readSheet(bName);
    const stmt = db.prepare('INSERT INTO bookings (name, package, num_clients, email, phone, amount_paid, date) VALUES (?, ?, ?, ?, ?, ?, ?)');
    rows.forEach((r) => {
      const name = r['name'] || r['client'] || r['customer'] || '';
      const pkg = r['package'] || r['pagage'] || r['service'] || r['plan'] || '';
      const numClients = Number(r['number of clients'] || r['clients'] || r['num_clients'] || r['pax'] || 1);
      const email = r['email'] || '';
      const phone = r['phone'] || r['phone number'] || r['phone mumber'] || '';
      const amount = Number(r['amount paid'] || r['amount'] || r['paid'] || r['total'] || 0);
      const date = toDateString(r['date'] || r['booking date'] || r['created'] || r['day']);
      if (!name || !pkg) return;
      stmt.run([name, pkg, numClients, email, phone, amount, date]);
      bookingsImported += 1;
    });
    stmt.finalize();
  }

  // Import expenses
  if (eName) {
    const rows = readSheet(eName);
    const stmt = db.prepare('INSERT INTO expenses (category, description, amount, date) VALUES (?, ?, ?, ?)');
    rows.forEach((r) => {
      const category = r['category'] || r['type'] || 'General';
      const description = r['description'] || r['details'] || '';
      const amount = Number(r['amount'] || r['cost'] || r['price'] || 0);
      const date = toDateString(r['date'] || r['day'] || r['created']);
      if (!amount) return;
      stmt.run([category, description, amount, date]);
      expensesImported += 1;
    });
    stmt.finalize();
  }

  // Import salaries
  if (sName) {
    const rows = readSheet(sName);
    const stmt = db.prepare('INSERT INTO salaries (employee_name, month, amount, date_paid) VALUES (?, ?, ?, ?)');
    rows.forEach((r) => {
      const employeeName = r['employee'] || r['employee name'] || r['name'] || '';
      const monthRaw = r['month'] || r['period'] || new Date().toISOString().slice(0, 7);
      const month = typeof monthRaw === 'string' ? monthRaw.slice(0, 7) : toDateString(monthRaw).slice(0, 7);
      const amount = Number(r['amount'] || r['salary'] || 0);
      const datePaid = toDateString(r['date paid'] || r['date'] || new Date());
      if (!employeeName || !amount) return;
      stmt.run([employeeName, month, amount, datePaid]);
      salariesImported += 1;
    });
    stmt.finalize();
  }

  return { bookingsImported, expensesImported, salariesImported };
}

module.exports = { importExcelFromDefaultLocation };


