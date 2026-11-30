import { useState, useEffect } from 'react';

/**
 * Hook debounce giá trị sau một khoảng thời gian chờ (delay ms)
 * Mục 4.3.1: Chỉ gọi API khi người dùng ngừng gõ 500 ms
 */
export default function useDebounce(value, delay = 500) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(timer);
    };
  }, [value, delay]);

  return debouncedValue;
}
