import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, AlertCircle, Loader2, ShieldCheck, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

const MAX_ATTEMPTS = 5;
const LOCKOUT_SECONDS = 30;

const Login = () => {
    const { login, verify2Fa, isAuthenticated, user } = useAuth();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const redirect = searchParams.get('redirect') || '/';

    const [form, setForm] = useState({ email: '', password: '' });
    const [errors, setErrors] = useState({});
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [serverError, setServerError] = useState('');

    // 2FA state
    const [step, setStep] = useState('login'); // 'login' | '2fa'
    const [tempToken, setTempToken] = useState('');
    const [otpCode, setOtpCode] = useState('');

    // Rate limiting
    const [attempts, setAttempts] = useState(0);
    const [lockoutUntil, setLockoutUntil] = useState(null);
    const [countdown, setCountdown] = useState(0);

    // Điều hướng theo vai trò ngay tại đây: khi đăng nhập xong, isAuthenticated bật và hiệu ứng này chạy sau
    // lệnh navigate trong handleSubmit / handleVerify2Fa; React Router v7 gói điều hướng trong startTransition
    // nên lệnh chạy sau thắng – nếu chỉ dùng `redirect`, quản trị viên bị đưa về trang chủ thay vì /admin.
    useEffect(() => {
        if (isAuthenticated) navigate(user?.role === 'ADMIN' ? '/admin' : redirect, { replace: true });
    }, [isAuthenticated, user, navigate, redirect]);

    useEffect(() => {
        if (!lockoutUntil) return;
        const interval = setInterval(() => {
            const remaining = Math.ceil((lockoutUntil - Date.now()) / 1000);
            if (remaining <= 0) {
                setLockoutUntil(null);
                setCountdown(0);
                setAttempts(0);
                clearInterval(interval);
            } else {
                setCountdown(remaining);
            }
        }, 1000);
        return () => clearInterval(interval);
    }, [lockoutUntil]);

    const isLocked = lockoutUntil && Date.now() < lockoutUntil;

    const validate = () => {
        const errs = {};
        if (!form.email) errs.email = 'Vui lòng nhập email';
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Email không hợp lệ';
        if (!form.password) errs.password = 'Vui lòng nhập mật khẩu';
        setErrors(errs);
        return Object.keys(errs).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (isLocked) return;
        if (!validate()) return;

        setIsLoading(true);
        setServerError('');

        const result = await login({ email: form.email, password: form.password });

        if (result.success) {
            if (result.requires2Fa) {
                setTempToken(result.tempToken);
                setStep('2fa');
            } else {
                const finalRedirect = result.role === 'ADMIN' ? '/admin' : redirect;
                navigate(finalRedirect, { replace: true });
            }
        } else {
            const newAttempts = attempts + 1;
            setAttempts(newAttempts);
            setServerError(result.error);
            if (result.code === 'ACCOUNT_LOCKED') {
                setLockoutUntil(Date.now() + 15 * 60 * 1000);
                setCountdown(15 * 60);
            } else if (newAttempts >= MAX_ATTEMPTS) {
                setLockoutUntil(Date.now() + LOCKOUT_SECONDS * 1000);
                setCountdown(LOCKOUT_SECONDS);
            }
        }
        setIsLoading(false);
    };

    const handleVerify2Fa = async (e) => {
        e.preventDefault();
        if (!otpCode || otpCode.length !== 6) {
            setServerError('Vui lòng nhập đủ 6 số OTP');
            return;
        }
        setIsLoading(true);
        setServerError('');
        const result = await verify2Fa({ tempToken, code: otpCode });
        if (result.success) {
            const finalRedirect = result.role === 'ADMIN' ? '/admin' : redirect;
            navigate(finalRedirect, { replace: true });
        } else {
            setServerError(result.error);
        }
        setIsLoading(false);
    };

    return (
        <div className="min-h-screen bg-[var(--mist)] grid grid-cols-1 lg:grid-cols-12 overflow-hidden pt-20 lg:pt-0">
            
            {/* LEFT SIDE: Luxury Lookbook Banner with Ken Burns Effect */}
            <div className="hidden lg:block lg:col-span-7 relative bg-[var(--noir)] overflow-hidden">
                <img
                    src="/images/a1-1.webp"
                    alt="Renbop Bridal Atelier"
                    className="w-full h-full object-cover opacity-60 grayscale hover:grayscale-0 transition-all duration-[4s] ease-out scale-105 hover:scale-100"
                    style={{ animation: 'kenBurns 30s infinite alternate' }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[var(--noir)] via-[var(--noir)]/40 to-transparent" />
                
                {/* Brand Philosophy Overlay */}
                <div className="absolute bottom-20 left-16 right-16 text-white space-y-6">
                    <span className="font-sans text-[10px] tracking-[0.3em] uppercase text-[var(--gold-ink)] block font-bold">
                        Renbop Bridal — Haute Couture
                    </span>
                    <blockquote className="font-serif text-3xl italic leading-relaxed text-[var(--silk)]/90 max-w-lg">
                        "Mỗi chiếc váy cưới là hiện thân của một câu chuyện tình yêu duy nhất, được thêu tay dành riêng cho ngày trọng đại của cuộc đời bạn."
                    </blockquote>
                    <div className="w-16 h-px bg-[var(--gold)]/30" />
                    <p className="font-sans text-xs tracking-wider text-[var(--silk)]/40">Est. 2010 — Hà Nội, Việt Nam</p>
                </div>
            </div>

            {/* RIGHT SIDE: Elegant Form Interface */}
            <div className="col-span-1 lg:col-span-5 flex flex-col justify-between p-8 md:p-16 relative bg-[var(--mist)]">
                {/* Background glow blobs */}
                <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full bg-[var(--gold)]/5 blur-3xl pointer-events-none" />
                <div className="absolute -bottom-20 -left-20 w-80 h-80 rounded-full bg-[var(--gold)]/5 blur-3xl pointer-events-none" />
                
                {/* Back to Home Link */}
                <div className="self-start relative z-10">
                    <Link to="/" className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-[var(--forest)]/50 hover:text-[var(--gold)] transition-colors">
                        <ArrowLeft size={12} /> Trang chủ
                    </Link>
                </div>

                {/* Main Content Container */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                    className="my-auto max-w-sm w-full mx-auto space-y-10 relative z-10"
                >
                    {/* Header */}
                    <div>
                        <span className="font-sans text-[9px] font-bold tracking-[0.25em] text-[var(--gold-ink)] uppercase block mb-3">
                            Thành Viên Độc Quyền
                        </span>
                        <h2 className="font-serif text-3xl md:text-4xl text-[var(--forest)] leading-tight italic">
                            {step === '2fa' ? 'Xác thực bảo mật' : 'Đăng Nhập'}
                        </h2>
                        <div className="w-10 h-px bg-[var(--gold)]/30 mt-3" />
                        <p className="text-xs text-[var(--forest)]/50 font-sans mt-3">
                            {step === '2fa' ? 'Mã xác minh hai lớp' : 'Vui lòng truy cập tài khoản atelier của bạn'}
                        </p>
                    </div>

                    {/* Lockout Warning */}
                    {isLocked && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="p-4 rounded-sm bg-red-50 border-l-2 border-red-500 flex items-start gap-3"
                        >
                            <AlertCircle size={16} className="text-red-500 mt-0.5 flex-shrink-0" />
                            <div>
                                <p className="text-xs font-bold text-red-800 uppercase tracking-wider">Tài khoản tạm khóa</p>
                                <p className="text-xs text-red-600 mt-1">
                                    Quá nhiều lần đăng nhập sai. Vui lòng thử lại sau <span className="font-bold">{countdown}s</span>
                                </p>
                            </div>
                        </motion.div>
                    )}

                    {/* Server Error Message */}
                    {serverError && !isLocked && (
                        <motion.div
                            initial={{ opacity: 0, x: -5 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="p-3.5 rounded-sm bg-red-50 border-l-2 border-red-500 flex items-center gap-2.5"
                        >
                            <AlertCircle size={15} className="text-red-500 flex-shrink-0" />
                            <p className="text-xs text-red-600 font-medium">{serverError}</p>
                        </motion.div>
                    )}

                    {/* Switchable steps */}
                    <AnimatePresence mode="wait">
                        {step === 'login' ? (
                            <motion.form
                                key="login-step"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                onSubmit={handleSubmit}
                                noValidate
                                className="space-y-6"
                            >
                                {/* Email field */}
                                <div className="space-y-2">
                                    <label className="block text-[10px] font-sans font-bold tracking-widest uppercase text-[var(--forest)]/60">
                                        Email Đăng Ký
                                    </label>
                                    <div className="relative border-b border-[var(--gold)]/30 focus-within:border-[var(--gold)] transition-colors py-2 flex items-center">
                                        <Mail size={14} className="text-[var(--forest)]/30 mr-3" />
                                        <input
                                            type="email"
                                            id="login-email"
                                            autoComplete="email"
                                            value={form.email}
                                            onChange={(e) => {
                                                setForm({ ...form, email: e.target.value });
                                                setErrors({ ...errors, email: '' });
                                                setServerError('');
                                            }}
                                            disabled={isLocked}
                                            placeholder="your@email.com"
                                            className="w-full bg-transparent text-sm font-sans text-[var(--forest)] outline-none placeholder-[var(--forest)]/20"
                                        />
                                    </div>
                                    {errors.email && <p className="text-[10px] text-red-500 font-medium">{errors.email}</p>}
                                </div>

                                {/* Password field */}
                                <div className="space-y-2">
                                    <label className="block text-[10px] font-sans font-bold tracking-widest uppercase text-[var(--forest)]/60">
                                        Mật Khẩu
                                    </label>
                                    <div className="relative border-b border-[var(--gold)]/30 focus-within:border-[var(--gold)] transition-colors py-2 flex items-center">
                                        <Lock size={14} className="text-[var(--forest)]/30 mr-3" />
                                        <input
                                            type={showPassword ? 'text' : 'password'}
                                            id="login-password"
                                            autoComplete="current-password"
                                            value={form.password}
                                            onChange={(e) => {
                                                setForm({ ...form, password: e.target.value });
                                                setErrors({ ...errors, password: '' });
                                                setServerError('');
                                            }}
                                            disabled={isLocked}
                                            placeholder="••••••••"
                                            className="w-full bg-transparent text-sm font-sans text-[var(--forest)] outline-none placeholder-[var(--forest)]/20"
                                        />
                                        <button 
                                            type="button" 
                                            tabIndex={-1} aria-label="Hiện hoặc ẩn mật khẩu" 
                                            onClick={() => setShowPassword(!showPassword)} 
                                            className="text-[var(--forest)]/30 hover:text-[var(--gold)] transition-colors ml-2"
                                        >
                                            {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                                        </button>
                                    </div>
                                    {errors.password && <p className="text-[10px] text-red-500 font-medium">{errors.password}</p>}
                                    {attempts > 0 && !isLocked && (
                                        <p className="text-[10px] text-amber-600 font-medium">Lần thử sai: {attempts}/{MAX_ATTEMPTS}</p>
                                    )}
                                    <div className="flex justify-end pt-1">
                                        <Link 
                                            to="/forgot-password" 
                                            className="text-[10px] font-sans font-bold text-[var(--gold-ink)] hover:underline uppercase tracking-wider"
                                        >
                                            Quên mật khẩu?
                                        </Link>
                                    </div>
                                </div>

                                {/* Submit button */}
                                <button
                                    type="submit"
                                    id="login-submit"
                                    disabled={isLoading || isLocked}
                                    className="w-full btn-primary py-4 uppercase tracking-[0.25em] text-[11px] font-bold text-white disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    {isLoading ? (
                                        <><Loader2 size={12} className="animate-spin" />ĐANG XỬ LÝ...</>
                                    ) : (
                                        'ĐĂNG NHẬP'
                                    )}
                                </button>
                            </motion.form>
                        ) : (
                            <motion.form
                                key="2fa-step"
                                initial={{ opacity: 0, x: 15 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -15 }}
                                onSubmit={handleVerify2Fa}
                                className="space-y-6"
                            >
                                <div className="text-center py-2 space-y-4">
                                    <div className="w-12 h-12 bg-[var(--gold)]/10 rounded-full flex items-center justify-center mx-auto border border-[var(--gold)]/20">
                                        <ShieldCheck size={20} className="text-[var(--gold-ink)]" />
                                    </div>
                                    <p className="text-xs text-[var(--forest)]/60 font-sans leading-relaxed">
                                        Mã xác thực OTP gồm 6 chữ số đã được gửi đến hòm thư của bạn. Vui lòng nhập mã để hoàn tất đăng nhập.
                                    </p>
                                </div>

                                <div className="space-y-2">
                                    <label className="block text-[10px] font-sans font-bold tracking-widest uppercase text-[var(--forest)]/60 text-center">
                                        Mã Xác Nhận OTP
                                    </label>
                                    <input
                                        type="text"
                                        id="otp-code"
                                        maxLength={6}
                                        value={otpCode}
                                        onChange={(e) => {
                                            setOtpCode(e.target.value.replace(/\D/g, ''));
                                            setServerError('');
                                        }}
                                        placeholder="000000"
                                        autoFocus
                                        className="w-full py-3 text-center text-2xl font-serif tracking-[0.4em] bg-white border border-[var(--gold)]/25 focus:border-[var(--gold)] focus:ring-1 focus:ring-[var(--gold)] outline-none text-[var(--forest)] rounded-sm"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    id="otp-submit"
                                    disabled={isLoading || otpCode.length !== 6}
                                    className="w-full btn-primary py-4 uppercase tracking-[0.25em] text-[11px] font-bold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    {isLoading ? (
                                        <><Loader2 size={12} className="animate-spin" />ĐANG XÁC THỰC...</>
                                    ) : (
                                        'XÁC NHẬN MÃ'
                                    )}
                                </button>

                                <button 
                                    type="button" 
                                    onClick={() => {
                                        setStep('login');
                                        setServerError('');
                                        setOtpCode('');
                                    }} 
                                    className="w-full text-xs text-[var(--forest)]/40 hover:text-[var(--gold)] transition-colors text-center"
                                >
                                    ← Quay lại bước đăng nhập
                                </button>
                            </motion.form>
                        )}
                    </AnimatePresence>

                    {/* Redirection / Register CTA */}
                    {step === 'login' && (
                        <div className="space-y-4 pt-4 border-t border-[var(--gold)]/15">
                            <p className="text-center text-xs font-sans text-[var(--forest)]/50">
                                Bạn chưa có tài khoản?{' '}
                                <Link 
                                    to="/register" 
                                    className="text-[var(--gold-ink)] font-bold hover:underline underline-offset-2 ml-1"
                                >
                                    Đăng ký ngay
                                </Link>
                            </p>
                        </div>
                    )}
                </motion.div>

                {/* Footer brand stamp */}
                <p className="text-center text-[10px] text-[var(--forest)]/30 font-sans tracking-wide relative z-10">
                    &copy; 2026 Renbop Bridal. All rights reserved.
                </p>
            </div>
        </div>
    );
};

export default Login;
