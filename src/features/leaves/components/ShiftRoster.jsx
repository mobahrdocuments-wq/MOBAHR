
import { useEffect, useState } from 'react';

import {
  getLeaveEmployees,
  getWeeklyRoster,
  getShiftRoster,
  saveEmployeeShift,
} from '../leavesService';

function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function addDays(dateString, numberOfDays) {
  const date = new Date(`${dateString}T12:00:00`);
  date.setDate(date.getDate() + numberOfDays);
  return formatDate(date);
}

function formatTime(time) {
  return time ? time.slice(0, 5) : '';
}

function displayTime(time) {
  if (!time) return '';

  const [hours, minutes] = time.split(':');
  const hour = Number(hours);
  const suffix = hour >= 12 ? 'PM' : 'AM';
  const formattedHour = hour % 12 || 12;

  return `${formattedHour}:${minutes} ${suffix}`;
}

function getWeekDates(startDate) {
  return Array.from({ length: 7 }, (_, index) => {
    const value = addDays(startDate, index);
    const date = new Date(`${value}T12:00:00`);

    return {
      value,
      day: date.toLocaleDateString('en-IN', { weekday: 'short' }),
      number: date.getDate(),
      month: date.toLocaleDateString('en-IN', { month: 'short' }),
    };
  });
}

