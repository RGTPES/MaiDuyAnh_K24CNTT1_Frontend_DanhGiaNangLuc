import { useCallback, useEffect, useState } from 'react';
import api from '../api/axiosClient.js';

export default function useProductSearch(params) {
  const { q = '', category = '', status = '', page = 1, limit = 15 } = params;
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [reloadTick, setReloadTick] = useState(0);

  const refetch = useCallback(() => {
    setReloadTick((t) => t + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const query = { page, limit };
        if (q) query.q = q;
        if (category) query.category = category;
        if (status) query.status = status;

        const res = await api.get('/products', {
          params: query,
          signal: controller.signal,
        });

        if (!controller.signal.aborted) {
          setData(res.data.data || []);
          setTotal(res.data.total ?? 0);
          setLoading(false);
        }
      } catch (err) {
        if (
          controller.signal.aborted ||
          err.name === 'CanceledError' ||
          err.code === 'ERR_CANCELED'
        ) {
          return;
        }
        setError(err.response?.data?.message || err.message || 'Lỗi không xác định');
        setLoading(false);
      }
    }

    load();

    return () => {
      controller.abort();
    };
  }, [q, category, status, page, limit, reloadTick]);

  return { data, total, loading, error, refetch, setData };
}
