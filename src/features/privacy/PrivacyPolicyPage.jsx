
import './PrivacyPolicyPage.css';

export default function PrivacyPolicyPage() {
  return (
    <main className="privacy-page">
      <div className="privacy-container">
        <a href="#/" className="privacy-back">
          ← Back to MOBA HR
        </a>

        <header className="privacy-header">
          <span className="privacy-label">MOBA KOREAN RESTO CAFE</span>
          <h1>Privacy Policy</h1>
          <p>
            How MOBA HR collects, uses, stores and protects personal
            information.
          </p>
          <span className="privacy-updated">
            Last updated: 25 December 2026
          </span>
        </header>

        <section className="privacy-section">
          <h2>1. Introduction</h2>
          <p>
            MOBA HR is an internal human resources management platform
            operated by MOBA Korean Resto Cafe. It is used to manage
            employee information, attendance-related records, rosters,
            payroll, leave, and employee documents.
          </p>
          <p>
            This Privacy Policy explains what information is collected,
            how it is used, and how it is stored and protected when
            authorised users access MOBA HR.
          </p>
        </section>

        <section className="privacy-section">
          <h2>2. Information We Collect</h2>
          <p>Depending on how the platform is used, MOBA HR may process:</p>
          <ul>
            <li>Employee names and contact information.</li>
            <li>Email addresses, dates of birth and addresses.</li>
            <li>Employment details, designation, outlet and joining date.</li>
            <li>Work schedules, weekly offs, shifts and leave records.</li>
            <li>Salary, allowances, deductions and payroll payment records.</li>
            <li>Bank account details provided for salary payments.</li>
            <li>Employee documents and bank-related documents uploaded to the platform.</li>
            <li>Account authentication and technical information needed to operate the service.</li>
          </ul>
        </section>

        <section className="privacy-section">
          <h2>3. How We Use Information</h2>
          <p>Information is used for legitimate internal HR operations, including:</p>
          <ul>
            <li>Maintaining employee records.</li>
            <li>Managing employee schedules, rosters and leave.</li>
            <li>Preparing salary records and tracking payroll payments.</li>
            <li>Maintaining employee and bank document records.</li>
            <li>Operating, securing and improving the MOBA HR platform.</li>
            <li>Meeting applicable business and legal requirements.</li>
          </ul>
        </section>

        <section className="privacy-section">
          <h2>4. Google Drive Integration and Google User Data</h2>
          <p>
            MOBA HR integrates with Google Drive to store and manage
            employee and bank documents uploaded through the platform.
          </p>
          <p>
            The integration requests the Google Drive
            <strong> drive.file </strong>
            permission. This permission is intended to provide access to
            files created by the application or files specifically opened
            or selected for use with the application. It does not grant
            unrestricted access to a user's entire Google Drive.
          </p>
          <p>
            Google account authorisation is used to connect the
            application to the designated Drive account. Authentication
            tokens are handled by the application's backend and stored
            securely. Drive file references and related document
            information may be stored in the HR database.
          </p>
          <p>
            Google user data obtained through the integration is used
            only to provide the requested document storage and management
            functionality. It is not sold, used for advertising, or used
            for unrelated purposes.
          </p>
          <p>
            We do not use Google user data for purposes unrelated to the
            features described in this policy.
          </p>
        </section>

        <section className="privacy-section">
          <h2>5. Where Information Is Stored</h2>
          <ul>
            <li>
              <strong>Supabase:</strong> Used for authentication and
              structured HR records, including employee information,
              payroll, leave and document references.
            </li>
            <li>
              <strong>Google Drive:</strong> Used to store actual employee
              and bank document files.
            </li>
            <li>
              <strong>Vercel / GitHub Pages:</strong> Used to host and
              deliver the MOBA HR website, depending on the active
              deployment.
            </li>
          </ul>
          <p>
            Employee and bank document files are intended to be stored
            in Google Drive rather than Supabase Storage.
          </p>
        </section>

        <section className="privacy-section">
          <h2>6. Sharing of Information</h2>
          <p>
            Personal information is made available only to authorised
            MOBA HR users who need it for internal business operations.
            Information may also be processed by service providers such
            as Supabase, Google and the website hosting provider to
            operate the platform.
          </p>
          <p>
            We do not sell personal information or Google user data to
            third parties.
          </p>
        </section>

        <section className="privacy-section">
          <h2>7. Data Security</h2>
          <p>
            We use access controls and security measures intended to
            protect information from unauthorised access, alteration,
            disclosure or destruction. Access to the platform is
            restricted to authorised accounts.
          </p>
          <p>
            No method of electronic storage or transmission is completely
            secure, and absolute security cannot be guaranteed.
          </p>
        </section>

        <section className="privacy-section">
          <h2>8. Data Retention and Deletion</h2>
          <p>
            Information is retained for as long as reasonably necessary
            for HR administration, business operations and applicable
            legal requirements.
          </p>
          <p>
            Removing a document record from MOBA HR may remove its
            reference from the application without deleting the original
            file from Google Drive. The Drive file may need to be managed
            separately in Google Drive.
          </p>
        </section>

        <section className="privacy-section">
          <h2>9. Third-Party Services</h2>
          <p>
            MOBA HR relies on third-party services, including Google
            Drive, Supabase and its website hosting provider. Their
            services are subject to their respective privacy policies
            and terms.
          </p>
        </section>

        <section className="privacy-section">
          <h2>10. Changes to This Policy</h2>
          <p>
            This Privacy Policy may be updated when the platform or its
            data practices change. The latest version will be published
            on this page with an updated revision date.
          </p>
        </section>

        <section className="privacy-section">
          <h2>11. Contact</h2>
          <p>
            For questions about this Privacy Policy or the handling of
            information in MOBA HR, contact:
          </p>
          <p>
            <strong>MOBA Korean Resto Cafe</strong>
            <br />
            Email: sumransingh591@gmail.com
          </p>
        </section>

        <footer className="privacy-footer">
          © 2026 MOBA Korean Resto Cafe. All rights reserved.
        </footer>
      </div>
    </main>
  );
}