export default function ShiftRoster() {
  const [employees, setEmployees] = useState([]);
  const [formValues, setFormValues] = useState({});
  const [selectedWeek, setSelectedWeek] = useState(formatDate(new Date()));
  const [selectedCell, setSelectedCell] = useState(null);
  const [draft, setDraft] = useState(null);

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const weekDates = getWeekDates(selectedWeek);

  const generatedDate = new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  async function loadRosterData() {
    try {
      setLoading(true);
      setError('');

      const endDate = addDays(selectedWeek, 6);

      const [employeeData, weeklyData, shiftData] = await Promise.all([
        getLeaveEmployees(),
        getWeeklyRoster(),
        getShiftRoster(selectedWeek, endDate),
      ]);

      setEmployees(employeeData);

      const values = {};

      employeeData.forEach((employee) => {
        weekDates.forEach((date) => {
          const savedShift = shiftData.find(
            (shift) =>
              shift.employee_id === employee.id &&
              shift.shift_date === date.value
          );

          const weeklyOff = weeklyData.find(
            (record) => record.employee_id === employee.id
          );

          const dateDay = new Date(
            `${date.value}T12:00:00`
          ).toLocaleDateString('en-US', { weekday: 'long' });

          const isRegularWeeklyOff =
            weeklyOff?.weekly_off_day === dateDay;

          values[`${employee.id}_${date.value}`] = {
            shift_status:
              savedShift?.shift_status ||
              (isRegularWeeklyOff ? 'Weekly Off' : 'Working'),
            start_time: formatTime(savedShift?.start_time) || '09:00',
            end_time: formatTime(savedShift?.end_time) || '18:00',
            notes: savedShift?.notes || '',
          };
        });
      });

      setFormValues(values);
    } catch (err) {
      console.error('Error loading weekly roster:', err);
      setError(err.message || 'Unable to load weekly roster.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRosterData();
  }, [selectedWeek]);

  function handleExportPDF() {
    if (selectedCell) {
      setSelectedCell(null);
      setDraft(null);
    }

    window.print();
  }

  function openEditor(employee, date) {
    const key = `${employee.id}_${date.value}`;
    const values = formValues[key];

    setSelectedCell({
      employee,
      date,
      key,
    });

    setDraft({
      shift_status: values?.shift_status || 'Working',
      start_time: values?.start_time || '09:00',
      end_time: values?.end_time || '18:00',
      notes: values?.notes || '',
    });

    setMessage('');
  }

  function closeEditor() {
    if (saving) return;

    setSelectedCell(null);
    setDraft(null);
  }

  function handleDraftChange(field, value) {
    setDraft((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function handleSave() {
    if (!selectedCell || !draft) return;

    const { employee, date, key } = selectedCell;

    if (
      draft.shift_status === 'Working' &&
      (!draft.start_time || !draft.end_time)
    ) {
      setMessage('Please enter both shift timings.');
      return;
    }

    if (
      draft.shift_status === 'Working' &&
      draft.start_time >= draft.end_time
    ) {
      setMessage('End time must be later than start time.');
      return;
    }

    try {
      setSaving(true);
      setMessage('');

      await saveEmployeeShift({
        employee_id: employee.id,
        shift_date: date.value,
        shift_status: draft.shift_status,
        start_time: draft.start_time,
        end_time: draft.end_time,
        notes: draft.notes,
      });

      setFormValues((previous) => ({
        ...previous,
        [key]: { ...draft },
      }));

      setMessage(
        `${employee.full_name}'s shift for ${date.value} was saved successfully.`
      );

      setSelectedCell(null);
      setDraft(null);

      await loadRosterData();
    } catch (err) {
      console.error('Error saving employee shift:', err);
      setMessage(err.message || 'Unable to save shift.');
    } finally {
      setSaving(false);
    }
  }

  function renderOutlet(title, outletEmployees) {
    return (
      <section className="shift-outlet-section" key={title}>
        <h3>{title}</h3>

        {outletEmployees.length === 0 ? (
          <p className="shift-empty-state">
            No active employees in this outlet.
          </p>
        ) : (
          <div className="compact-roster-wrapper">
            <table className="compact-roster-table">
              <thead>
                <tr>
                  <th className="compact-employee-heading">Employee</th>

                  {weekDates.map((date) => (
                    <th key={date.value}>
                      <span>{date.day}</span>
                      <strong>{date.number}</strong>
                      <small>{date.month}</small>
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {outletEmployees.map((employee) => (
                  <tr key={employee.id}>
                    <td className="compact-employee-cell">
                      <strong>{employee.full_name}</strong>
                      <small>{employee.employee_code}</small>
                    </td>

                    {weekDates.map((date) => {
                      const key = `${employee.id}_${date.value}`;
                      const values = formValues[key] || {};
                      const isOff = values.shift_status === 'Weekly Off';

                      return (
                        <td key={date.value}>
                          <button
                            type="button"
                            className={`compact-shift-cell ${
                              isOff ? 'is-weekly-off' : 'is-working'
                            }`}
                            onClick={() => openEditor(employee, date)}
                            aria-label={`Edit ${employee.full_name}'s shift on ${date.value}`}
                          >
                            {isOff ? (
                              <span className="compact-off-label">
                                Weekly Off
                              </span>
                            ) : (
                              <>
                                <strong>
                                  {displayTime(values.start_time)}
                                </strong>
                                <span>–</span>
                                <strong>
                                  {displayTime(values.end_time)}
                                </strong>
                              </>
                            )}
                            <small>Edit</small>
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    );
  }

  const outletOne = employees.filter(
    (employee) => employee.outlet === 'Outlet 1'
  );

  const outletTwo = employees.filter(
    (employee) => employee.outlet === 'Outlet 2'
  );

  if (loading) {
    return <p>Loading weekly shift roster...</p>;
  }

  if (error) {
    return <p className="leaves-message">{error}</p>;
  }

  return (
    <div className="shift-roster">
      <div className="print-roster-heading">
        <h1>MOBA HR</h1>
        <h2>Weekly Employee Shift Roster</h2>
        <p>
          Week: {weekDates[0].number} {weekDates[0].month} –{' '}
          {weekDates[6].number} {weekDates[6].month}
        </p>
        <p>Generated on: {generatedDate}</p>
      </div>

      <div className="shift-roster-header">
        <div>
          <h2>Weekly Shift Roster</h2>
          <p>Click any day to assign or change an employee's shift.</p>
        </div>

        <div className="shift-header-actions">
          <div className="shift-date-control">
            <label htmlFor="shift-week-start">Select Starting Date</label>
            <input
              id="shift-week-start"
              type="date"
              value={selectedWeek}
              onChange={(event) => {
                setSelectedWeek(event.target.value);
                setSelectedCell(null);
                setDraft(null);
              }}
            />
          </div>

          <button
            type="button"
            className="shift-export-button"
            onClick={handleExportPDF}
          >
            Export PDF
          </button>
        </div>
      </div>

      <div className="weekly-date-range">
        <strong>
          {weekDates[0].number} {weekDates[0].month} –{' '}
          {weekDates[6].number} {weekDates[6].month}
        </strong>
        <span>7-day roster</span>
      </div>

      {message && <div className="leaves-message">{message}</div>}

      {renderOutlet('Outlet 1', outletOne)}
      {renderOutlet('Outlet 2', outletTwo)}

      {selectedCell && draft && (
        <div
          className="shift-editor-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeEditor();
          }}
        >
          <div
            className="shift-editor-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="shift-editor-title"
          >
            <div className="shift-editor-modal-header">
              <div>
                <h3 id="shift-editor-title">Edit Shift</h3>
                <p>{selectedCell.employee.full_name}</p>
                <small>
                  {selectedCell.date.day},{' '}
                  {selectedCell.date.number} {selectedCell.date.month}
                </small>
              </div>

              <button
                type="button"
                className="shift-editor-close"
                onClick={closeEditor}
                disabled={saving}
                aria-label="Close editor"
              >
                ×
              </button>
            </div>

            <div className="shift-editor-form">
              <label htmlFor="shift-status">Shift status</label>
              <select
                id="shift-status"
                value={draft.shift_status}
                onChange={(event) =>
                  handleDraftChange('shift_status', event.target.value)
                }
              >
                <option value="Working">Working</option>
                <option value="Weekly Off">Weekly Off</option>
              </select>

              {draft.shift_status === 'Working' && (
                <div className="shift-editor-time-fields">
                  <div>
                    <label htmlFor="shift-start-time">Start time</label>
                    <input
                      id="shift-start-time"
                      type="time"
                      value={draft.start_time}
                      onChange={(event) =>
                        handleDraftChange('start_time', event.target.value)
                      }
                    />
                  </div>

                  <div>
                    <label htmlFor="shift-end-time">End time</label>
                    <input
                      id="shift-end-time"
                      type="time"
                      value={draft.end_time}
                      onChange={(event) =>
                        handleDraftChange('end_time', event.target.value)
                      }
                    />
                  </div>
                </div>
              )}

              <label htmlFor="shift-notes">Notes (optional)</label>
              <textarea
                id="shift-notes"
                rows="3"
                placeholder="Add any shift notes..."
                value={draft.notes}
                onChange={(event) =>
                  handleDraftChange('notes', event.target.value)
                }
              />

              <div className="shift-editor-actions">
                <button
                  type="button"
                  className="shift-editor-cancel"
                  onClick={closeEditor}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="button"
                  className="shift-editor-save"
                  onClick={handleSave}
                  disabled={saving}
                >
                  {saving ? 'Saving...' : 'Save Shift'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
