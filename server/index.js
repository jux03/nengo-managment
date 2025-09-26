const path = require('path');
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { getDatabase } = require('./db');
const { importExcelFromDefaultLocation } = require('./importExcel');

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(bodyParser.json());

// Serve static client if present
const clientDir = path.join(__dirname, '..', 'client');
app.use(express.static(clientDir));

// Employees CRUD API
app.get('/api/employees', async (req, res) => {
  try {
    const db = await getDatabase();
    db.all('SELECT id, name, role, email FROM employees ORDER BY id DESC', (err, rows) => {
      if (err) {
        return res.status(500).json({ error: 'Failed to fetch employees' });
      }
      res.json(rows);
    });
  } catch (error) {
    res.status(500).json({ error: 'Database error' });
  }
});

// Bookings CRUD
app.get('/api/bookings', async (req, res) => {
  try {
    const db = await getDatabase();
    db.all('SELECT * FROM bookings ORDER BY date DESC, id DESC', (err, rows) => {
      if (err) return res.status(500).json({ error: 'Failed to fetch bookings' });
      res.json(rows);
    });
  } catch (e) { res.status(500).json({ error: 'Database error' }); }
});

app.post('/api/bookings', async (req, res) => {
  const { name, package: pkg, num_clients, email, phone, amount_paid, date } = req.body || {};
  if (!name || !pkg || !num_clients || !date) return res.status(400).json({ error: 'name, package, num_clients, date required' });
  try {
    const db = await getDatabase();
    const stmt = db.prepare('INSERT INTO bookings (name, package, num_clients, email, phone, amount_paid, date) VALUES (?, ?, ?, ?, ?, ?, ?)');
    stmt.run([name, pkg, Number(num_clients), email || '', phone || '', Number(amount_paid || 0), date], function (err) {
      if (err) return res.status(500).json({ error: 'Failed to create booking' });
      res.status(201).json({ id: this.lastID, name, package: pkg, num_clients: Number(num_clients), email: email || '', phone: phone || '', amount_paid: Number(amount_paid || 0), date });
    });
  } catch (e) { res.status(500).json({ error: 'Database error' }); }
});

app.put('/api/bookings/:id', async (req, res) => {
  const { id } = req.params;
  const { name, package: pkg, num_clients, email, phone, amount_paid, date } = req.body || {};
  try {
    const db = await getDatabase();
    const stmt = db.prepare('UPDATE bookings SET name=?, package=?, num_clients=?, email=?, phone=?, amount_paid=?, date=? WHERE id=?');
    stmt.run([name, pkg, Number(num_clients), email, phone, Number(amount_paid), date, id], function (err) {
      if (err) return res.status(500).json({ error: 'Failed to update booking' });
      if (this.changes === 0) return res.status(404).json({ error: 'Booking not found' });
      res.json({ id: Number(id), name, package: pkg, num_clients: Number(num_clients), email, phone, amount_paid: Number(amount_paid), date });
    });
  } catch (e) { res.status(500).json({ error: 'Database error' }); }
});

app.delete('/api/bookings/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const db = await getDatabase();
    db.run('DELETE FROM bookings WHERE id=?', [id], function (err) {
      if (err) return res.status(500).json({ error: 'Failed to delete booking' });
      if (this.changes === 0) return res.status(404).json({ error: 'Booking not found' });
      res.json({ success: true });
    });
  } catch (e) { res.status(500).json({ error: 'Database error' }); }
});

// Expenses CRUD
app.get('/api/expenses', async (req, res) => {
  try {
    const db = await getDatabase();
    db.all('SELECT * FROM expenses ORDER BY date DESC, id DESC', (err, rows) => {
      if (err) return res.status(500).json({ error: 'Failed to fetch expenses' });
      res.json(rows);
    });
  } catch (e) { res.status(500).json({ error: 'Database error' }); }
});

