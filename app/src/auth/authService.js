import { API_URL } from "../services/apiConfig";

const TOKEN_KEY = "token";
const USER_KEY = "user";

/**
 * Servicio de autenticación según Semana 12.
 * Consume:
 * POST /users/login
 * GET  /users/perfil
 * POST /users/register
 */

export async function loginRequest(credentials) {
  try {
    const payload = {
      correo: credentials.correo || credentials.email,
      password: credentials.password,
    };

    let response = await fetch(`${API_URL}/usuarios/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (response.status === 404) {
      response = await fetch(`${API_URL}/users/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(credentials),
      });
    }

    if (response.status === 404) {
      response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(credentials),
      });
    }

    if (!response.ok) {
      let errorMessage = "Credenciales incorrectas o error al iniciar sesión";
      try {
        const errorData = await response.json();
        if (errorData?.message) {
          errorMessage = errorData.message;
        }
      } catch {
        // Ignorar error al parsear JSON
      }
      throw new Error(errorMessage);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    throw new Error(error.message || "Error al conectar con el servicio de autenticación");
  }
}

export async function getProfileRequest(token) {
  const currentToken = token || getStoredToken();
  const headers = {
    "Content-Type": "application/json",
  };

  if (currentToken) {
    headers["Authorization"] = `Bearer ${currentToken}`;
  }

  try {
    let response = await fetch(`${API_URL}/usuarios/perfil`, {
      method: "GET",
      headers,
    });

    if (response.status === 404) {
      response = await fetch(`${API_URL}/users/perfil`, {
        method: "GET",
        headers,
      });
    }

    if (response.status === 404) {
      response = await fetch(`${API_URL}/users/profile`, {
        method: "GET",
        headers,
      });
    }

    if (response.status === 404) {
      response = await fetch(`${API_URL}/auth/profile`, {
        method: "GET",
        headers,
      });
    }

    if (!response.ok) {
      let errorMessage = "No se pudo obtener la información del perfil";
      try {
        const errJson = await response.json();
        if (errJson?.message) errorMessage = errJson.message;
      } catch {
        // Ignorar
      }
      throw new Error(errorMessage);
    }

    const data = await response.json();
    const user = data.user || data.data?.user || data.data || data;
    return user;
  } catch (error) {
    throw new Error(error.message || "Error al obtener la información del perfil");
  }
}

export async function registerRequest(userData) {
  try {
    let response = await fetch(`${API_URL}/usuarios/registro`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(userData),
    });

    if (response.status === 404) {
      response = await fetch(`${API_URL}/users/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(userData),
      });
    }

    if (response.status === 404) {
      response = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(userData),
      });
    }

    if (response.status === 404) {
      response = await fetch(`${API_URL}/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(userData),
      });
    }

    if (!response.ok) {
      let errorMessage = "Error al registrar el usuario";
      try {
        const errorData = await response.json();
        if (Array.isArray(errorData?.validationErrors)) {
          errorMessage = errorData.validationErrors
            .map((v) => `${v.field ? `${v.field}: ` : ""}${v.message}`)
            .join(" | ");
        } else if (Array.isArray(errorData?.message)) {
          errorMessage = errorData.message.join(", ");
        } else if (Array.isArray(errorData?.errors)) {
          errorMessage = errorData.errors.map((e) => e.msg || e.message || JSON.stringify(e)).join(", ");
        } else if (errorData?.message) {
          errorMessage = errorData.message;
        } else if (errorData?.error) {
          errorMessage = typeof errorData.error === "string" ? errorData.error : JSON.stringify(errorData.error);
        }
      } catch {
        // Ignorar fallo de parseo
      }
      throw new Error(errorMessage);
    }

    return await response.json();
  } catch (error) {
    throw new Error(error.message || "Error al conectar con el servicio de registro");
  }
}

export function saveSession(token, user) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  }
  if (user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }
}

export function clearStoredSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser() {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}
