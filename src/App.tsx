import { useAuthenticator } from '@aws-amplify/ui-react';
import { LandingPage } from './components/LandingPage';
import { Dashboard } from './components/Dashboard';

function App() {
  const { user } = useAuthenticator((context) => [context.user]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {user ? <Dashboard /> : <LandingPage />}
    </div>
  );
}

export default App;
