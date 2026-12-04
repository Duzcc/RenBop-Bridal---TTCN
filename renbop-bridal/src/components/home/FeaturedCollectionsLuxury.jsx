import React from 'react';
import { motion } from 'framer-motion';
import { useScrollReveal } from '../../hooks/useScrollReveal';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const COLLECTIONS = [
    {
        id: 1,
        name: 'Renbop Collection',
        price: '1 – 5 Triệu VNĐ',
        tag: 'Phổ Biến Nhất',
        image: '/images/a7.webp',
        link: '/collections/bộ-sưu-tập-từ-1-5tr',
    },
    {
        id: 2,
        name: 'Renroy Collection',
        price: '5 – 7 Triệu VNĐ',
        tag: 'Tinh Tế',
        image: '/images/a8.webp',
        link: '/collections/bst-từ-5-7tr',
    },
    {
        id: 3,
        name: 'Royyal Collection',
        price: '8 – 12 Triệu VNĐ',
        tag: 'Lộng Lẫy',
        image: '/images/a9.webp',
        link: '/collections/bst-royyal-8-12tr',
    },
    {
        id: 4,
        name: 'Luxury Couture',
        price: '12 – 30 Triệu VNĐ',
        tag: 'Độc Bản',
        image: '/images/a10.webp',
        link: '/collections/bst-luxury-12-30tr',
    },
];

const FeaturedCollectionsLuxury = () => {
    const [headerRef, headerVisible] = useScrollReveal(0.1);

    return (
        <section className="section-padding overflow-hidden" style={{ background: 'var(--mist)' }}>
            <div className="container-noir">

                {/* Section Header */}
                <motion.div
                    ref={headerRef}
                    initial={{ opacity: 0, y: 30 }}
                    animate={headerVisible ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                    className="flex flex-col md:flex-row justify-between items-end mb-16 lg:mb-20 pb-10"
                    style={{ borderBottom: '1px solid rgba(13,31,26,0.08)' }}
                >
                    <div>
                        <span className="cinzel block text-[10px] tracking-[0.3em] uppercase mb-4" style={{ color: 'var(--gold-ink)' }}>
                            Tuyển Chọn Độc Quyền
                        </span>
                        <h2 className="font-serif leading-tight" style={{ color: 'var(--forest)', fontFamily: 'EB Garamond, serif', fontWeight: 400 }}>
                            Khám Phá<br />
                            <em style={{ color: 'var(--gold-ink)', fontStyle: 'italic' }}>Bộ Sưu Tập Váy Cưới</em>
                        </h2>
                    </div>
                    <p className="max-w-xs text-sm leading-relaxed mt-4 md:mt-0 md:text-right" style={{ color: 'var(--bark)', fontFamily: 'DM Sans, sans-serif', fontWeight: 300 }}>
                        Từ ren thêu tinh xảo đến satin thượng hạng — mỗi bộ sưu tập là một hành trình nghệ thuật.
                    </p>
                </motion.div>

                {/* Asymmetric Masonry Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-7">
                    {COLLECTIONS.map((col, i) => (
                        <CollCard key={col.id} col={col} index={i} />
                    ))}
                </div>

                {/* View All CTA */}
                <motion.div
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.4 }}
                    className="mt-16 text-center"
                >
                    <Link to="/collections/all" className="btn-primary inline-flex items-center gap-3">
                        <span>Xem Toàn Bộ Bộ Sưu Tập</span>
                        <ArrowRight size={14} />
                    </Link>
                </motion.div>
            </div>
        </section>
    );
};

const CollCard = ({ col, index }) => {
    const [ref, visible] = useScrollReveal(0.1);
    const isTall = index % 2 === 1;

    return (
        <motion.div
            ref={ref}
            initial={{ opacity: 0, y: 50 }}
            animate={visible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: index * 0.12 }}
            className={`relative group overflow-hidden ${isTall ? 'md:mt-12' : ''}`}
            style={{ height: isTall ? '560px' : '480px' }}
        >
            <Link to={col.link} className="block h-full">
                {/* Image */}
                <motion.img
                    src={col.image}
                    alt={col.name}
                    className="w-full h-full object-cover"
                    whileHover={{ scale: 1.06 }}
                    transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
                />

                {/* Gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-noir/85 via-noir/20 to-transparent" />
                <div className="absolute inset-0 bg-noir/0 group-hover:bg-noir/15 transition-all duration-700" />

                {/* Tag */}
                <div className="absolute top-5 left-5">
                    <span className="cinzel text-[9px] tracking-[0.3em] uppercase px-3 py-1.5" style={{ background: 'rgba(10,22,18,0.7)', color: 'var(--gold)', border: '1px solid rgba(191,160,108,0.3)', backdropFilter: 'blur(8px)' }}>
                        {col.tag}
                    </span>
                </div>

                {/* Content */}
                <div className="absolute bottom-0 left-0 right-0 p-8 transform translate-y-2 group-hover:translate-y-0 transition-transform duration-500">
                    <div className="flex items-center gap-2 mb-2 opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-100">
                        <span className="w-5 h-px" style={{ background: 'var(--gold)' }} />
                        <span className="cinzel text-[9px] tracking-widest uppercase" style={{ color: 'var(--gold)' }}>Xem Bộ Sưu Tập</span>
                    </div>
                    <h3 className="font-serif text-2xl md:text-3xl mb-1 leading-tight" style={{ color: 'var(--mist)', fontFamily: 'EB Garamond, serif', fontWeight: 400 }}>
                        {col.name}
                    </h3>
                    <p className="text-[11px] tracking-wider uppercase" style={{ color: 'var(--gold-pale)', fontFamily: 'DM Sans, sans-serif', opacity: 0.75 }}>
                        {col.price}
                    </p>
                </div>

                {/* Corner bracket decoration */}
                <div className="absolute bottom-5 right-5 w-8 h-8 border-r border-b opacity-0 group-hover:opacity-100 transition-opacity duration-700" style={{ borderColor: 'rgba(191,160,108,0.4)' }} />
            </Link>
        </motion.div>
    );
};

export default FeaturedCollectionsLuxury;
