package com.renbobridal.config;

import com.renbobridal.module.auth.entity.User;
import com.renbobridal.module.auth.repository.UserRepository;
import com.renbobridal.module.category.entity.Category;
import com.renbobridal.module.category.repository.CategoryRepository;
import com.renbobridal.module.product.entity.Product;
import com.renbobridal.module.product.entity.ProductItem;
import com.renbobridal.module.product.repository.ProductItemRepository;
import com.renbobridal.module.product.repository.ProductRepository;
import com.renbobridal.module.order.entity.Order;
import com.renbobridal.module.order.entity.OrderItem;
import com.renbobridal.module.order.repository.OrderRepository;
import com.renbobridal.module.payment.entity.Payment;
import com.renbobridal.module.payment.repository.PaymentRepository;
import com.renbobridal.module.auth.entity.CustomerMeasurement;
import com.renbobridal.module.order.entity.TailoringOrder;
import com.renbobridal.module.order.entity.FittingSession;
import jakarta.persistence.EntityManager;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.cache.CacheManager;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;

@Component
@Slf4j
public class DatabaseSeeder implements CommandLineRunner {

    private static final ZoneId VN_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");

    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final ProductItemRepository productItemRepository;
    private final OrderRepository orderRepository;
    private final PaymentRepository paymentRepository;
    private final PasswordEncoder passwordEncoder;
    private final EntityManager em;
    private final CacheManager cacheManager;

    public DatabaseSeeder(UserRepository userRepository,
                          CategoryRepository categoryRepository,
                          ProductRepository productRepository,
                          ProductItemRepository productItemRepository,
                          OrderRepository orderRepository,
                          PaymentRepository paymentRepository,
                          PasswordEncoder passwordEncoder,
                          EntityManager em,
                          CacheManager cacheManager) {
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
        this.productItemRepository = productItemRepository;
        this.orderRepository = orderRepository;
        this.paymentRepository = paymentRepository;
        this.passwordEncoder = passwordEncoder;
        this.em = em;
        this.cacheManager = cacheManager;
    }

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        // 1. Kiểm tra xem seeder đã từng chạy thành công hay chưa
        if (userRepository.findByEmail("seed_completed@renbop.com").isPresent()) {
            log.info("[SEEDER] Dữ liệu đã được seed theo cấu hình mới. Bỏ qua seeding.");
            return;
        }

        log.info("[SEEDER] Phát hiện cấu hình mới hoặc DB trống. Bắt đầu dọn dẹp dữ liệu cũ...");

        // Clear all caches to avoid stale seeded data mismatch
        if (cacheManager != null) {
            cacheManager.getCacheNames().forEach(cacheName -> {
                var cache = cacheManager.getCache(cacheName);
                if (cache != null) {
                    cache.clear();
                    log.info("[SEEDER] Cleared cache: {}", cacheName);
                }
            });
        }

        // 2. Dọn dẹp dữ liệu cũ
        em.createNativeQuery("TRUNCATE TABLE payments CASCADE").executeUpdate();
        em.createNativeQuery("TRUNCATE TABLE fitting_sessions CASCADE").executeUpdate();
        em.createNativeQuery("TRUNCATE TABLE tailoring_orders CASCADE").executeUpdate();
        em.createNativeQuery("TRUNCATE TABLE customer_measurements CASCADE").executeUpdate();
        em.createNativeQuery("TRUNCATE TABLE order_items CASCADE").executeUpdate();
        em.createNativeQuery("TRUNCATE TABLE orders CASCADE").executeUpdate();
        em.createNativeQuery("TRUNCATE TABLE product_items CASCADE").executeUpdate();
        em.createNativeQuery("TRUNCATE TABLE products CASCADE").executeUpdate();
        em.createNativeQuery("TRUNCATE TABLE categories CASCADE").executeUpdate();
        
        // Xóa người dùng giả lập cũ
        em.createNativeQuery("DELETE FROM users WHERE email LIKE 'vip.khachhang%' OR email LIKE '%@renbo.vn' OR email LIKE '%@rbridal.vn' OR email = 'seed_completed@renbop.com'").executeUpdate();
        
        log.info("[SEEDER] Dọn dẹp hoàn tất. Bắt đầu sinh dữ liệu mới...");
        Random rand = new Random();