app.post('/api/expenses', async (req, res) => {
  const { category, description, amount, date } = req.body || {};
  if (!category || !amount || !date) return res.status(400).json({ error: 'category, amount, date required' });
  try {
    const db = await getDatabase();
    const stmt = db.prepare('INSERT INTO expenses (category, description, amount, date) VALUES (?, ?, ?, ?)');
    stmt.run([category, description || '', Number(amount), date], function (err) {
      if (err) return res.status(500).json({ error: 'Failed to create expense' });
      res.status(201).json({ id: this.lastID, category, description: description || '', amount: Number(amount), date });
    });
  } catch (e) { res.status(500).json({ error: 'Database error' }); }
});

app.put('/api/expenses/:id', async (req, res) => {
  const { id } = req.params;
  const { category, description, amount, date } = req.body || {};
  try {
    const db = await getDatabase();
    const stmt = db.prepare('UPDATE expenses SET category=?, description=?, amount=?, date=? WHERE id=?');
    stmt.run([category, description, Number(amount), date, id], function (err) {
      if (err) return res.status(500).json({ error: 'Failed to update expense' });
      if (this.changes === 0) return res.status(404).json({ error: 'Expense not found' });
      res.json({ id: Number(id), category, description, amount: Number(amount), date });
    });
  } catch (e) { res.status(500).json({ error: 'Database error' }); }
});

app.delete('/api/expenses/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const db = await getDatabase();
    db.run('DELETE FROM expenses WHERE id=?', [id], function (err) {
      if (err) return res.status(500).json({ error: 'Failed to delete expense' });
      if (this.changes === 0) return res.status(404).json({ error: 'Expense not found' });
      res.json({ success: true });
    });
  } catch (e) { res.status(500).json({ error: 'Database error' }); }
});

// Salaries CRUD
app.get('/api/salaries', async (req, res) => {
  try {
    const db = await getDatabase();
    db.all('SELECT * FROM salaries ORDER BY date_paid DESC, id DESC', (err, rows) => {
      if (err) return res.status(500).json({ error: 'Failed to fetch salaries' });
      res.json(rows);
    });
  } catch (e) { res.status(500).json({ error: 'Database error' }); }
});

app.post('/api/salaries', async (req, res) => {
  const { employee_name, month, amount, date_paid } = req.body || {};
  if (!employee_name || !month || !amount || !date_paid) return res.status(400).json({ error: 'employee_name, month, amount, date_paid required' });
  try {
    const db = await getDatabase();
    const stmt = db.prepare('INSERT INTO salaries (employee_name, month, amount, date_paid) VALUES (?, ?, ?, ?)');
    stmt.run([employee_name, month, Number(amount), date_paid], function (err) {
      if (err) return res.status(500).json({ error: 'Failed to create salary' });
      res.status(201).json({ id: this.lastID, employee_name, month, amount: Number(amount), date_paid });
    });
  } catch (e) { res.status(500).json({ error: 'Database error' }); }
});

app.put('/api/salaries/:id', async (req, res) => {
  const { id } = req.params;
  const { employee_name, month, amount, date_paid } = req.body || {};
  try {
    const db = await getDatabase();
    const stmt = db.prepare('UPDATE salaries SET employee_name=?, month=?, amount=?, date_paid=? WHERE id=?');
    stmt.run([employee_name, month, Number(amount), date_paid, id], function (err) {
      if (err) return res.status(500).json({ error: 'Failed to update salary' });
      if (this.changes === 0) return res.status(404).json({ error: 'Salary not found' });
      res.json({ id: Number(id), employee_name, month, amount: Number(amount), date_paid });
    });
  } catch (e) { res.status(500).json({ error: 'Database error' }); }
});

app.delete('/api/salaries/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const db = await getDatabase();
    db.run('DELETE FROM salaries WHERE id=?', [id], function (err) {
      if (err) return res.status(500).json({ error: 'Failed to delete salary' });
      if (this.changes === 0) return res.status(404).json({ error: 'Salary not found' });
      res.json({ success: true });
    });
  } catch (e) { res.status(500).json({ error: 'Database error' }); }
});

