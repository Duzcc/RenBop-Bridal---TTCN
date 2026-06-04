import React, { useEffect, useState } from 'react';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, Play } from 'lucide-react';

const slides = [
    {
        image: '/images/a1.webp',
        label: 'Haute Couture • 2026',
        title: 'Nghệ Thuật\nCủa Sự\nKiêu Sa',
        caption: 'Mỗi chiếc váy cưới là một tác phẩm độc bản — dệt từ ren Pháp và ngọc trai tinh xảo.',
        cta: { label: 'Khám Phá Bộ Sưu Tập', to: '/collections/all' },
        align: 'left',
    },
    {
        image: '/images/a2.webp',
        label: 'The Eternal Silk • 2026',
        title: 'Khơi Nguồn\nVẻ Đẹp\nĐộc Bản',
        caption: 'Lụa Satin thượng hạng & phom dáng hoàng gia tôn vinh đường nét tự nhiên.',
        cta: { label: 'Bộ Sưu Tập Lụa', to: '/collections/bst-royyal-8-12tr' },
        align: 'center',
    },
    {
        image: '/images/a11.webp',
        label: 'Áo Dài Di Sản Việt',
        title: 'Trải Nghiệm\nDịch Vụ\nThượng Lưu',
        caption: 'Đặt lịch tư vấn riêng tư cùng stylist để tìm bộ váy hoàn hảo nhất cho ngày trọng đại.',
        cta: { label: 'Đặt Lịch Hẹn', to: '#booking' },
        align: 'right',
    },
];

const alignCls = { left: 'items-start text-left', center: 'items-center text-center', right: 'items-end text-right' };

const HeroLuxury = () => {
    const { scrollY } = useScroll();
    const yParallax = useTransform(scrollY, [0, 700], [0, 140]);
    const fadeOut   = useTransform(scrollY, [0, 400], [1, 0]);
    const [cur, setCur] = useState(0);
    const [loaded, setLoaded] = useState(false);

    useEffect(() => {
        const t = setTimeout(() => setLoaded(true), 200);
        return () => clearTimeout(t);
    }, []);

    useEffect(() => {
        const iv = setInterval(() => setCur(p => (p + 1) % slides.length), 7000);
        return () => clearInterval(iv);
    }, []);

    const slide = slides[cur];

    return (
        <section className="relative h-screen min-h-[680px] w-full overflow-hidden bg-noir">
            {/* ── Parallax BG ── */}
            <motion.div style={{ y: yParallax }} className="absolute inset-0 w-full h-[115%] -top-[8%]">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={cur}
                        initial={{ opacity: 0, scale: 1.04 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
                        className="absolute inset-0"
                    >
                        <img
                            src={slide.image}
                            alt="Renbop Bridal"
                            className="w-full h-full object-cover object-[center_25%]"
                        />
                        {/* Layered overlays for depth */}
                        <div className="absolute inset-0 bg-gradient-to-b from-noir/70 via-noir/30 to-noir/75" />
                        <div className="absolute inset-0 bg-gradient-to-r from-noir/60 via-transparent to-noir/30" />
                    </motion.div>
                </AnimatePresence>
            </motion.div>

            {/* ── Slide Number (editorial) ── */}
            <div className="absolute top-1/2 right-10 -translate-y-1/2 z-20 hidden lg:flex flex-col items-center gap-4">
                <div className="w-px h-16 bg-gold/30" />
                <span className="cinzel text-[10px] tracking-widest text-gold/70 rotate-90 origin-center" style={{ writingMode: 'vertical-lr' }}>
                    {String(cur + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
                </span>
                <div className="w-px h-16 bg-gold/30" />
            </div>

            {/* ── Content ── */}
            <motion.div style={{ opacity: fadeOut }} className="relative z-20 h-full container-luxury flex flex-col justify-end pb-20 md:pb-28">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={cur}
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: loaded ? 1 : 0, y: loaded ? 0 : 40 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                        className={`flex flex-col max-w-3xl ${alignCls[slide.align]}`}
                    >
                        {/* Label */}
                        <motion.span
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.2, duration: 0.6 }}
                            className="cinzel text-[10px] md:text-[11px] tracking-[0.35em] text-gold mb-5 flex items-center gap-3"
                        >
                            <span className="w-8 h-px bg-gold/60" />
                            {slide.label}
                        </motion.span>

                        {/* Title */}
                        <h1
                            className="font-serif text-white leading-[1.08] mb-6 whitespace-pre-line"
                            style={{ fontFamily: 'EB Garamond, serif', fontWeight: 400 }}
                        >
                            {slide.title}
                        </h1>

                        {/* Caption */}
                        <p className="text-warm-gray text-sm md:text-base leading-relaxed mb-10 max-w-md font-sans font-light">
                            {slide.caption}
                        </p>

                        {/* CTA */}
                        <div className="flex flex-wrap gap-4">
                            <Link to={slide.cta.to} className="btn-primary">
                                <span>{slide.cta.label}</span>
                                <ArrowRight size={14} className="ml-2 relative z-10" />
                            </Link>
                            <Link to="#booking" className="btn-secondary">
                                Đặt Lịch Hẹn
                            </Link>
                        </div>
                    </motion.div>
                </AnimatePresence>
            </motion.div>

            {/* ── Slide Dots ── */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3">
                {slides.map((_, i) => (
                    <button
                        key={i}
                        onClick={() => setCur(i)}
                        aria-label={`Slide ${i + 1}`}
                        className={`h-px transition-all duration-700 ${i === cur ? 'w-10 bg-gold' : 'w-4 bg-white/30 hover:bg-white/60'}`}
                    />
                ))}
            </div>

            {/* ── Scroll indicator ── */}
            <motion.div
                style={{ opacity: fadeOut }}
                className="absolute bottom-8 left-10 z-20 hidden md:flex flex-col items-center gap-2"
            >
                <span className="cinzel text-[9px] tracking-[0.3em] text-gold/60" style={{ writingMode: 'vertical-lr', transform: 'rotate(180deg)' }}>
                    Cuộn Xuống
                </span>
                <div className="w-px h-12 bg-gold/20 overflow-hidden">
                    <div className="w-full h-1/2 bg-gold animate-[scrollLine_2s_ease-in-out_infinite]" />
                </div>
            </motion.div>
        </section>
    );
};

export default HeroLuxury;
