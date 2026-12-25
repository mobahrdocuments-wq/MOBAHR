
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import { getEmployees } from '../employees/employeeService';
import {
  getPayrollEmployees,
  getPayrollPayments,
} from '../payroll/payrollService';
import { getLeaveRecords } from '../leaves/leavesService';

import './DashboardPage.css';

function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function formatCurrency(amount) {
  return `₹${Number(amount || 0).toLocaleString('en-IN', {
    maximumFractionDigits: 0,
  })}`;
}

function formatDate(dateString) {
  if (!dateString) return 'Not specified';

  const date = new Date(`${dateString.slice(0, 10)}T00:00:00`);

  if (Number.isNaN(date.getTime())) return 'Not specified';

  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function getStatusClass(status) {
  return String(status || 'Pending')
    .toLowerCase()
    .replaceAll(' ', '-');
}

export default function DashboardPage() {
  const [employees, setEmployees] = useState([]);
  const [payrollEmployees, setPayrollEmployees] = useState([]);
  const [payments, setPayments] = useState([]);
  const [leaveRecords, setLeaveRecords] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadDashboardData() {
    try {
      setLoading(true);
      setError('');

      const [
        employeeData,
        payrollEmployeeData,
        paymentData,
        leaveData,
      ] = await Promise.all([
        getEmployees(),
        getPayrollEmployees(),
        getPayrollPayments(),
        getLeaveRecords(),
      ]);

      setEmployees(employeeData);
      setPayrollEmployees(payrollEmployeeData);
      setPayments(paymentData);
      setLeaveRecords(leaveData);
    } catch (err) {
      console.error('Dashboard loading error:', err);
      setError(err.message || 'Unable to load dashboard information.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboardData();
  }, []);

  const dashboardData = useMemo(() => {
    const today = getLocalDateString();
    const now = new Date();

    const firstDayOfMonth =
      `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;

    const lastDayOfMonth = getLocalDateString(
      new Date(now.getFullYear(), now.getMonth() + 1, 0)
    );

    const activeEmployees = employees.filter(
      (employee) => employee.status === 'active'
    );

    const inactiveEmployees = employees.filter(
      (employee) => employee.status === 'inactive'
    );

    const outletOneCount = activeEmployees.filter(
      (employee) => employee.outlet === 'Outlet 1'
    ).length;

    const outletTwoCount = activeEmployees.filter(
      (employee) => employee.outlet === 'Outlet 2'
    ).length;

    // Use the salary effective during the current month.
    const monthEmployees = payrollEmployees.map((employee) => {
      const applicableSalary = (employee.salaryHistory || []).find(
        (salary) => {
          const startsBeforeMonthEnds =
            salary.effective_from <= lastDayOfMonth;

          const hasNotEnded =
            !salary.effective_to ||
            salary.effective_to >= firstDayOfMonth;

          return startsBeforeMonthEnds && hasNotEnded;
        }
      );

      return {
        ...employee,
        currentSalary: applicableSalary || null,
      };
    });

    const monthPayments = payments.filter(
      (payment) => payment.pay_month === firstDayOfMonth
    );

    const totalMonthlySalary = monthEmployees.reduce(
      (total, employee) =>
        total + Number(employee.currentSalary?.net_salary || 0),
      0
    );

    const totalPaid = monthPayments.reduce(
      (total, payment) =>
        total + Number(payment.amount_paid || 0),
      0
    );

    const remainingSalary = Math.max(
      totalMonthlySalary - totalPaid,
      0
    );

    const fullyPaidCount = monthEmployees.filter((employee) => {
      const payment = monthPayments.find(
        (item) => item.employee_id === employee.id
      );

      return payment?.payment_status === 'Paid';
    }).length;

    const pendingPaymentCount = monthEmployees.filter((employee) => {
      const payment = monthPayments.find(
        (item) => item.employee_id === employee.id
      );

      return !payment || payment.payment_status !== 'Paid';
    }).length;

    const pendingLeaves = leaveRecords.filter(
      (leave) =>
        String(leave.approval_status || '').toLowerCase() === 'pending'
    );

    const upcomingApprovedLeaves = leaveRecords
      .filter((leave) => {
        const isApproved =
          String(leave.approval_status || '').toLowerCase() === 'approved';

        const hasNotEnded = leave.end_date >= today;

        return isApproved && hasNotEnded;
      })
      .sort((a, b) => a.start_date.localeCompare(b.start_date))
      .slice(0, 5);

    const recentEmployees = [...activeEmployees]
      .filter((employee) => employee.joining_date)
      .sort((a, b) =>
        b.joining_date.localeCompare(a.joining_date)
      )
      .slice(0, 5);

    return {
      today,
      activeEmployees,
      inactiveEmployees,
      outletOneCount,
      outletTwoCount,
      totalMonthlySalary,
      totalPaid,
      remainingSalary,
      fullyPaidCount,
      pendingPaymentCount,
      pendingLeaves,
      upcomingApprovedLeaves,
      recentEmployees,
    };
  }, [employees, payrollEmployees, payments, leaveRecords]);

  const monthLabel = new Date().toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  });

  if (loading) {
    return (
      <div className="dashboard-page">
        <div className="dashboard-loading">
          Loading your MOBA HR dashboard...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-page">
        <div className="dashboard-error">
          <h2>Unable to load Dashboard</h2>
          <p>{error}</p>
          <button type="button" onClick={loadDashboardData}>
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <div className="dashboard-heading">
        <div>
          <span className="dashboard-eyebrow">
            MOBA KOREAN RESTO CAFE
          </span>
          <h1>Dashboard</h1>
          <p>Here is your team's overview for today.</p>
        </div>

        <div className="dashboard-date">
          <span>Today</span>
          <strong>{formatDate(dashboardData.today)}</strong>
        </div>
      </div>

      {/* Main summary cards */}
      <section className="dashboard-stats">
        <article className="dashboard-stat-card stat-blue">
          <div className="dashboard-stat-top">
            <span>Total Active Employees</span>
            <span className="dashboard-stat-icon">01</span>
          </div>
          <strong>{dashboardData.activeEmployees.length}</strong>
          <small>
            {dashboardData.inactiveEmployees.length} inactive employees
          </small>
        </article>

        <article className="dashboard-stat-card stat-yellow">
          <div className="dashboard-stat-top">
            <span>Monthly Salary</span>
            <span className="dashboard-stat-icon">02</span>
          </div>
          <strong>{formatCurrency(dashboardData.totalMonthlySalary)}</strong>
          <small>{monthLabel}</small>
        </article>

        <article className="dashboard-stat-card stat-green">
          <div className="dashboard-stat-top">
            <span>Amount Paid</span>
            <span className="dashboard-stat-icon">03</span>
          </div>
          <strong>{formatCurrency(dashboardData.totalPaid)}</strong>
          <small>
            {dashboardData.fullyPaidCount} employees fully paid
          </small>
        </article>

        <article className="dashboard-stat-card stat-orange">
          <div className="dashboard-stat-top">
            <span>Pending Leave Requests</span>
            <span className="dashboard-stat-icon">04</span>
          </div>
          <strong>{dashboardData.pendingLeaves.length}</strong>
          <small>Awaiting approval</small>
        </article>
      </section>

      {/* Outlet overview and payroll */}
      <div className="dashboard-main-grid">
        <section className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <div>
              <h2>Employee Overview</h2>
              <p>Active employees across both outlets.</p>
            </div>
            <Link to="/employees">View employees →</Link>
          </div>

          <div className="dashboard-outlet-list">
            <div className="dashboard-outlet-row">
              <div className="dashboard-outlet-info">
                <span className="outlet-dot outlet-dot-blue" />
                <div>
                  <strong>Outlet 1</strong>
                  <small>Active team members</small>
                </div>
              </div>
              <strong className="dashboard-outlet-count">
                {dashboardData.outletOneCount}
              </strong>
            </div>

            <div className="dashboard-outlet-row">
              <div className="dashboard-outlet-info">
                <span className="outlet-dot outlet-dot-orange" />
                <div>
                  <strong>Outlet 2</strong>
                  <small>Active team members</small>
                </div>
              </div>
              <strong className="dashboard-outlet-count">
                {dashboardData.outletTwoCount}
              </strong>
            </div>
          </div>

          <div className="dashboard-outlet-total">
            <span>Total active team</span>
            <strong>{dashboardData.activeEmployees.length} employees</strong>
          </div>
        </section>

        <section className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <div>
              <h2>Payroll Overview</h2>
              <p>{monthLabel}</p>
            </div>
            <Link to="/payroll">View payroll →</Link>
          </div>

          <div className="dashboard-payroll-total">
            <span>Remaining to pay</span>
            <strong>{formatCurrency(dashboardData.remainingSalary)}</strong>
          </div>

          <div className="dashboard-payroll-progress">
            <div className="dashboard-progress-label">
              <span>Payment progress</span>
              <strong>
                {dashboardData.totalMonthlySalary > 0
                  ? `${Math.min(
                      100,
                      Math.round(
                        (dashboardData.totalPaid /
                          dashboardData.totalMonthlySalary) *
                          100
                      )
                    )}%`
                  : '0%'}
              </strong>
            </div>

            <div className="dashboard-progress-track">
              <div
                className="dashboard-progress-fill"
                style={{
                  width: `${
                    dashboardData.totalMonthlySalary > 0
                      ? Math.min(
                          100,
                          (dashboardData.totalPaid /
                            dashboardData.totalMonthlySalary) *
                            100
                        )
                      : 0
                  }%`,
                }}
              />
            </div>
          </div>

          <div className="dashboard-payroll-footer">
            <span>
              <strong>{dashboardData.fullyPaidCount}</strong> fully paid
            </span>
            <span>
              <strong>{dashboardData.pendingPaymentCount}</strong> pending /
              partial
            </span>
          </div>
        </section>
      </div>

      {/* Leave and employee information */}
      <div className="dashboard-bottom-grid">
        <section className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <div>
              <h2>Upcoming Approved Leaves</h2>
              <p>Employees with approved leave from today onwards.</p>
            </div>
            <Link to="/leaves">View leaves →</Link>
          </div>

          {dashboardData.upcomingApprovedLeaves.length === 0 ? (
            <div className="dashboard-empty">
              No upcoming approved leaves.
            </div>
          ) : (
            <div className="dashboard-list">
              {dashboardData.upcomingApprovedLeaves.map((leave) => (
                <div className="dashboard-list-row" key={leave.id}>
                  <div className="dashboard-list-person">
                    <strong>
                      {leave.employees?.full_name || 'Employee'}
                    </strong>
                    <small>
                      {leave.leave_type || 'Leave'} ·{' '}
                      {leave.employees?.outlet || 'Outlet not specified'}
                    </small>
                  </div>
                  <div className="dashboard-list-date">
                    <strong>{formatDate(leave.start_date)}</strong>
                    <small>to {formatDate(leave.end_date)}</small>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="dashboard-panel">
          <div className="dashboard-panel-heading">
            <div>
              <h2>Recently Joined</h2>
              <p>Your latest active team members.</p>
            </div>
            <Link to="/employees">View all →</Link>
          </div>

          {dashboardData.recentEmployees.length === 0 ? (
            <div className="dashboard-empty">
              No joining date information available.
            </div>
          ) : (
            <div className="dashboard-list">
              {dashboardData.recentEmployees.map((employee) => (
                <div className="dashboard-list-row" key={employee.id}>
                  <div className="dashboard-list-person">
                    <strong>{employee.full_name}</strong>
                    <small>
                      {employee.designation || 'Employee'} ·{' '}
                      {employee.outlet || 'Outlet not specified'}
                    </small>
                  </div>
                  <div className="dashboard-list-date">
                    <strong>{formatDate(employee.joining_date)}</strong>
                    <small>Joined</small>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <div className="dashboard-refresh-row">
        <span>Dashboard information is based on your saved HR records.</span>
        <button type="button" onClick={loadDashboardData}>
          ↻ Refresh data
        </button>
      </div>
    </div>
  );
}
