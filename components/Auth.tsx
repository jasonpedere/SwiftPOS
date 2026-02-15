import React, { useState } from 'react';
import { db } from '../services/dbService';
import { Tenant, User } from '../types';

interface AuthProps {
  onLogin: (tenant: Tenant, user: User) => void;
  onViewBlueprint: () => void;
  initialIsRegistering?: boolean;
  onBack?: () => void;
}

export const Auth: React.FC<AuthProps> = ({ onLogin, onViewBlueprint, initialIsRegistering = false, onBack }) => {
  const [isRegistering, setIsRegistering] = useState(initialIsRegistering);
  const [shopName, setShopName] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Simulate network delay
      await new Promise(r => setTimeout(r, 800));

      if (isRegistering) {
        if (!shopName || !name || !email) {
          throw new Error("All fields are required");
        }
        const { tenant, user } = await db.registerTenant(shopName, name, email);
        onLogin(tenant, user);
      } else {
        if (!email) throw new Error("Email is required");
        const result = await db.login(email);
        if (result) {
          onLogin(result.tenant, result.user);
        } else {
          throw new Error("User not found. Try 'joe@coffee.com' or register.");
        }
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-full flex flex-col justify-center py-12 sm:px-6 lg:px-8 bg-gray-50 relative">
      {onBack && (
        <button 
          onClick={onBack}
          className="absolute top-4 left-4 text-gray-500 hover:text-gray-900 flex items-center gap-1 text-sm font-medium"
        >
          &larr; Back to Home
        </button>
      )}
      
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
          CloudPOS
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          {isRegistering ? "Get your shop selling in seconds" : "Sign in to your terminal"}
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          <form className="space-y-6" onSubmit={handleSubmit}>
            
            {isRegistering && (
              <div>
                <label htmlFor="shopName" className="block text-sm font-medium text-gray-700">
                  Shop Name
                </label>
                <div className="mt-1">
                  <input
                    id="shopName"
                    name="shopName"
                    type="text"
                    required
                    value={shopName}
                    onChange={(e) => setShopName(e.target.value)}
                    className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                    placeholder="e.g. Joe's Coffee"
                  />
                </div>
              </div>
            )}

            {isRegistering && (
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                  Your Name
                </label>
                <div className="mt-1">
                  <input
                    id="name"
                    name="name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                    placeholder="Manager Name"
                  />
                </div>
              </div>
            )}

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                Email address
              </label>
              <div className="mt-1">
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-primary focus:border-primary sm:text-sm"
                  placeholder={isRegistering ? "you@company.com" : "Try: joe@coffee.com"}
                />
              </div>
            </div>

            {error && (
              <div className="text-red-600 text-sm bg-red-50 p-2 rounded">
                {error}
              </div>
            )}

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50"
              >
                {loading ? 'Processing...' : (isRegistering ? 'Launch Shop' : 'Sign In')}
              </button>
            </div>
          </form>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">
                  Or
                </span>
              </div>
            </div>

            <div className="mt-6 flex gap-3 flex-col">
              <button
                onClick={() => setIsRegistering(!isRegistering)}
                className="w-full inline-flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm bg-white text-sm font-medium text-gray-500 hover:bg-gray-50"
              >
                {isRegistering ? 'Already have an account? Sign in' : 'New here? Register your shop'}
              </button>
               <button
                onClick={onViewBlueprint}
                className="w-full inline-flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm bg-gray-100 text-sm font-medium text-gray-600 hover:bg-gray-200"
              >
                View Architectural Blueprint (Phase 1)
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};