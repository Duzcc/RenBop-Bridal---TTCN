import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { apiClient } from '../../utils/apiClient';
import { useToast } from '../../context/ToastContext';
import {
    Loader2, RefreshCw, Scissors, ChevronDown, X,
    Calendar, CheckCircle2, Package, Search, Plus, Filter, Info, Ruler, FileText, CheckCircle, AlertCircle
} from 'lucide-react';
import Pagination from '../../components/admin/Pagination';
import DateFilter from '../../components/admin/DateFilter';

/* ─── Status Config (16-Week Cycle) ─────────────────────────────── */
const STATUS_FLOW = ['MEASURED', 'CUTTING', 'SEWING', 'FITTING', 'DONE'];

const STATUS_CONFIG = {
    MEASURED: { 
        label: 'Khởi Tạo & Lấy Số Đo', 
        week: 'Tuần 1-2', 
        color: 'bg-[#faf7f2] text-[#b39254] border-[#f0e5cf]', 
        dot: '#BFA06C', 
        bar: '#BFA06C', 
        desc: 'Chốt thiết kế chất liệu, lấy số đo chuẩn xác cho cô dâu.' 
    },
    CUTTING:  { 
        label: 'Chuẩn Bị Vải & Cắt Rập', 
        week: 'Tuần 3-6', 
        color: 'bg-[#fef8eb] text-[#d97706] border-[#fef3c7]', 
        dot: '#d97706', 
        bar: '#d97706', 
        desc: 'Nhập lụa, ren Pháp cao cấp và tiến hành cắt rập 3D.' 
    },
    SEWING:   { 
        label: 'Khâu Nháp & Dựng Phom', 
        week: 'Tuần 7-10', 
        color: 'bg-[#faf5ff] text-[#7c3aed] border-[#f3e8ff]', 
        dot: '#7c3aed', 
        bar: '#7c3aed', 
        desc: 'Lên dáng váy cơ bản bằng vải muslin để chuẩn bị thử phom.' 
    },
    FITTING:  { 
        label: 'Thử Phom & Đính Kết', 
        week: 'Tuần 11-14', 
        color: 'bg-[#fff7ed] text-[#ea580c] border-[#ffedd5]', 
        dot: '#ea580c', 
        bar: '#ea580c', 
        desc: 'Cô dâu thử váy lần đầu, điều chỉnh phom dáng và thêu hoa văn.' 
    },
    DONE:     { 
        label: 'Hoàn Thiện & Bàn Giao', 
        week: 'Tuần 15-16', 
        color: 'bg-[#ecfdf5] text-[#059669] border-[#d1fae5]', 
        dot: '#059669', 
        bar: '#059669', 
        desc: 'Làm sạch hấp sấy cao cấp, đóng gói hộp gỗ thương hiệu.' 
    },
};

