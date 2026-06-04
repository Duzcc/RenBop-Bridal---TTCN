import React, { useState, useEffect, useRef } from 'react';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import { MapPin, Phone, Mail, Clock, Instagram, Facebook, ArrowRight, Award, Heart, Star, Scissors, Sparkles } from 'lucide-react';

/* ── Counter Animation Hook ─────────────────────────────────── */
const useCounter = (target, duration = 2000, start = false) => {
    const [count, setCount] = useState(0);
    useEffect(() => {
        if (!start) return;
        let startTime;
        const step = (timestamp) => {
            if (!startTime) startTime = timestamp;
            const progress = Math.min((timestamp - startTime) / duration, 1);
            setCount(Math.floor(progress * target));
            if (progress < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    }, [target, duration, start]);
    return count;
};

/* ── Stat Card ───────────────────────────────────────────────── */
const StatCard = ({ value, suffix, label, delay }) => {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true });
    const count = useCounter(value, 2000, inView);
    return (
        <motion.div
            ref={ref}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay }}
            className="text-center"
        >
            <div className="font-serif text-5xl md:text-7xl text-[var(--gold)] mb-2 leading-none">
                {count}{suffix}
            </div>
            <div className="font-sans text-[10px] tracking-[0.2em] uppercase text-[var(--silk)]/50 font-bold">{label}</div>
        </motion.div>
    );
};

