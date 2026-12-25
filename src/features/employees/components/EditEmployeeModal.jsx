
import { useEffect, useState } from 'react';

import { getEmployeeSalaryHistory } from '../employeeService';

import {
  getEmployeeLeaveBalance,
  getEmployeeWeeklyOff,
} from '../../leaves/leavesService';

const weekdays = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

function getToday() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function getNextDate(dateString) {
  if (!dateString) return getToday();

  const date = new Date(`${dateString}T00:00:00`);
  date.setDate(date.getDate() + 1);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export default function EditEmployeeModal({
  employee,
  onClose,
  onSave,
}) {
  const [formData, setFormData] = useState({
    full_name: employee.full_name || '',
    phone: employee.phone || '',
    email: employee.email || '',
    date_of_birth: employee.date_of_birth || '',
    gender: employee.gender || '',
    address: employee.address || '',
    emergency_contact_name: employee.emergency_contact_name || '',
    emergency_contact_phone: employee.emergency_contact_phone || '',
    designation: employee.designation || '',
    outlet: employee.outlet || 'Outlet 1',
    joining_date: employee.joining_date || '',
    status: employee.status || 'active',
    notes: employee.notes || '',

    basic_salary: '',
    allowances: '0',
    deductions: '0',
    salary_effective_from: getToday(),
    salary_notes: '',

    annual_entitlement: '',
    weekly_off_day: '',
  });

  const [loadingDetails, setLoadingDetails] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function loadEmployeeDetails() {
      try {
        setLoadingDetails(true);
        setError('');

        const [
          salaryHistory,
          leaveBalance,
          weeklyOff,
        ] = await Promise.all([
          getEmployeeSalaryHistory(employee.id),
          getEmployeeLeaveBalance(employee.id),
          getEmployeeWeeklyOff(employee.id),
        ]);

        if (cancelled) return;

        const currentSalary = [...salaryHistory].sort(
          (a, b) =>
            new Date(b.effective_from) -
            new Date(a.effective_from)
        )[0];

        setFormData((previous) => ({
          ...previous,

          basic_salary: String(
            currentSalary?.basic_salary ?? ''
          ),

          allowances: String(
            currentSalary?.allowances ?? 0
          ),

          deductions: String(
            currentSalary?.deductions ?? 0
          ),

          salary_effective_from: getNextDate(
            currentSalary?.effective_from
          ),

          annual_entitlement: String(
            leaveBalance?.annual_entitlement ?? ''
          ),

          weekly_off_day:
            weeklyOff?.weekly_off_day || '',
        }));
      } catch (err) {
        console.error('Unable to load employee details:', err);

        if (!cancelled) {
          setError(
            err.message ||
            'Unable to load salary and leave details.'
          );
        }
      } finally {
        if (!cancelled) {
          setLoadingDetails(false);
        }
      }
    }

    loadEmployeeDetails();

    return () => {
      cancelled = true;
    };
  }, [employee.id]);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  const basicSalary = Number(formData.basic_salary || 0);
  const allowances = Number(formData.allowances || 0);
  const deductions = Number(formData.deductions || 0);

  const netSalary =
    basicSalary + allowances - deductions;

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (
      !formData.full_name.trim() ||
      !formData.phone.trim()
    ) {
      setError(
        'Employee name and phone number are required.'
      );
      return;
    }

    if (
      formData.basic_salary === '' ||
      basicSalary < 0 ||
      allowances < 0 ||
      deductions < 0
    ) {
      setError('Please enter valid salary amounts.');
      return;
    }

    if (
      formData.annual_entitlement !== '' &&
      Number(formData.annual_entitlement) < 0
    ) {
      setError(
        'Annual leave entitlement cannot be negative.'
      );
      return;
    }

    if (
      formData.weekly_off_day &&
      !weekdays.includes(formData.weekly_off_day)
    ) {
      setError('Please select a valid weekly off day.');
      return;
    }

    try {
      setSaving(true);

      await onSave({
        ...formData,
        full_name: formData.full_name.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        basic_salary: basicSalary,
        allowances,
        deductions,
        annual_entitlement:
          formData.annual_entitlement === ''
            ? null
            : Number(formData.annual_entitlement),
        weekly_off_day:
          formData.weekly_off_day || null,
      });
    } catch (err) {
      setError(
        err.message || 'Unable to update employee.'
      );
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

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {loadingDetails ? (
            <p>Loading employee salary and leave details...</p>
          ) : (
            <>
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

              <h3>Salary & Payroll</h3>

              <label>
                Basic Salary (₹) *
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  name="basic_salary"
                  value={formData.basic_salary}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                Allowances (₹)
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  name="allowances"
                  value={formData.allowances}
                  onChange={handleChange}
                />
              </label>

              <label>
                Deductions (₹)
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  name="deductions"
                  value={formData.deductions}
                  onChange={handleChange}
                />
              </label>

              <div className="employee-salary-total">
                <span>Net Monthly Salary</span>
                <strong>
                  ₹{netSalary.toLocaleString('en-IN')}
                </strong>
              </div>

              <label>
                Salary Effective From
                <input
                  type="date"
                  name="salary_effective_from"
                  value={formData.salary_effective_from}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                Salary Revision Notes
                <textarea
                  name="salary_notes"
                  value={formData.salary_notes}
                  onChange={handleChange}
                  placeholder="Optional reason for salary revision"
                />
              </label>

              <h3>Leaves</h3>

              <label>
                Annual Leave Entitlement
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  name="annual_entitlement"
                  value={formData.annual_entitlement}
                  onChange={handleChange}
                  placeholder="Enter annual leave entitlement"
                />
              </label>

              <label>
                Weekly Off Day
                <select
                  name="weekly_off_day"
                  value={formData.weekly_off_day}
                  onChange={handleChange}
                >
                  <option value="">Select Weekly Off</option>
                  {weekdays.map((day) => (
                    <option key={day} value={day}>
                      {day}
                    </option>
                  ))}
                </select>
              </label>
            </>
          )}

          {error && (
            <p
              className="employee-form-error"
              role="alert"
            >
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

            <button
              type="submit"
              disabled={saving || loadingDetails}
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
