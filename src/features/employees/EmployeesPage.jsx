
import { useEffect, useState } from 'react';

import {
  getEmployees,
  createEmployee,
} from './employeeService';

import AddEmployeeModal from './components/AddEmployeeModal';
import './Employees.css';

export default function EmployeesPage() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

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

    await createEmployee(formData);

    setShowAddModal(false);
    setSuccessMessage('Employee added successfully!');

    await loadEmployees();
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

      <div className="employees-summary">
        <span>Total Employees</span>
        <strong>{employees.length}</strong>
      </div>

      {loading ? (
        <p>Loading employees...</p>
      ) : employees.length === 0 ? (
        <div className="employees-empty-state">
          <h3>No employees yet</h3>
          <p>Add your first employee to get started.</p>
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
              {employees.map((employee) => (
                <tr key={employee.id}>
                  <td>{employee.employee_code}</td>
                  <td>{employee.full_name}</td>
                  <td>{employee.designation || '-'}</td>
                  <td>{employee.outlet}</td>
                  <td>{employee.phone}</td>
                  <td>
                    <span
                      className={`employee-status ${
                        employee.status === 'active' ? '' : 'inactive'
                      }`}
                    >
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
