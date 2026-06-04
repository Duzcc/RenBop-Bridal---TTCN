import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { apiClient } from '../utils/apiClient';
import { Package, ChevronRight, Loader2, ShoppingBag, Calendar, MapPin, FileText, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const STATUS_MAP = {
    PENDING:     { label: 'Chờ thanh toán', color: 'bg-yellow-50 text-yellow-800 border-yellow-200' },
    CONFIRMED:   { label: 'Đã xác nhận',   color: 'bg-blue-50 text-blue-800 border-blue-200' },
    SHIPPED:     { label: 'Đang giao hàng', color: 'bg-purple-50 text-purple-800 border-purple-200' },
    DELIVERED:   { label: 'Đã giao hàng', color: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
    CANCELLED:   { label: 'Đã hủy',        color: 'bg-red-50 text-red-800 border-red-200' },
    IN_PROGRESS: { label: 'Đang thực hiện', color: 'bg-blue-50 text-blue-800 border-blue-200' },
    COMPLETED:   { label: 'Đã hoàn thành', color: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
};

const OrderHistory = () => {
    const [orders, setOrders]   = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError]     = useState('');
    const [expanded, setExpanded] = useState(null); // Expanded order ID

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const res = await apiClient('/orders/me');
                if (res.success) setOrders(res.data?.content || res.data || []);
            } catch (err) {
                setError('Không thể tải lịch sử đơn hàng. Vui lòng thử lại.');
            } finally {
                setLoading(false);
            }
        };
        fetchOrders();
    }, []);

    const formatPrice = (val) =>
        new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);

    if (loading) return (
        <div className="min-h-screen bg-[var(--mist)] flex flex-col items-center justify-center py-32 gap-3 text-[var(--forest)]/40">
            <Loader2 className="animate-spin text-[var(--gold)]" size={32} />
            <span className="font-sans text-xs">Đang tải lịch sử đơn hàng...</span>
        </div>
    );

    if (error) return (
        <div className="min-h-screen bg-[var(--mist)] flex items-center justify-center py-32">
            <div className="text-center p-6 bg-white border border-red-100 max-w-sm rounded-sm">
                <p className="text-sm text-red-600 font-medium font-sans">{error}</p>
            </div>
        </div>
    );

    if (orders.length === 0) return (
        <div className="min-h-screen bg-[var(--mist)] flex flex-col items-center justify-center text-center p-6 pt-32 relative overflow-hidden">
            <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full bg-[var(--gold)]/4 blur-3xl pointer-events-none" />
            
            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-md space-y-6 relative z-10 p-12 glass-light rounded-sm shadow-sm border border-[var(--gold)]/20"
            >
                <div className="w-16 h-16 rounded-full bg-[var(--gold)]/5 border border-[var(--gold)]/15 flex items-center justify-center mx-auto">
                    <ShoppingBag className="text-[var(--gold)]" size={24} strokeWidth={1.2} />
                </div>
                <div className="space-y-2">
                    <span className="font-sans text-[10px] tracking-[0.2em] uppercase text-[var(--gold)] block font-bold">Lịch Sử Mua Hàng</span>
                    <h2 className="font-serif text-3xl italic text-[var(--forest)]">Bạn chưa có đơn hàng nào</h2>
                    <p className="font-sans text-xs text-[var(--forest)]/50 leading-relaxed max-w-xs mx-auto">
                        Hãy bắt đầu hành trình tìm kiếm mẫu váy cưới lộng lẫy và ghi dấu ấn cho ngày hạnh phúc của bạn.
                    </p>
                </div>
                <Link to="/collections/all" className="inline-block btn-primary py-3.5 px-8 mt-2">
                    Khám phá Bộ sưu tập
                </Link>
            </motion.div>
        </div>
    );

    return (
        <div className="min-h-screen bg-[var(--mist)] pt-36 pb-24 relative overflow-hidden">
            {/* Soft backdrop */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full bg-[var(--gold)]/3 blur-[120px] pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] rounded-full bg-[var(--gold)]/3 blur-[120px] pointer-events-none" />

            <div className="container-luxury max-w-3xl relative z-10 space-y-8">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--gold)]/15 pb-6">
                    <div className="space-y-2">
                        <span className="font-sans text-[9px] font-bold tracking-[0.25em] text-[var(--gold)] uppercase block">
                            Atelier Transactions
                        </span>
                        <h1 className="font-serif text-3xl md:text-4xl text-[var(--forest)] italic">Lịch sử đơn hàng</h1>
                    </div>
                    <span className="font-sans text-xs text-[var(--forest)]/40 font-medium font-semibold uppercase tracking-wider">Tổng số: {orders.length} đơn hàng</span>
                </div>

                {/* Orders List */}
                <div className="space-y-6">
                    {orders.map((order, idx) => {
                        const cfg = STATUS_MAP[order.status] || { label: order.status || 'Chờ xử lý', color: 'bg-gray-50 text-gray-700 border-gray-200' };
                        const open = expanded === order.id;

                        return (
                            <motion.div
                                key={order.id}
                                initial={{ opacity: 0, y: 15 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.05, duration: 0.5 }}
                                className="bg-[var(--silk)] border border-[var(--gold)]/20 rounded-sm overflow-hidden shadow-[0_8px_30px_rgba(13,31,26,0.02)]"
                            >
                                {/* Accordion Header */}
                                <button
                                    onClick={() => setExpanded(open ? null : order.id)}
                                    className="w-full flex items-center gap-6 p-6 hover:bg-[var(--mist)]/40 transition-colors text-left"
                                >
                                    <div className="flex-1 min-w-0 space-y-2">
                                        <div className="flex items-center gap-3 flex-wrap">
                                            <span className="font-serif text-lg text-[var(--forest)] italic font-medium">Đơn hàng #{order.id}</span>
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[9px] font-bold border uppercase tracking-wider ${cfg.color}`}>
                                                {cfg.label}
                                            </span>
                                        </div>
                                        <div className="text-[10px] text-[var(--forest)]/40 font-sans tracking-wide uppercase flex items-center gap-2 flex-wrap font-semibold">
                                            <span>
                                                {new Date(order.createdAt).toLocaleDateString('vi-VN', {
                                                    year: 'numeric', month: 'long', day: 'numeric',
                                                    hour: '2-digit', minute: '2-digit'
                                                })}
                                            </span>
                                            <span>•</span>
                                            <span>{(order.items || []).length} sản phẩm</span>
                                        </div>
                                    </div>

                                    <div className="text-right flex-shrink-0">
                                        <span className="font-sans text-sm font-bold text-[var(--gold)] block">
                                            {formatPrice(order.totalAmount)}
                                        </span>
                                    </div>

                                    <ChevronRight size={16} className={`text-[var(--forest)]/30 transition-transform duration-300 flex-shrink-0 ${open ? 'rotate-90 text-[var(--gold)]' : ''}`} />
                                </button>

                                {/* Accordion Details */}
                                <AnimatePresence>
                                    {open && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            transition={{ duration: 0.3 }}
                                            className="border-t border-[var(--gold)]/15 p-6 bg-[var(--mist)]/30 space-y-6"
                                        >
                                            {/* Products Breakdown */}
                                            <div className="space-y-4">
                                                <p className="text-[10px] font-sans font-bold uppercase tracking-widest text-[var(--forest)]/40 flex items-center gap-1.5 pb-2 border-b border-[var(--gold)]/10">
                                                    <FileText size={12} className="text-[var(--gold)]" /> Chi tiết sản phẩm
                                                </p>
                                                <div className="divide-y divide-[var(--gold)]/10">
                                                    {(order.items || []).map(item => (
                                                        <div key={item.id} className="py-3.5 flex items-center gap-4">
                                                            {/* Mini thumbnail */}
                                                            <div className="w-12 h-16 bg-white border border-[var(--gold)]/15 rounded-sm flex-shrink-0 overflow-hidden flex items-center justify-center p-0.5 shadow-sm">
                                                                {item.imageUrl ? (
                                                                    <img src={item.imageUrl} alt={item.productName} className="w-full h-full object-cover" />
                                                                ) : (
                                                                    <div className="w-full h-full bg-[var(--mist)] flex items-center justify-center text-[9px] font-serif text-[var(--gold)]/60">
                                                                        RB
                                                                    </div>
                                                                )}
                                                            </div>
                                                            <div className="flex-1 min-w-0">
                                                                <div className="text-sm font-serif text-[var(--forest)] leading-tight truncate">{item.productName}</div>
                                                                <div className="text-[10px] text-[var(--forest)]/40 font-sans tracking-wider mt-1">Số lượng: x{item.quantity}</div>
                                                            </div>
                                                            <div className="text-sm font-semibold text-[var(--forest)] whitespace-nowrap">
                                                                {formatPrice(item.price * item.quantity)}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>

                                            {/* Shipping Information */}
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <div className="text-xs text-[var(--forest)]/60 bg-white border border-[var(--gold)]/10 rounded-sm p-4 space-y-2 shadow-sm">
                                                    <span className="text-[9px] font-sans font-bold uppercase tracking-widest text-[var(--gold)] flex items-center gap-1">
                                                        <MapPin size={10} /> Địa chỉ giao nhận
                                                    </span>
                                                    <p className="font-sans text-[var(--forest)] leading-relaxed mt-1">
                                                        {order.shippingAddress || 'N/A'}
                                                    </p>
                                                </div>
                                                
                                                {order.note && (
                                                    <div className="text-xs text-[var(--forest)]/60 bg-white border border-[var(--gold)]/10 rounded-sm p-4 space-y-2 shadow-sm">
                                                        <span className="text-[9px] font-sans font-bold uppercase tracking-widest text-[var(--gold)] flex items-center gap-1">
                                                            <Calendar size={10} /> Ghi chú từ khách hàng
                                                        </span>
                                                        <p className="font-sans text-[var(--forest)] italic leading-relaxed mt-1">
                                                            "{order.note}"
                                                        </p>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Order Footer Actions */}
                                            <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[var(--gold)]/10">
                                                {order.status === 'PENDING' ? (
                                                    <Link
                                                        to={`/checkout?orderId=${order.id}`}
                                                        className="btn-primary py-2.5 px-6 text-xs"
                                                    >
                                                        Thanh toán ngay →
                                                    </Link>
                                                ) : (
                                                    <div className="text-[10px] text-[var(--forest)]/40 font-sans flex items-center gap-1">
                                                        <Sparkles size={11} className="text-[var(--gold)]" />
                                                        Vui lòng liên hệ hotline nếu bạn muốn hỗ trợ thay đổi đơn hàng.
                                                    </div>
                                                )}

                                                <span className={`text-[10px] font-bold uppercase tracking-widest px-3.5 py-2 border rounded-sm ${cfg.color}`}>
                                                    Trạng thái: {cfg.label}
                                                </span>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </motion.div>
                        );
                    })}
                </div>

                {/* Back to Profile Page */}
                <div className="text-center pt-8">
                    <Link to="/profile" className="inline-flex items-center gap-2 font-sans text-xs font-bold uppercase tracking-widest text-[var(--forest)]/50 hover:text-[var(--gold)] transition-colors">
                        ← Quay lại trang thành viên
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default OrderHistory;
