
import { useState } from 'react';

export default function AddEmployeeModal({ onClose, onSave }) {
  const [formData, setFormData] = useState({
    full_name: '',
    phone: '',
    email: '',
    date_of_birth: '',
    gender: '',
    address: '',
    designation: '',
    outlet: 'Outlet 1',
    joining_date: '',
    status: 'active',
    emergency_contact_name: '',
    emergency_contact_phone: '',
    notes: '',
    basic_salary: '',
    allowances: '0',
    deductions: '0',
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const netSalary =
    Number(formData.basic_salary || 0) +
    Number(formData.allowances || 0) -
    Number(formData.deductions || 0);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (netSalary < 0) {
      setError('Deductions cannot exceed the total salary.');
      return;
    }

    try {
      setSaving(true);
      await onSave(formData);
    } catch (err) {
      console.error('Unable to save employee:', err);
      setError(err.message || 'Unable to save employee. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="employee-modal-overlay">
      <div className="employee-modal">
        <div className="employee-modal-header">
          <div>
            <h2>Add New Employee</h2>
            <p>Enter the employee's information below.</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
          >
            ✕
          </button>
        </div>

        {error && (
          <div role="alert" className="employee-form-error">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <h3>Personal Details</h3>

          <label>
            Full Name *
            <input name="full_name" value={formData.full_name}
              onChange={handleChange} required />
          </label>

          <label>
            Phone Number *
            <input name="phone" type="tel" value={formData.phone}
              onChange={handleChange} required />
          </label>

          <label>
            Email
            <input name="email" type="email" value={formData.email}
              onChange={handleChange} />
          </label>

          <label>
            Date of Birth
            <input name="date_of_birth" type="date"
              value={formData.date_of_birth} onChange={handleChange} />
          </label>

          <label>
            Gender
            <select name="gender" value={formData.gender}
              onChange={handleChange}>
              <option value="">Select gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
              <option value="Prefer not to say">Prefer not to say</option>
            </select>
          </label>

          <label>
            Address
            <textarea name="address" value={formData.address}
              onChange={handleChange} />
          </label>

          <h3>Employment Details</h3>

          <p>Employee code will be generated automatically.</p>

          <label>
            Designation
            <input name="designation" value={formData.designation}
              onChange={handleChange} placeholder="e.g. Chef, Cashier, Waiter" />
          </label>

          <label>
            Outlet *
            <select name="outlet" value={formData.outlet}
              onChange={handleChange} required>
              <option value="Outlet 1">Outlet 1</option>
              <option value="Outlet 2">Outlet 2</option>
            </select>
          </label>

          <label>
            Joining Date
            <input name="joining_date" type="date"
              value={formData.joining_date} onChange={handleChange} />
          </label>

          <label>
            Status
            <select name="status" value={formData.status}
              onChange={handleChange}>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </label>

          <h3>Salary Details</h3>

          <label>
            Basic Salary (₹) *
            <input name="basic_salary" type="number" min="0" step="0.01"
              value={formData.basic_salary} onChange={handleChange} required />
          </label>

          <label>
            Allowances (₹)
            <input name="allowances" type="number" min="0" step="0.01"
              value={formData.allowances} onChange={handleChange} />
          </label>

          <label>
            Deductions (₹)
            <input name="deductions" type="number" min="0" step="0.01"
              value={formData.deductions} onChange={handleChange} />
          </label>

          <div>
            <strong>Net Salary: ₹{netSalary.toFixed(2)}</strong>
          </div>

          <h3>Additional Details</h3>

          <label>
            Emergency Contact Name
            <input name="emergency_contact_name"
              value={formData.emergency_contact_name} onChange={handleChange} />
          </label>

          <label>
            Emergency Contact Phone
            <input name="emergency_contact_phone" type="tel"
              value={formData.emergency_contact_phone}
              onChange={handleChange} />
          </label>

          <label>
            Notes
            <textarea name="notes" value={formData.notes}
              onChange={handleChange} />
          </label>

          <div className="employee-modal-actions">
            <button type="button" onClick={onClose} disabled={saving}>
              Cancel
            </button>

            <button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save Employee'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
