const { useState, useEffect } = React;

const API_BASE = window.location.origin.includes('localhost')
  ? 'http://localhost:3001'
  : '';

function TabButton({ label, active, onClick }) {
  return (
    <button className={active ? 'secondary' : ''} style={{ background: active ? '#111827' : undefined }} onClick={onClick} type="button">{label}</button>
  );
}

function App() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: '', role: '', email: '' });
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', role: '', email: '' });

  // New state for bookings
  const [bookings, setBookings] = useState([]);
  const [bookingForm, setBookingForm] = useState({ name: '', package: '', num_clients: 1, email: '', phone: '', amount_paid: 0, date: new Date().toISOString().slice(0,10) });
  const [bookingEditId, setBookingEditId] = useState(null);
  const [bookingEditForm, setBookingEditForm] = useState({ name: '', package: '', num_clients: 1, email: '', phone: '', amount_paid: 0, date: new Date().toISOString().slice(0,10) });

  // Expenses
  const [expenses, setExpenses] = useState([]);
  const [expenseForm, setExpenseForm] = useState({ category: '', description: '', amount: 0, date: new Date().toISOString().slice(0,10) });
  const [expenseEditId, setExpenseEditId] = useState(null);
  const [expenseEditForm, setExpenseEditForm] = useState({ category: '', description: '', amount: 0, date: new Date().toISOString().slice(0,10) });

  // Salaries
  const [salaries, setSalaries] = useState([]);
  const [salaryForm, setSalaryForm] = useState({ employee_name: '', month: new Date().toISOString().slice(0,7), amount: 0, date_paid: new Date().toISOString().slice(0,10) });
  const [salaryEditId, setSalaryEditId] = useState(null);
  const [salaryEditForm, setSalaryEditForm] = useState({ employee_name: '', month: new Date().toISOString().slice(0,7), amount: 0, date_paid: new Date().toISOString().slice(0,10) });

  // Tabs and charts
  const [tab, setTab] = useState('Dashboard');
  const [year, setYear] = useState(new Date().getFullYear());
  const chartRef = React.useRef(null);
  const chartInstanceRef = React.useRef(null);
  const dashChartRef = React.useRef(null);
  const dashChartInstanceRef = React.useRef(null);
  const [summary, setSummary] = useState({ year: { income: 0, expenses: 0, salaries: 0, net: 0 }, month: { income: 0, expenses: 0, salaries: 0, net: 0 } });

  async function fetchEmployees() {
    setLoading(true);
    const res = await fetch(`${API_BASE}/api/employees`);
    const data = await res.json();
    setEmployees(data);
    setLoading(false);
  }

  useEffect(() => { fetchEmployees(); }, []);

  // Fetching for new entities
  async function fetchBookings() { const r = await fetch(`${API_BASE}/api/bookings`); setBookings(await r.json()); }
  async function fetchExpenses() { const r = await fetch(`${API_BASE}/api/expenses`); setExpenses(await r.json()); }
  async function fetchSalaries() { const r = await fetch(`${API_BASE}/api/salaries`); setSalaries(await r.json()); }
  useEffect(() => { fetchBookings(); fetchExpenses(); fetchSalaries(); }, []);
  async function fetchSummary() { const r = await fetch(`${API_BASE}/api/stats/summary?year=${year}&month=${new Date().toISOString().slice(0,7)}`); setSummary(await r.json()); }
  useEffect(() => { fetchSummary(); }, [year, bookings, expenses, salaries]);

  async function addEmployee(e) {
    e.preventDefault();
    if (!form.name || !form.role || !form.email) return;
    const res = await fetch(`${API_BASE}/api/employees`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });
    if (res.ok) {
      setForm({ name: '', role: '', email: '' });
      fetchEmployees();
    }
  }

  function startEdit(emp) {
    setEditingId(emp.id);
    setEditForm({ name: emp.name, role: emp.role, email: emp.email });
  }

  async function saveEdit(id) {
    const res = await fetch(`${API_BASE}/api/employees/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editForm)
    });
    if (res.ok) {
      setEditingId(null);
      fetchEmployees();
    }
  }

  async function removeEmployee(id) {
    const res = await fetch(`${API_BASE}/api/employees/${id}`, { method: 'DELETE' });
    if (res.ok) fetchEmployees();
  }

  // Booking handlers
  async function addBooking(e) { e.preventDefault(); const res = await fetch(`${API_BASE}/api/bookings`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(bookingForm) }); if (res.ok) { setBookingForm({ name: '', package: '', num_clients: 1, email: '', phone: '', amount_paid: 0, date: new Date().toISOString().slice(0,10) }); fetchBookings(); } }
  function startBookingEdit(b) { setBookingEditId(b.id); setBookingEditForm({ ...b }); }
  async function saveBookingEdit(id) { const res = await fetch(`${API_BASE}/api/bookings/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(bookingEditForm) }); if (res.ok) { setBookingEditId(null); fetchBookings(); } }
  async function removeBooking(id) { const res = await fetch(`${API_BASE}/api/bookings/${id}`, { method: 'DELETE' }); if (res.ok) fetchBookings(); }

  // Expense handlers
  async function addExpense(e) { e.preventDefault(); const res = await fetch(`${API_BASE}/api/expenses`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(expenseForm) }); if (res.ok) { setExpenseForm({ category: '', description: '', amount: 0, date: new Date().toISOString().slice(0,10) }); fetchExpenses(); } }
  function startExpenseEdit(x) { setExpenseEditId(x.id); setExpenseEditForm({ ...x }); }
  async function saveExpenseEdit(id) { const res = await fetch(`${API_BASE}/api/expenses/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(expenseEditForm) }); if (res.ok) { setExpenseEditId(null); fetchExpenses(); } }
  async function removeExpense(id) { const res = await fetch(`${API_BASE}/api/expenses/${id}`, { method: 'DELETE' }); if (res.ok) fetchExpenses(); }

  // Salary handlers
  async function addSalary(e) { e.preventDefault(); const res = await fetch(`${API_BASE}/api/salaries`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(salaryForm) }); if (res.ok) { setSalaryForm({ employee_name: '', month: new Date().toISOString().slice(0,7), amount: 0, date_paid: new Date().toISOString().slice(0,10) }); fetchSalaries(); } }
  function startSalaryEdit(s) { setSalaryEditId(s.id); setSalaryEditForm({ ...s }); }
  async function saveSalaryEdit(id) { const res = await fetch(`${API_BASE}/api/salaries/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(salaryEditForm) }); if (res.ok) { setSalaryEditId(null); fetchSalaries(); } }
  async function removeSalary(id) { const res = await fetch(`${API_BASE}/api/salaries/${id}`, { method: 'DELETE' }); if (res.ok) fetchSalaries(); }

  // Charts
  async function loadMonthlyChart() {
    const r = await fetch(`${API_BASE}/api/stats/monthly?year=${year}`);
    const data = await r.json();
    const months = Array.from({ length: 12 }, (_, i) => String(i+1).padStart(2,'0')).map(m => `${year}-${m}`);
    const income = months.map(m => Number((data.income.find(x => x.ym === m)?.total) || 0));
    const expenses = months.map(m => Number((data.expenses.find(x => x.ym === m)?.total) || 0));
    const salaries = months.map(m => Number((data.salaries.find(x => x.ym === m)?.total) || 0));
    const net = months.map((_, i) => income[i] - expenses[i] - salaries[i]);
    const ctx = chartRef.current.getContext('2d');
    if (chartInstanceRef.current) chartInstanceRef.current.destroy();
    chartInstanceRef.current = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: months,
        datasets: [
          { label: 'Income', data: income, backgroundColor: '#10b981' },
          { label: 'Expenses', data: expenses, backgroundColor: '#ef4444' },
          { label: 'Salaries', data: salaries, backgroundColor: '#3b82f6' },
          { label: 'Net', data: net, type: 'line', borderColor: '#111827', backgroundColor: 'transparent' }
        ]
      },
      options: { responsive: true, plugins: { legend: { position: 'bottom' } } }
    });
  }

  useEffect(() => { if (tab === 'Charts') loadMonthlyChart(); }, [tab, year, bookings, expenses, salaries]);

  async function loadDashboardChart() {
    const r = await fetch(`${API_BASE}/api/stats/monthly?year=${year}`);
    const data = await r.json();
    const months = Array.from({ length: 12 }, (_, i) => String(i+1).padStart(2,'0')).map(m => `${year}-${m}`);
    const income = months.map(m => Number((data.income.find(x => x.ym === m)?.total) || 0));
    const expenses = months.map(m => Number((data.expenses.find(x => x.ym === m)?.total) || 0));
    const salaries = months.map(m => Number((data.salaries.find(x => x.ym === m)?.total) || 0));
    const net = months.map((_, i) => income[i] - expenses[i] - salaries[i]);
    const ctx = dashChartRef.current.getContext('2d');
    if (dashChartInstanceRef.current) dashChartInstanceRef.current.destroy();
    dashChartInstanceRef.current = new Chart(ctx, {
      type: 'line',
      data: { labels: months, datasets: [{ label: 'Net (RWF)', data: net, borderColor: '#111827', backgroundColor: 'transparent' }] },
      options: { responsive: true, plugins: { legend: { position: 'bottom' } } }
    });
  }

  useEffect(() => { if (tab === 'Dashboard') loadDashboardChart(); }, [tab, year, bookings, expenses, salaries]);

  function formatRWF(n) {
    const v = Number(n || 0);
    try { return new Intl.NumberFormat('en-RW', { style: 'currency', currency: 'RWF', maximumFractionDigits: 0 }).format(v); } catch (_) { return `${v.toLocaleString()} RWF`; }
  }

  return (
    <div className="container">
      <h1>Nengo Hill Management</h1>
      <p className="subtitle">Bookings, Expenses, Salaries, Employees, and Charts</p>

      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {['Dashboard','Bookings','Expenses','Salaries','Employees','Charts'].map(t => (
          <TabButton key={t} label={t} active={tab===t} onClick={() => setTab(t)} />
        ))}
        <div style={{ marginLeft: 'auto' }}>
          {tab==='Charts' && (
            <span>
              Year: <input style={{ width: 100 }} value={year} onChange={e=>setYear(e.target.value)} />
              <a style={{ marginLeft: 8 }} href={`${API_BASE}/api/report.csv?year=${year}`}>Download CSV</a>
              <a style={{ marginLeft: 8 }} href={`${API_BASE}/api/report-full.csv?year=${year}`}>Download Full CSV</a>
            </span>
          )}
          {tab!=='Charts' && (
            <button style={{ marginLeft: 8 }} type="button" onClick={async ()=>{
              const res = await fetch(`${API_BASE}/api/import-excel`, { method: 'POST' });
              if (res.ok) {
                await fetchBookings();
                await fetchExpenses();
                await fetchSalaries();
                alert('Imported from Excel.');
              } else {
                const j = await res.json().catch(()=>({ error: 'Import failed'}));
                alert('Import failed: ' + (j.error || 'Unknown error'));
              }
            }}>Import Excel</button>
          )}
        </div>
      </div>

      {tab==='Dashboard' && (
        <>
          <div className="kpis">
            <div className="kpi"><div className="label">Year Income</div><div className="value">{formatRWF(summary.year.income)}</div></div>
            <div className="kpi"><div className="label">Year Expenses</div><div className="value">{formatRWF(summary.year.expenses)}</div></div>
            <div className="kpi"><div className="label">Year Salaries</div><div className="value">{formatRWF(summary.year.salaries)}</div></div>
            <div className="kpi"><div className="label">Year Net</div><div className="value">{formatRWF(summary.year.net)}</div></div>
          </div>
          <div className="kpis">
            <div className="kpi"><div className="label">Month Income</div><div className="value">{formatRWF(summary.month.income)}</div></div>
            <div className="kpi"><div className="label">Month Expenses</div><div className="value">{formatRWF(summary.month.expenses)}</div></div>
            <div className="kpi"><div className="label">Month Salaries</div><div className="value">{formatRWF(summary.month.salaries)}</div></div>
            <div className="kpi"><div className="label">Month Net</div><div className="value">{formatRWF(summary.month.net)}</div></div>
          </div>
          <div style={{ marginTop: 16 }}>
            <canvas ref={dashChartRef} height="110"></canvas>
          </div>
        </>
      )}

      {tab==='Bookings' && (
        <>
          <form onSubmit={addBooking}>
            <input placeholder="Name" value={bookingForm.name} onChange={e=>setBookingForm({ ...bookingForm, name: e.target.value })} />
            <input placeholder="Package" value={bookingForm.package} onChange={e=>setBookingForm({ ...bookingForm, package: e.target.value })} />
            <input type="number" placeholder="Clients" value={bookingForm.num_clients} onChange={e=>setBookingForm({ ...bookingForm, num_clients: Number(e.target.value) })} />
            <input placeholder="Email" value={bookingForm.email} onChange={e=>setBookingForm({ ...bookingForm, email: e.target.value })} />
            <input placeholder="Phone" value={bookingForm.phone} onChange={e=>setBookingForm({ ...bookingForm, phone: e.target.value })} />
            <input type="number" step="0.01" placeholder="Amount Paid" value={bookingForm.amount_paid} onChange={e=>setBookingForm({ ...bookingForm, amount_paid: Number(e.target.value) })} />
            <input type="date" value={bookingForm.date} onChange={e=>setBookingForm({ ...bookingForm, date: e.target.value })} />
            <button type="submit">Add</button>
          </form>
          {bookings.length===0 ? <div className="empty">No bookings</div> : (
            <table>
              <thead><tr><th>Name</th><th>Package</th><th>Clients</th><th>Email</th><th>Phone</th><th>Paid</th><th>Date</th><th>Actions</th></tr></thead>
              <tbody>
                {bookings.map(b => (
                  <tr key={b.id}>
                    <td>{bookingEditId===b.id ? <input value={bookingEditForm.name} onChange={e=>setBookingEditForm({ ...bookingEditForm, name: e.target.value })} /> : b.name}</td>
                    <td>{bookingEditId===b.id ? <input value={bookingEditForm.package} onChange={e=>setBookingEditForm({ ...bookingEditForm, package: e.target.value })} /> : b.package}</td>
                    <td>{bookingEditId===b.id ? <input type="number" value={bookingEditForm.num_clients} onChange={e=>setBookingEditForm({ ...bookingEditForm, num_clients: Number(e.target.value) })} /> : b.num_clients}</td>
                    <td>{bookingEditId===b.id ? <input value={bookingEditForm.email} onChange={e=>setBookingEditForm({ ...bookingEditForm, email: e.target.value })} /> : b.email}</td>
                    <td>{bookingEditId===b.id ? <input value={bookingEditForm.phone} onChange={e=>setBookingEditForm({ ...bookingEditForm, phone: e.target.value })} /> : b.phone}</td>
                    <td>{bookingEditId===b.id ? <input type="number" step="0.01" value={bookingEditForm.amount_paid} onChange={e=>setBookingEditForm({ ...bookingEditForm, amount_paid: Number(e.target.value) })} /> : b.amount_paid}</td>
                    <td>{bookingEditId===b.id ? <input type="date" value={bookingEditForm.date?.slice(0,10)} onChange={e=>setBookingEditForm({ ...bookingEditForm, date: e.target.value })} /> : b.date?.slice(0,10)}</td>
                    <td className="row-actions">
                      {bookingEditId===b.id ? (
                        <>
                          <button className="secondary" onClick={()=>saveBookingEdit(b.id)}>Save</button>
                          <button onClick={()=>setBookingEditId(null)} type="button">Cancel</button>
                        </>
                      ) : (
                        <>
                          <button className="secondary" type="button" onClick={()=>startBookingEdit(b)}>Edit</button>
                          <button className="danger" type="button" onClick={()=>removeBooking(b.id)}>Delete</button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      )}

      {tab==='Expenses' && (
        <>
          <form onSubmit={addExpense}>
            <input placeholder="Category" value={expenseForm.category} onChange={e=>setExpenseForm({ ...expenseForm, category: e.target.value })} />
            <input placeholder="Description" value={expenseForm.description} onChange={e=>setExpenseForm({ ...expenseForm, description: e.target.value })} />
            <input type="number" step="0.01" placeholder="Amount" value={expenseForm.amount} onChange={e=>setExpenseForm({ ...expenseForm, amount: Number(e.target.value) })} />
            <input type="date" value={expenseForm.date} onChange={e=>setExpenseForm({ ...expenseForm, date: e.target.value })} />
            <button type="submit">Add</button>
          </form>
          {expenses.length===0 ? <div className="empty">No expenses</div> : (
            <table>
              <thead><tr><th>Category</th><th>Description</th><th>Amount</th><th>Date</th><th>Actions</th></tr></thead>
              <tbody>
                {expenses.map(x => (
                  <tr key={x.id}>
                    <td>{expenseEditId===x.id ? <input value={expenseEditForm.category} onChange={e=>setExpenseEditForm({ ...expenseEditForm, category: e.target.value })} /> : x.category}</td>
                    <td>{expenseEditId===x.id ? <input value={expenseEditForm.description} onChange={e=>setExpenseEditForm({ ...expenseEditForm, description: e.target.value })} /> : x.description}</td>
                    <td>{expenseEditId===x.id ? <input type="number" step="0.01" value={expenseEditForm.amount} onChange={e=>setExpenseEditForm({ ...expenseEditForm, amount: Number(e.target.value) })} /> : x.amount}</td>
                    <td>{expenseEditId===x.id ? <input type="date" value={expenseEditForm.date?.slice(0,10)} onChange={e=>setExpenseEditForm({ ...expenseEditForm, date: e.target.value })} /> : x.date?.slice(0,10)}</td>
                    <td className="row-actions">
                      {expenseEditId===x.id ? (
                        <>
                          <button className="secondary" onClick={()=>saveExpenseEdit(x.id)}>Save</button>
                          <button onClick={()=>setExpenseEditId(null)} type="button">Cancel</button>
                        </>
                      ) : (
                        <>
                          <button className="secondary" type="button" onClick={()=>startExpenseEdit(x)}>Edit</button>
                          <button className="danger" type="button" onClick={()=>removeExpense(x.id)}>Delete</button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      )}

      {tab==='Salaries' && (
        <>
          <form onSubmit={addSalary}>
            <input placeholder="Employee Name" value={salaryForm.employee_name} onChange={e=>setSalaryForm({ ...salaryForm, employee_name: e.target.value })} />
            <input type="month" value={salaryForm.month} onChange={e=>setSalaryForm({ ...salaryForm, month: e.target.value })} />
            <input type="number" step="0.01" placeholder="Amount" value={salaryForm.amount} onChange={e=>setSalaryForm({ ...salaryForm, amount: Number(e.target.value) })} />
            <input type="date" value={salaryForm.date_paid} onChange={e=>setSalaryForm({ ...salaryForm, date_paid: e.target.value })} />
            <button type="submit">Add</button>
          </form>
          {salaries.length===0 ? <div className="empty">No salaries</div> : (
            <table>
              <thead><tr><th>Employee</th><th>Month</th><th>Amount</th><th>Date Paid</th><th>Actions</th></tr></thead>
              <tbody>
                {salaries.map(s => (
                  <tr key={s.id}>
                    <td>{salaryEditId===s.id ? <input value={salaryEditForm.employee_name} onChange={e=>setSalaryEditForm({ ...salaryEditForm, employee_name: e.target.value })} /> : s.employee_name}</td>
                    <td>{salaryEditId===s.id ? <input type="month" value={salaryEditForm.month} onChange={e=>setSalaryEditForm({ ...salaryEditForm, month: e.target.value })} /> : s.month}</td>
                    <td>{salaryEditId===s.id ? <input type="number" step="0.01" value={salaryEditForm.amount} onChange={e=>setSalaryEditForm({ ...salaryEditForm, amount: Number(e.target.value) })} /> : s.amount}</td>
                    <td>{salaryEditId===s.id ? <input type="date" value={salaryEditForm.date_paid?.slice(0,10)} onChange={e=>setSalaryEditForm({ ...salaryEditForm, date_paid: e.target.value })} /> : s.date_paid?.slice(0,10)}</td>
                    <td className="row-actions">
                      {salaryEditId===s.id ? (
                        <>
                          <button className="secondary" onClick={()=>saveSalaryEdit(s.id)}>Save</button>
                          <button onClick={()=>setSalaryEditId(null)} type="button">Cancel</button>
                        </>
                      ) : (
                        <>
                          <button className="secondary" type="button" onClick={()=>startSalaryEdit(s)}>Edit</button>
                          <button className="danger" type="button" onClick={()=>removeSalary(s.id)}>Delete</button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      )}

      {tab==='Employees' && (
        <>
          <form onSubmit={addEmployee}>
        <input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input placeholder="Role" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} />
        <input placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <button type="submit">Add</button>
          </form>

          {loading ? (
        <div className="empty">Loading...</div>
          ) : employees.length === 0 ? (
        <div className="empty">No employees yet</div>
          ) : (
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Role</th>
              <th>Email</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((emp) => (
              <tr key={emp.id}>
                <td>
                  {editingId === emp.id ? (
                    <input value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} />
                  ) : (
                    emp.name
                  )}
                </td>
                <td>
                  {editingId === emp.id ? (
                    <input value={editForm.role} onChange={(e) => setEditForm({ ...editForm, role: e.target.value })} />
                  ) : (
                    emp.role
                  )}
                </td>
                <td>
                  {editingId === emp.id ? (
                    <input value={editForm.email} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} />
                  ) : (
                    emp.email
                  )}
                </td>
                <td className="row-actions">
                  {editingId === emp.id ? (
                    <>
                      <button className="secondary" onClick={() => saveEdit(emp.id)}>Save</button>
                      <button onClick={() => setEditingId(null)} type="button">Cancel</button>
                    </>
                  ) : (
                    <>
                      <button className="secondary" type="button" onClick={() => startEdit(emp)}>Edit</button>
                      <button className="danger" type="button" onClick={() => removeEmployee(emp.id)}>Delete</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
          )}
        </>
      )}

      {tab==='Charts' && (
        <div>
          <canvas ref={chartRef} height="140"></canvas>
        </div>
      )}
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);


