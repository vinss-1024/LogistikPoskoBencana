import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ResponsivePage from '../../layouts/ResponsivePage';
import LoginDesktop from './views/LoginDesktop';
import LoginMobile from './views/LoginMobile';

const ACCOUNTS = {
  admin: { password: 'admin', role: 'Admin', route: '/admin' },
  pengirim: { password: 'pengirim', role: 'Pengirim', route: '/pengirim/tugas' },
  koordinator: { password: 'koordinator', role: 'Koordinator', route: '/koordinator' },
};

export const authenticateUser = (username, password) => {
  const key = String(username || '').trim();
  const account = Object.prototype.hasOwnProperty.call(ACCOUNTS, key) ? ACCOUNTS[key] : null;
  if (!account || account.password !== password) return null;
  return account;
};

export default function Login() {
  const navigate = useNavigate();
  const [user, setUser] = useState('');
  const [pass, setPass] = useState('');
  const [error, setError] = useState(false);

  const handleUserChange = (val) => {
    setUser(val);
    if (error) setError(false);
  };

  const handlePassChange = (val) => {
    setPass(val);
    if (error) setError(false);
  };

  const submit = (e) => {
    e.preventDefault();
    const account = authenticateUser(user, pass);
    if (!account) {
      setError(true);
      return;
    }
    setError(false);
    localStorage.setItem('posko_auth_session', JSON.stringify({ username: user.trim(), role: account.role }));
    navigate(account.route);
  };

  const s = { user, setUser: handleUserChange, pass, setPass: handlePassChange, error, submit };
  return <ResponsivePage desktop={<LoginDesktop s={s} />} mobile={<LoginMobile s={s} />} />;
}
