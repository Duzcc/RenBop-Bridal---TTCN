import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '../../utils/apiClient';
import {
    Users, Package, ShoppingBag, DollarSign,
    ArrowUpRight, TrendingUp, ChevronRight, Calendar,
    AlertCircle, Clock, CheckCircle2, BellRing, ArrowRight,
    ClipboardList, RefreshCw, Filter, FileDown, Loader2
} from 'lucide-react';
import {
    AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell
} from 'recharts';
import DateFilter from '../../components/admin/DateFilter';
import { useApiCache } from '../../utils/useApiCache';
import { exportDashboardPDF } from '../../utils/exportPDF';

/* ── Mock data ── */
const STATUS_COLORS = {
    PENDING:     '#BFA06C', // Gold
    IN_PROGRESS: '#4b6b94', // Steel blue
    COMPLETED:   '#1c7a59', // Deep emerald
    CANCELLED:   '#9c4c4c', // Muted rose
};
const STATUS_LABEL = {
    PENDING:     'Chờ xử lý',
    IN_PROGRESS: 'Đang xử lý',
    COMPLETED:   'Hoàn thành',
    CANCELLED:   'Đã hủy',
};

/* ── Custom Tooltips ── */
const AreaTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="bg-[#0A1612] text-white px-4 py-3 rounded-xl shadow-2xl text-[12px] font-bold min-w-[140px] border border-white/5">
            <p className="text-[#BFA06C] mb-2 uppercase tracking-wider text-[10px]">{label}</p>
            {payload.map((p, i) => (
                <div key={i} className="flex justify-between gap-4">
                    <span className="text-white/60">{p.name}</span>
                    <span style={{ color: p.color }}>{p.value?.toLocaleString('vi-VN')}</span>
                </div>
            ))}
        </div>
    );
};

const DonutTooltip = ({ active, payload }) => {
    if (!active || !payload?.length) return null;
    const d = payload[0];
    return (
        <div className="bg-[#0A1612] text-white px-3 py-2 rounded-xl shadow-2xl text-[12px] font-bold border border-white/5">
            <span className="text-white/60 mr-2">{STATUS_LABEL[d.name] || d.name}:</span>
            <span style={{ color: d.payload.fill }}>{d.value} đơn</span>
        </div>
    );
};

/* ── Skeleton Loader ── */
const SkeletonDashboard = () => (
    <div className="max-w-[1400px] mx-auto px-6 py-8 space-y-6 font-sans animate-pulse">
        <div className="h-10 w-64 bg-[#e8dfd0] rounded-xl mb-4" />
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className="h-64 bg-[#e8dfd0] rounded-3xl" />
            <div className="lg:col-span-2 grid grid-cols-2 gap-6">
                {[1,2,3,4].map(i => <div key={i} className="h-32 bg-[#f5f0ea] rounded-3xl" />)}
            </div>
            <div className="h-64 bg-[#e8dfd0] rounded-3xl" />
        </div>
        <div className="h-[400px] bg-[#f5f0ea] rounded-3xl" />
    </div>
);

