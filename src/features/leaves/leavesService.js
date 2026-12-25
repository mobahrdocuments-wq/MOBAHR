
import { supabase } from '../../services/supabase/client';

// Fetch active employees for roster and leave management
export async function getLeaveEmployees() {
  const { data, error } = await supabase
    .from('employees')
    .select(`
      id,
      employee_code,
      full_name,
      outlet,
      designation,
      status
    `)
    .eq('status', 'active')
    .order('full_name');

  if (error) throw error;

  return data || [];
}

// Fetch employees' regular weekly offs
export async function getWeeklyRoster() {
  const { data, error } = await supabase
    .from('employee_weekly_roster')
    .select('*');

  if (error) throw error;

  return data || [];
}

// Save or update an employee's regular weekly off
export async function saveWeeklyOff(employeeId, weeklyOffDay) {
  const { data, error } = await supabase
    .from('employee_weekly_roster')
    .upsert(
      {
        employee_id: employeeId,
        weekly_off_day: weeklyOffDay,
      },
      {
        onConflict: 'employee_id',
      }
    )
    .select()
    .single();

  if (error) throw error;

  return data;
}

// Fetch date-wise shifts for a selected date range
export async function getShiftRoster(startDate, endDate) {
  const { data, error } = await supabase
    .from('employee_shift_roster')
    .select('*')
    .gte('shift_date', startDate)
    .lte('shift_date', endDate)
    .order('shift_date');

  if (error) throw error;

  return data || [];
}

// Save or update an employee's shift for a particular date
export async function saveEmployeeShift(formData) {
  const isWeeklyOff = formData.shift_status === 'Weekly Off';

  const { data, error } = await supabase
    .from('employee_shift_roster')
    .upsert(
      {
        employee_id: formData.employee_id,
        shift_date: formData.shift_date,
        shift_status: formData.shift_status,
        start_time: isWeeklyOff ? null : formData.start_time,
        end_time: isWeeklyOff ? null : formData.end_time,
        notes: formData.notes || null,
      },
      {
        onConflict: 'employee_id,shift_date',
      }
    )
    .select()
    .single();

  if (error) throw error;

  return data;
}

// Fetch employee leave balances
export async function getLeaveBalances() {
  const { data, error } = await supabase
    .from('employee_leave_balances')
    .select('*');

  if (error) throw error;

  return data || [];
}

// Fetch leave records
export async function getLeaveRecords() {
  const { data, error } = await supabase
    .from('employee_leaves')
    .select(`
      *,
      employees (
        id,
        employee_code,
        full_name,
        outlet,
        designation
      )
    `)
    .order('created_at', { ascending: false });

  if (error) throw error;

  return data || [];
}

// Create a leave record
export async function createLeave(formData) {
  const { data, error } = await supabase
    .from('employee_leaves')
    .insert({
      employee_id: formData.employee_id,
      leave_type: formData.leave_type,
      start_date: formData.start_date,
      end_date: formData.end_date,
      reason: formData.reason || null,
      notes: formData.notes || null,
    })
    .select()
    .single();

  if (error) throw error;

  return data;
}

// Update leave approval status
export async function updateLeaveApproval(leaveId, approvalStatus) {
  const { data, error } = await supabase
    .from('employee_leaves')
    .update({
      approval_status: approvalStatus,
    })
    .eq('id', leaveId)
    .select()
    .single();

  if (error) throw error;

  return data;
}

// Delete a leave record
export async function deleteLeave(leaveId) {
  const { error } = await supabase
    .from('employee_leaves')
    .delete()
    .eq('id', leaveId);

  if (error) throw error;
}

export async function saveLeaveEntitlement(employeeId, entitlement) {
  const { data, error } = await supabase
    .from('employee_leave_balances')
    .upsert(
      {
        employee_id: employeeId,
        annual_entitlement: Number(entitlement),
      },
      {
        onConflict: 'employee_id',
      }
    )
    .select()
    .single();

  if (error) throw error;
  return data;
}

 // Fetch one employee's leave history
export async function getEmployeeLeaveHistory(employeeId) {
  const { data, error } = await supabase
    .from('employee_leaves')
    .select('*')
    .eq('employee_id', employeeId)
    .order('start_date', { ascending: false });

  if (error) throw error;

  return data || [];
}

// Fetch one employee's leave balance
export async function getEmployeeLeaveBalance(employeeId) {
  const { data, error } = await supabase
    .from('employee_leave_balances')
    .select('*')
    .eq('employee_id', employeeId)
    .maybeSingle();

  if (error) throw error;

  return data;
}

// Fetch one employee's regular weekly off
export async function getEmployeeWeeklyOff(employeeId) {
  const { data, error } = await supabase
    .from('employee_weekly_roster')
    .select('*')
    .eq('employee_id', employeeId)
    .maybeSingle();

  if (error) throw error;

  return data;
}

// Fetch one employee's shift history
export async function getEmployeeShiftHistory(employeeId) {
  const { data, error } = await supabase
    .from('employee_shift_roster')
    .select('*')
    .eq('employee_id', employeeId)
    .order('shift_date', { ascending: false })
    .limit(30);

  if (error) throw error;

  return data || [];
}
