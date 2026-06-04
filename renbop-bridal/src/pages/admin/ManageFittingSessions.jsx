import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { apiClient } from '../../utils/apiClient';
import { useToast } from '../../context/ToastContext';
import {
    Loader2, RefreshCw, Calendar, Search, X,
    Plus, CheckCircle2, Clock, Ban, ChevronDown, Trash2, Video, Link as LinkIcon, Filter, MapPin
} from 'lucide-react';
import Pagination from '../../components/admin/Pagination';
import DateFilter from '../../components/admin/DateFilter';

/* ─── Config ─────────────────────────────────────────────────────── */
const STATUS_CONFIG = {
    SCHEDULED: { 
        label: 'Đã Lên Lịch',     
        color: 'bg-[#faf7f2] text-[#b39254] border-[#f0e5cf]', 
        dot: '#c9a96e' 
    },
    COMPLETED: { 
        label: 'Hoàn Thành',  
        color: 'bg-[#f0fcf6] text-[#16a34a] border-[#dafbeb]', 
        dot: '#16a34a' 
    },
    CANCELLED: { 
        label: 'Đã Hủy Lịch',      
        color: 'bg-[#fff5f5] text-[#e03131] border-[#ffe3e3]', 
        dot: '#e03131' 
    },
};

const FORM_INIT = { fittingDate: '', notes: '', status: 'SCHEDULED', isVirtual: false, meetingLink: '' };
const EDIT_FORM_INIT = { fittingDate: '', notes: '', status: 'SCHEDULED', isVirtual: false, meetingLink: '' };

const parseNotes = (rawNotes) => {
    if (!rawNotes) return { isVirtual: false, meetingLink: '', notes: '' };
    const match = rawNotes.match(/^\[VIRTUAL\] Link: (.*?) \| ([\s\S]*)$/);
    if (match) {
        return { isVirtual: true, meetingLink: match[1].trim(), notes: match[2] };
    }
    const matchNoNote = rawNotes.match(/^\[VIRTUAL\] Link: (.*?)$/);
    if (matchNoNote) {
        return { isVirtual: true, meetingLink: matchNoNote[1].trim(), notes: '' };
    }
    return { isVirtual: false, meetingLink: '', notes: rawNotes };
};

const buildNotes = (isVirtual, meetingLink, notes) => {
    if (isVirtual) {
        if (notes) return `[VIRTUAL] Link: ${meetingLink} | ${notes}`;
        return `[VIRTUAL] Link: ${meetingLink}`;
    }
    return notes;
};

/* ─── Confirm Dialog ─────────────────────────────────────────────── */
const ConfirmDialog = ({ message, onConfirm, onCancel }) => createPortal(
    <div className="fixed inset-0 z-[300] flex items-center justify-center bg-[#0d0e1a]/40 backdrop-blur-md p-4 animate-fade-in">
        <div className="bg-white rounded-3xl border border-[#e8e8f0] shadow-2xl w-full max-w-sm p-6 overflow-hidden transform scale-100 transition-all">
            <div className="flex items-center justify-center w-12 h-12 rounded-full bg-red-50 text-red-500 mb-4 mx-auto">
                <Ban size={22} />
            </div>
            <h3 className="text-[16px] font-serif text-center font-bold text-[#0d0e17] mb-2">Xác Nhận Hủy Lịch</h3>
            <p className="text-[13px] text-center font-medium text-[#6b6b80] mb-6 leading-relaxed px-2">{message}</p>
            <div className="flex gap-3">
                <button onClick={onCancel} className="flex-1 py-2.5 bg-[#f4f4f8] hover:bg-[#e8e8f0] rounded-xl font-bold text-[12px] text-[#6b6b80] transition-colors">Đóng</button>
                <button onClick={onConfirm} className="flex-1 py-2.5 bg-red-500 text-white rounded-xl font-bold text-[12px] hover:bg-red-600 transition-colors shadow-sm shadow-red-200">Hủy Lịch</button>
            </div>
        </div>
    </div>,
    document.body
);

