import { useCallback, useEffect, useState } from "react";
import { getServices } from "../services/servicesService";
import { getSpecialties } from "../services/specialtiesService";

function asList(result) {
  return Array.isArray(result) ? result : Array.isArray(result?.data) ? result.data : [];
}

export function useServicesData() {
  const [services, setServices] = useState([]);
  const [specialties, setSpecialties] = useState([]);
  const [specialtiesError, setSpecialtiesError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refreshServicesData = useCallback(async () => {
    try {
      setLoading(true);
      const [servicesResult, specialtiesResult] = await Promise.allSettled([
        getServices(),
        getSpecialties(),
      ]);
      const servicesList = servicesResult.status === "fulfilled" ? asList(servicesResult.value) : [];
      const specialtiesList = specialtiesResult.status === "fulfilled" ? asList(specialtiesResult.value) : [];

      setServices(servicesList);
      setSpecialties(specialtiesList);
      setSpecialtiesError(
        specialtiesResult.status === "rejected"
          ? specialtiesResult.reason?.message || "No se pudieron cargar las especialidades."
          : specialtiesList.length === 0
            ? "No hay especialidades activas disponibles."
            : null
      );
      setError(null);
    } catch (err) {
      setError(err.message || "Error al cargar los servicios");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshServicesData();
  }, [refreshServicesData]);

  return { services, specialties, specialtiesError, loading, error, refreshServicesData };
}

export default useServicesData;
