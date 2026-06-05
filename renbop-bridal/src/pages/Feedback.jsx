import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Star, Instagram, Quote, CheckCircle2, Send, ChevronRight, Facebook, Sparkles } from 'lucide-react';

/* ─────────────────────────────────────────────────────────────── */
/* Testimonials Data                                               */
/* ─────────────────────────────────────────────────────────────── */
const testimonials = [
    {
        src: '/images/a13.webp',
        name: 'Sophia & James',
        date: 'Tháng 3, 2025',
        quote: 'Chiếc váy đẹp hơn mọi điều tôi từng mơ. Renbop đã biến ngày cưới của chúng tôi thành một kỷ niệm không thể quên.',
        rating: 5,
        tag: 'Thuê Đồ',
        large: true,
    },
    {
        src: '/images/a14.webp',
        name: 'Linh Nguyễn',
        date: 'Tháng 2, 2025',
        quote: 'Dịch vụ tư vấn cực kỳ chuyên nghiệp. Váy vừa như may đo riêng.',
        rating: 5,
        tag: 'May Đo',
        large: false,
    },
    {
        src: '/images/a15.webp',
        name: 'Sarah M.',
        date: 'Tháng 1, 2025',
        quote: 'Từng đường nét thêu tay đều hoàn hảo. Tôi cảm thấy như một công chúa.',
        rating: 5,
        tag: 'Mua Đứt',
        large: false,
    },
    {
        src: '/images/a1.webp',
        name: 'Jessica T.',
        date: 'Tháng 12, 2024',
        quote: 'Tuyệt vời từ lần thử đầu tiên. Đội ngũ Renbop rất tận tâm và chu đáo.',
        rating: 5,
        tag: 'Thuê Đồ',
        large: true,
    },
    {
        src: '/images/a2.webp',
        name: 'Hannah & David',
        date: 'Tháng 11, 2024',
        quote: 'Cảm ơn Renbop vì một ngày tuyệt vời nhất đời!',
        rating: 5,
        tag: 'May Đo',
        large: false,
    },
    {
        src: '/images/a3.webp',
        name: 'Mai Anh',
        date: 'Tháng 10, 2024',
        quote: 'Phong cách thanh lịch, trường tồn với thời gian. Tôi yêu chiếc áo dài cưới này.',
        rating: 5,
        tag: 'Áo Dài Cưới',
        large: false,
    },
    {
        src: '/images/a4.webp',
        name: 'Olivia K.',
        date: 'Tháng 9, 2024',
        quote: 'Renbop xứng đáng là địa chỉ số 1 cho cô dâu tại Việt Nam.',
        rating: 5,
        tag: 'Mua Đứt',
        large: true,
    },
    {
        src: '/images/a5.webp',
        name: 'Emily T.',
        date: 'Tháng 8, 2024',
        quote: 'Tôi cảm thấy như nữ hoàng trong ngày trọng đại nhất.',
        rating: 5,
        tag: 'Thuê Đồ',
        large: false,
    },
    {
        src: '/images/a6.webp',
        name: 'Grace L.',
        date: 'Tháng 7, 2024',
        quote: 'Tất cả những gì tôi muốn — và nhiều hơn thế.',
        rating: 5,
        tag: 'May Đo',
        large: false,
    },
];

/* ─────────────────────────────────────────────────────────────── */
/* Star Rating Component                                           */
/* ─────────────────────────────────────────────────────────────── */
const StarRating = ({ rating, onChange }) => (
    <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map(n => (
            <button
                key={n}
                type="button"
                onClick={() => onChange && onChange(n)}
                className="transition-transform hover:scale-110"
            >
                <Star
                    size={22}
                    className={n <= rating ? 'text-[var(--gold)] fill-current' : 'text-[var(--forest)]/15'}
                />
            </button>
        ))}
    </div>
);

