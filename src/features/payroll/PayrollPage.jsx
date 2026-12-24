
import { useEffect, useMemo, useState } from 'react';

import {
  getPayrollEmployees,
  getPayrollPayments,
  savePayrollPayment,
  deletePayrollPayment,
} from './payrollService';

import RecordPaymentModal from './components/RecordPaymentModal';

import './Payroll.css';

export default function PayrollPage() {
  const [employees, setEmployees] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [deletingPaymentId, setDeletingPaymentId] = useState(null);

  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [selectedPayment, setSelectedPayment] = useState(null);

  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();

    return `${now.getFullYear()}-${String(
      now.getMonth() + 1
    ).padStart(2, '0')}`;
  });

  async function loadPayrollData() {
    try {
      setLoading(true);
      setError('');

      const [employeeData, paymentData] = await Promise.all([
        getPayrollEmployees(),
        getPayrollPayments(),
      ]);

      setEmployees(employeeData);
      setPayments(paymentData);
    } catch (err) {
      console.error('Payroll loading error:', err);
      setError(err.message || 'Unable to load payroll data.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPayrollData();
  }, []);

  const monthlyData = useMemo(() => {
    const [year, month] = selectedMonth.split('-').map(Number);

const monthDate = `${selectedMonth}-01`;

const monthEndDate = new Date(year, month, 0)
  .toISOString()
  .slice(0, 10);

    // Find the salary effective on the first day of this month.
    const monthEmployees = employees.map((employee) => {
      const applicableSalary = (employee.salaryHistory || []).find(
        (salary) => {
          const startsBeforeOrOnMonth =
  salary.effective_from <= monthEndDate;

          const hasNotEnded =
            !salary.effective_to ||
            salary.effective_to >= monthDate;

          return startsBeforeOrOnMonth && hasNotEnded;
        }
      );

      return {
        ...employee,
        currentSalary: applicableSalary || null,
      };
    });

    const monthPayments = payments.filter(
      (payment) => payment.pay_month === monthDate
    );

    const totalSalary = monthEmployees.reduce(
      (total, employee) =>
        total + Number(employee.currentSalary?.net_salary || 0),
      0
    );

    const totalPaid = monthPayments.reduce(
      (total, payment) =>
        total + Number(payment.amount_paid || 0),
      0
    );

    const paidCount = monthPayments.filter(
      (payment) => payment.payment_status === 'Paid'
    ).length;

    const pendingCount = monthEmployees.filter((employee) => {
      const payment = monthPayments.find(
        (item) => item.employee_id === employee.id
      );

      return !payment || payment.payment_status !== 'Paid';
    }).length;

    return {
      monthEmployees,
      monthPayments,
      totalSalary,
      totalPaid,
      paidCount,
      pendingCount,
    };
  }, [employees, payments, selectedMonth]);

  function openPaymentModal(employee) {
    const existingPayment = monthlyData.monthPayments.find(
      (payment) => payment.employee_id === employee.id
    );

    setSelectedEmployee(employee);
    setSelectedPayment(existingPayment || null);
    setError('');
    setSuccessMessage('');
  }

  async function handleSavePayment(formData) {
    try {
      setError('');

      await savePayrollPayment(formData);

      setSelectedEmployee(null);
      setSelectedPayment(null);

      setSuccessMessage('Payment saved successfully!');

      await loadPayrollData();
    } catch (err) {
      console.error('Payment saving error:', err);
      throw err;
    }
  }

  async function handleDeletePayment(payment) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this payment record? This action cannot be undone.'
    );

    if (!confirmed) return;

    try {
      setDeletingPaymentId(payment.id);
      setError('');
      setSuccessMessage('');

      await deletePayrollPayment(payment.id);

      setSuccessMessage('Payment record deleted successfully!');

      await loadPayrollData();
    } catch (err) {
      console.error('Payment deletion error:', err);
      setError(err.message || 'Unable to delete payment record.');
    } finally {
      setDeletingPaymentId(null);
    }
  }

  if (loading) {
    return (
      <div className="payroll-page">
        <p>Loading payroll...</p>
      </div>
    );
  }

  return (
    <div className="payroll-page">
      <div className="payroll-header">
        <div>
          <h1>Payroll</h1>
          <p>Manage employee salaries and monthly payments.</p>
        </div>

        <input
          type="month"
          value={selectedMonth}
          onChange={(event) => {
            setSelectedMonth(event.target.value);
            setSuccessMessage('');
            setError('');
          }}
          aria-label="Select payroll month"
        />
      </div>

      {error && (
        <div className="payroll-error">{error}</div>
      )}

      {successMessage && (
        <div className="payroll-success">{successMessage}</div>
      )}

      <div className="payroll-summary-grid">
        <div className="payroll-summary-card">
          <span>Total Monthly Salary</span>
          <strong>
            ₹{monthlyData.totalSalary.toLocaleString('en-IN')}
          </strong>
        </div>

        <div className="payroll-summary-card">
          <span>Total Amount Paid</span>
          <strong>
            ₹{monthlyData.totalPaid.toLocaleString('en-IN')}
          </strong>
        </div>

        <div className="payroll-summary-card">
          <span>Fully Paid</span>
          <strong>{monthlyData.paidCount}</strong>
        </div>

        <div className="payroll-summary-card">
          <span>Pending / Partial</span>
          <strong>{monthlyData.pendingCount}</strong>
        </div>
      </div>

      <div className="payroll-section">
        <div className="payroll-section-header">
          <h2>Employee Payroll</h2>
          <span>{monthlyData.monthEmployees.length} employees</span>
        </div>

        {monthlyData.monthEmployees.length === 0 ? (
          <p className="payroll-empty">No employees found.</p>
        ) : (
          <div className="payroll-table-wrapper">
            <table className="payroll-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Outlet</th>
                  <th>Monthly Salary</th>
                  <th>Amount Paid</th>
                  <th>Payment Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {monthlyData.monthEmployees.map((employee) => {
                  const payment = monthlyData.monthPayments.find(
                    (item) => item.employee_id === employee.id
                  );

                  return (
                    <tr key={employee.id}>
                      <td>
                        <strong>{employee.full_name}</strong>
                        <small>{employee.employee_code}</small>
                      </td>

                      <td>{employee.outlet}</td>

                      <td>
                        ₹{Number(
                          employee.currentSalary?.net_salary || 0
                        ).toLocaleString('en-IN')}
                      </td>

                      <td>
                        ₹{Number(
                          payment?.amount_paid || 0
                        ).toLocaleString('en-IN')}
                      </td>

                      <td>
                        <span
                          className={`payroll-status ${
                            payment?.payment_status
                              ? payment.payment_status
                                  .toLowerCase()
                                  .replaceAll(' ', '-')
                              : 'pending'
                          }`}
                        >
                          {payment?.payment_status || 'Pending'}
                        </span>
                      </td>

                      <td>
                        <div className="payroll-actions">
                          <button
                            type="button"
                            className="payroll-record-button"
                            onClick={() => openPaymentModal(employee)}
                          >
                            {payment ? 'Edit Payment' : 'Record Payment'}
                          </button>

                          {payment && (
                            <button
                              type="button"
                              className="payroll-delete-button"
                              onClick={() => handleDeletePayment(payment)}
                              disabled={deletingPaymentId === payment.id}
                            >
                              {deletingPaymentId === payment.id
                                ? 'Deleting...'
                                : 'Delete'}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedEmployee && (
        <RecordPaymentModal
          employee={selectedEmployee}
          payMonth={selectedMonth}
          existingPayment={selectedPayment}
          onClose={() => {
            setSelectedEmployee(null);
            setSelectedPayment(null);
          }}
          onSave={handleSavePayment}
        />
      )}
    </div>
  );
}
