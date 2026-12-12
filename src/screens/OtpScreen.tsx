import { useState, useRef, useEffect } from 'react';
import { ShieldCheck, Loader2, AlertCircle, WifiOff, RotateCw, ChevronLeft } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { authService, AuthError } from '@/services/authService';

const OTP_LENGTH = 6;
const RESEND_SECONDS = 30;

export function OtpScreen() {
  const { navigate, goBack, pendingAuth, setPendingAuth, setAuthError, setUser } = useApp();
  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [error, setError] = useState('');
  const [isNetworkError, setIsNetworkError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [timer, setTimer] = useState(RESEND_SECONDS);
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    inputsRef.current[0]?.focus();
  }, []);

  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => setTimer((t) => t - 1), 1000);
      return () => clearInterval(interval);
    }
  }, [timer]);

  const phone = pendingAuth?.phone ?? '';
  const fullName = pendingAuth?.fullName ?? undefined;

  const handleChange = (index: number, value: string) => {
    if (!/^\d?$/.test(value)) return;
    const newDigits = [...digits];
    newDigits[index] = value;
    setDigits(newDigits);
    setError('');
    setIsNetworkError(false);

    if (value && index < OTP_LENGTH - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH);
    if (pasted.length > 0) {
      const newDigits = Array(OTP_LENGTH).fill('');
      pasted.split('').forEach((d, i) => (newDigits[i] = d));
      setDigits(newDigits);
      if (newDigits.every((d) => d !== '')) {
        inputsRef.current[OTP_LENGTH - 1]?.focus();
      }
    }
  };

  const handleVerify = async () => {
    const code = digits.join('');
    if (code.length !== OTP_LENGTH) return;

    setLoading(true);
    setError('');
    setIsNetworkError(false);

    try {
      const result = await authService.verifyOTP(phone, code, fullName);
      setUser(result.user);
      setPendingAuth(null);
      setAuthError(null);
      navigate('home');
    } catch (err) {
      if (err instanceof AuthError) {
        if (err.code === 'NETWORK_ERROR') {
          setIsNetworkError(true);
          setError(err.message);
        } else {
          setError(err.message);
        }
      } else {
        setError('Something went wrong. Please try again.');
      }
      setDigits(Array(OTP_LENGTH).fill(''));
      inputsRef.current[0]?.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (timer > 0 || resending) return;

    setResending(true);
    setError('');
    setIsNetworkError(false);

    try {
      await authService.sendOTP(phone);
      setTimer(RESEND_SECONDS);
      setDigits(Array(OTP_LENGTH).fill(''));
      inputsRef.current[0]?.focus();
    } catch (err) {
      if (err instanceof AuthError) {
        if (err.code === 'NETWORK_ERROR') {
          setIsNetworkError(true);
        }
        setError(err.message);
      } else {
        setError('Failed to resend code. Please try again.');
      }
    } finally {
      setResending(false);
    }
  };

  const formatPhone = (phone: string) => {
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length === 10) {
      return `+91 ${cleaned.slice(0, 5)} ${cleaned.slice(5)}`;
    }
    return phone;
  };

  return (
    <div className="screen-container flex flex-col">
      <div className="h-[30vh] min-h-[220px] bg-gradient-to-br from-primary-600 via-primary-700 to-primary-800 flex flex-col items-center justify-center px-6 text-center relative">
        <button
          onClick={goBack}
          className="absolute top-6 left-5 flex items-center justify-center w-10 h-10 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 active:scale-95 transition-transform"
          aria-label="Go back"
        >
          <ChevronLeft className="w-5 h-5 text-white" />
        </button>
        <div className="w-20 h-20 rounded-3xl bg-white/15 backdrop-blur-sm flex items-center justify-center mb-4 border border-white/20">
          <ShieldCheck className="w-10 h-10 text-white" strokeWidth={2} />
        </div>
        <h1 className="text-2xl font-bold text-white mb-2">Verify Your Number</h1>
        <p className="text-primary-100 text-sm">
          Enter the {OTP_LENGTH}-digit code sent to
        </p>
        <p className="text-white font-semibold text-sm mt-0.5">
          {formatPhone(phone)}
        </p>
      </div>

      <div className="flex-1 px-6 pt-8 pb-8 -mt-6 bg-neutral-50 rounded-t-3xl">
        {/* OTP inputs */}
        <div className="flex justify-center gap-2 mb-6" onPaste={handlePaste}>
          {digits.map((digit, index) => (
            <input
              key={index}
              ref={(el) => { inputsRef.current[index] = el; }}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              disabled={loading}
              className={`w-12 h-16 text-center text-xl font-bold rounded-2xl border-2 transition-all outline-none disabled:opacity-60 ${
                digit
                  ? 'border-primary-500 bg-primary-50 text-primary-700'
                  : 'border-neutral-200 bg-white text-neutral-900'
              } focus:border-primary-500 focus:ring-2 focus:ring-primary-100 ${
                error && !isNetworkError ? 'border-danger-300 bg-danger-50' : ''
              }`}
            />
          ))}
        </div>

        {/* Error states */}
        {error && (
          <div className={`flex items-start gap-2 text-sm px-4 py-3 rounded-xl mb-4 ${
            isNetworkError ? 'bg-warning-50 text-warning-700' : 'bg-danger-50 text-danger-600'
          }`}>
            {isNetworkError ? (
              <WifiOff className="w-4 h-4 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <span>{error}</span>
          </div>
        )}

        {/* Verify button */}
        <button
          onClick={handleVerify}
          disabled={loading || digits.some((d) => !d)}
          className="btn-primary w-full flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Verifying...
            </>
          ) : (
            'Verify & Continue'
          )}
        </button>

        {/* Resend / Countdown */}
        <div className="text-center mt-6">
          {resending ? (
            <div className="flex items-center justify-center gap-2 text-sm text-neutral-500">
              <Loader2 className="w-4 h-4 animate-spin" />
              Resending code...
            </div>
          ) : timer > 0 ? (
            <p className="text-sm text-neutral-500">
              Resend code in <span className="font-semibold text-neutral-700">{timer}s</span>
            </p>
          ) : (
            <button
              onClick={handleResend}
              disabled={loading}
              className="inline-flex items-center gap-1.5 text-sm text-primary-600 font-semibold disabled:opacity-50"
            >
              <RotateCw className="w-3.5 h-3.5" />
              Resend verification code
            </button>
          )}
        </div>

        {/* Help text */}
        <p className="text-center text-xs text-neutral-400 mt-4 max-w-xs mx-auto">
          Did not receive the code? Check your signal and try resending, or go back to verify your number.
        </p>
      </div>
    </div>
  );
}