/* ─── Main Component ─────────────────────────────────────────────── */
const ManageFittingSessions = () => {
    const [sessions, setSessions] = useState([]);
    const [loading, setLoading]   = useState(true);
    const { showToast }           = useToast();
    const [selected, setSelected] = useState(null);
    const [updating, setUpdating] = useState(null);
    const [filterStatus, setFilter] = useState('ALL');
    const [search, setSearch]     = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');

    const [scheduleModal, setScheduleModal] = useState(null);
    const [form, setForm]         = useState(FORM_INIT);
    const [isSaving, setIsSaving] = useState(false);

    // Edit modal
    const [editModal, setEditModal]   = useState(null); // session to edit
    const [editForm, setEditForm]     = useState(EDIT_FORM_INIT);
    const [isEditSaving, setEditSaving] = useState(false);

    // Confirm dialog
    const [confirmData, setConfirmData] = useState(null); // { message, onConfirm }

    useEffect(() => { fetchAll(); }, []);

    const fetchAll = async () => {
        setLoading(true);
        try {
            const res = await apiClient('/fitting-sessions');
            if (res.success) setSessions(res.data || []);
        } catch {
            showToast('❌ Không thể tải danh sách lịch hẹn');
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (sessionId, newStatus) => {
        setUpdating(sessionId);
        try {
            const target = sessions.find(s => s.id === sessionId);
            if (!target) return;
            const payload = { fittingDate: target.fittingDate, notes: target.notes, status: newStatus };
            const res = await apiClient(`/fitting-sessions/${sessionId}`, { method: 'PUT', body: JSON.stringify(payload) });
            if (res.success) {
                setSessions(prev => prev.map(s => s.id === sessionId ? { ...s, status: newStatus } : s));
                if (selected?.id === sessionId) setSelected(s => ({ ...s, status: newStatus }));
                showToast(`✅ Đập nhật thành công → ${STATUS_CONFIG[newStatus]?.label}`);
            }
        } catch (err) {
            showToast(`❌ Lỗi: ${err.message}`);
        } finally {
            setUpdating(null);
        }
    };

    const handleScheduleSubmit = async (e) => {
        e.preventDefault();
        if (!scheduleModal) return;
        setIsSaving(true);
        try {
            const finalNotes = buildNotes(form.isVirtual, form.meetingLink, form.notes);
            const payload = { fittingDate: new Date(form.fittingDate).toISOString(), notes: finalNotes, status: form.status };
            
            // If scheduleModal is -1 (meaning new manual booking independent of order)
            const endpoint = scheduleModal === -1 
                ? `/fitting-sessions` 
                : `/fitting-sessions/tailoring-order/${scheduleModal}`;
                
            const res = await apiClient(endpoint, { method: 'POST', body: JSON.stringify(payload) });
            if (res.success) {
                showToast('✅ Tạo lịch hẹn thử đồ thành công');
                setScheduleModal(null);
                setForm(FORM_INIT);
                fetchAll();
            }
        } catch (err) {
            showToast(`❌ Lỗi: ${err.message}`);
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async (id) => {
        setConfirmData({
            message: 'Bạn có chắc chắn muốn hủy lịch hẹn này khỏi hệ thống? Hành động này sẽ không thể hoàn tác.',
            onConfirm: async () => {
                setConfirmData(null);
                try {
                    const res = await apiClient(`/fitting-sessions/${id}`, { method: 'DELETE' });
                    if (res.success) {
                        setSessions(prev => prev.filter(s => s.id !== id));
                        if (selected?.id === id) setSelected(null);
                        showToast('✅ Đã hủy lịch hẹn');
                    }
                } catch (err) { showToast(`❌ Lỗi: ${err.message}`); }
            }
        });
    };

    const openEditModal = (session) => {
        const localDate = session.fittingDate
            ? new Date(session.fittingDate).toISOString().slice(0, 16)
            : '';
        const parsed = parseNotes(session.notes);
        setEditForm({ fittingDate: localDate, notes: parsed.notes, status: session.status, isVirtual: parsed.isVirtual, meetingLink: parsed.meetingLink });
        setEditModal(session);
    };

    const handleEditSubmit = async (e) => {
        e.preventDefault();
        setEditSaving(true);
        try {
            const finalNotes = buildNotes(editForm.isVirtual, editForm.meetingLink, editForm.notes);
            const payload = { fittingDate: new Date(editForm.fittingDate).toISOString(), notes: finalNotes, status: editForm.status };
            const res = await apiClient(`/fitting-sessions/${editModal.id}`, { method: 'PUT', body: JSON.stringify(payload) });
            if (res.success) {
                const updated = { ...editModal, ...payload, fittingDate: payload.fittingDate };
                setSessions(prev => prev.map(s => s.id === editModal.id ? updated : s));
                if (selected?.id === editModal.id) setSelected(updated);
                showToast('✅ Cập nhật thông tin lịch hẹn thành công');
                setEditModal(null);
            }
        } catch (err) { showToast(`❌ Lỗi: ${err.message}`); }
        finally { setEditSaving(false); }
    };

    const filtered = useMemo(() => {
        setCurrentPage(1);
        return sessions
            .filter(s => filterStatus === 'ALL' || s.status === filterStatus)
            .filter(s => !search || [s.customerName, s.productName, s.staffName, String(s.id)]
                .some(v => v?.toLowerCase().includes(search.toLowerCase())))
            .filter(s => {
                if (!fromDate && !toDate) return true;
                const d = new Date(s.fittingDate || s.createdAt);
                if (isNaN(d.getTime())) return true;
                const dStr = d.toISOString().split('T')[0];
                if (fromDate && dStr < fromDate) return false;
                if (toDate && dStr > toDate) return false;
                return true;
            })
            .sort((a, b) => new Date(b.fittingDate || 0) - new Date(a.fittingDate || 0));
    }, [sessions, filterStatus, search, fromDate, toDate]);

    const totalPages = Math.ceil(filtered.length / itemsPerPage);
    const paginated = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    const counts = useMemo(() => {
        const c = {};
        Object.keys(STATUS_CONFIG).forEach(k => { c[k] = sessions.filter(s => s.status === k).length; });
        return c;
    }, [sessions]);

    const formatDate = (d) => d ? new Date(d).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';

    return (
        <div className="w-full h-full flex flex-col p-6 space-y-6 font-sans" style={{ backgroundColor: 'var(--admin-content-bg)' }}>
            
            {/* Elegant Premium Header */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-serif font-black text-[#0d0e17] tracking-tight">
                        Lịch Thử Đồ & Tư Vấn
                    </h1>
                    <p className="text-[12.5px] font-medium text-[#6b6b80] mt-1.5 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#c9a96e] inline-block"></span>
                        Tổng số {sessions.length} lượt hẹn · 
                        <span className="text-[#c9a96e] font-bold"> {counts['SCHEDULED'] || 0} lịch sắp diễn ra</span>
                    </p>
                </div>
                <div className="flex gap-2.5">
                    <button onClick={fetchAll} className="flex items-center justify-center w-10 h-10 bg-white border border-[#e8e8f0] rounded-xl text-[#0d0e17] hover:bg-[#fcfbf9] hover:border-[#c9a96e]/30 transition-all shadow-sm active:scale-95">
                        <RefreshCw size={15} className={loading ? 'animate-spin text-[#c9a96e]' : 'text-[#6b6b80]'} />
                    </button>
                    <button onClick={() => { setScheduleModal(-1); setForm(FORM_INIT); }}
                        className="flex items-center gap-2 bg-[#0d0e17] hover:bg-black text-white px-5 py-2.5 rounded-xl text-[12px] font-bold transition-all shadow-md shadow-black/5 hover:-translate-y-0.5 active:translate-y-0">
                        <Plus size={15} /> Thiết Lập Lịch Mới
                    </button>
                </div>
            </div>

            {/* Premium Gold Accent Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {Object.entries(STATUS_CONFIG).map(([key, cfg]) => {
                    const active = filterStatus === key;
                    return (
                        <div key={key} 
                            className={`bg-white rounded-2xl border p-5 flex items-center justify-between shadow-sm transition-all duration-300 cursor-pointer ${
                                active 
                                    ? 'border-[#c9a96e] shadow-md shadow-[#c9a96e]/5 -translate-y-1' 
                                    : 'border-[#e8e8f0] hover:border-[#c9a96e]/35 hover:-translate-y-0.5'
                            }`}
                            onClick={() => setFilter(active ? 'ALL' : key)}>
                            <div className="flex items-center gap-4">
                                <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-transform"
                                    style={{ background: `${cfg.dot}10` }}>
                                    {key === 'SCHEDULED' ? <Clock size={18} style={{ color: cfg.dot }} /> :
                                     key === 'COMPLETED' ? <CheckCircle2 size={18} style={{ color: cfg.dot }} /> :
                                     <Ban size={18} style={{ color: cfg.dot }} />}
                                </div>
                                <div>
                                    <div className="text-[10px] font-black uppercase tracking-widest text-[#9999b0] mb-1">{cfg.label}</div>
                                    <div className="text-2xl font-black text-[#0d0e17] leading-none">{counts[key] || 0}</div>
                                </div>
                            </div>
                            
                            {/* Decorative active radio style */}
                            <div className={`w-5 h-5 rounded-full border flex items-center justify-center transition-all ${
                                active ? 'border-[#c9a96e] bg-[#c9a96e]/5' : 'border-[#e8e8f0]'
                            }`}>
                                {active && <div className="w-2.5 h-2.5 rounded-full bg-[#c9a96e]" />}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Main Seamless Card Container */}
            <div className="flex-1 flex flex-col bg-white rounded-3xl border border-[#e8e8f0] shadow-sm overflow-hidden min-h-[400px]">
                
                {/* Advanced Filter Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 border-b border-[#f4f4f8] bg-white">
                    <div className="flex items-center gap-3 flex-1 min-w-[280px] max-w-md">
                        <div className="relative w-full">
                            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9999b0]" />
                            <input value={search} onChange={e => setSearch(e.target.value)}
                                placeholder="Tìm kiếm theo tên cô dâu, nhân viên..."
                                className="w-full pl-9 pr-4 py-2 bg-[#f8f8fc] border border-transparent rounded-xl text-[13px] text-[#0d0e17] font-medium placeholder-[#9999b0] outline-none focus:border-[#c9a96e]/40 focus:bg-white transition-all shadow-inner" />
                        </div>
                    </div>
                    
                    <div className="flex items-center gap-3 flex-wrap">
                        <div className="flex items-center bg-[#f8f8fc] rounded-xl p-1 shadow-inner border border-[#f0f0f5]">
                            {['ALL', ...Object.keys(STATUS_CONFIG)].map(s => (
                                <button key={s} onClick={() => setFilter(s)}
                                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-bold transition-all whitespace-nowrap ${
                                        filterStatus === s 
                                            ? 'bg-white text-[#0d0e17] shadow-sm' 
                                            : 'text-[#6b6b80] hover:text-[#0d0e17] hover:bg-white/50'
                                    }`}>
                                    {s === 'ALL' ? 'Tất cả' : STATUS_CONFIG[s].label}
                                    <span className={`text-[9px] px-1.5 py-0.5 rounded font-black transition-colors ${
                                        filterStatus === s 
                                            ? 'bg-[#f4f4f8] text-[#c9a96e]' 
                                            : 'bg-[#eaeaf0] text-[#9999b0]'
                                    }`}>
                                        {s === 'ALL' ? sessions.length : (counts[s] || 0)}
                                    </span>
                                </button>
                            ))}
                        </div>
                        
                        <div className="h-6 w-px bg-[#e8e8f0] hidden sm:block" />
                        <div className="flex items-center bg-white border border-[#e8e8f0] rounded-xl p-1.5 shadow-sm">
                            <DateFilter onFilterChange={({ fromDate, toDate }) => { setFromDate(fromDate); setToDate(toDate); setCurrentPage(1); }} />
                        </div>
                    </div>
                </div>

                {/* Data Table */}
                <div className="flex-1 overflow-auto admin-scroll bg-white">
                    <table className="w-full text-left text-[13px] border-collapse">
                        <thead>
                            <tr className="bg-[#fafafc] border-b border-[#f4f4f8]">
                                <th className="pl-6 pr-4 py-3.5 font-bold text-[#6b6b80] uppercase tracking-wider text-[10px]">ID</th>
                                <th className="px-4 py-3.5 font-bold text-[#6b6b80] uppercase tracking-wider text-[10px]">Cô Dâu</th>
                                <th className="px-4 py-3.5 font-bold text-[#6b6b80] uppercase tracking-wider text-[10px]">Sản Phẩm & Đơn Hàng</th>
                                <th className="px-4 py-3.5 font-bold text-[#6b6b80] uppercase tracking-wider text-[10px]">Nhân Viên Phụ Trách</th>
                                <th className="px-4 py-3.5 font-bold text-[#6b6b80] uppercase tracking-wider text-[10px]">Ngày Giờ Hẹn</th>
                                <th className="px-4 py-3.5 font-bold text-[#6b6b80] uppercase tracking-wider text-[10px]">Hình Thức</th>
                                <th className="px-4 py-3.5 font-bold text-[#6b6b80] uppercase tracking-wider text-[10px]">Trạng Thái</th>
                                <th className="pl-4 pr-6 py-3.5 font-bold text-[#6b6b80] uppercase tracking-wider text-[10px] text-right">Thao Tác</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="8" className="py-24 text-center">
                                        <div className="inline-flex flex-col items-center gap-3">
                                            <Loader2 className="animate-spin text-[#c9a96e]" size={28} />
                                            <span className="text-[12px] font-bold text-[#9999b0]">Đang tải dữ liệu lịch hẹn...</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : filtered.length === 0 ? (
                                <tr>
                                    <td colSpan="8" className="py-24 text-center">
                                        <div className="inline-flex flex-col items-center gap-3">
                                            <Calendar className="text-[#9999b0]" size={32} />
                                            <span className="text-[13px] text-[#9999b0] font-bold">Không tìm thấy thông tin lịch hẹn nào</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : paginated.map(s => {
                                const cfg = STATUS_CONFIG[s.status] || {};
                                const parsed = parseNotes(s.notes);
                                return (
                                    <tr key={s.id} className="hover:bg-[#fcfbf9]/60 border-b border-[#f8f8fa] transition-colors group relative">
                                        <td className="pl-6 pr-4 py-4" onClick={() => setSelected(s)}>
                                            <span className="font-mono font-bold text-[#0d0e17] text-[12.5px] cursor-pointer group-hover:text-[#c9a96e] transition-colors">#{s.id}</span>
                                            {s.tailoringOrderId && <div className="text-[9.5px] font-mono font-bold text-[#9999b0] mt-1 bg-[#f4f4f8] px-1.5 py-0.5 rounded w-fit">Phiếu may #{s.tailoringOrderId}</div>}
                                        </td>
                                        <td className="px-4 py-4" onClick={() => setSelected(s)}>
                                            <div className="flex items-center gap-3">
                                                <div className="w-8.5 h-8.5 rounded-full flex items-center justify-center text-[11px] font-bold text-white uppercase shrink-0 shadow-sm transition-transform group-hover:scale-105"
                                                    style={{ background: 'linear-gradient(135deg, #c9a96e, #e2c08a)' }}>
                                                    {(s.customerName || '?')[0]}
                                                </div>
                                                <span className="font-bold text-[#0d0e17] text-[13px] cursor-pointer group-hover:underline decoration-[#c9a96e]/30 underline-offset-2">{s.customerName || 'N/A'}</span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-4" onClick={() => setSelected(s)}>
                                            <div className="font-bold text-[#0d0e17] cursor-pointer text-[13px] line-clamp-1">{s.productName || '(Tư Vấn Thiết Kế)'}</div>
                                            {s.orderId && <div className="text-[10.5px] font-mono text-[#9999b0] mt-0.5">Đơn hàng #{s.orderId}</div>}
                                        </td>
                                        <td className="px-4 py-4" onClick={() => setSelected(s)}>
                                            {s.staffName ? (
                                                <div className="flex items-center gap-2 cursor-pointer">
                                                    <div className="w-5.5 h-5.5 rounded-full bg-[#f4f4f8] border border-[#e8e8f0] flex items-center justify-center text-[9px] font-bold text-[#6b6b80] shadow-sm">{s.staffName[0]}</div>
                                                    <span className="font-bold text-[#5e5e70] text-[12px]">{s.staffName}</span>
                                                </div>
                                            ) : <span className="text-[#9999b0] text-[12px] font-medium italic">(Chưa gán nhân sự)</span>}
                                        </td>
                                        <td className="px-4 py-4 font-mono text-[#6b6b80] text-[11.5px]" onClick={() => setSelected(s)}>
                                            {formatDate(s.fittingDate)}
                                        </td>
                                        <td className="px-4 py-4" onClick={() => setSelected(s)}>
                                            {parsed.isVirtual ? (
                                                <div className="inline-flex items-center gap-1 text-[11px] font-bold text-[#228be6] bg-[#e7f5ff] px-2 py-0.5 rounded-md border border-[#d0ebff]">
                                                    <Video size={11} /> Trực Tuyến
                                                </div>
                                            ) : (
                                                <div className="inline-flex items-center gap-1 text-[11px] font-bold text-[#6b6b80] bg-[#f4f4f8] px-2 py-0.5 rounded-md border border-[#e8e8f0]">
                                                    <MapPin size={11} /> Tại Showroom
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-4 py-4" onClick={() => setSelected(s)}>
                                            <div className="cursor-pointer">
                                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${cfg.color}`}>
                                                    <span className="w-1.5 h-1.5 rounded-full" style={{ background: cfg.dot }} />
                                                    {cfg.label}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="pl-4 pr-6 py-4 text-right">
                                            <div className="flex justify-end items-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 gap-2">
                                                {updating === s.id ? (
                                                    <Loader2 className="animate-spin text-[#c9a96e]" size={16} />
                                                ) : (
                                                    <div className="relative inline-block">
                                                        <select value={s.status} onChange={e => handleStatusUpdate(s.id, e.target.value)}
                                                            className="appearance-none bg-[#f8f8fc] border border-[#e8e8f0] rounded-lg text-[11px] font-bold px-2.5 py-1 pr-7 outline-none focus:border-[#c9a96e] focus:bg-white cursor-pointer hover:bg-[#eaeaf0] transition-colors text-[#0d0e17] shadow-sm">
                                                            {Object.entries(STATUS_CONFIG).map(([val, { label }]) => (
                                                                <option key={val} value={val}>{label}</option>
                                                            ))}
                                                        </select>
                                                        <ChevronDown size={10} className="absolute right-2 top-1/2 -translate-y-1/2 text-[#6b6b80] pointer-events-none" />
                                                    </div>
                                                )}
                                                <button onClick={() => openEditModal(s)}
                                                    className="p-1.5 text-[#9999b0] hover:text-[#c9a96e] hover:bg-[#faf7f0] rounded-lg transition-colors border border-transparent hover:border-[#c9a96e]/10" title="Chỉnh sửa lịch hẹn">
                                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                                                </button>
                                                <button onClick={() => handleDelete(s.id)}
                                                    className="p-1.5 text-[#9999b0] hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-100" title="Hủy lịch hẹn">
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
                {!loading && filtered.length > 0 && (
                    <div className="px-6 py-3.5 border-t border-[#e8e8f0] text-[10px] font-black text-[#9999b0] bg-[#fafafc] uppercase tracking-widest flex justify-between items-center">
                        <div>Hiển thị <span className="text-[#0d0e17]">{filtered.length}</span> trên tổng {sessions.length} lượt hẹn</div>
                    </div>
                )}
            </div>

            {/* Detail Drawer - Slide in luxury layout */}
            {selected && createPortal(
                <div className="fixed inset-0 z-[100] flex items-center justify-end bg-[#0d0e1a]/40 backdrop-blur-sm transition-opacity" onClick={() => setSelected(null)}>
                    <div className="bg-white w-full max-w-[500px] h-full shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-right duration-300" onClick={e => e.stopPropagation()}>
                        
                        <div className="flex justify-between items-center px-6 py-5 border-b border-[#f4f4f8]">
                            <div>
                                <h2 className="text-[17px] font-serif font-bold text-[#0d0e17]">
                                    Chi Tiết Lịch Hẹn
                                </h2>
                                <p className="text-[11.5px] text-[#9999b0] font-mono mt-0.5">Mã số: #{selected.id}</p>
                            </div>
                            <button onClick={() => setSelected(null)} className="w-9 h-9 flex items-center justify-center bg-[#f4f4f8] hover:bg-[#e8e8f0] rounded-full text-[#6b6b80] hover:text-[#0d0e17] transition-all active:scale-90">
                                <X size={16} />
                            </button>
                        </div>
                        
                        <div className="flex-1 overflow-y-auto admin-scroll bg-[#fafafc] p-6 space-y-5">
                            
                            {/* Customer Profile Card */}
                            <div className="bg-white p-5 rounded-2xl border border-[#e8e8f0] shadow-sm relative overflow-hidden">
                                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#c9a96e] to-[#e2c08a]" />
                                <div className="flex items-center gap-4 mb-4">
                                    <div className="w-12 h-12 rounded-full flex items-center justify-center text-[14px] font-bold text-white uppercase shrink-0 shadow-sm"
                                        style={{ background: 'linear-gradient(135deg, #c9a96e, #e2c08a)' }}>
                                        {(selected.customerName || '?')[0]}
                                    </div>
                                    <div>
                                        <h4 className="text-[14px] font-bold text-[#0d0e17]">{selected.customerName || 'N/A'}</h4>
                                        <p className="text-[11px] font-medium text-[#9999b0] mt-0.5">Cô dâu thương hiệu Renbop</p>
                                    </div>
                                </div>
                                
                                <div className="grid grid-cols-2 gap-4 text-[12.5px] pt-3 border-t border-[#f4f4f8]">
                                    <div>
                                        <span className="text-[#9999b0] block text-[9.5px] font-bold uppercase tracking-wider mb-1">Dịch Vụ</span>
                                        <div className="font-bold text-[#0d0e17]">{selected.productName || 'Tư Vấn Thiết Kế'}</div>
                                    </div>
                                    <div>
                                        <span className="text-[#9999b0] block text-[9.5px] font-bold uppercase tracking-wider mb-1">Nhân Viên Phụ Trách</span>
                                        <div className="font-bold text-[#0d0e17]">{selected.staffName || '(Chưa gán)'}</div>
                                    </div>
                                </div>
                            </div>

                            {/* Booking Info Details */}
                            <div className="bg-white p-5 rounded-2xl border border-[#e8e8f0] shadow-sm space-y-4">
                                <h3 className="text-[10px] font-black uppercase tracking-widest text-[#9999b0] border-b border-[#f4f4f8] pb-2.5">Thời Gian & Địa Điểm</h3>
                                <div className="grid grid-cols-1 gap-4">
                                    <div>
                                        <span className="text-[#9999b0] block text-[9.5px] font-bold uppercase tracking-wider mb-1">Ngày & Giờ Thử</span>
                                        <div className="font-bold text-[#c9a96e] text-[15px] font-mono">{formatDate(selected.fittingDate)}</div>
                                    </div>
                                    <div>
                                        <span className="text-[#9999b0] block text-[9.5px] font-bold uppercase tracking-wider mb-1">Hình thức tư vấn</span>
                                        {(() => {
                                            const parsed = parseNotes(selected.notes);
                                            return (
                                                <div className="bg-[#fafafc] rounded-xl p-3.5 text-[12.5px] border border-[#e8e8f0] space-y-3 mt-1.5">
                                                    {parsed.isVirtual ? (
                                                        <div className="flex flex-col gap-2">
                                                            <div className="flex items-center gap-2 text-blue-700 bg-blue-50/50 px-3 py-2 rounded-lg font-bold border border-blue-100 w-fit text-[11.5px]">
                                                                <Video size={14} /> Tư Vấn Trực Tuyến (Online)
                                                            </div>
                                                            {parsed.meetingLink && (
                                                                <a href={parsed.meetingLink} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 px-3 py-2 bg-white border border-[#e8e8f0] hover:border-[#c9a96e] rounded-lg text-blue-600 font-bold text-[11.5px] w-fit shadow-sm transition-all hover:-translate-y-0.5 active:translate-y-0">
                                                                    Tham gia phòng họp <LinkIcon size={11} />
                                                                </a>
                                                            )}
                                                        </div>
                                                    ) : (
                                                        <div className="text-[#6b6b80] font-bold flex items-center gap-1.5 text-[11.5px]">
                                                            <MapPin size={14} className="text-[#c9a96e]" /> Thử trực tiếp tại Showroom
                                                        </div>
                                                    )}
                                                    {parsed.notes && (
                                                        <div className="pt-2.5 border-t border-[#e8e8f0] text-[#0d0e17] text-[12px] leading-relaxed">
                                                            <span className="font-bold text-[#9999b0] text-[9.5px] uppercase tracking-wider mr-2 block mb-1">Ghi Chú Đính Kèm:</span> 
                                                            <span className="font-medium text-[#5e5e70] bg-white px-2.5 py-1.5 rounded-lg border border-[#e8e8f0] block mt-1">{parsed.notes}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })()}
                                    </div>
                                </div>
                            </div>

                            {/* Actions / Update Status */}
                            <div className="bg-white p-5 rounded-2xl border border-[#e8e8f0] shadow-sm">
                                <h3 className="text-[10px] font-black uppercase tracking-widest text-[#9999b0] mb-3 pb-2.5 border-b border-[#f4f4f8]">Cập Nhật Trạng Thái Nhanh</h3>
                                <div className="grid grid-cols-3 gap-2">
                                    {Object.entries(STATUS_CONFIG).map(([key, cfg]) => {
                                        const isCurrent = selected.status === key;
                                        return (
                                            <button key={key} disabled={isCurrent || updating === selected.id}
                                                onClick={() => handleStatusUpdate(selected.id, key)}
                                                className={`py-2 rounded-xl text-[11px] font-bold border transition-all active:scale-95 ${
                                                    isCurrent 
                                                        ? `${cfg.color} cursor-default font-black` 
                                                        : 'bg-[#fafafc] text-[#6b6b80] border-[#e8e8f0] hover:border-[#c9a96e] hover:text-[#0d0e17] hover:bg-white'
                                                }`}>
                                                {isCurrent && '✓ '}{cfg.label}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                            
                        </div>
                    </div>
                </div>,
                document.body
            )}

            {/* Schedule Modal */}
            {scheduleModal && createPortal(
                <div className="fixed inset-0 z-[120] flex items-center justify-center bg-[#0d0e1a]/40 backdrop-blur-sm p-4" onClick={() => setScheduleModal(null)}>
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md animate-in zoom-in-95 duration-200 overflow-hidden border border-[#e8e8f0]" onClick={e => e.stopPropagation()}>
                        
                        <div className="flex justify-between items-center px-6 py-5 border-b border-[#f4f4f8]">
                            <div>
                                <h2 className="text-[16px] font-serif font-black text-[#0d0e17]">Thiết Lập Lịch Hẹn Mới</h2>
                                <p className="text-[11.5px] text-[#9999b0] mt-0.5">Đặt lịch tư vấn thử váy trực tiếp hoặc trực tuyến</p>
                            </div>
                            <button onClick={() => setScheduleModal(null)} className="w-8 h-8 flex items-center justify-center rounded-full bg-[#f4f4f8] text-[#9999b0] hover:text-[#0d0e17] hover:bg-[#e8e8f0] transition-colors"><X size={15} /></button>
                        </div>
                        
                        <form onSubmit={handleScheduleSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-[9.5px] font-black uppercase tracking-widest text-[#6b6b80] mb-1.5">Ngày & Giờ Thử Đồ *</label>
                                <input required type="datetime-local" value={form.fittingDate} onChange={e => setForm({ ...form, fittingDate: e.target.value })}
                                    className="w-full bg-[#f8f8fc] border border-transparent rounded-xl p-3 text-[13px] font-medium text-[#0d0e17] outline-none focus:border-[#c9a96e] focus:bg-white transition-all shadow-inner" />
                            </div>
                            
                            <div className="bg-[#fafafc] p-4 rounded-2xl border border-[#e8e8f0] space-y-3 shadow-inner">
                                <label className="flex items-center gap-2 cursor-pointer select-none">
                                    <input type="checkbox" checked={form.isVirtual} onChange={e => setForm({...form, isVirtual: e.target.checked})} className="accent-[#c9a96e] w-4 h-4 cursor-pointer rounded" />
                                    <span className="text-[12.5px] font-bold text-[#0d0e17]">Tư vấn trực tuyến (Online)</span>
                                </label>
                                {form.isVirtual && (
                                    <div className="animate-in slide-in-from-top-1 duration-150">
                                        <input type="url" placeholder="Đường link Google Meet hoặc Zoom..." value={form.meetingLink} onChange={e => setForm({...form, meetingLink: e.target.value})}
                                            className="w-full bg-white border border-[#e8e8f0] rounded-xl p-2.5 text-[12px] text-[#0d0e17] outline-none focus:border-[#c9a96e] transition-all font-medium" />
                                    </div>
                                )}
                            </div>

                            <div>
                                <label className="block text-[9.5px] font-black uppercase tracking-widest text-[#6b6b80] mb-1.5">Ghi Chú Yêu Cầu</label>
                                <textarea rows="3" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })}
                                    placeholder="Ghi chú thêm thông tin số đo, kiểu váy quan tâm..."
                                    className="w-full bg-[#f8f8fc] border border-transparent rounded-xl p-3 text-[13px] text-[#0d0e17] font-medium outline-none focus:border-[#c9a96e] focus:bg-white transition-all resize-none shadow-inner" />
                            </div>
                            
                            <div className="flex justify-end gap-2.5 pt-4 border-t border-[#f4f4f8]">
                                <button type="button" onClick={() => setScheduleModal(null)}
                                    className="px-5 py-2.5 text-[#0d0e17] bg-[#f4f4f8] hover:bg-[#e8e8f0] rounded-xl font-bold transition-colors text-[12px]">Hủy bỏ</button>
                                <button type="submit" disabled={isSaving}
                                    className="px-5 py-2.5 bg-[#0d0e17] text-white rounded-xl font-bold hover:bg-black transition-all flex items-center gap-2 disabled:opacity-70 shadow-md shadow-black/5 text-[12px]">
                                    {isSaving && <Loader2 size={14} className="animate-spin text-[#c9a96e]" />}
                                    {isSaving ? 'Đang tạo...' : 'Tạo Lịch Hẹn'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>,
                document.body
            )}

            {/* Edit Session Modal */}
            {editModal && createPortal(
                <div className="fixed inset-0 z-[130] flex items-center justify-center bg-[#0d0e1a]/40 backdrop-blur-sm p-4" onClick={() => setEditModal(null)}>
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md animate-in zoom-in-95 duration-200 overflow-hidden border border-[#e8e8f0]" onClick={e => e.stopPropagation()}>
                        
                        <div className="flex justify-between items-center px-6 py-5 border-b border-[#f4f4f8]">
                            <div>
                                <h2 className="text-[16px] font-serif font-black text-[#0d0e17]">Cập Nhật Lịch Hẹn</h2>
                                <p className="text-[11.5px] text-[#9999b0] mt-0.5">#{editModal.id} · {editModal.customerName}</p>
                            </div>
                            <button onClick={() => setEditModal(null)} className="w-8 h-8 flex items-center justify-center rounded-full bg-[#f4f4f8] text-[#9999b0] hover:text-[#0d0e17] hover:bg-[#e8e8f0] transition-colors"><X size={15} /></button>
                        </div>
                        
                        <form onSubmit={handleEditSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-[9.5px] font-black uppercase tracking-widest text-[#6b6b80] mb-1.5">Ngày & Giờ Thử Đồ *</label>
                                <input required type="datetime-local" value={editForm.fittingDate}
                                    onChange={e => setEditForm({...editForm, fittingDate: e.target.value})}
                                    className="w-full bg-[#f8f8fc] border border-transparent rounded-xl p-3 text-[13px] font-medium outline-none focus:border-[#c9a96e] focus:bg-white transition-all shadow-inner" />
                            </div>
                            
                            <div className="bg-[#fafafc] p-4 rounded-2xl border border-[#e8e8f0] space-y-3 shadow-inner">
                                <label className="flex items-center gap-2 cursor-pointer select-none">
                                    <input type="checkbox" checked={editForm.isVirtual} onChange={e => setEditForm({...editForm, isVirtual: e.target.checked})} className="accent-[#c9a96e] w-4 h-4 cursor-pointer rounded" />
                                    <span className="text-[12.5px] font-bold text-[#0d0e17]">Tư vấn trực tuyến (Online)</span>
                                </label>
                                {editForm.isVirtual && (
                                    <div className="animate-in slide-in-from-top-1 duration-150">
                                        <input type="url" placeholder="Đường link Google Meet hoặc Zoom..." value={editForm.meetingLink} onChange={e => setEditForm({...editForm, meetingLink: e.target.value})}
                                            className="w-full bg-white border border-[#e8e8f0] rounded-xl p-2.5 text-[12px] text-[#0d0e17] outline-none focus:border-[#c9a96e] transition-all font-medium" />
                                    </div>
                                )}
                            </div>

                            <div>
                                <label className="block text-[9.5px] font-black uppercase tracking-widest text-[#6b6b80] mb-1.5">Trạng Thái Lịch Hẹn</label>
                                <select value={editForm.status} onChange={e => setEditForm({...editForm, status: e.target.value})}
                                    className="w-full bg-[#f8f8fc] border border-transparent rounded-xl p-3 text-[13px] font-bold text-[#0d0e17] outline-none focus:border-[#c9a96e] focus:bg-white transition-all shadow-sm cursor-pointer">
                                    {Object.entries(STATUS_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                                </select>
                            </div>
                            
                            <div>
                                <label className="block text-[9.5px] font-black uppercase tracking-widest text-[#6b6b80] mb-1.5">Ghi Chú Đính Kèm</label>
                                <textarea rows="3" value={editForm.notes} onChange={e => setEditForm({...editForm, notes: e.target.value})}
                                    placeholder="Ghi chú đính kèm lịch hẹn..."
                                    className="w-full bg-[#f8f8fc] border border-transparent rounded-xl p-3 text-[13px] text-[#0d0e17] font-medium outline-none focus:border-[#c9a96e] focus:bg-white transition-all resize-none shadow-inner" />
                            </div>
                            
                            <div className="flex gap-2.5 pt-4 border-t border-[#f4f4f8]">
                                <button type="button" onClick={() => setEditModal(null)}
                                    className="flex-1 py-2.5 bg-[#f4f4f8] hover:bg-[#e8e8f0] rounded-xl font-bold text-[12px] text-[#6b6b80] transition-colors">Hủy</button>
                                <button type="submit" disabled={isEditSaving}
                                    className="flex-1 py-2.5 bg-[#0d0e17] text-white rounded-xl font-bold text-[12px] hover:bg-black transition-all flex items-center justify-center gap-2 disabled:opacity-70 shadow-md shadow-black/5">
                                    {isEditSaving && <Loader2 size={14} className="animate-spin text-[#c9a96e]" />}
                                    Cập Nhật Lịch
                                </button>
                            </div>
                        </form>
                    </div>
                </div>,
                document.body
            )}

            {/* Confirm Dialog */}
            {confirmData && (
                <ConfirmDialog
                    message={confirmData.message}
                    onConfirm={confirmData.onConfirm}
                    onCancel={() => setConfirmData(null)}
                />
            )}
        </div>
    );
};

export default ManageFittingSessions;
