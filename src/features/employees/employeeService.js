
import { supabase } from '../../services/supabase/client';

// Fetch all employees
export async function getEmployees() {
  const { data, error } = await supabase
    .from('employees')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw error;
  }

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

  if (error) {
    throw error;
  }

  return data;
}
