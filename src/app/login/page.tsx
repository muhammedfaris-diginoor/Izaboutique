'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ShoppingBag, Eye, EyeOff } from 'lucide-react';
import { auth, db } from '@/firebase/firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  GoogleAuthProvider, 
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  sendPasswordResetEmail
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';


const getAuthErrorMessage = (error: any): string => {
  if (!error || !error.code) return "Unable to sign in right now. Please try again.";
  
  switch (error.code) {
    case 'auth/invalid-credential':
      return "Account not found or the login details are incorrect. Please check your details or create an account.";
    case 'auth/user-not-found':
      return "No account found with these details. Please create an account first.";
    case 'auth/wrong-password':
      return "Incorrect password. Please check your password and try again.";
    case 'auth/email-already-in-use':
      return "An account with this email already exists. Please sign in instead.";
    case 'auth/invalid-email':
      return "Please enter a valid email address.";
    case 'auth/weak-password':
      return "Password is too weak. Please use a stronger password.";
    case 'auth/too-many-requests':
      return "Too many login attempts. Please wait a moment and try again.";
    case 'auth/network-request-failed':
      return "Network error. Please check your internet connection and try again.";
    case 'auth/popup-closed-by-user':
      return "Google sign-in was cancelled.";
    case 'auth/popup-blocked':
      return "Your browser blocked the Google sign-in popup. Please allow popups and try again.";
    default:
      return "Unable to sign in right now. Please try again.";
  }
};