        // ══ 3. Tạo 5 nhân viên cố định ──────────────────────────────────
        User staff1 = findOrCreateStaff("tranvanduc@renbo.vn",   "Trần Văn Đức");
        User staff2 = findOrCreateStaff("dinhtuan.dung@renbo.vn","Đinh Tuấn Dũng");
        User staff3 = findOrCreateStaff("nguyentramy@renbo.vn",  "Nguyễn Thị Trà My");
        User staff4 = findOrCreateStaff("phamtuananh@renbo.vn",  "Phạm Tuấn Anh");
        User staff5 = findOrCreateStaff("dothanhphuong@renbo.vn","Đỗ Thị Thanh Phương");
        List<User> staffList = List.of(staff1, staff2, staff3, staff4, staff5);
        log.info("[SEEDER] Khởi tạo 5 nhân viên cố định thành công.");

        // ══ 4. Tạo 15 khách hàng giả lập mới ─────────────────────────
        List<User> customers = new ArrayList<>();
        String[] firstNames = {"Nguyễn", "Trần", "Phạm", "Lê", "Hoàng", "Phan", "Vũ", "Đặng", "Bùi", "Đỗ"};
        String[] middleNames = {"Thị", "Văn", "Đăng", "Minh", "Hồng", "Kim", "Quang", "Xuân", "Ngọc", "Bảo"};
        String[] lastNames = {"Anh", "Vy", "Trang", "Hương", "Hà", "Linh", "Dương", "Trâm", "Chi", "Nhi", "Khánh", "Duy", "Sơn", "Hải", "Phong"};
        
        for (int i = 1; i <= 15; i++) {
            String fullName = firstNames[rand.nextInt(firstNames.length)] + " " +
                             middleNames[rand.nextInt(middleNames.length)] + " " +
                             lastNames[rand.nextInt(lastNames.length)];
            User customer = User.builder()
                    .email("customer" + i + "@rbridal.vn")
                    .password(passwordEncoder.encode("123456"))
                    .fullName(fullName)
                    .phone("09" + String.format("%08d", rand.nextInt(100000000)))
                    .role(User.Role.CUSTOMER)
                    .isVerified(true) // BUG-03: tài khoản do hệ thống tạo đã xác thực sẵn
                    .build();
            customers.add(userRepository.save(customer));
        }
        log.info("[SEEDER] Khởi tạo 15 khách hàng giả lập thành công.");

        // BUG-03: tài khoản quản trị mà README công bố (admin@renbop.com / Admin2026!), đã xác thực, 2FA theo BR06
        if (userRepository.findByEmail("admin@renbop.com").isEmpty()) {
            userRepository.save(User.builder()
                    .email("admin@renbop.com")
                    .password(passwordEncoder.encode("Admin2026!"))
                    .fullName("Quản Trị Viên")
                    .phone("0901000001")
                    .role(User.Role.ADMIN)
                    .isVerified(true)
                    .build());
            log.info("[SEEDER] Đã tạo tài khoản quản trị admin@renbop.com.");
        }

        // ══ 5. Tạo 5 danh mục sản phẩm cố định ─────────────────────
        Category catVayCuoi   = findOrCreateCategory("Váy Cưới",           "vay-cuoi",          "Bộ sưu tập váy cưới cao cấp nhập khẩu");
        Category catAoDaiCuoi = findOrCreateCategory("Áo Dài Cưới",        "ao-dai-cuoi",       "Áo dài cưới truyền thống & cách tân lụa tơ tằm");
        Category catAoDaiTt   = findOrCreateCategory("Áo Dài Truyền Thống","ao-dai-truyen-thong","Áo dài truyền thống Việt Nam");
        Category catDamDaHoi  = findOrCreateCategory("Đầm Dạ Hội",         "dam-da-hoi",        "Đầm dạ hội cao cấp & dạ tiệc");
        Category catVest      = findOrCreateCategory("Vest Nam",            "vest-nam",          "Vest nam & suit cao cấp nhập khẩu Italy");
        log.info("[SEEDER] Khởi tạo 5 danh mục cố định thành công.");

