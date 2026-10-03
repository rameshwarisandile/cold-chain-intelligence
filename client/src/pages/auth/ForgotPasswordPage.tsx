import { Mail } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../utils/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/auth/forgot-password', { email });
      toast.success('If the account exists, reset instructions have been generated.');
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Unable to process request');
    } finally {
      setSubmitting(false);
    }
  };

  return <>
    <h1 className="auth-form-heading">Reset Your Password</h1>
    <p className="auth-subtitle">Enter your email and we will help you regain access.</p>
    <form onSubmit={submit}>
      <label className="auth-field"><Mail /><input type="email" required placeholder="Email address" value={email} onChange={event => setEmail(event.target.value)} /></label>
      <button className="auth-submit" disabled={submitting}>{submitting ? 'Sending...' : 'Send Reset Instructions  →'}</button>
    </form>
    <p className="auth-security"><Link to="/login" className="auth-link">← Back to Login</Link></p>
  </>;
}
