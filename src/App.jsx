
import { RouterProvider } from 'react-router-dom';

import { router } from './app/router';
import AppProviders from './app/AppProviders';
import { AuthProvider } from './app/AuthProvider';

function App() {
  return (
    <AppProviders>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </AppProviders>
  );
}

export default App;
