
import { useEffect, useState } from 'react';

import { supabase } from '../../services/supabase/client';
import { uploadEmployeeDocument } from '../employees/employeeService';

import './EmployeeDocuments.css';

const employeeCategories = [
  'Aadhaar Card',
  'PAN Card',
  'Employee Photograph',
  'Offer Letter',
  'Appointment Letter',
  'Education Certificates',
  'Experience Letters',
  'Other Documents',
];

const bankCategories = [
  'Bank Statement',
  'Passbook',
  'Cancelled Cheque',
  'Other Bank Documents',
];

const MAX_FILE_SIZE = 10 * 1024 * 1024;

export default function EmployeeDocuments({ employee }) {
  const [activeGroup, setActiveGroup] = useState('Employee');
  const [documents, setDocuments] = useState([]);
  const [category, setCategory] = useState(employeeCategories[0]);
  const [file, setFile] = useState(null);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [previewingId, setPreviewingId] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const categories =
    activeGroup === 'Bank' ? bankCategories : employeeCategories;

  const isBusy =
    uploading ||
    previewingId !== null ||
    downloadingId !== null ||
    deletingId !== null;

  useEffect(() => {
    setCategory(
      activeGroup === 'Bank'
        ? bankCategories[0]
        : employeeCategories[0]
    );
    setFile(null);
    setError('');
    setSuccess('');
  }, [activeGroup]);

  useEffect(() => {
    loadDocuments();
  }, [employee.id]);

  async function loadDocuments() {
    try {
      setLoading(true);
      setError('');

      const { data, error: fetchError } = await supabase
        .from('employee_documents')
        .select('*')
        .eq('employee_id', employee.id)
        .order('uploaded_at', { ascending: false });

      if (fetchError) throw fetchError;

      setDocuments(data || []);
    } catch (err) {
      setError(err.message || 'Unable to load documents.');
    } finally {
      setLoading(false);
    }
  }

  function handleFileChange(event) {
    const selectedFile = event.target.files?.[0];

    setError('');
    setSuccess('');
    setFile(null);

    if (!selectedFile) return;

    if (selectedFile.size > MAX_FILE_SIZE) {
      setError('File size cannot exceed 10 MB.');
      event.target.value = '';
      return;
    }

    setFile(selectedFile);
  }

  async function handleUpload(event) {
    event.preventDefault();

    if (!file) {
      setError('Please select a file first.');
      return;
    }

    try {
      setUploading(true);
      setError('');
      setSuccess('');

      await uploadEmployeeDocument({
        employeeId: employee.id,
        documentGroup: activeGroup,
        category,
        file,
        notes,
      });

      setFile(null);
      setNotes('');

      const fileInput = document.getElementById(
        'employee-document-file'
      );

      if (fileInput) fileInput.value = '';

      setSuccess('Document uploaded successfully to Google Drive.');

      await loadDocuments();
    } catch (err) {
      console.error('Document upload failed:', err);
      setError(err.message || 'Unable to upload document.');
    } finally {
      setUploading(false);
    }
  }

  async function getDocumentBlob(document) {
    const {
      data: { session },
      error: sessionError,
    } = await supabase.auth.getSession();

    if (sessionError) throw sessionError;

    if (!session?.access_token) {
      throw new Error('Please sign in again to access this document.');
    }

    const response = await fetch(
      `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/google-drive`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
          apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
        },
        body: JSON.stringify({
          action: 'get-employee-document',
          document_id: document.id,
        }),
      }
    );

    if (!response.ok) {
      let message = 'Unable to retrieve the document from Google Drive.';

      try {
        const result = await response.json();
        message = result.error || result.message || message;
      } catch {
        // Keep the default error message.
      }

      throw new Error(message);
    }

    return response.blob();
  }

  async function handlePreview(document) {
    const previewWindow = window.open('', '_blank');

    if (!previewWindow) {
      setError('Please allow pop-ups for this site to preview documents.');
      return;
    }

    try {
      setPreviewingId(document.id);
      setError('');
      setSuccess('');

      previewWindow.document.title = 'Loading document...';
      previewWindow.document.body.innerHTML =
        '<p style="font-family: Arial, sans-serif; padding: 24px;">Loading secure document preview...</p>';

      const blob = await getDocumentBlob(document);
      const previewUrl = URL.createObjectURL(blob);

      previewWindow.location.href = previewUrl;

      window.setTimeout(() => {
        URL.revokeObjectURL(previewUrl);
      }, 5 * 60 * 1000);
    } catch (err) {
      console.error('Document preview failed:', err);
      previewWindow.close();
      setError(err.message || 'Unable to preview document.');
    } finally {
      setPreviewingId(null);
    }
  }

  async function handleDownload(document) {
    try {
      setDownloadingId(document.id);
      setError('');
      setSuccess('');

      const blob = await getDocumentBlob(document);
      const downloadUrl = URL.createObjectURL(blob);

      const link = window.document.createElement('a');
      link.href = downloadUrl;
      link.download = document.file_name;

      window.document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => {
        URL.revokeObjectURL(downloadUrl);
      }, 60000);

      setSuccess('Document downloaded successfully.');
    } catch (err) {
      console.error('Document download failed:', err);
      setError(err.message || 'Unable to download document.');
    } finally {
      setDownloadingId(null);
    }
  }

  async function handleDelete(document) {
    const confirmed = window.confirm(
      `Remove "${document.file_name}" from this employee's MOBA HR documents?\n\nThe original file will remain safely stored in Google Drive.`
    );

    if (!confirmed) return;

    try {
      setDeletingId(document.id);
      setError('');
      setSuccess('');

      const { error: deleteError } = await supabase
        .from('employee_documents')
        .delete()
        .eq('id', document.id)
        .eq('employee_id', employee.id);

      if (deleteError) throw deleteError;

      setDocuments((currentDocuments) =>
        currentDocuments.filter((item) => item.id !== document.id)
      );

      setSuccess(
        'Document removed from MOBA HR. The Google Drive file is safe and unchanged.'
      );
    } catch (err) {
      console.error('Document removal failed:', err);
      setError(err.message || 'Unable to remove document.');
    } finally {
      setDeletingId(null);
    }
  }

  const visibleDocuments = documents.filter(
    (document) => document.document_group === activeGroup
  );

  return (
    <div className="employee-documents">
      <div className="document-group-tabs">
        <button
          type="button"
          className={activeGroup === 'Employee' ? 'active' : ''}
          onClick={() => setActiveGroup('Employee')}
        >
          Employee Documents
        </button>

        <button
          type="button"
          className={activeGroup === 'Bank' ? 'active' : ''}
          onClick={() => setActiveGroup('Bank')}
        >
          Bank Documents
        </button>
      </div>

      <form className="document-upload-form" onSubmit={handleUpload}>
        <h3>
          Upload {activeGroup === 'Bank' ? 'Bank' : 'Employee'} Document
        </h3>

        <div className="document-form-grid">
          <label>
            Document Category
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>

          <label>
            Select File
            <input
              id="employee-document-file"
              type="file"
              accept=".pdf,.doc,.docx,.xls,.xlsx,.txt,.csv,.jpg,.jpeg,.png,.webp"
              onChange={handleFileChange}
            />
          </label>
        </div>

        <label>
          Notes (Optional)
          <textarea
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            rows="2"
            placeholder="Add any relevant notes..."
          />
        </label>

        <div className="document-upload-footer">
          <span>Maximum file size: 10 MB</span>

          <button type="submit" disabled={uploading || !file}>
            {uploading ? 'Uploading...' : 'Upload Document'}
          </button>
        </div>
      </form>

      {error && (
        <p className="document-message error">{error}</p>
      )}

      {success && (
        <p className="document-message success">{success}</p>
      )}

      <div className="document-list-section">
        <h3>
          {activeGroup === 'Bank'
            ? 'Bank Documents'
            : 'Employee Documents'}
        </h3>

        {loading ? (
          <p>Loading documents...</p>
        ) : visibleDocuments.length === 0 ? (
          <p>No documents uploaded yet.</p>
        ) : (
          <div className="document-list">
            {visibleDocuments.map((document) => (
              <div className="document-item" key={document.id}>
                <div className="document-item-info">
                  <strong>{document.file_name}</strong>
                  <span>{document.category}</span>

                  <small>
                    Uploaded:{' '}
                    {new Date(document.uploaded_at).toLocaleDateString('en-IN')}
                  </small>

                  {document.notes && <small>{document.notes}</small>}
                </div>

                <span className="document-file-size">
                  {formatFileSize(document.file_size_bytes)}
                </span>

                <button
                  type="button"
                  onClick={() => handlePreview(document)}
                  disabled={isBusy}
                >
                  {previewingId === document.id ? 'Opening...' : 'Preview'}
                </button>

                <button
                  type="button"
                  onClick={() => handleDownload(document)}
                  disabled={isBusy}
                >
                  {downloadingId === document.id
                    ? 'Downloading...'
                    : 'Download'}
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete(document)}
                  disabled={isBusy}
                >
                  {deletingId === document.id ? 'Removing...' : 'Delete'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function formatFileSize(bytes) {
  if (!bytes) return '—';

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
