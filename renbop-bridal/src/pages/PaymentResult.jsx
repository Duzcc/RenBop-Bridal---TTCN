import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { CheckCircle2, XCircle, ArrowRight, ShoppingBag, Home, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../context/CartContext';

/* ── Particle animation ─────────────────────────────────────── */
const Confetti = () => {
    const particles = Array.from({ length: 25 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        delay: Math.random() * 0.8,
        duration: 1.5 + Math.random() * 1,
        size: 3 + Math.random() * 5,
        color: i % 3 === 0 ? 'var(--gold)' : i % 3 === 1 ? 'var(--gold-light)' : 'rgba(191, 160, 108, 0.6)',
    }));
    return (
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-15">
            {particles.map(p => (
                <motion.div
                    key={p.id}
                    className="absolute rounded-sm"
                    style={{
                        left: `${p.x}%`,
                        top: '-10px',
                        width: p.size,
                        height: p.size,
                        backgroundColor: p.color,
                        opacity: 0,
                    }}
                    animate={{
                        y: ['0px', '110vh'],
                        opacity: [0, 1, 1, 0],
                        rotate: [0, 360 * (Math.random() > 0.5 ? 1 : -1)],
                        x: [`0px`, `${(Math.random() - 0.5) * 120}px`],
                    }}
                    transition={{
                        duration: p.duration + 1.5,
                        delay: p.delay,
                        ease: 'easeIn',
                    }}
                />
            ))}
        </div>
    );
};

