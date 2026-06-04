import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { User, ShoppingBag, LogOut, Calendar, Ruler, ChevronDown, ChevronUp, Shield, Key, Loader2, Smartphone, ShieldCheck, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { apiClient } from '../utils/apiClient';

const FEMALE_FIELDS = [
    { key: 'bust',      label: 'Vòng ngực', unit: 'cm' },
    { key: 'waist',     label: 'Vòng eo',   unit: 'cm' },
    { key: 'hip',       label: 'Vòng hông', unit: 'cm' },
    { key: 'shoulder',  label: 'Vai',       unit: 'cm' },
    { key: 'armLength', label: 'Dài tay',   unit: 'cm' },
];

const MALE_FIELDS = [
    { key: 'shoulder',  label: 'Vai',       unit: 'cm' },
    { key: 'bust',      label: 'Vòng ngực', unit: 'cm' },
    { key: 'waist',     label: 'Vòng eo',   unit: 'cm' },
    { key: 'armLength', label: 'Dài tay',   unit: 'cm' },
];

const formatDate = (iso) => {
    if (!iso) return '';
    return new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(iso));
};

// Single measurement card styled like a Haute Couture blueprint
const MeasurementCard = ({ data }) => {
    const isMale = data.gender === 'MALE';
    const fields = isMale ? MALE_FIELDS : FEMALE_FIELDS;

    return (
        <div className="rounded-sm border border-[var(--gold)]/20 p-8 bg-[var(--silk)] shadow-[0_12px_40px_rgba(13,31,26,0.03)] relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-[var(--gold)]/5 rounded-bl-full pointer-events-none" />
            
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-[var(--gold)]/10">
                <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${isMale ? 'bg-blue-50 text-blue-600' : 'bg-rose-50 text-rose-500'}`}>
                        {isMale ? '♂' : '♀'}
                    </div>
                    <div>
                        <span className={`text-[10px] font-bold font-sans uppercase tracking-[0.2em] block ${isMale ? 'text-blue-600' : 'text-rose-500'}`}>
                            {isMale ? 'Số đo Nam giới' : 'Số đo Nữ giới'}
                        </span>
                        {data.label && (
                            <span className="text-xs text-[var(--forest)]/50 font-sans italic mt-0.5 block">{data.label}</span>
                        )}
                    </div>
                </div>
                {data.createdAt && (
                    <span className="text-[10px] text-[var(--forest)]/40 font-sans tracking-widest uppercase font-semibold">{formatDate(data.createdAt)}</span>
                )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                {fields.map(({ key, label, unit }) => (
                    data[key] != null && (
                        <div key={key} className="bg-[var(--mist)] border border-[var(--gold)]/10 rounded-sm p-4 text-center hover:border-[var(--gold)]/40 transition-colors">
                            <p className="font-serif text-2xl text-[var(--gold)] font-medium">
                                {data[key]}
                                <span className="text-xs text-[var(--forest)]/40 ml-0.5 font-sans font-normal">{unit}</span>
                            </p>
                            <p className="text-[9px] text-[var(--forest)]/50 font-sans font-bold uppercase tracking-widest mt-1.5">{label}</p>
                        </div>
                    )
                ))}
            </div>

            {data.note && (
                <div className="mt-6 p-4 bg-[var(--mist)] border border-[var(--gold)]/10 rounded-sm">
                    <div className="flex items-center gap-1.5 mb-1.5">
                        <Sparkles size={11} className="text-[var(--gold)]" />
                        <p className="text-[9px] text-[var(--gold)] font-sans font-bold uppercase tracking-wider">Lưu ý chuyên viên thiết kế</p>
                    </div>
                    <p className="text-xs text-[var(--forest)]/70 font-sans leading-relaxed italic">"{data.note}"</p>
                </div>
            )}
        </div>
    );
};

const FITTING_STATUS_MAP = {
    SCHEDULED: { label: 'Đã lên lịch', color: 'bg-amber-50 text-amber-800 border-amber-200' },
    COMPLETED: { label: 'Đã hoàn thành', color: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
    CANCELLED: { label: 'Đã hủy lịch', color: 'bg-red-50 text-red-800 border-red-200' }
};

const Profile = () => {
    const { user, logout, set2FaEnabledState } = useAuth();
    const [measurements, setMeasurements] = useState([]);
    const [measureLoading, setMeasureLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('profile'); // 'profile' | 'fittings' | 'measurements' | 'security'
    
    // Dynamic Stats and Fittings
    const [ordersCount, setOrdersCount] = useState(0);
    const [fittings, setFittings] = useState([]);
    const [fittingsLoading, setFittingsLoading] = useState(true);
    
    // Security States
    const [pwForm, setPwForm] = useState({ oldPassword: '', newPassword: '', confirm: '' });
    const [pwStatus, setPwStatus] = useState({ loading: false, msg: '', type: '' });
    const [twoFaLoading, setTwoFaLoading] = useState(false);

    const initials = user?.name
        ? user.name.split(' ').map((n) => n[0]).slice(-2).join('').toUpperCase()
        : 'RB';

    useEffect(() => {
        if (!user?.id) return;
        
        const fetchMeasurements = async () => {
            try {
                const res = await apiClient(`/measurements/user/${user.id}`);
                if (res?.data) setMeasurements(res.data);
            } catch {
                // no measurements
            } finally {
                setMeasureLoading(false);
            }
        };

        const fetchOrders = async () => {
            try {
                const res = await apiClient('/orders/me');
                if (res?.success) {
                    setOrdersCount(res.data?.totalElements ?? res.data?.content?.length ?? (Array.isArray(res.data) ? res.data.length : 0));
                }
            } catch {
                // error
            }
        };

        const fetchFittings = async () => {
            try {
                const res = await apiClient('/fitting-sessions/me');
                if (res?.success) {
                    setFittings(res.data || []);
                }
            } catch {
                // error
            } finally {
                setFittingsLoading(false);
            }
        };

        fetchMeasurements();
        fetchOrders();
        fetchFittings();
    }, [user?.id]);

    const femaleMeasurements = measurements.filter(m => m.gender !== 'MALE');
    const maleMeasurements = measurements.filter(m => m.gender === 'MALE');

    const handlePasswordChange = async (e) => {
        e.preventDefault();
        setPwStatus({ loading: true, msg: '', type: '' });
        
        if (pwForm.newPassword !== pwForm.confirm) {
            return setPwStatus({ loading: false, msg: 'Mật khẩu xác nhận không khớp', type: 'error' });
        }
        
        try {
            const res = await apiClient('/auth/me/password', {
                method: 'PUT',
                body: JSON.stringify({ oldPassword: pwForm.oldPassword, newPassword: pwForm.newPassword })
            });
            if (res.success) {
                setPwStatus({ loading: false, msg: 'Đổi mật khẩu thành công!', type: 'success' });
                setPwForm({ oldPassword: '', newPassword: '', confirm: '' });
            } else {
                setPwStatus({ loading: false, msg: res.message || 'Lỗi khi đổi mật khẩu', type: 'error' });
            }
        } catch (error) {
            setPwStatus({ loading: false, msg: error.message || 'Mật khẩu hiện tại không chính xác', type: 'error' });
        }
    };

    const handleToggle2Fa = async () => {
        setTwoFaLoading(true);
        const nextState = !user.is2FaEnabled;
        try {
            const res = await apiClient(`/auth/2fa/enable?enable=${nextState}`, { method: 'POST' });
            if (res.success) {
                set2FaEnabledState(nextState);
            }
        } catch (error) {
            alert(error.message || 'Lỗi khi cập nhật 2FA');
        } finally {
            setTwoFaLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[var(--mist)] pt-36 pb-24 relative overflow-hidden">
            {/* Elegant backgrounds */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full bg-[var(--gold)]/4 blur-[120px] pointer-events-none" />
            <div className="absolute bottom-10 left-0 w-[500px] h-[500px] rounded-full bg-[var(--gold)]/4 blur-[120px] pointer-events-none" />

            <div className="container-luxury max-w-4xl relative z-10">
                
                {/* Header Profile Section */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="bg-[var(--silk)] border border-[var(--gold)]/20 p-8 md:p-10 mb-8 rounded-sm flex flex-col sm:flex-row items-center gap-8 shadow-[0_12px_40px_rgba(13,31,26,0.03)]"
                >
                    <div className="w-20 h-20 rounded-full bg-[var(--mist)] border border-[var(--gold)]/30 flex items-center justify-center flex-shrink-0 shadow-inner">
                        <span className="font-serif text-2xl text-[var(--gold)] font-medium">{initials}</span>
                    </div>
                    <div className="text-center sm:text-left flex-1 space-y-1">
                        <span className="font-sans text-[9px] font-bold tracking-[0.25em] text-[var(--gold)] uppercase block">Atelier Member</span>
                        <h2 className="font-serif text-2xl text-[var(--forest)] font-medium">{user?.name}</h2>
                        <p className="text-[var(--forest)]/50 font-sans text-sm">{user?.email}</p>
                    </div>
                    <button
                        onClick={logout}
                        className="flex items-center gap-2 px-5 py-2.5 rounded-sm border border-[var(--forest)]/10 font-sans text-xs font-semibold uppercase tracking-wider text-[var(--forest)] hover:border-red-200 hover:text-red-500 transition-colors bg-white hover:bg-red-50/10"
                    >
                        <LogOut size={13} /> Đăng xuất
                    </button>
                </motion.div>

                {/* Subpage Navigation Tabs */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
                    {[
                        { id: 'profile', label: 'Hồ sơ', count: null, icon: User },
                        { id: 'fittings', label: 'Lịch hẹn', count: fittings.length, icon: Calendar },
                        { id: 'measurements', label: 'Số đo', count: measurements.length, icon: Ruler },
                        { id: 'security', label: 'Bảo mật', count: null, icon: Shield },
                    ].map((tab) => {
                        const IconComponent = tab.icon;
                        const active = activeTab === tab.id;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`p-4 border rounded-sm transition-all duration-300 flex flex-col items-center justify-center text-center gap-1.5 ${
                                    active
                                        ? 'bg-[var(--forest)] border-[var(--gold)] text-[var(--gold-pale)] shadow-md'
                                        : 'bg-[var(--silk)] border-[var(--gold)]/20 hover:border-[var(--gold)]/40 text-[var(--forest)]/70 hover:bg-white'
                                }`}
                            >
                                <IconComponent size={16} className={active ? 'text-[var(--gold)]' : 'text-[var(--gold)]/60'} />
                                <span className="font-sans text-[10px] font-bold uppercase tracking-widest">{tab.label}</span>
                                {tab.count !== null && (
                                    <span className={`text-[9px] px-2 py-0.5 rounded-full font-sans font-bold ${active ? 'bg-[var(--gold)] text-[var(--noir)]' : 'bg-[var(--gold)]/10 text-[var(--gold)]'}`}>
                                        {tab.count}
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </div>

                {/* Content Panel */}
                <div className="bg-[var(--silk)] border border-[var(--gold)]/20 rounded-sm shadow-[0_24px_70px_rgba(13,31,26,0.05)] overflow-hidden min-h-[400px]">
                    <AnimatePresence mode="wait">
                        {/* Tab 1: Profile & General Info */}
                        {activeTab === 'profile' && (
                            <motion.div
                                key="profile-tab"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.3 }}
                                className="p-8 md:p-10 space-y-8"
                            >
                                <div className="border-b border-[var(--gold)]/10 pb-4">
                                    <h3 className="font-serif text-xl italic text-[var(--forest)]">Thông tin tài khoản của bạn</h3>
                                    <p className="text-xs text-[var(--forest)]/40 font-sans mt-1">Quản lý thông tin định danh thành viên</p>
                                </div>
                                
                                <div className="divide-y divide-[var(--gold)]/10">
                                    <div className="flex items-center justify-between py-4">
                                        <span className="text-[10px] font-sans font-bold tracking-widest uppercase text-[var(--forest)]/40">Họ & tên</span>
                                        <span className="font-sans text-sm text-[var(--forest)] font-medium">{user?.name}</span>
                                    </div>
                                    <div className="flex items-center justify-between py-4">
                                        <span className="text-[10px] font-sans font-bold tracking-widest uppercase text-[var(--forest)]/40">Địa chỉ Email</span>
                                        <span className="font-sans text-sm text-[var(--forest)] font-medium">{user?.email}</span>
                                    </div>
                                    <div className="flex items-center justify-between py-4">
                                        <span className="text-[10px] font-sans font-bold tracking-widest uppercase text-[var(--forest)]/40">Mã thành viên</span>
                                        <span className="font-sans text-xs text-[var(--forest)]/50 font-mono">{user?.id}</span>
                                    </div>
                                </div>

                                <div className="pt-6 flex flex-col sm:flex-row gap-4">
                                    <Link to="/orders" className="flex-1 btn-secondary text-center py-3.5 flex items-center justify-center gap-2">
                                        <ShoppingBag size={14} /> Lịch sử mua hàng ({ordersCount})
                                    </Link>
                                    <Link to="/collections/all" className="flex-1 btn-primary text-center py-3.5">
                                        Tìm kiếm váy cưới ngay
                                    </Link>
                                </div>
                            </motion.div>
                        )}

                        {/* Tab 2: Fitting Sessions */}
                        {activeTab === 'fittings' && (
                            <motion.div
                                key="fittings-tab"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.3 }}
                                className="p-8 md:p-10 space-y-6"
                            >
                                <div className="border-b border-[var(--gold)]/10 pb-4">
                                    <h3 className="font-serif text-xl italic text-[var(--forest)]">Danh sách lịch hẹn thử váy</h3>
                                    <p className="text-xs text-[var(--forest)]/40 font-sans mt-1">Lịch hẹn tư vấn thiết kế và thử đồ tại các showroom</p>
                                </div>

                                {fittingsLoading ? (
                                    <div className="flex flex-col items-center justify-center py-16 gap-3 text-[var(--forest)]/40">
                                        <Loader2 className="animate-spin text-[var(--gold)]" size={24} />
                                        <span className="text-xs font-sans">Đang tải lịch hẹn thử váy...</span>
                                    </div>
                                ) : fittings.length === 0 ? (
                                    <div className="text-center py-16 space-y-4">
                                        <div className="w-16 h-16 bg-[var(--gold)]/5 border border-[var(--gold)]/15 rounded-full flex items-center justify-center mx-auto">
                                            <Calendar size={24} className="text-[var(--gold)]" strokeWidth={1} />
                                        </div>
                                        <div>
                                            <p className="text-sm text-[var(--forest)]/60 font-sans font-semibold">Bạn chưa đăng ký buổi thử váy nào</p>
                                            <p className="text-xs text-[var(--forest)]/40 font-sans max-w-sm mx-auto mt-1 leading-relaxed">
                                                Lịch thử váy sẽ được tạo khi bạn thuê váy cưới hoặc may đo thiết kế riêng tại Renbop.
                                            </p>
                                        </div>
                                        <Link to="/collections/all" className="inline-block btn-secondary py-3.5 px-8 mt-2">
                                            Xem các bộ sưu tập
                                        </Link>
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        {fittings.map((fit) => {
                                            const statusCfg = FITTING_STATUS_MAP[fit.status] || { label: fit.status, color: 'bg-gray-100 text-gray-800' };
                                            return (
                                                <div key={fit.id} className="bg-[var(--mist)] border border-[var(--gold)]/10 rounded-sm p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6 hover:shadow-sm hover:border-[var(--gold)]/30 transition-all duration-300">
                                                    <div className="space-y-2">
                                                        <div className="flex items-center gap-2 flex-wrap">
                                                            <span className="font-serif text-lg text-[var(--forest)] italic">{fit.productName || 'Váy cưới Couture'}</span>
                                                            <span className={`text-[9px] font-sans font-bold px-2 py-0.5 rounded-full border uppercase tracking-wider ${statusCfg.color}`}>
                                                                {statusCfg.label}
                                                            </span>
                                                        </div>
                                                        
                                                        <div className="space-y-1 font-sans text-xs text-[var(--forest)]/60">
                                                            <p>
                                                                Thời gian: <span className="font-semibold text-[var(--forest)]">{new Date(fit.fittingDate).toLocaleString('vi-VN', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' })}</span>
                                                            </p>
                                                            {fit.staffName && (
                                                                <p>
                                                                    Chuyên viên tư vấn: <span className="font-semibold text-[var(--forest)]">{fit.staffName}</span>
                                                                </p>
                                                            )}
                                                            {fit.notes && (
                                                                <p className="italic text-[var(--forest)]/40 mt-1">
                                                                    Ghi chú cô dâu: "{fit.notes}"
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div className="text-[10px] font-mono text-[var(--gold)] bg-[var(--gold)]/5 border border-[var(--gold)]/20 px-3.5 py-2 rounded-sm self-start sm:self-center tracking-wider">
                                                        LỊCH HẸN #{fit.id}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </motion.div>
                        )}

                        {/* Tab 3: Measurements */}
                        {activeTab === 'measurements' && (
                            <motion.div
                                key="measurements-tab"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.3 }}
                                className="p-8 md:p-10 space-y-6"
                            >
                                <div className="border-b border-[var(--gold)]/10 pb-4">
                                    <h3 className="font-serif text-xl italic text-[var(--forest)]">Số đo hình thể lưu trữ</h3>
                                    <p className="text-xs text-[var(--forest)]/40 font-sans mt-1">Dữ liệu số đo may đo được đồng bộ trực tiếp tại xưởng may</p>
                                </div>

                                {measureLoading ? (
                                    <div className="flex flex-col items-center justify-center py-16 gap-3 text-[var(--forest)]/40">
                                        <Loader2 className="animate-spin text-[var(--gold)]" size={24} />
                                        <span className="text-xs font-sans">Đang tải dữ liệu số đo...</span>
                                    </div>
                                ) : measurements.length === 0 ? (
                                    <div className="text-center py-16 space-y-4">
                                        <div className="w-16 h-16 bg-[var(--gold)]/5 border border-[var(--gold)]/15 rounded-full flex items-center justify-center mx-auto">
                                            <Ruler size={24} className="text-[var(--gold)]" strokeWidth={1} />
                                        </div>
                                        <div>
                                            <p className="text-sm text-[var(--forest)]/60 font-sans font-semibold">Chưa có số đo lưu trữ</p>
                                            <p className="text-xs text-[var(--forest)]/40 font-sans max-w-sm mx-auto mt-1 leading-relaxed">
                                                Khi bạn đến các showroom thử đồ, nghệ nhân dựng mẫu của chúng tôi sẽ lấy số đo trực tiếp và ghi lại tại đây.
                                            </p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-6">
                                        {femaleMeasurements.length > 0 && (
                                            <div className="space-y-4">
                                                {femaleMeasurements.map(m => <MeasurementCard key={m.id} data={m} />)}
                                            </div>
                                        )}
                                        {maleMeasurements.length > 0 && (
                                            <div className="space-y-4">
                                                {maleMeasurements.map(m => <MeasurementCard key={m.id} data={m} />)}
                                            </div>
                                        )}
                                        <p className="text-[10px] text-[var(--forest)]/40 font-sans text-center pt-2 italic">
                                            * Để cập nhật hoặc chỉnh sửa số đo mới nhất, vui lòng liên hệ nghệ nhân phụ trách tại showroom.
                                        </p>
                                    </div>
                                )}
                            </motion.div>
                        )}

                        {/* Tab 4: Security & Settings */}
                        {activeTab === 'security' && (
                            <motion.div
                                key="security-tab"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.3 }}
                                className="p-8 md:p-10 space-y-8"
                            >
                                <div className="border-b border-[var(--gold)]/10 pb-4">
                                    <h3 className="font-serif text-xl italic text-[var(--forest)]">Bảo mật tài khoản</h3>
                                    <p className="text-xs text-[var(--forest)]/40 font-sans mt-1">Cài đặt mật mã bảo vệ thông tin cá nhân</p>
                                </div>

                                {/* 2FA Authentication Toggle */}
                                <div className="bg-[var(--mist)] border border-[var(--gold)]/20 rounded-sm p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                                    <div className="space-y-1">
                                        <h4 className="font-sans text-xs font-bold text-[var(--forest)] uppercase tracking-widest flex items-center gap-2">
                                            <Smartphone size={14} className="text-[var(--gold)]" /> Xác thực bảo mật 2 lớp (2FA)
                                        </h4>
                                        <p className="text-xs text-[var(--forest)]/50 font-sans max-w-md leading-relaxed">
                                            Bảo vệ tối đa bằng cách nhận mã OTP duy nhất gửi về hòm thư điện tử mỗi lần đăng nhập.
                                        </p>
                                    </div>
                                    <button 
                                        onClick={handleToggle2Fa}
                                        disabled={twoFaLoading}
                                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${user?.is2FaEnabled ? 'bg-[var(--gold)]' : 'bg-gray-300'} disabled:opacity-50`}
                                    >
                                        <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${user?.is2FaEnabled ? 'translate-x-5' : 'translate-x-0'}`} />
                                    </button>
                                </div>

                                {/* Change Password Form */}
                                <div className="bg-[var(--silk)] border border-[var(--gold)]/20 rounded-sm p-6 space-y-6">
                                    <h4 className="font-sans text-xs font-bold text-[var(--forest)] uppercase tracking-widest flex items-center gap-2 pb-3 border-b border-[var(--gold)]/10">
                                        <Key size={14} className="text-[var(--gold)]" /> Đổi mật khẩu
                                    </h4>
                                    
                                    {pwStatus.msg && (
                                        <div className={`p-4 text-xs rounded-sm border-l-2 ${pwStatus.type === 'success' ? 'bg-emerald-50 text-emerald-700 border-emerald-300' : 'bg-red-50 text-red-700 border-red-300'}`}>
                                            {pwStatus.msg}
                                        </div>
                                    )}

                                    <form onSubmit={handlePasswordChange} className="space-y-5">
                                        <div className="space-y-1.5">
                                            <label className="text-[10px] text-[var(--forest)]/60 font-sans font-bold uppercase tracking-widest">Mật khẩu hiện tại</label>
                                            <input 
                                                type="password" 
                                                required 
                                                value={pwForm.oldPassword} 
                                                onChange={e => setPwForm({...pwForm, oldPassword: e.target.value})}
                                                className="w-full p-2.5 text-sm bg-transparent border-b border-[var(--gold)]/20 focus:border-[var(--gold)] outline-none transition-colors" 
                                            />
                                        </div>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                            <div className="space-y-1.5">
                                                <label className="text-[10px] text-[var(--forest)]/60 font-sans font-bold uppercase tracking-widest">Mật khẩu mới</label>
                                                <input 
                                                    type="password" 
                                                    required 
                                                    value={pwForm.newPassword} 
                                                    onChange={e => setPwForm({...pwForm, newPassword: e.target.value})}
                                                    className="w-full p-2.5 text-sm bg-transparent border-b border-[var(--gold)]/20 focus:border-[var(--gold)] outline-none transition-colors" 
                                                />
                                            </div>
                                            <div className="space-y-1.5">
                                                <label className="text-[10px] text-[var(--forest)]/60 font-sans font-bold uppercase tracking-widest">Xác nhận mật khẩu</label>
                                                <input 
                                                    type="password" 
                                                    required 
                                                    value={pwForm.confirm} 
                                                    onChange={e => setPwForm({...pwForm, confirm: e.target.value})}
                                                    className="w-full p-2.5 text-sm bg-transparent border-b border-[var(--gold)]/20 focus:border-[var(--gold)] outline-none transition-colors" 
                                                />
                                            </div>
                                        </div>
                                        <button 
                                            disabled={pwStatus.loading} 
                                            type="submit" 
                                            className="btn-primary py-3.5 px-8 text-xs flex items-center justify-center gap-2 mt-2 rounded-sm"
                                        >
                                            {pwStatus.loading && <Loader2 size={12} className="animate-spin" />}
                                            <span>Lưu thay đổi mật mã</span>
                                        </button>
                                    </form>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
};

export default Profile;