/* ─── StatusPill ─────────────────────────────────────────────────── */
const StatusPill = ({ status }) => {
    const cfg = STATUS_CONFIG[status] || {};
    return (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[10px] font-black uppercase tracking-wider ${cfg.color}`}>
            <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: cfg.dot }} />
            {cfg.label || status}
        </span>
    );
};

/* ─── StatusBar (16-Week Production Stepper) ─────────────────────── */
const StatusBar = ({ status }) => {
    const idx = STATUS_FLOW.indexOf(status);
    return (
        <div className="flex items-start gap-0 relative pt-4 pb-2">
            <div className="absolute top-[26px] left-[10%] right-[10%] h-0.5 bg-[#f5f0ea] -z-10 rounded-full" />
            {STATUS_FLOW.map((s, i) => {
                const done    = i <= idx;
                const current = i === idx;
                const cfg     = STATUS_CONFIG[s];
                return (
                    <React.Fragment key={s}>
                        <div className="flex-1 flex flex-col items-center group relative">
                            {/* Connector Line Fill */}
                            {i > 0 && (
                                <div className="absolute top-[10px] left-0 w-1/2 h-0.5 -z-10 transition-all duration-500" 
                                    style={{ background: done ? cfg.bar : 'transparent', transform: 'translateY(16px) translateX(-100%)' }} />
                            )}
                            {i < STATUS_FLOW.length - 1 && (
                                <div className="absolute top-[10px] right-0 w-1/2 h-0.5 -z-10 transition-all duration-500" 
                                    style={{ background: i < idx ? cfg.bar : 'transparent', transform: 'translateY(16px)' }} />
                            )}
                            
                            {/* Node */}
                            <div className={`w-9 h-9 rounded-full flex items-center justify-center border-4 transition-all z-10 text-[10.5px] font-black ${
                                done ? 'border-white text-white shadow-md' : 'border-white text-[#9E9288] bg-[#f5f0ea]'
                            }`} style={done ? { background: cfg.bar, boxShadow: current ? `0 0 0 4px ${cfg.bar}25` : '0 2px 4px rgba(0,0,0,0.06)' } : {}}>
                                {done ? (current ? <Scissors size={14} className="animate-bounce" /> : <CheckCircle2 size={14} />) : <span>{i + 1}</span>}
                            </div>
                            
                            {/* Labels */}
                            <div className="mt-3 text-center px-1">
                                <span className={`block text-[9.5px] font-black uppercase tracking-wider mb-0.5 transition-colors ${current ? 'text-[#0D1F1A] font-bold' : 'text-[#9E9288]'}`}>
                                    {cfg.label.split(' & ')[0]}
                                </span>
                                <span className={`block text-[9px] font-black uppercase transition-colors ${current ? 'text-[#BFA06C]' : 'text-[#c8c8d8]'}`}>
                                    {cfg.week}
                                </span>
                            </div>
                            
                            {/* Hover Tooltip for CRM Context */}
                            <div className="absolute -bottom-12 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none bg-[#0D1F1A] text-white text-[10px] font-medium px-3 py-2 rounded-xl shadow-xl whitespace-nowrap z-20">
                                {cfg.desc}
                                <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-[#0D1F1A] rotate-45" />
                            </div>
                        </div>
                    </React.Fragment>
                );
            })}
        </div>
    );
};

/* ─── Main Component ─────────────────────────────────────────────── */
const ManageTailoringOrders = () => {
    const navigate = useNavigate();
    const [orders, setOrders]       = useState([]);
    const [loading, setLoading]     = useState(true);
    const { showToast }             = useToast();
    const [selected, setSelected]   = useState(null);
    const [updating, setUpdating]   = useState(null);
    const [filterStatus, setFilter] = useState('ALL');
    const [search, setSearch]       = useState('');
    const [viewMode, setViewMode]   = useState('KANBAN'); // 'TABLE' | 'KANBAN'
    const [draggedOrder, setDraggedOrder] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');

    // Internal note state
    const [noteText, setNoteText]   = useState('');
    const [savingNote, setSavingNote] = useState(false);
    
    // Deadline edit
    const [deadlineEdit, setDeadlineEdit] = useState(false);
    const [deadlineVal, setDeadlineVal]   = useState('');
    const [savingDeadline, setSavingDeadline] = useState(false);

    // Staff list for assignment
    const [staffList, setStaffList] = useState([]);
    const [updatingFsStaff, setUpdatingFsStaff] = useState(null); // fittingSession id being updated

    // eslint-disable-next-line react-hooks/exhaustive-deps -- chủ đích: chỉ chạy khi các giá trị đã liệt kê thay đổi; thêm hàm vào danh sách sẽ gọi API lặp mỗi lần render
    useEffect(() => { fetchAll(); fetchStaff(); }, []);

    useEffect(() => {
        if (selected) {
            setNoteText(selected.notes || '');
        } else {
            setNoteText('');
        }
    }, [selected]);

    const fetchStaff = async () => {
        try {
            const res = await apiClient('/fitting-sessions/staff');
            if (res.success) setStaffList(res.data || []);
        } catch {
            // không tải được danh sách nhân viên: giữ danh sách rỗng, không chặn trang
        }
    };

    const handleFsStaffChange = async (fsId, staffId) => {
        const session = selected?.fittingSessions?.find(fs => fs.id === fsId);
        if (!session) return;
        setUpdatingFsStaff(fsId);
        try {
            const payload = { fittingDate: session.fittingDate, notes: session.notes, status: session.status };
            const queryParam = staffId ? `?staffId=${staffId}` : '?staffId=-1';
            const res = await apiClient(`/fitting-sessions/${fsId}${queryParam}`, {
                method: 'PUT',
                body: JSON.stringify(payload)
            });
            if (res.success) {
                const chosenStaff = staffList.find(s => String(s.id) === String(staffId));
                const updatedFs = { ...session, staffId: staffId ? Number(staffId) : null, staffName: chosenStaff?.name || null };
                const updatedOrder = {
                    ...selected,
                    fittingSessions: selected.fittingSessions.map(fs => fs.id === fsId ? updatedFs : fs)
                };
                setSelected(updatedOrder);
                setOrders(prev => prev.map(o => o.id === selected.id ? updatedOrder : o));
                showToast('✅ Đã cập nhật nhân viên phụ trách lịch thử đồ');
            }
        } catch (err) { showToast(`❌ Lỗi: ${err.message}`); }
        finally { setUpdatingFsStaff(null); }
    };

    const fetchAll = async () => {
        setLoading(true);
        try {
            const res = await apiClient('/tailoring-orders');
            if (res.success) setOrders(res.data || []);
        } catch {
            showToast('❌ Không thể tải danh sách may đo');
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (id, newStatus) => {
        setUpdating(id);
        try {
            const res = await apiClient(`/tailoring-orders/${id}`, {
                method: 'PUT',
                body: JSON.stringify({ status: newStatus }),
            });
            if (res.success) {
                const updatedDto = res.data;
                setOrders(prev => prev.map(o => o.id === id ? updatedDto : o));
                if (selected?.id === id) setSelected(updatedDto);
                showToast(`✅ Tiến độ cập nhật → ${STATUS_CONFIG[newStatus]?.label}`);
            }
        } catch (err) {
            showToast(`❌ Lỗi: ${err.message}`);
        } finally {
            setUpdating(null);
        }
    };

    const handleSaveNote = async () => {
        if (!selected) return;
        setSavingNote(true);
        try {
            const res = await apiClient(`/tailoring-orders/${selected.id}`, {
                method: 'PUT',
                body: JSON.stringify({ status: selected.status, notes: noteText })
            });
            if (res.success) {
                const updatedDto = res.data;
                setOrders(prev => prev.map(o => o.id === selected.id ? updatedDto : o));
                setSelected(updatedDto);
                showToast('✅ Đã lưu ghi chú nội bộ');
            }
        } catch (err) { showToast(`❌ Lỗi: ${err.message}`); }
        finally { setSavingNote(false); }
    };

    const handleSaveDeadline = async () => {
        if (!selected || !deadlineVal) return;
        setSavingDeadline(true);
        try {
            const res = await apiClient(`/tailoring-orders/${selected.id}`, {
                method: 'PUT',
                body: JSON.stringify({ status: selected.status, expectedCompletionDate: deadlineVal })
            });
            if (res.success) {
                const updatedDto = res.data;
                setOrders(prev => prev.map(o => o.id === selected.id ? updatedDto : o));
                setSelected(updatedDto);
                setDeadlineEdit(false);
                showToast('✅ Đã cập nhật ngày hoàn thành dự kiến');
            }
        } catch (err) { showToast(`❌ Lỗi: ${err.message}`); }
        finally { setSavingDeadline(false); }
    };

    const filtered = useMemo(() => orders
        .filter(o => filterStatus === 'ALL' || o.status === filterStatus)
        .filter(o => !search || [o.customerName, o.productName, o.productSku, String(o.id), String(o.orderId)]
            .some(v => v?.toLowerCase().includes(search.toLowerCase())))
        .filter(o => {
            if (!fromDate && !toDate) return true;
            const d = new Date(o.createdAt);
            if (isNaN(d.getTime())) return true;
            const dStr = d.toISOString().split('T')[0];
            if (fromDate && dStr < fromDate) return false;
            if (toDate && dStr > toDate) return false;
            return true;
        }), [orders, filterStatus, search, fromDate, toDate]);

    const totalPages = Math.ceil(filtered.length / itemsPerPage);
    const paginated = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    const stats = useMemo(() => {
        const s = {};
        STATUS_FLOW.forEach(k => { s[k] = orders.filter(o => o.status === k).length; });
        return s;
    }, [orders]);

    return (
        <div className="w-full h-full flex flex-col p-6 space-y-6 font-sans" style={{ backgroundColor: 'var(--admin-content-bg)' }}>
            
            {/* Elegant Header */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-serif font-black text-[#0D1F1A] tracking-tight">Quản lý May Đo Haute Couture</h1>
                    <p className="text-[12.5px] font-medium text-[#6B6055] mt-1.5 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#BFA06C]"></span>
                        Tổng số {orders.length} đơn may đo · <span className="text-emerald-600 font-bold">{stats['DONE'] || 0} tác phẩm hoàn thành bàn giao</span>
                    </p>
                </div>
                
                <div className="flex items-center gap-3">
                    <div className="flex bg-[#faf6f0] p-1 rounded-xl border border-[#e8dfd0] shadow-inner">
                        <button onClick={() => setViewMode('TABLE')} className={`px-4 py-1.5 rounded-lg text-[12px] font-bold transition-all ${viewMode === 'TABLE' ? 'bg-white shadow-sm text-[#0D1F1A]' : 'text-[#9E9288] hover:text-[#0D1F1A]'}`}>Dạng Bảng</button>
                        <button onClick={() => setViewMode('KANBAN')} className={`px-4 py-1.5 rounded-lg text-[12px] font-bold transition-all ${viewMode === 'KANBAN' ? 'bg-white shadow-sm text-[#0D1F1A]' : 'text-[#9E9288] hover:text-[#0D1F1A]'}`}>Bảng Kanban</button>
                    </div>
                    
                    <button onClick={fetchAll} className="flex items-center justify-center w-10 h-10 bg-white border border-[#e8dfd0] rounded-xl text-[#0D1F1A] hover:bg-[#fcfbf9] hover:border-[#BFA06C]/30 transition-all shadow-sm active:scale-95">
                        <RefreshCw size={15} className={loading ? 'animate-spin text-[#BFA06C]' : 'text-[#6B6055]'} />
                    </button>
                    
                    <button className="flex items-center gap-2 bg-[#0D1F1A] hover:bg-black text-white px-5 py-2.5 rounded-xl text-[12px] font-bold transition-all shadow-md shadow-black/5 hover:-translate-y-0.5 active:translate-y-0">
                        <Plus size={15} /> Tạo May Đo Mới
                    </button>
                </div>
            </div>

            {/* Kanban / Table Container */}
            <div className={`flex-1 flex flex-col ${viewMode === 'TABLE' ? 'bg-white rounded-3xl border border-[#e8dfd0] shadow-sm overflow-hidden' : 'overflow-hidden'}`}>
                
                {/* Advanced Filter Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 border-b border-[#f5f0ea] bg-white">
                    <div className="flex items-center gap-3 flex-1 min-w-[280px] max-w-md">
                        <div className="relative w-full">
                            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9E9288]" />
                            <input value={search} onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
                                placeholder="Tìm theo tên cô dâu, sản phẩm, mã phiếu..."
                                className="w-full pl-9 pr-4 py-2 bg-[#faf6f0] border border-transparent rounded-xl text-[13px] text-[#0D1F1A] font-medium placeholder-[#9E9288] outline-none focus:border-[#BFA06C]/40 focus:bg-white transition-all shadow-inner" />
                        </div>
                    </div>
                    
                    <div className="flex items-center gap-3 flex-wrap">
                        <div className="flex items-center bg-[#faf6f0] rounded-xl p-1 shadow-inner border border-[#f0f0f5] overflow-x-auto no-scrollbar">
                            {['ALL', ...STATUS_FLOW].map(s => (
                                <button key={s} onClick={() => { setFilter(s); setCurrentPage(1); }}
                                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-bold transition-all whitespace-nowrap ${
                                        filterStatus === s 
                                            ? 'bg-white text-[#0D1F1A] shadow-sm' 
                                            : 'text-[#6B6055] hover:text-[#0D1F1A] hover:bg-white/50'
                                    }`}>
                                    {s === 'ALL' ? 'Tất cả' : STATUS_CONFIG[s].label.split(' & ')[0]}
                                    <span className={`text-[9px] px-1.5 py-0.5 rounded font-black transition-colors ${
                                        filterStatus === s 
                                            ? 'bg-[#f5f0ea] text-[#BFA06C]' 
                                            : 'bg-[#eaeaf0] text-[#9E9288]'
                                    }`}>
                                        {s === 'ALL' ? orders.length : (stats[s] || 0)}
                                    </span>
                                </button>
                            ))}
                        </div>
                        
                        <div className="h-6 w-px bg-[#e8dfd0] hidden sm:block" />
                        <div className="flex items-center bg-white border border-[#e8dfd0] rounded-xl p-1.5 shadow-sm">
                            <DateFilter onFilterChange={({ fromDate, toDate }) => { setFromDate(fromDate); setToDate(toDate); setCurrentPage(1); }} />
                        </div>
                    </div>
                </div>

                {/* Data View */}
                {viewMode === 'TABLE' && (
                    <div className="flex-1 overflow-auto admin-scroll bg-white">
                        <table className="w-full text-left text-[13px] border-collapse">
                            <thead>
                                <tr className="bg-[#fafafc] border-b border-[#f5f0ea]">
                                    <th className="pl-6 pr-4 py-3.5 font-bold text-[#6B6055] uppercase tracking-wider text-[10px]">ID</th>
                                    <th className="px-4 py-3.5 font-bold text-[#6B6055] uppercase tracking-wider text-[10px]">Cô Dâu</th>
                                    <th className="px-4 py-3.5 font-bold text-[#6B6055] uppercase tracking-wider text-[10px]">Tên Sản Phẩm</th>
                                    <th className="px-4 py-3.5 font-bold text-[#6B6055] uppercase tracking-wider text-[10px]">Quy Trình Hoàn Thiện</th>
                                    <th className="px-4 py-3.5 font-bold text-[#6B6055] uppercase tracking-wider text-[10px]">Trạng Thái</th>
                                    <th className="px-4 py-3.5 font-bold text-[#6B6055] uppercase tracking-wider text-[10px]">Ngày Giao Hẹn</th>
                                    <th className="pl-4 pr-6 py-3.5 font-bold text-[#6B6055] uppercase tracking-wider text-[10px] text-right">Thao Tác</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr>
                                        <td colSpan="7" className="py-24 text-center">
                                            <div className="inline-flex flex-col items-center gap-3">
                                                <Loader2 className="animate-spin text-[#BFA06C]" size={28} />
                                                <span className="text-[12px] font-bold text-[#9E9288]">Đang tải dữ liệu tiến trình may đo...</span>
                                            </div>
                                        </td>
                                    </tr>
                                ) : filtered.length === 0 ? (
                                    <tr>
                                        <td colSpan="7" className="py-24 text-center">
                                            <div className="inline-flex flex-col items-center gap-3">
                                                <Scissors className="text-[#9E9288]" size={32} />
                                                <span className="text-[13px] text-[#9E9288] font-bold">Không tìm thấy thông tin đơn may đo nào</span>
                                            </div>
                                        </td>
                                    </tr>
                                ) : paginated.map(o => {
                                    const idx = STATUS_FLOW.indexOf(o.status);
                                    const progress = Math.round(((idx + 1) / STATUS_FLOW.length) * 100);
                                    const cfg = STATUS_CONFIG[o.status] || {};
                                    return (
                                        <tr key={o.id} className="hover:bg-[#fcfbf9]/60 border-b border-[#f8f8fa] transition-colors group relative">
                                            <td className="pl-6 pr-4 py-4" onClick={() => setSelected(o)}>
                                                <span className="font-mono font-bold text-[#0D1F1A] text-[12.5px] cursor-pointer group-hover:text-[#BFA06C] transition-colors">#{o.id}</span>
                                                {o.orderId && <div className="text-[9.5px] font-mono font-bold text-[#9E9288] mt-1 bg-[#f5f0ea] px-1.5 py-0.5 rounded w-fit">Đơn #{o.orderId}</div>}
                                            </td>
                                            <td className="px-4 py-4" onClick={() => setSelected(o)}>
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8.5 h-8.5 rounded-full flex items-center justify-center text-[11px] font-bold text-white uppercase shrink-0 shadow-sm"
                                                        style={{ background: 'linear-gradient(135deg, #BFA06C, #D4BA8A)' }}>
                                                        {(o.customerName || '?')[0]}
                                                    </div>
                                                    <div>
                                                        <div className="font-bold text-[#0D1F1A] text-[13px] cursor-pointer">{o.customerName || 'N/A'}</div>
                                                        <div className="text-[10.5px] text-[#9E9288] mt-0.5">{o.customerEmail || '—'}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-4 py-4" onClick={() => setSelected(o)}>
                                                <div className="font-bold text-[#0D1F1A] cursor-pointer text-[13px] line-clamp-1">{o.productName || '(May Đo Thiết Kế)'}</div>
                                                {o.productSku && <div className="text-[10.5px] font-mono text-[#9E9288] mt-0.5">SKU: {o.productSku}</div>}
                                            </td>
                                            <td className="px-4 py-4" onClick={() => setSelected(o)}>
                                                <div className="w-36 cursor-pointer">
                                                    <div className="flex justify-between text-[10px] font-bold mb-1.5">
                                                        <span className="text-[#9E9288]">Độ hoàn thiện</span>
                                                        <span style={{ color: cfg.bar }} className="font-mono">{progress}%</span>
                                                    </div>
                                                    <div className="h-1.5 bg-[#f5f0ea] rounded-full overflow-hidden shadow-inner">
                                                        <div className="h-full rounded-full transition-all duration-700" style={{ width: `${progress}%`, background: cfg.bar }} />
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-4 py-4" onClick={() => setSelected(o)}>
                                                <div className="cursor-pointer">
                                                    <StatusPill status={o.status} />
                                                </div>
                                            </td>
                                            <td className="px-4 py-4 font-mono text-[#6B6055] text-[11.5px]" onClick={() => setSelected(o)}>
                                                {o.expectedCompletionDate
                                                    ? new Date(o.expectedCompletionDate).toLocaleDateString('vi-VN')
                                                    : <span className="text-[#9E9288] italic">—</span>}
                                            </td>
                                            <td className="pl-4 pr-6 py-4 text-right">
                                                <div className="flex justify-end items-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 gap-2">
                                                    {updating === o.id ? (
                                                        <Loader2 className="animate-spin text-[#BFA06C]" size={16} />
                                                    ) : (
                                                        <div className="relative inline-block">
                                                            <select value={o.status} onChange={e => handleStatusUpdate(o.id, e.target.value)}
                                                                className="appearance-none bg-[#faf6f0] border border-[#e8dfd0] rounded-lg text-[11px] font-bold px-2.5 py-1 pr-7 outline-none focus:border-[#BFA06C] focus:bg-white cursor-pointer hover:bg-[#eaeaf0] transition-colors text-[#0D1F1A] shadow-sm">
                                                                {STATUS_FLOW.map(s => {
                                                                    const isCurrent = o.status === s;
                                                                    const isAllowed = o.allowedNextStatuses?.includes(s);
                                                                    return (
                                                                        <option key={s} value={s} disabled={!isCurrent && !isAllowed}>
                                                                            {STATUS_CONFIG[s].label}
                                                                        </option>
                                                                    );
                                                                })}
                                                            </select>
                                                            <ChevronDown size={10} className="absolute right-2 top-1/2 -translate-y-1/2 text-[#6B6055] pointer-events-none" />
                                                        </div>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
                
                {viewMode === 'KANBAN' && (
                    <div className="flex-1 overflow-x-auto admin-scroll flex gap-5 pb-4 p-4 bg-[#faf9f6]">
                        {STATUS_FLOW.map(status => {
                            const columnOrders = filtered.filter(o => o.status === status);
                            const cfg = STATUS_CONFIG[status];
                            
                            return (
                                <div key={status} className="w-[310px] shrink-0 flex flex-col max-h-full bg-white rounded-2xl border border-[#e8dfd0] p-4 shadow-sm"
                                    onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; }}
                                    onDrop={(e) => {
                                        e.preventDefault();
                                        if (draggedOrder && draggedOrder.status !== status) {
                                            if (draggedOrder.allowedNextStatuses?.includes(status)) {
                                                handleStatusUpdate(draggedOrder.id, status);
                                            } else {
                                                showToast(`⚠️ Quy trình may đo không cho phép chuyển tiếp từ ${STATUS_CONFIG[draggedOrder.status]?.label.split(' & ')[0]} sang ${STATUS_CONFIG[status]?.label.split(' & ')[0]}`);
                                            }
                                        }
                                        setDraggedOrder(null);
                                    }}>
                                    
                                    {/* Kanban Column Title */}
                                    <div className="flex items-center justify-between mb-4 pb-2 border-b border-[#f5f0ea] shrink-0">
                                        <div className="flex items-center gap-2">
                                            <span className="w-2.5 h-2.5 rounded-full" style={{ background: cfg.dot }} />
                                            <h3 className="font-bold text-[12.5px] text-[#0D1F1A] uppercase tracking-wider">{cfg.label.split(' & ')[0]}</h3>
                                        </div>
                                        <span className="bg-[#f5f0ea] text-[#6B6055] text-[9.5px] font-black px-2 py-0.5 rounded-md border border-[#e8dfd0]">
                                            {columnOrders.length}
                                        </span>
                                    </div>
                                    
                                    {/* Kanban Cards Scroll */}
                                    <div className={`flex-1 overflow-y-auto admin-scroll p-1 space-y-3 rounded-xl border-2 border-transparent transition-colors ${
                                        draggedOrder && draggedOrder.status !== status ? 'border-dashed border-[#BFA06C]/30 bg-[#BFA06C]/5' : ''
                                    }`}>
                                        {columnOrders.map(o => (
                                            <div key={o.id} draggable onClick={() => setSelected(o)}
                                                onDragStart={(e) => {
                                                    setDraggedOrder(o);
                                                    e.dataTransfer.setData('text/plain', o.id);
                                                    e.currentTarget.style.opacity = '0.4';
                                                }}
                                                onDragEnd={(e) => {
                                                    setDraggedOrder(null);
                                                    e.currentTarget.style.opacity = '1';
                                                }}
                                                className="bg-white p-4 rounded-xl border border-[#e8dfd0] shadow-sm hover:shadow-md hover:border-[#BFA06C] transition-all duration-300 cursor-grab active:cursor-grabbing group">
                                                
                                                <div className="flex items-start justify-between mb-2">
                                                    <span className="text-[9.5px] font-mono font-bold text-[#BFA06C] bg-[#faf7f0] border border-[#f0e6d2] px-2 py-0.5 rounded-md tracking-wider">#{o.id}</span>
                                                    {updating === o.id ? (
                                                        <Loader2 className="animate-spin text-[#BFA06C]" size={12} />
                                                    ) : (
                                                        o.orderId && <span className="text-[10px] text-[#9E9288] font-mono">Đơn: #{o.orderId}</span>
                                                    )}
                                                </div>
                                                
                                                <div className="font-bold text-[#0D1F1A] text-[13.5px] mb-1 group-hover:text-[#BFA06C] transition-colors">{o.customerName || 'N/A'}</div>
                                                <div className="text-[11.5px] font-medium text-[#6B6055] mb-3 line-clamp-1 leading-snug">{o.productName || '(May đo mới)'}</div>
                                                
                                                <div className="flex items-center justify-between pt-2.5 border-t border-[#f5f0ea]">
                                                    <div className="flex items-center gap-1 text-[10px] font-bold text-[#9E9288]">
                                                        <Calendar size={11} className="text-[#BFA06C]" />
                                                        {o.expectedCompletionDate ? new Date(o.expectedCompletionDate).toLocaleDateString('vi-VN', {day:'2-digit', month:'2-digit'}) : 'Chưa hẹn'}
                                                    </div>
                                                    <div className="w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-black text-white uppercase bg-gradient-to-br from-[#BFA06C] to-[#D4BA8A]">
                                                        {(o.customerName || '?')[0]}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                        {columnOrders.length === 0 && (
                                            <div className="h-20 rounded-xl border border-dashed border-[#e8dfd0] flex items-center justify-center text-[11px] font-medium text-[#9E9288] bg-[#fafafc]/50">
                                                Kéo thả hồ sơ vào đây
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
                
                <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
                {!loading && (
                    <div className="px-6 py-3.5 border-t border-[#e8dfd0] text-[10px] font-black text-[#9E9288] bg-[#fafafc] uppercase tracking-widest flex justify-between items-center">
                        <div>Hiển thị <span className="text-[#0D1F1A]">{filtered.length}</span> trên tổng {orders.length} hồ sơ may đo</div>
                    </div>
                )}
            </div>

            {/* Detail Drawer - Elegant slide-in */}
            {selected && createPortal(
                <div className="fixed inset-0 z-[100] flex items-center justify-end bg-[#0D1F1A]/40 backdrop-blur-sm transition-opacity" onClick={() => setSelected(null)}>
                    <div className="bg-white w-full max-w-[650px] h-full shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-right duration-300" onClick={e => e.stopPropagation()}>
                        
                        <div className="flex justify-between items-center px-6 py-5 border-b border-[#f5f0ea]">
                            <div>
                                <h2 className="text-[17px] font-serif font-bold text-[#0D1F1A]">
                                    Chi Tiết Quy Trình May Đo
                                </h2>
                                <p className="text-[11.5px] text-[#9E9288] font-mono mt-0.5">Hồ sơ: #{selected.id}</p>
                            </div>
                            <button onClick={() => setSelected(null)} className="w-9 h-9 flex items-center justify-center bg-[#f5f0ea] hover:bg-[#e8dfd0] rounded-full text-[#6B6055] hover:text-[#0D1F1A] transition-all active:scale-90">
                                <X size={16} />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto admin-scroll bg-[#fafafc] p-6 space-y-5">
                            
                            {/* Stepper Status Bar */}
                            <div className="bg-white p-5 rounded-2xl border border-[#e8dfd0] shadow-sm">
                                <h3 className="text-[10px] font-black uppercase tracking-widest text-[#9E9288] mb-4 pb-2 border-b border-[#f5f0ea]">Bản Đồ Tiến Trình 16 Tuần</h3>
                                <StatusBar status={selected.status} />
                            </div>

                            {/* Customer Profile & Product info */}
                            <div className="bg-white p-5 rounded-2xl border border-[#e8dfd0] shadow-sm relative overflow-hidden">
                                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#BFA06C] to-[#D4BA8A]" />
                                <h3 className="text-[10px] font-black uppercase tracking-widest text-[#9E9288] mb-4 border-b border-[#f5f0ea] pb-2">Thông Tin Cơ Bản</h3>
                                
                                <div className="grid grid-cols-2 gap-y-4 gap-x-6 text-[13px]">
                                    <div>
                                        <span className="text-[#9E9288] block text-[9.5px] font-bold uppercase tracking-wider mb-0.5">Cô Dâu</span>
                                        <div className="font-bold text-[#0D1F1A] flex items-center gap-2">
                                            <div className="w-5.5 h-5.5 rounded-full bg-[#faf7f0] border border-[#e8dfd0] flex items-center justify-center text-[9px] font-bold text-[#BFA06C]">{selected.customerName?.[0]}</div>
                                            {selected.customerName || 'N/A'}
                                        </div>
                                    </div>
                                    <div>
                                        <span className="text-[#9E9288] block text-[9.5px] font-bold uppercase tracking-wider mb-0.5">Trạng Thái Thực Tế</span>
                                        <div><StatusPill status={selected.status} /></div>
                                    </div>
                                    <div>
                                        <span className="text-[#9E9288] block text-[9.5px] font-bold uppercase tracking-wider mb-0.5">Mẫu Váy Thiết Kế</span>
                                        <div className="font-bold text-[#0D1F1A]">{selected.productName || '(Chưa xác định)'}</div>
                                    </div>
                                    <div>
                                        <span className="text-[#9E9288] block text-[9.5px] font-bold uppercase tracking-wider mb-0.5">Mã Sản Phẩm / SKU</span>
                                        <div className="font-mono font-bold text-[#6B6055] bg-[#f5f0ea] px-2 py-0.5 rounded text-[11px] w-fit border border-[#e8dfd0]">{selected.productSku || '—'}</div>
                                    </div>
                                    <div className="col-span-2">
                                        <span className="text-[#9E9288] block text-[9.5px] font-bold uppercase tracking-wider mb-0.5">Ngày Hẹn Hoàn Thành Bàn Giao</span>
                                        <div className="font-bold text-[#0D1F1A] flex items-center gap-1.5 font-mono text-[14px]">
                                            <Calendar size={14} className="text-[#BFA06C]" />
                                            {selected.expectedCompletionDate ? new Date(selected.expectedCompletionDate).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }) : 'Chưa thiết lập ngày bàn giao'}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* measurements parameters (Custom Ruler layout) */}
                            {(selected.bust || selected.waist || selected.hip) && (
                                <div className="bg-white p-5 rounded-2xl border border-[#e8dfd0] shadow-sm relative overflow-hidden">
                                    <div className="absolute right-4 top-4 text-[#BFA06C]/10 pointer-events-none">
                                        <Ruler size={64} strokeWidth={1} />
                                    </div>
                                    <h3 className="text-[10px] font-black uppercase tracking-widest text-[#9E9288] mb-4 pb-2 border-b border-[#f5f0ea] flex items-center gap-1.5">
                                        <Ruler size={13} className="text-[#BFA06C]" />
                                        Thông Số Số Đo Cô Dâu
                                    </h3>
                                    
                                    <div className="grid grid-cols-3 gap-3 text-center">
                                        {[
                                            { label: 'Vòng 1 (Ngực)', value: selected.bust },
                                            { label: 'Vòng 2 (Eo)', value: selected.waist },
                                            { label: 'Vòng 3 (Mông)', value: selected.hip },
                                            { label: 'Rộng Vai', value: selected.shoulder },
                                            { label: 'Độ Dài Tay', value: selected.armLength }
                                        ].map(m => (
                                            <div key={m.label} className="bg-[#fafafc] rounded-xl p-3 border border-[#e8dfd0] hover:border-[#BFA06C]/20 transition-colors">
                                                <div className="text-[9.5px] font-bold text-[#9E9288] uppercase tracking-wider mb-1">{m.label.split(' ')[0]}</div>
                                                <div className="text-[15px] font-mono font-black text-[#0D1F1A]">{m.value ? `${m.value} cm` : '--'}</div>
                                            </div>
                                        ))}
                                    </div>

                                </div>
                            )}

                            {/* Fitting Sessions for order */}
                            <div className="bg-white p-5 rounded-2xl border border-[#e8dfd0] shadow-sm">
                                <h3 className="text-[10px] font-black uppercase tracking-widest text-[#9E9288] mb-4 pb-2 border-b border-[#f5f0ea] flex items-center justify-between">
                                    <span>Nhật Ký Thử Váy ({selected.fittingSessions?.length || 0})</span>
                                    <span 
                                        onClick={() => navigate('/admin/fitting-sessions', { state: { scheduleForOrderId: selected.id } })}
                                        className="text-[9px] font-bold text-[#BFA06C] hover:underline cursor-pointer"
                                    >
                                        Lên lịch hẹn mới
                                    </span>
                                </h3>
                                {(selected.fittingSessions || []).length === 0 ? (
                                    <div className="flex flex-col items-center justify-center py-6 px-3 bg-[#fafafc] rounded-xl border border-dashed border-[#e8dfd0]">
                                        <Calendar size={22} className="text-[#BFA06C]/60 mb-2" />
                                        <span className="text-[12px] text-[#9E9288] font-medium">Cô dâu chưa lên lịch thử váy nào</span>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {selected.fittingSessions.map(fs => (
                                            <div key={fs.id} className="bg-[#fafafc] rounded-xl p-4 border border-[#e8dfd0] text-[12.5px] hover:border-[#BFA06C]/25 transition-colors">
                                                <div className="flex justify-between items-center mb-2">
                                                    <span className="font-bold text-[#0D1F1A] font-mono">{fs.fittingDate ? new Date(fs.fittingDate).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '\u2014'}</span>
                                                    <span className={`text-[9.5px] px-2 py-0.5 rounded-full font-bold uppercase border ${
                                                        fs.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                                                        fs.status === 'CANCELLED' ? 'bg-red-50 text-red-700 border-red-200' :
                                                        'bg-blue-50 text-blue-700 border-blue-200'
                                                    }`}>{fs.status === 'SCHEDULED' ? '\u0110\u00e3 L\u00ean L\u1ecbch' : fs.status === 'COMPLETED' ? '\u0110\u00e3 Ho\u00e0n Th\u00e0nh' : '\u0110\u00e3 H\u1ee7y L\u1ecbch'}</span>
                                                </div>
                                                <div className="flex items-center gap-2 mt-2">
                                                    <span className="text-[10px] font-bold text-[#9E9288] uppercase tracking-wider shrink-0">NV Ph\u1ee5 Tr\u00e1ch:</span>
                                                    {updatingFsStaff === fs.id ? (
                                                        <Loader2 size={13} className="animate-spin text-[#BFA06C]" />
                                                    ) : (
                                                        <select
                                                            value={fs.staffId || ''}
                                                            onChange={e => handleFsStaffChange(fs.id, e.target.value)}
                                                            className="flex-1 bg-white border border-[#e8dfd0] rounded-lg text-[11px] font-bold px-2 py-1 outline-none focus:border-[#BFA06C] cursor-pointer hover:border-[#BFA06C]/40 transition-colors text-[#0D1F1A] shadow-sm"
                                                        >
                                                            <option value="">(Ch\u01b0a g\u00e1n nh\u00e2n vi\u00ean)</option>
                                                            {staffList.map(s => (
                                                                <option key={s.id} value={s.id}>{s.name}</option>
                                                            ))}
                                                        </select>
                                                    )}
                                                </div>
                                                {fs.notes && <div className="text-[11.5px] text-[#5e5e70] mt-2 bg-white p-2 rounded-lg border border-[#e8dfd0] leading-relaxed">{fs.notes}</div>}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Internal notes and update controls */}
                            <div className="bg-white p-5 rounded-2xl border border-[#e8dfd0] shadow-sm space-y-4">
                                <h3 className="text-[10px] font-black uppercase tracking-widest text-[#9E9288] border-b border-[#f5f0ea] pb-2">Hành Động Nội Bộ</h3>
                                
                                {/* Edit Deadline Section */}
                                <div>
                                    <span className="text-[#9E9288] block text-[9.5px] font-bold uppercase tracking-wider mb-2">Ngày dự kiến hoàn thành</span>
                                    {deadlineEdit ? (
                                        <div className="flex gap-2 animate-in slide-in-from-top-1 duration-150">
                                            <input type="date" value={deadlineVal} onChange={e => setDeadlineVal(e.target.value)}
                                                className="flex-1 bg-[#faf6f0] border border-[#BFA06C] rounded-xl p-2.5 text-[12px] font-mono outline-none" />
                                            <button onClick={handleSaveDeadline} disabled={savingDeadline}
                                                className="px-4 py-2 bg-[#0D1F1A] text-white rounded-xl text-[12px] font-bold hover:bg-black transition-all disabled:opacity-60 flex items-center justify-center">
                                                {savingDeadline ? <Loader2 size={13} className="animate-spin text-[#BFA06C]" /> : 'Lưu'}
                                            </button>
                                            <button onClick={() => setDeadlineEdit(false)}
                                                className="px-3 py-2 bg-[#f5f0ea] rounded-xl text-[12px] font-bold hover:bg-[#e8dfd0] transition-colors">Hủy</button>
                                        </div>
                                    ) : (
                                        <div className="flex items-center justify-between bg-[#fafafc] p-3 rounded-xl border border-[#e8dfd0]">
                                            <span className="text-[13px] font-bold font-mono text-[#0D1F1A]">
                                                {selected.expectedCompletionDate
                                                    ? new Date(selected.expectedCompletionDate).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })
                                                    : 'Chưa cài đặt ngày hoàn thành'}
                                            </span>
                                            <button onClick={() => { setDeadlineEdit(true); setDeadlineVal(selected.expectedCompletionDate?.slice(0,10) || ''); }}
                                                className="text-[10px] font-black uppercase tracking-wider px-3 py-1.5 bg-white border border-[#e8dfd0] hover:border-[#BFA06C]/30 hover:text-[#BFA06C] rounded-lg shadow-sm transition-all">
                                                ✏️ Thay đổi ngày
                                            </button>
                                        </div>
                                    )}
                                </div>

                                {/* Text note */}
                                <div>
                                    <span className="text-[#9E9288] block text-[9.5px] font-bold uppercase tracking-wider mb-2">Ghi Chú Đọc Quyền Phòng Cắt (Staff Only)</span>
                                    <textarea rows="3"
                                        value={noteText}
                                        onChange={e => setNoteText(e.target.value)}
                                        placeholder="Nhập ghi chú yêu cầu thợ may, phom dáng hoặc chất liệu may..."
                                        className="w-full bg-[#fafafc] border border-transparent rounded-xl p-3 text-[12.5px] text-[#0D1F1A] outline-none focus:border-[#BFA06C] focus:bg-white transition-all resize-none shadow-inner leading-relaxed mb-3"
                                    />
                                    <button onClick={handleSaveNote} disabled={savingNote}
                                        className="w-full py-2.5 text-[12px] font-black bg-[#0D1F1A] text-white rounded-xl hover:bg-black transition-all flex items-center justify-center gap-2 disabled:opacity-60 shadow-md">
                                        {savingNote && <Loader2 size={13} className="animate-spin text-[#BFA06C]" />}
                                        Cập Nhật Ghi Chú May Đo
                                    </button>
                                </div>
                            </div>
                            
                            {/* Update Status node buttons */}
                            <div className="bg-white p-5 rounded-2xl border border-[#e8dfd0] shadow-sm">
                                <h3 className="text-[10px] font-black uppercase tracking-widest text-[#9E9288] mb-4 pb-2 border-b border-[#f5f0ea]">Chuyển Đổi Tiến Trình Váy Cưới</h3>
                                <div className="grid grid-cols-2 gap-2">
                                    {STATUS_FLOW.map(s => {
                                        const active = selected.status === s;
                                        const allowed = selected.allowedNextStatuses?.includes(s);
                                        const cfg = STATUS_CONFIG[s];
                                        return (
                                            <button key={s} disabled={active || updating === selected.id || (!active && !allowed)}
                                                onClick={() => handleStatusUpdate(selected.id, s)}
                                                className={`px-4 py-2.5 rounded-xl text-[11px] font-bold transition-all border text-left ${
                                                    active ? `${cfg.color} cursor-default font-black shadow-sm` : 
                                                    allowed ? 'bg-[#fafafc] text-[#0D1F1A] border-[#e8dfd0] hover:border-[#BFA06C] hover:bg-white hover:shadow-sm' : 
                                                    'bg-[#fafafc]/50 text-[#c8c8d8] border-transparent cursor-not-allowed opacity-40'
                                                }`}>
                                                <div className="flex items-center justify-between">
                                                    <span>{cfg.label.split(' & ')[0]}</span>
                                                    {active ? <span className="text-[9.5px]">Đang Ở</span> : allowed && <span className="text-[9px] text-[#BFA06C]">Chuyển →</span>}
                                                </div>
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
        </div>
    );
};

export default ManageTailoringOrders;
