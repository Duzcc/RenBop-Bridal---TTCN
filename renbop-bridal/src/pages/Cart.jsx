import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { Trash2, Minus, Plus, ArrowRight, ShoppingBag, Lock, ShieldCheck, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Cart = () => {
    const { cartItems, updateQuantity, removeFromCart, subtotal } = useCart();

    const formatPrice = (val) =>
        new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);

    /* ── Empty State ─────────────────────────────────────────────── */
    if (cartItems.length === 0) {
        return (
            <div className="min-h-screen bg-[var(--mist)] flex flex-col items-center justify-center text-center p-6 pt-32 relative overflow-hidden">
                {/* Background decorative glow blobs */}
                <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-[var(--gold)]/5 blur-3xl pointer-events-none" />

                <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                    className="relative max-w-lg z-10 p-12 glass-light rounded-sm shadow-[0_24px_80px_rgba(13,31,26,0.05)] border border-[var(--gold)]/20"
                >
                    <div className="w-24 h-24 rounded-full bg-[var(--gold)]/10 flex items-center justify-center mx-auto mb-8 border border-[var(--gold)]/25">
                        <ShoppingBag size={34} className="text-[var(--gold)]" strokeWidth={1.2} />
                    </div>
                    <span className="font-sans text-[10px] tracking-[0.3em] uppercase text-[var(--gold)] block mb-3 font-bold">
                        Renbop Bridal — Atelier
                    </span>
                    <h1 className="font-serif text-3xl md:text-4xl text-[var(--forest)] mb-4 italic">
                        Giỏ Hàng Trống
                    </h1>
                    <div className="w-12 h-px bg-[var(--gold)]/30 mx-auto mb-6" />
                    <p className="font-sans text-[var(--forest)]/60 mb-10 max-w-sm mx-auto leading-relaxed text-sm">
                        Khám phá bộ sưu tập váy cưới độc bản Couture và tìm kiếm tác phẩm nghệ thuật dành riêng cho ngày lễ thiêng liêng nhất đời bạn.
                    </p>
                    <Link
                        to="/collections/all"
                        className="btn-primary inline-flex items-center gap-3 group"
                    >
                        <span>Khám phá các bộ sưu tập</span>
                        <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform duration-300" />
                    </Link>
                </motion.div>
            </div>
        );
    }

    /* ── Helper: parse image url ─────────────────────────────────── */
    const getImage = (item) => {
        const fallback = '/images/a1.webp';
        const raw = item.product?.imageUrls || item.imageUrls;
        if (!raw) return fallback;
        if (Array.isArray(raw)) return raw[0] || fallback;
        try {
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? parsed[0] : raw;
        } catch { return raw; }
    };

    const orderTypeLabel = (type) => {
        const map = { PURCHASE: 'Mua đứt', RENTAL: 'Thuê váy cưới', TAILORING: 'May đo thiết kế' };
        return map[type] || type;
    };

    return (
        <div className="min-h-screen bg-[var(--mist)] pt-36 pb-28 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full bg-[var(--gold)]/4 blur-[120px] pointer-events-none" />
            <div className="absolute bottom-10 left-0 w-[500px] h-[500px] rounded-full bg-[var(--gold)]/4 blur-[120px] pointer-events-none" />
            
            <div className="container-luxury relative z-10">
                {/* Page Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="text-center mb-24"
                >
                    <span className="font-sans text-[10px] font-bold tracking-[0.25em] text-[var(--gold)] uppercase block mb-3">
                        Túi Mua Sắm Của Bạn
                    </span>
                    <h1 className="font-serif text-4xl md:text-5xl text-[var(--forest)] italic leading-tight">
                        Shopping Bag
                    </h1>
                    <div className="w-16 h-px bg-[var(--gold)]/30 mx-auto mt-6" />
                </motion.div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 xl:gap-16 items-start">
                    {/* ── Cart Items Column ── */}
                    <div className="w-full lg:col-span-8">
                        {/* Headers */}
                        <div className="hidden md:grid grid-cols-12 gap-4 pb-4 mb-4 border-b border-[var(--gold)]/20">
                            <div className="font-sans text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--forest)]/50 col-span-6">Sản phẩm</div>
                            <div className="font-sans text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--forest)]/50 col-span-2 text-center">Đơn giá</div>
                            <div className="font-sans text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--forest)]/50 col-span-2 text-center">Số lượng</div>
                            <div className="font-sans text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--forest)]/50 col-span-2 text-right">Thành tiền</div>
                        </div>

                        {/* Items */}
                        <div className="divide-y divide-[var(--gold)]/10">
                            <AnimatePresence mode="popLayout">
                                {cartItems.map((item) => {
                                    const imgUrl = getImage(item);
                                    const name = item.product?.name || item.name;
                                    const itemTotal = item.price * item.quantity;

                                    return (
                                        <motion.div
                                            layout
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, x: -20, height: 0, marginBottom: 0, paddingBlock: 0 }}
                                            transition={{ duration: 0.5 }}
                                            key={item.cartItemId || `${item.product?.id}-${item.size}`}
                                            className="py-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-center overflow-hidden group relative"
                                        >
                                            {/* Product Column */}
                                            <div className="col-span-1 md:col-span-6 flex gap-6">
                                                {/* Image */}
                                                <Link 
                                                    to={`/products/${item.product?.id}`} 
                                                    className="relative block w-24 h-32 flex-shrink-0 overflow-hidden bg-[var(--silk)] border border-[var(--gold)]/15 rounded-sm shadow-sm"
                                                >
                                                    <img
                                                        src={imgUrl}
                                                        alt={name}
                                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                                                    />
                                                    <div className="absolute inset-0 bg-[var(--noir)]/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                                                </Link>

                                                {/* Details */}
                                                <div className="flex flex-col justify-center gap-2">
                                                    <Link
                                                        to={`/products/${item.product?.id}`}
                                                        className="font-serif text-lg text-[var(--forest)] hover:text-[var(--gold)] transition-colors leading-tight"
                                                    >
                                                        {name}
                                                    </Link>

                                                    <div className="flex flex-wrap gap-2 mt-1">
                                                        {item.size && (
                                                            <span className="font-sans text-[9px] tracking-widest uppercase text-[var(--forest)]/50 bg-[var(--forest)]/5 px-2 py-0.5 rounded-sm">
                                                                Size: {item.size}
                                                            </span>
                                                        )}
                                                        {item.orderType && (
                                                            <span className="font-sans text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 border border-[var(--gold)]/40 text-[var(--gold)] bg-[var(--gold)]/5 rounded-sm">
                                                                {orderTypeLabel(item.orderType)}
                                                            </span>
                                                        )}
                                                    </div>

                                                    {/* Rental dates */}
                                                    {item.rentalStartDate && (
                                                        <p className="font-sans text-[10px] text-[var(--forest)]/50 mt-1">
                                                            Lịch thuê: <span className="font-semibold">{item.rentalStartDate}</span> → <span className="font-semibold">{item.rentalEndDate}</span>
                                                        </p>
                                                    )}

                                                    {/* Remove */}
                                                    <button
                                                        onClick={() => removeFromCart(item.cartItemId)}
                                                        className="self-start flex items-center gap-1.5 font-sans text-[10px] uppercase tracking-widest text-[var(--forest)]/30 hover:text-red-500 transition-colors mt-2"
                                                    >
                                                        <Trash2 size={11} />
                                                        Xóa khỏi túi
                                                    </button>
                                                </div>
                                            </div>

                                            {/* Unit Price Column */}
                                            <div className="col-span-1 md:col-span-2 text-left md:text-center">
                                                <span className="md:hidden font-sans text-[9px] font-bold uppercase tracking-widest text-[var(--forest)]/30 block mb-1">Đơn giá</span>
                                                <span className="font-sans text-sm text-[var(--forest)]/70">
                                                    {formatPrice(item.price)}
                                                </span>
                                            </div>

                                            {/* Quantity Column */}
                                            <div className="col-span-1 md:col-span-2 flex items-center justify-start md:justify-center">
                                                <span className="md:hidden font-sans text-[9px] font-bold uppercase tracking-widest text-[var(--forest)]/30 block mr-4">Số lượng</span>
                                                <div className="flex items-center border border-[var(--gold)]/30 hover:border-[var(--gold)]/60 transition-colors rounded-sm bg-white overflow-hidden">
                                                    <button
                                                        onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)}
                                                        className="w-8 h-8 flex items-center justify-center text-[var(--forest)]/40 hover:text-[var(--forest)] transition-colors hover:bg-[var(--gold)]/5"
                                                    >
                                                        <Minus size={10} />
                                                    </button>
                                                    <div className="w-8 h-8 flex items-center justify-center font-sans text-xs font-semibold text-[var(--forest)] border-x border-[var(--gold)]/10">
                                                        {item.quantity}
                                                    </div>
                                                    <button
                                                        onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)}
                                                        className="w-8 h-8 flex items-center justify-center text-[var(--forest)]/40 hover:text-[var(--forest)] transition-colors hover:bg-[var(--gold)]/5"
                                                    >
                                                        <Plus size={10} />
                                                    </button>
                                                </div>
                                            </div>

                                            {/* Line Total Column */}
                                            <div className="col-span-1 md:col-span-2 text-left md:text-right">
                                                <span className="md:hidden font-sans text-[9px] font-bold uppercase tracking-widest text-[var(--forest)]/30 block mb-1">Thành tiền</span>
                                                <span className="font-sans text-sm font-semibold text-[var(--forest)]">
                                                    {formatPrice(itemTotal)}
                                                </span>
                                            </div>
                                        </motion.div>
                                    );
                                })}
                            </AnimatePresence>
                        </div>

                        {/* Continue shopping */}
                        <div className="mt-10 pt-8 border-t border-[var(--gold)]/10 flex items-center justify-between flex-wrap gap-4">
                            <Link
                                to="/collections/all"
                                className="inline-flex items-center gap-2 font-sans text-xs font-bold uppercase tracking-widest text-[var(--forest)]/50 hover:text-[var(--gold)] transition-colors"
                            >
                                <span>← Tiếp tục tìm kiếm váy cưới</span>
                            </Link>
                            
                            <span className="font-sans text-[10px] text-[var(--forest)]/40 tracking-wider">
                                Miễn phí hoàn tất chỉnh sửa số đo tại xưởng may
                            </span>
                        </div>
                    </div>

                    {/* ── Order Summary Column ── */}
                    <div className="w-full lg:col-span-4">
                        <div className="card-dark p-8 lg:p-10 sticky top-36 shadow-[0_24px_60px_rgba(10,22,18,0.25)] rounded-sm text-[var(--silk)]">
                            <h2 className="font-serif text-2xl text-[var(--gold)] italic mb-8 pb-6 border-b border-[var(--gold)]/20">
                                Đơn Hàng Của Bạn
                            </h2>

                            {/* Line items summary */}
                            <div className="space-y-4 mb-6 max-h-48 overflow-y-auto pr-2 admin-scroll">
                                {cartItems.map((item) => (
                                    <div key={item.cartItemId} className="flex items-center justify-between gap-4 text-xs">
                                        <div className="flex items-center gap-3 min-w-0">
                                            <span className="w-1.5 h-1.5 rounded-full bg-[var(--gold)] shrink-0 animate-pulse" />
                                            <span className="font-sans text-[var(--silk)]/70 truncate">
                                                {item.product?.name || item.name}
                                                {item.quantity > 1 && <span className="ml-1.5 text-[var(--gold)] font-bold">×{item.quantity}</span>}
                                            </span>
                                        </div>
                                        <span className="font-sans text-[var(--silk)]/80 shrink-0 font-medium">
                                            {formatPrice(item.price * item.quantity)}
                                        </span>
                                    </div>
                                ))}
                            </div>

                            {/* Divider */}
                            <div className="border-t border-[var(--gold)]/10 mb-6" />

                            {/* Subtotal */}
                            <div className="flex justify-between items-center mb-3">
                                <span className="font-sans text-sm text-[var(--silk)]/50">Tạm tính</span>
                                <span className="font-sans text-sm text-[var(--silk)] font-semibold">{formatPrice(subtotal)}</span>
                            </div>
                            <div className="flex justify-between items-center mb-6">
                                <span className="font-sans text-sm text-[var(--silk)]/50">Giao hàng & bảo hiểm</span>
                                <span className="font-sans text-xs text-[var(--gold)] italic font-semibold">Tính khi thanh toán</span>
                            </div>

                            {/* Premium Services Banner */}
                            <div className="bg-[var(--forest-soft)] border border-[var(--gold)]/15 rounded-sm p-5 mb-8 space-y-3">
                                <div className="flex items-center gap-2">
                                    <Sparkles size={13} className="text-[var(--gold)]" />
                                    <p className="font-serif text-xs text-[var(--gold-light)] italic font-bold">Dịch Vụ Cao Cấp Đi Kèm:</p>
                                </div>
                                <ul className="text-[10px] font-sans text-[var(--silk)]/60 space-y-1.5 list-disc pl-4 leading-relaxed">
                                    <li>Ủi hấp hơi nước chuyên dụng trước khi bàn giao.</li>
                                    <li>Tặng kèm túi bọc bảo quản váy cưới chống bụi ẩm.</li>
                                    <li>Hỗ trợ chỉnh sửa số đo miễn phí 1 lần tại Showroom.</li>
                                </ul>
                            </div>

                            {/* Total */}
                            <div className="border-t border-[var(--gold)]/20 pt-6 mb-8 flex justify-between items-center">
                                <span className="font-serif text-xl text-[var(--silk)] italic">Tổng tiền</span>
                                <span className="font-sans text-2xl font-bold text-gold-shimmer">
                                    {formatPrice(subtotal)}
                                </span>
                            </div>

                            {/* CTA */}
                            <Link
                                to="/checkout"
                                className="w-full btn-primary flex items-center justify-center gap-3 group text-center py-4"
                            >
                                <span>Tiến hành thanh toán</span>
                                <ArrowRight size={14} className="group-hover:translate-x-1.5 transition-transform duration-300" />
                            </Link>

                            {/* Trust badges */}
                            <div className="mt-8 pt-6 border-t border-[var(--gold)]/10 space-y-4">
                                <div className="flex items-center gap-3 text-[var(--silk)]/40">
                                    <Lock size={12} className="text-[var(--gold)]" />
                                    <span className="font-sans text-[9px] tracking-widest uppercase font-semibold">Bảo mật SSL 256-Bit</span>
                                </div>
                                <div className="flex items-center gap-3 text-[var(--silk)]/40">
                                    <ShieldCheck size={12} className="text-[var(--gold)]" />
                                    <span className="font-sans text-[9px] tracking-widest uppercase font-semibold">100% Chính hãng Renbop Couture</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Cart;
