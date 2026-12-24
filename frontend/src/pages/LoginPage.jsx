import React, { useEffect, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2, Lock, Mail, ShieldCheck, Sparkles } from 'lucide-react';
import BrandLogo from '../components/common/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { extractErrorMessage, isMockApiEnabled } from '../services/api';
import { sanitizeInternalPath } from '../utils/security';

const MAX_FAILED_ATTEMPTS = 5;
const COOLDOWN_SECONDS = 30;
const LOCKOUT_STORAGE_KEY = 'divine_bhakti_login_lockout';
const BASIC_EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const readLockoutState = () => {
  try {
    const raw = sessionStorage.getItem(LOCKOUT_STORAGE_KEY);
    if (!raw) return { attempts: 0, cooldownUntil: 0 };
    const parsed = JSON.parse(raw);
    const attempts = Number.isFinite(parsed?.attempts) ? Math.max(0, parsed.attempts) : 0;
    const cooldownUntil = Number.isFinite(parsed?.cooldownUntil) ? parsed.cooldownUntil : 0;
    return { attempts, cooldownUntil };
  } catch {
    return { attempts: 0, cooldownUntil: 0 };
  }
};

const writeLockoutState = (attempts, cooldownUntil) => {
  try {
    if (!attempts && !cooldownUntil) {
      sessionStorage.removeItem(LOCKOUT_STORAGE_KEY);
    } else {
      sessionStorage.setItem(LOCKOUT_STORAGE_KEY, JSON.stringify({ attempts, cooldownUntil }));
    }
  } catch {
    // Ignore storage errors (private mode / quota)
  }
};

const getRemainingCooldown = (cooldownUntil) =>
  Math.max(0, Math.ceil((cooldownUntil - Date.now()) / 1000));

