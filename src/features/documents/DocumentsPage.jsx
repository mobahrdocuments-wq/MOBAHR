
import { useEffect, useState } from 'react';
import { supabase } from '../../services/supabase/client';
import './DocumentsPage.css';

const documentFolders = [
  {
    title: 'Personal Documents',
    group: 'Employee',
    categories: [
      'Aadhaar Card',
      'PAN Card',
      'Employee Photograph',
    ],
  },
  {
    title: 'Employment Documents',
    group: 'Employee',
    categories: [
      'Offer Letter',
      'Appointment Letter',
      'Education Certificates',
      'Experience Letters',
    ],
  },
  {
    title: 'Bank Documents',
    group: 'Bank',
    categories: [
      'Bank Statement',
      'Passbook',
      'Cancelled Cheque',
      'Other Bank Documents',
    ],
  },
  {
    title: 'Other Documents',
    group: 'Employee',
    categories: [
      'Other Documents',
    ],
  },
];

function DocumentsPage() {
  const [employees, setEmployees] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadDocumentStatus();
  }, []);

  async function loadDocumentStatus() {
    setLoading(true);
    setError('');

    try {
      const [employeeResult, documentResult] = await Promise.all([
        supabase
          .from('employees')
          .select('id, employee_code, full_name, outlet, status')
          .order('full_name', { ascending: true }),

        supabase
          .from('employee_documents')
          .select('id, employee_id, document_group, category'),
      ]);

      if (employeeResult.error) throw employeeResult.error;
      if (documentResult.error) throw documentResult.error;

      setEmployees(employeeResult.data || []);
      setDocuments(documentResult.data || []);
    } catch (err) {
      console.error('Error loading document status:', err);
      setError(err.message || 'Unable to load document status.');
    } finally {
      setLoading(false);
    }
  }

  function isUploaded(employeeId, group, category) {
    return documents.some(
      (document) =>
        document.employee_id === employeeId &&
        document.document_group?.toLowerCase() === group.toLowerCase() &&
        document.category === category
    );
  }

  if (loading) {
    return (
      <div className="documents-page">
        <p className="documents-message">Loading documents...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="documents-page">
        <div className="documents-error">
          <p>{error}</p>
          <button onClick={loadDocumentStatus}>Try Again</button>
        </div>
      </div>
    );
  }

  return (
    <div className="documents-page">
      <div className="documents-page-header">
        <div>
          <h1>Documents</h1>
          <p>Document status for all employees</p>
        </div>

        <button
          className="documents-refresh-button"
          onClick={loadDocumentStatus}
        >
          Refresh
        </button>
      </div>

      {/* <div className="documents-legend">
        <span>
          <span className="legend-dot uploaded-dot" />
          Uploaded
        </span>
        <span>
          <span className="legend-dot missing-dot" />
          Missing
        </span>
      </div> */}

      {employees.length === 0 ? (
        <div className="documents-empty">No employees found.</div>
      ) : (
        <div className="documents-table-container">
          <table className="documents-status-table">
            <thead>
              <tr className="folder-heading-row">
                <th className="employee-column" rowSpan={2}>
                  Employee
                </th>
                <th className="outlet-column" rowSpan={2}>
                  Outlet
                </th>

                {documentFolders.map((folder) => (
                  <th
                    key={folder.title}
                    className="folder-heading"
                    colSpan={folder.categories.length}
                  >
                    {folder.title}
                  </th>
                ))}
              </tr>

              <tr className="category-heading-row">
                {documentFolders.map((folder) =>
                  folder.categories.map((category) => (
                    <th key={`${folder.title}-${category}`}>
                      {category}
                    </th>
                  ))
                )}
              </tr>
            </thead>

            <tbody>
              {employees.map((employee) => (
                <tr key={employee.id}>
                  <td className="employee-column">
                    <div className="documents-employee-name">
                      {employee.full_name}
                    </div>
                    <span className="documents-employee-code">
                      {employee.employee_code || '-'}
                    </span>
                  </td>

                  <td className="outlet-column">
                    {employee.outlet || '-'}
                  </td>

                  {documentFolders.map((folder) =>
                    folder.categories.map((category) => {
                      const uploaded = isUploaded(
                        employee.id,
                        folder.group,
                        category
                      );

                      return (
                        <td
                          key={`${folder.title}-${category}`}
                          className="status-cell"
                        >
                          <span
                            className={`document-status ${
                              uploaded ? 'uploaded' : 'missing'
                            }`}
                          >
                            {uploaded ? 'Uploaded' : 'Upload'}
                          </span>
                        </td>
                      );
                    })
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default DocumentsPage;
