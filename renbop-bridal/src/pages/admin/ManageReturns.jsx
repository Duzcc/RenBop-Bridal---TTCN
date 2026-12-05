import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { apiClient } from '../../utils/apiClient';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import {
    Loader2, RefreshCw, RotateCcw, Search, X, 
    ChevronRight, Calendar, User, Package,
    ShieldAlert, CreditCard, ChevronDown, CheckCircle2,
    Clock, Ban, Filter, AlertTriangle, Trash2
} from 'lucide-react';
import Pagination from '../../components/admin/Pagination';
import DateFilter from '../../components/admin/DateFilter';

/* ─── Config ─────────────────────────────────────────────────────── */
const STATUS_CONFIG = {
    ON_TIME: { label: 'Đúng hạn', color: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: '#10b981' },
    LATE:    { label: 'Trễ hạn',  color: 'bg-amber-50   text-amber-700   border-amber-200',    dot: '#f59e0b' },
    DAMAGED: { label: 'Hư hỏng',  color: 'bg-red-50     text-red-700     border-red-200',      dot: '#ef4444' },
};

const SEVERITY_CONFIG = {
    MINOR: { label: 'Nhẹ', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
    MODERATE: { label: 'Trung bình', color: 'bg-amber-50 text-amber-700 border-amber-200' },
    SEVERE: { label: 'Nặng', color: 'bg-orange-50 text-orange-700 border-orange-200' },
    LOST: { label: 'Mất/Hỏng', color: 'bg-red-50 text-red-700 border-red-200' }
};

const ManageReturns = () => {
    const { user } = useAuth();
    const isAdmin = user?.role === 'ADMIN' || user?.role === 'ROLE_ADMIN';

    const [returns, setReturns] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch]   = useState('');
    const [filterStatus, setFilterStatus] = useState('ALL');
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');
    const { showToast }         = useToast();
    const [selected, setSelected] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    // Damage form state
    const [showDamageForm, setShowDamageForm] = useState(false);
    const [damageForm, setDamageForm] = useState({ productItemId: '', description: '', repairCost: '', severity: 'MINOR', chargedToCustomer: true });
    const [submittingDamage, setSubmittingDamage] = useState(false);

    const getEstimatedRepairCost = (itemId, severity) => {
        if (!itemId || !selected?.rentedItems) return 0;
        const item = selected.rentedItems.find(i => i.productItemId.toString() === itemId.toString());
        if (!item) return 0;
        
        const price = item.unitPrice || 0;
        switch (severity) {
            case 'MINOR': return Math.round(price * 0.05);
            case 'MODERATE': return Math.round(price * 0.20);
            case 'SEVERE': return Math.round(price * 0.50);
            case 'LOST': return price;
            default: return 0;
        }
    };

    const handleDamageFormChange = (field, value) => {
        setDamageForm(prev => {
            const next = { ...prev, [field]: value };
            
            // If they changed productItemId or severity, auto-calc the repairCost
            if (field === 'productItemId' || field === 'severity') {
                const est = getEstimatedRepairCost(
                    field === 'productItemId' ? value : prev.productItemId,
                    field === 'severity' ? value : prev.severity
                );
                next.repairCost = est > 0 ? est.toString() : '';
            }
            return next;
        });
    };

    const handleDeleteDamage = async (damageId) => {
        if (!window.confirm('Bạn có chắc chắn muốn xóa báo cáo hư hỏng này không?')) return;
        try {
            const res = await apiClient(`/damages/${damageId}`, {
                method: 'DELETE'
            });
            if (res.success) {
                showToast('✅ Đã xóa báo cáo hư hỏng');
                fetchReturns();
                // Update selected details
                setSelected(prev => ({
                    ...prev,
                    damages: prev.damages.filter(d => d.id !== damageId)
                }));
            }
        } catch (err) {
            showToast(err.message || '❌ Lỗi khi xóa báo cáo hư hại');
        }
    };

    // eslint-disable-next-line react-hooks/exhaustive-deps -- chủ đích: chỉ chạy khi các giá trị đã liệt kê thay đổi; thêm hàm vào danh sách sẽ gọi API lặp mỗi lần render
    useEffect(() => { fetchReturns(); }, []);

    const fetchReturns = async () => {
        setLoading(true);
        try {
            const res = await apiClient('/returns');
            if (res.success) setReturns(res.data || []);
        } catch {
            showToast('❌ Không thể tải danh sách phiếu trả');
        } finally {
            setLoading(false);
        }
    };

    const handleReportDamage = async (e) => {
        e.preventDefault();
        if (!damageForm.productItemId || !damageForm.description) return;
        setSubmittingDamage(true);
        try {
            const res = await apiClient(`/damages/return/${selected.id}/product-item/${damageForm.productItemId}`, {
                method: 'POST',
                body: JSON.stringify({
                    description: damageForm.description,
                    repairCost: damageForm.repairCost ? Number(damageForm.repairCost) : null,
                    severity: damageForm.severity,
                    chargedToCustomer: damageForm.chargedToCustomer
                })
            });
            if (res.success) {
                showToast('✅ Đã ghi nhận hư hỏng');
                setShowDamageForm(false);
                setDamageForm({ productItemId: '', description: '', repairCost: '', severity: 'MINOR', chargedToCustomer: true });
                fetchReturns();
                setSelected(prev => ({...prev, damages: [...(prev.damages||[]), res.data]}));
            }
        } catch (err) {
            showToast(err.message || '❌ Lỗi khi báo cáo hư hỏng');
        } finally {
            setSubmittingDamage(false);
        }
    };

    const filtered = useMemo(() => {
        return returns.filter(r => {
            const q = search.toLowerCase();
            const matchSearch = !q ||
                r.id.toString().includes(q) ||
                r.orderId.toString().includes(q) ||
                r.customerName?.toLowerCase().includes(q);
            const matchStatus = filterStatus === 'ALL' || r.status === filterStatus;
            let matchDate = true;
            if (fromDate || toDate) {
                const rDate = r.returnDate ? new Date(r.returnDate) : new Date(r.createdAt);
                if (!isNaN(rDate.getTime())) {
                    const rDateStr = rDate.toISOString().split('T')[0];
                    if (fromDate && rDateStr < fromDate) matchDate = false;
                    if (toDate && rDateStr > toDate) matchDate = false;
                }
            }
            return matchSearch && matchStatus && matchDate;
        }).sort((a, b) => b.id - a.id);
    }, [returns, search, filterStatus, fromDate, toDate]);

    const totalPages = Math.ceil(filtered.length / itemsPerPage);
    const paginated = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    const counts = useMemo(() => {
        const c = {};
        Object.keys(STATUS_CONFIG).forEach(k => { c[k] = returns.filter(r => r.status === k).length; });
        return c;
    }, [returns]);

    const formatCurrency = (val) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val || 0);
    const formatDate = (dateStr) => {
        if (!dateStr) return '—';
        const d = new Date(dateStr);
        return isNaN(d.getTime()) ? dateStr : d.toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    };
    const formatDateOnly = (dateStr) => {
        if (!dateStr) return '—';
        const d = new Date(dateStr);
        return isNaN(d.getTime()) ? dateStr : d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
    };

    return (
        <div className="w-full h-full flex flex-col p-6 space-y-4 font-sans bg-[#f5f0ea]">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-xl font-bold text-[#0D1F1A]">Quản lý Trả đồ</h1>
                    <p className="text-[12px] font-medium text-[#6B6055] mt-0.5">
                        Hiển thị {filtered.length} trên tổng số {returns.length} phiếu trả đồ
                    </p>
                </div>
                <div className="flex gap-2">
                    <button onClick={fetchReturns} className="flex items-center gap-2 px-3 py-2 bg-white border border-[#e8dfd0] rounded-xl text-[12px] font-bold hover:bg-[#faf6f0] transition-all shadow-sm">
                        <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
                    </button>
                </div>
            </div>

            {/* Main Seamless Table Container */}
            <div className="flex-1 flex flex-col bg-white rounded-2xl border border-[#e8dfd0] shadow-sm overflow-hidden">
                {/* Search */}
                <div className="flex items-center gap-3 px-4 py-3 border-b border-[#f5f0ea] bg-white">
                    <div className="relative flex-[2] max-w-sm">
                        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9E9288]" />
                        <input value={search} onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
                            placeholder="Tìm mã phiếu, mã đơn, tên khách..."
                            className="w-full pl-8 pr-3 py-1.5 bg-[#faf6f0] border border-transparent rounded-lg text-[13px] outline-none focus:border-[#BFA06C] focus:bg-white transition-all" />
                    </div>
                    <div className="h-5 w-px bg-[#e8dfd0]" />
                    <DateFilter onFilterChange={({ fromDate, toDate }) => { setFromDate(fromDate); setToDate(toDate); setCurrentPage(1); }} />
                    <div className="h-5 w-px bg-[#e8dfd0]" />
                    <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                        {[{val:'ALL',label:'Tất cả'}, ...Object.entries(STATUS_CONFIG).map(([k,v])=>({val:k,label:v.label}))].map(({val,label}) => (
                            <button key={val} onClick={() => { setFilterStatus(val); setCurrentPage(1); }}
                                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-bold transition-all whitespace-nowrap ${filterStatus === val ? 'bg-[#f5f0ea] text-[#0D1F1A]' : 'text-[#6B6055] hover:bg-[#faf6f0]'}`}>
                                {label}
                                <span className={`text-[9px] px-1.5 py-0.5 rounded-md font-black ${filterStatus === val ? 'bg-[#e8dfd0] text-[#0D1F1A]' : 'bg-[#f5f0ea] text-[#9E9288]'}`}>
                                    {val === 'ALL' ? returns.length : (counts[val] || 0)}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Data Table */}
                <div className="flex-1 overflow-auto admin-scroll bg-[#faf6f0]">
                    <table className="w-full text-left text-[13px] border-collapse">
                        <thead className="bg-white sticky top-0 z-10 shadow-sm">
                            <tr>
                                <th className="px-5 py-3 font-bold text-[#6B6055] uppercase tracking-wider text-[10px] border-b border-[#e8dfd0]">Phiếu Trả</th>
                                <th className="px-5 py-3 font-bold text-[#6B6055] uppercase tracking-wider text-[10px] border-b border-[#e8dfd0]">Đơn gốc</th>
                                <th className="px-5 py-3 font-bold text-[#6B6055] uppercase tracking-wider text-[10px] border-b border-[#e8dfd0]">Khách hàng</th>
                                <th className="px-5 py-3 font-bold text-[#6B6055] uppercase tracking-wider text-[10px] border-b border-[#e8dfd0]">Ngày trả</th>
                                <th className="px-5 py-3 font-bold text-[#6B6055] uppercase tracking-wider text-[10px] border-b border-[#e8dfd0]">Phí trễ</th>
                                <th className="px-5 py-3 font-bold text-[#6B6055] uppercase tracking-wider text-[10px] border-b border-[#e8dfd0]">Tình trạng</th>
                                <th className="px-5 py-3 font-bold text-[#6B6055] uppercase tracking-wider text-[10px] border-b border-[#e8dfd0] text-right">Chi tiết</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white">
                            {loading ? (
                                <tr><td colSpan="7" className="py-16 text-center"><Loader2 className="animate-spin mx-auto text-[#BFA06C]" size={24} /></td></tr>
                            ) : filtered.length === 0 ? (
                                <tr><td colSpan="7" className="py-16 text-center text-[#9E9288] font-medium text-[13px]">Chưa có dữ liệu trả đồ</td></tr>
                            ) : paginated.map(r => (
                                <tr key={r.id} onClick={() => setSelected(r)} className="hover:bg-[#faf6f0] border-b border-[#f5f0ea] transition-colors cursor-pointer group relative">
                                    <td className="px-5 py-3">
                                        <div className="font-mono font-bold text-[#0D1F1A] text-[13px]">#{r.id}</div>
                                    </td>
                                    <td className="px-5 py-3 font-mono font-bold text-[#BFA06C] text-[12px]">#{r.orderId}</td>
                                    <td className="px-5 py-3">
                                        <div className="font-bold text-[#0D1F1A]">{r.customerName}</div>
                                        <div className="text-[11px] text-[#9E9288]">{r.customerEmail}</div>
                                    </td>
                                    <td className="px-5 py-3 text-[#6B6055] font-mono text-[11px]">{formatDate(r.returnDate)}</td>
                                    <td className="px-5 py-3 font-mono font-bold text-amber-600 text-[12px]">
                                        {r.lateFee > 0 ? formatCurrency(r.lateFee) : <span className="text-[#9E9288] font-normal">—</span>}
                                    </td>
                                    <td className="px-5 py-3">
                                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded border text-[11px] font-bold ${STATUS_CONFIG[r.status]?.color || ''}`}>
                                            <span className="w-1.5 h-1.5 rounded-full" style={{ background: STATUS_CONFIG[r.status]?.dot || '#999' }} />
                                            {STATUS_CONFIG[r.status]?.label || r.status}
                                        </span>
                                    </td>
                                    <td className="px-5 py-3 text-right">
                                        <button className="p-1.5 hover:bg-[#e8dfd0] rounded-lg text-[#9E9288] hover:text-[#0D1F1A] transition-all opacity-0 group-hover:opacity-100 duration-200">
                                            <ChevronRight size={16} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
                <div className="px-6 py-3 border-t border-[#e8dfd0] text-[11px] font-bold text-[#9E9288] bg-white uppercase tracking-wider flex justify-between items-center">
                    <div>Hiển thị <span className="text-[#0D1F1A]">{filtered.length}</span> phiếu trả</div>
                </div>
            </div>

            {/* Detail Drawer */}
            {selected && createPortal(
                <div className="fixed inset-0 z-[150] flex items-center justify-center bg-[#0A1612]/60 backdrop-blur-sm p-4 transition-opacity" onClick={() => { setSelected(null); setShowDamageForm(false); }}>
                    <div className="bg-white w-full max-w-[800px] h-[85vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200" onClick={e => e.stopPropagation()}>
                        <div className="flex justify-between items-center px-8 py-6 border-b border-[#f5f0ea] shrink-0">
                            <div>
                                <h2 className="text-xl font-bold text-[#0D1F1A]">Chi tiết Phiếu trả</h2>
                                <p className="text-[13px] font-mono font-bold text-[#BFA06C] mt-0.5">#{selected.id}</p>
                            </div>
                            <button onClick={() => { setSelected(null); setShowDamageForm(false); }} className="p-2.5 bg-[#f5f0ea] hover:bg-[#e8dfd0] rounded-full text-[#6B6055] transition-colors shadow-sm">
                                <X size={20} />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto admin-scroll p-8 bg-[#faf6f0] space-y-6">
                            {/* Summary Card */}
                            <div className="bg-white rounded-3xl border border-[#e8dfd0] p-6 shadow-sm flex items-center justify-between">
                                <div>
                                    <div className="text-[11px] font-black uppercase tracking-widest text-[#9E9288] mb-1">Tình trạng</div>
                                    <div className="text-lg font-black text-[#0D1F1A]">{STATUS_CONFIG[selected.status]?.label}</div>
                                </div>
                                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${STATUS_CONFIG[selected.status]?.color} bg-opacity-20`}>
                                    <RotateCcw size={28} />
                                </div>
                            </div>

                            {/* Order & Customer */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-white rounded-3xl border border-[#e8dfd0] p-5 shadow-sm">
                                    <div className="text-[10px] font-black uppercase tracking-widest text-[#9E9288] mb-2">Đơn gốc</div>
                                    <div className="text-[15px] font-bold text-[#0D1F1A]">#{selected.orderId}</div>
                                </div>
                                <div className="bg-white rounded-3xl border border-[#e8dfd0] p-5 shadow-sm">
                                    <div className="text-[10px] font-black uppercase tracking-widest text-[#9E9288] mb-2">Nhân viên nhận</div>
                                    <div className="text-[15px] font-bold text-[#0D1F1A]">{selected.receiverStaffName || 'N/A'}</div>
                                </div>
                            </div>

                            <div className="bg-white rounded-3xl border border-[#e8dfd0] p-6 shadow-sm">
                                <div className="text-[11px] font-black uppercase tracking-widest text-[#9E9288] mb-4">Thông tin khách hàng</div>
                                <div className="space-y-3">
                                    <div className="flex items-center gap-3 p-3.5 bg-[#faf6f0] rounded-2xl border border-[#f0f0f5]">
                                        <User size={16} className="text-[#BFA06C]" />
                                        <span className="font-bold text-[#0D1F1A]">{selected.customerName}</span>
                                    </div>
                                    <div className="text-[13px] text-[#6B6055] px-1 italic">{selected.customerEmail}</div>
                                </div>
                            </div>

                            {/* Rented Items List */}
                            <div className="bg-white rounded-3xl border border-[#e8dfd0] p-6 shadow-sm space-y-4">
                                <div className="text-[11px] font-black uppercase tracking-widest text-[#9E9288]">
                                    Danh sách sản phẩm thuê ({selected.rentedItems?.length || 0})
                                </div>
                                <div className="space-y-3">
                                    {selected.rentedItems?.map((item) => {
                                        // Calculate late days
                                        const returnDate = selected.returnDate ? new Date(selected.returnDate) : null;
                                        const endDate = item.rentalEndDate ? new Date(item.rentalEndDate) : null;
                                        let daysLate = 0;
                                        if (returnDate && endDate) {
                                            const d1 = new Date(returnDate.getFullYear(), returnDate.getMonth(), returnDate.getDate());
                                            const d2 = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate());
                                            const diff = d1 - d2;
                                            daysLate = Math.ceil(diff / (1000 * 60 * 60 * 24));
                                            if (daysLate < 0) daysLate = 0;
                                        }

                                        return (
                                            <div key={item.productItemId} className="p-4 bg-[#faf6f0] rounded-2xl border border-[#e8dfd0] flex flex-col md:flex-row md:items-center justify-between gap-4">
                                                <div className="flex items-start gap-3">
                                                    <div className="p-2.5 bg-white rounded-xl border border-[#e8dfd0] text-[#BFA06C] shrink-0">
                                                        <Package size={20} />
                                                    </div>
                                                    <div>
                                                        <div className="font-bold text-[#0D1F1A] text-[14px]">{item.productName}</div>
                                                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-1 text-[11px] text-[#6B6055] font-medium">
                                                            <span className="font-mono text-[#BFA06C] font-bold">SKU: {item.productSku}</span>
                                                            <span>•</span>
                                                            <span>Giá thuê: <span className="text-[#0D1F1A] font-bold">{formatCurrency(item.unitPrice)}</span></span>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Timeline / Dates */}
                                                <div className="flex flex-col items-end gap-1.5 min-w-[200px]">
                                                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#6B6055]">
                                                        <Calendar size={12} className="text-[#9E9288]" />
                                                        <span>{formatDateOnly(item.rentalStartDate)}</span>
                                                        <ChevronRight size={12} className="text-[#9E9288]" />
                                                        <span>{formatDateOnly(item.rentalEndDate)}</span>
                                                    </div>
                                                    
                                                    {daysLate > 0 ? (
                                                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[11px] font-bold">
                                                            <Clock size={12} />
                                                            Trễ {daysLate} ngày
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold">
                                                            <CheckCircle2 size={12} />
                                                            Trả đúng hạn
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Damage & Fees */}
                            <div className="bg-white rounded-3xl border border-[#e8dfd0] p-6 shadow-sm space-y-4">
                                <div className="flex justify-between items-center">
                                    <div className="text-[11px] font-black uppercase tracking-widest text-[#9E9288]">Kiểm tra hư hại ({selected.damages?.length || 0})</div>
                                    <button onClick={() => setShowDamageForm(!showDamageForm)}
                                        className="text-[11px] font-bold text-[#BFA06C] hover:text-[#b08e54] transition-colors">
                                        {showDamageForm ? 'Hủy báo cáo' : '+ Báo cáo hư hỏng'}
                                    </button>
                                </div>

                                {showDamageForm && (
                                    <form onSubmit={handleReportDamage} className="p-5 bg-[#faf6f0] rounded-2xl border border-[#e8dfd0] space-y-4 admin-fade-in">
                                        <div>
                                            <label className="block text-[11px] font-black uppercase tracking-wider text-[#9E9288] mb-1.5">Sản phẩm lỗi</label>
                                            <select required value={damageForm.productItemId} onChange={e => handleDamageFormChange('productItemId', e.target.value)}
                                                className="w-full px-3 py-2.5 bg-white border border-[#e8dfd0] rounded-xl text-[13px] font-medium outline-none focus:border-[#BFA06C]">
                                                <option value="">-- Chọn sản phẩm khách đã thuê --</option>
                                                {selected.rentedItems?.map(item => (
                                                    <option key={item.productItemId} value={item.productItemId}>
                                                        {item.productName} (SKU: {item.productSku})
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-[11px] font-black uppercase tracking-wider text-[#9E9288] mb-1.5">Mô tả tình trạng</label>
                                            <textarea required value={damageForm.description} onChange={e => handleDamageFormChange('description', e.target.value)}
                                                placeholder="VD: Rách gấu váy 5cm, dính rượu vang..." rows={2}
                                                className="w-full px-3 py-2.5 bg-white border border-[#e8dfd0] rounded-xl text-[13px] font-medium outline-none focus:border-[#BFA06C]" />
                                        </div>
                                        <div>
                                            <label className="block text-[11px] font-black uppercase tracking-wider text-[#9E9288] mb-1.5">Mức độ hư hại</label>
                                            <select required value={damageForm.severity} onChange={e => handleDamageFormChange('severity', e.target.value)}
                                                className="w-full px-3 py-2.5 bg-white border border-[#e8dfd0] rounded-xl text-[13px] font-medium outline-none focus:border-[#BFA06C]">
                                                <option value="MINOR">Nhẹ (5% giá trị thuê)</option>
                                                <option value="MODERATE">Trung bình (20% giá trị thuê)</option>
                                                <option value="SEVERE">Nặng (50% giá trị thuê)</option>
                                                <option value="LOST">Mất / Hỏng hoàn toàn (100% giá trị thuê)</option>
                                            </select>
                                            <div className="text-[11px] text-[#9E9288] mt-1 font-medium">
                                                * Hướng dẫn mức độ: <span className="font-bold">Nhẹ</span> (vết bẩn nhỏ - 5%), <span className="font-bold">Trung bình</span> (vết rách chỉ - 20%), <span className="font-bold">Nặng</span> (rách vải lớn - 50%), <span className="font-bold">Mất/Hỏng</span> (100%).
                                            </div>
                                        </div>
                                        <div className="flex gap-4">
                                            <div className="flex-1">
                                                <label className="block text-[11px] font-black uppercase tracking-wider text-[#9E9288] mb-1.5">Phí phạt (Tùy chỉnh - Bỏ trống để tự động tính)</label>
                                                <input type="number" min="0" value={damageForm.repairCost} onChange={e => handleDamageFormChange('repairCost', e.target.value)}
                                                    placeholder="Tự động tính dựa theo mức độ" className="w-full px-3 py-2.5 bg-white border border-[#e8dfd0] rounded-xl text-[13px] font-medium outline-none focus:border-[#BFA06C]" />
                                            </div>
                                        </div>
                                        <label className="flex items-center gap-2 cursor-pointer mt-2">
                                            <input type="checkbox" checked={damageForm.chargedToCustomer} onChange={e => handleDamageFormChange('chargedToCustomer', e.target.checked)} 
                                                className="accent-[#BFA06C] w-4 h-4 rounded" />
                                            <span className="text-[12px] font-bold text-[#0D1F1A]">Thu tiền khách hàng</span>
                                        </label>
                                        <button type="submit" disabled={submittingDamage}
                                            className="w-full py-2.5 bg-[#0D1F1A] text-white rounded-xl text-[13px] font-bold hover:bg-black transition-colors disabled:opacity-50 flex justify-center items-center gap-2">
                                            {submittingDamage ? <Loader2 size={16} className="animate-spin" /> : <AlertTriangle size={16} />}
                                            Lưu Báo Cáo
                                        </button>
                                    </form>
                                )}
                                {selected.damages && selected.damages.length > 0 ? (
                                    <div className="space-y-3">
                                        {selected.damages.map((d, idx) => (
                                            <div key={idx} className="p-4 bg-red-50 rounded-2xl border border-red-100 flex flex-col gap-2">
                                                <div className="flex justify-between items-start">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <span className="text-[11px] font-mono font-bold text-red-700 uppercase tracking-tight">
                                                            SKU: {d.productSku}
                                                        </span>
                                                        <span className={`inline-flex items-center px-1.5 py-0.5 rounded border text-[9px] font-black uppercase tracking-wider ${SEVERITY_CONFIG[d.severity]?.color || 'bg-gray-50 text-gray-700 border-gray-200'}`}>
                                                            {SEVERITY_CONFIG[d.severity]?.label || d.severity}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-[13px] font-black text-red-700">{formatCurrency(d.repairCost)}</span>
                                                        {isAdmin && (
                                                            <button 
                                                                onClick={() => handleDeleteDamage(d.id)}
                                                                className="p-1 text-red-400 hover:text-red-700 hover:bg-red-100 rounded transition-colors"
                                                                title="Xóa báo cáo"
                                                            >
                                                                <Trash2 size={14} />
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                                <p className="text-[12px] text-red-600 font-medium italic">"{d.description}"</p>
                                                {d.chargedToCustomer && (
                                                    <div className="flex items-center gap-1.5 text-[10px] font-bold text-red-500 bg-white/50 w-fit px-2 py-0.5 rounded">
                                                        <ShieldAlert size={10} /> Đã tính phí cho khách
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="p-8 text-center bg-emerald-50 rounded-3xl border border-emerald-100">
                                        <CheckCircle2 size={32} className="text-emerald-500 mx-auto mb-2" />
                                        <p className="text-emerald-700 font-bold text-[13px]">Sản phẩm còn nguyên vẹn</p>
                                    </div>
                                )}
                            </div>

                            {/* Total Fee Section */}
                            <div className="bg-[#0D1F1A] rounded-3xl p-6 text-white shadow-xl shadow-black/20">
                                <div className="flex justify-between text-[13px] opacity-60 mb-2 items-center">
                                                    <div className="flex items-center gap-1.5 relative group cursor-help">
                                                        <span>Phí trễ hạn:</span>
                                                        <ShieldAlert size={14} className="text-[#BFA06C]" />
                                                        <div className="absolute bottom-full left-0 mb-2 w-64 p-3 bg-white text-[#0D1F1A] text-[11px] rounded-xl shadow-lg border border-[#e8dfd0] opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                                                            <p className="font-bold mb-1 text-[12px]">Quy tắc tính phí trễ:</p>
                                                            <ul className="list-disc pl-4 space-y-1 text-[#6B6055]">
                                                                <li>1-3 ngày: <span className="font-bold text-[#0D1F1A]">50k/ngày</span></li>
                                                                <li>4-7 ngày: <span className="font-bold text-[#0D1F1A]">100k/ngày</span></li>
                                                                <li>Trên 7 ngày: <span className="font-bold text-[#0D1F1A]">200k/ngày</span></li>
                                                            </ul>
                                                            <div className="absolute -bottom-1.5 left-4 w-3 h-3 bg-white border-b border-r border-[#e8dfd0] rotate-45" />
                                                        </div>
                                                    </div>
                                                    <span>{formatCurrency(selected.lateFee)}</span>
                                                </div>
                                <div className="flex justify-between text-[13px] opacity-60 mb-4">
                                    <span>Phí hư hại:</span>
                                    <span>{formatCurrency(selected.damages?.reduce((acc, d) => acc + (d.chargedToCustomer ? d.repairCost : 0), 0))}</span>
                                </div>
                                <div className="flex justify-between items-center pt-4 border-t border-white/10">
                                    <span className="text-[15px] font-bold">Tổng phí phát sinh:</span>
                                    <span className="text-2xl font-black text-[#BFA06C]">{formatCurrency(selected.lateFee + selected.damages?.reduce((acc, d) => acc + (d.chargedToCustomer ? d.repairCost : 0), 0))}</span>
                                </div>
                            </div>
                        </div>

                        <div className="px-8 py-6 border-t border-[#f5f0ea] bg-white shrink-0">
                            <button onClick={() => { setSelected(null); setShowDamageForm(false); }}
                                className="w-full px-6 py-3.5 bg-[#f5f0ea] hover:bg-[#e8dfd0] text-[#0D1F1A] rounded-2xl font-bold transition-all text-[13px]">
                                Đóng chi tiết
                            </button>
                        </div>
                    </div>
                </div>,
                document.body
            )}
        </div>
    );
};

export default ManageReturns;
