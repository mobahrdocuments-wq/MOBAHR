
import { useEffect, useState } from 'react';

import {
  getEmployeeSalaryHistory,
  getEmployeeBankDetails,
} from '../employeeService';

import '../EmployeeProfile.css';

const tabs = [
  'Personal Details',
  'Employment Details',
  'Salary & Payroll',
  'Leaves',
  'Documents',
  'Bank Details',
];

export default function EmployeeProfile({
  employee,
  onBack,
  onEdit,
  onStatusChange,
  onDelete,
}) {
  const [activeTab, setActiveTab] = useState('Personal Details');
  const [salaryHistory, setSalaryHistory] = useState([]);
  const [bankDetails, setBankDetails] = useState(null);
  const [loadingProfileData, setLoadingProfileData] = useState(true);
  const [profileError, setProfileError] = useState('');
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadProfileData() {
      try {
        setLoadingProfileData(true);
        setProfileError('');

        const [salaryData, bankData] = await Promise.all([
          getEmployeeSalaryHistory(employee.id),
          getEmployeeBankDetails(employee.id),
        ]);

        if (!cancelled) {
          setSalaryHistory(salaryData);
          setBankDetails(bankData);
        }
      } catch (error) {
        console.error('Unable to load employee profile data:', error);

        if (!cancelled) {
          setProfileError(
            error.message || 'Unable to load employee information.'
          );
        }
      } finally {
        if (!cancelled) {
          setLoadingProfileData(false);
        }
      }
    }

    loadProfileData();

    return () => {
      cancelled = true;
    };
  }, [employee.id]);

  if (!employee) {
    return <p>Employee information not found.</p>;
  }

  async function handleStatusChange() {
    const isArchived = employee.status === 'archived';

    const confirmed = window.confirm(
      isArchived
        ? `Restore ${employee.full_name} as an active employee?`
        : `Archive ${employee.full_name}? Their other HR records and Google Drive files will be preserved.`
    );

    if (!confirmed) return;

    try {
      setStatusUpdating(true);
      setProfileError('');

      await onStatusChange(
        isArchived ? 'active' : 'archived'
      );
    } catch (error) {
      setProfileError(
        error.message || 'Unable to update employee status.'
      );
    } finally {
      setStatusUpdating(false);
    }
  }

  async function handlePermanentDelete() {
    if (employee.status !== 'archived') {
      return;
    }

    const confirmation = window.confirm(
      `PERMANENT DELETION\n\nYou are about to permanently delete ${employee.full_name} (${employee.employee_code}) and their associated bank details and salary history.\n\nThis action cannot be undone.\n\nGoogle Drive files and folders will NOT be deleted.\n\nDo you want to continue?`
    );

    if (!confirmation) return;

    const enteredCode = window.prompt(
      `To confirm permanent deletion, type this employee code exactly:\n\n${employee.employee_code}`
    );

    if (enteredCode !== employee.employee_code) {
      window.alert('Employee code did not match. No data was deleted.');
      return;
    }

    try {
      setDeleting(true);
      setProfileError('');

      await onDelete();
    } catch (error) {
      setProfileError(
        error.message || 'Unable to delete employee.'
      );
    } finally {
      setDeleting(false);
    }
  }

  function renderTabContent() {
    if (activeTab === 'Personal Details') {
      return (
        <div className="profile-details-grid">
          <Detail label="Full Name" value={employee.full_name} />
          <Detail label="Phone" value={employee.phone} />
          <Detail label="Email" value={employee.email} />
          <Detail label="Date of Birth" value={employee.date_of_birth} />
          <Detail label="Gender" value={employee.gender} />
          <Detail label="Address" value={employee.address} />
          <Detail label="Emergency Contact" value={employee.emergency_contact_name} />
          <Detail label="Emergency Phone" value={employee.emergency_contact_phone} />
        </div>
      );
    }

    if (activeTab === 'Employment Details') {
      return (
        <div className="profile-details-grid">
          <Detail label="Employee Code" value={employee.employee_code} />
          <Detail label="Designation" value={employee.designation} />
          <Detail label="Outlet" value={employee.outlet} />
          <Detail label="Joining Date" value={employee.joining_date} />
          <Detail label="Status" value={employee.status} />
          <Detail label="Notes" value={employee.notes} />
        </div>
      );
    }

    if (activeTab === 'Salary & Payroll') {
      if (loadingProfileData) {
        return <p>Loading salary information...</p>;
      }

      if (salaryHistory.length === 0) {
        return <p>No salary history available for this employee.</p>;
      }

      return (
        <div className="profile-record-list">
          {salaryHistory.map((salary) => (
            <div className="profile-record-card" key={salary.id}>
              <div className="profile-record-heading">
                <strong>{formatCurrency(salary.net_salary)}</strong>
                <span>Net Salary</span>
              </div>

              <div className="profile-details-grid">
                <Detail label="Basic Salary" value={formatCurrency(salary.basic_salary)} />
                <Detail label="Allowances" value={formatCurrency(salary.allowances)} />
                <Detail label="Deductions" value={formatCurrency(salary.deductions)} />
                <Detail label="Effective From" value={salary.effective_from} />
                <Detail label="Effective To" value={salary.effective_to || 'Current'} />
                <Detail label="Notes" value={salary.notes} />
              </div>
            </div>
          ))}
        </div>
      );
    }

    if (activeTab === 'Leaves') {
      return (
        <p>
          Leave history, leave balance and roster details will appear here
          when we build the Leaves & Roster module.
        </p>
      );
    }

    if (activeTab === 'Documents') {
      return (
        <p>
          Employee documents and Google Drive references will appear here
          when we build the Documents module.
        </p>
      );
    }

    if (activeTab === 'Bank Details') {
      if (loadingProfileData) {
        return <p>Loading bank details...</p>;
      }

      if (!bankDetails) {
        return <p>No bank details have been added for this employee.</p>;
      }

      return (
        <div className="profile-details-grid">
          <Detail label="Account Holder" value={bankDetails.account_holder_name} />
          <Detail label="Bank Name" value={bankDetails.bank_name} />
          <Detail label="Account Number" value={bankDetails.account_number} />
          <Detail label="IFSC Code" value={bankDetails.ifsc_code} />
          <Detail label="Branch" value={bankDetails.branch_name} />
        </div>
      );
    }

    return null;
  }

  return (
    <div className="employee-profile-page">
      <button
        type="button"
        className="profile-back-button"
        onClick={onBack}
      >
        ← Back to Employees
      </button>

      <div className="employee-profile-header">
        <div>
          <p className="profile-employee-code">{employee.employee_code}</p>
          <h1>{employee.full_name}</h1>
          <p>
            {employee.designation || 'Designation not set'} · {employee.outlet}
          </p>
        </div>

        <div className="profile-header-actions">
          <span className={`employee-status ${employee.status}`}>
            {employee.status}
          </span>

          <button
            type="button"
            className="profile-edit-button"
            onClick={onEdit}
          >
            Edit Employee
          </button>

          <button
            type="button"
            className="profile-edit-button"
            onClick={handleStatusChange}
            disabled={statusUpdating || deleting}
          >
            {statusUpdating
              ? 'Please wait...'
              : employee.status === 'archived'
                ? 'Restore Employee'
                : 'Archive Employee'}
          </button>

          {employee.status === 'archived' && (
            <button
              type="button"
              className="profile-delete-button"
              onClick={handlePermanentDelete}
              disabled={deleting || statusUpdating}
            >
              {deleting ? 'Deleting...' : 'Delete Permanently'}
            </button>
          )}
        </div>
      </div>

      <div className="employee-profile-tabs">
        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            className={activeTab === tab ? 'active' : ''}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      <section className="employee-profile-content">
        <h2>{activeTab}</h2>

        {profileError && (
          <p role="alert">{profileError}</p>
        )}

        {renderTabContent()}
      </section>
    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div className="profile-detail">
      <span>{label}</span>
      <strong>{value || '—'}</strong>
    </div>
  );
}

function formatCurrency(value) {
  if (value === null || value === undefined) {
    return '—';
  }

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(Number(value));
}
