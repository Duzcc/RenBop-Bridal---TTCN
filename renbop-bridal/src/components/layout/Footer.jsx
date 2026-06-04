import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Instagram, ArrowRight, MapPin, Phone, Mail } from 'lucide-react';

const TiktokIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
    </svg>
);

const Footer = () => (
    <footer style={{ background: 'var(--noir)', color: 'var(--warm-gray)' }}>
        {/* Gold top accent line */}
        <div style={{ height: '1px', background: 'linear-gradient(90deg, transparent, var(--gold), transparent)' }} />

        <div className="container-noir pt-20 pb-12">

            {/* ── Top: Brand + Newsletter ── */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16 pb-14"
                style={{ borderBottom: '1px solid rgba(191,160,108,0.08)' }}>

                {/* Brand */}
                <div className="space-y-6">
                    <Link to="/" className="block">
                        <span className="cinzel block text-[9px] tracking-[0.4em] uppercase mb-1" style={{ color: 'var(--gold)', fontFamily: 'Cinzel, serif' }}>
                            Est. 2010
                        </span>
                        <h2 className="font-serif text-2xl md:text-3xl tracking-[0.2em] font-light" style={{ color: 'var(--silk)', fontFamily: 'EB Garamond, serif' }}>
                            RENBOP <em className="not-italic" style={{ color: 'var(--gold)', fontStyle: 'italic' }}>bridal</em>
                        </h2>
                    </Link>
                    <p className="text-sm leading-[1.9] max-w-sm" style={{ color: 'var(--bark)', fontFamily: 'DM Sans, sans-serif', fontWeight: 300 }}>
                        Định nghĩa nghệ thuật may đo váy cưới cao cấp cho cô dâu hiện đại. Nơi chắp cánh cho những khoảnh khắc hạnh phúc trọn vẹn nhất.
                    </p>
                    <div className="flex gap-3 pt-2">
                        {[
                            { icon: <Facebook size={16} strokeWidth={1.5} />, label: 'Facebook', href: '#' },
                            { icon: <Instagram size={16} strokeWidth={1.5} />, label: 'Instagram', href: '#' },
                            { icon: <TiktokIcon />, label: 'TikTok', href: '#' },
                        ].map(s => (
                            <a key={s.label} href={s.href} aria-label={s.label}
                                className="w-9 h-9 flex items-center justify-center transition-all duration-400"
                                style={{ border: '1px solid rgba(191,160,108,0.2)', color: 'var(--bark)' }}
                                onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--gold)'; e.currentTarget.style.color = 'var(--gold)'; }}
                                onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(191,160,108,0.2)'; e.currentTarget.style.color = 'var(--bark)'; }}
                            >
                                {s.icon}
                            </a>
                        ))}
                    </div>
                </div>

                {/* Newsletter */}
                <div className="flex flex-col justify-center">
                    <h3 className="font-serif text-xl mb-2" style={{ color: 'var(--mist)', fontFamily: 'EB Garamond, serif', fontWeight: 400 }}>
                        Nhận Bản Tin Từ Atelier
                    </h3>
                    <p className="text-sm mb-6 leading-relaxed max-w-sm" style={{ color: 'var(--bark)', fontFamily: 'DM Sans, sans-serif', fontWeight: 300 }}>
                        Thông tin ra mắt bộ sưu tập mới, ưu đãi đặc biệt và cẩm nang chuẩn bị ngày cưới.
                    </p>
                    <form className="relative max-w-md flex items-center">
                        <input
                            type="email"
                            placeholder="Địa chỉ email của bạn..."
                            className="w-full bg-transparent py-3 pr-10 text-sm tracking-wide focus:outline-none transition-all duration-300"
                            style={{
                                borderBottom: '1px solid rgba(191,160,108,0.2)',
                                color: 'var(--silk)',
                                fontFamily: 'DM Sans, sans-serif',
                            }}
                            onFocus={e => e.currentTarget.style.borderColor = 'var(--gold)'}
                            onBlur={e => e.currentTarget.style.borderColor = 'rgba(191,160,108,0.2)'}
                        />
                        <button type="button" className="absolute right-0 transition-colors duration-300" style={{ color: 'var(--bark)' }}
                            onMouseEnter={e => e.currentTarget.style.color = 'var(--gold)'}
                            onMouseLeave={e => e.currentTarget.style.color = 'var(--bark)'}
                        >
                            <ArrowRight size={18} strokeWidth={1.5} />
                        </button>
                    </form>
                </div>
            </div>

            {/* ── Middle: Nav Links ── */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-14">
                <div>
                    <h4 className="cinzel text-[10px] tracking-[0.3em] uppercase mb-5" style={{ color: 'var(--gold)' }}>Khám Phá</h4>
                    <ul className="space-y-3">
                        <FLink to="/collections/bộ-sưu-tập-từ-1-5tr" label="Renbop Collection" />
                        <FLink to="/collections/bst-từ-5-7tr" label="Renroy Collection" />
                        <FLink to="/collections/bst-royyal-8-12tr" label="Royyal Collection" />
                        <FLink to="/collections/bst-luxury-12-30tr" label="Luxury Couture" />
                    </ul>
                </div>
                <div>
                    <h4 className="cinzel text-[10px] tracking-[0.3em] uppercase mb-5" style={{ color: 'var(--gold)' }}>Dịch Vụ</h4>
                    <ul className="space-y-3">
                        <FLink to="#booking" label="Đặt Lịch Hẹn" />
                        <FLink to="/pages/contact" label="Liên Hệ Tư Vấn" />
                        <FLink to="#" label="Chính Sách Thuê Váy" />
                        <FLink to="#" label="Hướng Dẫn Đo Số Đo" />
                    </ul>
                </div>
                <div>
                    <h4 className="cinzel text-[10px] tracking-[0.3em] uppercase mb-5" style={{ color: 'var(--gold)' }}>Về Chúng Tôi</h4>
                    <ul className="space-y-3">
                        <FLink to="/pages/contact" label="Giới Thiệu" />
                        <FLink to="/blogs/news" label="Tin Tức" />
                        <FLink to="/pages/feedback" label="Đánh Giá" />
                    </ul>
                </div>
                <div>
                    <h4 className="cinzel text-[10px] tracking-[0.3em] uppercase mb-5" style={{ color: 'var(--gold)' }}>Showrooms</h4>
                    <div className="space-y-4 text-sm" style={{ fontFamily: 'DM Sans, sans-serif', fontWeight: 300 }}>
                        <div>
                            <p className="font-medium text-xs mb-1" style={{ color: 'var(--gold-pale)', fontWeight: 500 }}>Hà Nội</p>
                            <p className="flex items-start gap-2" style={{ color: 'var(--bark)' }}>
                                <MapPin size={13} className="mt-0.5 shrink-0" style={{ color: 'var(--gold)' }} />
                                99 Trần Hòa, Định Công, Hoàng Mai
                            </p>
                            <p className="flex items-center gap-2 mt-1" style={{ color: 'var(--bark)' }}>
                                <Phone size={13} style={{ color: 'var(--gold)' }} />
                                0378.194.825
                            </p>
                        </div>
                        <div>
                            <p className="font-medium text-xs mb-1" style={{ color: 'var(--gold-pale)', fontWeight: 500 }}>TP. HCM</p>
                            <p className="flex items-start gap-2" style={{ color: 'var(--bark)' }}>
                                <MapPin size={13} className="mt-0.5 shrink-0" style={{ color: 'var(--gold)' }} />
                                248 Lý Chính Thắng, Q.3
                            </p>
                            <p className="flex items-center gap-2 mt-1" style={{ color: 'var(--bark)' }}>
                                <Phone size={13} style={{ color: 'var(--gold)' }} />
                                0909.123.456
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* ── Bottom ── */}
            <div className="flex flex-col md:flex-row justify-between items-center pt-8 text-xs gap-4"
                style={{ borderTop: '1px solid rgba(191,160,108,0.07)', color: 'var(--bark)', fontFamily: 'DM Sans, sans-serif' }}>
                <p>© 2026 Renbop Bridal. Bảo lưu mọi quyền.</p>
                <div className="flex gap-6">
                    <a href="#" className="transition-colors duration-300" style={{ color: 'var(--bark)' }}
                        onMouseEnter={e => e.currentTarget.style.color = 'var(--gold)'}
                        onMouseLeave={e => e.currentTarget.style.color = 'var(--bark)'}
                    >Chính sách bảo mật</a>
                    <a href="#" className="transition-colors duration-300" style={{ color: 'var(--bark)' }}
                        onMouseEnter={e => e.currentTarget.style.color = 'var(--gold)'}
                        onMouseLeave={e => e.currentTarget.style.color = 'var(--bark)'}
                    >Điều khoản dịch vụ</a>
                </div>
            </div>
        </div>
    </footer>
);

const FLink = ({ to, label }) => (
    <li>
        <Link to={to} className="text-sm transition-all duration-300 hover-underline"
            style={{ color: 'var(--bark)', fontFamily: 'DM Sans, sans-serif', fontWeight: 300 }}
            onMouseEnter={e => e.currentTarget.style.color = 'var(--gold-pale)'}
            onMouseLeave={e => e.currentTarget.style.color = 'var(--bark)'}
        >
            {label}
        </Link>
    </li>
);

export default Footer;
