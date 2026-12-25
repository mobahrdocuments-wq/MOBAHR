
import { useEffect, useState } from 'react';

import {
  getEmployees,
  createEmployee,
  createEmployeeDriveFolders,
  updateEmployee,
  updateEmployeeStatus,
  permanentlyDeleteEmployee,
  getEmployeeSalaryHistory,
  updateEmployeeSalary,
} from './employeeService';

import {
  saveLeaveEntitlement,
  saveWeeklyOff,
  getEmployeeLeaveBalance,
  getEmployeeWeeklyOff,
} from '../leaves/leavesService';

import AddEmployeeModal from './components/AddEmployeeModal';
import EditEmployeeModal from './components/EditEmployeeModal';
import EmployeeProfile from './components/EmployeeProfile';

import './Employees.css';

export default function EmployeesPage() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [activeView, setActiveView] = useState('active');

  async function loadEmployees() {
    try {
      setLoading(true);
      setError('');

      const data = await getEmployees();
      setEmployees(data);
    } catch (err) {
      console.error('Unable to load employees:', err);
      setError(err.message || 'Unable to load employees.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadEmployees();
  }, []);

  async function handleAddEmployee(formData) {
    setSuccessMessage('');
    setError('');

    const employeeId = await createEmployee(formData);

    setShowAddModal(false);
    setActiveView('active');

    try {
      await createEmployeeDriveFolders(employeeId);

      setSuccessMessage(
        'Employee added successfully! Google Drive folders are ready.'
      );
    } catch (err) {
      console.error(
        'Employee created, but Google Drive folder creation failed:',
        err
      );

      setSuccessMessage(
        'Employee added successfully, but Google Drive folders could not be created. Please retry the folder setup.'
      );
    }

    await loadEmployees();
  }

  async function handleUpdateEmployee(formData) {
    const employeeId = selectedEmployee.id;

    // Fetch the latest saved values before deciding what changed.
    const [
      salaryHistory,
      leaveBalance,
      weeklyOff,
    ] = await Promise.all([
      getEmployeeSalaryHistory(employeeId),
      getEmployeeLeaveBalance(employeeId),
      getEmployeeWeeklyOff(employeeId),
    ]);

    const currentSalary = [...salaryHistory].sort(
      (a, b) =>
        new Date(b.effective_from) -
        new Date(a.effective_from)
    )[0];

    const salaryChanged =
      !currentSalary ||
      Number(currentSalary.basic_salary) !==
        Number(formData.basic_salary) ||
      Number(currentSalary.allowances) !==
        Number(formData.allowances) ||
      Number(currentSalary.deductions) !==
        Number(formData.deductions);

    const entitlementChanged =
      formData.annual_entitlement !== null &&
      (
        !leaveBalance ||
        Number(leaveBalance.annual_entitlement) !==
          Number(formData.annual_entitlement)
      );

    const weeklyOffChanged =
      formData.weekly_off_day &&
      weeklyOff?.weekly_off_day !== formData.weekly_off_day;

    // Validate salary effective date only when salary changes.
    if (salaryChanged) {
      if (!formData.salary_effective_from) {
        throw new Error(
          'Please select the salary effective date.'
        );
      }

      if (
        currentSalary?.effective_from &&
        formData.salary_effective_from <=
          currentSalary.effective_from
      ) {
        throw new Error(
          `Salary effective date must be after ${currentSalary.effective_from}.`
        );
      }
    }

    // Save salary revision only when salary amounts have changed.
    if (salaryChanged) {
      await updateEmployeeSalary(employeeId, formData);
    }

    // Update annual leave entitlement only when changed.
    if (entitlementChanged) {
      await saveLeaveEntitlement(
        employeeId,
        formData.annual_entitlement
      );
    }

    // Update weekly off only when changed.
    if (weeklyOffChanged) {
      await saveWeeklyOff(
        employeeId,
        formData.weekly_off_day
      );
    }

    // Save personal and employment details.
    const updatedEmployee = await updateEmployee(
      employeeId,
      formData
    );

    setSelectedEmployee(updatedEmployee);
    setShowEditModal(false);

    setSuccessMessage(
      'Employee details updated successfully!'
    );

    await loadEmployees();
  }

  async function handleEmployeeStatusChange(newStatus) {
    try {
      setError('');
      setSuccessMessage('');

      const updatedEmployee = await updateEmployeeStatus(
        selectedEmployee.id,
        newStatus
      );

      setSelectedEmployee(updatedEmployee);

      setSuccessMessage(
        newStatus === 'archived'
          ? 'Employee archived successfully!'
          : newStatus === 'active'
            ? 'Employee restored successfully!'
            : 'Employee status updated successfully!'
      );

      await loadEmployees();
    } catch (err) {
      console.error('Unable to update employee status:', err);
      setError(err.message || 'Unable to update employee status.');
      throw err;
    }
  }

  async function handleDeleteEmployee() {
    try {
      setError('');
      setSuccessMessage('');

      await permanentlyDeleteEmployee(selectedEmployee.id);

      setSelectedEmployee(null);
      setShowEditModal(false);
      setActiveView('archived');
      setSuccessMessage('Employee permanently deleted successfully!');

      await loadEmployees();
    } catch (err) {
      console.error('Unable to delete employee:', err);
      setError(err.message || 'Unable to delete employee.');
      throw err;
    }
  }

  const activeEmployees = employees.filter(
    (employee) => employee.status === 'active'
  );

  const inactiveEmployees = employees.filter(
    (employee) => employee.status === 'inactive'
  );

  const archivedEmployees = employees.filter(
    (employee) => employee.status === 'archived'
  );

  const visibleEmployees = {
    active: activeEmployees,
    inactive: inactiveEmployees,
    archived: archivedEmployees,
  }[activeView];

  if (selectedEmployee) {
    return (
      <>
        <EmployeeProfile
          employee={selectedEmployee}
          onBack={() => {
            setSelectedEmployee(null);
            setSuccessMessage('');
            setError('');
            loadEmployees();
          }}
          onEdit={() => setShowEditModal(true)}
          onStatusChange={handleEmployeeStatusChange}
          onDelete={handleDeleteEmployee}
        />

        {successMessage && (
          <p role="status">{successMessage}</p>
        )}

        {error && (
          <p role="alert">{error}</p>
        )}

        {showEditModal && (
          <EditEmployeeModal
            employee={selectedEmployee}
            onClose={() => setShowEditModal(false)}
            onSave={handleUpdateEmployee}
          />
        )}
      </>
    );
  }

  return (
    <div className="employees-page">
      <div className="employees-page-header">
        <div>
          <h1>Employees</h1>
          <p>Manage your MOBA team members.</p>
        </div>

        <button
          type="button"
          onClick={() => {
            setSuccessMessage('');
            setError('');
            setShowAddModal(true);
          }}
        >
          + Add Employee
        </button>
      </div>

      {successMessage && (
        <p role="status">{successMessage}</p>
      )}

      {error && (
        <p role="alert">Unable to load employees: {error}</p>
      )}

      <div className="employees-status-tabs">
        <button
          type="button"
          className={activeView === 'active' ? 'selected' : ''}
          onClick={() => setActiveView('active')}
        >
          Active <span>{activeEmployees.length}</span>
        </button>

        <button
          type="button"
          className={activeView === 'inactive' ? 'selected' : ''}
          onClick={() => setActiveView('inactive')}
        >
          Inactive <span>{inactiveEmployees.length}</span>
        </button>

        <button
          type="button"
          className={activeView === 'archived' ? 'selected' : ''}
          onClick={() => setActiveView('archived')}
        >
          Archived <span>{archivedEmployees.length}</span>
        </button>
      </div>

      {loading ? (
        <p>Loading employees...</p>
      ) : visibleEmployees.length === 0 ? (
        <div className="employees-empty-state">
          <h3>No {activeView} employees</h3>
          <p>Employees with this status will appear here.</p>
        </div>
      ) : (
        <div className="employees-table-container">
          <table className="employees-table">
            <thead>
              <tr>
                <th>Employee Code</th>
                <th>Name</th>
                <th>Designation</th>
                <th>Outlet</th>
                <th>Phone</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {visibleEmployees.map((employee) => (
                <tr key={employee.id}>
                  <td>{employee.employee_code}</td>

                  <td>
                    <button
                      type="button"
                      onClick={() => setSelectedEmployee(employee)}
                      style={{
                        border: 'none',
                        background: 'transparent',
                        padding: 0,
                        color: '#3776dd',
                        textDecoration: 'underline',
                        fontWeight: 600,
                        cursor: 'pointer',
                        fontSize: 'inherit',
                      }}
                    >
                      {employee.full_name}
                    </button>
                  </td>

                  <td>{employee.designation || '-'}</td>
                  <td>{employee.outlet}</td>
                  <td>{employee.phone}</td>

                  <td>
                    <span className={`employee-status ${employee.status}`}>
                      {employee.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showAddModal && (
        <AddEmployeeModal
          onClose={() => setShowAddModal(false)}
          onSave={handleAddEmployee}
        />
      )}
    </div>
  );
}