// Import Excel endpoint
app.post('/api/import-excel', async (req, res) => {
  try {
    const result = await importExcelFromDefaultLocation();
    res.json({ success: true, ...result });
  } catch (e) {
    res.status(400).json({ success: false, error: e.message });
  }
});

// Stats endpoints
app.get('/api/stats/monthly', async (req, res) => {
  const { year } = req.query; // YYYY
  const yearStr = String(year || new Date().getFullYear());
  try {
    const db = await getDatabase();
    const sql = (table, field) => `SELECT substr(${field},1,7) as ym, SUM(amount) as total FROM (${table}) WHERE substr(${field},1,4)=? GROUP BY ym`;
    db.serialize(() => {
      db.all('SELECT substr(date,1,7) as ym, SUM(amount_paid) as total FROM bookings WHERE substr(date,1,4)=? GROUP BY ym', [yearStr], (e1, incRows) => {
        if (e1) return res.status(500).json({ error: 'Failed to aggregate income' });
        db.all('SELECT substr(date,1,7) as ym, SUM(amount) as total FROM expenses WHERE substr(date,1,4)=? GROUP BY ym', [yearStr], (e2, expRows) => {
          if (e2) return res.status(500).json({ error: 'Failed to aggregate expenses' });
          db.all('SELECT substr(date_paid,1,7) as ym, SUM(amount) as total FROM salaries WHERE substr(date_paid,1,4)=? GROUP BY ym', [yearStr], (e3, salRows) => {
            if (e3) return res.status(500).json({ error: 'Failed to aggregate salaries' });
            res.json({ income: incRows, expenses: expRows, salaries: salRows });
          });
        });
      });
    });
  } catch (e) { res.status(500).json({ error: 'Database error' }); }
});

app.get('/api/stats/yearly', async (req, res) => {
  try {
    const db = await getDatabase();
    db.serialize(() => {
      db.all('SELECT substr(date,1,4) as y, SUM(amount_paid) as total FROM bookings GROUP BY y', [], (e1, incRows) => {
        if (e1) return res.status(500).json({ error: 'Income yearly failed' });
        db.all('SELECT substr(date,1,4) as y, SUM(amount) as total FROM expenses GROUP BY y', [], (e2, expRows) => {
          if (e2) return res.status(500).json({ error: 'Expenses yearly failed' });
          db.all('SELECT substr(date_paid,1,4) as y, SUM(amount) as total FROM salaries GROUP BY y', [], (e3, salRows) => {
            if (e3) return res.status(500).json({ error: 'Salaries yearly failed' });
            res.json({ income: incRows, expenses: expRows, salaries: salRows });
          });
        });
      });
    });
  } catch (e) { res.status(500).json({ error: 'Database error' }); }
});

// CSV report for a given year
app.get('/api/report.csv', async (req, res) => {
  const yearStr = String(req.query.year || new Date().getFullYear());
  try {
    const db = await getDatabase();
    db.serialize(() => {
      db.get('SELECT SUM(amount_paid) as total_income FROM bookings WHERE substr(date,1,4)=?', [yearStr], (e1, inc) => {
        if (e1) return res.status(500).send('Income report error');
        db.get('SELECT SUM(amount) as total_expenses FROM expenses WHERE substr(date,1,4)=?', [yearStr], (e2, exp) => {
          if (e2) return res.status(500).send('Expenses report error');
          db.get('SELECT SUM(amount) as total_salaries FROM salaries WHERE substr(date_paid,1,4)=?', [yearStr], (e3, sal) => {
            if (e3) return res.status(500).send('Salaries report error');
            const income = Number(inc?.total_income || 0);
            const expenses = Number(exp?.total_expenses || 0);
            const salaries = Number(sal?.total_salaries || 0);
            const profit = income - expenses - salaries;
            const csv = [
              'Metric,Amount',
              `Total Income (${yearStr}),${income.toFixed(2)}`,
              `Total Expenses (${yearStr}),${expenses.toFixed(2)}`,
              `Total Salaries (${yearStr}),${salaries.toFixed(2)}`,
              `Net Profit (${yearStr}),${profit.toFixed(2)}`
            ].join('\n');
            res.setHeader('Content-Type', 'text/csv');
            res.setHeader('Content-Disposition', `attachment; filename=report-${yearStr}.csv`);
            res.send(csv);
          });
        });
      });
    });
  } catch (e) { res.status(500).send('Database error'); }
});