        // ══ 6. Tạo chính xác 20 sản phẩm đại diện ─────────────────────────
        List<Product> allProducts = new ArrayList<>();
        // Váy Cưới (15 váy)
        allProducts.add(createProduct(catVayCuoi, "The Royal Crystal Gown", "royal-crystal-gown", "Váy cưới đính đá pha lê hoàng gia.", new BigDecimal("85000000.00"), new BigDecimal("80000000.00"), makeImageUrls("/images/a1.webp")));
        allProducts.add(createProduct(catVayCuoi, "Princess A-Line Dream", "princess-aline-dream", "Váy xòe bồng công chúa lộng lẫy.", new BigDecimal("45000000.00"), null, makeImageUrls("/images/a4.webp")));
        allProducts.add(createProduct(catVayCuoi, "Off-shoulder Mermaid Gown", "off-shoulder-mermaid", "Váy cưới dáng đuôi cá quyến rũ trễ vai.", new BigDecimal("11500000.00"), new BigDecimal("10800000.00"), makeImageUrls("/images/a6.webp")));
        allProducts.add(createProduct(catVayCuoi, "Minimalist Satin Dress", "minimalist-satin-dress", "Váy cưới dáng suông phong cách tối giản.", new BigDecimal("6800000.00"), new BigDecimal("6000000.00"), makeImageUrls("/images/a8.webp")));
        allProducts.add(createProduct(catVayCuoi, "French Lace Princess Gown", "french-lace-princess", "Váy công chúa phối ren Pháp thủ công.", new BigDecimal("24000000.00"), new BigDecimal("22000000.00"), makeImageUrls("/images/a10.webp")));
        allProducts.add(createProduct(catVayCuoi, "Graceful Lace Mermaid", "graceful-lace-mermaid", "Váy đuôi cá phối ren thêu tay tinh tế.", new BigDecimal("32000000.00"), new BigDecimal("29000000.00"), makeImageUrls("/images/a11.webp", "/images/a1-1.webp")));
        allProducts.add(createProduct(catVayCuoi, "Vintage A-Line Silhouette", "vintage-aline-silhouette", "Váy cưới dáng chữ A phong cách cổ điển thập niên 90.", new BigDecimal("18000000.00"), null, makeImageUrls("/images/a3.webp", "/images/a1-2.webp")));
        allProducts.add(createProduct(catVayCuoi, "Luxury Beaded Ball Gown", "luxury-beaded-ball-gown", "Váy cưới bồng công chúa đính đá quý xa hoa.", new BigDecimal("120000000.00"), new BigDecimal("110000000.00"), makeImageUrls("/images/a5.webp", "/images/a5.jpeg")));
        allProducts.add(createProduct(catVayCuoi, "Boho Chic Chiffon Dress", "boho-chic-chiffon", "Váy cưới phong cách Bohemian nhẹ nhàng bay bổng.", new BigDecimal("8500000.00"), null, makeImageUrls("/images/a7.webp", "/images/a9.webp")));
        allProducts.add(createProduct(catVayCuoi, "Gothic Black Rose Gown", "gothic-black-rose", "Váy cưới dạ tiệc tone đen huyền bí thêu hoa hồng.", new BigDecimal("25000000.00"), new BigDecimal("22500000.00"), makeImageUrls("/images/a16.webp", "/images/a18.webp")));
        allProducts.add(createProduct(catVayCuoi, "Romantic Tulle Off-Shoulder", "romantic-tulle-off-shoulder", "Váy cưới trễ vai bồng bềnh xếp ly voan hàn.", new BigDecimal("15500000.00"), new BigDecimal("14000000.00"), makeImageUrls("/images/a9.webp", "/images/a10.webp")));
        allProducts.add(createProduct(catVayCuoi, "Ethereal Silk Sheath Dress", "ethereal-silk-sheath", "Váy cưới lụa tơ tằm dáng suông bay bổng thanh thoát.", new BigDecimal("28000000.00"), null, makeImageUrls("/images/a20.webp", "/images/a1.webp")));
        allProducts.add(createProduct(catVayCuoi, "Glamorous Halter Neck Gown", "glamorous-halter-neck", "Váy cưới cổ yếm đính cườm lộng lẫy cuốn hút.", new BigDecimal("19000000.00"), new BigDecimal("17500000.00"), makeImageUrls("/images/a11.webp", "/images/a13.webp")));
        allProducts.add(createProduct(catVayCuoi, "Sweetheart Corset Ball Gown", "sweetheart-corset-gown", "Váy cưới công chúa cúp ngực trái tim thắt eo corset tôn dáng.", new BigDecimal("42000000.00"), null, makeImageUrls("/images/a15.webp", "/images/a17.webp")));
        allProducts.add(createProduct(catVayCuoi, "Modern Short Wedding Dress", "modern-short-wedding-dress", "Váy cưới ngắn trẻ trung năng động cho tiệc ngoài trời.", new BigDecimal("7200000.00"), new BigDecimal("6500000.00"), makeImageUrls("/images/a19.webp", "/images/a20.webp")));

