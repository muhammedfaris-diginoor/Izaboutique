'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { ShoppingBag } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function AdminLoginPage() {
  const [pending, setPending] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPending(true);
    setErrorMsg('');
    
    const formData = new FormData(e.currentTarget);
    const username = formData.get('username') as string;
    const password = formData.get('password') as string;

    const result = await signIn('credentials', {
      username,
      password,
      redirect: false,
    });

    if (result?.error) {
      setErrorMsg('Invalid username or password.');
      setPending(false);
    } else {
      router.push('/admin');
      router.refresh();
    }
  };

  return (
    <div className="container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
      <div className="card" style={{ maxWidth: '400px', width: '100%', padding: '2rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '2rem' }}>
          <ShoppingBag size={48} className="text-accent" style={{ marginBottom: '1rem' }} />
          <h1 className="text-accent" style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Admin Portal Login</h1>
          <p className="text-secondary text-sm text-center">Enter your credentials to access the secure admin dashboard.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group mb-4">
            <label className="form-label" htmlFor="username">Username</label>
            <input 
              type="text" 
              id="username"
              name="username" 
              className="form-input" 
              placeholder="Username"
              required 
            />
          </div>

          <div className="form-group mb-6">
            <label className="form-label" htmlFor="password">Password</label>
            <input 
              type="password" 
              id="password"
              name="password" 
              className="form-input" 
              placeholder="Password"
              required 
            />
          </div>

          {errorMsg && (
            <div style={{ color: '#ef4444', fontSize: '0.875rem', marginBottom: '1rem', textAlign: 'center' }}>
              {errorMsg}
            </div>
          )}

          <button type="submit" className="btn-primary w-full mt-4" disabled={pending}>
            {pending ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
