import { createContext, useContext, useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, ArrowRight, KeyRound, LoaderCircle, LockKeyhole, ShieldCheck } from 'lucide-react';
import { Button } from '../common/Button';
import { FormField } from '../common/FormField';
import { loginDestination, navigate, useLocation } from '../../routing/routes';
import schoolCrest from '../../assets/favour-logo.png';

export type StaffUser = {
  firstName: string;
  lastName: string;
  email: string;
  roles: string[];
  mustChangePassword: boolean;
};
const SessionUserContext = createContext<StaffUser | null>(null);
export const useSessionUser = () => useContext(SessionUserContext);

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    ...options,
  });
  if (!response.ok) {
    const body = await response.json().catch(() => undefined);
    throw new Error(body?.error?.message ?? 'The request could not be completed. Please try again.');
  }
  return response.status === 204 ? (undefined as T) : response.json();
}

export function AuthGate({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const [user, setUser] = useState<StaffUser | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [mode, setMode] = useState<'sign-in' | 'change-password'>('sign-in');
  const [schoolCode, setSchoolCode] = useState('FAVOUR');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    request<{ user: StaffUser }>('/api/v1/auth/me')
      .then(({ user: activeUser }) => {
        setUser(activeUser);
        if (activeUser.mustChangePassword) setMode('change-password');
      })
      .catch(() => undefined)
      .finally(() => setCheckingSession(false));
  }, []);

  useEffect(() => {
    if (checkingSession) return;
    const path = window.location.pathname;
    const search = window.location.search;
    if (!user && path !== '/login') {
      const destination = path === '/change-password' ? loginDestination(search) : path + search;
      navigate(`/login?next=${encodeURIComponent(destination)}`, true);
    } else if (user?.mustChangePassword && path !== '/change-password') {
      const destination = path === '/login' ? loginDestination(search) : path + search;
      navigate(`/change-password?next=${encodeURIComponent(destination)}`, true);
    } else if (user && !user.mustChangePassword && (path === '/login' || path === '/change-password' || path === '/')) {
      navigate(path === '/' ? '/dashboard' : loginDestination(search), true);
    }
  }, [checkingSession, user, location]);

  const signIn = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const { user: activeUser } = await request<{ user: StaffUser }>('/api/v1/auth/login', {
        method: 'POST',
        body: JSON.stringify({ schoolCode, email, password }),
      });
      setUser(activeUser);
      setPassword('');
      if (activeUser.mustChangePassword) setMode('change-password');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const changePassword = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    if (newPassword.length < 12) return setError('Choose a password with at least 12 characters.');
    if (newPassword !== confirmPassword) return setError('The two passwords do not match.');
    setSubmitting(true);
    try {
      await request('/api/v1/auth/change-password', { method: 'POST', body: JSON.stringify({ password: newPassword }) });
      setUser((current) => current ? { ...current, mustChangePassword: false } : current);
      setNewPassword('');
      setConfirmPassword('');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Password update failed.');
    } finally {
      setSubmitting(false);
    }
  };

  if (checkingSession) {
    return <div role="status" className="auth-page grid min-h-screen place-items-center"><span className="flex items-center gap-3 text-sm"><LoaderCircle aria-hidden="true" className="h-5 w-5 animate-spin" />Checking your session…</span></div>;
  }

  if (user && !user.mustChangePassword) return <SessionUserContext.Provider value={user}>{children}</SessionUserContext.Provider>;

  const isPasswordChange = mode === 'change-password' && user;
  return (
    <main className="auth-page flex min-h-screen items-center justify-center px-4 py-6 sm:p-8">
      <section className="workspace-panel mx-auto grid w-full max-w-5xl overflow-hidden md:grid-cols-2" aria-label="Staff access">
        <div className="auth-introduction flex flex-col justify-between gap-8 p-6 sm:p-10 md:gap-16">
          <div>
            <div className="flex items-center gap-3">
              <img src={schoolCrest} alt="Favour School crest" className="h-14 w-14 shrink-0 object-contain" />
              <div>
                <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">Favour Schools</h1>
                <p className="mt-1 text-xs text-fg-2">Nurturing Creativity for Success</p>
              </div>
            </div>
            <p className="mt-8 hidden max-w-sm text-2xl md:block font-bold leading-snug tracking-tight sm:text-3xl">Your school day,<br />in one workspace.</p>
            <p className="mt-4 hidden max-w-sm text-sm md:block leading-6 text-fg-2">The internal operations workspace for staff, school records, and accountable daily work.</p>
          </div>
          <div className="hidden space-y-5 border-t border-[var(--dashboard-line)] pt-6 text-sm leading-6 text-fg-2 md:block">
            <div className="flex items-start gap-3"><span className="auth-icon auth-icon-blue"><ShieldCheck aria-hidden="true" className="h-5 w-5" /></span><span>Access is issued and governed by your school administrator.</span></div>
            <div className="flex items-start gap-3"><span className="auth-icon auth-icon-yellow"><LockKeyhole aria-hidden="true" className="h-5 w-5" /></span><span>Student and finance records stay within your school boundary.</span></div>
          </div>
        </div>

        <div className="min-w-0 p-6 sm:p-10">
          <div className="mb-8">
            <span className="auth-icon auth-icon-pink"><KeyRound aria-hidden="true" className="h-5 w-5" /></span>
            <h2 className="mt-5 text-2xl font-extrabold tracking-tight">{isPasswordChange ? 'Secure your account' : 'Sign in to your workspace'}</h2>
            <p className="mt-2 text-sm leading-6 text-fg-2">{isPasswordChange ? `Welcome, ${user.firstName}. Replace the temporary password issued by your administrator to continue.` : 'Use the staff credentials issued by your school administrator.'}</p>
          </div>

          {error && <div id="auth-error" role="alert" className="mb-5 flex gap-3 rounded-xl border border-neg bg-neg-soft px-4 py-3 text-sm text-neg-fg"><AlertCircle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />{error}</div>}

          {isPasswordChange ? (
            <form className="space-y-5" onSubmit={changePassword} aria-busy={submitting} aria-describedby={error ? 'auth-error' : undefined}>
              <FormField label="New password"><input autoFocus type="password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} autoComplete="new-password" required minLength={12} placeholder="At least 12 characters" /></FormField>
              <FormField label="Confirm new password"><input type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} autoComplete="new-password" required minLength={12} placeholder="Re-enter your new password" /></FormField>
              <Button type="submit" fullWidth size="lg" loading={submitting}>{submitting ? 'Updating password…' : 'Set secure password'}</Button>
            </form>
          ) : (
            <form className="space-y-5" onSubmit={signIn} aria-busy={submitting} aria-describedby={error ? 'auth-error' : undefined}>
              <FormField label="School code"><input className="uppercase" value={schoolCode} onChange={(event) => setSchoolCode(event.target.value.toUpperCase())} autoComplete="organization" required /></FormField>
              <FormField label="Work email"><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="username" required placeholder="you@school.ac.tz" /></FormField>
              <FormField label="Password"><input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" required placeholder="Your password" /></FormField>
              <Button type="submit" fullWidth size="lg" loading={submitting} icon={<ArrowRight aria-hidden="true" className="h-4 w-4" />}>{submitting ? 'Signing in…' : 'Sign in'}</Button>
            </form>
          )}
        </div>
      </section>
    </main>
  );
}
