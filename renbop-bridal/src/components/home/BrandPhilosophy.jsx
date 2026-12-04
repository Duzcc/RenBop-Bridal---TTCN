import React from 'react';
import { motion } from 'framer-motion';
import { useScrollReveal } from '../../hooks/useScrollReveal';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const stats = [
    { value: '15+', label: 'Năm Kinh Nghiệm', desc: 'Kiến tạo vẻ đẹp cô dâu Việt' },
    { value: '3.000+', label: 'Cô Dâu Tin Tưởng', desc: 'Đồng hành trong ngày trọng đại' },
    { value: '50+', label: 'Thiết Kế Mới', desc: 'Ra mắt độc quyền mỗi năm' },
];

const BrandPhilosophy = () => {
    const [ref, visible] = useScrollReveal(0.15);

    return (
        <section ref={ref} className="overflow-hidden" style={{ background: 'var(--forest)' }}>
            <div className="grid grid-cols-1 lg:grid-cols-2 min-h-[640px]">

                {/* ── Left: Editorial Image ── */}
                <div className="relative overflow-hidden min-h-[420px] lg:min-h-full">
                    <motion.div
                        initial={{ scale: 1.08, opacity: 0 }}
                        animate={visible ? { scale: 1, opacity: 1 } : {}}
                        transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }}
                        className="absolute inset-0"
                    >
                        <img
                            src="/images/a3.webp"
                            alt="Renbop Bridal Philosophy"
                            className="w-full h-full object-cover object-center"
                        />
                        <div className="absolute inset-0 bg-gradient-to-r from-forest/20 via-transparent to-forest/60" />
                        <div className="absolute inset-0 bg-gradient-to-t from-forest/40 via-transparent to-transparent" />
                    </motion.div>

                    {/* Decorative corner brackets */}
                    <div className="absolute top-8 left-8 w-10 h-10 border-l border-t pointer-events-none z-10" style={{ borderColor: 'rgba(191,160,108,0.4)' }} />
                    <div className="absolute bottom-8 right-8 w-10 h-10 border-r border-b pointer-events-none z-10" style={{ borderColor: 'rgba(191,160,108,0.4)' }} />

                    {/* Year badge */}
                    <div className="absolute bottom-10 left-10 z-10">
                        <span className="cinzel text-[9px] tracking-[0.3em] uppercase block mb-1" style={{ color: 'var(--gold)' }}>
                            Est.
                        </span>
                        <span className="font-serif text-5xl font-light leading-none" style={{ color: 'var(--gold-pale)', fontFamily: 'EB Garamond, serif', opacity: 0.7 }}>
                            2010
                        </span>
                    </div>
                </div>

                {/* ── Right: Content ── */}
                <motion.div
                    initial={{ opacity: 0, x: 40 }}
                    animate={visible ? { opacity: 1, x: 0 } : {}}
                    transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
                    className="flex flex-col justify-center px-10 sm:px-14 md:px-20 py-16 md:py-24"
                >
                    {/* Editorial label */}
                    <div className="flex items-center gap-3 mb-7">
                        <span className="w-8 h-px" style={{ background: 'var(--gold)' }} />
                        <span className="cinzel text-[10px] tracking-[0.3em] uppercase" style={{ color: 'var(--gold)' }}>
                            Triết Lý Thương Hiệu
                        </span>
                    </div>

                    <h2 className="font-serif leading-[1.1] mb-8" style={{ color: 'var(--mist)', fontFamily: 'EB Garamond, serif', fontWeight: 400 }}>
                        Mỗi Chi Tiết Nhỏ<br />
                        <em style={{ color: 'var(--gold)', fontStyle: 'italic' }}>Một Câu Chuyện Lớn</em>
                    </h2>

                    <div className="space-y-4 text-sm leading-[1.9] mb-10" style={{ color: 'var(--warm-gray)', fontFamily: 'DM Sans, sans-serif', fontWeight: 300 }}>
                        <p>
                            Tại <strong style={{ color: 'var(--gold-pale)', fontWeight: 500 }}>Renbop Bridal</strong>, chúng tôi tin rằng chiếc váy cưới không chỉ là trang phục — đó là sự kiêu sa kết tinh từ giấc mơ của cô dâu và nghệ thuật may đo thủ công cao cấp.
                        </p>
                        <p>
                            Kể từ năm 2010, xưởng couture của Renbop đã không ngừng theo đuổi sự hoàn hảo trong từng đường kim mũi chỉ với chất liệu lụa satin Pháp, ren thêu tay Ý và pha lê nhập khẩu.
                        </p>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-3 gap-6 py-8 mb-10" style={{ borderTop: '1px solid rgba(191,160,108,0.15)' }}>
                        {stats.map((s, i) => (
                            <div key={i} className="text-center">
                                <div className="font-serif text-3xl md:text-4xl mb-1" style={{ color: 'var(--gold)', fontFamily: 'EB Garamond, serif', fontWeight: 400 }}>
                                    {s.value}
                                </div>
                                <div className="cinzel text-[8px] tracking-[0.2em] uppercase mb-1" style={{ color: 'var(--gold-pale)' }}>
                                    {s.label}
                                </div>
                                <div className="text-[10px] hidden sm:block" style={{ color: 'var(--bark-light)', fontFamily: 'DM Sans, sans-serif' }}>
                                    {s.desc}
                                </div>
                            </div>
                        ))}
                    </div>

                    <Link to="/pages/contact" className="btn-ghost-light group inline-flex items-center gap-2 self-start">
                        <span>Tìm Hiểu Thêm</span>
                        <ArrowRight size={12} className="group-hover:translate-x-1 transition-transform duration-300" />
                    </Link>
                </motion.div>
            </div>
        </section>
    );
};

export default BrandPhilosophy;