        // Áo Dài Cưới (10 áo)
        allProducts.add(createProduct(catAoDaiCuoi, "Áo Dài Cưới Gấm Đỏ Trơn", "ao-dai-cuoi-gam-do", "Áo dài gấm dệt hoạ tiết hoa chìm cho cô dâu.", new BigDecimal("5500000.00"), null, makeImageUrls("/images/a13.webp")));
        allProducts.add(createProduct(catAoDaiCuoi, "Áo Dài Cưới Tơ Sen Thêu Hoa", "ao-dai-cuoi-to-sen", "Áo dài may từ sợi tơ sen thân thiện môi trường.", new BigDecimal("9500000.00"), null, makeImageUrls("/images/a15.webp")));
        allProducts.add(createProduct(catAoDaiCuoi, "Áo Dài Lụa Cung Đình", "ao-dai-lua-cung-dinh", "Áo dài lụa tơ tằm thêu tay hoàng gia.", new BigDecimal("15000000.00"), null, makeImageUrls("/images/a17.webp")));
        allProducts.add(createProduct(catAoDaiCuoi, "Áo Dài Cưới Hỷ Cát Cát", "ao-dai-hy-cat-cat", "Áo dài đôi tân nương cát tường như ý.", new BigDecimal("12000000.00"), null, makeImageUrls("/images/a2.webp")));
        allProducts.add(createProduct(catAoDaiCuoi, "Áo Dài Cưới Song Hỷ Lâm Môn", "ao-dai-cuoi-song-hy", "Áo dài cưới thêu đôi chim hỷ tước cát tường.", new BigDecimal("8500000.00"), null, makeImageUrls("/images/a2.webp", "/images/a3.webp")));
        allProducts.add(createProduct(catAoDaiCuoi, "Áo Dài Cưới Phượng Hoàng Lửa", "ao-dai-cuoi-phuong-hoang", "Áo dài thêu phượng hoàng đỏ thắm tỉ mỉ đính kim sa.", new BigDecimal("16800000.00"), new BigDecimal("15000000.00"), makeImageUrls("/images/a5.webp", "/images/a6.webp")));
        allProducts.add(createProduct(catAoDaiCuoi, "Áo Dài Cưới Bạch Liên Hoa", "ao-dai-cuoi-bach-lien", "Áo dài cưới trắng thêu hoa sen tơ tằm thanh nhã.", new BigDecimal("9800000.00"), null, makeImageUrls("/images/a1-1.webp", "/images/a1-2.webp")));
        allProducts.add(createProduct(catAoDaiCuoi, "Áo Dài Cưới Gấm Hoàng Gia", "ao-dai-cuoi-gam-hoang-gia", "Áo dài gấm dệt hoạ tiết song hỷ sang trọng.", new BigDecimal("11000000.00"), new BigDecimal("9900000.00"), makeImageUrls("/images/a13.webp", "/images/a14.webp")));
        allProducts.add(createProduct(catAoDaiCuoi, "Áo Dài Cưới Nhung Đỏ Cổ Điển", "ao-dai-cuoi-nhung-do", "Áo dài nhung đỏ thắm đính ngọc trai quanh cổ.", new BigDecimal("7800000.00"), null, makeImageUrls("/images/a15.webp", "/images/a16.webp")));
        allProducts.add(createProduct(catAoDaiCuoi, "Áo Dài Cưới Nhật Bình Cách Tân", "ao-dai-nhat-binh-canh-tan", "Áo dài nhật bình phối tơ organza hiện đại độc đáo.", new BigDecimal("14500000.00"), new BigDecimal("13500000.00"), makeImageUrls("/images/a17.webp", "/images/a18.webp")));