/* ── Main Component ── */
const AdminOverview = () => {
    const navigate = useNavigate();
    const [revenuePeriod, setRevenuePeriod] = useState(7);
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');
    const [exporting, setExporting] = useState(false);

    const handleExportPDF = async () => {
        setExporting(true);
        try {
            await exportDashboardPDF('dashboard-content', { title: 'Báo cáo Tổng quan', fromDate, toDate });
        } finally {
            setExporting(false);
        }
    };

    const statsEndpoint = useMemo(() => {
        const params = new URLSearchParams();
        if (fromDate) {
            params.append('from', `${fromDate}T00:00:00+07:00`);
        }
        if (toDate) {
            params.append('to', `${toDate}T23:59:59.999+07:00`);
        }
        return `/admin/dashboard?${params.toString()}`;
    }, [fromDate, toDate]);

    const chartEndpoint = useMemo(() => {
        const params = new URLSearchParams();
        if (fromDate && toDate) {
            params.append('from', `${fromDate}T00:00:00+07:00`);
            params.append('to', `${toDate}T23:59:59.999+07:00`);
        } else {
            params.append('period', revenuePeriod);
        }
        return `/admin/dashboard/revenue-chart?${params.toString()}`;
    }, [revenuePeriod, fromDate, toDate]);

    const { data: statsData, loading: statsLoading } = useApiCache(statsEndpoint);
    const { data: chartRes, loading: chartLoading } = useApiCache(chartEndpoint);

    const stats = statsData?.data || statsData;
    const cacheMetrics = stats ? { hit: stats.cacheHit, time: stats.executionTimeMs } : null;

    const revenueData = useMemo(() => {
        const cData = chartRes?.data?.chartData || chartRes?.chartData || [];
        return cData.map(item => {
            const parts = item.date.split('-');
            const label = parts.length === 3 ? `${parts[2]}/${parts[1]}` : item.date;
            return {
                name: label,
                doanhThu: item.revenue || 0,
                donHang: item.orderCount || 0
            };
        });
    }, [chartRes]);

    const loading = statsLoading || chartLoading;

    const formatCurrency = (val) =>
        new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val || 0);

    const formatAxisCurrency = (val) => {
        if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(0)}tr`;
        return val.toLocaleString('vi-VN');
    };

    const donutData = useMemo(() => {
        if (!stats?.statusCounts) return [];
        return Object.entries(stats.statusCounts).map(([key, value]) => ({ name: key, value }));
    }, [stats]);

    const isFiltered = !!(fromDate || toDate);

    const cards = [
        { 
            label: isFiltered ? 'Doanh thu kỳ chọn' : 'Doanh thu hôm nay', 
            value: formatCurrency(isFiltered ? stats?.totalRevenue : stats?.todayRevenue), 
            icon: DollarSign, 
            color: 'text-[#1c7a59]', 
            bg: 'bg-[#1c7a59]/5', 
            trend: isFiltered ? 'Kỳ lọc' : 'Hôm nay', 
            stroke: '#1c7a59' 
        },
        { 
            label: isFiltered ? 'Đơn hàng kỳ chọn' : 'Đơn hàng hôm nay', 
            value: (isFiltered ? stats?.totalOrders : stats?.todayOrders) ?? '0', 
            icon: ShoppingBag, 
            color: 'text-[#BFA06C]', 
            bg: 'bg-[#BFA06C]/5', 
            trend: isFiltered ? 'Kỳ lọc' : 'Hôm nay', 
            stroke: '#BFA06C' 
        },
        { 
            label: isFiltered ? 'Khách hàng mới (Kỳ)' : 'Tổng khách hàng',
            value: stats?.totalUsers ?? '0', 
            icon: Users, 
            color: 'text-[#4b6b94]', 
            bg: 'bg-[#4b6b94]/5', 
            trend: isFiltered ? 'Đăng ký mới' : 'Tất cả',
            stroke: '#4b6b94' 
        },
        { 
            label: isFiltered ? 'Doanh thu hôm nay' : 'Tổng doanh thu',
            value: formatCurrency(isFiltered ? stats?.todayRevenue : stats?.totalRevenue), 
            icon: DollarSign, 
            color: 'text-[#7d568c]', 
            bg: 'bg-[#7d568c]/5', 
            trend: isFiltered ? 'Hôm nay' : 'Tất cả',
            stroke: '#7d568c' 
        },
    ];

    if (loading) return <SkeletonDashboard />;

    return (
        <div id="dashboard-content" className="max-w-[1400px] mx-auto px-8 py-8 space-y-8 font-sans">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[rgba(13,31,26,0.06)] pb-6">
                <div className="text-left">
                    <h1 className="text-2xl md:text-3xl font-serif text-[#0D1F1A] tracking-tight">Tổng Quan Hệ Thống</h1>
                    <p className="text-[12px] font-semibold text-[#9E9288] mt-1.5 flex items-center gap-2 flex-wrap">
                        <Calendar size={13} className="text-[#BFA06C]" />
                        {isFiltered
                            ? <>Đang lọc: <span className="text-[#BFA06C]">{fromDate && toDate && fromDate === toDate ? fromDate : `${fromDate || '...'} → ${toDate || '...'}`}</span></>
                            : <>Hôm nay, {new Date().toLocaleDateString('vi-VN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</>
                        }
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    {cacheMetrics && (
                        <div className={`hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl border text-[10px] font-bold shadow-sm ${cacheMetrics.hit ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-blue-50 text-blue-700 border-blue-100'}`}>
                            {cacheMetrics.hit ? <CheckCircle2 size={13} /> : <RefreshCw size={13} className="animate-spin" />}
                            {cacheMetrics.hit ? 'Dữ liệu Cache' : 'Dữ liệu Trực tiếp'}
                            <span className="opacity-60 font-mono">({cacheMetrics.time}ms)</span>
                        </div>
                    )}
                    <button
                        id="btn-export-pdf"
                        onClick={handleExportPDF}
                        disabled={exporting}
                        className="hidden md:flex items-center gap-2 px-4 py-2 bg-[#0D1F1A] hover:bg-black text-white rounded-xl text-[11px] font-bold transition-all shadow-sm disabled:opacity-60"
                    >
                        {exporting ? <Loader2 size={13} className="animate-spin" /> : <FileDown size={13} className="text-[#BFA06C]" />}
                        {exporting ? 'Đang xuất...' : 'Xuất Báo Cáo'}
                    </button>
                    <div className="flex items-center bg-white border border-[rgba(13,31,26,0.06)] rounded-xl p-1 shadow-sm h-10">
                        <DateFilter onFilterChange={({ fromDate, toDate }) => { setFromDate(fromDate); setToDate(toDate); }} />
                    </div>
                    {(!fromDate && !toDate) && (
                        <div className="flex items-center gap-1 p-1 bg-[#faf6f0] border border-[rgba(13,31,26,0.06)] rounded-xl h-10">
                            {[7, 30, 365].map(days => (
                                <button key={days} onClick={() => setRevenuePeriod(days)}
                                    className={`px-3.5 py-1 text-[11px] font-bold rounded-lg transition-all h-full ${revenuePeriod === days ? 'bg-white text-[#0D1F1A] shadow-sm' : 'text-[#9E9288] hover:text-[#0D1F1A]'}`}>
                                    {days === 365 ? '1 năm' : `${days} ngày`}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Bento Grid Top Row */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                
                {/* 1. Actionable Alerts (Span 1) */}
                <div className="bg-[#0A1612] rounded-[24px] p-6 shadow-xl text-white flex flex-col justify-between relative overflow-hidden group h-[380px] border border-white/5">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-[#BFA06C] rounded-full blur-[70px] opacity-15 group-hover:opacity-30 transition-opacity duration-700" />
                    <div>
                        <div className="flex items-center gap-2 mb-6 text-left">
                            <BellRing size={18} className="text-[#BFA06C]" />
                            <h3 className="font-bold text-[14px] uppercase tracking-wider text-white/90">Cần Xử Lý Ngay</h3>
                        </div>
                        <div className="space-y-5 relative z-10 text-left">
                            <div className="flex items-start gap-3.5">
                                <div className="w-8.5 h-8.5 rounded-xl bg-red-500/10 text-red-400 flex items-center justify-center shrink-0 border border-red-500/15">
                                    <AlertCircle size={15} />
                                </div>
                                <div>
                                    <p className="text-[13px] font-bold text-white">{stats?.pendingOrders || 0} Đơn hàng mới</p>
                                    <p className="text-[11px] text-white/50 mt-0.5">Đang chờ quản trị viên xác nhận</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-3.5">
                                <div className="w-8.5 h-8.5 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0 border border-amber-500/15">
                                    <ClipboardList size={15} />
                                </div>
                                <div>
                                    <p className="text-[13px] font-bold text-white">{stats?.activeTailoringOrders || 0} Phiếu may đo</p>
                                    <p className="text-[11px] text-white/50 mt-0.5">Đang trong tiến trình may mẫu</p>
                                </div>
                            </div>
                        </div>
                    </div>
                    <button className="w-full py-3 bg-white/5 hover:bg-white/10 text-white rounded-xl text-[11px] font-bold tracking-wider uppercase transition-colors duration-300 flex items-center justify-center gap-2 border border-white/5">
                        Xem danh sách <ArrowRight size={13} />
                    </button>
                </div>

                {/* 2. KPI Metrics (Span 2) */}
                <div className="lg:col-span-2 grid grid-cols-2 gap-6 h-[380px]">
                    {cards.map((card, idx) => (
                        <div key={idx} className="bg-white rounded-[24px] border border-[rgba(13,31,26,0.06)] p-6 shadow-sm hover:shadow-md hover:border-[rgba(191,160,108,0.30)] hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between group relative overflow-hidden text-left">
                            <div className="absolute -right-4 -bottom-4 w-20 h-20 rounded-full blur-xl opacity-0 group-hover:opacity-[0.04] transition-opacity duration-300"
                                 style={{ backgroundColor: card.stroke }} />
                            
                            <div className="flex items-start justify-between relative z-10">
                                <div className={`${card.bg} ${card.color} p-3 rounded-xl transition-transform duration-300 shadow-sm border border-[rgba(13,31,26,0.06)]`}>
                                    <card.icon size={16} />
                                </div>
                                <div className="flex items-center gap-1 text-[9px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100 shadow-sm">
                                    <ArrowUpRight size={10} /> {card.trend}
                                </div>
                            </div>
                            
                            <div className="mt-6 relative z-10">
                                <p className="text-[#9E9288] text-[9px] font-bold uppercase tracking-widest mb-1.5">{card.label}</p>
                                <p className="text-xl md:text-2xl font-black text-[#0D1F1A] tracking-tight group-hover:text-champagne transition-colors">{card.value}</p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* 3. Fitting Sessions Timeline (Span 1) */}
                <div className="bg-white rounded-[24px] border border-[rgba(13,31,26,0.06)] shadow-sm p-6 flex flex-col h-[380px]">
                    <div className="flex items-center justify-between mb-5 text-left">
                        <h3 className="font-bold text-[14px] text-[#0D1F1A] uppercase tracking-wider">Lịch Hẹn Thử Váy</h3>
                        <span className="bg-[#BFA06C]/10 text-champagne px-2 py-0.5 rounded-md text-[10px] font-bold">{stats?.upcomingFittingsList?.length || 0} Lịch</span>
                    </div>
                    <div className="flex-1 overflow-y-auto pr-2 admin-scroll space-y-5 relative text-left">
                        <div className="absolute left-2 top-2 bottom-2 w-px bg-[rgba(13,31,26,0.06)]" />
                        {(stats?.upcomingFittingsList || []).map((fit, i) => (
                            <div key={fit.id} onClick={() => navigate('/admin/fitting-sessions')} className="relative pl-6 cursor-pointer hover:bg-[#faf6f0]/40 rounded-lg p-1.5 transition-all">
                                <div className={`absolute left-0 top-1 w-4 h-4 rounded-full border-4 border-white ${
                                    fit.status === 'COMPLETED' ? 'bg-emerald-500 animate-pulse' :
                                    fit.status === 'IN_PROGRESS' ? 'bg-blue-500 animate-pulse' : 'bg-gray-300'
                                }`} />
                                <div className="text-[10px] font-bold text-champagne mb-0.5">
                                    {fit.fittingDate ? new Date(fit.fittingDate).toLocaleString('vi-VN', {hour:'2-digit', minute:'2-digit', day:'2-digit', month:'2-digit'}) : '—'}
                                </div>
                                <div className="text-[12.5px] font-bold text-[#0D1F1A] truncate">Phụ trách: {fit.staffName || 'Chưa gán'}</div>
                                <div className="text-[10.5px] font-medium text-[#9E9288] mt-0.5">Đơn may đo #{fit.tailoringOrderId}</div>
                            </div>
                        ))}
                        {(!stats?.upcomingFittingsList || stats.upcomingFittingsList.length === 0) && (
                            <div className="text-[11.5px] text-[#9E9288] font-medium mt-4 text-center">Không có lịch hẹn.</div>
                        )}
                    </div>
                    <button onClick={() => navigate('/admin/fitting-sessions')} className="mt-4 pt-3 border-t border-[rgba(13,31,26,0.06)] text-[11px] font-bold text-[#9E9288] hover:text-[#0D1F1A] text-center transition-colors">
                        XEM TOÀN BỘ LỊCH HẸN
                    </button>
                </div>
            </div>

            {/* Bento Grid Middle Row: Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                
                {/* Area Chart */}
                <div className="lg:col-span-2 bg-white rounded-[24px] border border-[rgba(13,31,26,0.06)] shadow-sm p-6 text-left">
                    <div className="flex flex-wrap items-center justify-between mb-6 gap-3">
                        <div>
                            <h3 className="text-[14px] font-bold text-[#0D1F1A] uppercase tracking-wider">Doanh Thu & Đơn Hàng</h3>
                            <p className="text-[11px] text-[#9E9288] mt-0.5">Biểu đồ thống kê chi tiết</p>
                        </div>
                        <div className="flex items-center gap-4 text-[10px] font-bold uppercase tracking-wider">
                            <span className="flex items-center gap-1.5 text-[#5e5e70]">
                                <span className="w-2.5 h-2.5 rounded-full bg-champagne" /> Doanh thu
                            </span>
                            <span className="flex items-center gap-1.5 text-[#5e5e70]">
                                <span className="w-2.5 h-2.5 rounded-full bg-blue-400" /> Đơn hàng
                            </span>
                        </div>
                    </div>
                    <div className="h-[280px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={revenueData} margin={{ top: 5, right: 5, left: 10, bottom: 5 }}>
                                <defs>
                                    <linearGradient id="gradGold" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#BFA06C" stopOpacity={0.25} />
                                        <stop offset="95%" stopColor="#BFA06C" stopOpacity={0} />
                                    </linearGradient>
                                    <linearGradient id="gradBlue" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#60a5fa" stopOpacity={0.2} />
                                        <stop offset="95%" stopColor="#60a5fa" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <XAxis dataKey="name" tick={{ fontSize: 10, fontWeight: 700, fill: '#9E9288' }} axisLine={false} tickLine={false} />
                                <YAxis yAxisId="left" tickFormatter={formatAxisCurrency} tick={{ fontSize: 9, fontWeight: 700, fill: '#9E9288' }} axisLine={false} tickLine={false} width={40} />
                                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 9, fontWeight: 700, fill: '#9E9288' }} axisLine={false} tickLine={false} width={24} />
                                <Tooltip content={<AreaTooltip />} cursor={{ stroke: 'rgba(13, 14, 23, 0.05)', strokeWidth: 1 }} />
                                <Area yAxisId="left" type="monotone" dataKey="doanhThu" stroke="#BFA06C" strokeWidth={2.5} fill="url(#gradGold)" dot={false} activeDot={{ r: 4, fill: '#BFA06C', stroke: 'white', strokeWidth: 2 }} />
                                <Area yAxisId="right" type="monotone" dataKey="donHang" stroke="#60a5fa" strokeWidth={2} fill="url(#gradBlue)" dot={false} activeDot={{ r: 4, fill: '#60a5fa', stroke: 'white', strokeWidth: 2 }} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Donut Chart */}
                <div className="bg-white rounded-[24px] border border-[rgba(13,31,26,0.06)] shadow-sm p-6 flex flex-col text-left">
                    <div className="mb-4">
                        <h3 className="text-[14px] font-bold text-[#0D1F1A] uppercase tracking-wider">Trạng Thái Đơn Hàng</h3>
                    </div>
                    <div className="flex-1 min-h-[190px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={donutData.length ? donutData : [
                                        { name: 'COMPLETED', value: 45 }, { name: 'PENDING', value: 20 },
                                        { name: 'IN_PROGRESS', value: 25 }, { name: 'CANCELLED', value: 10 }
                                    ]}
                                    cx="50%" cy="50%" innerRadius="62%" outerRadius="82%" paddingAngle={4} dataKey="value" strokeWidth={0}
                                >
                                    {(donutData.length ? donutData : [
                                        { name: 'COMPLETED', value: 45 }, { name: 'PENDING', value: 20 },
                                        { name: 'IN_PROGRESS', value: 25 }, { name: 'CANCELLED', value: 10 }
                                    ]).map((entry, index) => (
                                        <Cell key={index} fill={STATUS_COLORS[entry.name] || '#9E9288'} />
                                    ))}
                                </Pie>
                                <Tooltip content={<DonutTooltip />} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="mt-4 space-y-2">
                        {(donutData.length ? donutData : [
                            { name: 'COMPLETED', value: 45 }, { name: 'PENDING', value: 20 },
                            { name: 'IN_PROGRESS', value: 25 }, { name: 'CANCELLED', value: 10 }
                        ]).map((d, i) => {
                            const total = donutData.length ? stats?.totalOrders || 1 : 100;
                            const pct = Math.round((d.value / total) * 100);
                            return (
                                <div key={i} className="flex items-center justify-between text-[11.5px]">
                                    <div className="flex items-center gap-2">
                                        <span className="w-2.5 h-2.5 rounded-full" style={{ background: STATUS_COLORS[d.name] || '#9E9288' }} />
                                        <span className="font-semibold text-[#5e5e70]">{STATUS_LABEL[d.name] || d.name}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="font-bold text-[#0D1F1A]">{d.value}</span>
                                        <span className="text-[9.5px] font-bold text-[#9E9288] w-8 text-right">{pct}%</span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Funnel Chart (Luxury Midnight Gold Funnel) */}
                <div className="bg-gradient-to-br from-[#0A1612] to-[#141522] rounded-[24px] p-6 shadow-xl text-white flex flex-col justify-between border border-white/5 relative overflow-hidden text-left">
                    <div className="absolute -right-12 -top-12 w-36 h-36 bg-[#BFA06C] rounded-full blur-[80px] opacity-10" />
                    <div className="mb-4 relative z-10">
                        <h3 className="text-[13px] font-bold uppercase tracking-wider text-[#BFA06C]">Phễu Chuyển Đổi</h3>
                        <p className="text-[11px] text-gray-400 font-medium mt-0.5">Tiến trình chốt hợp đồng cưới</p>
                    </div>
                    <div className="flex-1 flex flex-col justify-center gap-2.5 relative z-10">
                        {[
                            { name: 'Tiếp cận khách hàng', value: 1250, bg: 'from-[#BFA06C]/15 to-[#BFA06C]/5 border-[#BFA06C]/20 text-[#D4BA8A]', w: 'w-full' },
                            { name: 'Tư vấn / Thử váy', value: 450, bg: 'from-[#4b6b94]/15 to-[#4b6b94]/5 border-[#4b6b94]/20 text-[#7190b8]', w: 'w-[88%]' },
                            { name: 'Ký hợp đồng thuê/may', value: 180, bg: 'from-[#7d568c]/15 to-[#7d568c]/5 border-[#7d568c]/20 text-[#9c75ab]', w: 'w-[76%]' },
                            { name: 'Giao váy thành công', value: 65, bg: 'from-[#1c7a59]/15 to-[#1c7a59]/5 border-[#1c7a59]/20 text-[#3aa680]', w: 'w-[64%]' }
                        ].map((step, i, arr) => (
                            <div key={i} className="flex flex-col items-center w-full">
                                <div className={`h-11 ${step.w} flex items-center justify-between px-4 rounded-xl border bg-gradient-to-r ${step.bg} shadow-md backdrop-blur-sm transition-all duration-300 hover:scale-[1.01]`}>
                                    <span className="text-[10px] md:text-[11px] font-bold tracking-wide">{step.name}</span>
                                    <div className="flex items-center gap-2">
                                        <span className="text-[12.5px] font-black">{step.value}</span>
                                        <span className="text-[8.5px] font-mono opacity-40">leads</span>
                                    </div>
                                </div>
                                {i < arr.length - 1 && (
                                    <div className="h-4.5 flex items-center justify-center text-[9px] font-bold text-[#BFA06C]/85">
                                        ✦ Tỷ lệ giữ chân: {Math.round((arr[i+1].value / step.value) * 100)}%
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Bottom Row: Recent Orders Table */}
            <div className="bg-white rounded-[24px] border border-[rgba(13,31,26,0.06)] shadow-sm overflow-hidden text-left">
                <div className="px-8 py-5 border-b border-[rgba(13,31,26,0.06)] flex items-center justify-between">
                    <div>
                        <h3 className="text-[14px] font-bold text-[#0D1F1A] uppercase tracking-wider">Đơn Hàng Mới Nhất</h3>
                        <p className="text-[11.5px] text-[#9E9288] mt-0.5">{stats?.recentOrders?.length || 0} đơn giao dịch gần đây</p>
                    </div>
                    <button onClick={() => navigate('/admin/orders')} className="text-[12.5px] font-bold text-[#BFA06C] flex items-center gap-1 hover:gap-2 transition-all">
                        XEM TẤT CẢ <ChevronRight size={15} />
                    </button>
                </div>
                <div className="overflow-x-auto admin-scroll">
                    <table className="w-full text-left text-[12.5px]">
                        <thead className="bg-[#faf6f0] text-[9.5px] font-bold uppercase tracking-wider text-[#9E9288] border-b border-[rgba(13,31,26,0.06)]">
                            <tr>
                                <th className="px-8 py-4.5">ID / Khách hàng</th>
                                <th className="px-8 py-4.5">Số tiền</th>
                                <th className="px-8 py-4.5">Trạng thái đơn hàng</th>
                                <th className="px-8 py-4.5 text-right"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[rgba(13,31,26,0.06)]">
                            {stats?.recentOrders?.length > 0 ? stats.recentOrders.map((order) => (
                                <tr key={order.id} onClick={() => navigate('/admin/orders')} className="hover:bg-[#faf6f0] transition-colors group cursor-pointer">
                                    <td className="px-8 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#BFA06C] to-[#D4BA8A] flex items-center justify-center text-[#0D1F1A] text-[11px] font-bold uppercase shrink-0 shadow-sm">
                                                {(order.customerName || '#')[0]}
                                            </div>
                                            <div>
                                                <div className="font-bold text-[#0D1F1A]">#{order.id}</div>
                                                <div className="text-[10.5px] text-[#9E9288] mt-0.5">{order.customerName}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-4 font-bold text-[#0D1F1A]">
                                        {formatCurrency(order.totalAmount)}
                                    </td>
                                    <td className="px-8 py-4">
                                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[10px] font-bold ${
                                            order.status === 'COMPLETED' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                                            order.status === 'PENDING'   ? 'bg-amber-50   text-amber-700   border-amber-200'   :
                                            order.status === 'CANCELLED' ? 'bg-red-50     text-red-700     border-red-200'     :
                                                                           'bg-blue-50    text-blue-700    border-blue-200'
                                        }`}>
                                            <span className="w-1.5 h-1.5 rounded-full" style={{ background: STATUS_COLORS[order.status] || '#9E9288' }} />
                                            {STATUS_LABEL[order.status] || order.status}
                                        </span>
                                    </td>
                                    <td className="px-8 py-4 text-right">
                                        <button className="p-2 bg-[#faf6f0] rounded-lg text-[#9E9288] opacity-0 group-hover:opacity-100 group-hover:text-[#BFA06C] group-hover:bg-[#BFA06C]/10 transition-all">
                                            <ChevronRight size={15} />
                                        </button>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan={4} className="px-8 py-12 text-center text-[#9E9288] font-medium">
                                        Chưa có dữ liệu đơn hàng.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

        </div>
    );
};

export default AdminOverview;

