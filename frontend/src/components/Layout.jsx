import React from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';

export default function Layout({ children }) {
  const router = useRouter();

  const handleSignOut = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  const isActivePath = (path) => {
    return router.pathname === path;
  };

  return (
    <div className="min-h-screen bg-light">
      <nav className="bg-white shadow">
        <div className="container">
          <div className="flex justify-between items-center" style={{ height: '64px' }}>
            <div className="flex items-center">
              <div className="flex items-center">
                <Link href="/dashboard" className="text-primary text-xl font-bold">
                  Coopvest
                </Link>
              </div>
              <div className="hidden sm:flex sm:ml-6">
                <Link
                  href="/dashboard"
                  className={`nav-link ${isActivePath('/dashboard') ? 'text-primary' : ''}`}
                >
                  Dashboard
                </Link>
                <Link
                  href="/savings"
                  className={`nav-link ${isActivePath('/savings') ? 'text-primary' : ''}`}
                >
                  Savings
                </Link>
                <Link
                  href="/loans"
                  className={`nav-link ${isActivePath('/loans') ? 'text-primary' : ''}`}
                >
                  Loans
                </Link>
                <Link
                  href="/profile"
                  className={`nav-link ${isActivePath('/profile') ? 'text-primary' : ''}`}
                >
                  Profile
                </Link>
              </div>
            </div>
            <div className="flex items-center">
              <button
                onClick={handleSignOut}
                className="btn btn-primary"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="py-4">
        {children}
      </main>

      <footer className="bg-white shadow mt-8">
        <div className="container py-4 text-center">
          <p>&copy; {new Date().getFullYear()} Coopvest. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}