        // Áo Dài Truyền Thống (10 áo)
        allProducts.add(createProduct(catAoDaiTt, "Áo Dài Truyền Thống Lụa Mộc", "ao-dai-tt-lua-moc", "Áo dài truyền thống chất lụa mộc mạc, thanh lịch.", new BigDecimal("3200000.00"), null, makeImageUrls("/images/a19.webp")));
        allProducts.add(createProduct(catAoDaiTt, "Áo Dài Phượng Bào Hoàng Gia", "ao-dai-phuong-bao", "Áo dài thêu phượng bào nhung đỏ.", new BigDecimal("18500000.00"), null, makeImageUrls("/images/a1-1.webp")));
        allProducts.add(createProduct(catAoDaiTt, "Áo Dài Hoàng Cung Dát Vàng", "ao-dai-dat-vang", "Áo dài thêu tay chỉ dát vàng 24K thủ công.", new BigDecimal("32000000.00"), null, makeImageUrls("/images/a2.webp")));
        allProducts.add(createProduct(catAoDaiTt, "Áo Dài Gấm Tơ Tằm Cổ Điển", "ao-dai-gam-to-tam", "Áo dài dáng xưa chất liệu gấm tơ tằm thượng hạng.", new BigDecimal("7500000.00"), null, makeImageUrls("/images/a3.webp")));
        allProducts.add(createProduct(catAoDaiTt, "Áo Dài Tứ Thân Kinh Bắc", "ao-dai-tu-than-kinh-bac", "Áo dài tứ thân truyền thống vùng đồng bằng Bắc Bộ.", new BigDecimal("4800000.00"), null, makeImageUrls("/images/a19.webp", "/images/a20.webp")));
        allProducts.add(createProduct(catAoDaiTt, "Áo Dài Hoa Sen Ngũ Thân", "ao-dai-hoa-sen-ngu-than", "Áo ngũ thân cổ truyền thêu hoa sen tinh xảo.", new BigDecimal("8800000.00"), new BigDecimal("8000000.00"), makeImageUrls("/images/a1-1.webp", "/images/a1.jpeg")));
        allProducts.add(createProduct(catAoDaiTt, "Áo Dài Lụa Hà Đông Cổ Điển", "ao-dai-lua-ha-dong", "Áo dài may từ lụa Hà Đông dệt tay truyền thống.", new BigDecimal("6500000.00"), null, makeImageUrls("/images/a2.webp", "/images/a4.webp")));
        allProducts.add(createProduct(catAoDaiTt, "Áo Dài Hoa Cúc Gấm Trắng", "ao-dai-hoa-cuc-gam-trang", "Áo dài gấm white hoạ tiết hoa cúc thanh tao.", new BigDecimal("5200000.00"), new BigDecimal("4800000.00"), makeImageUrls("/images/a3.webp", "/images/a5.webp")));
        allProducts.add(createProduct(catAoDaiTt, "Áo Dài Nhung Xanh Sapphire", "ao-dai-nhung-sapphire", "Áo dài chất liệu nhung co giãn nhẹ tone xanh hoàng gia.", new BigDecimal("7200000.00"), null, makeImageUrls("/images/a6.webp", "/images/a8.webp")));
        allProducts.add(createProduct(catAoDaiTt, "Áo Dài Tơ Tằm Hoạ Tiết Cổ Truyền", "ao-dai-to-tam-co-truyen", "Áo dài tơ tằm thêu tranh đông hồ dân gian.", new BigDecimal("10500000.00"), new BigDecimal("9500000.00"), makeImageUrls("/images/a10.webp", "/images/a12.webp")));

        // Đầm Dạ Hội (9 đầm)
        allProducts.add(createProduct(catDamDaHoi, "Đầm Dạ Hội Sequin Lấp Lánh", "dam-da-hoi-sequin", "Đầm dạ hội phủ sequin kim tuyến lấp lánh.", new BigDecimal("8800000.00"), null, makeImageUrls("/images/a4.webp")));
        allProducts.add(createProduct(catDamDaHoi, "Đầm Dạ Tiệc Velvet Tím Royal", "dam-da-tiec-velvet", "Đầm dạ hội nhung tím sang trọng.", new BigDecimal("12500000.00"), new BigDecimal("11000000.00"), makeImageUrls("/images/a6.webp")));
        allProducts.add(createProduct(catDamDaHoi, "Đầm Cúp Ngực Ren Tay Thêu", "dam-cup-nguc-ren", "Đầm dạ hội cúp ngực pha ren tinh tế.", new BigDecimal("6500000.00"), null, makeImageUrls("/images/a8.webp")));
        allProducts.add(createProduct(catDamDaHoi, "Đầm Lụa Satin Trượt Ngọc Trai", "dam-lua-satin-ngoc-trai", "Đầm dạ hội lụa satin ngọc trai quý phái.", new BigDecimal("9800000.00"), null, makeImageUrls("/images/a10.webp")));
        allProducts.add(createProduct(catDamDaHoi, "Đầm Dạ Hội Vảy Cá Kim Sa", "dam-da-hoi-vay-ca", "Đầm ôm body đuôi cá đính kết kim sa vảy lấp lánh.", new BigDecimal("14000000.00"), new BigDecimal("12500000.00"), makeImageUrls("/images/a11.webp", "/images/a13.webp")));
        allProducts.add(createProduct(catDamDaHoi, "Đầm Dạ Tiệc Trễ Vai Đỏ Ruby", "dam-da-tiec-do-ruby", "Đầm dạ tiệc trễ vai chất lụa satin đỏ ruby kiêu sa.", new BigDecimal("9200000.00"), null, makeImageUrls("/images/a14.webp", "/images/a15.webp")));
        allProducts.add(createProduct(catDamDaHoi, "Đầm Dạ Hội Dáng Suông Emerald", "dam-da-hoi-emerald", "Đầm dạ hội suông cổ đổ chất liệu satin màu lục bảo.", new BigDecimal("8900000.00"), new BigDecimal("8000000.00"), makeImageUrls("/images/a16.webp", "/images/a17.webp")));
        allProducts.add(createProduct(catDamDaHoi, "Đầm Dạ Hội Voan Xoè Công Chúa", "dam-da-hoi-voan-xoe", "Đầm dạ tiệc voan nhiều lớp lộng lẫy duyên dáng.", new BigDecimal("11500000.00"), null, makeImageUrls("/images/a18.webp", "/images/a19.webp")));
        allProducts.add(createProduct(catDamDaHoi, "Đầm Dạ Hội Cổ V Xẻ Đùi Cao", "dam-da-hoi-co-v-xe-dui", "Đầm dạ hội gợi cảm với đường xẻ đùi cao quyến rũ.", new BigDecimal("10800000.00"), new BigDecimal("9800000.00"), makeImageUrls("/images/a20.webp", "/images/a2.webp")));