const getResetErrorMessage = (error: any): string => {
  if (!error || !error.code) return "Unable to send the reset email right now. Please try again.";
  
  switch (error.code) {
    case 'auth/invalid-email':
      return "Please enter a valid email address.";
    case 'auth/user-not-found':
      return "If an account exists with this email, we'll send you a password reset link.";
    case 'auth/too-many-requests':
      return "Too many requests. Please wait a while and try again.";
    case 'auth/network-request-failed':
      return "Network error. Please check your internet connection and try again.";
    default:
      return "Unable to send the reset email right now. Please try again.";
  }
};

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get('redirect') || '/';
  
  // UI State
  const [mode, setMode] = useState<'login' | 'signup' | 'forgot'>('login');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    // Check for redirect result on mount (for mobile devices where popup is blocked)
    const checkRedirect = async () => {
      try {
        const result = await getRedirectResult(auth);
        if (result && result.user) {
          const userRef = doc(db, 'users', result.user.uid);
          const userSnap = await getDoc(userRef);
          if (!userSnap.exists()) {
            await setDoc(userRef, {
              name: result.user.displayName || '',
              email: result.user.email || '',
              phone: result.user.phoneNumber || '',
              createdAt: new Date().toISOString()
            }, { merge: true });
          }
          router.push(redirectUrl);
        }
      } catch (error: any) {
        console.error("Redirect sign-in error:", error);
        setErrorMsg(getAuthErrorMessage(error));
      }
    };
    checkRedirect();
  }, [router, redirectUrl]);

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    
    const formData = new FormData(e.currentTarget);
    const rawEmail = formData.get('email') as string;
    const email = rawEmail.trim().toLowerCase();
    const password = formData.get('password') as string;

    try {
      console.log("DEBUG: Attempting to sign in with email:", email);
      await signInWithEmailAndPassword(auth, email, password);
      console.log("DEBUG: Signed in successfully.");
      router.push(redirectUrl);
    } catch (error: any) {
      console.log("DEBUG: Firebase Auth Error Code:", error?.code);
      console.log("DEBUG: Firebase Auth Error Message:", error?.message);
      console.error(error);
      setErrorMsg(getAuthErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    
    const formData = new FormData(e.currentTarget);
    const rawEmail = formData.get('email') as string;
    const email = rawEmail.trim().toLowerCase();
    const password = formData.get('password') as string;
    const confirmPassword = formData.get('confirmPassword') as string;

    if (password !== confirmPassword) {
      setErrorMsg("Passwords do not match");
      setLoading(false);
      return;
    }

    try {
      console.log("DEBUG: Attempting to create user with email:", email);
      const result = await createUserWithEmailAndPassword(auth, email, password);
      console.log("DEBUG: Account created successfully. UID:", result.user.uid);
      
      const userRef = doc(db, 'users', result.user.uid);
      await setDoc(userRef, { email: result.user.email, createdAt: new Date().toISOString() }, { merge: true });
      
      router.push(redirectUrl);
    } catch (error: any) {
      console.log("DEBUG: Firebase Auth Error Code:", error?.code);
      console.log("DEBUG: Firebase Auth Error Message:", error?.message);
      console.error(error);
      setErrorMsg(getAuthErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      
      // Auto-register user details in Firestore if they don't exist
      const userRef = doc(db, 'users', result.user.uid);
      const userSnap = await getDoc(userRef);
      if (!userSnap.exists()) {
        await setDoc(userRef, {
          name: result.user.displayName || '',
          email: result.user.email || '',
          phone: result.user.phoneNumber || '',
          createdAt: new Date().toISOString()
        }, { merge: true });
      }

      router.push(redirectUrl);
    } catch (error: any) {
      if (error.code === 'auth/popup-blocked') {
        // Fallback to redirect if popup is blocked (common on mobile browsers)
        const provider = new GoogleAuthProvider();
        signInWithRedirect(auth, provider).catch(err => {
          console.error(err);
          setErrorMsg(getAuthErrorMessage(err));
          setLoading(false);
        });
      } else {
        console.error(error);
        setErrorMsg(getAuthErrorMessage(error));
        setLoading(false);
      }
    }
  };

  const handleForgotPassword = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');
    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;

    try {
      await sendPasswordResetEmail(auth, email);
      setSuccessMsg("Password reset email sent! Please check your email and follow the link to create a new password.");
    } catch (error: any) {
      console.error(error);
      if (error.code === 'auth/user-not-found') {
        // Privacy-friendly success message for unregistered emails
        setSuccessMsg(getResetErrorMessage(error));
      } else {
        setErrorMsg(getResetErrorMessage(error));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh', padding: '2rem 1rem' }}>
      <div className="card" style={{ maxWidth: '400px', width: '100%', padding: '2.5rem 2rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '2rem' }}>
          <ShoppingBag size={48} className="text-accent" style={{ marginBottom: '1rem' }} />
          <h1 className="text-accent" style={{ fontSize: '1.75rem', marginBottom: '0.5rem', fontWeight: 600 }}>
            {mode === 'login' ? 'Welcome Back' : mode === 'signup' ? 'Create Account' : 'Forgot Password?'}
          </h1>
          <p className="text-secondary text-sm text-center">
            {mode === 'login' ? 'Sign in to access your orders and saved items.' : 
             mode === 'signup' ? 'Join Iza Boutique for a premium shopping experience.' :
             'Enter your email address and we\'ll send you a link to reset your password.'}
          </p>
        </div>

        {errorMsg && (
          <div style={{ padding: '1rem', backgroundColor: '#fee2e2', color: '#b91c1c', borderRadius: '0.5rem', fontSize: '0.875rem', marginBottom: '1.5rem', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <span>{errorMsg}</span>
            {errorMsg.includes('create an account') && mode !== 'signup' && (
               <button type="button" onClick={() => { setMode('signup'); setErrorMsg(''); }} style={{ background: '#b91c1c', color: 'white', border: 'none', padding: '0.5rem 1rem', borderRadius: '4px', cursor: 'pointer', fontWeight: 500, alignSelf: 'center' }}>Create Account</button>
            )}
            {errorMsg.includes('sign in instead') && mode !== 'login' && (
               <button type="button" onClick={() => { setMode('login'); setErrorMsg(''); }} style={{ background: '#b91c1c', color: 'white', border: 'none', padding: '0.5rem 1rem', borderRadius: '4px', cursor: 'pointer', fontWeight: 500, alignSelf: 'center' }}>Sign In</button>
            )}
          </div>
        )}

        {successMsg && (
          <div style={{ padding: '1rem', backgroundColor: '#dcfce7', color: '#166534', borderRadius: '0.5rem', fontSize: '0.875rem', marginBottom: '1.5rem', textAlign: 'center' }}>
            <span>{successMsg}</span>
          </div>
        )}

        {(mode === 'login' || mode === 'signup') && (
          <form onSubmit={mode === 'login' ? handleLogin : handleSignup}>
            <div className="form-group" style={{ marginBottom: '1rem' }}>
              <label className="form-label" htmlFor="email">Email</label>
              <input type="email" id="email" name="email" className="form-input" placeholder="your@email.com" required />
            </div>

            <div className="form-group" style={{ marginBottom: '1.5rem', position: 'relative' }}>
              <label className="form-label" htmlFor="password">Password</label>
              <div style={{ position: 'relative' }}>
                <input 
                  type={showPassword ? 'text' : 'password'} 
                  id="password" 
                  name="password" 
                  className="form-input" 
                  placeholder="••••••••" 
                  required 
                  style={{ paddingRight: '2.5rem' }}
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '0.75rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: '#888'
                  }}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {mode === 'login' && (
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                  <button type="button" onClick={() => { setMode('forgot'); setErrorMsg(''); setSuccessMsg(''); }} style={{ background: 'none', border: 'none', color: 'var(--accent)', fontSize: '0.875rem', cursor: 'pointer', padding: 0 }}>Forgot Password?</button>
                </div>
              )}
            </div>

            {mode === 'signup' && (
              <div className="form-group" style={{ marginBottom: '1.5rem', position: 'relative' }}>
                <label className="form-label" htmlFor="confirmPassword">Confirm Password</label>
                <div style={{ position: 'relative' }}>
                  <input 
                    type={showConfirmPassword ? 'text' : 'password'} 
                    id="confirmPassword" 
                    name="confirmPassword" 
                    className="form-input" 
                    placeholder="••••••••" 
                    required 
                    style={{ paddingRight: '2.5rem' }}
                  />
                  <button 
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    style={{
                      position: 'absolute',
                      right: '0.75rem',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: '#888'
                    }}
                    aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
            )}

            <button type="submit" className="btn-primary w-full" disabled={loading}>
              {loading ? 'Processing...' : mode === 'login' ? 'Sign In' : 'Sign Up'}
            </button>
          </form>
        )}

        {mode === 'forgot' && (
          <form onSubmit={handleForgotPassword}>
            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
              <label className="form-label" htmlFor="reset-email">Enter your email</label>
              <input type="email" id="reset-email" name="email" className="form-input" placeholder="your@email.com" required />
            </div>
            
            <button type="submit" className="btn-primary w-full" disabled={loading}>
              {loading ? 'Processing...' : 'Send Reset Link'}
            </button>
            
            <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.875rem' }}>
              <button type="button" onClick={() => { setMode('login'); setErrorMsg(''); setSuccessMsg(''); }} style={{ background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer', fontWeight: 500 }}>
                Back to Sign In
              </button>
            </div>
          </form>
        )}

        {(mode === 'login' || mode === 'signup') && (
          <div style={{ marginTop: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <>
            <div style={{ display: 'flex', alignItems: 'center', color: '#888', fontSize: '0.875rem' }}>
              <div style={{ flex: 1, height: '1px', backgroundColor: '#e5e7eb' }}></div>
              <span style={{ padding: '0 0.5rem' }}>OR</span>
              <div style={{ flex: 1, height: '1px', backgroundColor: '#e5e7eb' }}></div>
            </div>
            
            <button onClick={handleGoogleSignIn} type="button" className="btn-secondary w-full" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }} disabled={loading}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Continue with Google
            </button>
          </>

          <div style={{ marginTop: '1rem', textAlign: 'center', fontSize: '0.875rem' }}>
            {mode === 'login' && (
              <p className="text-secondary">
                Don't have an account? <button onClick={() => setMode('signup')} style={{ color: 'var(--accent)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 500 }}>Sign up</button>
              </p>
            )}
            {mode === 'signup' && (
              <p className="text-secondary">
                Already have an account? <button onClick={() => setMode('login')} style={{ color: 'var(--accent)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 500 }}>Log in</button>
              </p>
            )}
            )}
          </div>
        </div>
        )}
      </div>
    </div>
  );
}

export default function CustomerLoginPage() {
  return (
    <Suspense fallback={<div className="container py-8 text-center">Loading...</div>}>
      <LoginForm />
    </Suspense>
  );
}
