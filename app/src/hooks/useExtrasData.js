import { useCallback, useEffect, useState } from "react";
import { getExtras } from "../services/extrasService";

function asList(result) {
  return Array.isArray(result) ? result : result?.data || [];
}

export function useExtrasData() {
  const [extras, setExtras] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refreshExtras = useCallback(async () => {
    try {
      setLoading(true);
      const result = await getExtras();
      setExtras(asList(result));
      setError(null);
    } catch (err) {
      setError(err.message || "Error al cargar los servicios adicionales");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshExtras();
  }, [refreshExtras]);

  return { extras, loading, error, refreshExtras };
}

export default useExtrasData;
