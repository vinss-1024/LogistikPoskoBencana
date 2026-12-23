import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import ResponsivePage from '../../layouts/ResponsivePage';
import LoginDesktop from './views/LoginDesktop';
import LoginMobile from './views/LoginMobile';
import { getDefaultRouteByRole, useAuth } from '../../context/AuthContext';

export default function Login() {
  const navigate = useNavigate();
  const { login, isAuthenticated, user, isLoading } = useAuth();
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Jika sudah login, langsung arahkan ke halaman utama sesuai role
  if (!isLoading && isAuthenticated && user) {
    return <Navigate to={getDefaultRouteByRole(user.nama_role)} replace />;
  }

  const handleEmailChange = (val) => {
    setEmail(val);
    if (error) setError('');
  };

  const handlePassChange = (val) => {
    setPass(val);
    if (error) setError('');
  };

  const submit = async (e) => {
    e.preventDefault();
    if (loading) return;

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !pass) {
      setError('Email dan kata sandi wajib diisi.');
      return;
    }

    setError('');
    setLoading(true);
    try {
      const loggedInUser = await login(trimmedEmail, pass);
      navigate(getDefaultRouteByRole(loggedInUser.nama_role), { replace: true });
    } catch (err) {
      setError(err.message || 'Gagal masuk. Periksa kembali email dan kata sandi Anda.');
    } finally {
      setLoading(false);
    }
  };

  const s = {
    email,
    setEmail: handleEmailChange,
    pass,
    setPass: handlePassChange,
    error,
    loading,
    submit,
  };
  return <ResponsivePage desktop={<LoginDesktop s={s} />} mobile={<LoginMobile s={s} />} />;
}
