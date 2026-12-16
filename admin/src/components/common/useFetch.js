import { useCallback, useEffect, useState } from "react";
import { call } from "../../api";

// loads data from the backend when the page opens. reload() fetches it again
// (the old data stays on screen meanwhile)
export const useFetch = (path, token) => {
  const [result, setResult] = useState({ data: null, error: "", loading: true });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let ignore = false;

    const load = async () => {
      const data = await call(path, token);
      if (ignore) return;
      if (data.success) setResult({ data, error: "", loading: false });
      else setResult({ data: null, error: data.message, loading: false });
    };

    load();
    return () => {
      ignore = true;
    };
  }, [path, token, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);

  return { ...result, reload };
};
