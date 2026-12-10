export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

/**
 * Realiza una petición GET con soporte de fallback si un endpoint no existe (404)
 * @param {string} endpoint - Ruta principal
 * @param {string} [fallbackEndpoint] - Ruta alternativa (ej. inglés/español)
 * @param {string} [errorMessage] - Mensaje de error personalizado
 */
export async function getResource(endpoint, fallbackEndpoint = null, errorMessage = "Error al obtener los datos") {
  try {
    const token = typeof localStorage !== "undefined" ? localStorage.getItem("token") : null;
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    let response = await fetch(`${API_URL}${endpoint}`, { headers });

    if (response.status === 404 && fallbackEndpoint) {
      response = await fetch(`${API_URL}${fallbackEndpoint}`, { headers });
    }

    if (!response.ok) {
      let serverMsg = errorMessage;
      try {
        const errJson = await response.json();
        if (errJson?.message) serverMsg = errJson.message;
        if (Array.isArray(errJson?.validationErrors) && errJson.validationErrors.length) {
          const details = errJson.validationErrors.map((issue) => `${issue.field}: ${issue.message}`).join("; ");
          serverMsg = `${serverMsg}: ${details}`;
        }
      } catch {
        // Ignorar fallo de parseo
      }
      throw new Error(serverMsg);
    }

    return await response.json();
  } catch (error) {
    throw new Error(error.message || errorMessage);
  }
}

/**
 * Realiza una petición POST con soporte de fallback si un endpoint no existe (404)
 * @param {string} endpoint - Ruta principal
 * @param {any} data - Cuerpo a enviar (JSON o FormData)
 * @param {string} [fallbackEndpoint] - Ruta alternativa
 * @param {string} [errorMessage] - Mensaje de error personalizado
 */
export async function postResource(endpoint, data, fallbackEndpoint = null, errorMessage = "Error al guardar los datos", customHeaders = {}) {
  try {
    const isFormData = typeof FormData !== "undefined" && data instanceof FormData;
    const token = typeof localStorage !== "undefined" ? localStorage.getItem("token") : null;

    const headers = {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...customHeaders,
    };
    const body = isFormData ? data : JSON.stringify(data);

    let response = await fetch(`${API_URL}${endpoint}`, {
      method: "POST",
      headers,
      body,
    });

    if (response.status === 404 && fallbackEndpoint) {
      response = await fetch(`${API_URL}${fallbackEndpoint}`, {
        method: "POST",
        headers,
        body,
      });
    }

    if (!response.ok) {
      let serverMsg = errorMessage;
      try {
        const errJson = await response.json();
        if (errJson?.message) serverMsg = errJson.message;
        if (Array.isArray(errJson?.validationErrors) && errJson.validationErrors.length) {
          const details = errJson.validationErrors.map((issue) => `${issue.field}: ${issue.message}`).join("; ");
          serverMsg = `${serverMsg}: ${details}`;
        }
      } catch {
        // Ignorar fallo de parseo
      }
      throw new Error(serverMsg);
    }

    return await response.json();
  } catch (error) {
    throw new Error(error.message || errorMessage);
  }
}

/**
 * Realiza una petición PUT con soporte de fallback si un endpoint no existe (404)
 */
export async function putResource(endpoint, data, fallbackEndpoint = null, errorMessage = "Error al actualizar los datos", customHeaders = {}) {
  try {
    const isFormData = typeof FormData !== "undefined" && data instanceof FormData;
    const token = typeof localStorage !== "undefined" ? localStorage.getItem("token") : null;

    const headers = {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...customHeaders,
    };
    const body = isFormData ? data : JSON.stringify(data);

    let response = await fetch(`${API_URL}${endpoint}`, {
      method: "PUT",
      headers,
      body,
    });

    if (response.status === 404 && fallbackEndpoint) {
      response = await fetch(`${API_URL}${fallbackEndpoint}`, {
        method: "PUT",
        headers,
        body,
      });
    }

    if (!response.ok) {
      let serverMsg = errorMessage;
      try {
        const errJson = await response.json();
        if (errJson?.message) serverMsg = errJson.message;
        if (Array.isArray(errJson?.validationErrors) && errJson.validationErrors.length) {
          const details = errJson.validationErrors.map((issue) => `${issue.field}: ${issue.message}`).join("; ");
          serverMsg = `${serverMsg}: ${details}`;
        }
      } catch {
        // Ignorar fallo de parseo
      }
      throw new Error(serverMsg);
    }

    return await response.json();
  } catch (error) {
    throw new Error(error.message || errorMessage);
  }
}

/**
 * Realiza una petición PATCH con soporte de fallback si un endpoint no existe (404)
 */
export async function patchResource(endpoint, data, fallbackEndpoint = null, errorMessage = "Error al modificar el estado", customHeaders = {}) {
  try {
    const token = typeof localStorage !== "undefined" ? localStorage.getItem("token") : null;

    const headers = {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...customHeaders,
    };

    let response = await fetch(`${API_URL}${endpoint}`, {
      method: "PATCH",
      headers,
      body: JSON.stringify(data),
    });

    if (response.status === 404 && fallbackEndpoint) {
      response = await fetch(`${API_URL}${fallbackEndpoint}`, {
        method: "PATCH",
        headers,
        body: JSON.stringify(data),
      });
    }

    if (!response.ok) {
      let serverMsg = errorMessage;
      try {
        const errJson = await response.json();
        if (errJson?.message) serverMsg = errJson.message;
      } catch {
        // Ignorar fallo de parseo
      }
      throw new Error(serverMsg);
    }

    return await response.json();
  } catch (error) {
    throw new Error(error.message || errorMessage);
  }
}
