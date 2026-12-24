
import { supabase } from '../../services/supabase/client';

// Fetch all payroll payment records
export async function getPayrollPayments() {
  const { data, error } = await supabase
    .from('payroll_payments')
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
    .order('pay_month', { ascending: false });

  if (error) throw error;

  return data || [];
}

// Fetch payroll payments for one employee
export async function getEmployeePayrollPayments(employeeId) {
  const { data, error } = await supabase
    .from('payroll_payments')
    .select('*')
    .eq('employee_id', employeeId)
    .order('pay_month', { ascending: false });

  if (error) throw error;

  return data || [];
}

// Record or update a monthly payment
export async function savePayrollPayment(formData) {
  const { data, error } = await supabase
    .from('payroll_payments')
    .upsert(
      {
        employee_id: formData.employee_id,
        pay_month: formData.pay_month,
        amount_paid: Number(formData.amount_paid || 0),
        payment_status: formData.payment_status,
        payment_date: formData.payment_date || null,
        payment_method: formData.payment_method || 'Bank Transfer',
        payment_reference: formData.payment_reference || null,
        notes: formData.notes || null,
      },
      {
        onConflict: 'employee_id,pay_month',
      }
    )
    .select()
    .single();

  if (error) throw error;

  return data;
}

// Delete a payment record
export async function deletePayrollPayment(paymentId) {
  const { error } = await supabase
    .from('payroll_payments')
    .delete()
    .eq('id', paymentId);

  if (error) throw error;
}

// Fetch employees and their salary history for payroll
export async function getPayrollEmployees() {
  const { data, error } = await supabase
    .from('employees')
    .select(`
      id,
      employee_code,
      full_name,
      outlet,
      designation,
      status,
      employee_salary_history (
        basic_salary,
        allowances,
        deductions,
        net_salary,
        effective_from,
        effective_to
      )
    `)
    .neq('status', 'archived');

  if (error) throw error;

  return (data || []).map((employee) => {
    const salaryHistory = [
      ...(employee.employee_salary_history || []),
    ].sort(
      (a, b) =>
        new Date(b.effective_from) - new Date(a.effective_from)
    );

    return {
      ...employee,
      salaryHistory,
      currentSalary: salaryHistory[0] || null,
    };
  });
}