const PaymentResult = () => {
    const [searchParams] = useSearchParams();
    const [status, setStatus] = useState('loading');
    const { clearCart } = useCart();

    const success = searchParams.get('success');
    const orderId  = searchParams.get('orderId');

    useEffect(() => {
        const timer = setTimeout(() => {
            if (success === 'true') {
                setStatus('success');
                clearCart();
            } else {
                setStatus('error');
            }
        }, 600);
        return () => clearTimeout(timer);
    }, [success, clearCart]);

    /* ── Loading ── */
    if (status === 'loading') {
        return (
            <div className="min-h-screen bg-[var(--noir)] flex items-center justify-center">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-center gap-6"
                >
                    <div className="w-12 h-12 border-2 border-[var(--gold)] border-t-transparent rounded-full animate-spin" />
                    <span className="font-sans text-[10px] uppercase tracking-[0.3em] text-gold-shimmer">
                        Đang xử lý kết quả thanh toán...
                    </span>
                </motion.div>
            </div>
        );
    }

    const isSuccess = status === 'success';

    return (
        <div className="min-h-screen bg-[var(--mist)] flex flex-col lg:flex-row pt-20">
            {/* ── LEFT: Visual Panel ── */}
            <div className={`w-full lg:w-1/2 relative flex items-center justify-center min-h-[45vh] lg:min-h-screen overflow-hidden border-b lg:border-b-0 lg:border-r border-[var(--gold)]/10 text-white ${
                isSuccess ? 'bg-[var(--noir)]' : 'bg-[#1e0f0f]'
            }`}>
                {/* Background texture */}
                <div className="absolute inset-0 opacity-10 pointer-events-none"
                    style={{
                        backgroundImage: 'radial-gradient(circle at 25% 25%, rgba(191,160,108,0.4) 0%, transparent 50%), radial-gradient(circle at 75% 75%, rgba(191,160,108,0.2) 0%, transparent 60%)',
                    }}
                />

                {/* Decorative rings */}
                {isSuccess && (
                    <>
                        <motion.div
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 0.08 }}
                            transition={{ duration: 1.2, ease: 'easeOut', delay: 0.3 }}
                            className="absolute w-96 h-96 rounded-full border border-[var(--gold)]"
                        />
                        <motion.div
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 0.05 }}
                            transition={{ duration: 1.4, ease: 'easeOut', delay: 0.5 }}
                            className="absolute w-[500px] h-[500px] rounded-full border border-[var(--gold)]"
                        />
                        <Confetti />
                    </>
                )}

                {/* Central icon */}
                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', bounce: 0.3, delay: 0.4 }}
                    className="relative z-10 flex flex-col items-center gap-6"
                >
                    <div className={`w-28 h-28 flex items-center justify-center border rounded-sm shadow-md ${
                        isSuccess ? 'border-[var(--gold)]/30 bg-[var(--gold)]/5' : 'border-red-500/30 bg-red-500/5'
                    }`}>
                        {isSuccess ? (
                            <CheckCircle2 className="text-[var(--gold)]" size={52} strokeWidth={1.5} />
                        ) : (
                            <XCircle className="text-red-400" size={52} strokeWidth={1.5} />
                        )}
                    </div>

                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.7 }}
                        className="text-center px-8"
                    >
                        <span className={`font-sans text-[10px] font-bold tracking-[0.3em] uppercase block mb-2 ${
                            isSuccess ? 'text-gold-shimmer' : 'text-red-400/80 font-bold'
                        }`}>
                            {isSuccess ? 'Giao Dịch Thành Công' : 'Giao Dịch Thất Bại'}
                        </span>
                        <div className="w-8 h-px bg-[var(--gold)]/30 mx-auto my-3" />
                        <p className="font-sans text-xs text-white/30 tracking-widest uppercase">
                            {isSuccess ? 'Renbop Bridal — Atelier' : 'Vui lòng thử lại'}
                        </p>
                    </motion.div>
                </motion.div>

                {/* Bottom watermark */}
                <div className="absolute bottom-8 left-0 right-0 text-center pointer-events-none">
                    <span className="font-serif text-4xl text-white/[0.02] tracking-[0.4em] select-none cinzel font-medium">RENBOP COUTURE</span>
                </div>
            </div>

            {/* ── RIGHT: Content Panel ── */}
            <div className="w-full lg:w-1/2 flex items-center justify-center px-8 lg:px-16 py-16 bg-[var(--mist)]">
                <motion.div
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.6, ease: 'easeOut', delay: 0.3 }}
                    className="w-full max-w-md"
                >
                    {isSuccess ? (
                        <>
                            {/* Success content */}
                            <div className="mb-10">
                                <motion.span
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.5 }}
                                    className="font-sans text-[10px] font-bold tracking-[0.28em] text-[var(--gold)] uppercase block mb-4"
                                >
                                    Đặt Hàng Thành Công
                                </motion.span>
                                <motion.h1
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.6 }}
                                    className="font-serif text-4xl md:text-5xl text-[var(--forest)] leading-tight mb-6 italic"
                                >
                                    Cảm ơn<br />quý khách!
                                </motion.h1>
                                <motion.p
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: 0.7 }}
                                    className="font-sans text-sm text-[var(--forest)]/60 leading-relaxed"
                                >
                                    Đơn hàng{' '}
                                    {orderId && (
                                        <span className="font-bold text-[var(--forest)]">#{orderId}</span>
                                    )}{' '}
                                    của bạn đã được thanh toán thành công qua VNPAY. Chúng tôi đã gửi email xác nhận đầy đủ thông tin đến hộp thư của bạn.
                                </motion.p>
                            </div>

                            {/* Order details mini card styled like a royal wax letter */}
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.8 }}
                                className="mb-10 p-6 bg-[var(--silk)] border border-[var(--gold)]/20 shadow-[0_12px_32px_rgba(13,31,26,0.02)] rounded-sm"
                            >
                                <div className="flex items-center gap-3 mb-4">
                                    <Sparkles size={14} className="text-[var(--gold)]" />
                                    <span className="font-sans text-[10px] font-bold tracking-[0.2em] text-[var(--forest)]/70 uppercase">Bước tiếp theo</span>
                                </div>
                                <ul className="space-y-3.5">
                                    {[
                                        'Email xác nhận đã được gửi đến bạn',
                                        'Đội ngũ Renbop sẽ liên hệ trong 24h',
                                        'Theo dõi đơn hàng trong trang hồ sơ',
                                    ].map((text, i) => (
                                        <li key={i} className="flex items-start gap-3">
                                            <div className="w-1.5 h-1.5 bg-[var(--gold)] mt-1.5 flex-shrink-0 rounded-full" />
                                            <span className="font-sans text-sm text-[var(--forest)]/60 leading-relaxed">{text}</span>
                                        </li>
                                    ))}
                                </ul>
                            </motion.div>

                            {/* CTA buttons */}
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.9 }}
                                className="space-y-3"
                            >
                                <Link
                                    to="/profile"
                                    className="btn-primary w-full py-4 text-[11px] font-bold uppercase tracking-[0.22em] flex items-center justify-center gap-3 shadow-lg"
                                >
                                    <ShoppingBag size={14} />
                                    <span>Xem Đơn Hàng Của Tôi</span>
                                </Link>
                                <Link
                                    to="/collections/all"
                                    className="btn-secondary w-full py-4 text-[11px] font-bold uppercase tracking-[0.22em] flex items-center justify-center gap-3 bg-white"
                                >
                                    <span>Tiếp Tục Khám Phá</span>
                                    <ArrowRight size={13} />
                                </Link>
                            </motion.div>
                        </>
                    ) : (
                        <>
                            {/* Error content */}
                            <div className="mb-10">
                                <motion.span
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.5 }}
                                    className="font-sans text-[10px] font-bold tracking-[0.28em] text-red-500 uppercase block mb-4"
                                >
                                    Giao Dịch Không Thành Công
                                </motion.span>
                                <motion.h1
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.6 }}
                                    className="font-serif text-4xl md:text-5xl text-[var(--forest)] leading-tight mb-6 italic"
                                >
                                    Rất tiếc,<br />thử lại nhé!
                                </motion.h1>
                                <motion.p
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: 0.7 }}
                                    className="font-sans text-sm text-[var(--forest)]/60 leading-relaxed"
                                >
                                    Giao dịch cho đơn hàng{' '}
                                    {orderId && <span className="font-bold text-[var(--forest)]">#{orderId}</span>}
                                    {' '}đã thất bại hoặc bị hủy bỏ. Đơn hàng của bạn vẫn được lưu và bạn có thể thử thanh toán lại.
                                </motion.p>
                            </div>

                            {/* Error guidance */}
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.8 }}
                                className="mb-10 p-6 bg-red-50/20 border border-red-200/50 rounded-sm"
                            >
                                <p className="font-sans text-[10px] font-bold tracking-[0.2em] text-red-600/80 uppercase mb-3 font-semibold">Nguyên nhân có thể</p>
                                <ul className="space-y-2.5">
                                    {[
                                        'Số dư tài khoản không đủ',
                                        'Thẻ bị từ chối hoặc hết hạn',
                                        'Kết nối mạng bị gián đoạn',
                                        'Giao dịch bị hủy bởi người dùng',
                                    ].map((text, i) => (
                                        <li key={i} className="flex items-start gap-2.5">
                                            <div className="w-1.5 h-1.5 bg-red-400 mt-1.5 flex-shrink-0 rounded-full" />
                                            <span className="font-sans text-sm text-red-700/80 leading-relaxed">{text}</span>
                                        </li>
                                    ))}
                                </ul>
                            </motion.div>

                            {/* CTA buttons */}
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.9 }}
                                className="space-y-3"
                            >
                                <Link
                                    to="/profile"
                                    className="btn-primary w-full py-4 text-[11px] font-bold uppercase tracking-[0.22em] flex items-center justify-center gap-3 shadow-lg"
                                >
                                    <span>Thử Thanh Toán Lại</span>
                                    <ArrowRight size={13} />
                                </Link>
                                <Link
                                    to="/"
                                    className="btn-secondary w-full py-4 text-[11px] font-bold uppercase tracking-[0.22em] flex items-center justify-center gap-3 bg-white"
                                >
                                    <Home size={13} />
                                    <span>Về Trang Chủ</span>
                                </Link>
                            </motion.div>
                        </>
                    )}

                    {/* Brand signature */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 1.1 }}
                        className="mt-12 pt-8 border-t border-[var(--gold)]/15 text-center"
                    >
                        <Link to="/" className="font-serif text-xl text-[var(--gold)]/70 tracking-widest hover:text-[var(--gold)] transition-colors italic">
                            Renbop Bridal
                        </Link>
                        <p className="font-sans text-[10px] text-[var(--forest)]/30 tracking-widest uppercase mt-1.5 font-bold">
                            Haute Couture Bridal Atelier
                        </p>
                    </motion.div>
                </motion.div>
            </div>
        </div>
    );
};

export default PaymentResult;
