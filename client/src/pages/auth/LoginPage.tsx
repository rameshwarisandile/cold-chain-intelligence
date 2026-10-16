import { Eye, EyeOff, LockKeyhole, Mail } from 'lucide-react';
import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { login, isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await login(email, password);
      navigate(location.state?.from?.pathname ? `${location.state.from.pathname}${location.state.from.search || ''}` : '/dashboard', { replace: true });
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Unable to sign in');
    } finally {
      setSubmitting(false);
    }
  };

  if (isLoading) return <div className="p-6 text-center">Loading...</div>;
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  return <>
    <h1 className="auth-form-heading">Welcome Back</h1>
    <p className="auth-subtitle">Sign in to your account to continue</p>
    <form onSubmit={handleLogin}>
      <label className="auth-field"><Mail /><input type="email" required autoComplete="email" placeholder="Email address" value={email} onChange={e => setEmail(e.target.value)} /></label>
      <label className="auth-field"><LockKeyhole /><input type={showPassword ? 'text' : 'password'} required autoComplete="current-password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} /><button type="button" onClick={() => setShowPassword(!showPassword)} aria-label="Show password">{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></label>
      <div className="auth-options"><label><input type="checkbox" checked={rememberMe} onChange={e => setRememberMe(e.target.checked)} /> Remember me</label><Link className="auth-link" to="/forgot-password">Forgot Password?</Link></div>
      <button className="auth-submit" disabled={submitting}>{submitting ? 'Signing in...' : 'Login  →'}</button>
    </form>
    <div className="auth-divider">OR</div><button className="auth-social" type="button">🌐 &nbsp; Continue with Google</button><button className="auth-social" type="button">▦ &nbsp; Continue with Microsoft</button><p className="auth-security">◉ Secure Login&nbsp;&nbsp; | &nbsp;&nbsp;Your data is protected</p>
  </>;
};
