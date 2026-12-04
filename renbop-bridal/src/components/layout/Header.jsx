import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { ShoppingBag, Search, Menu, X, ChevronDown, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import UserMenu from '../common/UserMenu';
import AnnouncementBar from './AnnouncementBar';

const Header = () => {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    const [megaMenuOpen, setMegaMenuOpen] = useState(null);
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const { totalItems } = useCart();
    const location = useLocation();
    const searchRef = useRef(null);

    useEffect(() => {
        const handleScroll = () => setIsScrolled(window.scrollY > 40);
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        setIsMobileMenuOpen(false);
        setMegaMenuOpen(null);
    }, [location.pathname]);

    useEffect(() => {
        if (isSearchOpen) searchRef.current?.focus();
    }, [isSearchOpen]);

    const collections = [
        {
            name: 'Renbop Collection',
            sub: '1 – 5 Triệu',
            path: '/collections/bộ-sưu-tập-từ-1-5tr',
            tag: 'Phổ biến',
            img: '/images/a7.webp'
        },
        {
            name: 'Renroy Collection',
            sub: '5 – 7 Triệu',
            path: '/collections/bst-từ-5-7tr',
            tag: 'Tinh tế',
            img: '/images/a8.webp'
        },
        {
            name: 'Royyal Collection',
            sub: '8 – 12 Triệu',
            path: '/collections/bst-royyal-8-12tr',
            tag: 'Lộng lẫy',
            img: '/images/a9.webp'
        },
        {
            name: 'Luxury Collection',
            sub: '12 – 30 Triệu',
            path: '/collections/bst-luxury-12-30tr',
            tag: 'Xa xỉ',
            img: '/images/a10.webp'
        },
    ];

    const navLeft = [
        { name: 'Trang Chủ', path: '/' },
        { name: 'Bộ Sưu Tập', type: 'mega' },
    ];
    const navRight = [
        { name: 'Đánh Giá', path: '/pages/feedback' },
        { name: 'Tin Tức', path: '/blogs/news' },
        { name: 'Giới Thiệu', path: '/pages/contact' },
    ];

    const headerBg = isScrolled
        ? 'bg-noir/[0.97] backdrop-blur-md border-b border-gold/10'
        : 'bg-gradient-to-b from-noir/80 via-noir/30 to-transparent border-b border-transparent';

    const navTextCls = isScrolled
        ? 'text-gold-pale/80 hover:text-gold'
        : 'text-white/85 hover:text-gold';

    return (
        <>
            <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${headerBg}`}>
                {/* Announcement Bar */}
                <div className={`transition-all duration-500 overflow-hidden ${isScrolled ? 'max-h-0 opacity-0' : 'max-h-10 opacity-100'}`}>
                    <AnnouncementBar />
                </div>

                {/* Main Bar */}
                <div className="container-luxury">
                    <div className={`flex items-center justify-between transition-all duration-500 ${isScrolled ? 'py-3' : 'py-5'}`}>

                        {/* Mobile menu button */}
                        <button
                            className={`lg:hidden p-1.5 transition-colors ${navTextCls}`}
                            onClick={() => setIsMobileMenuOpen(true)}
                            aria-label="Mở menu"
                        >
                            <Menu size={20} strokeWidth={1.5} />
                        </button>

                        {/* Desktop Nav — Left */}
                        <nav className="hidden lg:flex items-center gap-9">
                            {navLeft.map((item) =>
                                item.type === 'mega' ? (
                                    <div
                                        key={item.name}
                                        className="relative"
                                        onMouseEnter={() => setMegaMenuOpen('collections')}
                                        onMouseLeave={() => setMegaMenuOpen(null)}
                                    >
                                        <button className={`flex items-center gap-1 text-[10px] font-sans font-semibold tracking-[0.2em] uppercase transition-colors duration-300 ${navTextCls}`}>
                                            {item.name}
                                            <ChevronDown size={11} className={`transition-transform duration-300 ${megaMenuOpen === 'collections' ? 'rotate-180' : ''}`} />
                                        </button>

                                        <AnimatePresence>
                                            {megaMenuOpen === 'collections' && (
                                                <motion.div
                                                    initial={{ opacity: 0, y: 10 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    exit={{ opacity: 0, y: 10 }}
                                                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                                                    className="absolute left-0 top-full mt-5 w-[640px] bg-noir border border-gold/15 shadow-[0_30px_80px_rgba(0,0,0,0.6)] p-8"
                                                >
                                                    <div className="grid grid-cols-4 gap-6">
                                                        {collections.map((col) => (
                                                            <Link key={col.name} to={col.path} className="group block">
                                                                <div className="relative overflow-hidden mb-3 aspect-[3/4]">
                                                                    <img
                                                                        src={col.img}
                                                                        alt={col.name}
                                                                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                                                    />
                                                                    <div className="absolute inset-0 bg-noir/30 group-hover:bg-noir/10 transition-all duration-500" />
                                                                    <span className="absolute top-2 left-2 cinzel text-[8px] tracking-widest text-gold bg-noir/70 px-2 py-0.5">
                                                                        {col.tag}
                                                                    </span>
                                                                </div>
                                                                <p className="font-serif text-sm text-gold-pale group-hover:text-gold transition-colors leading-tight mb-0.5">{col.name}</p>
                                                                <p className="text-[10px] text-warm-gray font-sans">{col.sub}</p>
                                                            </Link>
                                                        ))}
                                                    </div>
                                                    <div className="mt-6 pt-5 border-t border-gold/10 flex justify-between items-center">
                                                        <span className="text-[10px] cinzel tracking-widest text-warm-gray">Renbop Bridal — Est. 2010</span>
                                                        <Link to="/collections/all" className="btn-ghost-light text-[10px]">
                                                            Xem Tất Cả <ArrowRight size={11} />
                                                        </Link>
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                ) : (
                                    <Link
                                        key={item.name}
                                        to={item.path}
                                        className={`text-[10px] font-sans font-semibold tracking-[0.2em] uppercase transition-colors duration-300 ${navTextCls}`}
                                    >
                                        {item.name}
                                    </Link>
                                )
                            )}
                        </nav>

                        {/* Center Logo */}
                        <Link
                            to="/"
                            className="absolute left-1/2 -translate-x-1/2 lg:relative lg:left-auto lg:translate-x-0 select-none flex-shrink-0"
                        >
                            <div className="flex flex-col items-center">
                                <span className="font-display text-xs tracking-[0.5em] uppercase text-gold mb-0.5" style={{ fontFamily: 'Cinzel, serif', fontSize: '0.55rem' }}>
                                    EST. 2010
                                </span>
                                <span className={`font-serif text-xl md:text-2xl tracking-[0.22em] uppercase transition-colors duration-300 ${isScrolled ? 'text-silk' : 'text-white'}`}
                                    style={{ fontFamily: 'EB Garamond, serif', letterSpacing: '0.22em' }}>
                                    RENBOP <em className="not-italic" style={{ color: 'var(--gold)', fontStyle: 'italic' }}>bridal</em>
                                </span>
                            </div>
                        </Link>

                        {/* Desktop Nav — Right */}
                        <nav className="hidden lg:flex items-center gap-9">
                            {navRight.map((item) => (
                                <Link
                                    key={item.name}
                                    to={item.path}
                                    className={`text-[10px] font-sans font-semibold tracking-[0.2em] uppercase transition-colors duration-300 ${navTextCls}`}
                                >
                                    {item.name}
                                </Link>
                            ))}
                        </nav>

                        {/* Icon Group */}
                        <div className={`flex items-center gap-5 transition-colors duration-300 ${isScrolled ? 'text-gold-pale/80' : 'text-white/85'}`}>
                            <button
                                onClick={() => setIsSearchOpen(true)}
                                className="hover:text-gold transition-colors"
                                aria-label="Tìm kiếm"
                            >
                                <Search size={17} strokeWidth={1.6} />
                            </button>
                            <div className="scale-90 hover:text-gold transition-colors cursor-pointer">
                                <UserMenu />
                            </div>
                            <Link to="/cart" aria-label="Giỏ hàng" className="relative hover:text-gold transition-colors">
                                <ShoppingBag size={17} strokeWidth={1.6} />
                                {totalItems > 0 && (
                                    <span className="absolute -top-1.5 -right-1.5 bg-gold text-noir text-[7px] w-3.5 h-3.5 rounded-full flex items-center justify-center font-bold font-sans">
                                        {totalItems}
                                    </span>
                                )}
                            </Link>
                        </div>
                    </div>
                </div>
            </header>

            {/* Search Overlay */}
            <AnimatePresence>
                {isSearchOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[80] bg-noir/95 backdrop-blur-sm flex flex-col items-center justify-center"
                        onClick={(e) => { if (e.target === e.currentTarget) setIsSearchOpen(false); }}
                    >
                        <motion.div
                            initial={{ y: -20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: -20, opacity: 0 }}
                            transition={{ delay: 0.05 }}
                            className="w-full max-w-2xl px-8"
                        >
                            <p className="cinzel text-[10px] tracking-widest text-gold mb-6 text-center">TÌM KIẾM</p>
                            <div className="relative border-b border-gold/30">
                                <input
                                    ref={searchRef}
                                    type="text"
                                    placeholder="Tìm kiếm váy cưới, bộ sưu tập..."
                                    className="w-full bg-transparent text-2xl font-serif text-silk py-4 pr-12 outline-none placeholder:text-warm-gray/50"
                                    style={{ fontFamily: 'EB Garamond, serif' }}
                                />
                                <Search className="absolute right-0 top-1/2 -translate-y-1/2 text-gold" size={20} />
                            </div>
                            <div className="mt-8 flex gap-4 flex-wrap">
                                {['Váy Cưới Đẹp', 'Áo Dài Cô Dâu', 'Luxury Gown', 'Tối Giản'].map(tag => (
                                    <button key={tag} className="text-[10px] cinzel tracking-widest border border-gold/20 text-gold-pale px-4 py-2 hover:border-gold hover:text-gold transition-all">
                                        {tag}
                                    </button>
                                ))}
                            </div>
                        </motion.div>
                        <button
                            onClick={() => setIsSearchOpen(false)}
                            className="absolute top-8 right-8 text-warm-gray hover:text-gold transition-colors"
                        >
                            <X size={24} strokeWidth={1.5} />
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Mobile Drawer */}
            <AnimatePresence>
                {isMobileMenuOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 0.7 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="fixed inset-0 bg-noir z-[60] lg:hidden"
                        />
                        <motion.aside
                            initial={{ x: '-100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '-100%' }}
                            transition={{ type: 'tween', duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                            className="fixed top-0 left-0 bottom-0 w-[300px] bg-forest z-[70] overflow-y-auto lg:hidden flex flex-col"
                        >
                            <div className="flex justify-between items-center px-6 py-5 border-b border-gold/10">
                                <span className="font-serif text-xl text-silk tracking-widest" style={{ fontFamily: 'EB Garamond, serif' }}>
                                    RENBOP <em className="not-italic text-gold italic">bridal</em>
                                </span>
                                <button onClick={() => setIsMobileMenuOpen(false)} className="text-warm-gray hover:text-gold transition-colors">
                                    <X size={22} strokeWidth={1.5} />
                                </button>
                            </div>

                            <nav className="flex-1 px-6 py-8 space-y-7">
                                <Link to="/" className="block font-sans text-sm font-medium text-gold-pale hover:text-gold tracking-wider uppercase transition-colors">
                                    Trang Chủ
                                </Link>

                                <div>
                                    <p className="cinzel text-[9px] tracking-[0.3em] text-gold mb-4">BỘ SƯU TẬP</p>
                                    <div className="space-y-4">
                                        {collections.map((col) => (
                                            <Link
                                                key={col.name}
                                                to={col.path}
                                                className="flex items-center justify-between group"
                                            >
                                                <span className="font-serif text-base text-gold-pale/80 group-hover:text-gold transition-colors" style={{ fontFamily: 'EB Garamond, serif' }}>
                                                    {col.name}
                                                </span>
                                                <span className="text-[10px] text-gold/60 font-sans">{col.sub}</span>
                                            </Link>
                                        ))}
                                    </div>
                                </div>

                                <div className="space-y-5 pt-2">
                                    {navRight.map((item) => (
                                        <Link key={item.name} to={item.path} className="block font-sans text-sm font-medium text-gold-pale hover:text-gold tracking-wider uppercase transition-colors">
                                            {item.name}
                                        </Link>
                                    ))}
                                </div>
                            </nav>

                            <div className="px-6 py-5 border-t border-gold/10">
                                <p className="cinzel text-[9px] tracking-widest text-bark text-center">© 2025 Renbop Bridal</p>
                            </div>
                        </motion.aside>
                    </>
                )}
            </AnimatePresence>
        </>
    );
};

export default Header;
