import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useScrollReveal } from '../../hooks/useScrollReveal';
import { useAuth } from '../../context/AuthContext';
import { apiClient } from '../../utils/apiClient';
import { Calendar, Clock, MapPin, Sparkles, CheckCircle2, ChevronDown } from 'lucide-react';

const HomeAppointmentBooking = () => {
    const { user, isAuthenticated } = useAuth();
    const navigate = useNavigate();
    const [ref, isVisible] = useScrollReveal(0.15);
    const [bookingSuccess, setBookingSuccess] = useState(false);
    const [form, setForm] = useState({
        fullName: '',
        phone: '',
        date: '',
        time: '',
        showroom: 'Hanoi Flagship',
        service: 'Thuê Váy Cưới',
        budget: '10 - 20 Triệu VND',
        silhouette: 'A-Line',
        notes: ''
    });

    useEffect(() => {
        if (user) {
            setForm(prev => ({
                ...prev,
                fullName: user.fullName || '',
                phone: user.phoneNumber || ''
            }));
        }
    }, [user]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!isAuthenticated) {
            alert('Vui lòng đăng nhập trước khi đặt lịch hẹn thử váy.');
            navigate('/login', { state: { from: '/' } });
            return;
        }
        if (!form.fullName || !form.phone || !form.date || !form.time) {
            alert('Vui lòng nhập đầy đủ các trường thông tin bắt buộc.');
            return;
        }
        try {
            const localDateTimeStr = `${form.date}T${form.time}:00`;
            const fittingDate = new Date(localDateTimeStr).toISOString();

            // Construct notes to contain other form fields
            const serviceInfo = `Dịch vụ quan tâm: ${form.service} | Ngân sách: ${form.budget} | Dáng váy: ${form.silhouette}`;
            const combinedNotes = form.notes ? `${serviceInfo} | Ghi chú thêm: ${form.notes}` : serviceInfo;

            const payload = {
                customerName: form.fullName,
                customerPhone: form.phone,
                showroom: form.showroom,
                fittingDate,
                notes: combinedNotes
            };

            const res = await apiClient('/fitting-sessions', {
                method: 'POST',
                body: JSON.stringify(payload)
            });

            if (res.success) {
                setBookingSuccess(true);
            } else {
                alert(res.message || 'Đặt lịch thất bại. Vui lòng thử lại.');
            }
        } catch (err) {
            console.error('Lỗi khi đặt lịch hẹn:', err);
            alert(err.message || 'Có lỗi xảy ra khi kết nối hệ thống. Vui lòng thử lại.');
        }
    };

    const handleReset = () => {
        setForm({
            fullName: user?.fullName || '',
            phone: user?.phoneNumber || '',
            date: '',
            time: '',
            showroom: 'Hanoi Flagship',
            service: 'Thuê Váy Cưới',
            budget: '10 - 20 Triệu VND',
            silhouette: 'A-Line',
            notes: ''
        });
        setBookingSuccess(false);
    };

    return (
        <section id="booking" ref={ref} className="py-20 md:py-28 bg-blush overflow-hidden">
            <div className="container-luxury">
                <motion.div
                    initial={{ opacity: 0, y: 50 }}
                    animate={isVisible ? { opacity: 1, y: 0 } : {}}
                    transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                    className="bg-white border border-charcoal/5 rounded-3xl shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[680px]"
                >
                    {/* Left: Editorial Image / Intro */}
                    <div className="lg:col-span-5 relative bg-charcoal text-white flex flex-col justify-between p-8 md:p-12 overflow-hidden min-h-[300px] lg:min-h-full">
                        <div className="absolute inset-0 z-0 opacity-60">
                            <img
                                src="/images/a12.webp"
                                alt="Atelier Interior"
                                className="w-full h-full object-cover object-[center_35%]"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/40 to-black/20" />
                        </div>

                        <div className="relative z-10">
                            <span className="inline-flex items-center gap-2 text-[10px] tracking-[0.25em] uppercase font-bold text-champagne mb-4">
                                <Sparkles size={12} /> Private fitting session
                            </span>
                            <h3 className="font-serif text-3xl md:text-5xl leading-tight mb-6">
                                Trải Nghiệm <br />
                                Không Gian Thử Đồ <br />
                                <span className="italic font-light text-champagne-light">Tiêu Chuẩn Haute Couture</span>
                            </h3>
                            <div className="w-12 h-[1px] bg-champagne mb-6" />
                            <p className="font-sans text-xs md:text-sm text-ivory/80 leading-relaxed max-w-sm">
                                Để mang lại trải nghiệm tư vấn chu đáo nhất, Renbop phục vụ các buổi thử váy riêng tư hoàn toàn miễn phí. Vui lòng đăng ký trước để được phục vụ tốt nhất.
                            </p>
                        </div>

                        <div className="relative z-10 space-y-4 pt-12 border-t border-white/10">
                            <div className="flex items-center gap-3 text-xs">
                                <MapPin size={16} className="text-[#e2c08a] shrink-0" />
                                <div>
                                    <p className="font-bold text-white leading-none mb-1">Showroom Hà Nội</p>
                                    <p className="text-white/60 leading-none">99 Trần Hòa, Hoàng Mai, Hà Nội</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right: Booking Form */}
                    <div className="lg:col-span-7 p-8 md:p-12 flex flex-col justify-center bg-white">
                        <AnimatePresence mode="wait">
                            {!bookingSuccess ? (
                                <motion.div
                                    key="form"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    transition={{ duration: 0.5 }}
                                    className="w-full text-left"
                                >
                                    <div className="mb-8">
                                        <h4 className="font-serif text-2xl md:text-3xl text-charcoal italic leading-none mb-2">Đăng Ký Đặt Lịch Hẹn</h4>
                                        <p className="text-xs text-charcoal-light/70 font-sans">Vui lòng điền thông tin và chuyên viên của Renbop sẽ liên hệ lại ngay.</p>
                                    </div>

                                    <form onSubmit={handleSubmit} className="space-y-6">
                                        {/* Row 1: Name and Phone */}
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="relative">
                                                <input
                                                    type="text"
                                                    required
                                                    value={form.fullName}
                                                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                                                    className="w-full py-3 bg-transparent border-b border-gray-300 focus:border-champagne focus:outline-none transition-colors text-sm placeholder-gray-400 font-sans text-charcoal"
                                                    placeholder="Họ tên cô dâu *"
                                                />
                                            </div>
                                            <div className="relative">
                                                <input
                                                    type="tel"
                                                    required
                                                    value={form.phone}
                                                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                                                    className="w-full py-3 bg-transparent border-b border-gray-300 focus:border-champagne focus:outline-none transition-colors text-sm placeholder-gray-400 font-sans text-charcoal"
                                                    placeholder="Số điện thoại liên hệ *"
                                                />
                                            </div>
                                        </div>

                                        {/* Row 2: Location and Service */}
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div>
                                                <label className="text-[10px] text-gray-500 uppercase tracking-widest mb-1.5 block font-bold font-sans">Chọn Showroom *</label>
                                                <div className="relative">
                                                    <select aria-label="Chọn Showroom"
                                                        value={form.showroom}
                                                        onChange={(e) => setForm({ ...form, showroom: e.target.value })}
                                                        className="w-full p-3 border border-gray-200 text-sm focus:border-champagne focus:outline-none bg-white font-sans text-charcoal appearance-none rounded-lg cursor-pointer"
                                                    >
                                                        <option value="Hanoi Flagship">Hà Nội — 99 Trần Hòa, Hoàng Mai</option>
                                                    </select>
                                                    <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                                                </div>
                                            </div>
                                            <div>
                                                <label className="text-[10px] text-gray-500 uppercase tracking-widest mb-1.5 block font-bold font-sans">Dịch vụ quan tâm *</label>
                                                <div className="relative">
                                                    <select aria-label="Dịch vụ quan tâm"
                                                        value={form.service}
                                                        onChange={(e) => setForm({ ...form, service: e.target.value })}
                                                        className="w-full p-3 border border-gray-200 text-sm focus:border-champagne focus:outline-none bg-white font-sans text-charcoal appearance-none rounded-lg cursor-pointer"
                                                    >
                                                        <option value="Thuê Váy Cưới">Thuê Váy Cưới</option>
                                                        <option value="May Đo Mẫu Có Sẵn">May Đo (Mẫu Có Sẵn)</option>
                                                        <option value="Thiết Kế Độc Bản">Thiết Kế Độc Bản (Couture)</option>
                                                    </select>
                                                    <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Row 3: Budget and Silhouette */}
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div>
                                                <label className="text-[10px] text-gray-500 uppercase tracking-widest mb-1.5 block font-bold font-sans">Ngân sách dự kiến</label>
                                                <div className="relative">
                                                    <select aria-label="Ngân sách dự kiến"
                                                        value={form.budget}
                                                        onChange={(e) => setForm({ ...form, budget: e.target.value })}
                                                        className="w-full p-3 border border-gray-200 text-sm focus:border-champagne focus:outline-none bg-white font-sans text-charcoal appearance-none rounded-lg cursor-pointer"
                                                    >
                                                        <option value="Dưới 10 Triệu VND">Dưới 10 Triệu VND</option>
                                                        <option value="10 - 20 Triệu VND">10 - 20 Triệu VND (Khuyên dùng)</option>
                                                        <option value="20 - 30 Triệu VND">20 - 30 Triệu VND (Premium)</option>
                                                        <option value="Trên 30 Triệu VND">Trên 30 Triệu VND (Haute Couture)</option>
                                                    </select>
                                                    <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                                                </div>
                                            </div>
                                            <div>
                                                <label className="text-[10px] text-gray-500 uppercase tracking-widest mb-1.5 block font-bold font-sans">Dáng váy yêu thích</label>
                                                <div className="relative">
                                                    <select aria-label="Dáng váy yêu thích"
                                                        value={form.silhouette}
                                                        onChange={(e) => setForm({ ...form, silhouette: e.target.value })}
                                                        className="w-full p-3 border border-gray-200 text-sm focus:border-champagne focus:outline-none bg-white font-sans text-charcoal appearance-none rounded-lg cursor-pointer"
                                                    >
                                                        <option value="A-Line">Chữ A (A-Line)</option>
                                                        <option value="Ballgown">Công Chúa (Ballgown)</option>
                                                        <option value="Mermaid">Đuôi Cá (Mermaid)</option>
                                                        <option value="Straight">Suông Nhẹ (Straight)</option>
                                                    </select>
                                                    <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Row 4: Date and Time */}
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div>
                                                <label className="text-[10px] text-gray-500 uppercase tracking-widest mb-1 block font-bold font-sans">Ngày đặt lịch *</label>
                                                <div className="relative">
                                                    <input
                                                        type="date" aria-label="Ngày đặt lịch"
                                                        required
                                                        value={form.date}
                                                        onChange={(e) => setForm({ ...form, date: e.target.value })}
                                                        className="w-full p-3 border border-gray-200 text-sm focus:border-champagne focus:outline-none bg-transparent font-sans text-charcoal rounded-lg cursor-pointer"
                                                    />
                                                </div>
                                            </div>
                                            <div>
                                                <label className="text-[10px] text-gray-500 uppercase tracking-widest mb-1 block font-bold font-sans">Giờ đặt lịch *</label>
                                                <div className="relative">
                                                    <select aria-label="Giờ đặt lịch"
                                                        required
                                                        value={form.time}
                                                        onChange={(e) => setForm({ ...form, time: e.target.value })}
                                                        className="w-full p-3 border border-gray-200 text-sm focus:border-champagne focus:outline-none bg-white font-sans text-charcoal appearance-none rounded-lg cursor-pointer"
                                                    >
                                                        <option value="">Chọn giờ hẹn...</option>
                                                        {['09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'].map(t => (
                                                            <option key={t} value={t}>{t}</option>
                                                        ))}
                                                    </select>
                                                    <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Textarea Notes */}
                                        <div>
                                            <label className="text-[10px] text-gray-500 uppercase tracking-widest mb-1 block font-bold font-sans">Yêu cầu hay lưu ý riêng (nếu có)</label>
                                            <textarea
                                                rows="3"
                                                value={form.notes}
                                                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                                                placeholder="VD: Chiều cao số đo mong muốn, mẫu váy cụ thể bạn đang chú ý..."
                                                className="w-full p-4 border border-gray-200 text-sm focus:border-champagne focus:outline-none bg-transparent font-sans text-charcoal rounded-lg resize-none"
                                            />
                                        </div>

                                        <button
                                            type="submit"
                                            className="w-full py-4 bg-charcoal text-white font-sans text-xs font-bold uppercase tracking-[0.2em] hover:bg-champagne hover:shadow-[0_10px_20px_rgba(197,160,89,0.2)] transition-all duration-500 rounded-xl"
                                        >
                                            Gửi Yêu Cầu Đặt Lịch
                                        </button>
                                    </form>
                                </motion.div>
                            ) : (
                                <motion.div
                                    key="success"
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: 0.5 }}
                                    className="w-full text-center py-8 space-y-6"
                                >
                                    <div className="w-20 h-20 bg-champagne/10 text-champagne rounded-full flex items-center justify-center mx-auto mb-4 animate-[toastPop_0.5s_cubic-bezier(0.34,1.56,0.64,1)]">
                                        <CheckCircle2 size={36} />
                                    </div>
                                    
                                    <div className="space-y-2">
                                        <h4 className="font-serif text-2xl md:text-3xl text-charcoal italic">Đăng Ký Thành Công!</h4>
                                        <p className="text-xs text-champagne tracking-widest uppercase font-bold">Cảm ơn bạn đã lựa chọn Renbop Bridal</p>
                                    </div>

                                    <div className="bg-[#c9a96e]/5 border border-[#c9a96e]/15 p-6 rounded-2xl max-w-md mx-auto text-left space-y-3 font-sans text-sm text-charcoal-light">
                                        <p><strong>Khách hàng:</strong> {form.fullName}</p>
                                        <p><strong>Showroom hẹn:</strong> Hà Nội — 99 Trần Hòa, Hoàng Mai</p>
                                        <p><strong>Lịch hẹn:</strong> {form.date} lúc {form.time}</p>
                                        <p><strong>Dịch vụ quan tâm:</strong> {form.service} ({form.silhouette} - Ngân sách: {form.budget})</p>
                                    </div>

                                    <p className="text-xs text-gray-500 font-sans max-w-sm mx-auto leading-relaxed">
                                        Chuyên viên tư vấn riêng của chúng tôi sẽ gọi điện xác nhận lịch hẹn của bạn qua số điện thoại <strong>{form.phone}</strong> trong vòng 15 phút.
                                    </p>

                                    <div className="pt-4">
                                        <button
                                            onClick={handleReset}
                                            className="px-8 py-3 bg-charcoal text-white font-sans text-xs font-bold uppercase tracking-widest hover:bg-champagne transition-all duration-300 rounded-lg"
                                        >
                                            Đặt Lịch Hẹn Khác
                                        </button>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </motion.div>
            </div>
        </section>
    );
};

export default HomeAppointmentBooking;