        // Vest Nam (6 vest)
        allProducts.add(createProduct(catVest, "Classic Italian Tuxedo", "classic-italian-tuxedo", "Bộ Tuxedo đen cổ điển Italy.", new BigDecimal("12000000.00"), null, makeImageUrls("/images/a10.webp")));
        allProducts.add(createProduct(catVest, "Slim Fit Navy Suit", "slim-fit-navy-suit", "Vest nam xanh navy phom dáng slimfit trẻ trung.", new BigDecimal("5800000.00"), null, makeImageUrls("/images/a12.webp")));
        allProducts.add(createProduct(catVest, "Bespoke Cashmere Double Breasted", "bespoke-cashmere-suit", "Suit chú rể cúc kép dệt từ sợi cashmere Italy.", new BigDecimal("19500000.00"), null, makeImageUrls("/images/a14.webp")));
        allProducts.add(createProduct(catVest, "Double-Breasted Charcoal Suit", "double-breasted-charcoal", "Suit cúc kép màu xám than sang trọng phong cách Anh.", new BigDecimal("8800000.00"), null, makeImageUrls("/images/a7.webp", "/images/a8.webp")));
        allProducts.add(createProduct(catVest, "Royal Velvet Blazer Suit", "royal-velvet-blazer", "Suit phối blazer nhung đen cao cấp lịch lãm.", new BigDecimal("15000000.00"), new BigDecimal("13500000.00"), makeImageUrls("/images/a9.webp", "/images/a10.webp")));
        allProducts.add(createProduct(catVest, "Summer Beige Linen Suit", "summer-beige-linen-suit", "Bộ suit linen mỏng nhẹ màu be phù hợp tiệc cưới mùa hè.", new BigDecimal("6800000.00"), null, makeImageUrls("/images/a11.webp", "/images/a12.webp")));

        productRepository.saveAll(allProducts);
        log.info("[SEEDER] Đã lưu chính xác 50 sản phẩm.");

        // ══ 7. Tạo ProductItems (SKU) cho từng sản phẩm (Sizes: S, M, L) ───────
        List<ProductItem> items = new ArrayList<>();
        int itemIndex = 1;
        for (Product prod : allProducts) {
            items.add(ProductItem.builder().product(prod).sku("RB-" + itemIndex + "-S").size("S").color("Tiêu Chuẩn").status(ProductItem.Status.AVAILABLE).build());
            items.add(ProductItem.builder().product(prod).sku("RB-" + itemIndex + "-M").size("M").color("Tiêu Chuẩn").status(ProductItem.Status.AVAILABLE).build());
            items.add(ProductItem.builder().product(prod).sku("RB-" + itemIndex + "-L").size("L").color("Tiêu Chuẩn").status(ProductItem.Status.AVAILABLE).build());
            itemIndex++;
        }
        productItemRepository.saveAll(items);

        // ══ 8. Thiết lập thời gian phân bổ từ 01/06/2026 đến 05/06/2026 ────────
        Instant start = Instant.parse("2026-06-01T00:00:00Z");
        Instant end = Instant.now();

        // ══ 9. Sinh chính xác 45 đơn hàng (nằm trong khoảng 30-50 đơn) ─────────
        // Trong đó 40 đơn hàng đầu tiên có kiểu TAILORING để sinh đúng 40 đơn may đo
        int totalOrdersToCreate = 45;
        List<Order> orders = new ArrayList<>();
        
