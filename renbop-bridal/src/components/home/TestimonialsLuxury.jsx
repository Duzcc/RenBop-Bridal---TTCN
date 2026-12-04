import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useScrollReveal } from '../../hooks/useScrollReveal';

const testimonials = [
    {
        id: 1,
        text: 'Ngay từ khoảnh khắc bước vào Renbop, mình biết đây là nơi mình đã chọn đúng. Chiếc váy cưới vừa vặn hoàn hảo, từng chi tiết thêu tay thực sự mê hồn.',
        author: 'Minh Anh',
        role: 'Cô Dâu Hà Nội',
        dress: 'Royyal Collection',
        image: '/images/a13.webp',
    },
    {
        id: 2,
        text: 'Chuyên nghiệp, tận tâm và thực sự tài năng. Đội ngũ stylist giúp mình tìm ra phong cách mà chưa bao giờ mình nghĩ tới — nhưng lại hoàn hảo tuyệt đối.',
        author: 'Thu Hà',
        role: 'Cô Dâu Nam Định',
        dress: 'Luxury Couture',
        image: '/images/a14.webp',
    },
    {
        id: 3,
        text: 'Từng đường kim mũi chỉ, từng lớp voan bồng bềnh đều hoàn hảo. Chưa bao giờ mình thấy mình lộng lẫy đến vậy trong ngày trọng đại.',
        author: 'Lan Hương',
        role: 'Cô dâu Hà Nội',
        dress: 'Renroy Collection',
        image: '/images/a15.webp',
    },
];

const TestimonialsLuxury = () => {
    const [cur, setCur] = useState(0);
    const [dir, setDir] = useState(1);
    const [ref, visible] = useScrollReveal(0.1);

    const go = (d) => {
        setDir(d);
        setCur(p => (p + d + testimonials.length) % testimonials.length);
    };

    const variants = {
        enter: (d) => ({ x: d > 0 ? 60 : -60, opacity: 0 }),
        center: { x: 0, opacity: 1, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
        exit: (d) => ({ x: d < 0 ? 60 : -60, opacity: 0, transition: { duration: 0.4 } }),
    };

    const t = testimonials[cur];

    return (
        <section className="section-padding overflow-hidden" style={{ background: 'var(--noir)' }}>
            <div className="container-noir">
                <motion.div
                    ref={ref}
                    initial={{ opacity: 0 }}
                    animate={visible ? { opacity: 1 } : {}}
                    transition={{ duration: 0.8 }}
                    className="grid grid-cols-1 lg:grid-cols-2 gap-0 min-h-[520px]"
                >
                    {/* ── Left: Image ── */}
                    <div className="relative overflow-hidden h-[400px] lg:h-auto">
                        <AnimatePresence initial={false} custom={dir}>
                            <motion.div
                                key={cur}
                                custom={dir}
                                variants={variants}
                                initial="enter"
                                animate="center"
                                exit="exit"
                                className="absolute inset-0"
                            >
                                <img
                                    src={t.image}
                                    alt={t.author}
                                    className="w-full h-full object-cover object-top"
                                />
                                <div className="absolute inset-0" style={{ background: 'linear-gradient(to right, transparent 60%, var(--noir) 100%)' }} />
                                <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, var(--noir)/40% 0, transparent 40%)' }} />
                            </motion.div>
                        </AnimatePresence>

                        {/* Nav buttons over image */}
                        <div className="absolute bottom-5 left-5 flex gap-3 z-10">
                            <button
                                onClick={() => go(-1)}
                                aria-label="Đánh giá trước"
                                className="w-10 h-10 flex items-center justify-center transition-all duration-300"
                                style={{ border: '1px solid rgba(191,160,108,0.4)', color: 'var(--gold)' }}
                                onMouseEnter={e => e.currentTarget.style.background = 'var(--gold)'}
                                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                            >
                                <ChevronLeft size={18} />
                            </button>
                            <button
                                onClick={() => go(1)}
                                aria-label="Đánh giá tiếp theo"
                                className="w-10 h-10 flex items-center justify-center transition-all duration-300"
                                style={{ border: '1px solid rgba(191,160,108,0.4)', color: 'var(--gold)' }}
                                onMouseEnter={e => { e.currentTarget.style.background = 'var(--gold)'; e.currentTarget.style.color = 'var(--noir)'; }}
                                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--gold)'; }}
                            >
                                <ChevronRight size={18} />
                            </button>
                        </div>
                    </div>

                    {/* ── Right: Quote ── */}
                    <div className="flex flex-col justify-center px-8 lg:px-16 py-12 lg:py-0" style={{ background: 'var(--forest)' }}>
                        {/* Large decorative quote */}
                        <div className="font-serif text-8xl leading-none mb-8" style={{ color: 'rgba(191,160,108,0.15)', fontFamily: 'EB Garamond, serif', lineHeight: 1 }}>
                            "
                        </div>

                        <AnimatePresence mode="wait">
                            <motion.div
                                key={cur}
                                initial={{ opacity: 0, y: 16 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -16 }}
                                transition={{ duration: 0.5 }}
                            >
                                <p className="font-serif text-xl lg:text-2xl italic leading-relaxed mb-8" style={{ color: 'var(--mist)', fontFamily: 'EB Garamond, serif', fontWeight: 400 }}>
                                    "{t.text}"
                                </p>
                                <div className="mb-8">
                                    <p className="font-sans font-semibold text-sm tracking-widest uppercase" style={{ color: 'var(--gold-pale)' }}>
                                        {t.author}
                                    </p>
                                    <p className="text-xs mt-1" style={{ color: 'var(--bark-light)', fontFamily: 'DM Sans, sans-serif' }}>
                                        {t.role} · <em style={{ color: 'var(--gold)', fontStyle: 'italic' }}>{t.dress}</em>
                                    </p>
                                </div>
                            </motion.div>
                        </AnimatePresence>

                        {/* Progress dots */}
                        <div className="flex gap-2">
                            {testimonials.map((_, i) => (
                                <button
                                    key={i}
                                    onClick={() => { setDir(i > cur ? 1 : -1); setCur(i); }}
                                    aria-label={`Xem đánh giá ${i + 1}`}
                                    className="h-px transition-all duration-500"
                                    style={{ width: i === cur ? '2.5rem' : '1rem', background: i === cur ? 'var(--gold)' : 'rgba(191,160,108,0.2)' }}
                                />
                            ))}
                        </div>
                    </div>
                </motion.div>
            </div>
        </section>
    );
};

export default TestimonialsLuxury;
