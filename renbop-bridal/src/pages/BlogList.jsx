import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, User, Mail } from 'lucide-react';
import { motion } from 'framer-motion';

const BlogList = () => {
    // Mock blog posts with premium, working Unsplash wedding images
    const blogPosts = [
        {
            id: 1,
            title: 'Nghệ Thuật May Đo Váy Cưới Hiện Đại: Bộ Sưu Tập 2026',
            excerpt: 'Khám phá sự cân bằng hoàn hảo giữa kỹ thuật corsetry cổ điển và xu hướng tối giản đương đại trong bộ sưu tập mới nhất.',
            date: '12 Tháng 10, 2025',
            author: 'Ban Biên Tập Renbop',
            image: '/images/a1.webp',
            slug: 'ren-bop-comprehension',
            featured: true,
            category: 'BỘ SƯU TẬP'
        },
        {
            id: 2,
            title: 'Kiến Tạo Dáng Váy Trong Mơ: Cẩm Nang Về Silhouette',
            excerpt: 'Hướng dẫn chi tiết giúp các cô dâu hiểu rõ về độ rủ của chất liệu lụa Pháp và cấu trúc dựng phom phù hợp với từng vóc dáng.',
            date: '28 Tháng 09, 2025',
            author: 'Styling Desk',
            category: 'BÍ QUYẾT CƯỚI',
            image: '/images/a2.webp',
            slug: 'huong-dan-chon-vay-cuoi'
        },
        {
            id: 3,
            title: 'Xu Hướng Váy Cưới: Vẻ Đẹp Thơ Mộng Từ Chất Liệu Tulle',
            excerpt: 'Lý giải vì sao chất liệu voan lưới tulle mềm mại mang phong cách hoàng gia đang thống trị các sàn diễn mùa cưới năm nay.',
            date: '15 Tháng 09, 2025',
            author: 'Trend Watch',
            category: 'XU HƯỚNG',
            image: '/images/a3.webp',
            slug: 'xu-huong-vay-cuoi-2025'
        },
        {
            id: 4,
            title: 'Bảo Quản Váy Cưới Haute Couture Đúng Cách Sau Hôn Lễ',
            excerpt: 'Lời khuyên từ các chuyên gia phục chế may mặc về quy trình giặt khô chuyên sâu và cách bảo lưu sợi vải lụa tơ tằm nguyên bản.',
            date: '30 Tháng 08, 2025',
            author: 'Xưởng May Bảo Tồn',
            category: 'CHĂM SÓC VÁY',
            image: '/images/a4.webp',
            slug: 'bao-quan-vay-cuoi'
        },
    ];

    const featuredPost = blogPosts.find(post => post.featured);
    const regularPosts = blogPosts.filter(post => !post.featured);

    return (
        <div className="min-h-screen bg-[var(--mist)] pt-36 pb-24 relative overflow-hidden">
            {/* Soft decorative background circles */}
            <div className="absolute top-[20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-[var(--gold)]/3 blur-[120px] pointer-events-none" />
            <div className="absolute bottom-[20%] right-[-10%] w-[600px] h-[600px] rounded-full bg-[var(--gold)]/3 blur-[120px] pointer-events-none" />

            <div className="container-luxury relative z-10">
                {/* Header */}
                <div className="text-center mb-24">
                    <span className="font-sans text-xs font-bold tracking-[0.3em] text-[var(--gold)] uppercase mb-4 block">
                        THE RENBOP JOURNAL
                    </span>
                    <h1 className="font-serif text-5xl md:text-7xl text-[var(--forest)] italic">Nhật Ký Cưới</h1>
                    <p className="font-sans text-xs text-[var(--forest)]/40 tracking-widest uppercase mt-4">Cảm hứng nghệ thuật & Cẩm nang thiết kế dành riêng cho bạn</p>
                    <div className="w-16 h-px bg-[var(--gold)]/30 mx-auto mt-8" />
                </div>

                {/* Featured Post */}
                {featuredPost && (
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                        className="mb-32 group"
                    >
                        <Link to={`/blogs/news/${featuredPost.slug}`} className="block">
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                                <div className="lg:col-span-8 overflow-hidden rounded-sm border border-[var(--gold)]/15 p-2 bg-[var(--silk)] shadow-sm">
                                    <div className="aspect-[16/9] overflow-hidden relative rounded-sm">
                                        <div className="absolute inset-0 bg-[var(--noir)]/5 group-hover:bg-transparent transition-colors duration-500 z-10" />
                                        <img
                                            src={featuredPost.image}
                                            alt={featuredPost.title}
                                            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-[1.5s] ease-out rounded-sm"
                                        />
                                    </div>
                                </div>
                                <div className="lg:col-span-4 space-y-6 lg:pl-4">
                                    <div className="flex items-center gap-3 text-[10px] font-bold uppercase tracking-widest text-[var(--gold)]">
                                        <span>{featuredPost.category}</span>
                                        <span className="w-6 h-px bg-[var(--gold)]/30"></span>
                                        <span className="text-[var(--forest)]/40">{featuredPost.date}</span>
                                    </div>
                                    <h2 className="font-serif text-3xl md:text-4xl text-[var(--forest)] leading-tight group-hover:text-[var(--gold)] transition-colors duration-300 italic">
                                        {featuredPost.title}
                                    </h2>
                                    <p className="font-sans text-[var(--forest)]/60 leading-relaxed text-sm">
                                        {featuredPost.excerpt}
                                    </p>
                                    <div className="inline-flex items-center gap-2 font-sans text-xs font-bold uppercase tracking-widest text-[var(--forest)] border-b border-[var(--forest)]/25 pb-1 mt-4 group-hover:gap-4 group-hover:text-[var(--gold)] group-hover:border-[var(--gold)] transition-all duration-300">
                                        <span>Đọc Bài Viết</span>
                                        <ArrowRight size={12} className="text-[var(--gold)]" />
                                    </div>
                                </div>
                            </div>
                        </Link>
                    </motion.div>
                )}

                {/* Regular Posts Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-20">
                    {regularPosts.map((post, index) => (
                        <motion.div
                            key={post.id}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6, delay: index * 0.1 }}
                        >
                            <Link to={`/blogs/news/${post.slug}`} className="group block h-full flex flex-col">
                                <div className="aspect-[3/4] bg-[var(--silk)] border border-[var(--gold)]/15 p-2 mb-6 overflow-hidden rounded-sm relative shadow-sm">
                                    <div className="absolute top-4 left-4 z-20 bg-[var(--silk)] border border-[var(--gold)]/25 px-3 py-1 text-[9px] font-bold uppercase tracking-widest text-[var(--forest)]">
                                        {post.category}
                                    </div>
                                    <div className="w-full h-full overflow-hidden relative rounded-sm">
                                        <img
                                            src={post.image}
                                            alt={post.title}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-[1.2s] ease-out rounded-sm"
                                        />
                                        <div className="absolute inset-0 bg-[var(--noir)]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                                    </div>
                                </div>
                                <div className="flex-grow flex flex-col px-2">
                                    <div className="flex items-center gap-3 text-[10px] text-[var(--forest)]/40 mb-3 uppercase tracking-widest font-semibold">
                                        <span>{post.date}</span>
                                        <span>•</span>
                                        <span>By {post.author}</span>
                                    </div>
                                    <h3 className="font-serif text-2xl text-[var(--forest)] mb-3 leading-snug group-hover:text-[var(--gold)] transition-colors duration-300">
                                        {post.title}
                                    </h3>
                                    <p className="font-sans text-sm text-[var(--forest)]/50 leading-relaxed mb-6 line-clamp-3 flex-grow">
                                        {post.excerpt}
                                    </p>
                                    <span className="inline-block border-b border-[var(--forest)]/10 pb-1 text-xs font-bold uppercase tracking-widest text-[var(--forest)] group-hover:border-[var(--gold)] group-hover:text-[var(--gold)] transition-all self-start">
                                        Chi Tiết bài viết →
                                    </span>
                                </div>
                            </Link>
                        </motion.div>
                    ))}
                </div>

                {/* Newsletter Box */}
                <motion.div 
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8 }}
                    className="mt-32 py-20 px-8 border border-[var(--gold)]/20 bg-[var(--silk)] rounded-sm max-w-4xl mx-auto text-center shadow-[0_24px_60px_rgba(13,31,26,0.02)] relative overflow-hidden"
                >
                    <div className="absolute -top-10 -right-10 w-40 h-40 bg-[var(--gold)]/5 rounded-full pointer-events-none" />
                    <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-[var(--gold)]/5 rounded-full pointer-events-none" />

                    <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[var(--mist)] border border-[var(--gold)]/20 p-2.5 rounded-full shadow-sm">
                        <Mail className="text-[var(--gold)]" size={24} strokeWidth={1} />
                    </div>
                    
                    <h3 className="font-serif text-3xl text-[var(--forest)] italic mb-4 mt-4">Đăng ký nhận tin độc quyền</h3>
                    <p className="text-sm text-[var(--forest)]/50 mb-8 max-w-md mx-auto leading-relaxed">
                        Nhận thông tin cập nhật về các bộ sưu tập mới, lịch hẹn ưu tiên và các xu hướng váy cưới Haute Couture sớm nhất.
                    </p>
                    <form onSubmit={(e) => e.preventDefault()} className="max-w-md mx-auto flex flex-col sm:flex-row gap-3">
                        <input
                            type="email"
                            placeholder="Địa chỉ email của bạn"
                            required
                            className="flex-grow bg-white border border-[var(--gold)]/20 px-5 py-3.5 text-sm focus:outline-none focus:border-[var(--gold)] rounded-sm font-sans placeholder-[var(--forest)]/30 text-[var(--forest)] focus:bg-[var(--gold)]/5 transition-colors"
                        />
                        <button className="btn-primary py-3.5 px-8 text-xs font-bold uppercase tracking-widest">
                            <span>Đăng ký</span>
                        </button>
                    </form>
                </motion.div>
            </div>
        </div>
    );
};

export default BlogList;
