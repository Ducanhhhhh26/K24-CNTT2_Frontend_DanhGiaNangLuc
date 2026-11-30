import { useEffect, useState } from 'react';
import axios from 'axios';
import api from '../api/axiosClient';

/**
 * Mục 4.3.4c: Hook tải danh sách sản phẩm theo từ khoá, danh mục, trạng thái và trang
 * - Danh sách luôn khớp với từ khoá mới nhất
 * - Khi tham số đổi, request cũ bị huỷ bằng AbortController
 * - Trả về đồng thời cả `products` và `data` để tương thích cả hai cách gọi
 */
export default function useProductSearch(params = {}) {
  const {
    q = '',
    category = '',
    status = '',
    page = 1,
    limit = 8,
  } = params;

  const [state, setState] = useState({
    products: [],
    total: 0,
    loading: true,
    error: null,
  });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const queryParams = { page, limit };
    const trimmedQ = (q || '').trim();

    if (trimmedQ) queryParams.q = trimmedQ;
    if (category) queryParams.category = category;
    if (status) queryParams.status = status;

    setState((s) => ({ ...s, loading: true, error: null }));

    api
      .get('/products', { params: queryParams, signal: controller.signal })
      .then((res) => {
        setState({
          products: res.data.data,
          total: res.data.total,
          loading: false,
          error: null,
        });
      })
      .catch((err) => {
        // Nếu request bị huỷ (khi params đổi hoặc component unmount), bỏ qua
        if (axios.isCancel(err) || err.code === 'ERR_CANCELED' || err.name === 'CanceledError') {
          return;
        }
        setState((s) => ({
          ...s,
          loading: false,
          error: err.response?.data?.message ?? err.message,
        }));
      });

    return () => {
      // Huỷ request cũ bằng AbortController khi tham số đổi
      controller.abort();
    };
  }, [q, category, status, page, limit, reloadKey]);

  return {
    products: state.products,
    data: state.products, // alias cho data theo spec useProductSearch_ai
    total: state.total,
    loading: state.loading,
    error: state.error,
    reload: () => setReloadKey((k) => k + 1),
  };
}
