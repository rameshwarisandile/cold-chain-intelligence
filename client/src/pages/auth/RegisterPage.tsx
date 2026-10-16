import { Building2, Eye, EyeOff, LockKeyhole, Mail, Phone, UserRound } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';
import * as authService from '../../services/authService';

export const RegisterPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [organization, setOrganization] = useState('');
  const [roleName, setRoleName] = useState('Farmers & Suppliers');
  const [roles, setRoles] = useState<any[]>([]);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  useEffect(() => { authService.getRoles().then(response => setRoles(response.data || [])).catch(() => setRoles([])); }, []);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      toast.error('Please enter your full name');
      return;
    }
    if (password.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }
    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    setSubmitting(true);
    try {
      await register({ email: email.trim().toLowerCase(), password, full_name: fullName.trim(), phone: phone.trim() || null, organization_id: null, role_name: roleName, organization_name: organization.trim() || null });
      navigate('/dashboard', { replace: true });
    } catch (error: any) {
      const message = error?.response?.data?.message || (error?.request ? 'Backend is unavailable. Start the server on port 3001.' : error?.message) || 'Unable to register';
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return <>
    <h1 className="auth-form-heading">Create Your Account</h1><p className="auth-subtitle">Fill in your details to get started with CHILLNET</p>
    <form onSubmit={handleRegister} className="auth-register-grid">
      <label className="auth-field"><UserRound /><input required placeholder="Full name" value={fullName} onChange={e => setFullName(e.target.value)} /></label>
      <label className="auth-field"><Mail /><input type="email" required placeholder="Email address" value={email} onChange={e => setEmail(e.target.value)} /></label>
      <label className="auth-field"><Phone /><input placeholder="Phone number" value={phone} onChange={e => setPhone(e.target.value)} /></label>
      <label className="auth-field"><Building2 /><input placeholder="Organization" value={organization} onChange={e => setOrganization(e.target.value)} /></label>
      <label className="auth-field full"><UserRound /><select value={roleName} onChange={e => setRoleName(e.target.value)}>{(roles.length ? roles : [{ name: 'Farmers & Suppliers' }, { name: 'Transporters & Drivers' }, { name: 'Cold Storage & Warehouse Operators' }, { name: 'Logistics & Distribution Companies' }, { name: 'Pharmaceutical Companies' }, { name: 'Food & Beverage Companies' }, { name: 'Retailers & Supermarkets / Receivers' }, { name: 'Quality Control / Quality Assurance Teams' }, { name: 'Insurance Companies & Claims Teams' }, { name: 'Management & Supply Chain Managers' }]).map(role => <option key={role.name} value={role.name}>{role.name}</option>)}</select></label>
      <label className="auth-field"><LockKeyhole /><input type={showPassword ? 'text' : 'password'} required placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} /><button type="button" onClick={() => setShowPassword(!showPassword)} aria-label="Show password">{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></label>
      <label className="auth-field"><LockKeyhole /><input type={showConfirm ? 'text' : 'password'} required placeholder="Confirm password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} /><button type="button" onClick={() => setShowConfirm(!showConfirm)} aria-label="Show confirm password">{showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}</button></label>
      <div className="auth-role-note full"><strong>Role Access</strong><br />Your role determines which features and data you can access in the platform.</div>
      <button className="auth-submit full" disabled={submitting}>{submitting ? 'Creating account...' : 'Create Account  →'}</button>
    </form>
    <div className="auth-divider">OR</div><button className="auth-social" type="button">🌐 &nbsp; Continue with Google</button><p className="auth-security"><Link to="/login" className="auth-link">← Back to Login</Link></p>
  </>;
};
