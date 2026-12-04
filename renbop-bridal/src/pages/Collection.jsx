import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import ProductCard from '../components/product/ProductCard';
import FilterSidebar from '../components/product/FilterSidebar';
import { apiClient } from '../utils/apiClient';
import { SlidersHorizontal, ChevronDown, Sparkles, LayoutGrid, AlignJustify, ArrowRight, Heart, Star, Compass } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Lookbook slides for the Luxury Hero Banner
const LOOKBOOK_SLIDES = [
    {
        image: '/images/a19.webp',
        title: 'Haute Couture Bridal',
        quote: 'Nơi giấc mơ kiêu sa dệt từ ren Pháp cao cấp và ngọc trai tinh xảo.',
        collection: 'Signature Collection 2026'
    },
    {
        image: '/images/a20.webp',
        title: 'Minimalist Grace',
        quote: 'Tôn vinh đường nét tự nhiên bằng lụa Satin thượng hạng & phom dáng hoàng gia.',
        collection: 'The Eternal Silk 2026'
    },
    {
        image: '/images/a1-1.webp',
        title: 'Traditional Elegance',
        quote: 'Giao thoa nét đẹp truyền thống và hơi thở thời đại trong từng tà áo dài thêu tay.',
        collection: 'Áo Dài Di Sản Việt'
    }
];

// Real brides images for the bottom gallery
const REAL_BRIDES = [
    {
        image: '/images/a1.webp',
        bride: 'Cô dâu Minh Anh',
        location: 'Khách sạn Park Hyatt Saigon',
        dress: 'Le Jardin Dress'
    },
    {
        image: '/images/a2.webp',
        bride: 'Cô dâu Thảo Vy',
        location: 'InterContinental Danang',
        dress: 'La Rosa Gown'
    },
    {
        image: '/images/a3.webp',
        bride: 'Cô dâu Phương Thảo',
        location: 'JW Marriott Hanoi',
        dress: 'Aria Mermaid'
    },
    {
        image: '/images/a4.webp',
        bride: 'Cô dâu Quỳnh Chi',
        location: 'Amanoi Resort Ninh Thuận',
        dress: 'Elysian Ball Gown'
    }
];