const LoginPage = () => {
  const previewMode = isMockApiEnabled();
  const { isAuthenticated, loading: authLoading, login } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [initialLockout] = useState(() => readLockoutState());
  const [failedAttempts, setFailedAttempts] = useState(initialLockout.attempts);
  const [cooldownUntil, setCooldownUntil] = useState(initialLockout.cooldownUntil);
  const [cooldownRemaining, setCooldownRemaining] = useState(() =>
    getRemainingCooldown(initialLockout.cooldownUntil)
  );

  useEffect(() => {
    const remaining = getRemainingCooldown(cooldownUntil);
    setCooldownRemaining(remaining);
    if (remaining <= 0) {
      if (cooldownUntil > 0) {
        setCooldownUntil(0);
        writeLockoutState(failedAttempts, 0);
      }
      return undefined;
    }
    const timer = setTimeout(() => {
      setCooldownRemaining(getRemainingCooldown(cooldownUntil));
    }, 1000);
    return () => clearTimeout(timer);
  }, [cooldownUntil, cooldownRemaining, failedAttempts]);

  if (!authLoading && isAuthenticated) {
    const target = sanitizeInternalPath(location.state?.from?.pathname, '/dashboard');
    return <Navigate to={target} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (getRemainingCooldown(cooldownUntil) > 0) return;

    setErrorMsg('');
    const cleanedEmail = email.trim().toLowerCase();

    if (!cleanedEmail || !password) {
      setErrorMsg('Please enter both your email address and password.');
      return;
    }
    if (!BASIC_EMAIL_RE.test(cleanedEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await login({ email: cleanedEmail, password, rememberMe });
      setFailedAttempts(0);
      setCooldownUntil(0);
      setCooldownRemaining(0);
      writeLockoutState(0, 0);
      toast.success(`Welcome back, ${res?.admin?.name || 'Admin'}!`);
      const target = sanitizeInternalPath(location.state?.from?.pathname, '/dashboard');
      navigate(target, { replace: true });
    } catch (err) {
      const status = err?.response?.status;
      const isCredentialError = status === 401 || status === 403;
      const message = extractErrorMessage(
        err,
        isCredentialError
          ? 'Invalid email or password.'
          : 'Unable to reach admin server. Please check your connection or API URL.'
      );

      if (isCredentialError) {
        const nextAttempts = failedAttempts + 1;
        if (nextAttempts >= MAX_FAILED_ATTEMPTS) {
          const until = Date.now() + COOLDOWN_SECONDS * 1000;
          setFailedAttempts(0);
          setCooldownUntil(until);
          setCooldownRemaining(COOLDOWN_SECONDS);
          writeLockoutState(0, until);
          setErrorMsg(`Too many failed sign-in attempts. Please wait ${COOLDOWN_SECONDS} seconds.`);
        } else {
          setFailedAttempts(nextAttempts);
          writeLockoutState(nextAttempts, 0);
          setErrorMsg(message);
        }
      } else {
        setErrorMsg(message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#1A0B26] px-4 py-10">
      {/* Ambient Sacred Glows */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[#E9A832]/12 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-[#F6A23B]/12 blur-[120px]" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#E9A832]/10" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[680px] w-[680px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#E9A832]/5" />

      <div className="relative z-10 w-full max-w-md animate-fade-in-up">
        <div className="divine-card border-[#E9A832]/25 p-7 sm:p-9 shadow-[0_24px_70px_rgba(6,1,12,0.75)]">
          <div className="flex flex-col items-center text-center">
            <BrandLogo />
            <div className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-[#E9A832]/25 bg-[#E9A832]/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-[#FEDB7A]">
              <Sparkles className="h-3 w-3" /> Sacred Content Portal
            </div>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-white">
              Administrator Sign In
            </h1>
            <p className="mt-1 text-xs text-[#C8B6D8]/80">
              Securely manage Divine Bhakti wallpapers &amp; devotional ringtones
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-7 space-y-5" noValidate>
            {previewMode && (
              <div className="flex items-center justify-between gap-3 rounded-xl border border-[#E9A832]/30 bg-[#E9A832]/10 px-3.5 py-2.5 text-xs text-[#FEDB7A]">
                <div>
                  <p className="font-semibold">Standalone UI Preview Mode</p>
                  <p className="text-[11px] text-[#C8B6D8]">
                    Development preview mode active
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEmail('admin@divinebhakti.com');
                    setPassword('DivineAdmin@2026');
                  }}
                  className="shrink-0 rounded-lg border border-[#E9A832]/40 bg-[#1A0B26]/80 px-2.5 py-1.5 text-[11px] font-semibold text-[#FEDB7A] transition hover:bg-[#311646]"
                >
                  Fill Demo
                </button>
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="rounded-xl border border-rose-400/40 bg-rose-500/15 px-4 py-3 text-xs font-medium text-rose-200"
              >
                {errorMsg}
              </div>
            )}

            <div>
              <label htmlFor="login-email" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#FEDB7A]">
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#E9A832]/80" />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter admin email"
                  className="divine-input pl-10"
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="login-password" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#FEDB7A]">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#E9A832]/80" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your secure password"
                  className="divine-input pl-10 pr-11"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-2.5 rounded-lg p-1 text-[#C8B6D8]/80 transition hover:bg-white/10 hover:text-white"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="inline-flex cursor-pointer items-center gap-2.5 text-xs text-[#C8B6D8]">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-[#E9A832]/40 bg-[#1A0B26] text-[#E9A832] accent-[#E9A832]"
                />
                <span>Keep me signed in</span>
              </label>

              <span className="inline-flex items-center gap-1 text-[11px] text-[#C8B6D8]/65">
                <ShieldCheck className="h-3.5 w-3.5 text-[#E9A832]" />
                JWT Protected
              </span>
            </div>

            <button
              type="submit"
              disabled={submitting || cooldownRemaining > 0}
              className="btn-gold w-full py-3 text-sm"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : cooldownRemaining > 0 ? (
                `Wait ${cooldownRemaining}s before retry`
              ) : (
                'Sign In to Admin Panel'
              )}
            </button>
          </form>

          <p className="mt-6 border-t border-white/10 pt-4 text-center text-[11px] text-[#C8B6D8]/60">
            Authorized Divine Bhakti administrators only. Public registration is disabled.
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
