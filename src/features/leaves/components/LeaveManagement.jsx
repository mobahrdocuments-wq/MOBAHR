
import { useState } from 'react';

import {
  createLeave,
  updateLeaveApproval,
  deleteLeave,
  saveLeaveEntitlement,
} from '../leavesService';

export default function LeaveManagement({
  employees,
  leaveBalances,
  leaveRecords,
  onRefresh,
}) {
  const [activeSection, setActiveSection] = useState('balances');
  const [entitlementChanges, setEntitlementChanges] = useState({});
  const [savingEntitlement, setSavingEntitlement] = useState(null);

  const [formData, setFormData] = useState({
    employee_id: '',
    leave_type: 'Annual Leave',
    start_date: '',
    end_date: '',
    reason: '',
    notes: '',
  });

  const [saving, setSaving] = useState(false);
  const [actionId, setActionId] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  function changeSection(section) {
    setActiveSection(section);
    setMessage('');
    setError('');
  }

  function handleEntitlementChange(employeeId, value) {
    setEntitlementChanges((previous) => ({
      ...previous,
      [employeeId]: value,
    }));
  }

  async function handleSaveEntitlement(employeeId, currentEntitlement) {
    const value =
      entitlementChanges[employeeId] ?? String(currentEntitlement);

    if (value === '' || !Number.isFinite(Number(value)) || Number(value) < 0) {
      setError('Please enter a valid entitlement of 0 or more.');
      return;
    }

    try {
      setSavingEntitlement(employeeId);
      setError('');
      setMessage('');

      await saveLeaveEntitlement(employeeId, value);
      await onRefresh();

      setEntitlementChanges((previous) => {
        const updated = { ...previous };
        delete updated[employeeId];
        return updated;
      });

      setMessage('Leave entitlement updated successfully.');
    } catch (err) {
      console.error('Error updating leave entitlement:', err);
      setError(err.message || 'Unable to update leave entitlement.');
    } finally {
      setSavingEntitlement(null);
    }
  }

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setMessage('');
    setError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!formData.employee_id) {
      setError('Please select an employee.');
      return;
    }

    if (formData.end_date < formData.start_date) {
      setError('End date cannot be before start date.');
      return;
    }

    try {
      setSaving(true);
      setError('');
      setMessage('');

      await createLeave(formData);

      setFormData({
        employee_id: '',
        leave_type: 'Annual Leave',
        start_date: '',
        end_date: '',
        reason: '',
        notes: '',
      });

      await onRefresh();
      setMessage('Leave record created successfully.');
    } catch (err) {
      console.error('Error creating leave:', err);
      setError(err.message || 'Unable to create leave record.');
    } finally {
      setSaving(false);
    }
  }

  async function handleApproval(leaveId, status) {
    try {
      setActionId(leaveId);
      setError('');
      setMessage('');

      await updateLeaveApproval(leaveId, status);
      await onRefresh();

      setMessage(`Leave ${status.toLowerCase()} successfully.`);
    } catch (err) {
      console.error('Error updating leave:', err);
      setError(err.message || 'Unable to update leave status.');
    } finally {
      setActionId(null);
    }
  }

  async function handleDelete(leaveId) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this leave record?'
    );

    if (!confirmed) return;

    try {
      setActionId(leaveId);
      setError('');
      setMessage('');

      await deleteLeave(leaveId);
      await onRefresh();

      setMessage('Leave record deleted successfully.');
    } catch (err) {
      console.error('Error deleting leave:', err);
      setError(err.message || 'Unable to delete leave record.');
    } finally {
      setActionId(null);
    }
  }

  function formatDate(date) {
    if (!date) return '—';

    return new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }

  return (
    <div className="leave-management">
      <div className="leave-management-tabs">
        <button
          type="button"
          className={activeSection === 'balances' ? 'active' : ''}
          onClick={() => changeSection('balances')}
        >
          Leave Balances
        </button>

        <button
          type="button"
          className={activeSection === 'record' ? 'active' : ''}
          onClick={() => changeSection('record')}
        >
          Record Leave
        </button>

        <button
          type="button"
          className={activeSection === 'history' ? 'active' : ''}
          onClick={() => changeSection('history')}
        >
          Leave History
        </button>
      </div>

      {error && <div className="leave-error">{error}</div>}
      {message && <div className="leaves-message">{message}</div>}

      {activeSection === 'balances' && (
        <section className="leaves-section">
          <div className="leaves-section-header">
            <div>
              <h2>Leave Balances</h2>
              <p>Set and manage each employee's annual leave entitlement.</p>
            </div>
          </div>

          {employees.length === 0 ? (
            <p>No active employees found.</p>
          ) : (
            <div className="leave-balance-list">
              {employees.map((employee) => {
                const balance = leaveBalances.find(
                  (item) => item.employee_id === employee.id
                );

                const entitlement = balance?.annual_entitlement ?? 0;
                const used = balance?.used_leaves ?? 0;
                const remaining = balance?.remaining_leaves ?? 0;

                const inputValue =
                  entitlementChanges[employee.id] ?? String(entitlement);

                const isSaving = savingEntitlement === employee.id;

                return (
                  <div className="leave-balance-row" key={employee.id}>
                    <div className="leave-balance-employee">
                      <strong>{employee.full_name}</strong>
                      <span>
                        {employee.employee_code} · {employee.outlet}
                      </span>
                    </div>

                    <div className="leave-balance-values">
                      <div>
                        <span>Annual Entitlement</span>
                        <input
                          type="number"
                          min="0"
                          step="0.5"
                          value={inputValue}
                          onChange={(event) =>
                            handleEntitlementChange(
                              employee.id,
                              event.target.value
                            )
                          }
                          aria-label={`${employee.full_name} annual leave entitlement`}
                        />
                      </div>

                      <div>
                        <span>Used</span>
                        <strong>{used}</strong>
                      </div>

                      <div>
                        <span>Remaining</span>
                        <strong>{remaining}</strong>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="leave-entitlement-save"
                      disabled={
                        isSaving ||
                        inputValue === '' ||
                        Number(inputValue) < 0 ||
                        Number(inputValue) === Number(entitlement)
                      }
                      onClick={() =>
                        handleSaveEntitlement(employee.id, entitlement)
                      }
                    >
                      {isSaving ? 'Saving...' : 'Save'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {activeSection === 'record' && (
        <section className="leaves-section">
          <div className="leaves-section-header">
            <div>
              <h2>Record Employee Leave</h2>
              <p>Add a leave record for an employee.</p>
            </div>
          </div>

          <form className="leave-form" onSubmit={handleSubmit}>
            <div className="leave-form-grid">
              <label>
                Employee
                <select
                  name="employee_id"
                  value={formData.employee_id}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select employee</option>
                  {employees.map((employee) => (
                    <option value={employee.id} key={employee.id}>
                      {employee.full_name} · {employee.outlet}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Leave Type
                <select
                  name="leave_type"
                  value={formData.leave_type}
                  onChange={handleChange}
                >
                  <option>Annual Leave</option>
                  <option>Sick Leave</option>
                  <option>Personal Leave</option>
                  <option>Extra Leave</option>
                  <option>Unpaid Leave</option>
                </select>
              </label>

              <label>
                Start Date
                <input
                  type="date"
                  name="start_date"
                  value={formData.start_date}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                End Date
                <input
                  type="date"
                  name="end_date"
                  value={formData.end_date}
                  onChange={handleChange}
                  min={formData.start_date || undefined}
                  required
                />
              </label>

              <label className="leave-form-full">
                Reason
                <input
                  type="text"
                  name="reason"
                  value={formData.reason}
                  onChange={handleChange}
                  placeholder="Enter reason for leave"
                />
              </label>

              <label className="leave-form-full">
                Notes
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  placeholder="Additional notes (optional)"
                  rows="3"
                />
              </label>
            </div>

            <p className="leave-form-hint">
              Working days will be calculated automatically, excluding weekly
              offs and rostered days off. Extra Leave is automatically approved.
            </p>

            <button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save Leave Record'}
            </button>
          </form>
        </section>
      )}

      {activeSection === 'history' && (
        <section className="leaves-section">
          <div className="leaves-section-header">
            <div>
              <h2>Leave History</h2>
              <p>Review and manage employee leave records.</p>
            </div>
          </div>

          {leaveRecords.length === 0 ? (
            <p>No leave records found.</p>
          ) : (
            <div className="leave-history-list">
              {leaveRecords.map((record) => {
                const employee = record.employees;
                const isExtraLeave = record.leave_type === 'Extra Leave';
                const isBusy = actionId === record.id;

                return (
                  <div className="leave-history-card" key={record.id}>
                    <div className="leave-history-main">
                      <div>
                        <strong>
                          {employee?.full_name || 'Unknown employee'}
                        </strong>
                        <span>
                          {employee?.employee_code || '—'} ·{' '}
                          {employee?.outlet || '—'}
                        </span>
                      </div>

                      <span
                        className={`leave-status ${record.approval_status.toLowerCase()}`}
                      >
                        {record.approval_status}
                      </span>
                    </div>

                    <div className="leave-history-details">
                      <strong>{record.leave_type}</strong>
                      <span>
                        {formatDate(record.start_date)} –{' '}
                        {formatDate(record.end_date)}
                      </span>
                      <span>{record.total_days} working day(s)</span>
                      {record.reason && (
                        <span>Reason: {record.reason}</span>
                      )}
                      {isExtraLeave && (
                        <span className="leave-auto-label">
                          Automatically approved
                        </span>
                      )}
                    </div>

                    <div className="leave-history-actions">
                      {!isExtraLeave &&
                        record.approval_status === 'Pending' && (
                          <>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                handleApproval(record.id, 'Approved')
                              }
                            >
                              Approve
                            </button>

                            <button
                              type="button"
                              className="leave-reject-button"
                              disabled={isBusy}
                              onClick={() =>
                                handleApproval(record.id, 'Rejected')
                              }
                            >
                              Reject
                            </button>
                          </>
                        )}

                      {!isExtraLeave &&
                        record.approval_status === 'Rejected' && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() =>
                              handleApproval(record.id, 'Pending')
                            }
                          >
                            Reopen
                          </button>
                        )}

                      <button
                        type="button"
                        className="leave-delete-button"
                        disabled={isBusy}
                        onClick={() => handleDelete(record.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
