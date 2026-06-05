import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { apiClient } from '../utils/apiClient';
import { Minus, Plus, ChevronDown, ChevronUp, Calendar, ArrowLeft, Heart, Share2, Check, Star, Ruler, Info, X, Maximize2, Sparkles, MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

/* ── Accordion Sub-component ─────────────────────────────────────── */
const AccordionItem = ({ title, isOpen, onClick, children }) => (
    <div className="border-b border-champagne/15">
        <button
            onClick={onClick}
            className="w-full py-5 flex justify-between items-center text-left group"
        >
            <span className="font-sans text-[11px] font-bold uppercase tracking-[0.2em] text-charcoal group-hover:text-champagne transition-colors duration-300">
                {title}
            </span>
            <motion.div animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}>
                <ChevronDown size={14} className="text-champagne" />
            </motion.div>
        </button>
        <AnimatePresence initial={false}>
            {isOpen && (
                <motion.div
                    key="content"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="overflow-hidden"
                >
                    <div className="pb-6 text-xs sm:text-sm font-sans text-charcoal/60 leading-relaxed space-y-2">
                        {children}
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    </div>
);

// Guide for Bride's Measurement
const MEASUREMENT_STEPS = [
    { name: 'Vòng Ngực (Bust)', desc: 'Đo quanh phần nở nhất của ngực, giữ thước dây song song với mặt đất.', icon: '👗' },
    { name: 'Vòng Eo (Waist)', desc: 'Đo quanh phần nhỏ nhất của eo, cách rốn khoảng 2-3 cm về phía trên.', icon: '⏳' },
    { name: 'Vòng Mông (Hip)', desc: 'Khép chân và đo quanh phần nở nhất của mông.', icon: '🍑' },
    { name: 'Rộng Vai (Shoulder)', desc: 'Đo từ đỉnh xương vai bên trái thẳng sang đỉnh xương vai bên phải.', icon: '📏' },
    { name: 'Dài Tay (Arm Length)', desc: 'Đo từ đỉnh vai xuôi dọc theo cánh tay đến phần xương cổ tay.', icon: '🧤' }
];

// Sample real bride review stories for this specific dress
const SAMPLE_REVIEWS = [
    {
        name: 'Trần Khánh Vy',
        date: '15/05/2026',
        rating: 5,
        comment: 'Chiếc váy thực sự là một giấc mơ! Chất liệu ren thêu thủ công cực kỳ tinh xảo, mặc lên người nhẹ tênh và ôm sát vòng eo rất tự nhiên. Ai ở lễ cưới cũng khen ngợi hết lời.',
        image: '/images/a13.webp',
        dressType: 'Đặt May Đo Độc Bản'
    },
    {
        name: 'Hoàng Minh Thư',
        date: '28/04/2026',
        rating: 5,
        comment: 'Dịch vụ may đo và chỉnh sửa của các chuyên viên Renbop siêu tận tâm. Form váy ôm dáng che khuyết điểm rất tốt. Vải lót mặc êm da không hề bị ráp.',
        image: '/images/a14.webp',
        dressType: 'Thuê Cho Lễ Đường'
    }
];

/* ── Main Component ──────────────────────────────────────────────── */
const ProductDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user, isAuthenticated } = useAuth();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [relatedProducts, setRelatedProducts] = useState([]);
    const [activeImg, setActiveImg] = useState(0);
    const { addToCart } = useCart();

    const [selectedSize, setSelectedSize] = useState('');
    const [selectedProductItemId, setSelectedProductItemId] = useState(null);
    const [quantity, setQuantity] = useState(1);
    const [openAccordion, setOpenAccordion] = useState('details');
    const [isWishlisted, setIsWishlisted] = useState(false);
    const [cartSuccess, setCartSuccess] = useState(false);

    const [orderType, setOrderType] = useState('RENTAL');
    const [rentalDates, setRentalDates] = useState({ start: '', end: '' });
    const [notes, setNotes] = useState('');
    const [measurements, setMeasurements] = useState({ bust: '', waist: '', hip: '', shoulder: '', armLength: '' });

    const [isBookingOpen, setIsBookingOpen] = useState(false);
    const [bookingForm, setBookingForm] = useState({ fullName: '', phone: '', date: '', time: '', notes: '', showroom: '' });
    const [bookingSuccess, setBookingSuccess] = useState(false);

    // Lightbox image state
    const [isLightboxOpen, setIsLightboxOpen] = useState(false);
    // Measurement guide modal state
    const [isGuideOpen, setIsGuideOpen] = useState(false);

    useEffect(() => {
        if (product) {
            setBookingForm(prev => ({
                ...prev,
                fullName: user?.fullName || prev.fullName || '',
                phone: user?.phoneNumber || prev.phone || '',
                notes: `Tư vấn mẫu váy: ${product.name}`,
                showroom: 'Hà Nội — 99 Trần Hòa, Hoàng Mai'
            }));
        }
    }, [product, user]);

    useEffect(() => {
        const fetchProductData = async () => {
            setLoading(true);
            try {
                const res = await apiClient(`/products/${id}`);
                if (res.success && res.data) {
                    setProduct(res.data);
                    setActiveImg(0);
                    const relatedRes = await apiClient(`/products?size=4&categorySlug=${res.data.category?.slug || ''}`);
                    if (relatedRes.success && relatedRes.data) {
                        // Filter out current product
                        setRelatedProducts(relatedRes.data.content.filter(p => p.id !== res.data.id));
                    }
                }
            } catch (err) {
                console.error('Lỗi khi tải sản phẩm:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchProductData();
        window.scrollTo(0, 0);
    }, [id]);

    const handleSizeSelect = (size) => {
        setSelectedSize(size);
        const availableItems = product?.items?.filter(i => i.status === 'AVAILABLE') || [];
        const item = availableItems.find(i => i.size === size);
        setSelectedProductItemId(item ? item.id : null);
    };

    const handleAddToCart = () => {
        if (orderType !== 'TAILORING' && !selectedSize) {
            alert('Vui lòng chọn Size.');
            return;
        }
        if (orderType === 'RENTAL') {
            if (!rentalDates.start || !rentalDates.end) { alert('Vui lòng chọn Ngày Nhận và Ngày Trả.'); return; }
            if (new Date(rentalDates.start) >= new Date(rentalDates.end)) { alert('Ngày Trả phải sau Ngày Nhận.'); return; }
        }
        if (orderType === 'TAILORING') {
            const { bust, waist, hip } = measurements;
            if (!bust || !waist || !hip) {
                alert('Vui lòng cung cấp ít nhất Vòng Ngực, Vòng Eo và Vòng Mông để đặt may đo.');
                return;
            }
        }
        addToCart({
            product,
            quantity: orderType === 'TAILORING' ? 1 : quantity,
            orderType,
            productItemId: orderType === 'TAILORING' ? null : selectedProductItemId,
            size: orderType === 'TAILORING' ? 'May Đo' : selectedSize,
            rentalStartDate: orderType === 'RENTAL' ? rentalDates.start : null,
            rentalEndDate: orderType === 'RENTAL' ? rentalDates.end : null,
            notes,
            price: product.salePrice || product.price || product.basePrice || 0,
            measurements: orderType === 'TAILORING' ? measurements : null,
        });
        setCartSuccess(true);
        setTimeout(() => setCartSuccess(false), 2500);
    };

    const handleBookAppointment = async (e) => {
        e.preventDefault();
        if (!isAuthenticated) {
            alert('Vui lòng đăng nhập trước khi đặt lịch hẹn thử váy.');
            navigate('/login', { state: { from: `/product/${id}` } });
            return;
        }
        if (!bookingForm.fullName || !bookingForm.phone || !bookingForm.date || !bookingForm.time || !bookingForm.showroom) {
            alert('Vui lòng điền đầy đủ thông tin bắt buộc.');
            return;
        }
        try {
            const localDateTimeStr = `${bookingForm.date}T${bookingForm.time}:00`;
            const fittingDate = new Date(localDateTimeStr).toISOString();

            const payload = {
                customerName: bookingForm.fullName,
                customerPhone: bookingForm.phone,
                showroom: bookingForm.showroom,
                fittingDate,
                notes: bookingForm.notes,
                productId: product.id
            };

            const res = await apiClient('/fitting-sessions', {
                method: 'POST',
                body: JSON.stringify(payload)
            });

            if (res.success) {
                setBookingSuccess(true);
            } else {
                alert(res.message || 'Đặt lịch thất bại. Vui lòng thử lại.');
            }
        } catch (err) {
            console.error('Lỗi khi đặt lịch hẹn:', err);
            alert(err.message || 'Có lỗi xảy ra khi kết nối hệ thống. Vui lòng thử lại.');
        }
    };

    /* ── Loading & error states ── */
    if (loading) return (
        <div className="min-h-screen bg-[#FAF9F5] flex items-center justify-center">
            <div className="flex flex-col items-center gap-4">
                <div className="w-12 h-12 border-2 border-champagne border-t-transparent rounded-full animate-spin" />
                <p className="font-sans text-xs text-champagne tracking-[0.25em] uppercase animate-pulse">Đang bày trí không gian...</p>
            </div>
        </div>
    );
    if (!product) return (
        <div className="min-h-screen bg-[#FAF9F5] flex items-center justify-center">
            <div className="text-center max-w-sm px-4">
                <p className="font-serif italic text-lg text-charcoal/50 mb-6">Không tìm thấy tác phẩm này.</p>
                <Link to="/collections/all" className="btn-primary px-6 py-3 text-[10px] tracking-widest font-sans font-bold uppercase bg-charcoal text-white hover:bg-champagne transition-all">
                    Quay Lại BST
                </Link>
            </div>
        </div>
    );

    const galleryImages = product.imageUrls?.length > 0
        ? product.imageUrls
        : ['/images/a1.webp'];

    const availableItems = product.items?.filter(i => i.status === 'AVAILABLE') || [];
    const availableSizes = [...new Set(availableItems.map(i => i.size))];
    const formatVND = (val) => new Intl.NumberFormat('vi-VN').format(val) + ' ₫';

    const orderTypes = [
        { key: 'RENTAL', label: 'Thuê Đồ', desc: 'Giữ váy trong 3 ngày, hỗ trợ chỉnh sửa phom dáng.' },
        { key: 'PURCHASE', label: 'Mua Đứt', desc: 'Sở hữu váy thiết kế mới 100% hoàn hảo.' },
        { key: 'TAILORING', label: 'Đặt May Đo', desc: 'Đo ni đóng giày theo số đo riêng độc bản.' },
    ];

    return (
        <div className="min-h-screen bg-[#FAF9F5]">
            {/* ── Breadcrumbs ── */}
            <div className="border-b border-champagne/10 bg-white/70 backdrop-blur-md sticky top-[72px] z-20">
                <div className="container-luxury py-3.5 flex items-center justify-between">
                    <nav className="flex items-center gap-2 font-sans text-[9px] tracking-[0.2em] uppercase text-charcoal/40">
                        <Link to="/" className="hover:text-champagne transition-colors">Trang chủ</Link>
                        <span>/</span>
                        <Link to="/collections/all" className="hover:text-champagne transition-colors">BST</Link>
                        <span>/</span>
                        <span className="text-champagne font-semibold truncate max-w-[150px] sm:max-w-[250px]">{product.name}</span>
                    </nav>
                    <Link to="/collections/all" className="flex items-center gap-1 font-sans text-[9px] tracking-widest uppercase text-charcoal/50 hover:text-champagne transition-colors">
                        <ArrowLeft size={10} /> Quay Lại
                    </Link>
                </div>
            </div>

            <div className="container-luxury pt-10 pb-32">
                {/* ── Editorial Product Grid ── */}
                <div className="flex flex-col lg:flex-row gap-12 xl:gap-20 items-start">
                    
                    {/* Left: Premium Image Gallery */}
                    <div className="w-full lg:w-[58%] flex flex-col md:flex-row gap-5">
                        {/* Vertical Thumbnail rail for larger screens */}
                        {galleryImages.length > 1 && (
                            <div className="flex md:flex-col gap-3 order-2 md:order-1 overflow-x-auto md:overflow-visible py-1 md:py-0 justify-start scrollbar-none">
                                {galleryImages.map((img, i) => (
                                    <button
                                        key={i}
                                        onClick={() => setActiveImg(i)}
                                        className={`flex-shrink-0 w-16 h-24 md:w-20 md:h-28 overflow-hidden transition-all duration-350 border ${
                                            activeImg === i
                                                ? 'border-champagne scale-102 ring-1 ring-champagne/30 shadow-md'
                                                : 'border-transparent opacity-60 hover:opacity-90'
                                        }`}
                                    >
                                        <img src={img} alt={`Ảnh sản phẩm ${i + 1}`} className="w-full h-full object-cover" />
                                    </button>
                                ))}
                            </div>
                        )}

                        {/* Main Lookbook Stage */}
                        <div className="relative flex-1 order-1 md:order-2 bg-[#F3EFE9] border border-champagne/10 overflow-hidden group">
                            <AnimatePresence mode="wait">
                                <motion.img
                                    key={activeImg}
                                    src={galleryImages[activeImg]}
                                    alt={`${product.name} — lookbook ${activeImg + 1}`}
                                    className="w-full object-cover transition-transform duration-700 hover:scale-105"
                                    style={{ aspectRatio: '2/3' }}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: 0.4 }}
                                />
                            </AnimatePresence>

                            {/* Maximizer Icon overlay on hover */}
                            <button
                                onClick={() => setIsLightboxOpen(true)}
                                className="absolute right-4 bottom-4 w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm border border-champagne/20 shadow-lg flex items-center justify-center text-charcoal hover:bg-champagne hover:text-white transition-all duration-300 opacity-0 group-hover:opacity-100 z-10"
                                title="Xem phóng to hình ảnh"
                            >
                                <Maximize2 size={16} />
                            </button>

                            {/* Navigation Arrows */}
                            {galleryImages.length > 1 && (
                                <>
                                    <button
                                        onClick={() => setActiveImg(i => (i - 1 + galleryImages.length) % galleryImages.length)}
                                        className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 backdrop-blur-sm border border-champagne/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 shadow-md hover:bg-champagne hover:text-white"
                                        aria-label="Previous image"
                                    >
                                        <ChevronDown size={18} className="rotate-90" />
                                    </button>
                                    <button
                                        onClick={() => setActiveImg(i => (i + 1) % galleryImages.length)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 backdrop-blur-sm border border-champagne/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 shadow-md hover:bg-champagne hover:text-white"
                                        aria-label="Next image"
                                    >
                                        <ChevronDown size={18} className="-rotate-90" />
                                    </button>
                                </>
                            )}

                            {/* Luxury Ribbons */}
                            <div className="absolute top-4 left-4 flex flex-col gap-2 z-10">
                                {product.isNew && (
                                    <span className="bg-white/95 text-charcoal border border-champagne/30 text-[9px] font-bold tracking-[0.25em] uppercase px-3.5 py-1.5 shadow-sm">
                                        Nàng thơ mới
                                    </span>
                                )}
                                {product.salePrice && (
                                    <span className="bg-champagne text-white text-[9px] font-bold tracking-[0.2em] uppercase px-3.5 py-1.5 shadow-sm">
                                        Hưởng Đặc Quyền
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Right: Sticky Details & Custom Form Panel */}
                    <div className="w-full lg:w-[42%]">
                        <div className="lg:sticky lg:top-36 space-y-8">
                            
                            {/* Header Info */}
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <span className="font-sans text-[10px] font-bold tracking-[0.25em] text-champagne uppercase">
                                        {product.category?.name || 'Haute Couture'}
                                    </span>
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => setIsWishlisted(v => !v)}
                                            className={`w-10 h-10 flex items-center justify-center border transition-all duration-300 rounded-full bg-white/50 hover:bg-white shadow-sm ${
                                                isWishlisted ? 'text-rose-500 border-rose-200 bg-rose-50/20' : 'text-charcoal/40 border-charcoal/10 hover:border-champagne'
                                            }`}
                                            title="Yêu thích thiết kế"
                                        >
                                            <Heart size={15} fill={isWishlisted ? 'currentColor' : 'none'} />
                                        </button>
                                        <button
                                            className="w-10 h-10 flex items-center justify-center border border-charcoal/10 rounded-full bg-white/50 hover:bg-white text-charcoal/40 hover:text-champagne transition-all duration-300 shadow-sm"
                                            title="Chia sẻ tác phẩm"
                                        >
                                            <Share2 size={14} />
                                        </button>
                                    </div>
                                </div>

                                <h1 className="font-serif text-3xl md:text-4xl text-charcoal leading-tight">
                                    {product.name}
                                </h1>

                                {/* Price Box */}
                                <div className="flex items-baseline gap-4 bg-champagne/5 border border-champagne/15 px-5 py-3.5">
                                    <span className="font-sans text-2xl text-champagne font-bold tracking-wide">
                                        {formatVND(product.salePrice || product.price || product.basePrice || 0)}
                                    </span>
                                    {product.salePrice && (
                                        <span className="font-sans text-sm text-charcoal/30 line-through">
                                            {formatVND(product.price || product.basePrice || 0)}
                                        </span>
                                    )}
                                </div>

                                {product.description && (
                                    <p className="font-sans text-xs sm:text-sm text-charcoal/60 leading-relaxed pt-2">
                                        {product.description}
                                    </p>
                                )}
                            </div>

                            <hr className="border-champagne/15" />

                            {/* ── Order Type Tabs & Info ── */}
                            <div className="space-y-3">
                                <span className="font-sans text-[10px] font-bold uppercase tracking-[0.2em] text-charcoal/40 flex items-center gap-1.5">
                                    <Sparkles size={11} className="text-champagne" />
                                    Hình thức đặt hàng
                                </span>
                                <div className="grid grid-cols-3 gap-2">
                                    {orderTypes.map(({ key, label }) => (
                                        <button
                                            key={key}
                                            onClick={() => setOrderType(key)}
                                            className={`py-3 text-[10px] font-bold uppercase tracking-widest border transition-all duration-350 ${
                                                orderType === key
                                                    ? 'border-champagne bg-champagne text-white shadow-lg shadow-champagne/25'
                                                    : 'border-charcoal/10 bg-white/50 text-charcoal/50 hover:border-champagne hover:text-champagne hover:bg-white'
                                            }`}
                                        >
                                            {label}
                                        </button>
                                    ))}
                                </div>
                                <p className="font-serif italic text-[11px] text-champagne/80 mt-1 pl-1">
                                    * {orderTypes.find(t => t.key === orderType)?.desc}
                                </p>
                            </div>

                            {/* ── Dynamic Order Form Fields ── */}
                            <div className="bg-white/40 border border-charcoal/5 p-5 space-y-5 rounded-sm">
                                {/* Size Selector for Rental & Purchase */}
                                <AnimatePresence mode="wait">
                                    {orderType !== 'TAILORING' && (
                                        <motion.div
                                            key={`size-${orderType}`}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -10 }}
                                            transition={{ duration: 0.25 }}
                                            className="space-y-3"
                                        >
                                            <div className="flex justify-between items-center">
                                                <span className="font-sans text-[10px] font-bold uppercase tracking-[0.2em] text-charcoal/45">
                                                    Chọn Size Cơ Bản
                                                </span>
                                                <button
                                                    onClick={() => setIsGuideOpen(true)}
                                                    className="font-sans text-[9px] font-bold uppercase tracking-widest text-champagne/80 hover:text-champagne transition-colors flex items-center gap-1"
                                                >
                                                    <Ruler size={12} /> Hướng Dẫn Chọn Size
                                                </button>
                                            </div>

                                            {availableSizes.length > 0 ? (
                                                <div className="flex flex-wrap gap-2.5">
                                                    {availableSizes.map(size => (
                                                        <button
                                                            key={size}
                                                            onClick={() => handleSizeSelect(size)}
                                                            className={`w-12 h-12 border text-xs font-bold transition-all duration-300 rounded-none ${
                                                                selectedSize === size
                                                                    ? 'border-charcoal bg-charcoal text-[#FAF9F5] shadow-md'
                                                                    : 'border-charcoal/10 bg-white/50 text-charcoal/70 hover:border-champagne hover:text-champagne hover:bg-white'
                                                            }`}
                                                        >
                                                            {size}
                                                        </button>
                                                    ))}
                                                </div>
                                            ) : (
                                                <p className="font-sans text-[11px] text-red-500/80 italic bg-red-50/50 px-4 py-3 border border-red-100 flex items-center gap-2">
                                                    <Info size={14} /> Hiện hết size sẵn có. Nàng thơ vui lòng chọn "Đặt May Đo".
                                                </p>
                                            )}
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                {/* Rental Date Fields */}
                                <AnimatePresence mode="wait">
                                    {orderType === 'RENTAL' && (
                                        <motion.div
                                            key="rental-dates"
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -10 }}
                                            transition={{ duration: 0.25 }}
                                            className="space-y-3"
                                        >
                                            <span className="font-sans text-[10px] font-bold uppercase tracking-[0.2em] text-charcoal/45 block">
                                                Thời gian thuê dự kiến
                                            </span>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-1.5">
                                                    <label className="text-[9px] text-charcoal/40 uppercase tracking-widest block font-sans font-bold">Ngày Nhận *</label>
                                                    <input
                                                        type="date"
                                                        value={rentalDates.start}
                                                        onChange={e => setRentalDates(p => ({ ...p, start: e.target.value }))}
                                                        className="w-full p-3 border border-charcoal/10 text-xs text-charcoal bg-white/80 focus:border-champagne focus:bg-white outline-none transition-all"
                                                    />
                                                </div>
                                                <div className="space-y-1.5">
                                                    <label className="text-[9px] text-charcoal/40 uppercase tracking-widest block font-sans font-bold">Ngày Trả *</label>
                                                    <input
                                                        type="date"
                                                        value={rentalDates.end}
                                                        onChange={e => setRentalDates(p => ({ ...p, end: e.target.value }))}
                                                        className="w-full p-3 border border-charcoal/10 text-xs text-charcoal bg-white/80 focus:border-champagne focus:bg-white outline-none transition-all"
                                                    />
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                {/* Tailoring Measurements Fields */}
                                <AnimatePresence mode="wait">
                                    {orderType === 'TAILORING' && (
                                        <motion.div
                                            key="tailoring"
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -10 }}
                                            transition={{ duration: 0.25 }}
                                            className="space-y-4"
                                        >
                                            <div className="flex justify-between items-center">
                                                <span className="font-sans text-[10px] font-bold uppercase tracking-[0.2em] text-charcoal/45 block">
                                                    Số Đo May Đo <span className="text-charcoal/30 normal-case tracking-normal">(đơn vị: cm)</span>
                                                </span>
                                                <button
                                                    onClick={() => setIsGuideOpen(true)}
                                                    className="font-sans text-[9px] font-bold uppercase tracking-widest text-champagne/80 hover:text-champagne transition-colors flex items-center gap-1"
                                                >
                                                    <Ruler size={12} /> Hướng Dẫn Tự Đo
                                                </button>
                                            </div>

                                            <div className="grid grid-cols-2 gap-3.5">
                                                {[
                                                    { key: 'bust', label: 'Vòng Ngực' },
                                                    { key: 'waist', label: 'Vòng Eo' },
                                                    { key: 'hip', label: 'Vòng Mông' },
                                                    { key: 'shoulder', label: 'Rộng Vai' },
                                                ].map(({ key, label }) => (
                                                    <div key={key} className="relative">
                                                        <input
                                                            type="number"
                                                            step="0.1"
                                                            required
                                                            value={measurements[key]}
                                                            onChange={e => setMeasurements(m => ({ ...m, [key]: e.target.value }))}
                                                            placeholder=" "
                                                            className="w-full px-3.5 py-3 border border-charcoal/10 text-xs bg-white/80 focus:border-champagne focus:bg-white outline-none transition-all peer"
                                                        />
                                                        <label className={`absolute left-3.5 text-charcoal/35 text-[10px] uppercase tracking-wider transition-all duration-200 pointer-events-none
                                                            ${measurements[key] ? 'top-1 text-[8px] text-champagne font-bold' : 'top-3.5'}`}>
                                                            {label} (cm) *
                                                        </label>
                                                    </div>
                                                ))}
                                                <div className="col-span-2 relative">
                                                    <input
                                                        type="number"
                                                        step="0.1"
                                                        value={measurements.armLength}
                                                        onChange={e => setMeasurements(m => ({ ...m, armLength: e.target.value }))}
                                                        placeholder=" "
                                                        className="w-full px-3.5 py-3 border border-charcoal/10 text-xs bg-white/80 focus:border-champagne focus:bg-white outline-none transition-all peer"
                                                    />
                                                    <label className={`absolute left-3.5 text-charcoal/35 text-[10px] uppercase tracking-wider transition-all duration-200 pointer-events-none
                                                        ${measurements.armLength ? 'top-1 text-[8px] text-champagne font-bold' : 'top-3.5'}`}>
                                                        Dài Cánh Tay (cm)
                                                    </label>
                                                </div>
                                            </div>

                                            <textarea
                                                rows="2.5"
                                                placeholder="Ghi chú yêu cầu may đo riêng (VD: Thêm đuôi dài 50cm, thêm ren tay...)"
                                                value={notes}
                                                onChange={e => setNotes(e.target.value)}
                                                className="w-full p-3.5 border border-charcoal/10 text-xs text-charcoal/80 bg-white/80 focus:border-champagne focus:bg-white outline-none resize-none font-sans placeholder-charcoal/30 transition-all"
                                            />
                                            <p className="font-serif text-[11px] text-champagne/80 italic leading-relaxed">
                                                * Chuyên viên Haute Couture sẽ gọi điện tư vấn tỉ mỉ và xác nhận lại bảng số đo trước khi may rập.
                                            </p>
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                {/* Quantity for Non-Tailoring options */}
                                {orderType !== 'TAILORING' && (
                                    <div className="flex items-center justify-between pt-2">
                                        <span className="font-sans text-[10px] font-bold uppercase tracking-[0.2em] text-charcoal/45">
                                            Số Lượng
                                        </span>
                                        <div className="inline-flex items-center border border-charcoal/10 bg-white/80 rounded-none overflow-hidden">
                                            <button
                                                onClick={() => setQuantity(q => Math.max(1, q - 1))}
                                                className="w-10 h-10 flex items-center justify-center text-charcoal/40 hover:text-charcoal hover:bg-champagne/10 transition-colors"
                                                aria-label="Decrease quantity"
                                            >
                                                <Minus size={12} />
                                            </button>
                                            <div className="w-10 h-10 flex items-center justify-center font-sans text-xs font-bold text-charcoal border-x border-charcoal/5">
                                                {quantity}
                                            </div>
                                            <button
                                                onClick={() => setQuantity(q => q + 1)}
                                                className="w-10 h-10 flex items-center justify-center text-charcoal/40 hover:text-charcoal hover:bg-champagne/10 transition-colors"
                                                aria-label="Increase quantity"
                                            >
                                                <Plus size={12} />
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Add to Cart Actions */}
                            <div className="space-y-3.5">
                                <motion.button
                                    id="add-to-cart-btn"
                                    onClick={handleAddToCart}
                                    whileTap={{ scale: 0.98 }}
                                    className={`w-full py-4 font-sans text-[11px] font-bold uppercase tracking-[0.22em] transition-all duration-300 flex items-center justify-center gap-3 shadow-lg shadow-charcoal/10 ${
                                        cartSuccess
                                            ? 'bg-green-600 text-white'
                                            : 'bg-charcoal text-white hover:bg-champagne hover:shadow-champagne/20 hover:shadow-xl'
                                    }`}
                                >
                                    {cartSuccess ? (
                                        <>
                                            <Check size={14} />
                                            Đã Thêm Vào Giỏ Hàng
                                        </>
                                    ) : (
                                        'Thêm Vào Giỏ Tác Phẩm'
                                    )}
                                </motion.button>

                                <button
                                    id="book-appointment-btn"
                                    onClick={() => { setIsBookingOpen(true); setBookingSuccess(false); }}
                                    className="w-full flex items-center justify-center gap-2.5 py-4 border border-champagne/30 text-champagne bg-champagne/5 font-sans text-[11px] font-bold uppercase tracking-[0.2em] hover:bg-champagne hover:text-white transition-all duration-300 shadow-sm"
                                >
                                    <Calendar size={14} />
                                    Đặt Lịch Hẹn Thử Váy Showroom
                                </button>
                            </div>

                            {/* SSL & Trust badges */}
                            <div className="grid grid-cols-3 gap-3">
                                {[
                                    { label: 'Bảo Mật SSL', sub: 'Mã hóa 256-bit' },
                                    { label: 'Thử Váy VIP', sub: 'Không gian riêng' },
                                    { label: 'Hỗ Trợ May Đo', sub: 'Chuyên viên riêng' },
                                ].map(({ label, sub }) => (
                                    <div key={label} className="text-center p-3 border border-champagne/10 bg-[#FAF9F5]/80">
                                        <p className="font-sans text-[9px] font-bold tracking-widest text-charcoal/50 uppercase">{label}</p>
                                        <p className="font-sans text-[9px] text-champagne font-semibold mt-0.5">{sub}</p>
                                    </div>
                                ))}
                            </div>

                            {/* Informational Accordions */}
                            <div className="border-t border-champagne/15">
                                <AccordionItem
                                    title="Chi Tiết Tác Phẩm & Phom Dáng"
                                    isOpen={openAccordion === 'details'}
                                    onClick={() => setOpenAccordion(openAccordion === 'details' ? null : 'details')}
                                >
                                    <ul className="space-y-2">
                                        <li className="flex items-center gap-2">
                                            <span className="w-1.5 h-1.5 rounded-full bg-champagne" />
                                            <span><strong>Phom Dáng:</strong> Ball Gown (Công chúa bồng bềnh) tôn eo tối đa.</span>
                                        </li>
                                        <li className="flex items-center gap-2">
                                            <span className="w-1.5 h-1.5 rounded-full bg-champagne" />
                                            <span><strong>Chất Liệu:</strong> Ren thêu nổi Pháp Chantilly, Tulle đa lớp lấp lánh cao cấp.</span>
                                        </li>
                                        <li className="flex items-center gap-2">
                                            <span className="w-1.5 h-1.5 rounded-full bg-champagne" />
                                            <span><strong>Chi Tiết:</strong> Đính đá Swarovski và hạt cườm lấp lánh dọc thân váy thủ công.</span>
                                        </li>
                                        <li className="flex items-center gap-2">
                                            <span className="w-1.5 h-1.5 rounded-full bg-champagne" />
                                            <span><strong>Đặc Tính:</strong> Lớp lót cotton tự nhiên thoáng khí, corset định hình giấu eo độc quyền.</span>
                                        </li>
                                    </ul>
                                </AccordionItem>
                                <AccordionItem
                                    title="Dịch Vụ Tư Vấn Fitting VIP"
                                    isOpen={openAccordion === 'shipping'}
                                    onClick={() => setOpenAccordion(openAccordion === 'shipping' ? null : 'shipping')}
                                >
                                    <p className="leading-relaxed">
                                        Khách hàng đặt lịch thử váy sẽ được tận hưởng không gian riêng tư VIP, trà champagne miễn phí và chuyên viên thiết kế trực tiếp tư vấn dáng váy, đo đạc thông số. Chúng tôi hỗ trợ giao váy may đo tận nơi và chỉnh sửa không giới hạn đến khi cô dâu hoàn hảo nhất.
                                    </p>
                                </AccordionItem>
                                <AccordionItem
                                    title="Hướng Dẫn Chăm Sóc Váy Cưới"
                                    isOpen={openAccordion === 'care'}
                                    onClick={() => setOpenAccordion(openAccordion === 'care' ? null : 'care')}
                                >
                                    <p className="leading-relaxed">
                                        Váy cưới chất liệu tơ tằm và ren chỉ nên giặt khô chuyên nghiệp tại các đơn vị cao cấp. Tránh tiếp xúc nước hoa trực tiếp lên ren và hạt đá Swarovski. Bảo quản phẳng trong túi vải thoáng khí chống ẩm và ánh nắng mặt trời trực tiếp.
                                    </p>
                                </AccordionItem>
                            </div>

                        </div>
                    </div>
                </div>

                {/* ── Real Brides Testimonials / Review Gallery ── */}
                <section className="mt-32 border-t border-champagne/15 pt-20">
                    <div className="text-center max-w-xl mx-auto mb-16">
                        <span className="font-sans text-[10px] font-bold tracking-[0.25em] text-champagne uppercase block mb-3">
                            Real Brides' Stories
                        </span>
                        <h2 className="font-serif text-3xl md:text-5xl text-charcoal">
                            Vẻ Đẹp Thực Tế Trên Lễ Đường
                        </h2>
                        <p className="font-sans text-xs text-charcoal/45 mt-3 leading-relaxed">
                            Cảm nhận hạnh phúc trọn vẹn của những nàng thơ đã trao niềm tin cho chiếc váy cưới thiết kế độc bản này trong ngày đẹp nhất đời.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                        {SAMPLE_REVIEWS.map((rev, idx) => (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.6, delay: idx * 0.15 }}
                                className="bg-[#FAF9F5] border border-champagne/10 p-6 flex flex-col sm:flex-row gap-5 shadow-sm hover:shadow-md transition-shadow"
                            >
                                <div className="w-full sm:w-1/3 aspect-[3/4] overflow-hidden bg-gray-100 flex-shrink-0">
                                    <img src={rev.image} alt={rev.name} className="w-full h-full object-cover" />
                                </div>
                                <div className="flex-1 flex flex-col justify-between space-y-4">
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between">
                                            <h4 className="font-serif text-base text-charcoal">{rev.name}</h4>
                                            <span className="font-sans text-[8px] font-bold uppercase tracking-widest text-champagne border border-champagne/20 px-2 py-0.5">
                                                {rev.dressType}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-0.5 text-amber-400">
                                            {[...Array(rev.rating)].map((_, i) => (
                                                <Star key={i} size={11} fill="currentColor" />
                                            ))}
                                        </div>
                                        <p className="font-serif italic text-xs sm:text-sm text-charcoal/65 leading-relaxed">
                                            &ldquo;{rev.comment}&rdquo;
                                        </p>
                                    </div>
                                    <span className="text-[10px] font-sans text-charcoal/30 block text-right">{rev.date}</span>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </section>

                {/* ── Related Products / Complete the Look ── */}
                {relatedProducts.length > 0 && (
                    <section className="mt-32 border-t border-champagne/15 pt-20">
                        <div className="text-center mb-14">
                            <span className="font-sans text-[10px] font-bold tracking-[0.25em] text-champagne uppercase mb-3 block">
                                Complete The Look
                            </span>
                            <h2 className="font-serif text-3xl md:text-5xl text-charcoal">
                                Cảm Hứng Phối Hợp Tuyệt Mỹ
                            </h2>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
                            {relatedProducts.slice(0, 4).map((p, i) => (
                                <motion.div
                                    key={p.id}
                                    initial={{ opacity: 0, y: 25 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ duration: 0.65, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
                                >
                                    <Link to={`/products/${p.id}`} className="group block">
                                        <div className="aspect-[2/3] overflow-hidden mb-4 bg-[#F3EFE9] border border-charcoal/5 relative">
                                            <img
                                                src={p.imageUrls?.[0] || '/images/a1.webp'}
                                                alt={p.name}
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                                            />
                                            <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                                        </div>
                                        <h3 className="font-serif text-sm sm:text-base text-charcoal group-hover:text-champagne transition-colors duration-300 leading-snug">
                                            {p.name}
                                        </h3>
                                        <p className="font-sans text-xs text-champagne font-bold mt-1.5">
                                            {new Intl.NumberFormat('vi-VN').format(p.salePrice || p.price || p.basePrice || 0)} ₫
                                        </p>
                                    </Link>
                                </motion.div>
                            ))}
                        </div>
                    </section>
                )}
            </div>

            {/* ── Lightbox Zoom Modal ── */}
            <AnimatePresence>
                {isLightboxOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/95 z-55 flex items-center justify-center p-4 backdrop-blur-md"
                        onClick={() => setIsLightboxOpen(false)}
                    >
                        <button
                            onClick={() => setIsLightboxOpen(false)}
                            className="absolute top-5 right-5 text-white/60 hover:text-white transition-colors w-10 h-10 rounded-full border border-white/10 flex items-center justify-center"
                            aria-label="Close Lightbox"
                        >
                            <X size={20} />
                        </button>
                        <motion.img
                            initial={{ scale: 0.95 }}
                            animate={{ scale: 1 }}
                            exit={{ scale: 0.95 }}
                            src={galleryImages[activeImg]}
                            alt={product.name}
                            className="max-h-[90vh] max-w-[90vw] object-contain shadow-2xl border border-white/5"
                        />
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ── Measurement Guide Modal ── */}
            <AnimatePresence>
                {isGuideOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/60 z-55 flex items-center justify-center p-4 backdrop-blur-sm"
                        onClick={(e) => { if (e.target === e.currentTarget) setIsGuideOpen(false); }}
                    >
                        <motion.div
                            initial={{ scale: 0.96, opacity: 0, y: 15 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.96, opacity: 0, y: 15 }}
                            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                            className="bg-[#FAF9F5] border border-champagne/20 max-w-lg w-full relative shadow-2xl overflow-hidden rounded-none"
                        >
                            <div className="h-1 bg-gradient-to-r from-champagne/50 via-champagne to-champagne/50" />
                            <button
                                onClick={() => setIsGuideOpen(false)}
                                className="absolute top-5 right-5 w-8 h-8 flex items-center justify-center text-charcoal/40 hover:text-charcoal transition-colors border border-charcoal/10 rounded-full hover:bg-gray-50"
                                aria-label="Close guide"
                            >
                                <X size={15} />
                            </button>

                            <div className="p-8">
                                <div className="text-center mb-8">
                                    <span className="font-sans text-[9px] font-bold tracking-[0.25em] text-champagne uppercase block mb-1">
                                        Bridal Measurement Guide
                                    </span>
                                    <h3 className="font-serif text-2xl sm:text-3xl text-charcoal">
                                        Hướng Dẫn Tự Đo Số Đo
                                    </h3>
                                    <p className="font-sans text-xs text-charcoal/45 mt-2">
                                        Để bộ váy may đo hoặc chọn size chuẩn mực nhất cho ngày cưới.
                                    </p>
                                </div>

                                <div className="space-y-4 max-h-[50vh] overflow-y-auto pr-2 scrollbar-thin">
                                    {MEASUREMENT_STEPS.map((step, idx) => (
                                        <div key={idx} className="flex gap-4 p-3.5 bg-white border border-champagne/10">
                                            <span className="text-2xl flex-shrink-0 flex items-center justify-center bg-champagne/5 w-12 h-12 border border-champagne/15">
                                                {step.icon}
                                            </span>
                                            <div>
                                                <h4 className="font-serif text-sm font-bold text-charcoal">{step.name}</h4>
                                                <p className="font-sans text-[11px] sm:text-xs text-charcoal/60 mt-1 leading-relaxed">{step.desc}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="mt-8 text-center">
                                    <button
                                        onClick={() => setIsGuideOpen(false)}
                                        className="px-8 py-3 bg-charcoal text-[#FAF9F5] font-sans text-[10px] font-bold uppercase tracking-widest hover:bg-champagne transition-colors"
                                    >
                                        Đã Hiểu, Quay Lại Nhập Số Đo
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ── Booking Modal (Redesigned) ── */}
            <AnimatePresence>
                {isBookingOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/70 z-55 flex items-center justify-center p-4 backdrop-blur-sm"
                        onClick={(e) => { if (e.target === e.currentTarget) setIsBookingOpen(false); }}
                    >
                        <motion.div
                            initial={{ scale: 0.94, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.94, opacity: 0, y: 20 }}
                            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                            className="bg-[#FAF9F5] max-w-md w-full relative border border-champagne/20 shadow-2xl overflow-hidden"
                        >
                            {/* Modal header accent */}
                            <div className="h-1 bg-gradient-to-r from-champagne/60 via-champagne to-champagne/60" />

                            <div className="p-8">
                                <button
                                    onClick={() => setIsBookingOpen(false)}
                                    className="absolute top-5 right-5 w-8 h-8 flex items-center justify-center text-charcoal/30 hover:text-charcoal transition-colors border border-charcoal/10 rounded-full hover:bg-gray-50"
                                >
                                    <X size={14} />
                                </button>

                                {!bookingSuccess ? (
                                    <form onSubmit={handleBookAppointment} className="space-y-4">
                                        <div className="text-center mb-6">
                                            <span className="font-sans text-[9px] font-bold tracking-[0.25em] text-champagne uppercase mb-2 block">
                                                Showroom Fitting Session
                                            </span>
                                            <h2 className="font-serif text-2xl sm:text-3xl text-charcoal">Đặt Lịch Thử Váy</h2>
                                            <p className="font-sans text-xs text-charcoal/45 mt-2 leading-relaxed">
                                                Trải nghiệm không gian xa hoa biệt lập cùng sự chăm sóc chuẩn mực Haute Couture.
                                            </p>
                                        </div>

                                        <input
                                            type="text"
                                            required
                                            value={bookingForm.fullName}
                                            onChange={e => setBookingForm(p => ({ ...p, fullName: e.target.value }))}
                                            placeholder="Họ và Tên *"
                                            className="w-full py-3 bg-transparent border-b border-charcoal/15 focus:border-champagne outline-none text-sm text-charcoal placeholder-charcoal/30 font-sans transition-colors"
                                        />
                                        <input
                                            type="tel"
                                            required
                                            value={bookingForm.phone}
                                            onChange={e => setBookingForm(p => ({ ...p, phone: e.target.value }))}
                                            placeholder="Số Điện Thoại *"
                                            className="w-full py-3 bg-transparent border-b border-charcoal/15 focus:border-champagne outline-none text-sm text-charcoal placeholder-charcoal/30 font-sans transition-colors"
                                        />

                                        <div className="space-y-1.5">
                                            <label className="text-[9px] text-charcoal/40 uppercase tracking-widest block font-sans font-bold">Chọn Showroom *</label>
                                            <select
                                                required
                                                value={bookingForm.showroom}
                                                onChange={e => setBookingForm(p => ({ ...p, showroom: e.target.value }))}
                                                className="w-full p-2.5 border border-charcoal/10 text-xs text-charcoal focus:border-champagne outline-none bg-white transition-colors"
                                            >
                                                <option value="Hà Nội — 99 Trần Hòa, Hoàng Mai">Hà Nội — 99 Trần Hòa, Hoàng Mai</option>
                                            </select>
                                        </div>

                                        <div className="grid grid-cols-2 gap-3.5">
                                            <div>
                                                <label className="text-[9px] text-charcoal/40 uppercase tracking-widest block mb-1.5 font-sans font-bold">Ngày Hẹn *</label>
                                                <input
                                                    type="date"
                                                    required
                                                    value={bookingForm.date}
                                                    onChange={e => setBookingForm(p => ({ ...p, date: e.target.value }))}
                                                    className="w-full p-2.5 border border-charcoal/10 text-xs text-charcoal focus:border-champagne outline-none bg-white transition-colors"
                                                />
                                            </div>
                                            <div>
                                                <label className="text-[9px] text-charcoal/40 uppercase tracking-widest block mb-1.5 font-sans font-bold">Giờ Hẹn *</label>
                                                <select
                                                    required
                                                    value={bookingForm.time}
                                                    onChange={e => setBookingForm(p => ({ ...p, time: e.target.value }))}
                                                    className="w-full p-2.5 border border-charcoal/10 text-xs text-charcoal focus:border-champagne outline-none bg-white transition-colors"
                                                >
                                                    <option value="">Chọn giờ...</option>
                                                    {['09:00','10:00','11:00','13:00','14:00','15:00','16:00','17:00','18:00','19:00'].map(t => (
                                                        <option key={t} value={t}>{t}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        </div>

                                        <textarea
                                            rows="2"
                                            value={bookingForm.notes}
                                            onChange={e => setBookingForm(p => ({ ...p, notes: e.target.value }))}
                                            className="w-full p-3 border border-charcoal/10 text-xs text-charcoal/70 bg-white focus:border-champagne outline-none resize-none font-sans placeholder-charcoal/25 transition-colors"
                                            placeholder="Lời nhắn thêm gửi đến Stylist..."
                                        />

                                        <button
                                            type="submit"
                                            className="w-full py-4 bg-charcoal text-[#FAF9F5] font-sans text-[11px] font-bold uppercase tracking-[0.22em] hover:bg-champagne transition-colors duration-300 shadow-lg mt-2"
                                        >
                                            Xác Nhận Đặt Lịch
                                        </button>
                                    </form>
                                ) : (
                                    <div className="text-center py-6 space-y-6">
                                        <div className="w-16 h-16 bg-champagne/10 rounded-full flex items-center justify-center mx-auto">
                                            <Check size={28} className="text-champagne" />
                                        </div>
                                        <h3 className="font-serif text-2xl text-charcoal">Đặt Lịch Thành Công!</h3>
                                        <div className="font-sans text-xs sm:text-sm text-charcoal/60 leading-relaxed space-y-2">
                                            <p>Cảm ơn quý cô <strong className="text-charcoal">{bookingForm.fullName}</strong> đã chọn Renbop Bridal.</p>
                                            <p>Địa điểm: <strong className="text-charcoal">{bookingForm.showroom}</strong></p>
                                            <p>Lịch hẹn: <strong className="text-charcoal">{bookingForm.date} lúc {bookingForm.time}</strong></p>
                                            <p className="text-xs text-champagne/80 italic border border-champagne/15 bg-champagne/5 px-4 py-2 mt-3 leading-relaxed">
                                                Chuyên Stylist riêng của chúng tôi sẽ gọi điện xác nhận tới <strong>{bookingForm.phone}</strong> trong vòng 15 phút tới.
                                            </p>
                                        </div>
                                        <button
                                            onClick={() => setIsBookingOpen(false)}
                                            className="px-10 py-3 bg-charcoal text-[#FAF9F5] font-sans text-[10px] font-bold uppercase tracking-widest hover:bg-champagne transition-colors"
                                        >
                                            Đóng Cửa Sổ
                                        </button>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default ProductDetail;
