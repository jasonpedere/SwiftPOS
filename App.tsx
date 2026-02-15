import React, { useState } from 'react';
import { Auth } from './components/Auth';
import { POS } from './components/POS';
import { Dashboard } from './components/Dashboard';
import { LandingPage } from './components/LandingPage';
import { AppState, Tenant, User } from './types';

// We will load the ARCHITECTURE.md content dynamically or display it in a simple pre tag for this demo
// import blueprintContent from './ARCHITECTURE.md?raw'; 

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    currentTenant: null,
    currentUser: null,
    view: 'LANDING' // Start at Landing Page
  });

  // Controls whether Auth screen defaults to Login or Register
  const [authMode, setAuthMode] = useState<'LOGIN' | 'REGISTER'>('LOGIN');

  const handleLogin = (tenant: Tenant, user: User) => {
    setState({
      currentTenant: tenant,
      currentUser: user,
      view: 'POS'
    });
  };

  const handleLogout = () => {
    setState({
      currentTenant: null,
      currentUser: null,
      view: 'LANDING'
    });
  };

  const loadBlueprint = async () => {
    setState(prev => ({ ...prev, view: 'BLUEPRINT' }));
  };

  // --- Landing Page Callbacks ---
  const handleLandingLogin = () => {
    setAuthMode('LOGIN');
    setState(prev => ({ ...prev, view: 'AUTH' }));
  };

  const handleLandingRegister = () => {
    setAuthMode('REGISTER');
    setState(prev => ({ ...prev, view: 'AUTH' }));
  };

  // --- Views ---

  if (state.view === 'LANDING') {
    return (
      <LandingPage 
        onLogin={handleLandingLogin} 
        onRegister={handleLandingRegister} 
      />
    );
  }

  if (state.view === 'BLUEPRINT') {
    return (
      <div className="min-h-screen bg-white p-8 overflow-y-auto">
        <button 
          onClick={() => setState(prev => ({ ...prev, view: 'AUTH' }))}
          className="mb-6 px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded text-gray-800"
        >
          &larr; Back to App
        </button>
        <div className="max-w-4xl mx-auto prose prose-blue">
            <h1>Architectural Blueprint</h1>
            <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-4">
              <p className="text-yellow-700">
                The full architectural blueprint has been generated as a file named <strong>ARCHITECTURE.md</strong> in the project root.
                Please open that file to read the detailed technical specifications, database schema, and API structure.
              </p>
            </div>
            <h2 className="text-xl font-bold mt-8">Summary of Strategy</h2>
            <ul className="list-disc pl-5 mt-4 space-y-2">
              <li><strong>Multi-Tenancy:</strong> Strict logical separation using `tenantId` on all entities. See `services/dbService.ts`.</li>
              <li><strong>Mobile First:</strong> The POS interface uses CSS Grid/Flexbox to adapt from Desktop (Sidebar) to Mobile (Bottom Sheet).</li>
              <li><strong>Tech Stack:</strong> React + TypeScript. Recommended Backend: Node/NestJS + Postgres RLS.</li>
            </ul>
        </div>
      </div>
    );
  }

  if (!state.currentTenant || !state.currentUser || state.view === 'AUTH') {
    return (
      <Auth 
        onLogin={handleLogin} 
        onViewBlueprint={loadBlueprint} 
        initialIsRegistering={authMode === 'REGISTER'}
        onBack={() => setState(prev => ({ ...prev, view: 'LANDING' }))}
      />
    );
  }

  if (state.view === 'DASHBOARD') {
    return (
      <Dashboard 
        tenant={state.currentTenant} 
        user={state.currentUser} 
        onBack={() => setState(prev => ({ ...prev, view: 'POS' }))} 
      />
    );
  }

  return (
    <POS 
      tenant={state.currentTenant} 
      user={state.currentUser} 
      onLogout={handleLogout}
      onDashboard={() => setState(prev => ({ ...prev, view: 'DASHBOARD' }))}
    />
  );
};

export default App;