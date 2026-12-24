
import { useEffect, useState } from 'react';

import {
  getLeaveEmployees,
  getWeeklyRoster,
  getShiftRoster,
  getLeaveBalances,
  getLeaveRecords,
  saveWeeklyOff,
} from './leavesService';

import ShiftRoster from './components/ShiftRoster';
import LeaveManagement from './components/LeaveManagement';

import './Leaves.css';

const DAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

export default function LeavesPage() {
  const [employees, setEmployees] = useState([]);
  const [weeklyRoster, setWeeklyRoster] = useState([]);
  const [shiftRoster, setShiftRoster] = useState([]);
  const [leaveBalances, setLeaveBalances] = useState([]);
  const [leaveRecords, setLeaveRecords] = useState([]);

  const [weeklyOffChanges, setWeeklyOffChanges] = useState({});
  const [savingEmployee, setSavingEmployee] = useState(null);
  const [message, setMessage] = useState('');
  const [activeTab, setActiveTab] = useState('weekly');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadLeavesData() {
    try {
      setLoading(true);
      setError('');

      const today = new Date();
      const startDate = today.toISOString().slice(0, 10);

      const nextWeek = new Date(today);
      nextWeek.setDate(today.getDate() + 6);
      const endDate = nextWeek.toISOString().slice(0, 10);

      const [
        employeeData,
        weeklyRosterData,
        shiftRosterData,
        balanceData,
        leaveData,
      ] = await Promise.all([
        getLeaveEmployees(),
        getWeeklyRoster(),
        getShiftRoster(startDate, endDate),
        getLeaveBalances(),
        getLeaveRecords(),
      ]);

      setEmployees(employeeData);
      setWeeklyRoster(weeklyRosterData);
      setShiftRoster(shiftRosterData);
      setLeaveBalances(balanceData);
      setLeaveRecords(leaveData);

      const savedChanges = {};

      weeklyRosterData.forEach((record) => {
        savedChanges[record.employee_id] = record.weekly_off_day;
      });

      setWeeklyOffChanges(savedChanges);
    } catch (err) {
      console.error('Error loading Leaves & Roster:', err);
      setError(err.message || 'Unable to load Leaves & Roster data.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLeavesData();
  }, []);

  function handleWeeklyOffChange(employeeId, day) {
    setWeeklyOffChanges((previous) => ({
      ...previous,
      [employeeId]: day,
    }));

    setMessage('');
  }

  async function handleSaveWeeklyOff(employeeId) {
    const selectedDay = weeklyOffChanges[employeeId];

    if (!selectedDay) {
      setMessage('Please select a weekly off day.');
      return;
    }

    try {
      setSavingEmployee(employeeId);
      setMessage('');

      await saveWeeklyOff(employeeId, selectedDay);
      await loadLeavesData();

      setMessage('Weekly off saved successfully.');
    } catch (err) {
      console.error('Error saving weekly off:', err);
      setMessage(err.message || 'Unable to save weekly off.');
    } finally {
      setSavingEmployee(null);
    }
  }

  if (loading) {
    return <div className="leaves-page">Loading Leaves & Roster...</div>;
  }

  if (error) {
    return <div className="leaves-page">Error: {error}</div>;
  }

  return (
    <div className="leaves-page">
      <div className="leaves-page-header">
        <div>
          <h1>Leaves & Roster</h1>
          <p>Manage employee weekly offs, shifts and leave records.</p>
        </div>
      </div>

      <div className="leaves-summary">
        <div className="leaves-summary-card">
          <span>Active Employees</span>
          <strong>{employees.length}</strong>
        </div>

        <div className="leaves-summary-card">
          <span>Weekly Off Records</span>
          <strong>{weeklyRoster.length}</strong>
        </div>

        <div className="leaves-summary-card">
          <span>Shift Records</span>
          <strong>{shiftRoster.length}</strong>
        </div>

        <div className="leaves-summary-card">
          <span>Leave Balances</span>
          <strong>{leaveBalances.length}</strong>
        </div>

        <div className="leaves-summary-card">
          <span>Leave Records</span>
          <strong>{leaveRecords.length}</strong>
        </div>
      </div>

      <div className="leaves-tabs">
        <button
          type="button"
          className={activeTab === 'weekly' ? 'active' : ''}
          onClick={() => {
            setActiveTab('weekly');
            setMessage('');
          }}
        >
          Weekly Offs
        </button>

        <button
          type="button"
          className={activeTab === 'shifts' ? 'active' : ''}
          onClick={() => {
            setActiveTab('shifts');
            setMessage('');
          }}
        >
          Shift Roster
        </button>

        <button
          type="button"
          className={activeTab === 'leaves' ? 'active' : ''}
          onClick={() => {
            setActiveTab('leaves');
            setMessage('');
          }}
        >
          Leave Management
        </button>
      </div>

      {activeTab === 'weekly' && (
        <section className="leaves-section">
          <div className="leaves-section-header">
            <div>
              <h2>Weekly Off Management</h2>
              <p>Assign one regular weekly off day to each employee.</p>
            </div>
          </div>

          {message && (
            <div className="leaves-message">{message}</div>
          )}

          {employees.length === 0 ? (
            <p>No active employees found.</p>
          ) : (
            <div className="weekly-off-list">
              {employees.map((employee) => {
                const savedRecord = weeklyRoster.find(
                  (record) => record.employee_id === employee.id
                );

                const selectedDay =
                  weeklyOffChanges[employee.id] || '';

                const isSaving = savingEmployee === employee.id;

                return (
                  <div className="weekly-off-row" key={employee.id}>
                    <div className="weekly-off-employee">
                      <strong>{employee.full_name}</strong>
                      <span>
                        {employee.employee_code} · {employee.outlet}
                      </span>
                    </div>

                    <div className="weekly-off-control">
                      <select
                        value={selectedDay}
                        onChange={(event) =>
                          handleWeeklyOffChange(
                            employee.id,
                            event.target.value
                          )
                        }
                      >
                        <option value="">Select day</option>

                        {DAYS.map((day) => (
                          <option value={day} key={day}>
                            {day}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => handleSaveWeeklyOff(employee.id)}
                        disabled={!selectedDay || isSaving}
                      >
                        {isSaving ? 'Saving...' : 'Save'}
                      </button>
                    </div>

                    <span className="weekly-off-status">
                      {savedRecord ? 'Assigned' : 'Not assigned'}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {activeTab === 'shifts' && <ShiftRoster />}

      {activeTab === 'leaves' && (
        <LeaveManagement
          employees={employees}
          leaveBalances={leaveBalances}
          leaveRecords={leaveRecords}
          onRefresh={loadLeavesData}
        />
      )}
    </div>
  );
}
