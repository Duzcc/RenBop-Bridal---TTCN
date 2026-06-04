import React, { useState } from 'react';
import { X, Check, SlidersHorizontal } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const FilterSidebar = ({ isOpen, onClose, onApply, currentFilters }) => {
    const [localFilters, setLocalFilters] = useState(currentFilters || {
        categories: [],
        size: [],
        maxPrice: 30000000
    });

    const categories = [
        { id: '2025', label: 'Collection 2025' },
        { id: '2024', label: 'Collection 2024' },
        { id: 'vay-cuoi', label: 'Bridal Gowns' },
        { id: 'ao-dai', label: 'Áo Dài Couture' },
        { id: 'phu-kien', label: 'Accessories' }
    ];

    const sizes = ['XS', 'S', 'M', 'L', 'XL', 'Custom'];

    const handleCategoryChange = (catId) => {
        setLocalFilters(prev => {
            const isSelected = prev.categories.includes(catId);
            return {
                ...prev,
                categories: isSelected
                    ? prev.categories.filter(c => c !== catId)
                    : [...prev.categories, catId]
            };
        });
    };

    const handleSizeChange = (size) => {
        setLocalFilters(prev => {
            const isSelected = prev.size.includes(size);
            return {
                ...prev,
                size: isSelected
                    ? prev.size.filter(s => s !== size)
                    : [...prev.size, size]
            };
        });
    };

    const handleApply = () => {
        onApply(localFilters);
        onClose();
    };

    const handleClear = () => {
        const defaultFilters = { categories: [], size: [], maxPrice: 50000000 };
        setLocalFilters(defaultFilters);
        onApply(defaultFilters);
    };

    const formatPrice = (val) => new Intl.NumberFormat('vi-VN').format(val) + ' ₫';

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 0.65 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-[var(--noir)] z-[60] backdrop-blur-sm"
                    />

                    {/* Drawer */}
                    <motion.div
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'tween', duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                        className="fixed top-0 right-0 bottom-0 w-[400px] max-w-full z-[70] shadow-[−32px_0_80px_rgba(0,0,0,0.4)] flex flex-col"
                        style={{ background: 'var(--silk)', borderLeft: '1px solid rgba(191,160,108,0.15)' }}
                    >
                        {/* Header */}
                        <div className="flex justify-between items-center px-8 py-7"
                            style={{ borderBottom: '1px solid rgba(191,160,108,0.12)' }}>
                            <div className="flex items-center gap-3">
                                <SlidersHorizontal size={16} className="text-[var(--gold)]" />
                                <span className="font-serif text-xl text-[var(--forest)] italic">Bộ Lọc</span>
                            </div>
                            <button
                                onClick={onClose}
                                className="w-9 h-9 flex items-center justify-center text-[var(--forest)]/40 hover:text-[var(--forest)] hover:bg-[var(--gold)]/8 rounded-sm transition-all duration-200"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="flex-grow overflow-y-auto px-8 py-8 space-y-10"
                            style={{ scrollbarWidth: 'thin', scrollbarColor: 'var(--gold) transparent' }}>

                            {/* Categories */}
                            <div>
                                <h3 className="font-sans text-[10px] font-bold uppercase tracking-[0.25em] text-[var(--gold)] mb-6">
                                    Danh Mục
                                </h3>
                                <div className="space-y-4">
                                    {categories.map(cat => (
                                        <label key={cat.id} className="flex items-center group cursor-pointer">
                                            <div className="relative flex items-center">
                                                <input
                                                    type="checkbox"
                                                    checked={localFilters.categories.includes(cat.id)}
                                                    onChange={() => handleCategoryChange(cat.id)}
                                                    className="peer appearance-none w-5 h-5 border border-[var(--forest)]/25 rounded-sm transition-all duration-200"
                                                    style={{
                                                        backgroundColor: localFilters.categories.includes(cat.id) ? 'var(--forest)' : 'transparent',
                                                    }}
                                                />
                                                <Check size={12} className={`absolute inset-0 m-auto text-[var(--gold)] pointer-events-none transition-opacity ${localFilters.categories.includes(cat.id) ? 'opacity-100' : 'opacity-0'}`} />
                                            </div>
                                            <span className="ml-4 font-serif text-[17px] text-[var(--forest)] group-hover:text-[var(--gold)] transition-colors duration-200 leading-snug">
                                                {cat.label}
                                            </span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            {/* Divider */}
                            <div className="h-px bg-[var(--gold)]/10" />

                            {/* Price Slider */}
                            <div>
                                <h3 className="font-sans text-[10px] font-bold uppercase tracking-[0.25em] text-[var(--gold)] mb-6">
                                    Khoảng Giá
                                </h3>
                                <div>
                                    <input
                                        type="range"
                                        min="0"
                                        max="50000000"
                                        step="1000000"
                                        value={localFilters.maxPrice}
                                        onChange={(e) => setLocalFilters({ ...localFilters, maxPrice: parseInt(e.target.value) })}
                                        className="w-full h-[2px] appearance-none cursor-pointer rounded-full"
                                        style={{
                                            background: `linear-gradient(to right, var(--gold) 0%, var(--gold) ${(localFilters.maxPrice / 50000000) * 100}%, rgba(191,160,108,0.2) ${(localFilters.maxPrice / 50000000) * 100}%, rgba(191,160,108,0.2) 100%)`,
                                            accentColor: 'var(--gold)'
                                        }}
                                    />
                                    <div className="flex justify-between mt-5">
                                        <span className="font-sans text-xs text-[var(--forest)]/40">0 ₫</span>
                                        <div className="text-right">
                                            <span className="font-sans text-xs font-bold text-[var(--gold)]">
                                                {formatPrice(localFilters.maxPrice)}
                                            </span>
                                            <p className="font-sans text-[10px] text-[var(--forest)]/30 mt-0.5">tối đa</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Divider */}
                            <div className="h-px bg-[var(--gold)]/10" />

                            {/* Sizes */}
                            <div>
                                <h3 className="font-sans text-[10px] font-bold uppercase tracking-[0.25em] text-[var(--gold)] mb-6">
                                    Kích Thước
                                </h3>
                                <div className="grid grid-cols-3 gap-2.5">
                                    {sizes.map(size => {
                                        const selected = localFilters.size.includes(size);
                                        return (
                                            <button
                                                key={size}
                                                onClick={() => handleSizeChange(size)}
                                                className="py-3 text-sm font-sans tracking-wider transition-all duration-300 rounded-sm"
                                                style={{
                                                    background: selected ? 'var(--forest)' : 'transparent',
                                                    color: selected ? 'var(--gold)' : 'var(--forest)',
                                                    border: `1px solid ${selected ? 'var(--forest)' : 'rgba(191,160,108,0.25)'}`,
                                                    fontWeight: selected ? 600 : 400,
                                                }}
                                            >
                                                {size}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                        {/* Footer Actions */}
                        <div className="px-8 py-6 space-y-3"
                            style={{ borderTop: '1px solid rgba(191,160,108,0.12)', background: 'var(--linen)' }}>
                            <button
                                onClick={handleApply}
                                className="btn-primary w-full py-4 flex items-center justify-center gap-2 text-center"
                            >
                                <span>Xem Kết Quả</span>
                            </button>
                            <button
                                onClick={handleClear}
                                className="w-full py-3 font-sans text-xs text-[var(--forest)]/40 hover:text-[var(--gold)] transition-colors underline underline-offset-4"
                                style={{ textDecorationColor: 'rgba(191,160,108,0.25)' }}
                            >
                                Xóa Tất Cả Bộ Lọc
                            </button>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default FilterSidebar;
