import React from 'react';
import { motion } from 'framer-motion';
import { useScrollReveal } from '../../hooks/useScrollReveal';
import { ArrowRight, Layers, Scissors, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

const services = [
    {
        id: 1,
        num: '01',
        icon: Layers,
        title: 'Thuê Váy Cưới',
        subtitle: 'Bridal Rental',
        image: '/images/a4.webp',
        desc: 'Trải nghiệm những thiết kế Haute Couture lộng lẫy từ bộ sưu tập mới nhất với chi phí tối ưu, tỏa sáng rực rỡ trong ngày trọng đại.',
        cta: 'Xem Bộ Sưu Tập',
        link: '/collections/all',
    },
    {
        id: 2,
        num: '02',
        icon: Scissors,
        title: 'May Đo Cao Cấp',
        subtitle: 'Custom Tailoring',
        image: '/images/a5.webp',
        desc: 'May váy theo số đo riêng với đội ngũ thợ lành nghề. Điều chỉnh ren, tay áo, đuôi váy theo từng mong muốn cá nhân.',
        cta: 'Đặt Lịch Đo Thử',
        link: '#booking',
    },
    {
        id: 3,
        num: '03',
        icon: Sparkles,
        title: 'Thiết Kế Độc Bản',
        subtitle: 'Couture Bespoke',
        image: '/images/a6.webp',
        desc: 'Sở hữu chiếc váy độc nhất thế giới. Cùng nhà thiết kế phác thảo từ bản vẽ tay đến tác phẩm nghệ thuật hoàn chỉnh.',
        cta: 'Liên Hệ Tư Vấn',
        link: '#booking',
    },
];

const ServicesSection = () => {
    const [ref, visible] = useScrollReveal(0.1);

    return (
        <section className="section-padding overflow-hidden" style={{ background: 'var(--forest)' }}>
            <div className="container-noir">

                {/* Header */}
                <motion.div
                    ref={ref}
                    initial={{ opacity: 0, y: 30 }}
                    animate={visible ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                    className="text-center mb-16 lg:mb-20"
                >
                    <span className="cinzel block text-[10px] tracking-[0.35em] uppercase mb-4" style={{ color: 'var(--gold)' }}>
                        Dịch Vụ Của Chúng Tôi
                    </span>
                    <h2 className="font-serif mb-5" style={{ color: 'var(--mist)', fontFamily: 'EB Garamond, serif', fontWeight: 400 }}>
                        Tạo Nên Chiếc Váy<br />
                        <em style={{ color: 'var(--gold)', fontStyle: 'italic' }}>Trong Mơ Của Bạn</em>
                    </h2>
                    <div className="divider-gold mt-6" />
                </motion.div>

                {/* Service Cards */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
                    {services.map((svc, i) => (
                        <ServiceCard key={svc.id} svc={svc} index={i} />
                    ))}
                </div>
            </div>
        </section>
    );
};

const ServiceCard = ({ svc, index }) => {
    const [ref, visible] = useScrollReveal(0.15);
    const Icon = svc.icon;

    const handleClick = (e) => {
        if (svc.link.startsWith('#')) {
            e.preventDefault();
            const el = document.getElementById(svc.link.slice(1));
            if (el) el.scrollIntoView({ behavior: 'smooth' });
        }
    };

    return (
        <motion.div
            ref={ref}
            initial={{ opacity: 0, y: 50 }}
            animate={visible ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: index * 0.15 }}
            className="group flex flex-col overflow-hidden"
            style={{ background: 'var(--forest-mid)', border: '1px solid rgba(191,160,108,0.1)' }}
        >
            {/* Image */}
            <div className="relative overflow-hidden aspect-[4/3]">
                <img
                    src={svc.image}
                    alt={svc.title}
                    className="w-full h-full object-cover transition-transform duration-[1.6s] group-hover:scale-110"
                />
                <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, transparent 40%, rgba(10,22,18,0.85))' }} />

                {/* Number */}
                <div className="absolute top-5 right-5">
                    <span className="font-serif text-4xl font-light leading-none" style={{ color: 'rgba(191,160,108,0.25)', fontFamily: 'EB Garamond, serif' }}>
                        {svc.num}
                    </span>
                </div>

                {/* Icon + subtitle */}
                <div className="absolute bottom-5 left-5 flex items-center gap-3">
                    <div className="w-9 h-9 flex items-center justify-center" style={{ border: '1px solid rgba(191,160,108,0.4)', background: 'rgba(13,31,26,0.6)', backdropFilter: 'blur(8px)' }}>
                        <Icon size={15} style={{ color: 'var(--gold)' }} />
                    </div>
                    <span className="cinzel text-[9px] tracking-widest uppercase" style={{ color: 'var(--gold-pale)' }}>
                        {svc.subtitle}
                    </span>
                </div>
            </div>

            {/* Body */}
            <div className="p-7 flex flex-col flex-1">
                <h3 className="font-serif text-xl mb-3" style={{ color: 'var(--mist)', fontFamily: 'EB Garamond, serif', fontWeight: 400 }}>
                    {svc.title}
                </h3>
                <p className="text-sm leading-relaxed mb-7 flex-1" style={{ color: 'var(--warm-gray)', fontFamily: 'DM Sans, sans-serif', fontWeight: 300 }}>
                    {svc.desc}
                </p>
                <div style={{ paddingTop: '1rem', borderTop: '1px solid rgba(191,160,108,0.1)' }}>
                    <a
                        href={svc.link}
                        onClick={handleClick}
                        className="btn-ghost-light group/btn inline-flex items-center gap-2"
                    >
                        <span>{svc.cta}</span>
                        <ArrowRight size={11} className="group-hover/btn:translate-x-1 transition-transform duration-300" />
                    </a>
                </div>
            </div>
        </motion.div>
    );
};

export default ServicesSection;