const About = () => {
    const [formData, setFormData] = useState({ name: '', email: '', phone: '', comment: '' });
    const [submitted, setSubmitted] = useState(false);
    const [focused, setFocused] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        setSubmitted(true);
        setTimeout(() => {
            setSubmitted(false);
            setFormData({ name: '', email: '', phone: '', comment: '' });
        }, 4000);
    };

    const showrooms = [
        {
            city: 'Hà Nội',
            address: '52 Hàng Trống, Hoàn Kiếm',
            phone: '024 3826 xxxx',
            hours: 'Thứ 2–7: 9:00–19:00 | CN: 10:00–17:00',
        },
        {
            city: 'TP. Hồ Chí Minh',
            address: '123 Lê Thánh Tôn, Quận 1',
            phone: '028 3822 xxxx',
            hours: 'Thứ 2–7: 9:00–19:00 | CN: 10:00–17:00',
        },
        {
            city: 'Nam Định',
            address: '88 Nguyễn Du, TP. Nam Định',
            phone: '0228 3xxx xxxx',
            hours: 'Thứ 2–7: 9:00–18:00',
        },
    ];

    const values = [
        { icon: Scissors, title: 'Thủ công tinh xảo', desc: 'Mỗi chiếc váy là một tác phẩm được thêu tay bởi các nghệ nhân lành nghề với hơn 20 năm kinh nghiệm.' },
        { icon: Heart, title: 'Câu chuyện cá nhân', desc: 'Chúng tôi tin rằng mỗi cô dâu có một câu chuyện riêng — và chiếc váy cưới phải kể lại câu chuyện đó.' },
        { icon: Award, title: 'Chất liệu hảo hạng', desc: 'Lụa Pháp, ren Bruxelles, pha lê Swarovski — chúng tôi chỉ chọn những nguyên liệu đẳng cấp thế giới.' },
        { icon: Star, title: 'Trải nghiệm hoàng gia', desc: 'Từ buổi tư vấn đầu tiên đến khi bạn bước vào hôn lễ — chúng tôi đồng hành cùng bạn từng bước.' },
    ];

    return (
        <div className="min-h-screen bg-[var(--mist)] overflow-x-hidden">

            {/* ── HERO ────────────────────────────────────────────────── */}
            <section className="relative h-[85vh] min-h-[550px] flex items-end overflow-hidden pt-20">
                {/* Background image & overlay */}
                <div className="absolute inset-0">
                    <img
                        src="/images/a16.webp"
                        alt="Renbop Bridal Atelier"
                        className="w-full h-full object-cover"
                        style={{ animation: 'kenBurns 30s infinite alternate' }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[var(--noir)] via-[var(--noir)]/45 to-transparent" />
                </div>

                {/* Content */}
                <div className="relative z-10 container-luxury pb-20 md:pb-28">
                    <motion.span
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                        className="block font-sans text-xs tracking-[0.3em] uppercase text-[var(--gold-light)] mb-5 font-bold"
                    >
                        Est. 2010 — Hà Nội, Việt Nam
                    </motion.span>
                    <motion.h1
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.9, delay: 0.1 }}
                        className="font-serif text-5xl md:text-7xl lg:text-8xl text-[var(--silk)] leading-[1.05] mb-6 italic"
                    >
                        The Atelier
                        <br />
                        <span className="text-gold-shimmer font-serif">of Dreams</span>
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.3 }}
                        className="font-sans text-[var(--silk)]/70 text-base max-w-lg leading-relaxed"
                    >
                        Nơi mỗi chiếc váy cưới là một kiệt tác được sinh ra từ đam mê và sự tỉ mỉ không biên giới của những nghệ nhân chế tác thủ công.
                    </motion.p>
                </div>

                {/* Decorative line */}
                <div className="absolute bottom-0 left-0 right-0 h-px bg-[var(--gold)]/10" />
            </section>

            {/* ── STATS ──────────────────────────────────────────────── */}
            <section className="py-20 md:py-24 bg-[var(--noir)] border-y border-[var(--gold)]/10">
                <div className="container-luxury">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-12">
                        <StatCard value={15} suffix="+" label="Năm kinh nghiệm" delay={0} />
                        <StatCard value={3000} suffix="+" label="Cô dâu tin tưởng" delay={0.1} />
                        <StatCard value={3} suffix="" label="Showroom toàn quốc" delay={0.2} />
                        <StatCard value={98} suffix="%" label="Hài lòng tuyệt đối" delay={0.3} />
                    </div>
                </div>
            </section>

            {/* ── BRAND STORY ────────────────────────────────────────── */}
            <section className="section-padding">
                <div className="container-luxury">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 xl:gap-24 items-center">
                        {/* Images Collage */}
                        <motion.div
                            initial={{ opacity: 0, x: -40 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.9 }}
                            className="relative"
                        >
                            <div className="aspect-[4/5] overflow-hidden border border-[var(--gold)]/20 shadow-lg rounded-sm bg-[var(--silk)]">
                                <img
                                    src="/images/a17.webp"
                                    alt="Atelier craftsmanship"
                                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-[2.5s]"
                                />
                            </div>
                            {/* Floating accent card */}
                            <div className="absolute -bottom-8 -right-6 md:-right-12 w-44 h-44 md:w-52 md:h-52 bg-white shadow-2xl overflow-hidden border border-[var(--gold)]/15 rounded-sm p-1">
                                <img
                                    src="/images/a18.webp"
                                    alt="Detail"
                                    className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-700 rounded-sm"
                                />
                            </div>
                            {/* Gold accent line */}
                            <div className="absolute -top-6 -left-6 w-16 h-16 border-l-2 border-t-2 border-[var(--gold)]/30" />
                        </motion.div>

                        {/* Story Text */}
                        <motion.div
                            initial={{ opacity: 0, x: 40 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.9 }}
                            className="lg:pl-8 space-y-8"
                        >
                            <div>
                                <span className="font-sans text-xs font-bold tracking-[0.2em] text-[var(--gold)] uppercase block mb-4">
                                    Câu chuyện của chúng tôi
                                </span>
                                <h2 className="font-serif text-4xl md:text-5xl text-[var(--forest)] leading-tight mb-8 italic">
                                    Nơi giấc mơ trở thành{' '}
                                    <span className="text-gold-shimmer font-serif">hiện thực</span>.
                                </h2>
                            </div>
                            <div className="space-y-6 font-sans text-[var(--forest)]/60 leading-relaxed text-sm md:text-base">
                                <p>
                                    Renbop Bridal được thành lập năm 2010 với một niềm tin đơn giản: <strong className="text-[var(--forest)] font-bold">mỗi cô dâu xứng đáng có một chiếc váy cưới duy nhất</strong> — không chỉ là một bộ trang phục, mà là hiện thân thuần khiết nhất của câu chuyện tình yêu.
                                </p>
                                <p>
                                    Xưởng may Haute Couture của chúng tôi là nơi hội tụ của những nghệ nhân thêu ren lành nghề nhất, những thước lụa quý nhập khẩu từ Ý và Pháp, và trên hết — là sự trân quý sâu sắc đối với nghệ thuật chế tác thủ công tinh xảo.
                                </p>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* ── VALUES ─────────────────────────────────────────────── */}
            <section className="section-padding bg-[var(--silk)] border-y border-[var(--gold)]/10">
                <div className="container-luxury">
                    <div className="text-center max-w-2xl mx-auto mb-20">
                        <span className="font-sans text-xs font-bold tracking-[0.25em] text-[var(--gold)] uppercase block mb-3">Renbop Philosophy</span>
                        <h2 className="font-serif text-4xl text-[var(--forest)] italic">Giá Trị Cốt Lõi</h2>
                        <div className="w-12 h-px bg-[var(--gold)]/30 mx-auto mt-5" />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {values.map((v, i) => {
                            const Icon = v.icon;
                            return (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ duration: 0.6, delay: i * 0.1 }}
                                    className="bg-[var(--mist)] border border-[var(--gold)]/15 p-8 rounded-sm hover:border-[var(--gold)] transition-colors shadow-sm"
                                >
                                    <div className="w-12 h-12 rounded-sm bg-[var(--gold)]/10 border border-[var(--gold)]/20 flex items-center justify-center mb-6">
                                        <Icon size={20} className="text-[var(--gold)]" />
                                    </div>
                                    <h3 className="font-serif text-xl text-[var(--forest)] mb-4">{v.title}</h3>
                                    <p className="font-sans text-xs text-[var(--forest)]/50 leading-relaxed">{v.desc}</p>
                                </motion.div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* ── SHOWROOMS ───────────────────────────────────────────── */}
            <section className="section-padding bg-[var(--mist)]">
                <div className="container-luxury">
                    <div className="text-center max-w-2xl mx-auto mb-20">
                        <span className="font-sans text-xs font-bold tracking-[0.25em] text-[var(--gold)] uppercase block mb-3">Visit Us</span>
                        <h2 className="font-serif text-4xl text-[var(--forest)] italic">Hệ Thống Showroom</h2>
                        <div className="w-12 h-px bg-[var(--gold)]/30 mx-auto mt-5" />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {showrooms.map((s, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.6, delay: i * 0.1 }}
                                className="bg-[var(--silk)] border border-[var(--gold)]/15 p-8 rounded-sm hover:shadow-md transition-all duration-300 relative group"
                            >
                                <div className="absolute top-0 left-0 right-0 h-1 bg-[var(--gold)] scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />
                                <span className="font-sans text-[10px] font-bold tracking-[0.2em] text-[var(--gold)] uppercase block mb-2">Renbop Atelier</span>
                                <h3 className="font-serif text-2xl text-[var(--forest)] mb-6">{s.city}</h3>
                                
                                <div className="space-y-4 font-sans text-xs text-[var(--forest)]/60">
                                    <p className="flex items-start gap-3">
                                        <MapPin size={14} className="text-[var(--gold)] shrink-0 mt-0.5" />
                                        <span>{s.address}</span>
                                    </p>
                                    <p className="flex items-center gap-3">
                                        <Phone size={14} className="text-[var(--gold)] shrink-0" />
                                        <span>{s.phone}</span>
                                    </p>
                                    <p className="flex items-start gap-3">
                                        <Clock size={14} className="text-[var(--gold)] shrink-0 mt-0.5" />
                                        <span>{s.hours}</span>
                                    </p>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── CONTACT FORM ────────────────────────────────────────── */}
            <section className="section-padding bg-[var(--silk)] border-t border-[var(--gold)]/10 relative overflow-hidden">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-[var(--gold)]/3 blur-3xl pointer-events-none" />
                
                <div className="container-luxury max-w-xl relative z-10">
                    <div className="text-center mb-16">
                        <span className="font-sans text-xs font-bold tracking-[0.25em] text-[var(--gold)] uppercase block mb-3">Connect With Us</span>
                        <h2 className="font-serif text-4xl text-[var(--forest)] italic">Gửi Lời Nhắn</h2>
                        <div className="w-12 h-px bg-[var(--gold)]/30 mx-auto mt-5" />
                        <p className="font-sans text-xs text-[var(--forest)]/50 leading-relaxed mt-4 max-w-sm mx-auto">
                            Liên hệ đặt lịch hẹn riêng tư, thiết kế may đo Couture hoặc gửi các phản hồi trực tiếp tới nhà sáng lập.
                        </p>
                    </div>

                    <AnimatePresence mode="wait">
                        {submitted ? (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.96 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.96 }}
                                className="bg-[var(--mist)] border border-[var(--gold)]/20 p-10 text-center rounded-sm space-y-4"
                            >
                                <div className="w-12 h-12 rounded-full bg-[var(--gold)]/10 flex items-center justify-center mx-auto border border-[var(--gold)]/20">
                                    <Sparkles size={20} className="text-[var(--gold)]" />
                                </div>
                                <h3 className="font-serif text-2xl text-[var(--forest)]">Cảm ơn lời nhắn của bạn!</h3>
                                <p className="font-sans text-xs text-[var(--forest)]/60 leading-relaxed">
                                    Renbop Bridal sẽ phản hồi thư của bạn trong vòng 24 giờ làm việc.
                                </p>
                            </motion.div>
                        ) : (
                            <motion.form
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                onSubmit={handleSubmit}
                                className="space-y-6"
                            >
                                <div className="space-y-1.5">
                                    <label className="text-[9px] font-sans font-bold tracking-widest uppercase text-[var(--forest)]/60">Tên của bạn *</label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.name}
                                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                                        className="w-full px-4 py-3 bg-transparent border border-[var(--gold)]/25 focus:border-[var(--gold)] outline-none text-sm transition-colors rounded-sm"
                                        placeholder="Nguyễn Lan"
                                    />
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <label className="text-[9px] font-sans font-bold tracking-widest uppercase text-[var(--forest)]/60">Địa chỉ Email *</label>
                                        <input
                                            type="email"
                                            required
                                            value={formData.email}
                                            onChange={e => setFormData({ ...formData, email: e.target.value })}
                                            className="w-full px-4 py-3 bg-transparent border border-[var(--gold)]/25 focus:border-[var(--gold)] outline-none text-sm transition-colors rounded-sm"
                                            placeholder="your@email.com"
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-[9px] font-sans font-bold tracking-widest uppercase text-[var(--forest)]/60">Số điện thoại *</label>
                                        <input
                                            type="tel"
                                            required
                                            value={formData.phone}
                                            onChange={e => setFormData({ ...formData, phone: e.target.value })}
                                            className="w-full px-4 py-3 bg-transparent border border-[var(--gold)]/25 focus:border-[var(--gold)] outline-none text-sm transition-colors rounded-sm"
                                            placeholder="090 123 xxxx"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <label className="text-[9px] font-sans font-bold tracking-widest uppercase text-[var(--forest)]/60">Lời nhắn của bạn *</label>
                                    <textarea
                                        required
                                        rows={4}
                                        value={formData.comment}
                                        onChange={e => setFormData({ ...formData, comment: e.target.value })}
                                        className="w-full px-4 py-3 bg-transparent border border-[var(--gold)]/25 focus:border-[var(--gold)] outline-none text-sm transition-colors rounded-sm resize-none"
                                        placeholder="Tôi muốn đặt may đo riêng..."
                                    />
                                </div>

                                <button
                                    type="submit"
                                    className="w-full btn-primary py-4 uppercase tracking-[0.25em] text-[11px] font-bold"
                                >
                                    <span>Gửi yêu cầu liên hệ</span>
                                </button>
                            </motion.form>
                        )}
                    </AnimatePresence>
                </div>
            </section>
        </div>
    );
};

export default About;
