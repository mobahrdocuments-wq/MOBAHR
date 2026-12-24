
import { useState } from 'react';

import './RecordPaymentModal.css';

export default function RecordPaymentModal({
  employee,
  payMonth,
  existingPayment,
  onClose,
  onSave,
}) {
  const monthlySalary = Number(
    employee.currentSalary?.net_salary || 0
  );

  const [amountPaid, setAmountPaid] = useState(
    String(existingPayment?.amount_paid ?? 0)
  );

  const [paymentDate, setPaymentDate] = useState(
    existingPayment?.payment_date || ''
  );

  const [paymentMethod, setPaymentMethod] = useState(
    existingPayment?.payment_method || 'Bank Transfer'
  );

  const [paymentReference, setPaymentReference] = useState(
    existingPayment?.payment_reference || ''
  );

  const [notes, setNotes] = useState(
    existingPayment?.notes || ''
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const amount = Number(amountPaid);

  let paymentStatus = 'Pending';

  if (amount > 0 && amount < monthlySalary) {
    paymentStatus = 'Partially Paid';
  } else if (amount >= monthlySalary && monthlySalary > 0) {
    paymentStatus = 'Paid';
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!Number.isFinite(amount) || amount < 0) {
      setError('Please enter a valid payment amount.');
      return;
    }

    if (monthlySalary <= 0) {
      setError(
        `No salary record is available for ${payMonth}. Please check the employee's salary history.`
      );
      return;
    }

    if (amount > monthlySalary) {
      setError('The amount paid cannot exceed the monthly salary.');
      return;
    }

    try {
      setSaving(true);
      setError('');

      await onSave({
        employee_id: employee.id,
        pay_month: `${payMonth}-01`,
        amount_paid: amount,
        payment_status: paymentStatus,
        payment_date: paymentDate || null,
        payment_method: paymentMethod,
        payment_reference: paymentReference.trim(),
        notes: notes.trim(),
      });
    } catch (err) {
      setError(err.message || 'Unable to save payment.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="payment-modal-overlay">
      <div
        className="payment-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="payment-modal-title"
      >
        <div className="payment-modal-header">
          <div>
            <h2 id="payment-modal-title">
              {existingPayment ? 'Edit Payment' : 'Record Payment'}
            </h2>
            <p>{employee.full_name} · {employee.employee_code}</p>
          </div>

          <button
            type="button"
            className="payment-modal-close"
            onClick={onClose}
            disabled={saving}
            aria-label="Close"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="payment-salary-info">
            <span>Monthly Salary · {payMonth}</span>
            <strong>
              ₹{monthlySalary.toLocaleString('en-IN')}
            </strong>
          </div>

          <div className="payment-form-group">
            <label htmlFor="amountPaid">
              Total Amount Paid (₹) *
            </label>

            <input
              id="amountPaid"
              type="number"
              min="0"
              max={monthlySalary}
              step="0.01"
              value={amountPaid}
              onChange={(event) => setAmountPaid(event.target.value)}
              required
            />

            <small>
              Enter the total amount paid to this employee for this month.
            </small>
          </div>

          <div className="payment-status-preview">
            <span>Payment Status</span>
            <strong
              className={`payroll-status ${
                paymentStatus.toLowerCase().replaceAll(' ', '-')
              }`}
            >
              {paymentStatus}
            </strong>
          </div>

          <div className="payment-form-group">
            <label htmlFor="paymentDate">Payment Date</label>
            <input
              id="paymentDate"
              type="date"
              value={paymentDate}
              onChange={(event) => setPaymentDate(event.target.value)}
            />
          </div>

          <div className="payment-form-group">
            <label htmlFor="paymentMethod">Payment Method</label>
            <select
              id="paymentMethod"
              value={paymentMethod}
              onChange={(event) => setPaymentMethod(event.target.value)}
            >
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="UPI">UPI</option>
              <option value="Cash">Cash</option>
              <option value="Cheque">Cheque</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="payment-form-group">
            <label htmlFor="paymentReference">
              Transaction Reference
            </label>
            <input
              id="paymentReference"
              type="text"
              value={paymentReference}
              onChange={(event) =>
                setPaymentReference(event.target.value)
              }
              placeholder="Optional transaction ID"
            />
          </div>

          <div className="payment-form-group">
            <label htmlFor="paymentNotes">Notes</label>
            <textarea
              id="paymentNotes"
              rows="3"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Optional payment notes"
            />
          </div>

          {error && (
            <div className="payment-form-error">
              {error}
            </div>
          )}

          <div className="payment-modal-actions">
            <button
              type="button"
              className="payment-cancel-button"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="payment-save-button"
              disabled={saving || monthlySalary <= 0}
            >
              {saving ? 'Saving...' : 'Save Payment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
