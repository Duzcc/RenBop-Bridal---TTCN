import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Share2, Facebook, Twitter, Linkedin, Heart, Sparkles } from 'lucide-react';
import { motion, useScroll, useSpring } from 'framer-motion';

const BlogArticle = () => {
    const { slug } = useParams();
    const [liked, setLiked] = useState(false);

    // Reading progress hook
    const { scrollYProgress } = useScroll();
    const scaleX = useSpring(scrollYProgress, {
        stiffness: 100,
        damping: 30,
        restDelta: 0.001
    });

    // Mock article database based on slug
    const articles = {
        'ren-bop-comprehension': {
            title: 'Nghệ Thuật May Đo Váy Cưới Hiện Đại: Bộ Sưu Tập 2026',
            date: '12 Tháng 10, 2025',
            author: 'Đội ngũ Thiết Kế Renbop',
            category: 'BỘ SƯU TẬP',
            image: '/images/a1.webp',
            content: `
                <p class="first-letter:text-5xl first-letter:font-serif first-letter:float-left first-letter:mr-3 first-letter:mt-[-5px] first-letter:text-[var(--gold)] first-letter:font-bold">
                Renbop Bridal luôn hướng tới sự cân bằng tinh tế giữa các giá trị truyền thống tôn nghiêm và ngôn ngữ thiết kế đương đại phóng khoáng. Chúng tôi tin rằng mỗi cô dâu không bị giới hạn bởi một khuôn mẫu hay dáng váy cố định nào, mà vẻ đẹp ấy được định nghĩa bởi sự tự tin và câu chuyện tình yêu độc nhất của riêng nàng.</p>
                
                <p>Đối với Bộ sưu tập cưới 2026 mang tên "Comprehension", các nhà thiết kế của chúng tôi đã đi sâu vào lưu trữ thời trang cao cấp cổ điển, nghiên cứu các kỹ thuật corsetry dựng xương corset của thế kỷ trước để tái định hình cho tương lai. Bạn sẽ tìm thấy những lớp ren Chantilly Pháp mỏng như sương được phủ tinh tế lên cấu trúc corset nâng ngực chuẩn xác, tạo nên một tổng thể vừa lãng mạn bay bổng vừa mang tính kiến trúc sắc sảo.</p>
 
                <blockquote class="my-12 pl-6 border-l-2 border-[var(--gold)] italic text-2xl font-serif text-[var(--forest)]/80 leading-relaxed bg-[var(--mist)] py-4 pr-4 rounded-r-sm">
                    "Chúng tôi muốn tạo nên những chiếc váy cưới mang linh hồn của những món kỷ vật gia truyền ngay từ khoảnh khắc chúng được khoác lên người."
                </blockquote>
 
                <h3 class="font-serif text-2xl text-[var(--forest)] mt-10 mb-4 italic">Triết lý về Chất liệu & Sợi Dệt</h3>
                <p>Chúng tôi đã trực tiếp đến các xưởng dệt lâu đời tại Como, Ý và Lyon, Pháp để tìm kiếm những thước vải hảo hạng nhất. Lụa tơ tằm nguyên bản, vải Mikado đứng dáng và tulle siêu mềm là chất liệu nền tảng cho bộ sưu tập này. Cảm xúc chạm của làn da cô dâu đối với thớ vải cũng quan trọng tương tự như tác động thị giác ban đầu.</p>
 
                <p>Từng viên pha lê Swarovski được khâu tay thủ công tỉ mỉ, từng đóa hoa ren nổi được bố trí có chủ đích. Phương pháp thời trang chậm (Slow-fashion) này đảm bảo rằng mỗi bộ váy cưới ra đời là một kiệt tác thủ công, sẵn sàng đồng hành cùng thế hệ tiếp theo.</p>
 
                <h3 class="font-serif text-2xl text-[var(--forest)] mt-10 mb-4 italic">Kiến tạo Phom dáng Linh hoạt</h3>
                <p>Thời đại của những quy tắc cứng nhắc đã qua. Mùa cưới năm nay, Renbop đề cao tính chuyển đổi linh hoạt. Phần tay áo có thể tháo rời thướt tha, chân váy voan phủ ngoài (overskirt) biến đổi nhanh chóng và cổ áo điều chỉnh được sẽ giúp cô dâu dễ dàng chuyển đổi phong cách từ lúc làm lễ trang nghiêm sang tiệc tối sôi động mà không cần thay nhiều váy.</p>
            `
        },
        'huong-dan-chon-vay-cuoi': {
            title: 'Kiến Tạo Dáng Váy Trong Mơ: Cẩm Nang Về Silhouette',
            date: '28 Tháng 09, 2025',
            author: 'Styling Desk',
            category: 'BÍ QUYẾT CƯỚI',
            image: '/images/a2.webp',
            content: `
                <p class="first-letter:text-5xl first-letter:font-serif first-letter:float-left first-letter:mr-3 first-letter:mt-[-5px] first-letter:text-[var(--gold)] first-letter:font-bold">
                Chọn chiếc váy cưới phù hợp không chỉ là chọn một mẫu mã đẹp mắt, mà là nghệ thuật cân đối tỷ lệ cơ thể và thấu hiểu chất liệu vải. Mỗi dáng váy (silhouette) mang một thông điệp thẩm mỹ và khả năng tôn vinh đường cong cơ thể theo những cách hoàn toàn khác nhau.</p>
                
                <p>Từ dáng váy công chúa (Ballgown) lộng lẫy, váy chữ A (A-Line) thanh lịch vượt thời gian, đến váy đuôi cá (Mermaid) quyến rũ kiêu sa, chúng tôi hướng dẫn bạn cách chọn lựa phom dáng tối ưu nhất dựa trên đặc điểm cơ thể của mình.</p>
                
                <h3 class="font-serif text-2xl text-[var(--forest)] mt-10 mb-4 italic">Bí quyết nằm ở Corset Dựng Phom</h3>
                <p>Tại Renbop, cấu trúc lót bên trong váy cưới được coi là xương sống của mọi thiết kế. Công nghệ may đo 3D kết hợp xếp nếp xếp tay truyền thống giúp thu nhỏ vòng eo một cách tự nhiên từ 3-5cm mà không gây cảm giác khó chịu hay gò bó cho cô dâu trong suốt ngày dài di chuyển.</p>
            `
        },
        'xu-huong-vay-cuoi-2025': {
            title: 'Xu Hướng Váy Cưới: Vẻ Đẹp Thơ Mộng Từ Chất Liệu Tulle',
            date: '15 Tháng 09, 2025',
            author: 'Trend Watch',
            category: 'XU HƯỚNG',
            image: '/images/a3.webp',
            content: `
                <p class="first-letter:text-5xl first-letter:font-serif first-letter:float-left first-letter:mr-3 first-letter:mt-[-5px] first-letter:text-[var(--gold)] first-letter:font-bold">
                Chất liệu Tulle (voan lưới) từ lâu đã là biểu tượng của sự ngọt ngào lãng mạn. Tuy nhiên, trong mùa cưới năm nay, tulle đã quay trở lại với một diện mạo hoàn toàn mới: cá tính, thời thượng và mang tính nghệ thuật sắp đặt cao hơn.</p>
                
                <p>Chúng tôi khai thác các lớp tulle xếp nếp bất đối xứng để tạo nên độ phồng tự nhiên mà không cần đến tùng sắt nặng nề, đem lại trải nghiệm nhẹ nhàng như mây cho cô dâu khi sải bước.</p>
            `
        },
        'bao-quan-vay-cuoi': {
            title: 'Bảo Quản Váy Cưới Haute Couture Đúng Cách Sau Hôn Lễ',
            date: '30 Tháng 08, 2025',
            author: 'Xưởng May Bảo Tồn',
            category: 'CHĂM SÓC VÁY',
            image: '/images/a4.webp',
            content: `
                <p class="first-letter:text-5xl first-letter:font-serif first-letter:float-left first-letter:mr-3 first-letter:mt-[-5px] first-letter:text-[var(--gold)] first-letter:font-bold">
                Một chiếc váy cưới Haute Couture là tác phẩm nghệ thuật vô giá lưu giữ những ký ức thiêng liêng nhất của cuộc đời bạn. Việc chăm sóc và bảo quản váy sau hôn lễ đòi hỏi sự hiểu biết sâu sắc về cấu trúc sợi vải và các hóa chất tẩy rửa chuyên dụng.</p>
                
                <p>Quy trình giặt khô bằng dung môi hữu cơ cao cấp, kết hợp hút chân không bảo quản trong hộp giấy phi axit (acid-free) là chìa khóa vàng giúp duy trì độ sáng bóng của tơ lụa và ngăn chặn sự ố vàng theo thời gian.</p>
            `
        }
    };

    const article = articles[slug] || articles['ren-bop-comprehension'];

    // Safe suggestions (excluding current article)
    const suggestions = Object.entries(articles)
        .filter(([key]) => key !== slug)
        .slice(0, 3)
        .map(([key, data]) => ({
            slug: key,
            ...data
        }));

    return (
        <div className="min-h-screen bg-[var(--mist)] pt-36 pb-24 relative">
            {/* Reading Progress Line */}
            <motion.div
                className="fixed top-0 left-0 right-0 h-1 bg-[var(--gold)] origin-left z-50 shadow-sm"
                style={{ scaleX }}
            />

            <article className="container-luxury max-w-4xl mx-auto relative z-10">
                {/* Back Link */}
                <div className="mb-12">
                    <Link to="/blogs/news" className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[var(--forest)]/50 hover:text-[var(--gold)] transition-colors">
                        <ArrowLeft size={12} /> Trở về Nhật Ký Cưới
                    </Link>
                </div>

                {/* Article Header */}
                <header className="text-center mb-16">
                    <div className="flex items-center justify-center gap-4 text-xs font-bold uppercase tracking-widest text-[var(--gold)] mb-6">
                        <span>{article.category}</span>
                        <span className="w-1.5 h-1.5 bg-[var(--gold)]/40 rounded-full"></span>
                        <span className="text-[var(--forest)]/40 font-semibold">{article.date}</span>
                    </div>
                    <h1 className="font-serif text-3xl md:text-5xl lg:text-6xl text-[var(--forest)] italic leading-tight mb-8">
                        {article.title}
                    </h1>
                    <div className="flex items-center justify-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-[var(--gold)]/10 border border-[var(--gold)]/20 flex items-center justify-center text-xs font-bold text-[var(--gold)] font-serif shadow-inner">
                            RB
                        </div>
                        <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--forest)]/60">Đăng bởi {article.author}</span>
                    </div>
                </header>

                {/* Hero Image */}
                <div className="aspect-[16/9] w-full bg-[var(--silk)] border border-[var(--gold)]/15 p-2 overflow-hidden mb-16 rounded-sm shadow-md">
                    <div className="w-full h-full overflow-hidden rounded-sm">
                        <img
                            src={article.image}
                            alt={article.title}
                            className="w-full h-full object-cover"
                        />
                    </div>
                </div>

                {/* Content Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                    {/* Share Sidebar (Sticky) */}
                    <div className="lg:col-span-1 hidden lg:block">
                        <div className="sticky top-32 flex flex-col gap-6 text-[var(--forest)]/30">
                            <span className="text-[9px] uppercase font-bold tracking-[0.2em] rotate-90 origin-left translate-x-2.5 mb-6 whitespace-nowrap text-[var(--gold)]">CHIA SẺ</span>
                            <button className="hover:text-[var(--gold)] transition-colors"><Facebook size={16} /></button>
                            <button className="hover:text-[var(--gold)] transition-colors"><Twitter size={16} /></button>
                            <button className="hover:text-[var(--gold)] transition-colors"><Linkedin size={16} /></button>
                            <button 
                                onClick={() => setLiked(!liked)} 
                                className={`transition-colors ${liked ? 'text-red-500' : 'hover:text-[var(--gold)]'}`}
                            >
                                <Heart size={16} fill={liked ? 'currentColor' : 'none'} />
                            </button>
                        </div>
                    </div>

                    {/* Main Content */}
                    <div className="lg:col-span-11 lg:pl-6">
                        <div
                            className="prose prose-lg max-w-none prose-headings:font-serif prose-headings:font-normal prose-headings:text-[var(--forest)] prose-headings:italic prose-headings:mt-10 prose-headings:mb-4 prose-p:font-sans prose-p:text-[var(--forest)]/70 prose-p:leading-relaxed prose-p:mb-6 prose-p:text-sm md:prose-p:text-base prose-a:text-[var(--gold)] hover:prose-a:text-[var(--gold-light)]"
                        >
                            <div dangerouslySetInnerHTML={{ __html: article.content }} />
                        </div>

                        {/* Article Footer Tags */}
                        <div className="mt-16 pt-8 border-t border-[var(--gold)]/10 flex flex-wrap justify-between items-center gap-4">
                            <div className="flex gap-2">
                                <span className="text-[10px] font-bold uppercase tracking-widest bg-[var(--silk)] border border-[var(--gold)]/15 px-3.5 py-1 text-[var(--forest)]/50 rounded-sm">Váy Cưới</span>
                                <span className="text-[10px] font-bold uppercase tracking-widest bg-[var(--silk)] border border-[var(--gold)]/15 px-3.5 py-1 text-[var(--forest)]/50 rounded-sm">Xu Hướng Cưới</span>
                            </div>
                            <div className="lg:hidden flex gap-4 text-[var(--forest)]/30">
                                <Share2 size={16} />
                            </div>
                        </div>
                    </div>
                </div>
            </article>

            {/* Read Next Section */}
            <div className="bg-[var(--silk)] py-24 mt-28 border-t border-[var(--gold)]/10">
                <div className="container-luxury">
                    <h3 className="font-serif text-3xl text-center italic mb-16 text-[var(--forest)]">Đọc tiếp nhật ký</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {suggestions.map((item) => (
                            <Link 
                                key={item.slug} 
                                to={`/blogs/news/${item.slug}`} 
                                className="group cursor-pointer block"
                            >
                                <div className="aspect-[4/3] bg-[var(--mist)] border border-[var(--gold)]/15 p-1.5 mb-6 overflow-hidden rounded-sm group-hover:shadow-sm transition-all duration-300">
                                    <div className="w-full h-full overflow-hidden relative rounded-sm">
                                        <img 
                                            src={item.image} 
                                            alt={item.title} 
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-[1.2s] ease-out rounded-sm"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2 px-1">
                                    <span className="text-[9px] font-bold tracking-widest uppercase text-[var(--gold)] block">{item.category}</span>
                                    <h4 className="font-serif text-xl text-[var(--forest)] leading-snug group-hover:text-[var(--gold)] transition-colors italic">{item.title}</h4>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BlogArticle;
