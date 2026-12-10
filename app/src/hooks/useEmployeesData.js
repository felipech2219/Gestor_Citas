import { useCallback, useEffect, useState } from "react";
import { getEmployees } from "../services/employeesService";
import { getServices } from "../services/servicesService";
import { getSpecialties } from "../services/specialtiesService";

function asList(result) {
  return Array.isArray(result) ? result : result?.data || [];
}

export function useEmployeesData() {
  const [employees, setEmployees] = useState([]);
  const [availableServices, setAvailableServices] = useState([]);
  const [specialties, setSpecialties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refreshEmployeesData = useCallback(async () => {
    try {
      setLoading(true);
      const [employeesResult, servicesResult, specialtiesResult] = await Promise.all([
        getEmployees(),
        getServices(),
        getSpecialties(),
      ]);

      setEmployees(asList(employeesResult));
      setAvailableServices(asList(servicesResult));
      setSpecialties(asList(specialtiesResult));
      setError(null);
    } catch (err) {
      setError(err.message || "Error al cargar los empleados");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshEmployeesData();
  }, [refreshEmployeesData]);

  return {
    employees,
    availableServices,
    specialties,
    loading,
    error,
    refreshEmployeesData,
  };
}

export default useEmployeesData;
