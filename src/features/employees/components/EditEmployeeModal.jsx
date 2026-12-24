
import { useState } from 'react';

export default function EditEmployeeModal({ employee, onClose, onSave }) {
  const [formData, setFormData] = useState({
    full_name: employee.full_name || '',
    phone: employee.phone || '',
    email: employee.email || '',
    date_of_birth: employee.date_of_birth || '',
    gender: employee.gender || '',
    address: employee.address || '',
    designation: employee.designation || '',
    outlet: employee.outlet || 'Outlet 1',
    joining_date: employee.joining_date || '',
    status: employee.status || 'active',
    emergency_contact_name: employee.emergency_contact_name || '',
    emergency_contact_phone: employee.emergency_contact_phone || '',
    notes: employee.notes || '',
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (!formData.full_name.trim() || !formData.phone.trim()) {
      setError('Employee name and phone number are required.');
      return;
    }

    try {
      setSaving(true);

      await onSave({
        ...formData,
        full_name: formData.full_name.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim(),
      });
    } catch (err) {
      setError(err.message || 'Unable to update employee.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="employee-modal-overlay">
      <div className="employee-modal">
        <div className="employee-modal-header">
          <div>
            <h2>Edit Employee</h2>
            <p>{employee.employee_code}</p>
          </div>

          <button type="button" onClick={onClose}>
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <h3>Personal Details</h3>

          <label>
            Full Name *
            <input
              name="full_name"
              value={formData.full_name}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Phone Number *
            <input
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Email
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
            />
          </label>

          <label>
            Date of Birth
            <input
              type="date"
              name="date_of_birth"
              value={formData.date_of_birth}
              onChange={handleChange}
            />
          </label>

          <label>
            Gender
            <select
              name="gender"
              value={formData.gender}
              onChange={handleChange}
            >
              <option value="">Select Gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </label>

          <label>
            Address
            <textarea
              name="address"
              value={formData.address}
              onChange={handleChange}
            />
          </label>

          <label>
            Emergency Contact Name
            <input
              name="emergency_contact_name"
              value={formData.emergency_contact_name}
              onChange={handleChange}
            />
          </label>

          <label>
            Emergency Contact Phone
            <input
              name="emergency_contact_phone"
              value={formData.emergency_contact_phone}
              onChange={handleChange}
            />
          </label>

          <h3>Employment Details</h3>

          <label>
            Designation
            <input
              name="designation"
              value={formData.designation}
              onChange={handleChange}
            />
          </label>

          <label>
            Outlet
            <select
              name="outlet"
              value={formData.outlet}
              onChange={handleChange}
            >
              <option value="Outlet 1">Outlet 1</option>
              <option value="Outlet 2">Outlet 2</option>
            </select>
          </label>

          <label>
            Joining Date
            <input
              type="date"
              name="joining_date"
              value={formData.joining_date}
              onChange={handleChange}
            />
          </label>

          <label>
            Employment Status
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </label>

          <label>
            Notes
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
            />
          </label>

          {error && (
            <p className="employee-form-error" role="alert">
              {error}
            </p>
          )}

          <div className="employee-modal-actions">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>

            <button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
