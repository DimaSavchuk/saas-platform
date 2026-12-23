import { useSearchParams } from 'react-router';

const PAGE = 'page';

export const useListParams = () => {
  const [params, setParams] = useSearchParams();
  const page = Math.max(1, Math.trunc(Number(params.get(PAGE))) || 1);

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(window.location.search);

    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    if (key !== PAGE) {
      next.delete(PAGE);
    }
    setParams(next, { replace: key !== PAGE });
  };

  const setPage = (value: number) =>
    setParam(PAGE, value > 1 ? String(value) : '');

  return { params, page, setParam, setPage };
};
