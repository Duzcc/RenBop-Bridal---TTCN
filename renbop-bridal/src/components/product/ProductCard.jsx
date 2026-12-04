import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Eye, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

const ProductCard = ({ product }) => {
    const [isHovered, setIsHovered] = useState(false);
    const [isWishlisted, setIsWishlisted] = useState(false);

    const mainImage = product.imageUrls?.length > 0
        ? product.imageUrls[0]
        : '/images/a1.webp';
    const hoverImage = product.imageUrls?.length > 1 ? product.imageUrls[1] : mainImage;

    const displayPrice = product.salePrice || product.price || product.basePrice || 0;
    const originalPrice = product.salePrice ? (product.price || product.basePrice) : null;
    const formatVND = (val) => new Intl.NumberFormat('vi-VN').format(val) + ' ₫';

    return (
        <motion.article
            className="group relative flex flex-col"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        >
            {/* ── Image Container ── */}
            <div className="relative block aspect-[2/3] overflow-hidden bg-[var(--linen)] mb-4 flex-shrink-0 rounded-sm">
                {/* Main image link wrapper */}
                <Link
                    to={`/products/${product.id}`}
                    className="absolute inset-0 w-full h-full z-0 block"
                    aria-label={`Xem chi tiết ${product.name}`}
                >
                    {/* Main image */}
                    <img
                        src={mainImage}
                        alt={product.name}
                        className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-out ${
                            isHovered ? 'opacity-0 scale-[1.04]' : 'opacity-100 scale-100'
                        }`}
                        loading="lazy"
                    />

                    {/* Hover image */}
                    <img
                        src={hoverImage}
                        alt={`${product.name} — góc nhìn khác`}
                        className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-out ${
                            isHovered ? 'opacity-100 scale-100' : 'opacity-0 scale-[1.04]'
                        }`}
                        loading="lazy"
                    />
                </Link>

                {/* Elegant gradient overlay */}
                <div className={`absolute inset-0 bg-gradient-to-t from-[var(--noir)]/50 via-transparent to-transparent pointer-events-none transition-opacity duration-500 z-10 ${isHovered ? 'opacity-100' : 'opacity-0'}`} />

                {/* Gold border flash on hover */}
                <div className={`absolute inset-0 border border-[var(--gold)]/40 pointer-events-none z-20 transition-opacity duration-500 rounded-sm ${isHovered ? 'opacity-100' : 'opacity-0'}`} />

                {/* Badges */}
                <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-20">
                    {product.isNew && (
                        <span className="bg-[var(--silk)]/95 text-[var(--forest)] text-[9px] font-bold tracking-[0.18em] uppercase px-3 py-1.5 shadow-sm backdrop-blur-sm rounded-sm">
                            Mới
                        </span>
                    )}
                    {product.salePrice && (
                        <span className="bg-[var(--gold)] text-[var(--noir)] text-[9px] font-bold tracking-[0.15em] uppercase px-3 py-1.5 shadow-sm rounded-sm">
                            Sale
                        </span>
                    )}
                </div>

                {/* Action icons top-right */}
                <div className={`absolute top-3 right-3 flex flex-col gap-2 z-20 transition-all duration-300 ${isHovered ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-3'}`}>
                    <button
                        id={`wishlist-${product.id}`}
                        onClick={(e) => { e.preventDefault(); e.stopPropagation(); setIsWishlisted(v => !v); }}
                        className={`w-9 h-9 flex items-center justify-center bg-[var(--silk)]/90 backdrop-blur-sm shadow-md transition-all duration-200 rounded-sm ${isWishlisted ? 'text-rose-500 bg-rose-50' : 'text-[var(--forest)]/60 hover:text-[var(--gold)]'}`}
                        title="Yêu thích"
                        aria-label="Thêm vào yêu thích"
                    >
                        <Heart size={14} fill={isWishlisted ? 'currentColor' : 'none'} />
                    </button>
                    <Link
                        to={`/products/${product.id}`}
                        className="w-9 h-9 flex items-center justify-center bg-[var(--silk)]/90 backdrop-blur-sm shadow-md text-[var(--forest)]/60 hover:text-[var(--gold)] transition-colors duration-200 rounded-sm"
                        title="Xem nhanh"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <Eye size={14} />
                    </Link>
                </div>

                {/* Slide-up CTA */}
                <div className={`absolute bottom-0 left-0 right-0 z-20 transition-transform duration-500 ease-out ${isHovered ? 'translate-y-0' : 'translate-y-full'}`}>
                    <Link
                        to={`/products/${product.id}`}
                        className="block w-full py-3.5 bg-[var(--silk)]/96 backdrop-blur-md text-[var(--forest)] text-[10px] font-bold uppercase tracking-[0.22em] text-center hover:bg-[var(--gold)] hover:text-[var(--noir)] transition-all duration-300 shadow-[0_-4px_20px_rgba(0,0,0,0.12)] rounded-b-sm"
                    >
                        Khám Phá Thiết Kế
                    </Link>
                </div>
            </div>

            {/* ── Product Info ── */}
            <div className="text-center px-1">
                <Link to={`/products/${product.id}`}>
                    <h3 className="font-serif text-[15px] text-[var(--forest)] leading-snug group-hover:text-[var(--gold)] transition-colors duration-300 line-clamp-2">
                        {product.name}
                    </h3>
                </Link>

                {product.category?.name && (
                    <p className="font-sans text-[10px] text-[var(--forest)]/35 tracking-[0.18em] uppercase mt-1.5">
                        {product.category.name}
                    </p>
                )}

                <div className="mt-2.5 flex items-center justify-center gap-2.5">
                    <span className="font-sans text-sm text-[var(--gold-ink)] font-semibold tracking-wide">
                        {formatVND(displayPrice)}
                    </span>
                    {originalPrice && (
                        <span className="font-sans text-xs text-[var(--forest)]/30 line-through">
                            {formatVND(originalPrice)}
                        </span>
                    )}
                </div>

                {/* Service badges */}
                <div className={`mt-3 flex justify-center gap-1.5 transition-all duration-300 ${isHovered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-1'}`}>
                    {['Thuê', 'Mua', 'May Đo'].map(s => (
                        <span key={s} className="text-[9px] font-sans font-semibold tracking-wider text-[var(--gold)]/70 border border-[var(--gold)]/25 px-2 py-0.5 rounded-sm">
                            {s}
                        </span>
                    ))}
                </div>
            </div>
        </motion.article>
    );
};

export default ProductCard;
