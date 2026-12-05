import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { apiClient } from '../../utils/apiClient';
import { useToast } from '../../context/ToastContext';
import { Loader2, RefreshCw, Tag, Trash2, PenBox, Plus, X, Search, FolderOpen } from 'lucide-react';
import Pagination from '../../components/admin/Pagination';

const EMPTY_FORM = { name: '', description: '' };

const ManageCategories = () => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading]       = useState(true);
    const [search, setSearch]         = useState('');
    const { showToast }               = useToast();
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCat, setEditingCat]   = useState(null);
    const [form, setForm]               = useState(EMPTY_FORM);
    const [isSaving, setIsSaving]       = useState(false);

    // Assign products states
    const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
    const [assigningCat, setAssigningCat]           = useState(null);
    const [allProducts, setAllProducts]             = useState([]);
    const [loadingProducts, setLoadingProducts]     = useState(false);
    const [selectedProductIds, setSelectedProductIds] = useState(new Set());
    const [searchProductText, setSearchProductText] = useState('');
    const [isSavingProducts, setIsSavingProducts]   = useState(false);

    // eslint-disable-next-line react-hooks/exhaustive-deps -- chủ đích: chỉ chạy khi các giá trị đã liệt kê thay đổi; thêm hàm vào danh sách sẽ gọi API lặp mỗi lần render
    useEffect(() => { fetchCategories(); }, []);

    const fetchCategories = async () => {
        setLoading(true);
        try {
            const res = await apiClient('/categories');
            if (res.success) setCategories(res.data?.content || res.data || []);
        } catch { showToast('❌ Không thể tải danh mục'); }
        finally { setLoading(false); }
    };

    const openAssignProducts = async (cat) => {
        setAssigningCat(cat);
        setIsAssignModalOpen(true);
        setLoadingProducts(true);
        setSearchProductText('');
        try {
            const res = await apiClient('/products?size=1000');
            if (res.success) {
                const productsList = res.data?.content || res.data || [];
                setAllProducts(productsList);
                const selectedIds = new Set(
                    productsList
                        .filter(p => p.category?.id === cat.id)
                        .map(p => p.id)
                );
                setSelectedProductIds(selectedIds);
            }
        } catch {
            showToast('❌ Không thể tải danh sách sản phẩm');
        } finally {
            setLoadingProducts(false);
        }
    };

    const handleSaveProducts = async (e) => {
        e.preventDefault();
        setIsSavingProducts(true);
        try {
            const res = await apiClient(`/categories/${assigningCat.id}/products`, {
                method: 'PUT',
                body: JSON.stringify(Array.from(selectedProductIds))
            });
            if (res.success) {
                showToast('✅ Đã sắp xếp sản phẩm vào danh mục');
                setIsAssignModalOpen(false);
                setAssigningCat(null);
                fetchCategories();
            }
        } catch (err) {
            showToast(`❌ Lỗi: ${err.message}`);
        } finally {
            setIsSavingProducts(false);
        }
    };

    const openCreate = () => {
        setEditingCat(null);
        setForm(EMPTY_FORM);
        setIsModalOpen(true);
    };

    const openEdit = (cat) => {
        setEditingCat(cat);
        setForm({ name: cat.name || '', description: cat.description || '' });
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingCat(null);
        setForm(EMPTY_FORM);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            const url    = editingCat ? `/categories/${editingCat.id}` : '/categories';
            const method = editingCat ? 'PUT' : 'POST';
            const res = await apiClient(url, { method, body: JSON.stringify(form) });
            if (res.success) {
                showToast(editingCat ? '✅ Đã cập nhật danh mục' : '✅ Tạo danh mục thành công');
                closeModal();
                fetchCategories();
            }
        } catch (err) {
            showToast(`❌ Lỗi: ${err.message}`);
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async (cat) => {
        if (!window.confirm(`Xóa danh mục "${cat.name}"? Hành động này không thể khôi phục.`)) return;
        try {
            const res = await apiClient(`/categories/${cat.id}`, { method: 'DELETE' });
            if (res.success) {
                showToast('✅ Đã xóa danh mục');
                fetchCategories();
            }
        } catch (err) {
            showToast(`❌ Lỗi: ${err.message}`);
        }
    };

    const filtered = categories.filter(c =>
        c.name?.toLowerCase().includes(search.toLowerCase()) ||
        c.slug?.toLowerCase().includes(search.toLowerCase())
    );
    const totalPages = Math.ceil(filtered.length / itemsPerPage);
    const paginated = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    // Simple color palette for category badges
    const PALETTE = [
        { bg: 'bg-[#BFA06C]/10', text: 'text-[#BFA06C]', border: 'border-[#BFA06C]/30' },
        { bg: 'bg-blue-50',      text: 'text-blue-600',   border: 'border-blue-200' },
        { bg: 'bg-purple-50',    text: 'text-purple-600',  border: 'border-purple-200' },
        { bg: 'bg-emerald-50',   text: 'text-emerald-600', border: 'border-emerald-200' },
        { bg: 'bg-pink-50',      text: 'text-pink-600',    border: 'border-pink-200' },
        { bg: 'bg-orange-50',    text: 'text-orange-600',  border: 'border-orange-200' },
    ];

    return (
        <div className="max-w-[1400px] mx-auto px-6 py-8 space-y-6 font-sans">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-[#0D1F1A]">Quản lý Danh Mục</h1>
                    <p className="text-[13px] font-medium text-[#6B6055] mt-0.5">
                        {categories.length} danh mục · {categories.filter(c => (c.productCount || 0) > 0).length} có sản phẩm
                    </p>
                </div>
                <div className="flex gap-2">
                    <button onClick={fetchCategories}
                        className="flex items-center gap-2 px-3 py-2 bg-white border border-[#e8dfd0] rounded-xl text-[12px] font-bold hover:bg-[#faf6f0] transition-all shadow-sm">
                        <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
                    </button>
                    <button onClick={openCreate}
                        className="flex items-center gap-1.5 bg-[#0D1F1A] hover:bg-black text-white px-4 py-2 rounded-xl text-[12px] font-bold transition-all shadow-sm">
                        <Plus size={14} /> Thêm Danh Mục
                    </button>
                </div>
            </div>

            {/* Search */}
            <div className="relative max-w-sm">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9E9288]" />
                <input type="text" placeholder="Tìm kiếm danh mục..."
                    value={search} onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
                    className="w-full pl-9 pr-4 py-2 bg-white border border-[#e8dfd0] rounded-xl text-[13px] outline-none focus:border-[#BFA06C] transition-all shadow-sm" />
            </div>

            {/* Kanban Card Grid */}
            {loading ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 animate-pulse">
                    {[1,2,3,4,5].map(i => <div key={i} className="h-[160px] bg-white rounded-2xl border border-[#e8dfd0]" />)}
                </div>
            ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                    {paginated.map((cat, idx) => {
                        const p = PALETTE[idx % PALETTE.length];
                        return (
                            <div key={cat.id}
                                className="relative bg-white rounded-2xl border border-[#e8dfd0] shadow-sm p-5 flex flex-col gap-3 hover:shadow-lg hover:-translate-y-1 transition-all group cursor-default overflow-hidden">
                                {/* Background accent */}
                                <div className={`absolute top-0 left-0 right-0 h-1 rounded-t-2xl ${p.bg.replace('/10','')}`} style={{background: p.text.includes('c9a96e') ? '#BFA06C' : undefined}} />

                                {/* Icon & Name */}
                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl font-black border ${p.bg} ${p.text} ${p.border} shrink-0`}>
                                    {cat.name?.[0]?.toUpperCase() || '?'}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="font-black text-[#0D1F1A] text-[14px] leading-tight truncate">{cat.name}</div>
                                    {cat.description ? (
                                        <p className="text-[11px] text-[#9E9288] mt-1 leading-snug line-clamp-2">{cat.description}</p>
                                    ) : (
                                        <p className="text-[11px] text-[#c8c8d8] mt-1 italic">Chưa có mô tả</p>
                                    )}
                                </div>

                                {/* Footer */}
                                <div className="flex items-center justify-between">
                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${(cat.productCount||0) > 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-[#f5f0ea] text-[#9E9288]'}`}>
                                        {cat.productCount || 0} SP
                                    </span>
                                    {cat.slug && (
                                        <span className="text-[10px] font-mono text-[#9E9288] truncate max-w-[80px]">/{cat.slug}</span>
                                    )}
                                </div>

                                {/* Hover Actions Overlay */}
                                <div className="absolute inset-0 bg-[#0A1612]/90 backdrop-blur-sm rounded-2xl flex flex-col items-center justify-center gap-2.5 opacity-0 group-hover:opacity-100 transition-all duration-300">
                                    <button onClick={() => openAssignProducts(cat)}
                                        className="flex items-center gap-2 w-[140px] justify-center px-4 py-2 bg-[#BFA06C] text-white rounded-xl text-[12px] font-bold hover:bg-[#b08e54] transition-all shadow-md">
                                        <FolderOpen size={13} /> Sắp xếp SP
                                    </button>
                                    <button onClick={() => openEdit(cat)}
                                        className="flex items-center gap-2 w-[140px] justify-center px-4 py-2 bg-white text-[#0A1612] rounded-xl text-[12px] font-bold hover:bg-slate-100 transition-all shadow-md">
                                        <PenBox size={13} /> Chỉnh sửa
                                    </button>
                                    <button onClick={() => handleDelete(cat)}
                                        className="flex items-center gap-2 w-[140px] justify-center px-4 py-2 bg-[#9c4c4c] text-white rounded-xl text-[12px] font-bold hover:bg-[#853f3f] transition-all shadow-md">
                                        <Trash2 size={13} /> Xóa
                                    </button>
                                </div>
                            </div>
                        );
                    })}

                    {/* Dashed "Add new" card */}
                    <button onClick={openCreate}
                        className="h-[160px] border-2 border-dashed border-[#e8dfd0] rounded-2xl flex flex-col items-center justify-center gap-2 text-[#9E9288] hover:border-[#BFA06C] hover:text-[#BFA06C] hover:bg-[#BFA06C]/5 transition-all group">
                        <div className="w-10 h-10 rounded-xl border-2 border-dashed border-current flex items-center justify-center group-hover:scale-110 transition-transform">
                            <Plus size={18} />
                        </div>
                        <span className="text-[12px] font-bold">Thêm danh mục</span>
                    </button>
                </div>
            )}

            <div className="bg-white rounded-xl shadow-sm border border-[#e8dfd0] overflow-hidden">
                <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
                {!loading && (
                    <div className="px-6 py-4 bg-[#faf6f0] border-t border-[#e8dfd0] text-[11px] font-bold text-[#9E9288] uppercase tracking-wider">
                        Hiển thị <span className="text-[#0D1F1A]">{filtered.length}</span> / {categories.length} danh mục
                    </div>
                )}
            </div>

            {/* Create / Edit Modal */}
            {isModalOpen && createPortal(
                <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#0A1612]/60 p-4 backdrop-blur-sm" onClick={closeModal}>
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-[500px] animate-in fade-in zoom-in-95 duration-200" onClick={e => e.stopPropagation()}>
                        <div className="flex justify-between items-center px-7 py-6 border-b border-[#f5f0ea]">
                            <div>
                                <h2 className="text-xl font-bold text-[#0D1F1A]">
                                    {editingCat ? 'Chỉnh sửa Danh Mục' : 'Thêm Danh Mục Mới'}
                                </h2>
                                {editingCat && <p className="text-[13px] font-medium text-[#9E9288] mt-0.5">{editingCat.name}</p>}
                            </div>
                            <button onClick={closeModal} className="w-8 h-8 flex items-center justify-center rounded-full text-[#9E9288] hover:text-[#0D1F1A] hover:bg-[#f5f0ea] transition-colors">
                                <X size={18} />
                            </button>
                        </div>

                        <form onSubmit={handleSave} className="p-7 space-y-5">
                            <div>
                                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6055] mb-2">Tên Danh Mục *</label>
                                <input required type="text" value={form.name}
                                    onChange={e => setForm({ ...form, name: e.target.value })}
                                    placeholder="VD: Váy Cưới Dài, Đầm Dạ Hội..."
                                    className="w-full bg-[#faf6f0] border border-transparent rounded-xl p-3 text-[14px] font-medium text-[#0D1F1A] outline-none focus:border-[#BFA06C] focus:bg-white transition-all" />
                            </div>
                            <div>
                                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#6B6055] mb-2">Mô Tả</label>
                                <textarea rows="3" value={form.description}
                                    onChange={e => setForm({ ...form, description: e.target.value })}
                                    placeholder="Mô tả ngắn về danh mục sản phẩm..."
                                    className="w-full bg-[#faf6f0] border border-transparent rounded-xl p-3 text-[14px] font-medium text-[#0D1F1A] outline-none focus:border-[#BFA06C] focus:bg-white transition-all resize-none" />
                            </div>

                            <div className="flex justify-end gap-3 pt-4 border-t border-[#f5f0ea]">
                                <button type="button" onClick={closeModal}
                                    className="px-6 py-3 text-[#0D1F1A] bg-[#f5f0ea] hover:bg-[#e8dfd0] rounded-xl font-bold transition-colors text-[13px]">
                                    Hủy
                                </button>
                                <button type="submit" disabled={isSaving}
                                    className="px-8 py-3 bg-[#0D1F1A] hover:bg-black text-white rounded-xl font-bold transition-all flex items-center gap-2 disabled:opacity-70 shadow-lg shadow-black/20 text-[13px]">
                                    {isSaving && <Loader2 size={16} className="animate-spin text-[#BFA06C]" />}
                                    {isSaving ? 'Đang lưu...' : editingCat ? 'Cập Nhật' : 'Tạo Danh Mục'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>,
                document.body
            )}

            {/* Assign Products Modal */}
            {isAssignModalOpen && assigningCat && createPortal(
                <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#0A1612]/60 p-4 backdrop-blur-sm" onClick={() => setIsAssignModalOpen(false)}>
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-[600px] h-[80vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200" onClick={e => e.stopPropagation()}>
                        <div className="flex justify-between items-center px-7 py-6 border-b border-[#f5f0ea]">
                            <div>
                                <h2 className="text-xl font-bold text-[#0D1F1A]">Sắp Xếp Sản Phẩm</h2>
                                <p className="text-[13px] font-medium text-[#BFA06C] mt-0.5">Danh mục: {assigningCat.name}</p>
                            </div>
                            <button onClick={() => setIsAssignModalOpen(false)} className="w-8 h-8 flex items-center justify-center rounded-full text-[#9E9288] hover:text-[#0D1F1A] hover:bg-[#f5f0ea] transition-colors">
                                <X size={18} />
                            </button>
                        </div>

                        {/* Search bar for products in modal */}
                        <div className="px-7 py-4 border-b border-[#f5f0ea] bg-[#faf6f0]">
                            <div className="relative">
                                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9E9288]" />
                                <input type="text" placeholder="Tìm sản phẩm cần sắp xếp..."
                                    value={searchProductText} onChange={e => setSearchProductText(e.target.value)}
                                    className="w-full pl-9 pr-4 py-2 bg-white border border-[#e8dfd0] rounded-xl text-[13px] outline-none focus:border-[#BFA06C] transition-all shadow-sm" />
                            </div>
                        </div>

                        {/* Products list */}
                        <div className="flex-1 overflow-y-auto p-7 space-y-3 admin-scroll">
                            {loadingProducts ? (
                                <div className="flex flex-col items-center justify-center py-12 text-[#9E9288] font-medium">
                                    <Loader2 className="animate-spin text-[#BFA06C] mb-2" size={24} />
                                    Đang tải danh sách sản phẩm...
                                </div>
                            ) : allProducts.length === 0 ? (
                                <div className="text-center py-12 text-[#9E9288] font-medium text-[13px]">Không có sản phẩm nào trong hệ thống.</div>
                            ) : (
                                (() => {
                                    const filteredProds = allProducts.filter(p =>
                                        p.name?.toLowerCase().includes(searchProductText.toLowerCase()) ||
                                        p.slug?.toLowerCase().includes(searchProductText.toLowerCase())
                                    );
                                    if (filteredProds.length === 0) {
                                        return <div className="text-center py-12 text-[#9E9288] font-medium text-[13px]">Không tìm thấy sản phẩm phù hợp.</div>;
                                    }
                                    return filteredProds.map(p => {
                                        const isChecked = selectedProductIds.has(p.id);
                                        let imageSrc = null;
                                        if (p.imageUrls && p.imageUrls.length > 0) {
                                            imageSrc = p.imageUrls[0];
                                        }
                                        return (
                                            <div key={p.id} onClick={() => {
                                                const next = new Set(selectedProductIds);
                                                if (next.has(p.id)) next.delete(p.id);
                                                else next.add(p.id);
                                                setSelectedProductIds(next);
                                            }}
                                            className={`flex items-center gap-4 p-3 rounded-2xl border transition-all cursor-pointer select-none ${
                                                isChecked ? 'border-[#BFA06C] bg-[#BFA06C]/5 shadow-sm' : 'border-[#e8dfd0] hover:bg-[#faf6f0]'
                                            }`}>
                                                <input type="checkbox" checked={isChecked} readOnly
                                                    className="w-4 h-4 rounded text-[#BFA06C] focus:ring-[#BFA06C] border-[#e8dfd0]" />
                                                
                                                {imageSrc ? (
                                                    <img src={imageSrc} alt={p.name} className="w-12 h-12 rounded-xl object-cover border border-[#e8dfd0] shrink-0" />
                                                ) : (
                                                    <div className="w-12 h-12 rounded-xl bg-[#f5f0ea] flex items-center justify-center text-[10px] font-bold text-[#9E9288] border border-[#e8dfd0] shrink-0">Không ảnh</div>
                                                )}

                                                <div className="flex-1 min-w-0">
                                                    <div className="font-bold text-[#0D1F1A] text-[13px] truncate">{p.name}</div>
                                                    <div className="flex items-center gap-2 mt-0.5">
                                                        <span className="text-[11px] font-mono text-[#9E9288]">ID: {p.id}</span>
                                                        {p.category && (
                                                            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                                                                p.category.id === assigningCat.id ? 'bg-[#BFA06C]/15 text-[#BFA06C]' : 'bg-[#f5f0ea] text-[#9E9288]'
                                                            }`}>
                                                                {p.category.name}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    });
                                })()
                            )}
                        </div>

                        {/* Footer */}
                        <div className="flex justify-between items-center px-7 py-5 border-t border-[#f5f0ea] bg-[#faf6f0]">
                            <div className="text-[12px] font-bold text-[#6B6055]">
                                Đã chọn: <span className="text-[#BFA06C] font-mono">{selectedProductIds.size}</span> sản phẩm
                            </div>
                            <div className="flex gap-2">
                                <button type="button" onClick={() => setIsAssignModalOpen(false)}
                                    className="px-5 py-2.5 text-[#0D1F1A] bg-white border border-[#e8dfd0] hover:bg-[#faf6f0] rounded-xl font-bold transition-colors text-[13px]">
                                    Hủy
                                </button>
                                <button type="button" onClick={handleSaveProducts} disabled={isSavingProducts || loadingProducts}
                                    className="px-7 py-2.5 bg-[#0D1F1A] hover:bg-black text-white rounded-xl font-bold transition-all flex items-center gap-2 disabled:opacity-70 shadow-md text-[13px]">
                                    {isSavingProducts && <Loader2 size={16} className="animate-spin text-[#BFA06C]" />}
                                    Lưu thay đổi
                                </button>
                            </div>
                        </div>
                    </div>
                </div>,
                document.body
            )}
        </div>
    );
};

export default ManageCategories;
