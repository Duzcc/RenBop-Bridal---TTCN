import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, AlertCircle, Loader2, ShieldCheck, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { apiClient } from '../utils/apiClient';

const ForgotPassword = () => {
    const navigate = useNavigate();
    const [step, setStep] = useState('email'); // 'email' | 'reset' | 'success'
    const [email, setEmail] = useState('');
    const [otpCode, setOtpCode] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    
    const [isLoading, setIsLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const [serverError, setServerError] = useState('');

    const handleSendCode = async (e) => {
        e.preventDefault();
        if (!email) {
            setErrors({ email: 'Vui lòng nhập email đăng ký' });
            return;
        }
        if (!/\S+@\S+\.\S+/.test(email)) {
            setErrors({ email: 'Email không đúng định dạng' });
            return;
        }

        setIsLoading(true);
        setServerError('');
        setErrors({});

        try {
            const res = await apiClient('/auth/forgot-password', {
                method: 'POST',
                body: JSON.stringify({ email })
            });
            if (res.success) {
                setStep('reset');
            } else {
                setServerError(res.message || 'Gửi yêu cầu thất bại. Vui lòng kiểm tra lại email.');
            }
        } catch (err) {
            console.error('Lỗi gửi OTP quên mật khẩu:', err);
            setServerError(err.message || 'Có lỗi xảy ra. Vui lòng thử lại.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        const errs = {};
        if (!otpCode || otpCode.length !== 6) errs.otpCode = 'Mã OTP phải có đúng 6 chữ số';
        if (!newPassword || newPassword.length < 6) errs.newPassword = 'Mật khẩu phải từ 6 ký tự trở lên';
        if (newPassword !== confirmPassword) errs.confirmPassword = 'Mật khẩu xác nhận không khớp';

        if (Object.keys(errs).length > 0) {
            setErrors(errs);
            return;
        }

        setIsLoading(true);
        setServerError('');
        setErrors({});

        try {
            const res = await apiClient('/auth/reset-password', {
                method: 'POST',
                body: JSON.stringify({
                    token: otpCode,
                    newPassword
                })
            });
            if (res.success) {
                setStep('success');
            } else {
                setServerError(res.message || 'Xác thực mã OTP hoặc đặt lại mật khẩu thất bại.');
            }
        } catch (err) {
            console.error('Lỗi khôi phục mật khẩu:', err);
            setServerError(err.message || 'Mã xác thực không đúng hoặc đã hết hạn.');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (step === 'success') {
            const timer = setTimeout(() => {
                navigate('/login');
            }, 3500);
            return () => clearTimeout(timer);
        }
    }, [step, navigate]);

    return (
        <div className="min-h-screen bg-blush flex items-center justify-center py-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
            {/* Soft luxury background blobs */}
            <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-[#f5ebe6]/60 rounded-full blur-[120px] pointer-events-none" />
            <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-[#faf0eb]/60 rounded-full blur-[120px] pointer-events-none" />

            <div className="max-w-md w-full space-y-8 relative z-10">
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                    className="bg-white/80 backdrop-blur-lg border border-[var(--gold)]/10 p-8 md:p-10 shadow-2xl rounded-sm space-y-6"
                >
                    {/* Header stamp */}
                    <div className="text-center">
                        <Link to="/" className="inline-block font-serif text-2xl tracking-[0.2em] text-[var(--forest)] uppercase font-semibold hover:text-[var(--gold)] transition-colors duration-300">
                            Renbop
                        </Link>
                        <p className="font-sans text-[8px] font-bold text-[var(--gold)] tracking-[0.3em] uppercase mt-1">Atelier Bridal</p>
                    </div>

                    <div className="text-center">
                        <h2 className="font-serif text-xl md:text-2xl text-[var(--forest)] font-light italic">
                            {step === 'email' && 'Khôi Phục Mật Khẩu'}
                            {step === 'reset' && 'Xác Thực OTP'}
                            {step === 'success' && 'Hoàn Tất Đổi Mật Khẩu'}
                        </h2>
                        <p className="text-xs text-[var(--forest)]/50 font-sans mt-2 leading-relaxed">
                            {step === 'email' && 'Nhập email đã đăng ký tài khoản của bạn tại Renbop Bridal.'}
                            {step === 'reset' && `Mã OTP đã được gửi đến email: ${email}`}
                            {step === 'success' && 'Mật khẩu của bạn đã được cập nhật thành công.'}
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
                        {step === 'email' && (
                            <motion.form
                                key="email-step"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                onSubmit={handleSendCode}
                                className="space-y-6"
                            >
                                <div className="space-y-2">
                                    <label className="block text-[10px] font-sans font-bold tracking-widest uppercase text-[var(--forest)]/60">
                                        Email Tài Khoản
                                    </label>
                                    <div className="relative border-b border-[var(--gold)]/30 focus-within:border-[var(--gold)] transition-colors py-2 flex items-center">
                                        <Mail size={14} className="text-[var(--forest)]/30 mr-3" />
                                        <input
                                            type="email"
                                            required
                                            value={email}
                                            onChange={(e) => {
                                                setEmail(e.target.value);
                                                setErrors({});
                                                setServerError('');
                                            }}
                                            placeholder="your@email.com"
                                            className="w-full bg-transparent text-sm font-sans text-[var(--forest)] outline-none placeholder-[var(--forest)]/20"
                                        />
                                    </div>
                                    {errors.email && <p className="text-[10px] text-red-500 font-medium">{errors.email}</p>}
                                </div>

                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="w-full btn-primary py-4 uppercase tracking-[0.25em] text-[11px] font-bold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    {isLoading ? (
                                        <><Loader2 size={12} className="animate-spin" />ĐANG GỬI MÃ...</>
                                    ) : (
                                        'GỬI MÃ XÁC THỰC'
                                    )}
                                </button>

                                <div className="text-center pt-2">
                                    <Link to="/login" className="inline-flex items-center gap-1.5 text-xs text-[var(--forest)]/40 hover:text-[var(--gold)] transition-colors">
                                        <ArrowLeft size={12} /> Quay lại đăng nhập
                                    </Link>
                                </div>
                            </motion.form>
                        )}

                        {step === 'reset' && (
                            <motion.form
                                key="reset-step"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                onSubmit={handleResetPassword}
                                className="space-y-5"
                            >
                                <div className="space-y-2">
                                    <label className="block text-[10px] font-sans font-bold tracking-widest uppercase text-[var(--forest)]/60 text-center">
                                        Nhập Mã OTP (6 số)
                                    </label>
                                    <div className="relative border-b border-[var(--gold)]/30 focus-within:border-[var(--gold)] transition-colors py-2 flex justify-center">
                                        <ShieldCheck size={14} className="absolute left-0 top-1/2 -translate-y-1/2 text-[var(--forest)]/30" />
                                        <input
                                            type="text"
                                            required
                                            maxLength={6}
                                            value={otpCode}
                                            onChange={(e) => {
                                                setOtpCode(e.target.value.replace(/\D/g, ''));
                                                setErrors({ ...errors, otpCode: '' });
                                                setServerError('');
                                            }}
                                            placeholder="123456"
                                            className="bg-transparent text-lg font-mono font-bold tracking-[0.5em] text-center w-40 outline-none text-[var(--forest)] placeholder-[var(--forest)]/15"
                                        />
                                    </div>
                                    {errors.otpCode && <p className="text-[10px] text-red-500 font-medium text-center">{errors.otpCode}</p>}
                                </div>

                                <div className="space-y-2">
                                    <label className="block text-[10px] font-sans font-bold tracking-widest uppercase text-[var(--forest)]/60">
                                        Mật Khẩu Mới
                                    </label>
                                    <div className="relative border-b border-[var(--gold)]/30 focus-within:border-[var(--gold)] transition-colors py-2 flex items-center">
                                        <Lock size={14} className="text-[var(--forest)]/30 mr-3" />
                                        <input
                                            type="password"
                                            required
                                            value={newPassword}
                                            onChange={(e) => {
                                                setNewPassword(e.target.value);
                                                setErrors({ ...errors, newPassword: '' });
                                                setServerError('');
                                            }}
                                            placeholder="••••••••"
                                            className="w-full bg-transparent text-sm font-sans text-[var(--forest)] outline-none placeholder-[var(--forest)]/20"
                                        />
                                    </div>
                                    {errors.newPassword && <p className="text-[10px] text-red-500 font-medium">{errors.newPassword}</p>}
                                </div>

                                <div className="space-y-2">
                                    <label className="block text-[10px] font-sans font-bold tracking-widest uppercase text-[var(--forest)]/60">
                                        Xác Nhận Mật Khẩu
                                    </label>
                                    <div className="relative border-b border-[var(--gold)]/30 focus-within:border-[var(--gold)] transition-colors py-2 flex items-center">
                                        <Lock size={14} className="text-[var(--forest)]/30 mr-3" />
                                        <input
                                            type="password"
                                            required
                                            value={confirmPassword}
                                            onChange={(e) => {
                                                setConfirmPassword(e.target.value);
                                                setErrors({ ...errors, confirmPassword: '' });
                                                setServerError('');
                                            }}
                                            placeholder="••••••••"
                                            className="w-full bg-transparent text-sm font-sans text-[var(--forest)] outline-none placeholder-[var(--forest)]/20"
                                        />
                                    </div>
                                    {errors.confirmPassword && <p className="text-[10px] text-red-500 font-medium">{errors.confirmPassword}</p>}
                                </div>

                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="w-full btn-primary py-4 uppercase tracking-[0.25em] text-[11px] font-bold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    {isLoading ? (
                                        <><Loader2 size={12} className="animate-spin" />ĐANG XÁC THỰC...</>
                                    ) : (
                                        'ĐẶT LẠI MẬT KHẨU'
                                    )}
                                </button>

                                <button 
                                    type="button" 
                                    onClick={() => {
                                        setStep('email');
                                        setServerError('');
                                        setOtpCode('');
                                    }} 
                                    className="w-full text-xs text-[var(--forest)]/40 hover:text-[var(--gold)] transition-colors text-center"
                                >
                                    ← Quay lại nhập email
                                </button>
                            </motion.form>
                        )}

                        {step === 'success' && (
                            <motion.div
                                key="success-step"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="text-center py-6 space-y-4"
                            >
                                <div className="w-16 h-16 bg-emerald-50 border border-emerald-200 rounded-full flex items-center justify-center mx-auto text-emerald-500">
                                    <CheckCircle2 size={32} />
                                </div>
                                <p className="text-xs text-[var(--forest)]/70 leading-relaxed max-w-xs mx-auto">
                                    Mật khẩu của bạn đã được cập nhật thành công. Đang chuyển hướng bạn quay lại trang đăng nhập...
                                </p>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>
            </div>
        </div>
    );
};

export default ForgotPassword;
