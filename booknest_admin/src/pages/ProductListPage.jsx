import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/axiosClient';
import ProductTable from '../components/ProductTable';
import ConfirmDialog from '../components/ConfirmDialog';
import useProductSearch from '../hooks/useProductSearch';
import useCategories from '../hooks/useCategories';
import useDebounce from '../hooks/useDebounce';
import { useToast } from '../context/ToastContext';

export default function ProductListPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const categories = useCategories();
  const [searchParams, setSearchParams] = useSearchParams();

  // Đọc các tham số tìm kiếm, lọc và phân trang từ URL
  const urlQ = searchParams.get('q') || '';
  const urlCategory = searchParams.get('category') || '';
  const urlStatus = searchParams.get('status') || '';
  const rawPage = parseInt(searchParams.get('page') || '1', 10);
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;

  // State cục bộ cho ô tìm kiếm để người dùng gõ mượt mà
  const [searchInput, setSearchInput] = useState(urlQ);
  // Debounce 500ms theo yêu cầu Mục 4.3.1: Chỉ gọi API khi người dùng ngừng gõ 500 ms
  const debouncedSearch = useDebounce(searchInput, 500);

  // Đồng bộ ô tìm kiếm khi URL thay đổi từ bên ngoài (Back/Forward hoặc mở trực tiếp)
  useEffect(() => {
    setSearchInput(urlQ);
  }, [urlQ]);

  // Cập nhật tham số trên URL
  const updateFilters = (updates, replace = false) => {
    const next = new URLSearchParams(searchParams);

    if ('q' in updates) {
      const trimmed = updates.q.trim();
      if (trimmed) next.set('q', trimmed);
      else next.delete('q');
    }

    if ('category' in updates) {
      if (updates.category) next.set('category', updates.category);
      else next.delete('category');
    }

    if ('status' in updates) {
      if (updates.status) next.set('status', updates.status);
      else next.delete('status');
    }

    if ('page' in updates) {
      const p = updates.page;
      if (p > 1) next.set('page', String(p));
      else next.delete('page');
    }

    setSearchParams(next, { replace });
  };

  // Khi debouncedSearch thay đổi và khác với từ khoá trên URL, cập nhật URL và về trang 1
  useEffect(() => {
    if (debouncedSearch.trim() !== urlQ.trim()) {
      updateFilters({ q: debouncedSearch, page: 1 }, true);
    }
  }, [debouncedSearch]);

  // Gọi hook tải danh sách sản phẩm với các tham số hiện tại (limit = 8)
  const { products, total, loading, error, reload } = useProductSearch({
    q: urlQ,
    category: urlCategory,
    status: urlStatus,
    page,
    limit: 8,
  });

  const totalPages = Math.max(1, Math.ceil(total / 8));

  // Xử lý trường hợp biên: URL có page vượt quá totalPages (ví dụ page=999) khi có dữ liệu
  useEffect(() => {
    if (!loading && total > 0 && page > totalPages) {
      updateFilters({ page: totalPages }, true);
    }
  }, [loading, total, page, totalPages]);

  const [target, setTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function confirmDelete() {
    if (!target) return;
    setDeleting(true);
    try {
      await api.delete(`/products/${target.id}`);
      showToast('Đã xoá sản phẩm');
      setTarget(null);
      reload();
    } catch (err) {
      showToast(err.response?.data?.message ?? 'Xoá thất bại');
      setTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  function handleCategoryChange(e) {
    updateFilters({ category: e.target.value, page: 1 });
  }

  function handleStatusChange(e) {
    updateFilters({ status: e.target.value, page: 1 });
  }

  function handlePrevPage() {
    if (page > 1) {
      updateFilters({ page: page - 1 });
    }
  }

  function handleNextPage() {
    if (page < totalPages) {
      updateFilters({ page: page + 1 });
    }
  }

  return (
    <>
      <div className="page-head">
        <h1>Sản phẩm</h1>
        <button
          className="button"
          type="button"
          data-testid="add-button"
          onClick={() => navigate('/products/new')}
        >
          Thêm sản phẩm
        </button>
      </div>

      <div className="filters">
        <input
          type="text"
          data-testid="search-input"
          placeholder="Tìm theo tên hoặc SKU..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />

        <select
          data-testid="category-filter"
          value={urlCategory}
          onChange={handleCategoryChange}
        >
          <option value="">Tất cả</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          data-testid="status-filter"
          value={urlStatus}
          onChange={handleStatusChange}
        >
          <option value="">Tất cả</option>
          <option value="active">Đang phát hành</option>
          <option value="inactive">Ngừng phát hành</option>
        </select>
      </div>

      {loading && <p data-testid="loading">Đang tải...</p>}

      {!loading && error && (
        <div data-testid="error-message" className="error-box">
          <p>{error}</p>
          <button type="button" data-testid="retry-button" onClick={reload}>
            Thử lại
          </button>
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <p data-testid="empty-state">Không có sản phẩm nào</p>
      )}

      {!loading && !error && products.length > 0 && (
        <>
          <ProductTable
            products={products}
            categories={categories}
            onEdit={(p) => navigate(`/products/${p.id}/edit`)}
            onDelete={setTarget}
          />

          <div className="pagination" data-testid="pagination">
            <button
              type="button"
              data-testid="page-prev"
              disabled={page <= 1}
              onClick={handlePrevPage}
            >
              Trước
            </button>
            <span data-testid="page-current">
              {page} / {totalPages}
            </span>
            <button
              type="button"
              data-testid="page-next"
              disabled={page >= totalPages}
              onClick={handleNextPage}
            >
              Sau
            </button>
          </div>
        </>
      )}

      {target && (
        <ConfirmDialog
          message={`Xoá sản phẩm "${target.name}"?`}
          busy={deleting}
          onYes={confirmDelete}
          onNo={() => setTarget(null)}
        />
      )}
    </>
  );
}
