import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, User, AlertCircle, Loader2, CheckCircle2, ArrowLeft, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { getPasswordStrength, validatePassword } from '../utils/authUtils';

const Register = () => {
    const { register, verify2Fa, isAuthenticated } = useAuth();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
    });
    const [errors, setErrors] = useState({});
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [serverError, setServerError] = useState('');
    const [pwStrength, setPwStrength] = useState({ score: 0, label: '', color: '' });
    const [pwErrors, setPwErrors] = useState([]);

    // OTP verification states
    const [step, setStep] = useState('register'); // 'register' | 'verify'
    const [tempToken, setTempToken] = useState('');
    const [otpCode, setOtpCode] = useState('');

    useEffect(() => {
        if (isAuthenticated) navigate('/', { replace: true });
    }, [isAuthenticated, navigate]);

    // Update password strength
    useEffect(() => {
        setPwStrength(getPasswordStrength(form.password));
        setPwErrors(form.password ? validatePassword(form.password) : []);
    }, [form.password]);

    const validate = () => {
        const errs = {};
        if (!form.name || form.name.trim().length < 2) errs.name = 'Họ tên phải có ít nhất 2 ký tự';
        if (!form.email) errs.email = 'Vui lòng nhập email';
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Email không hợp lệ';
        if (!form.password) errs.password = 'Vui lòng nhập mật khẩu';
        else if (validatePassword(form.password).length > 0) errs.password = 'Mật khẩu chưa đủ mạnh';
        if (!form.confirmPassword) errs.confirmPassword = 'Vui lòng xác nhận mật khẩu';
        else if (form.password !== form.confirmPassword) errs.confirmPassword = 'Mật khẩu không khớp';
        setErrors(errs);
        return Object.keys(errs).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate()) return;
        setIsLoading(true);
        setServerError('');
        const result = await register(form);
        if (result.success) {
            if (result.requires2Fa) {
                setTempToken(result.tempToken);
                setStep('verify');
            } else {
                navigate('/', { replace: true });
            }
        } else {
            setServerError(result.error);
        }
        setIsLoading(false);
    };

    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        if (!otpCode || otpCode.length !== 6) {
            setServerError('Vui lòng nhập đủ 6 số OTP');
            return;
        }
        setIsLoading(true);
        setServerError('');
        const result = await verify2Fa({ tempToken, code: otpCode });
        if (result.success) {
            navigate('/', { replace: true });
        } else {
            setServerError(result.error);
        }
        setIsLoading(false);
    };

    const strengthSegments = 5;
    const filledSegments = pwStrength.score;

    const requirements = [
        { label: 'Ít nhất 8 ký tự', met: form.password.length >= 8 },
        { label: 'Chữ hoa và thường', met: /[A-Z]/.test(form.password) && /[a-z]/.test(form.password) },
        { label: 'Có chữ số', met: /[0-9]/.test(form.password) },
        { label: 'Ký tự đặc biệt', met: /[^A-Za-z0-9]/.test(form.password) },
    ];

    return (
        <div className="min-h-screen bg-[var(--mist)] grid grid-cols-1 lg:grid-cols-12 overflow-hidden pt-20 lg:pt-0">
            
            {/* LEFT SIDE: Luxury Lookbook Banner with Ken Burns Effect */}
            <div className="hidden lg:block lg:col-span-7 relative bg-[var(--noir)] overflow-hidden">
                <img
                    src="/images/a2.webp"
                    alt="Renbop Bridal Atelier Couture"
                    className="w-full h-full object-cover opacity-60 grayscale hover:grayscale-0 transition-all duration-[4s] ease-out scale-105 hover:scale-100"
                    style={{ animation: 'kenBurns 30s infinite alternate' }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[var(--noir)] via-[var(--noir)]/40 to-transparent" />
                
                {/* Brand Philosophy Overlay */}
                <div className="absolute bottom-20 left-16 right-16 text-white space-y-6">
                    <span className="font-sans text-[10px] tracking-[0.3em] uppercase text-[var(--gold)] block font-bold">
                        Renbop Bridal — Atelier of Dreams
                    </span>
                    <blockquote className="font-serif text-3xl italic leading-relaxed text-[var(--silk)]/90 max-w-lg">
                        "Nơi giấc mơ kiều diễm của mỗi nàng dâu được dệt thành hiện thực bởi bàn tay tài hoa của những nghệ nhân chế tác thủ công."
                    </blockquote>
                    <div className="w-16 h-px bg-[var(--gold)]/30" />
                    <p className="font-sans text-xs tracking-wider text-[var(--silk)]/40">Est. 2010 — Hà Nội, Việt Nam</p>
                </div>
            </div>

            {/* RIGHT SIDE: Elegant Registration Form */}
            <div className="col-span-1 lg:col-span-5 flex flex-col justify-between p-8 md:p-12 relative overflow-y-auto bg-[var(--mist)]">
                {/* Background glow blobs */}
                <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full bg-[var(--gold)]/5 blur-3xl pointer-events-none" />
                <div className="absolute -bottom-20 -left-20 w-80 h-80 rounded-full bg-[var(--gold)]/5 blur-3xl pointer-events-none" />

                {/* Back to Home Link */}
                <div className="self-start relative z-10">
                    <Link to="/" className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-[var(--forest)]/50 hover:text-[var(--gold)] transition-colors">
                        <ArrowLeft size={12} /> Trang chủ
                    </Link>
                </div>

                {/* Registration Container */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                    className="my-auto max-w-sm w-full mx-auto space-y-8 relative z-10"
                >
                    {/* Header */}
                    <div>
                        <span className="font-sans text-[9px] font-bold tracking-[0.25em] text-[var(--gold)] uppercase block mb-3">
                            {step === 'verify' ? 'Kích hoạt tài khoản' : 'Tham Gia Cùng Chúng Tôi'}
                        </span>
                        <h2 className="font-serif text-3xl text-[var(--forest)] leading-tight italic">
                            {step === 'verify' ? 'Xác Thực Email' : 'Tạo Tài Khoản'}
                        </h2>
                        <div className="w-10 h-px bg-[var(--gold)]/30 mt-3" />
                        <p className="text-xs text-[var(--forest)]/50 font-sans mt-3">
                            {step === 'verify' 
                                ? 'Chúng tôi đã gửi mã xác thực đến hòm thư của bạn' 
                                : 'Khởi đầu hành trình tìm kiếm chiếc váy cưới trong mơ của riêng bạn'}
                        </p>
                    </div>

                    {/* Server Error Message */}
                    {serverError && (
                        <motion.div
                            initial={{ opacity: 0, x: -5 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="p-3.5 rounded-sm bg-red-50 border-l-2 border-red-500 flex items-center gap-2.5"
                        >
                            <AlertCircle size={15} className="text-red-500 flex-shrink-0" />
                            <p className="text-xs text-red-600 font-medium">{serverError}</p>
                        </motion.div>
                    )}

                    <AnimatePresence mode="wait">
                        {step === 'register' ? (
                            <motion.form 
                                key="register-form"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                onSubmit={handleSubmit} 
                                noValidate 
                                className="space-y-5"
                            >
                                
                                {/* Name Input */}
                                <div className="space-y-1.5">
                                    <label className="block text-[9px] font-sans font-bold tracking-widest uppercase text-[var(--forest)]/60">
                                        Họ và Tên
                                    </label>
                                    <div className="relative border-b border-[var(--gold)]/30 focus-within:border-[var(--gold)] transition-colors py-1.5 flex items-center">
                                        <User size={13} className="text-[var(--forest)]/30 mr-3" />
                                        <input
                                            type="text"
                                            id="register-name"
                                            autoComplete="name"
                                            value={form.name}
                                            onChange={(e) => {
                                                setForm({ ...form, name: e.target.value });
                                                setErrors({ ...errors, name: '' });
                                            }}
                                            placeholder="Nguyễn Thị Lan"
                                            className="w-full bg-transparent text-sm font-sans text-[var(--forest)] outline-none placeholder-[var(--forest)]/20"
                                        />
                                    </div>
                                    {errors.name && <p className="text-[10px] text-red-500 font-medium">{errors.name}</p>}
                                </div>

                                {/* Email Input */}
                                <div className="space-y-1.5">
                                    <label className="block text-[9px] font-sans font-bold tracking-widest uppercase text-[var(--forest)]/60">
                                        Địa chỉ Email
                                    </label>
                                    <div className="relative border-b border-[var(--gold)]/30 focus-within:border-[var(--gold)] transition-colors py-1.5 flex items-center">
                                        <Mail size={13} className="text-[var(--forest)]/30 mr-3" />
                                        <input
                                            type="email"
                                            id="register-email"
                                            autoComplete="email"
                                            value={form.email}
                                            onChange={(e) => {
                                                setForm({ ...form, email: e.target.value });
                                                setErrors({ ...errors, email: '' });
                                                setServerError('');
                                            }}
                                            placeholder="your@email.com"
                                            className="w-full bg-transparent text-sm font-sans text-[var(--forest)] outline-none placeholder-[var(--forest)]/20"
                                        />
                                    </div>
                                    {errors.email && <p className="text-[10px] text-red-500 font-medium">{errors.email}</p>}
                                </div>

                                {/* Password Input */}
                                <div className="space-y-1.5">
                                    <label className="block text-[9px] font-sans font-bold tracking-widest uppercase text-[var(--forest)]/60">
                                        Mật Khẩu
                                    </label>
                                    <div className="relative border-b border-[var(--gold)]/30 focus-within:border-[var(--gold)] transition-colors py-1.5 flex items-center">
                                        <Lock size={13} className="text-[var(--forest)]/30 mr-3" />
                                        <input
                                            type={showPassword ? 'text' : 'password'}
                                            id="register-password"
                                            autoComplete="new-password"
                                            value={form.password}
                                            onChange={(e) => {
                                                setForm({ ...form, password: e.target.value });
                                                setErrors({ ...errors, password: '' });
                                            }}
                                            placeholder="••••••••"
                                            className="w-full bg-transparent text-sm font-sans text-[var(--forest)] outline-none placeholder-[var(--forest)]/20"
                                        />
                                        <button 
                                            type="button" 
                                            tabIndex={-1} 
                                            onClick={() => setShowPassword(!showPassword)} 
                                            className="text-[var(--forest)]/30 hover:text-[var(--gold)] transition-colors ml-2"
                                        >
                                            {showPassword ? <EyeOff size={13} /> : <Eye size={13} />}
                                        </button>
                                    </div>

                                    {/* Password strength indicator */}
                                    {form.password && (
                                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-2 space-y-2">
                                            <div className="flex items-center gap-1">
                                                {Array.from({ length: strengthSegments }).map((_, i) => (
                                                    <div
                                                        key={i}
                                                        className="flex-1 h-1 transition-all duration-300 rounded-full"
                                                        style={{
                                                            backgroundColor: i < filledSegments ? pwStrength.color : 'rgba(13,31,26,0.06)',
                                                        }}
                                                    />
                                                ))}
                                                {pwStrength.label && (
                                                    <span className="text-[9px] font-bold ml-1 uppercase" style={{ color: pwStrength.color }}>
                                                        {pwStrength.label}
                                                    </span>
                                                )}
                                            </div>
                                            
                                            {/* Security requirements checklist */}
                                            <div className="grid grid-cols-2 gap-1 bg-[var(--gold)]/5 p-2 border border-[var(--gold)]/15 rounded-sm">
                                                {requirements.map((req) => (
                                                    <div key={req.label} className="flex items-center gap-1">
                                                        <CheckCircle2
                                                            size={10}
                                                            className={req.met ? 'text-emerald-600 animate-bounce' : 'text-[var(--forest)]/20'}
                                                        />
                                                        <span className={`text-[9px] ${req.met ? 'text-emerald-800 font-semibold' : 'text-[var(--forest)]/40'}`}>
                                                            {req.label}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        </motion.div>
                                    )}
                                    {errors.password && <p className="text-[10px] text-red-500 font-medium">{errors.password}</p>}
                                </div>

                                {/* Confirm Password Input */}
                                <div className="space-y-1.5">
                                    <label className="block text-[9px] font-sans font-bold tracking-widest uppercase text-[var(--forest)]/60">
                                        Xác Nhận Mật Khẩu
                                    </label>
                                    <div className="relative border-b border-[var(--gold)]/30 focus-within:border-[var(--gold)] transition-colors py-1.5 flex items-center">
                                        <Lock size={13} className="text-[var(--forest)]/30 mr-3" />
                                        <input
                                            type={showConfirm ? 'text' : 'password'}
                                            id="register-confirm-password"
                                            autoComplete="new-password"
                                            value={form.confirmPassword}
                                            onChange={(e) => {
                                                setForm({ ...form, confirmPassword: e.target.value });
                                                setErrors({ ...errors, confirmPassword: '' });
                                            }}
                                            placeholder="••••••••"
                                            className="w-full bg-transparent text-sm font-sans text-[var(--forest)] outline-none placeholder-[var(--forest)]/20"
                                        />
                                        <button 
                                            type="button" 
                                            tabIndex={-1} 
                                            onClick={() => setShowConfirm(!showConfirm)} 
                                            className="text-[var(--forest)]/30 hover:text-[var(--gold)] transition-colors ml-2"
                                        >
                                            {showConfirm ? <EyeOff size={13} /> : <Eye size={13} />}
                                        </button>
                                    </div>
                                    {errors.confirmPassword && <p className="text-[10px] text-red-500 font-medium">{errors.confirmPassword}</p>}
                                    {form.confirmPassword && form.password === form.confirmPassword && !errors.confirmPassword && (
                                        <p className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1 mt-1 animate-pulse">
                                            <CheckCircle2 size={10} /> Khớp với mật khẩu trên
                                        </p>
                                    )}
                                </div>

                                {/* Submit Button */}
                                <button
                                    type="submit"
                                    id="register-submit"
                                    disabled={isLoading}
                                    className="w-full btn-primary py-4 uppercase tracking-[0.25em] text-[11px] font-bold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-3"
                                >
                                    {isLoading ? (
                                        <><Loader2 size={12} className="animate-spin" />ĐANG ĐĂNG KÝ...</>
                                    ) : (
                                        'ĐĂNG KÝ TÀI KHOẢN'
                                    )}
                                </button>
                            </motion.form>
                        ) : (
                            <motion.form
                                key="verify-form"
                                initial={{ opacity: 0, x: 15 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -15 }}
                                onSubmit={handleVerifyOtp}
                                className="space-y-6"
                            >
                                <div className="text-center py-2 space-y-4">
                                    <div className="w-12 h-12 bg-[var(--gold)]/10 rounded-full flex items-center justify-center mx-auto border border-[var(--gold)]/20">
                                        <ShieldCheck size={20} className="text-[var(--gold)]" />
                                    </div>
                                    <p className="text-xs text-[var(--forest)]/60 font-sans leading-relaxed">
                                        Mã xác thực OTP gồm 6 chữ số đã được gửi đến hòm thư <strong>{form.email}</strong>. Vui lòng nhập mã để kích hoạt tài khoản.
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
                                        setStep('register');
                                        setServerError('');
                                        setOtpCode('');
                                    }} 
                                    className="w-full text-xs text-[var(--forest)]/40 hover:text-[var(--gold)] transition-colors text-center"
                                >
                                    ← Quay lại bước đăng ký
                                </button>
                            </motion.form>
                        )}
                    </AnimatePresence>

                    {/* Redirection / Login CTA */}
                    {step === 'register' && (
                        <div className="space-y-4 pt-4 border-t border-[var(--gold)]/15">
                            <p className="text-center text-xs font-sans text-[var(--forest)]/50">
                                Bạn đã có tài khoản?{' '}
                                <Link 
                                    to="/login" 
                                    className="text-[var(--gold)] font-bold hover:underline underline-offset-2 ml-1"
                                >
                                    Đăng nhập
                                </Link>
                            </p>
                        </div>
                    )}
                </motion.div>

                {/* Footer brand stamp */}
                <p className="text-center text-[10px] text-[var(--forest)]/30 font-sans tracking-wide pt-4 relative z-10">
                    &copy; 2026 Renbop Bridal. All rights reserved.
                </p>
            </div>
        </div>
    );
};

export default Register;