// Summary stats for dashboard (year & month)
app.get('/api/stats/summary', async (req, res) => {
  const yearStr = String(req.query.year || new Date().getFullYear());
  const monthStr = String(req.query.month || new Date().toISOString().slice(0, 7)); // YYYY-MM
  try {
    const db = await getDatabase();
    db.serialize(() => {
      // Year totals
      db.get('SELECT SUM(amount_paid) as total FROM bookings WHERE substr(date,1,4)=?', [yearStr], (e1, yInc) => {
        if (e1) return res.status(500).json({ error: 'Year income error' });
        db.get('SELECT SUM(amount) as total FROM expenses WHERE substr(date,1,4)=?', [yearStr], (e2, yExp) => {
          if (e2) return res.status(500).json({ error: 'Year expenses error' });
          db.get('SELECT SUM(amount) as total FROM salaries WHERE substr(date_paid,1,4)=?', [yearStr], (e3, ySal) => {
            if (e3) return res.status(500).json({ error: 'Year salaries error' });

            // Month totals
            db.get('SELECT SUM(amount_paid) as total FROM bookings WHERE substr(date,1,7)=?', [monthStr], (e4, mInc) => {
              if (e4) return res.status(500).json({ error: 'Month income error' });
              db.get('SELECT SUM(amount) as total FROM expenses WHERE substr(date,1,7)=?', [monthStr], (e5, mExp) => {
                if (e5) return res.status(500).json({ error: 'Month expenses error' });
                db.get('SELECT SUM(amount) as total FROM salaries WHERE substr(date_paid,1,7)=?', [monthStr], (e6, mSal) => {
                  if (e6) return res.status(500).json({ error: 'Month salaries error' });
                  const yIncome = Number(yInc?.total || 0);
                  const yExpenses = Number(yExp?.total || 0);
                  const ySalaries = Number(ySal?.total || 0);
                  const yNet = yIncome - yExpenses - ySalaries;
                  const mIncome = Number(mInc?.total || 0);
                  const mExpenses = Number(mExp?.total || 0);
                  const mSalaries = Number(mSal?.total || 0);
                  const mNet = mIncome - mExpenses - mSalaries;
                  res.json({
                    year: { year: yearStr, income: yIncome, expenses: yExpenses, salaries: ySalaries, net: yNet },
                    month: { month: monthStr, income: mIncome, expenses: mExpenses, salaries: mSalaries, net: mNet }
                  });
                });
              });
            });
          });
        });
      });
    });
  } catch (e) { res.status(500).json({ error: 'Database error' }); }
});