        for (int i = 0; i < totalOrdersToCreate; i++) {
            User customer = customers.get(rand.nextInt(customers.size()));
            User staff = staffList.get(rand.nextInt(staffList.size())); // Phụ trách ngẫu nhiên 1 trong 5 nhân viên
            ProductItem pItem = items.get(rand.nextInt(items.size()));
            
            Order.OrderType type = (i < 40) ? Order.OrderType.TAILORING : (rand.nextBoolean() ? Order.OrderType.RENTAL : Order.OrderType.PURCHASE);
            Order.Status status = Order.Status.values()[rand.nextInt(Order.Status.values().length)];
            
            // Ngày gần thì ít CANCELLED hơn
            Instant orderTime = getRandomInstantBetween(start, end, rand, i, totalOrdersToCreate);
            LocalDate orderDate = LocalDate.ofInstant(orderTime, VN_ZONE);
            
            Order o = Order.builder()
                    .customer(customer)
                    .staff(staff)
                    .orderType(type)
                    .status(status)
                    .note("Đơn hàng ngày " + orderDate + " #" + (i + 1) + " - Stylist: " + staff.getFullName())
                    .totalAmount(pItem.getProduct().getBasePrice())
                    .items(new ArrayList<>())
                    .build();
            
            OrderItem oi = OrderItem.builder()
                    .order(o)
                    .productItem(pItem)
                    .price(pItem.getProduct().getBasePrice())
                    .quantity(1)
                    .build();
            
            if (type == Order.OrderType.RENTAL) {
                oi.setRentalStartDate(orderDate);
                oi.setRentalEndDate(orderDate.plusDays(5));
            }
            o.getItems().add(oi);
            orderRepository.save(o);
            
            // Cập nhật created_at và updated_at qua native query để khớp ngày phân bổ
            em.createNativeQuery("UPDATE orders SET created_at = :d, updated_at = :d WHERE id = :id")
              .setParameter("d", orderTime)
              .setParameter("id", o.getId())
              .executeUpdate();
              
            // Sinh payment nếu đơn hàng không phải đang chờ hoặc đã hủy
            if (status != Order.Status.PENDING && status != Order.Status.CANCELLED) {
                Payment pay = Payment.builder()
                        .order(o)
                        .amount(o.getTotalAmount())
                        .paymentMethod(rand.nextBoolean() ? Payment.PaymentMethod.BANK_TRANSFER : Payment.PaymentMethod.CASH)
                        .status(Payment.Status.COMPLETED)
                        .transactionId("TXN-" + System.currentTimeMillis() + "-" + i)
                        .build();
                paymentRepository.save(pay);
                
                em.createNativeQuery("UPDATE payments SET created_at = :d, updated_at = :d WHERE id = :id")
                  .setParameter("d", orderTime)
                  .setParameter("id", pay.getId())
                  .executeUpdate();
            }
            
            orders.add(o);
        }
        log.info("[SEEDER] Đã sinh chính xác 45 đơn hàng.");

        // ══ 10. Sinh chính xác 40 đơn may đo (trải rộng qua các bước) ─────────
        List<TailoringOrder> tailoringOrders = new ArrayList<>();
        
        for (Order o : orders) {
            if (o.getOrderType() == Order.OrderType.TAILORING && tailoringOrders.size() < 40) {
                OrderItem oi = o.getItems().get(0);
                User customer = o.getCustomer();
                
                CustomerMeasurement m = CustomerMeasurement.builder()
                        .user(customer)
                        .bust(new BigDecimal("85.0").add(BigDecimal.valueOf(rand.nextInt(10))))
                        .waist(new BigDecimal("60.0").add(BigDecimal.valueOf(rand.nextInt(10))))
                        .hip(new BigDecimal("90.0").add(BigDecimal.valueOf(rand.nextInt(10))))
                        .shoulder(new BigDecimal("36.0").add(BigDecimal.valueOf(rand.nextInt(5))))
                        .armLength(new BigDecimal("52.0").add(BigDecimal.valueOf(rand.nextInt(5))))
                        .build();
                em.persist(m);
                
                // Trải đều qua các trạng thái: MEASURED, CUTTING, SEWING, FITTING, DONE
                TailoringOrder.Status tStatus = TailoringOrder.Status.values()[tailoringOrders.size() % TailoringOrder.Status.values().length];
                
                TailoringOrder t = TailoringOrder.builder()
                        .orderItem(oi)
                        .measurement(m)
                        .status(tStatus)
                        .notes("Số đo cô dâu - Bơm tự động từ Seeder. Yêu cầu thêu tay.")
                        .expectedCompletionDate(LocalDate.ofInstant(o.getCreatedAt(), VN_ZONE).plusDays(15))
                        .build();
                em.persist(t);
                tailoringOrders.add(t);
            }
        }
        log.info("[SEEDER] Đã sinh chính xác 40 đơn may đo.");

        // ══ 11. Sinh chính xác 40 lịch thử váy (lịch hẹn) ────────────────────
        // Trong đó:
        // - 30 lịch hẹn liên kết trực tiếp với các đơn may đo (Tailoring Order)
        // - 10 lịch hẹn độc lập (Customer Direct Appointment)
        // Mỗi lịch hẹn đều phân công ngẫu nhiên 1 trong 5 Stylist/Staff
        