const Collection = () => {
    const { slug } = useParams();
    const navigate = useNavigate();
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    // BUG-11: phân biệt lỗi tải dữ liệu với danh sách rỗng
    const [loadError, setLoadError] = useState(false);
    const [reloadKey, setReloadKey] = useState(0);
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [isSortOpen, setIsSortOpen] = useState(false);
    const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'large'
    const [filters, setFilters] = useState({ categories: [], size: [], maxPrice: 50000000 });
    const [sortOption, setSortOption] = useState('featured');
    
    // Lookbook slider state
    const [currentSlide, setCurrentSlide] = useState(0);

    const decodedSlug = decodeURIComponent(slug || '');
    let minPriceLimit = 0;
    let maxPriceLimit = Infinity;
    let isPriceRange = false;

    if (decodedSlug.includes('1-5tr')) { minPriceLimit = 1000000; maxPriceLimit = 5000000; isPriceRange = true; }
    else if (decodedSlug.includes('5-7tr')) { minPriceLimit = 5000000; maxPriceLimit = 7000000; isPriceRange = true; }
    else if (decodedSlug.includes('8-12tr')) { minPriceLimit = 8000000; maxPriceLimit = 12000000; isPriceRange = true; }
    else if (decodedSlug.includes('12-30tr')) { minPriceLimit = 12000000; maxPriceLimit = 30000000; isPriceRange = true; }

    // Auto rotate slides
    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentSlide(prev => (prev + 1) % LOOKBOOK_SLIDES.length);
        }, 6000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        const fetchProducts = async () => {
            setLoading(true);
            setLoadError(false);
            try {
                const params = new URLSearchParams();
                if (slug && slug !== 'all' && !isPriceRange) {
                    let catSlug = slug;
                    if (slug === 'vay-cuoi' || slug === 'ao-cuoi') catSlug = 'vay-cuoi-cao-cap';
                    if (slug === 'ao-dai') catSlug = 'ao-dai-cuoi';
                    params.append('categorySlug', catSlug);
                }
                if (sortOption === 'price-asc') { params.append('sortBy', 'price'); params.append('sortDir', 'asc'); }
                else if (sortOption === 'price-desc') { params.append('sortBy', 'price'); params.append('sortDir', 'desc'); }
                else if (sortOption === 'newest') { params.append('sortBy', 'createdAt'); params.append('sortDir', 'desc'); }
                else if (sortOption === 'featured') { params.append('featured', 'true'); }
                params.append('size', '200');

                const response = await apiClient(`/products?${params.toString()}`);
                if (response.success && response.data) {
                    let result = response.data.content || [];
                    if (isPriceRange) {
                        result = result.filter(p => {
                            const pPrice = p.salePrice || p.price || p.basePrice || 0;
                            return pPrice >= minPriceLimit && pPrice <= maxPriceLimit;
                        });
                    }
                    if (filters.categories.length > 0) {
                        result = result.filter(p => p.category && filters.categories.includes(p.category.slug));
                    }
                    if (filters.maxPrice < 50000000) {
                        result = result.filter(p => (p.salePrice || p.price || p.basePrice || 0) <= filters.maxPrice);
                    }
                    setFilteredProducts(result);
                }
            } catch (error) {
                console.error('Failed to fetch products:', error);
                setFilteredProducts([]);
                setLoadError(true);
            } finally {
                setLoading(false);
            }
        };
        fetchProducts();
    }, [slug, sortOption, filters, isPriceRange, minPriceLimit, maxPriceLimit, reloadKey]);

    const getTitle = () => {
        if (isPriceRange) {
            const map = {
                '1-5tr': 'Renbop Collection',
                '5-7tr': 'Renroy Collection',
                '8-12tr': 'Royyal Collection',
                '12-30tr': 'Luxury Collection',
            };
            for (const key of Object.keys(map)) {
                if (decodedSlug.includes(key)) return map[key];
            }
        }
        const titles = {
            '2025': 'Collection 2025',
            '2024': 'Collection 2024',
            'vay-cuoi-cao-cap': 'Váy Cưới Cao Cấp',
            'vay-cuoi': 'Váy Cưới Cao Cấp',
            'ao-cuoi': 'Váy Cưới Cao Cấp',
            'ao-dai-cuoi': 'Áo Dài Cưới',
            'ao-dai': 'Áo Dài Cưới',
            'vest-chu-re': 'Vest Chú Rể',
            'phu-kien-cuoi': 'Phụ Kiện Cưới',
            'all': 'Tất Cả Thiết Kế',
        };
        return titles[slug] || 'Bộ Sưu Tập';
    };

    const getSubtitle = () => {
        const subs = {
            'vay-cuoi-cao-cap': 'Từng đường kim mũi chỉ dệt nên kiệt tác tình yêu thuần khiết và kiêu sa.',
            'ao-dai-cuoi': 'Tôn vinh nét duyên dáng di sản trong ngày trọng đại nhất đời người.',
            'vest-chu-re': 'Lịch lãm, sang trọng mang phong thái quý tộc hoàng gia dành riêng cho chú rể.',
            'phu-kien-cuoi': 'Hoàn thiện diện mạo công chúa lộng lẫy bằng những phụ kiện chế tác thủ công tinh xảo.',
            'all': 'Khám phá thế giới Haute Couture lãng mạn đầy kiêu kỳ của Renbop Bridal.',
        };
        return subs[slug] || 'Thiết kế cao cấp — Chăm chút hoàn hảo từng chi tiết nghệ thuật.';
    };

    const sortLabels = {
        featured: 'Nổi bật',
        newest: 'Mới nhất',
        'price-asc': 'Giá tăng dần',
        'price-desc': 'Giá giảm dần',
    };

    // Quick navigation categories tags
    const quickCategories = [
        { label: 'Tất cả', slug: 'all' },
        { label: 'Váy Cưới Cao Cấp', slug: 'vay-cuoi-cao-cap' },
        { label: 'Áo Dài Cưới', slug: 'ao-dai-cuoi' },
        { label: 'Vest Chú Rể', slug: 'vest-chu-re' },
        { label: 'Phụ Kiện Cưới', slug: 'phu-kien-cuoi' }
    ];

    return (
        <div className="min-h-screen bg-[#FAF9F5]">
            {/* Filter Sidebar */}
            <FilterSidebar
                isOpen={isFilterOpen}
                onClose={() => setIsFilterOpen(false)}
                onApply={setFilters}
                currentFilters={filters}
            />

            {/* ── Lookbook Luxury Hero Slider ── */}
            <div className="relative h-[80vh] min-h-[500px] w-full overflow-hidden bg-charcoal">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentSlide}
                        initial={{ opacity: 0, scale: 1.05 }}
                        animate={{ opacity: 0.8, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        transition={{ duration: 1.2, ease: [0.25, 1, 0.5, 1] }}
                        className="absolute inset-0 w-full h-full"
                    >
                        <img
                            src={LOOKBOOK_SLIDES[currentSlide].image}
                            alt={LOOKBOOK_SLIDES[currentSlide].title}
                            className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/20 to-black/70" />
                    </motion.div>
                </AnimatePresence>

                {/* Decorative Champagne Grid Lines */}
                <div className="absolute inset-0 pointer-events-none border-x border-champagne/10 max-w-7xl mx-auto flex justify-between z-10">
                    <div className="w-px h-full bg-champagne/10 hidden md:block" />
                    <div className="w-px h-full bg-champagne/10 hidden md:block" />
                </div>

                {/* Hero Content */}
                <div className="absolute inset-0 flex flex-col justify-end pb-24 z-20">
                    <div className="container-luxury text-center max-w-4xl px-4">
                        <motion.span
                            key={`col-${currentSlide}`}
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, delay: 0.2 }}
                            className="font-sans text-[10px] tracking-[0.3em] font-bold uppercase text-champagne block mb-4"
                        >
                            {LOOKBOOK_SLIDES[currentSlide].collection}
                        </motion.span>

                        <motion.h1
                            key={`title-${currentSlide}`}
                            initial={{ opacity: 0, y: 25 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.9, delay: 0.3 }}
                            className="font-serif text-4xl sm:text-6xl md:text-7xl text-white tracking-tight leading-none mb-6"
                        >
                            {LOOKBOOK_SLIDES[currentSlide].title}
                        </motion.h1>

                        <motion.p
                            key={`quote-${currentSlide}`}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.9, delay: 0.4 }}
                            className="font-serif italic text-base sm:text-lg text-[#FAF9F5]/80 max-w-2xl mx-auto leading-relaxed"
                        >
                            &ldquo;{LOOKBOOK_SLIDES[currentSlide].quote}&rdquo;
                        </motion.p>

                        {/* Slider Indicators */}
                        <div className="flex justify-center gap-3 mt-10">
                            {LOOKBOOK_SLIDES.map((_, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => setCurrentSlide(idx)}
                                    className={`h-[3px] transition-all duration-300 ${idx === currentSlide ? 'w-8 bg-champagne' : 'w-2 bg-white/30'}`}
                                    aria-label={`Go to slide ${idx + 1}`}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* ── Breadcrumb & Category Navigator ── */}
            <div className="border-b border-champagne/10 bg-white/80 backdrop-blur-md sticky top-[72px] z-30 transition-all duration-300">
                <div className="container-luxury py-4 flex flex-col md:flex-row items-center justify-between gap-4">
                    {/* Breadcrumbs */}
                    <nav aria-label="Đường dẫn" className="flex items-center gap-2 font-sans text-[9px] tracking-[0.25em] uppercase text-charcoal/70">
                        <Link to="/" className="hover:text-champagne transition-colors">Trang chủ</Link>
                        <span>/</span>
                        <Link to="/collections/all" className="hover:text-champagne transition-colors">Bộ sưu tập</Link>
                        <span>/</span>
                        <span className="text-champagne font-semibold">{getTitle()}</span>
                    </nav>

                    {/* Quick navigation links */}
                    <div className="flex flex-wrap justify-center gap-2 md:gap-4">
                        {quickCategories.map((cat) => {
                            const isActive = slug === cat.slug || (slug === undefined && cat.slug === 'all');
                            return (
                                <button
                                    key={cat.slug}
                                    onClick={() => navigate(`/collections/${cat.slug}`)}
                                    className={`px-4 py-1.5 font-sans text-[10px] font-bold uppercase tracking-[0.15em] border transition-all duration-300 ${
                                        isActive
                                            ? 'border-champagne bg-champagne text-white shadow-sm'
                                            : 'border-charcoal/10 text-charcoal/60 hover:border-champagne hover:text-champagne bg-transparent'
                                    }`}
                                >
                                    {cat.label}
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* ── Main Layout ── */}
            <div className="container-luxury py-16">
                
                {/* Collection Meta Intro */}
                <div className="text-center max-w-2xl mx-auto mb-16">
                    <span className="inline-flex items-center justify-center gap-2 text-champagne mb-4">
                        <Compass size={20} className="animate-spin-slow" />
                        <span className="w-10 h-px bg-champagne/40" />
                        <span className="font-sans text-[10px] font-bold tracking-[0.25em] uppercase">Renbop Editorial</span>
                        <span className="w-10 h-px bg-champagne/40" />
                    </span>
                    <h2 className="font-serif text-3xl md:text-5xl text-charcoal tracking-tight leading-tight mb-4">
                        {getTitle()}
                    </h2>
                    <p className="font-sans text-sm text-charcoal/75 leading-relaxed">
                        {getSubtitle()}
                    </p>
                </div>

                {/* ── Toolbar ── */}
                <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-12 pb-6 border-b border-charcoal/10">
                    {/* Left: Filter Toggle Button */}
                    <button
                        id="collection-filter-btn"
                        onClick={() => setIsFilterOpen(true)}
                        className="flex items-center gap-3 px-5 py-2.5 border border-charcoal/10 bg-white/50 backdrop-blur-sm font-sans text-[11px] font-bold uppercase tracking-[0.18em] text-charcoal hover:border-champagne hover:text-champagne transition-all duration-300 group shadow-sm"
                    >
                        <SlidersHorizontal size={14} className="group-hover:rotate-90 transition-transform duration-300" />
                        <span>Bộ Lọc Nâng Cao</span>
                    </button>

                    {/* Center: View Layout Modes */}
                    <div className="hidden md:flex items-center gap-1 border border-charcoal/10 bg-white/50 p-1 rounded-sm">
                        <button
                            onClick={() => setViewMode('grid')}
                            className={`p-2 transition-all ${viewMode === 'grid' ? 'bg-charcoal text-[#FAF9F5]' : 'text-charcoal/75 hover:text-charcoal'}`}
                            title="Lưới nhỏ (4 cột)"
                        >
                            <LayoutGrid size={15} />
                        </button>
                        <button
                            onClick={() => setViewMode('large')}
                            className={`p-2 transition-all ${viewMode === 'large' ? 'bg-charcoal text-[#FAF9F5]' : 'text-charcoal/75 hover:text-charcoal'}`}
                            title="Lưới lớn (3 cột)"
                        >
                            <AlignJustify size={15} />
                        </button>
                    </div>

                    {/* Right: Product count & Sort dropdown */}
                    <div className="flex items-center gap-6">
                        <p className="font-sans text-[11px] text-charcoal/75 tracking-wider">
                            {loading ? 'Đang chuẩn bị...' : `Tìm thấy ${filteredProducts.length} tuyệt tác`}
                        </p>

                        {/* Luxury Sort Select */}
                        <div className="relative">
                            <button
                                id="sort-dropdown-btn"
                                onClick={() => setIsSortOpen(v => !v)}
                                className="flex items-center gap-2 px-4 py-2.5 border border-charcoal/10 bg-white/50 font-sans text-[11px] font-bold uppercase tracking-[0.15em] text-charcoal hover:border-champagne hover:text-champagne transition-all duration-300"
                            >
                                <span>Sắp xếp: {sortLabels[sortOption]}</span>
                                <ChevronDown size={13} className={`transition-transform duration-300 ${isSortOpen ? 'rotate-180' : ''}`} />
                            </button>
                            <AnimatePresence>
                                {isSortOpen && (
                                    <motion.div
                                        initial={{ opacity: 0, y: -8 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -8 }}
                                        transition={{ duration: 0.2 }}
                                        className="absolute right-0 top-full mt-2 bg-white/[0.98] backdrop-blur-md border border-champagne/20 shadow-2xl min-w-[200px] z-40 py-1.5"
                                    >
                                        {Object.entries(sortLabels).map(([key, label]) => (
                                            <button
                                                key={key}
                                                onClick={() => { setSortOption(key); setIsSortOpen(false); }}
                                                className={`w-full text-left px-5 py-3 font-sans text-xs tracking-wider transition-colors ${
                                                    sortOption === key
                                                        ? 'bg-champagne/10 text-champagne font-bold border-l-2 border-champagne'
                                                        : 'text-charcoal/60 hover:bg-gray-50 hover:text-charcoal'
                                                }`}
                                            >
                                                {label}
                                            </button>
                                        ))}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                </div>

                {/* ── Product Grid ── */}
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-40 gap-6">
                        <div className="w-12 h-12 border-2 border-champagne border-t-transparent rounded-full animate-spin" />
                        <p className="font-sans text-[10px] text-champagne tracking-[0.25em] uppercase">Đang bày trí bộ sưu tập...</p>
                    </div>
                ) : loadError ? (
                    <div role="alert" className="flex flex-col items-center justify-center py-36 text-center max-w-md mx-auto">
                        <h3 className="font-serif text-2xl text-charcoal italic mb-3">Không thể tải danh sách sản phẩm</h3>
                        <p className="font-sans text-xs text-charcoal/75 mb-8 leading-relaxed">Đã xảy ra lỗi khi kết nối tới máy chủ. Vui lòng thử lại sau ít phút.</p>
                        <button onClick={() => setReloadKey((k) => k + 1)} className="btn-primary px-8 py-3 uppercase tracking-[0.2em] text-[11px] font-bold">Thử lại</button>
                    </div>
                ) : filteredProducts.length > 0 ? (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.6 }}
                        className={`grid gap-x-8 gap-y-16 ${
                            viewMode === 'large'
                                ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                                : 'grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
                        }`}
                    >
                        {filteredProducts.map((product, index) => (
                            <motion.div
                                key={product.id}
                                initial={{ opacity: 0, y: 35 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, margin: '-60px' }}
                                transition={{ duration: 0.7, delay: Math.min(index * 0.05, 0.35), ease: [0.16, 1, 0.3, 1] }}
                            >
                                <ProductCard product={product} />
                            </motion.div>
                        ))}
                    </motion.div>
                ) : (
                    /* Empty state redesigned */
                    <motion.div
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="flex flex-col items-center justify-center py-36 text-center max-w-md mx-auto"
                    >
                        <div className="w-20 h-20 rounded-full bg-champagne/5 border border-champagne/15 flex items-center justify-center mb-6">
                            <Sparkles size={24} className="text-champagne/50" />
                        </div>
                        <span className="font-sans text-[10px] tracking-[0.3em] uppercase text-champagne font-bold mb-3">
                            Không tìm thấy kết quả
                        </span>
                        <h3 className="font-serif text-2xl text-charcoal italic mb-3">
                            Chưa có thiết kế phù hợp
                        </h3>
                        <p className="font-sans text-xs text-charcoal/75 mb-8 leading-relaxed">
                            Chúng tôi hiện chưa có chiếc váy cưới nào phù hợp hoàn toàn với bộ lọc của bạn. Hãy thử thiết lập lại hoặc kết nối trực tiếp với nhà mốt.
                        </p>
                        <button
                            onClick={() => { setFilters({ categories: [], size: [], maxPrice: 50000000 }); setSortOption('featured'); }}
                            className="px-8 py-3 bg-charcoal text-white hover:bg-champagne font-sans text-[10px] font-bold uppercase tracking-[0.2em] transition-all shadow-md"
                        >
                            Khôi Phục Bộ Lọc
                        </button>
                    </motion.div>
                )}

                {/* ── Real Brides' Moments Section ── */}
                <section className="mt-32 pt-24 border-t border-champagne/15">
                    <div className="text-center max-w-xl mx-auto mb-16">
                        <span className="font-sans text-[10px] font-bold tracking-[0.25em] text-champagne uppercase block mb-3">
                            Real Brides' Moments
                        </span>
                        <h2 className="font-serif text-3xl md:text-5xl text-charcoal tracking-tight">
                            Những Nàng Thơ Của Renbop
                        </h2>
                        <p className="font-sans text-xs text-charcoal/75 mt-3 leading-relaxed">
                            Trải nghiệm thực tế lộng lẫy đầy hạnh phúc của các cô dâu trong trang phục váy cưới độc bản được thiết kế và may đo bởi Renbop Bridal.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {REAL_BRIDES.map((b, idx) => (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.6, delay: idx * 0.1 }}
                                className="group relative overflow-hidden bg-charcoal aspect-[3/4]"
                            >
                                <img
                                    src={b.image}
                                    alt={b.bride}
                                    className="w-full h-full object-cover opacity-85 group-hover:scale-105 group-hover:opacity-100 transition-all duration-700 ease-out"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                                
                                <div className="absolute bottom-0 left-0 right-0 p-6 translate-y-6 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-500">
                                    <span className="font-sans text-[9px] tracking-widest text-champagne font-bold block mb-1">
                                        {b.dress}
                                    </span>
                                    <h4 className="font-serif text-base text-white mb-1">
                                        {b.bride}
                                    </h4>
                                    <p className="font-sans text-[10px] text-white/50">
                                        {b.location}
                                    </p>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </section>

                {/* ── Bottom CTA ── */}
                {filteredProducts.length > 0 && (
                    <div className="mt-32 text-center border-t border-champagne/10 pt-20">
                        <span className="font-sans text-[10px] tracking-[0.25em] uppercase text-champagne font-bold mb-4 block">
                            Bạn mong muốn thiết kế may đo độc bản?
                        </span>
                        <h2 className="font-serif text-3xl md:text-5xl text-charcoal mb-4 max-w-xl mx-auto leading-tight">
                            Khởi Đầu Hành Trình May Đo Giấc Mơ Của Riêng Bạn
                        </h2>
                        <p className="font-sans text-xs text-charcoal/75 mb-10 max-w-md mx-auto leading-relaxed">
                            Liên hệ đặt lịch hẹn trực tiếp tại showroom. Các chuyên viên thiết kế của Renbop sẽ đồng hành cùng bạn hiện thực hóa mẫu váy cưới hoàn mỹ nhất.
                        </p>
                        <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
                            <Link
                                to="/pages/about"
                                className="btn-primary inline-flex items-center gap-3 px-8 py-4 font-sans text-[11px] uppercase tracking-widest bg-charcoal text-white hover:bg-champagne transition-all"
                            >
                                <span>Đặt Lịch Thử Váy Ngay</span>
                                <ArrowRight size={14} />
                            </Link>
                            <a
                                href="tel:0900000000"
                                className="px-8 py-4 border border-charcoal/20 font-sans text-[11px] font-bold uppercase tracking-widest text-charcoal hover:border-champagne hover:text-champagne bg-white transition-all"
                            >
                                Hotline: 0900 000 000
                            </a>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Collection;