// Full CSV report: all rows for a given year (or all-time if none)
app.get('/api/report-full.csv', async (req, res) => {
  const year = req.query.year;
  const whereY = year ? ` WHERE substr(date,1,4)='${year}'` : '';
  const whereYS = year ? ` WHERE substr(date_paid,1,4)='${year}'` : '';
  try {
    const db = await getDatabase();
    db.serialize(() => {
      db.all(`SELECT id, name, package, num_clients, email, phone, amount_paid, date FROM bookings${whereY} ORDER BY date ASC, id ASC`, [], (e1, bookings) => {
        if (e1) return res.status(500).send('Failed bookings');
        db.all(`SELECT id, category, description, amount, date FROM expenses${whereY} ORDER BY date ASC, id ASC`, [], (e2, expenses) => {
          if (e2) return res.status(500).send('Failed expenses');
          db.all(`SELECT id, employee_name, month, amount, date_paid FROM salaries${whereYS} ORDER BY date_paid ASC, id ASC`, [], (e3, salaries) => {
            if (e3) return res.status(500).send('Failed salaries');
            const sum = (arr, key) => arr.reduce((s, r) => s + Number(r[key] || 0), 0);
            const totalIncome = sum(bookings, 'amount_paid');
            const totalExpenses = sum(expenses, 'amount');
            const totalSalaries = sum(salaries, 'amount');
            const net = totalIncome - totalExpenses - totalSalaries;

            const escape = (v) => {
              const s = String(v ?? '');
              return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
            };

            let csv = '';
            csv += 'Section,\n';
            csv += `Report Scope,${year ? 'Year ' + year : 'All Time'}\n`;
            csv += '\n';
            csv += 'Bookings,\n';
            csv += 'ID,Name,Package,Clients,Email,Phone,Amount Paid (RWF),Date\n';
            bookings.forEach(b => { csv += [b.id, escape(b.name), escape(b.package), b.num_clients, escape(b.email), escape(b.phone), Number(b.amount_paid).toFixed(2), b.date].join(',') + '\n'; });
            csv += '\n';
            csv += 'Expenses,\n';
            csv += 'ID,Category,Description,Amount (RWF),Date\n';
            expenses.forEach(x => { csv += [x.id, escape(x.category), escape(x.description), Number(x.amount).toFixed(2), x.date].join(',') + '\n'; });
            csv += '\n';
            csv += 'Salaries,\n';
            csv += 'ID,Employee,Month,Amount (RWF),Date Paid\n';
            salaries.forEach(s => { csv += [s.id, escape(s.employee_name), s.month, Number(s.amount).toFixed(2), s.date_paid].join(',') + '\n'; });
            csv += '\n';
            csv += 'Totals,\n';
            csv += `Total Income (RWF),${totalIncome.toFixed(2)}\n`;
            csv += `Total Expenses (RWF),${totalExpenses.toFixed(2)}\n`;
            csv += `Total Salaries (RWF),${totalSalaries.toFixed(2)}\n`;
            csv += `Net (RWF),${net.toFixed(2)}\n`;

            res.setHeader('Content-Type', 'text/csv');
            res.setHeader('Content-Disposition', `attachment; filename=report-full${year ? '-' + year : ''}.csv`);
            res.send(csv);
          });
        });
      });
    });
  } catch (e) { res.status(500).send('Database error'); }
});
app.post('/api/employees', async (req, res) => {
  const { name, role, email } = req.body || {};
  if (!name || !role || !email) {
    return res.status(400).json({ error: 'name, role, and email are required' });
  }
  try {
    const db = await getDatabase();
    const stmt = db.prepare('INSERT INTO employees (name, role, email) VALUES (?, ?, ?)');
    stmt.run([name, role, email], function (err) {
      if (err) {
        return res.status(500).json({ error: 'Failed to create employee' });
      }
      res.status(201).json({ id: this.lastID, name, role, email });
    });
  } catch (error) {
    res.status(500).json({ error: 'Database error' });
  }
});

app.put('/api/employees/:id', async (req, res) => {
  const { id } = req.params;
  const { name, role, email } = req.body || {};
  if (!name || !role || !email) {
    return res.status(400).json({ error: 'name, role, and email are required' });
  }
  try {
    const db = await getDatabase();
    const stmt = db.prepare('UPDATE employees SET name = ?, role = ?, email = ? WHERE id = ?');
    stmt.run([name, role, email, id], function (err) {
      if (err) {
        return res.status(500).json({ error: 'Failed to update employee' });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Employee not found' });
      }
      res.json({ id: Number(id), name, role, email });
    });
  } catch (error) {
    res.status(500).json({ error: 'Database error' });
  }
});

app.delete('/api/employees/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const db = await getDatabase();
    const stmt = db.prepare('DELETE FROM employees WHERE id = ?');
    stmt.run([id], function (err) {
      if (err) {
        return res.status(500).json({ error: 'Failed to delete employee' });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Employee not found' });
      }
      res.json({ success: true });
    });
  } catch (error) {
    res.status(500).json({ error: 'Database error' });
  }
});

app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`Server running on http://localhost:${port}`);
});