        // 30 lịch hẹn liên kết
        for (int i = 0; i < 30; i++) {
            TailoringOrder t = tailoringOrders.get(i);
            Order o = t.getOrderItem().getOrder();
            User customer = o.getCustomer();
            User staff = staffList.get(rand.nextInt(staffList.size())); // Nhân viên phụ trách ngẫu nhiên
            
            Instant fittingTime = o.getCreatedAt().plus(rand.nextInt(3) + 1, ChronoUnit.DAYS);
            FittingSession.Status fStatus = FittingSession.Status.values()[rand.nextInt(FittingSession.Status.values().length)];
            
            FittingSession f = FittingSession.builder()
                    .tailoringOrder(t)
                    .staff(staff)
                    .customer(customer)
                    .customerName(customer.getFullName())
                    .customerPhone(customer.getPhone())
                    .fittingDate(fittingTime)
                    .status(fStatus)
                    .notes("[VIRTUAL] Link: https://meet.google.com/abc-xyz-123 | Lịch hẹn thử đồ may đo của " + customer.getFullName())
                    .build();
            em.persist(f);
        }

        // 10 lịch hẹn độc lập
        for (int i = 0; i < 10; i++) {
            User customer = customers.get(rand.nextInt(customers.size()));
            User staff = staffList.get(rand.nextInt(staffList.size())); // Nhân viên phụ trách ngẫu nhiên
            Product product = allProducts.get(rand.nextInt(allProducts.size()));
            
            Instant fittingTime = getRandomInstantBetween(start, end, rand, i, 10);
            FittingSession.Status fStatus = FittingSession.Status.values()[rand.nextInt(FittingSession.Status.values().length)];
            
            FittingSession f = FittingSession.builder()
                    .staff(staff)
                    .customer(customer)
                    .product(product)
                    .customerName(customer.getFullName())
                    .customerPhone(customer.getPhone())
                    .showroom("Showroom Quận 1 — 123 Lý Tự Trọng")
                    .fittingDate(fittingTime)
                    .status(fStatus)
                    .notes("Khách đặt lịch thử trực tiếp váy cưới: " + product.getName() + ". Vui lòng chuẩn bị nước uống.")
                    .build();
            em.persist(f);
        }
        log.info("[SEEDER] Đã sinh chính xác 40 lịch thử đồ.");

        // ══ 12. Tạo tài khoản đánh dấu hoàn tất ─────────────────────────────
        User seedMarker = User.builder()
                .email("seed_completed@renbop.com")
                .password(passwordEncoder.encode("seedMarkerPass123"))
                .fullName("Seed Completed Marker")
                .role(User.Role.ADMIN)
                .build();
        userRepository.save(seedMarker);
        
        log.info("[SEEDER] Hoàn tất toàn bộ tiến trình seeding dữ liệu mới!");
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private Instant getRandomInstantBetween(Instant start, Instant end, Random rand, int index, int total) {
        long duration = end.toEpochMilli() - start.toEpochMilli();
        if (duration <= 0) return start;
        // Phân bổ đều hơn bằng cách chia khoảng thời gian theo chỉ số index
        long interval = duration / total;
        long offset = (index * interval) + (long) (rand.nextDouble() * interval);
        return start.plusMillis(offset);
    }

    private User findOrCreateStaff(String email, String fullName) {
        return userRepository.findByEmail(email).orElseGet(() -> {
            User staff = User.builder()
                    .email(email)
                    .password(passwordEncoder.encode("Staff@123"))
                    .fullName(fullName)
                    .role(User.Role.STAFF)
                    .isVerified(true) // BUG-03
                    .build();
            return userRepository.save(staff);
        });
    }

    private Category findOrCreateCategory(String name, String slug, String description) {
        return categoryRepository.findBySlug(slug).orElseGet(() ->
                categoryRepository.save(Category.builder()
                        .name(name).slug(slug).description(description).build()));
    }

    private Product createProduct(Category category, String name, String slug,
                                  String description, BigDecimal basePrice,
                                  BigDecimal salePrice, String imageUrls) {
        Product p = new Product();
        p.setCategory(category);
        p.setName(name);
        p.setSlug(slug);
        p.setDescription(description);
        p.setBasePrice(basePrice);
        if (salePrice != null) p.setSalePrice(salePrice);
        p.setImageUrls(imageUrls);
        return p;
    }

    private String makeImageUrls(String... urls) {
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < urls.length; i++) {
            sb.append("\"").append(urls[i]).append("\"");
            if (i < urls.length - 1) sb.append(",");
        }
        sb.append("]");
        return sb.toString();
    }
}
