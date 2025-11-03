import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import LoginForm from '../components/auth/LoginForm';

export default function Login() {
  const router = useRouter();
  const [error, setError] = useState('');

  const handleLoginSuccess = () => {
    router.push('/dashboard');
  };

  return (
    <div className="flex items-center justify-center" style={{ minHeight: '100vh' }}>
      <div className="card p-4" style={{ maxWidth: '400px', width: '100%' }}>
        <div>
          <h2 className="text-primary mb-4 text-center">
            Sign in to your account
          </h2>
        </div>

        {error && (
          <div className="text-danger p-4 mb-4">
            {error}
          </div>
        )}

        <LoginForm onSuccess={handleLoginSuccess} />

        <div className="mt-4 text-center">
          <p>
            Don't have an account?{' '}
            <Link href="/signup" className="text-primary">
              Sign up
            </Link>
          </p>
          <Link href="/forgot-password" className="text-primary">
            Forgot your password?
          </Link>
        </div>
      </div>
    </div>
  );
}