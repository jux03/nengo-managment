const { getDatabase } = require('./db');

async function seed() {
  const db = await getDatabase();
  db.get('SELECT COUNT(*) as count FROM employees', (err, row) => {
    if (err) {
      // eslint-disable-next-line no-console
      console.error('Error counting employees', err);
      process.exit(1);
    }
    if (row.count > 0) {
      // eslint-disable-next-line no-console
      console.log('Employees already seeded. Skipping.');
      process.exit(0);
    }
    const stmt = db.prepare('INSERT INTO employees (name, role, email) VALUES (?, ?, ?)');
    const sample = [
      ['Alice Johnson', 'Guide', 'alice@example.com'],
      ['Bob Smith', 'Porter', 'bob@example.com']
    ];
    sample.forEach((r) => stmt.run(r));
    stmt.finalize(() => {
      const bStmt = db.prepare('INSERT INTO bookings (name, package, num_clients, email, phone, amount_paid, date) VALUES (?, ?, ?, ?, ?, ?, ?)');
      const bData = [
        ['John Doe', 'Summit Hike', 2, 'john@example.com', '555-0001', 500, new Date().toISOString().slice(0,10)],
        ['Jane Roe', 'Camping', 4, 'jane@example.com', '555-0002', 800, new Date().toISOString().slice(0,10)]
      ];
      bData.forEach((r) => bStmt.run(r));
      bStmt.finalize(() => {
        const eStmt = db.prepare('INSERT INTO expenses (category, description, amount, date) VALUES (?, ?, ?, ?)');
        const eData = [
          ['Supplies', 'Gas canisters', 120, new Date().toISOString().slice(0,10)],
          ['Transport', 'Jeep fuel', 90, new Date().toISOString().slice(0,10)]
        ];
        eData.forEach((r) => eStmt.run(r));
        eStmt.finalize(() => {
          const sStmt = db.prepare('INSERT INTO salaries (employee_name, month, amount, date_paid) VALUES (?, ?, ?, ?)');
          const sData = [
            ['Alice Johnson', new Date().toISOString().slice(0,7), 300, new Date().toISOString().slice(0,10)],
            ['Bob Smith', new Date().toISOString().slice(0,7), 250, new Date().toISOString().slice(0,10)]
          ];
          sData.forEach((r) => sStmt.run(r));
          sStmt.finalize(() => {
            // eslint-disable-next-line no-console
            console.log('Seeded employees, bookings, expenses, and salaries.');
            process.exit(0);
          });
        });
      });
    });
  });
}

seed();


