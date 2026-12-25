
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

// Update salary and create a new salary history record
export async function updateEmployeeSalary(employeeId, formData) {
  const { data, error } = await supabase.rpc(
    'update_moba_employee_salary',
    {
      p_employee_id: employeeId,
      p_basic_salary: Number(formData.basic_salary),
      p_allowances: Number(formData.allowances || 0),
      p_deductions: Number(formData.deductions || 0),
      p_effective_from: formData.salary_effective_from,
      p_notes: formData.salary_notes || null,
    }
  );

  if (error) throw error;

  return data;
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
      emergency_contact_name:
        formData.emergency_contact_name || null,
      emergency_contact_phone:
        formData.emergency_contact_phone || null,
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

// Create Google Drive folders for a new employee
export async function createEmployeeDriveFolders(employeeId) {
  const {
    data: { session },
    error: sessionError,
  } = await supabase.auth.getSession();

  if (sessionError) throw sessionError;

  if (!session?.access_token) {
    throw new Error(
      'Please sign in again before creating Google Drive folders.'
    );
  }

  const { data, error } = await supabase.functions.invoke(
    'google-drive',
    {
      body: {
        action: 'create-employee-folders',
        employee_id: employeeId,
      },
      headers: {
        Authorization: `Bearer ${session.access_token}`,
      },
    }
  );

  if (error) throw error;

  if (!data?.success) {
    throw new Error(
      data?.message || 'Google Drive folder creation failed.'
    );
  }

  return data;
}

// Upload an employee or bank document to Google Drive
export async function uploadEmployeeDocument({
  employeeId,
  documentGroup,
  category,
  file,
  notes = '',
}) {
  const {
    data: { session },
    error: sessionError,
  } = await supabase.auth.getSession();

  if (sessionError) throw sessionError;

  if (!session?.access_token) {
    throw new Error(
      'Please sign in again before uploading documents.'
    );
  }

  const formData = new FormData();

  formData.append('action', 'upload-employee-document');
  formData.append('employee_id', employeeId);
  formData.append('document_group', documentGroup);
  formData.append('category', category);
  formData.append('notes', notes);
  formData.append('file', file);

  const { data, error } = await supabase.functions.invoke(
    'google-drive',
    {
      body: formData,
      headers: {
        Authorization: `Bearer ${session.access_token}`,
      },
    }
  );

  if (error) throw error;

  if (!data?.success) {
    throw new Error(
      data?.error || 'Document upload failed.'
    );
  }

  return data.document;
}
