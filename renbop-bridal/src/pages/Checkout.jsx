import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { apiClient } from '../utils/apiClient';
import {
    ChevronLeft, Lock, Loader2, CheckCircle2,
    Smartphone, QrCode, CreditCard, Truck, Shield, Award, Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const STEPS = ['Thông Tin', 'Thanh Toán', 'Hoàn Tất'];

const PAYMENT_METHODS = [
    {
        id: 'BANK_TRANSFER',
        label: 'Chuyển khoản',
        desc: 'Quét mã VietQR, tự động xác nhận',
        icon: QrCode,
        badge: 'Phổ biến',
        color: '#005BAA',
    },
    {
        id: 'MOMO',
        label: 'MoMo',
        desc: 'Ví điện tử MoMo',
        icon: Smartphone,
        badge: null,
        color: '#AE2070',
    },
    {
        id: 'PAYPAL',
        label: 'PayPal',
        desc: 'Thanh toán quốc tế',
        icon: CreditCard,
        badge: null,
        color: '#0070BA',
    },
    {
        id: 'COD',
        label: 'COD',
        desc: 'Thanh toán khi nhận hàng',
        icon: Truck,
        badge: null,
        color: '#4A5568',
    },
];

const inputClass = `w-full px-4 py-3.5 bg-transparent border border-[var(--gold)]/30 focus:border-[var(--gold)] outline-none 
  transition-all duration-300 text-sm font-sans text-[var(--forest)] placeholder-[var(--forest)]/30 
  focus:bg-[var(--gold)]/5 rounded-sm`;

const Checkout = () => {
    const { cartItems, subtotal, clearCart } = useCart();
    const { isAuthenticated } = useAuth();
    const navigate = useNavigate();

    const [step, setStep] = useState(1);
    const [submitting, setSubmitting] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');

    const [formData, setFormData] = useState({
        email: '', firstName: '', lastName: '',
        address: '', city: '', phone: '', saveInfo: false
    });

    const [paymentMethod, setPaymentMethod] = useState('BANK_TRANSFER');
    const [createdOrder, setCreatedOrder] = useState(null);
    const [payment, setPayment] = useState(null);
    const [paymentDone, setPaymentDone] = useState(false);

    const [searchParams] = useSearchParams();
    const queryOrderId = searchParams.get('orderId');
    const [loadingOrder, setLoadingOrder] = useState(false);

    const paymentAmount = createdOrder ? (createdOrder.totalAmount || 0) : subtotal;
    const awaitingTransfer = step === 3 && paymentMethod === 'BANK_TRANSFER' && payment && !paymentDone;

    // SePay báo tiền vào cho backend qua webhook; đơn rời trạng thái PENDING nghĩa là đã nhận tiền
    const checkTransfer = async () => {
        const res = await apiClient(`/orders/${createdOrder.id}`);
        if (res.success && res.data?.status && res.data.status !== 'PENDING') {
            setPayment((p) => ({ ...p, status: 'COMPLETED' }));
            setPaymentDone(true);
            clearCart();
            return true;
        }
        return false;
    };

    useEffect(() => {
        if (!awaitingTransfer) return;
        const timer = setInterval(() => {
            // keep polling; a transient network error should not end the wait
            checkTransfer().catch(() => {});
        }, 4000);
        return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- chủ đích: chỉ chạy khi các giá trị đã liệt kê thay đổi; thêm hàm vào danh sách sẽ gọi API lặp mỗi lần render
    }, [awaitingTransfer, createdOrder?.id]);

    useEffect(() => {
        if (queryOrderId) {
            const fetchOrder = async () => {
                setLoadingOrder(true);
                setErrorMsg('');
                try {
                    const res = await apiClient(`/orders/${queryOrderId}`);
                    if (res.success && res.data) {
                        if (res.data.status !== 'PENDING') {
                            setErrorMsg('Đơn hàng này không ở trạng thái chờ thanh toán.');
                            setTimeout(() => navigate('/profile'), 3000);
                            return;
                        }
                        setCreatedOrder(res.data);
                        setStep(2);
                    } else {
                        setErrorMsg('Không thể tải thông tin đơn hàng.');
                    }
                } catch (err) {
                    setErrorMsg(err.message || 'Lỗi khi tải đơn hàng.');
                } finally {
                    setLoadingOrder(false);
                }
            };
            fetchOrder();
        }
    }, [queryOrderId, navigate]);

    const handleInput = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    };

    const handleCreateOrder = async (e) => {
        e.preventDefault();
        if (!isAuthenticated) {
            setErrorMsg('Vui lòng đăng nhập để đặt hàng.');
            setTimeout(() => navigate('/login'), 2000);
            return;
        }
        if (cartItems.length === 0) { setErrorMsg('Giỏ hàng đang trống.'); return; }

        setSubmitting(true);
        setErrorMsg('');
        try {
            const ordersByType = cartItems.reduce((acc, item) => {
                const type = item.orderType || 'PURCHASE';
                if (!acc[type]) acc[type] = [];
                acc[type].push(item);
                return acc;
            }, {});

            let firstCreatedOrder = null;

            for (const [type, items] of Object.entries(ordersByType)) {
                let expandedItems = [];
                items.forEach(i => {
                    for (let q = 0; q < i.quantity; q++) {
                        expandedItems.push({
                            productItemId: i.productItemId || null,
                            price: i.price || 0,
                            rentalStartDate: i.rentalStartDate && i.rentalStartDate !== '' ? i.rentalStartDate : null,
                            rentalEndDate: i.rentalEndDate && i.rentalEndDate !== '' ? i.rentalEndDate : null,
                            notes: i.notes || '',
                            measurements: i.measurements ? {
                                bust: i.measurements.bust && i.measurements.bust !== '' ? parseFloat(i.measurements.bust) : null,
                                waist: i.measurements.waist && i.measurements.waist !== '' ? parseFloat(i.measurements.waist) : null,
                                hip: i.measurements.hip && i.measurements.hip !== '' ? parseFloat(i.measurements.hip) : null,
                                shoulder: i.measurements.shoulder && i.measurements.shoulder !== '' ? parseFloat(i.measurements.shoulder) : null,
                                armLength: i.measurements.armLength && i.measurements.armLength !== '' ? parseFloat(i.measurements.armLength) : null
                            } : null
                        });
                    }
                });

                const payload = {
                    orderType: type,
                    note: `Liên hệ: ${formData.phone} | Khách: ${formData.firstName} ${formData.lastName} | Giao đến: ${formData.address}, ${formData.city}`,
                    items: expandedItems
                };

                const res = await apiClient('/orders', { method: 'POST', body: JSON.stringify(payload) });
                if (res.success && !firstCreatedOrder) {
                    firstCreatedOrder = res.data;
                }
            }

            if (firstCreatedOrder) {
                setCreatedOrder(firstCreatedOrder);
                clearCart();
                setStep(2);
            }
        } catch (err) {
            if (err.data) {
                console.error('Chi tiết lỗi:', JSON.stringify(err.data, null, 2));
            }
            setErrorMsg(err.message || 'Lỗi khi tạo đơn hàng.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleInitiatePayment = async () => {
        if (!createdOrder) return;
        setSubmitting(true);
        setErrorMsg('');
        try {
            const res = await apiClient(`/orders/${createdOrder.id}/payments`, {
                method: 'POST',
                body: JSON.stringify({ method: paymentMethod, simulateSuccess: true })
            });
            if (res.success) {
                setPayment(res.data);
                if (paymentMethod === 'COD') {
                    const confirmRes = await apiClient(
                        `/orders/${createdOrder.id}/payments/${res.data.id}/confirm?success=true`,
                        { method: 'POST' }
                    );
                    if (confirmRes.success) {
                        setPayment(confirmRes.data || res.data);
                        setPaymentDone(true);
                        clearCart();
                    }
                }
                setStep(3);
            }
        } catch (err) {
            setErrorMsg(err.message || 'Lỗi khởi tạo thanh toán.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleConfirmPayment = async (success) => {
        if (!payment) return;
        setSubmitting(true);
        setErrorMsg('');
        try {
            const res = await apiClient(
                `/orders/${createdOrder.id}/payments/${payment.id}/confirm?success=${success}`,
                { method: 'POST' }
            );
            if (res.success) {
                setPaymentDone(true);
                if (res.data) setPayment(res.data);
                if (success) clearCart();
            }
        } catch (err) {
            setErrorMsg(err.message || 'Lỗi xác nhận thanh toán.');
        } finally {
            setSubmitting(false);
        }
    };

    /* ── Order Summary ── */
    const OrderSummary = () => {
        const summaryItems = createdOrder?.items || cartItems;
        const summaryTotal = createdOrder ? createdOrder.totalAmount : subtotal;

        return (
            <div className="w-full lg:w-[42%] bg-[var(--noir)] text-white px-8 lg:px-14 py-12 lg:py-16 flex-shrink-0 relative overflow-hidden border-t lg:border-t-0 lg:border-l border-[var(--gold)]/10">
                <div className="absolute inset-0 bg-gradient-to-b from-[var(--forest)]/40 to-transparent pointer-events-none" />
                <div className="max-w-sm mx-auto lg:sticky lg:top-28 relative z-10">
                    {/* Header */}
                    <div className="mb-8">
                        <span className="font-sans text-[10px] font-bold tracking-[0.25em] text-[var(--gold)] uppercase block mb-2">
                            Tóm Tắt Đơn Hàng
                        </span>
                        <div className="w-8 h-px bg-[var(--gold)]/50" />
                    </div>

                    {/* Items */}
                    <div className="space-y-5 mb-8 max-h-[40vh] overflow-y-auto pr-1 admin-scroll">
                        {summaryItems.map((item, index) => {
                            const isOrderItem = !!createdOrder;
                            const productName = isOrderItem ? item.productName : item.product?.name;
                            const orderType = isOrderItem ? item.orderType || createdOrder.orderType : item.orderType;
                            const size = isOrderItem ? item.size : item.size;
                            const price = isOrderItem ? item.price : item.price;
                            const quantity = isOrderItem ? item.quantity : item.quantity;
                            const imageUrl = isOrderItem ? null : item.product?.imageUrls?.[0];

                            return (
                                <div key={item.cartItemId || item.id || index} className="flex items-start gap-4">
                                    <div className="w-14 h-18 overflow-hidden flex-shrink-0 relative border border-[var(--gold)]/20" style={{ height: '72px' }}>
                                        {imageUrl ? (
                                            <img src={imageUrl} alt={productName} className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full bg-[var(--gold)]/10 flex items-center justify-center">
                                                <span className="font-sans text-[8px] text-[var(--gold)]/40 font-bold uppercase tracking-wider">R</span>
                                            </div>
                                        )}
                                        <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-[var(--gold)] text-[var(--noir)] flex items-center justify-center text-[9px] font-bold rounded-full">
                                            {quantity}
                                        </span>
                                    </div>
                                    <div className="flex-grow min-w-0">
                                        <h4 className="font-serif text-white/90 text-sm leading-snug truncate">{productName}</h4>
                                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                                            <span className="inline-block px-2 py-0.5 border border-[var(--gold)]/40 text-[var(--gold-light)] text-[9px] font-bold tracking-wider uppercase bg-[var(--gold)]/5 rounded-sm">
                                                {orderType === 'RENTAL' ? 'Thuê' : orderType === 'TAILORING' ? 'May Đo' : 'Mua'}
                                            </span>
                                            {size && <span className="text-[10px] text-white/40 self-center">Size {size}</span>}
                                        </div>
                                        {orderType === 'RENTAL' && item.rentalStartDate && (
                                            <p className="text-[10px] text-white/30 mt-1">{item.rentalStartDate} → {item.rentalEndDate}</p>
                                        )}
                                    </div>
                                    <div className="font-sans text-sm font-semibold text-white/80 whitespace-nowrap pt-0.5">
                                        {new Intl.NumberFormat('vi-VN').format((price || 0) * quantity)}₫
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Divider */}
                    <div className="border-t border-[var(--gold)]/20 pt-6 space-y-3 mb-8">
                        <div className="flex justify-between items-center">
                            <span className="font-sans text-xs text-white/40">Tạm tính</span>
                            <span className="font-sans text-sm text-white/70">{new Intl.NumberFormat('vi-VN').format(summaryTotal)}₫</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="font-sans text-xs text-white/40">Vận chuyển</span>
                            <span className="font-sans text-xs text-[var(--gold)] italic font-semibold">Miễn phí</span>
                        </div>
                        <div className="flex justify-between items-center pt-4 border-t border-[var(--gold)]/20">
                            <span className="font-serif text-lg text-white">Tổng Cộng</span>
                            <span className="font-sans text-xl font-bold text-gold-shimmer">{new Intl.NumberFormat('vi-VN').format(summaryTotal)}₫</span>
                        </div>
                    </div>

                    {/* Trust badges */}
                    <div className="space-y-3">
                        {[
                            { icon: Shield, label: 'Bảo mật SSL 256-bit' },
                            { icon: Award, label: 'Chất lượng đảm bảo' },
                            { icon: Sparkles, label: 'Dịch vụ cao cấp' },
                        ].map(({ icon: Icon, label }) => (
                            <div key={label} className="flex items-center gap-3">
                                <Icon size={13} className="text-[var(--gold)]/60 flex-shrink-0" />
                                <span className="font-sans text-[10px] text-white/30 tracking-widest uppercase font-semibold">{label}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-[var(--mist)] flex flex-col-reverse lg:flex-row pt-20">
            {/* LEFT: Form */}
            <div className="flex-1 px-6 lg:px-16 xl:px-24 py-12 lg:py-16">
                <div className="max-w-xl mx-auto">
                    {/* Brand + Back */}
                    <div className="flex items-center justify-between mb-12">
                        <Link to="/" className="font-serif text-2xl text-[var(--gold)] tracking-widest hover:opacity-85 transition-opacity">
                            Renbop
                        </Link>
                        <Link to="/cart" className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--forest)]/40 hover:text-[var(--gold)] transition-colors">
                            <ChevronLeft size={12} strokeWidth={2.5} /> Giỏ hàng
                        </Link>
                    </div>

                    {/* Step Indicator */}
                    <nav className="flex items-center mb-14">
                        {STEPS.map((s, i) => (
                            <React.Fragment key={i}>
                                <div className="flex items-center gap-2.5">
                                    <motion.div
                                        className={`w-7 h-7 flex items-center justify-center text-[10px] font-bold transition-all duration-500 rounded-full ${
                                            step > i + 1
                                                ? 'bg-[var(--gold)] text-white shadow-[0_0_16px_rgba(191,160,108,0.4)]'
                                                : step === i + 1
                                                ? 'bg-[var(--forest)] text-[var(--gold-pale)]'
                                                : 'bg-[var(--forest)]/5 text-[var(--forest)]/25'
                                        }`}
                                        animate={{ scale: step === i + 1 ? 1.15 : 1 }}
                                        transition={{ duration: 0.3 }}
                                    >
                                        {step > i + 1 ? <CheckCircle2 size={13} /> : i + 1}
                                    </motion.div>
                                    <span className={`font-sans text-[10px] uppercase tracking-[0.2em] font-bold hidden sm:block ${
                                        step === i + 1 ? 'text-[var(--forest)]' : step > i + 1 ? 'text-[var(--gold)]' : 'text-[var(--forest)]/20'
                                    }`}>{s}</span>
                                </div>
                                {i < STEPS.length - 1 && (
                                    <motion.div
                                        className="flex-1 h-px mx-3 sm:mx-5 animate-pulse"
                                        style={{
                                            background: step > i + 1
                                                ? 'linear-gradient(to right, rgba(191, 160, 108, 0.6), rgba(191, 160, 108, 0.2))'
                                                : 'rgba(13,31,26,0.08)'
                                        }}
                                        animate={{ opacity: 1 }}
                                    />
                                )}
                            </React.Fragment>
                        ))}
                    </nav>

                    {/* Error */}
                    <AnimatePresence>
                        {errorMsg && (
                            <motion.div
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="mb-8 p-4 border-l-2 border-red-500 bg-red-50 text-red-700 text-sm font-sans"
                            >
                                {errorMsg}
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Loading */}
                    {loadingOrder ? (
                        <div className="flex flex-col items-center justify-center py-24 gap-5">
                            <div className="w-10 h-10 border-2 border-[var(--gold)] border-t-transparent rounded-full animate-spin" />
                            <span className="font-sans text-[10px] uppercase tracking-[0.25em] text-[var(--forest)]/30">Đang tải thông tin đơn hàng...</span>
                        </div>
                    ) : (
                        <AnimatePresence mode="wait">
                            {/* ─── STEP 1: Contact & Shipping ─── */}
                            {step === 1 && (
                                <motion.form
                                    key="step1"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    transition={{ duration: 0.35, ease: 'easeOut' }}
                                    onSubmit={handleCreateOrder}
                                    className="space-y-10"
                                >
                                    {/* Contact */}
                                    <section>
                                        <div className="flex justify-between items-end mb-6">
                                            <div>
                                                <span className="font-sans text-[9px] font-bold tracking-[0.25em] text-[var(--gold)] uppercase block mb-1">Bước 01</span>
                                                <h2 className="font-serif text-2xl text-[var(--forest)]">Thông Tin Liên Hệ</h2>
                                            </div>
                                            <span className="font-sans text-[11px] text-[var(--forest)]/40">
                                                Đã có tài khoản?{' '}
                                                <Link to="/login" className="text-[var(--gold)] hover:underline font-semibold">Đăng nhập</Link>
                                            </span>
                                        </div>
                                        <input
                                            type="email" name="email"
                                            placeholder="Địa chỉ email *"
                                            value={formData.email} onChange={handleInput} required
                                            className={inputClass}
                                        />
                                    </section>

                                    {/* Shipping */}
                                    <section>
                                        <div className="mb-6">
                                            <span className="font-sans text-[9px] font-bold tracking-[0.25em] text-[var(--gold)] uppercase block mb-1">Bước 02</span>
                                            <h2 className="font-serif text-2xl text-[var(--forest)]">Địa Chỉ Giao Hàng</h2>
                                        </div>
                                        <div className="space-y-3">
                                            <div className="grid grid-cols-2 gap-3">
                                                <input type="text" name="firstName" placeholder="Họ *" value={formData.firstName} onChange={handleInput} required className={inputClass} />
                                                <input type="text" name="lastName" placeholder="Tên *" value={formData.lastName} onChange={handleInput} required className={inputClass} />
                                            </div>
                                            <input type="text" name="address" placeholder="Địa chỉ *" value={formData.address} onChange={handleInput} required className={inputClass} />
                                            <input type="text" name="city" placeholder="Thành phố / Tỉnh *" value={formData.city} onChange={handleInput} required className={inputClass} />
                                            <input type="tel" name="phone" placeholder="Số điện thoại *" value={formData.phone} onChange={handleInput} required className={inputClass} />
                                        </div>
                                    </section>

                                    <div className="pt-2">
                                        <motion.button
                                            type="submit"
                                            disabled={submitting || cartItems.length === 0}
                                            className="w-full btn-primary py-4.5 uppercase tracking-[0.22em] text-[11px] font-bold disabled:opacity-50 transition-all duration-300 shadow-lg flex items-center justify-center gap-3"
                                            style={{ paddingTop: '1.125rem', paddingBottom: '1.125rem' }}
                                        >
                                            {submitting && <Loader2 className="animate-spin" size={14} />}
                                            Tiếp Theo — Chọn Thanh Toán
                                        </motion.button>
                                    </div>
                                </motion.form>
                            )}

                            {/* ─── STEP 2: Payment ─── */}
                            {step === 2 && (
                                <motion.div
                                    key="step2"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    transition={{ duration: 0.35, ease: 'easeOut' }}
                                    className="space-y-8"
                                >
                                    <div>
                                        <span className="font-sans text-[9px] font-bold tracking-[0.25em] text-[var(--gold)] uppercase block mb-1">Bước 02</span>
                                        <h2 className="font-serif text-2xl text-[var(--forest)]">Phương Thức Thanh Toán</h2>
                                        {createdOrder && (
                                            <p className="font-sans text-xs text-[var(--forest)]/40 mt-1">Mã đơn hàng: #{createdOrder.id}</p>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        {PAYMENT_METHODS.map(({ id, label, desc, icon: Icon, badge }) => (
                                            <motion.button
                                                key={id}
                                                type="button"
                                                onClick={() => setPaymentMethod(id)}
                                                whileHover={{ scale: 1.01 }}
                                                whileTap={{ scale: 0.99 }}
                                                className={`relative text-left p-5 border transition-all duration-300 rounded-sm ${
                                                    paymentMethod === id
                                                        ? 'border-[var(--gold)] bg-[var(--gold)]/5 shadow-[0_8px_24px_rgba(191,160,108,0.15)]'
                                                        : 'border-[var(--gold)]/20 hover:border-[var(--gold)]/40 bg-white'
                                                }`}
                                            >
                                                {badge && (
                                                    <span className="absolute top-3 right-3 text-[8px] bg-[var(--gold)] text-white px-2 py-0.5 font-bold tracking-wider uppercase rounded-sm">
                                                        {badge}
                                                    </span>
                                                )}
                                                <div className="flex items-center gap-3 mb-2.5">
                                                    <div className={`w-8 h-8 flex items-center justify-center rounded-sm ${
                                                        paymentMethod === id ? 'bg-[var(--gold)]/10' : 'bg-[var(--forest)]/5'
                                                    }`}>
                                                        <Icon size={16} className={paymentMethod === id ? 'text-[var(--gold)]' : 'text-[var(--forest)]/30'} />
                                                    </div>
                                                    <span className={`font-sans font-bold text-sm ${paymentMethod === id ? 'text-[var(--gold)]' : 'text-[var(--forest)]/60'}`}>
                                                        {label}
                                                    </span>
                                                </div>
                                                <div className="font-sans text-[11px] text-[var(--forest)]/40 leading-relaxed ml-0.5">{desc}</div>
                                            </motion.button>
                                        ))}
                                    </div>

                                    {/* Security note */}
                                    <div className="flex items-center gap-2.5 p-4 bg-[var(--gold)]/5 border border-[var(--gold)]/15 rounded-sm">
                                        <Lock size={13} className="text-[var(--gold)] flex-shrink-0" />
                                        <span className="font-sans text-[10px] text-[var(--forest)]/50 tracking-wide">
                                            Giao dịch được mã hóa SSL 256-bit. Thông tin của bạn hoàn toàn an toàn.
                                        </span>
                                    </div>

                                    <div className="flex gap-3 pt-1">
                                        <button
                                            onClick={() => setStep(1)}
                                            className="flex items-center gap-1.5 px-6 py-4 border border-[var(--gold)]/30 text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--forest)]/50 hover:border-[var(--gold)] hover:text-[var(--gold)] transition-all duration-200 rounded-sm bg-white"
                                        >
                                            <ChevronLeft size={12} /> Quay lại
                                        </button>
                                        <motion.button
                                            onClick={handleInitiatePayment}
                                            disabled={submitting}
                                            className="flex-1 btn-primary py-4 uppercase tracking-[0.2em] text-[11px] font-bold disabled:opacity-50 transition-all duration-300 shadow-lg flex items-center justify-center gap-2.5"
                                        >
                                            {submitting ? <Loader2 className="animate-spin" size={14} /> : <Lock size={13} />}
                                            Thanh Toán {new Intl.NumberFormat('vi-VN').format(paymentAmount)}₫
                                        </motion.button>
                                    </div>
                                </motion.div>
                            )}

                            {/* ─── STEP 3: Confirm / Result ─── */}
                            {step === 3 && (
                                <motion.div
                                    key="step3"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    transition={{ duration: 0.35, ease: 'easeOut' }}
                                    className="space-y-8"
                                >
                                    {!paymentDone ? (
                                        <>
                                            <div>
                                                <span className="font-sans text-[9px] font-bold tracking-[0.25em] text-[var(--gold)] uppercase block mb-1">Bước 03</span>
                                                <h2 className="font-serif text-2xl text-[var(--forest)]">Xác Nhận Thanh Toán</h2>
                                                <p className="font-sans text-xs text-[var(--forest)]/40 mt-1">
                                                    Phương thức: <strong className="text-[var(--forest)]/60">{paymentMethod}</strong>
                                                    {createdOrder && <> · Đơn #{createdOrder.id}</>}
                                                </p>
                                            </div>

                                            {payment?.gatewayInfo && (
                                                <div className="p-6 bg-[var(--silk)] border border-[var(--gold)]/25 space-y-5 rounded-sm shadow-sm">
                                                    {payment.gatewayInfo.qrCodeUrl && (
                                                        <div className="text-center">
                                                            <p className="font-sans text-[10px] text-[var(--forest)]/40 mb-3 uppercase tracking-wider">Quét mã QR để thanh toán</p>
                                                            <img src={payment.gatewayInfo.qrCodeUrl} alt="QR Code"
                                                                className="mx-auto w-48 h-48 object-contain border border-[var(--gold)]/20 bg-white p-2 rounded-sm" />
                                                        </div>
                                                    )}
                                                    {payment.gatewayInfo.deeplink && (
                                                        <a href={payment.gatewayInfo.deeplink}
                                                            className="block w-full text-center bg-[#AE2070] text-white py-3.5 font-bold text-sm tracking-wide hover:opacity-90 transition-opacity rounded-sm">
                                                            Mở ứng dụng MoMo →
                                                        </a>
                                                    )}
                                                    {payment.gatewayInfo.approvalUrl && (
                                                        <a href={payment.gatewayInfo.approvalUrl} target="_blank" rel="noreferrer"
                                                            className="block w-full text-center bg-[#0070BA] text-white py-3.5 font-bold text-sm tracking-wide hover:opacity-90 transition-opacity rounded-sm">
                                                            Thanh Toán Qua PayPal →
                                                        </a>
                                                    )}
                                                    {payment.gatewayInfo.instruction && (
                                                        <p className="font-sans text-sm text-[var(--forest)]/50 text-center">{payment.gatewayInfo.instruction}</p>
                                                    )}
                                                </div>
                                            )}

                                            {paymentMethod === 'BANK_TRANSFER' ? (
                                                <p className="flex items-center justify-center gap-2 font-sans text-xs text-[var(--forest)]/50" role="status">
                                                    <Loader2 className="animate-spin" size={13} />
                                                    Đang chờ ngân hàng xác nhận, đơn sẽ tự cập nhật khi SePay báo nhận tiền...
                                                </p>
                                            ) : (
                                            <>
                                            <p className="font-sans text-[11px] text-[var(--forest)]/40 text-center italic">
                                                Demo: Nhấn nút bên dưới để giả lập kết quả thanh toán từ cổng
                                            </p>

                                            <div className="grid grid-cols-2 gap-3">
                                                <button
                                                    onClick={() => handleConfirmPayment(false)}
                                                    disabled={submitting}
                                                    className="py-4 border border-red-200 text-red-500 text-[10px] font-bold uppercase tracking-widest hover:bg-red-50 transition-colors disabled:opacity-50 rounded-sm bg-white"
                                                >
                                                    ✕ Hủy / Thất Bại
                                                </button>
                                                <motion.button
                                                    onClick={() => handleConfirmPayment(true)}
                                                    disabled={submitting}
                                                    whileHover={{ scale: 1.01 }}
                                                    className="flex items-center justify-center gap-2 bg-emerald-700 text-white py-4 text-[10px] font-bold uppercase tracking-widest hover:bg-emerald-800 transition-colors disabled:opacity-50 rounded-sm shadow-md"
                                                >
                                                    {submitting ? <Loader2 className="animate-spin" size={13} /> : <CheckCircle2 size={13} />}
                                                    Thành Công
                                                </motion.button>
                                            </div>
                                            </>
                                            )}
                                        </>
                                    ) : (
                                        /* Final Result */
                                        <motion.div
                                            initial={{ opacity: 0, scale: 0.96 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            className="text-center py-12 space-y-7"
                                        >
                                            {payment?.status === 'COMPLETED' || paymentMethod === 'COD' ? (
                                                <>
                                                    <motion.div
                                                        initial={{ scale: 0 }}
                                                        animate={{ scale: 1 }}
                                                        transition={{ type: 'spring', bounce: 0.4, delay: 0.1 }}
                                                        className="w-24 h-24 bg-[var(--gold)]/10 flex items-center justify-center mx-auto border border-[var(--gold)]/25 rounded-full"
                                                    >
                                                        <CheckCircle2 className="text-[var(--gold)]" size={44} />
                                                    </motion.div>
                                                    <div>
                                                        <span className="font-sans text-[10px] font-bold tracking-[0.25em] text-[var(--gold)] uppercase block mb-3">Đặt Hàng Thành Công</span>
                                                        <h2 className="font-serif text-4xl text-[var(--forest)] mb-4">Cảm ơn quý khách!</h2>
                                                        <p className="font-sans text-sm text-[var(--forest)]/50 leading-relaxed max-w-xs mx-auto">
                                                            Đơn hàng <strong className="text-[var(--forest)]/70">#{createdOrder?.id}</strong> đã được xác nhận thành công.
                                                            Email xác nhận đã được gửi đến bạn.
                                                        </p>
                                                    </div>
                                                    <motion.button
                                                        onClick={() => navigate('/profile')}
                                                        className="btn-primary inline-flex items-center gap-3 px-12 py-4"
                                                    >
                                                        <span>Xem Đơn Hàng →</span>
                                                    </motion.button>
                                                </>
                                            ) : (
                                                <>
                                                    <div className="w-24 h-24 bg-red-50 flex items-center justify-center mx-auto border border-red-200 rounded-full">
                                                        <span className="text-red-500 text-4xl font-thin">✕</span>
                                                    </div>
                                                    <div>
                                                        <span className="font-sans text-[10px] font-bold tracking-[0.25em] text-red-500 uppercase block mb-3">Thanh Toán Thất Bại</span>
                                                        <h2 className="font-serif text-3xl text-[var(--forest)] mb-4">Giao Dịch Không Thành Công</h2>
                                                        <p className="font-sans text-sm text-[var(--forest)]/55 leading-relaxed">
                                                            Đơn hàng #{createdOrder?.id} vẫn đang chờ. Bạn có thể thử lại bất kỳ lúc nào.
                                                        </p>
                                                    </div>
                                                    <button
                                                        onClick={() => { setStep(2); setPaymentDone(false); }}
                                                        className="inline-block border border-[var(--forest)]/20 text-[var(--forest)] px-10 py-4 uppercase tracking-[0.18em] text-[11px] font-bold hover:border-[var(--gold)] hover:text-[var(--gold)] transition-all duration-300 rounded-sm bg-white"
                                                    >
                                                        Thử Lại
                                                    </button>
                                                </>
                                            )}
                                        </motion.div>
                                    )}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    )}

                    {/* Bottom security note */}
                    {!paymentDone && (
                        <div className="mt-16 pt-6 border-t border-[var(--gold)]/10 flex items-center gap-2 text-[var(--forest)]/30 justify-center">
                            <Lock size={11} className="text-[var(--gold)]" />
                            <span className="font-sans text-[10px] uppercase tracking-[0.22em] font-bold">Thanh Toán Bảo Mật SSL 256-bit</span>
                        </div>
                    )}
                </div>
            </div>

            {/* RIGHT: Order Summary (dark panel) */}
            <OrderSummary />
        </div>
    );
};

export default Checkout;