/* ─────────────────────────────────────────────────────────────── */
/* Main Component                                                  */
/* ─────────────────────────────────────────────────────────────── */
const Feedback = () => {
    const [hoveredIdx, setHoveredIdx] = useState(null);
    const [reviewRating, setReviewRating] = useState(5);
    const [reviewForm, setReviewForm] = useState({ name: '', email: '', service: '', review: '' });
    const [reviewSubmitted, setReviewSubmitted] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const handleSubmitReview = (e) => {
        e.preventDefault();
        setSubmitting(true);
        setTimeout(() => {
            setSubmitting(false);
            setReviewSubmitted(true);
        }, 1200);
    };

    return (
        <div className="min-h-screen bg-[var(--mist)] overflow-x-hidden">

            {/* ── HERO ────────────────────────────────────────────────── */}
            <section className="relative bg-[var(--noir)] pt-44 pb-28 text-center overflow-hidden border-b border-[var(--gold)]/10 text-white">
                {/* Subtle gold grid overlay */}
                <div className="absolute inset-0 opacity-[0.04] pointer-events-none"
                    style={{
                        backgroundImage: 'linear-gradient(rgba(191,160,89,1) 1px, transparent 1px), linear-gradient(90deg, rgba(191,160,89,1) 1px, transparent 1px)',
                        backgroundSize: '80px 80px',
                    }}
                />
                {/* Glow */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full blur-[140px] bg-[var(--gold)]/8 pointer-events-none" />

                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                    className="relative z-10"
                >
                    <span className="inline-flex items-center gap-3 font-sans text-[10px] font-bold tracking-[0.3em] text-[var(--gold)] uppercase mb-6">
                        <span className="w-10 h-px bg-[var(--gold)]/40" />
                        Love Stories
                        <span className="w-10 h-px bg-[var(--gold)]/40" />
                    </span>

                    <h1 className="font-serif text-5xl md:text-7xl lg:text-8xl text-[var(--silk)] leading-none mb-6 italic">
                        Những Cô Dâu<br />
                        <span className="text-gold-shimmer font-serif font-normal">Thực Sự</span>
                    </h1>

                    <p className="font-sans text-sm text-[var(--silk)]/50 max-w-md mx-auto leading-relaxed mt-4">
                        Không có gì khiến Renbop hạnh phúc hơn việc chứng kiến các cô dâu kiều diễm tỏa sáng.
                        Đây là những khoảnh khắc tuyệt diệu nhất được chia sẻ từ ngày trọng đại.
                    </p>
                </motion.div>

                {/* Stats Bar */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.3 }}
                    className="flex items-center justify-center gap-10 md:gap-20 mt-16 pt-12 border-t border-[var(--gold)]/10 max-w-4xl mx-auto z-10 relative"
                >
                    {[
                        { value: '3,000+', label: 'Cô Dâu Hài Lòng' },
                        { value: '4.9★', label: 'Đánh Giá Trung Bình' },
                        { value: '15 Năm', label: 'Kinh Nghiệm' },
                    ].map((s, i) => (
                        <React.Fragment key={s.label}>
                            {i > 0 && <div className="w-px h-10 bg-[var(--gold)]/15 hidden md:block" />}
                            <div className="text-center">
                                <p className="font-serif text-3xl md:text-4xl text-[var(--gold)] mb-1">{s.value}</p>
                                <p className="font-sans text-[9px] tracking-[0.22em] uppercase text-[var(--silk)]/40 font-bold">{s.label}</p>
                            </div>
                        </React.Fragment>
                    ))}
                </motion.div>
            </section>

            {/* ── FEATURED QUOTE ──────────────────────────────────────── */}
            <div className="bg-[var(--silk)] border-b border-[var(--gold)]/10 py-16 px-6">
                <div className="max-w-3xl mx-auto text-center">
                    <Quote size={30} className="text-[var(--gold)]/30 mx-auto mb-5" />
                    <blockquote className="font-serif text-2xl md:text-3xl text-[var(--forest)]/80 italic leading-relaxed mb-6">
                        "Mỗi chiếc váy cưới là một câu chuyện tình yêu được thêu dệt tuyệt đẹp từ những ước mơ kiều diễm của cô dâu."
                    </blockquote>
                    <div className="flex items-center justify-center gap-4">
                        <div className="w-12 h-px bg-[var(--gold)]/30" />
                        <p className="font-sans text-[9px] text-[var(--gold)]/70 tracking-[0.25em] uppercase font-bold">
                            Renbop Bridal — Atelier of Dreams
                        </p>
                        <div className="w-12 h-px bg-[var(--gold)]/30" />
                    </div>
                </div>
            </div>

            {/* ── MASONRY GALLERY ─────────────────────────────────────── */}
            <section className="max-w-7xl mx-auto px-6 py-20 md:py-28">
                <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
                    {testimonials.map((item, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 28 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: '-40px' }}
                            transition={{ duration: 0.7, delay: Math.min(index * 0.07, 0.4), ease: [0.16, 1, 0.3, 1] }}
                            className="break-inside-avoid"
                            onMouseEnter={() => setHoveredIdx(index)}
                            onMouseLeave={() => setHoveredIdx(null)}
                        >
                            <div className="relative group overflow-hidden bg-[var(--silk)] border border-[var(--gold)]/15 shadow-sm rounded-sm p-1">
                                <img
                                    src={item.src}
                                    alt={`Cô dâu thực tế — ${item.name}`}
                                    className={`w-full object-cover transition-transform duration-700 group-hover:scale-[1.03] rounded-sm ${item.large ? 'aspect-[2/3]' : 'aspect-[3/4]'}`}
                                    loading="lazy"
                                />

                                {/* Overlay */}
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: hoveredIdx === index ? 1 : 0 }}
                                    transition={{ duration: 0.4 }}
                                    className="absolute inset-0 bg-gradient-to-t from-[var(--noir)]/95 via-[var(--noir)]/40 to-transparent m-1 rounded-sm"
                                />

                                {/* Content overlay */}
                                <motion.div
                                    initial={{ y: 12, opacity: 0 }}
                                    animate={{
                                        y: hoveredIdx === index ? 0 : 12,
                                        opacity: hoveredIdx === index ? 1 : 0
                                    }}
                                    transition={{ duration: 0.4 }}
                                    className="absolute bottom-0 left-0 right-0 p-8 z-10"
                                >
                                    {/* Stars */}
                                    <div className="flex gap-0.5 mb-3.5">
                                        {Array.from({ length: item.rating }).map((_, i) => (
                                            <Star key={i} size={11} className="text-[var(--gold)] fill-current" />
                                        ))}
                                    </div>

                                    <p className="font-serif text-base text-[var(--silk)] italic leading-snug mb-5">
                                        "{item.quote}"
                                    </p>

                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="font-sans text-xs font-bold uppercase tracking-widest text-white/90">— {item.name}</p>
                                            <p className="font-sans text-[10px] text-white/40 mt-1 font-semibold">{item.date}</p>
                                        </div>
                                        <span className="font-sans text-[9px] font-bold tracking-widest uppercase px-2.5 py-1 border border-[var(--gold)]/40 text-[var(--gold-light)] bg-[var(--gold)]/5 rounded-sm">
                                            {item.tag}
                                        </span>
                                    </div>
                                </motion.div>

                                {/* Heart badge */}
                                <motion.div
                                    initial={{ scale: 0.8, opacity: 0 }}
                                    animate={{
                                        scale: hoveredIdx === index ? 1 : 0.8,
                                        opacity: hoveredIdx === index ? 1 : 0
                                    }}
                                    transition={{ duration: 0.3 }}
                                    className="absolute top-5 right-5 w-8 h-8 bg-white/20 backdrop-blur-sm flex items-center justify-center rounded-full"
                                >
                                    <Heart size={14} className="text-[var(--gold)] fill-current" />
                                </motion.div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* ── WRITTEN TESTIMONIALS ────────────────────────────────── */}
            <section className="bg-[var(--noir)] py-20 md:py-28 border-t border-[var(--gold)]/10 text-white">
                <div className="max-w-7xl mx-auto px-6">
                    <motion.div
                        initial={{ opacity: 0, y: 24 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="text-center mb-20"
                    >
                        <span className="font-sans text-[10px] font-bold tracking-[0.28em] text-[var(--gold)] uppercase block mb-4">
                            Cảm Nhận Của Khách Hàng
                        </span>
                        <h2 className="font-serif text-4xl md:text-5xl text-[var(--silk)] italic">
                            Họ Nói Gì Về Chúng Tôi
                        </h2>
                        <div className="w-12 h-px bg-[var(--gold)]/30 mx-auto mt-6" />
                    </motion.div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {testimonials.slice(0, 3).map((item, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 24 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.6, delay: i * 0.12 }}
                                className="border border-[var(--gold)]/20 p-8 hover:border-[var(--gold)] transition-all duration-500 group relative overflow-hidden bg-[var(--forest)]/20 rounded-sm shadow-inner"
                            >
                                {/* Gold accent corner */}
                                <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-[var(--gold)]/30 group-hover:border-[var(--gold)] transition-colors" />

                                <div className="flex gap-0.5 mb-5">
                                    {Array.from({ length: 5 }).map((_, j) => (
                                        <Star key={j} size={13} className="text-[var(--gold)] fill-current" />
                                    ))}
                                </div>

                                <p className="font-serif text-base text-[var(--silk)]/70 italic leading-relaxed mb-8">
                                    "{item.quote}"
                                </p>

                                <div className="flex items-center gap-3 pt-6 border-t border-[var(--gold)]/10">
                                    <div className="w-10 h-10 overflow-hidden flex-shrink-0 bg-[var(--gold)]/10 border border-[var(--gold)]/20 rounded-sm">
                                        <img src={item.src} alt={item.name} className="w-full h-full object-cover object-top" />
                                    </div>
                                    <div>
                                        <p className="font-sans text-xs font-bold text-[var(--silk)]/80 tracking-wide">{item.name}</p>
                                        <p className="font-sans text-[10px] text-[var(--silk)]/30 mt-1 font-semibold">{item.date} · {item.tag}</p>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── WRITE A REVIEW ──────────────────────────────────────── */}
            <section className="py-20 md:py-28 bg-[var(--mist)] relative overflow-hidden">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] rounded-full bg-[var(--gold)]/3 blur-3xl pointer-events-none" />
                
                <div className="max-w-5xl mx-auto px-6 relative z-10">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">

                        {/* Left info */}
                        <motion.div
                            initial={{ opacity: 0, x: -30 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            className="space-y-8"
                        >
                            <div>
                                <span className="font-sans text-[10px] font-bold tracking-[0.28em] text-[var(--gold)] uppercase block mb-4">
                                    Chia Sẻ Kỷ Niệm
                                </span>
                                <h2 className="font-serif text-4xl md:text-5xl text-[var(--forest)] leading-tight italic">
                                    Câu Chuyện<br />
                                    <span className="text-gold-shimmer font-serif">Của Bạn</span>
                                </h2>
                            </div>
                            <p className="font-sans text-sm text-[var(--forest)]/50 leading-relaxed mb-10">
                                Mỗi lời chia sẻ, từng khoảnh khắc lộng lẫy từ cô dâu là nguồn cảm hứng vô hạn để chúng tôi tiếp tục hành trình kiến tạo những tác phẩm váy cưới độc bản.
                            </p>

                            {/* Rating breakdown visual */}
                            <div className="space-y-3.5 mb-10">
                                {[
                                    { stars: 5, pct: 94 },
                                    { stars: 4, pct: 5 },
                                    { stars: 3, pct: 1 },
                                ].map(({ stars, pct }) => (
                                    <div key={stars} className="flex items-center gap-4">
                                        <span className="font-sans text-xs text-[var(--forest)]/40 w-4 font-bold">{stars}</span>
                                        <Star size={11} className="text-[var(--gold)] fill-current flex-shrink-0" />
                                        <div className="flex-1 h-1.5 bg-[var(--forest)]/5 overflow-hidden rounded-full">
                                            <motion.div
                                                initial={{ width: 0 }}
                                                whileInView={{ width: `${pct}%` }}
                                                viewport={{ once: true }}
                                                transition={{ duration: 1, delay: 0.2 }}
                                                className="h-full bg-[var(--gold)]"
                                            />
                                        </div>
                                        <span className="font-sans text-[10px] text-[var(--forest)]/30 w-8 text-right font-bold">{pct}%</span>
                                    </div>
                                ))}
                            </div>

                            {/* Social CTA */}
                            <div className="p-6 border border-[var(--gold)]/20 bg-[var(--silk)] rounded-sm shadow-sm space-y-4">
                                <div className="flex items-center gap-2">
                                    <Sparkles size={13} className="text-[var(--gold)]" />
                                    <p className="font-sans text-[10px] font-bold tracking-[0.2em] text-[var(--gold)] uppercase">
                                        Muốn được Featured?
                                    </p>
                                </div>
                                <p className="font-sans text-xs text-[var(--forest)]/60 leading-relaxed">
                                    Đăng ảnh cưới hạnh phúc của bạn và tag <strong className="text-[var(--forest)]">@RenbopBridal</strong> để cùng chia sẻ câu chuyện tuyệt diệu của bạn trên trang thời trang của chúng tôi.
                                </p>
                                <div className="flex gap-3 pt-2">
                                    <a href="https://instagram.com" target="_blank" rel="noreferrer"
                                        className="flex items-center gap-2 px-4 py-2.5 bg-[var(--forest)] text-[var(--gold-pale)] text-[10px] font-bold uppercase tracking-widest hover:bg-[var(--gold)] hover:text-[var(--noir)] transition-all duration-300 rounded-sm">
                                        <Instagram size={13} />
                                        Instagram
                                    </a>
                                    <a href="https://facebook.com" target="_blank" rel="noreferrer"
                                        className="flex items-center gap-2 px-4 py-2.5 border border-[var(--gold)]/30 text-[var(--forest)] text-[10px] font-bold uppercase tracking-widest hover:border-[var(--gold)] hover:text-[var(--gold)] bg-white transition-all duration-300 rounded-sm">
                                        <Facebook size={13} />
                                        Facebook
                                    </a>
                                </div>
                            </div>
                        </motion.div>

                        {/* Right: Review Form styled as a love letter card */}
                        <motion.div
                            initial={{ opacity: 0, x: 30 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                        >
                            <AnimatePresence mode="wait">
                                {reviewSubmitted ? (
                                    <motion.div
                                        key="success"
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0 }}
                                        className="text-center py-16 px-8 border border-[var(--gold)]/20 bg-[var(--silk)] rounded-sm shadow-md space-y-4"
                                    >
                                        <motion.div
                                            initial={{ scale: 0 }}
                                            animate={{ scale: 1 }}
                                            transition={{ type: 'spring', bounce: 0.4, delay: 0.1 }}
                                            className="w-20 h-20 bg-[var(--gold)]/10 flex items-center justify-center mx-auto mb-6 rounded-full border border-[var(--gold)]/20"
                                        >
                                            <CheckCircle2 className="text-[var(--gold)]" size={38} strokeWidth={1.5} />
                                        </motion.div>
                                        <span className="font-sans text-[10px] font-bold tracking-[0.25em] text-[var(--gold)] uppercase block">
                                            Cảm Ơn Bạn!
                                        </span>
                                        <h3 className="font-serif text-3xl text-[var(--forest)]">Đánh giá đã gửi!</h3>
                                        <p className="font-sans text-xs text-[var(--forest)]/50 leading-relaxed max-w-sm mx-auto">
                                            Chúng tôi trân trọng từng chia sẻ của bạn. Lời cảm nhận đã được lưu lại để chia sẻ cùng tập thể nghệ nhân thiết kế Renbop.
                                        </p>
                                        <button
                                            onClick={() => { setReviewSubmitted(false); setReviewForm({ name: '', email: '', service: '', review: '' }); setReviewRating(5); }}
                                            className="inline-flex items-center gap-2 font-sans text-[10px] font-bold uppercase tracking-widest text-[var(--forest)]/50 hover:text-[var(--gold)] transition-colors border-b border-[var(--forest)]/20 hover:border-[var(--gold)] pb-0.5 mt-4"
                                        >
                                            Gửi đánh giá khác <ChevronRight size={12} />
                                        </button>
                                    </motion.div>
                                ) : (
                                    <motion.form
                                        key="form"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        onSubmit={handleSubmitReview}
                                        className="bg-[var(--silk)] border border-[var(--gold)]/20 p-8 md:p-10 space-y-7 rounded-sm shadow-md"
                                    >
                                        <div>
                                            <span className="font-sans text-[10px] font-bold tracking-[0.25em] text-[var(--gold)] uppercase block mb-2">
                                                Viết Đánh Giá
                                            </span>
                                            <h3 className="font-serif text-2xl text-[var(--forest)] italic">Chia sẻ trải nghiệm của bạn</h3>
                                        </div>

                                        {/* Star Rating */}
                                        <div>
                                            <label className="font-sans text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--forest)]/40 block mb-3">
                                                Đánh Giá Chung *
                                            </label>
                                            <StarRating rating={reviewRating} onChange={setReviewRating} />
                                        </div>

                                        {/* Service Type */}
                                        <div>
                                            <label className="font-sans text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--forest)]/40 block mb-3">
                                                Dịch Vụ Đã Sử Dụng
                                            </label>
                                            <div className="grid grid-cols-3 gap-2">
                                                {['Thuê Đồ', 'May Đo', 'Mua Đứt'].map(s => (
                                                    <button
                                                        key={s}
                                                        type="button"
                                                        onClick={() => setReviewForm(f => ({ ...f, service: s }))}
                                                        className={`py-2.5 text-[10px] font-bold uppercase tracking-wider border rounded-sm transition-all duration-200 ${
                                                            reviewForm.service === s
                                                                ? 'border-[var(--gold)] bg-[var(--gold)]/10 text-[var(--gold)]'
                                                                : 'border-[var(--gold)]/20 text-[var(--forest)]/40 hover:border-[var(--gold)]/55 bg-white'
                                                        }`}
                                                    >
                                                        {s}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Name & Email */}
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <div>
                                                <label className="font-sans text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--forest)]/40 block mb-2">
                                                    Họ & Tên *
                                                </label>
                                                <input
                                                    type="text"
                                                    required
                                                    value={reviewForm.name}
                                                    onChange={e => setReviewForm(f => ({ ...f, name: e.target.value }))}
                                                    placeholder="Nguyễn Thị Hoa"
                                                    className="w-full py-3 bg-transparent border-b border-[var(--gold)]/30 focus:border-[var(--gold)] outline-none text-sm text-[var(--forest)] placeholder-[var(--forest)]/20 font-sans transition-colors"
                                                />
                                            </div>
                                            <div>
                                                <label className="font-sans text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--forest)]/40 block mb-2">
                                                    Email *
                                                </label>
                                                <input
                                                    type="email"
                                                    required
                                                    value={reviewForm.email}
                                                    onChange={e => setReviewForm(f => ({ ...f, email: e.target.value }))}
                                                    placeholder="your@email.com"
                                                    className="w-full py-3 bg-transparent border-b border-[var(--gold)]/30 focus:border-[var(--gold)] outline-none text-sm text-[var(--forest)] placeholder-[var(--forest)]/20 font-sans transition-colors"
                                                />
                                            </div>
                                        </div>

                                        {/* Review Text */}
                                        <div>
                                            <label className="font-sans text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--forest)]/40 block mb-2">
                                                Nhận Xét Của Bạn *
                                            </label>
                                            <textarea
                                                required
                                                rows={4}
                                                value={reviewForm.review}
                                                onChange={e => setReviewForm(f => ({ ...f, review: e.target.value }))}
                                                placeholder="Chia sẻ về trải nghiệm của bạn với Renbop Bridal..."
                                                className="w-full p-4 bg-[var(--mist)] border border-[var(--gold)]/20 focus:border-[var(--gold)] outline-none text-sm text-[var(--forest)] placeholder-[var(--forest)]/20 font-sans transition-colors resize-none rounded-sm"
                                            />
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={submitting}
                                            className="w-full btn-primary py-4 font-sans text-[11px] font-bold uppercase tracking-[0.22em] disabled:opacity-60 transition-all duration-300 shadow-lg flex items-center justify-center gap-3"
                                        >
                                            {submitting ? (
                                                <Loader2 size={13} className="animate-spin" />
                                            ) : (
                                                <Send size={13} />
                                            )}
                                            <span>{submitting ? 'Đang gửi...' : 'Gửi Đánh Giá'}</span>
                                        </button>
                                    </motion.form>
                                )}
                            </AnimatePresence>
                        </motion.div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Feedback;
