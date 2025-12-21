import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useAuthenticator } from '@aws-amplify/ui-react';
import { LandingPage } from './components/LandingPage';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { ContactList } from './components/ContactList';
import { AddContact } from './components/AddContact';
import { ContactDetail } from './components/ContactDetail';
import { Settings } from './components/Settings';

function App() {
  const { user } = useAuthenticator((context) => [context.user]);

  if (!user) {
    return <LandingPage />;
  }

  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/contacts" element={<ContactList />} />
          <Route path="/contacts/add" element={<AddContact />} />
          <Route path="/contacts/:id" element={<ContactDetail />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
