
import { supabase } from '../../services/supabase/client';

// Fetch all employees
export async function getEmployees() {
  const { data, error } = await supabase
    .from('employees')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;

  return data || [];
}

// Create employee and initial salary together
export async function createEmployee(formData) {
  const { data, error } = await supabase.rpc(
    'create_moba_employee',
    {
      p_employee_details: {
        full_name: formData.full_name.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        date_of_birth: formData.date_of_birth,
        gender: formData.gender,
        address: formData.address,
        designation: formData.designation,
        outlet: formData.outlet,
        joining_date: formData.joining_date,
        status: formData.status,
        emergency_contact_name: formData.emergency_contact_name,
        emergency_contact_phone: formData.emergency_contact_phone,
        notes: formData.notes,
      },
      p_basic_salary: Number(formData.basic_salary),
      p_allowances: Number(formData.allowances || 0),
      p_deductions: Number(formData.deductions || 0),
    }
  );

  if (error) throw error;

  return data;
}

// Fetch an employee's salary history
export async function getEmployeeSalaryHistory(employeeId) {
  const { data, error } = await supabase
    .from('employee_salary_history')
    .select('*')
    .eq('employee_id', employeeId)
    .order('effective_from', { ascending: false });

  if (error) throw error;

  return data || [];
}

// Fetch an employee's bank details
export async function getEmployeeBankDetails(employeeId) {
  const { data, error } = await supabase
    .from('employee_bank_details')
    .select('*')
    .eq('employee_id', employeeId)
    .maybeSingle();

  if (error) throw error;

  return data;
}

// Update personal and employment details
export async function updateEmployee(employeeId, formData) {
  const { data, error } = await supabase
    .from('employees')
    .update({
      full_name: formData.full_name.trim(),
      phone: formData.phone.trim(),
      email: formData.email.trim() || null,
      date_of_birth: formData.date_of_birth || null,
      gender: formData.gender || null,
      address: formData.address || null,
      designation: formData.designation || null,
      outlet: formData.outlet,
      joining_date: formData.joining_date || null,
      status: formData.status,
      emergency_contact_name: formData.emergency_contact_name || null,
      emergency_contact_phone: formData.emergency_contact_phone || null,
      notes: formData.notes || null,
    })
    .eq('id', employeeId)
    .select()
    .single();

  if (error) throw error;

  return data;
}


// Archive or restore an employee
export async function updateEmployeeStatus(employeeId, newStatus) {
  if (!['active', 'inactive', 'archived'].includes(newStatus)) {
    throw new Error('Invalid employee status.');
  }

  const { data, error } = await supabase
    .from('employees')
    .update({ status: newStatus })
    .eq('id', employeeId)
    .select()
    .single();

  if (error) throw error;

  return data;
}

// Permanently delete an archived employee
export async function permanentlyDeleteEmployee(employeeId) {
  const { error } = await supabase.rpc(
    'delete_archived_moba_employee',
    {
      p_employee_id: employeeId,
    }
  );

  if (error) throw error;
}