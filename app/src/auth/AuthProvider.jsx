import { useState, useEffect, useMemo, useCallback } from "react";
import { AuthContext } from "./AuthContext";
import {
  loginRequest,
  getProfileRequest,
  saveSession,
  clearStoredSession,
  getStoredToken,
  getStoredUser,
} from "./authService";

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => getStoredToken());
  const [user, setUser] = useState(() => getStoredUser());
  const [loading, setLoading] = useState(true);

  const clearSession = useCallback(() => {
    clearStoredSession();
    setToken(null);
    setUser(null);
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setLoading(false);
  }, [clearSession]);

  const login = useCallback(
    async (credentials) => {
      // 1. Enviar email y password
      const data = await loginRequest(credentials);

      // 2. Obtener el JWT
      const jwtToken = data.token || data.data?.token || data.access_token || data.jwt;

      if (!jwtToken) {
        throw new Error("No se recibió un token válido del servidor");
      }

      // 3. Guardarlo en localStorage
      saveSession(jwtToken, null);
      setToken(jwtToken);

      // 4. Consultar /users/perfil
      let profileUser = null;
      try {
        profileUser = await getProfileRequest(jwtToken);
      } catch {
        profileUser = data.user || data.data?.user || data.usuario || data.data || null;
      }

      // 5. Guardar usuario y token en el contexto
      saveSession(jwtToken, profileUser);
      setUser(profileUser);

      return { token: jwtToken, user: profileUser };
    },
    []
  );

  // Inicializar y validar sesión existente al montar
  useEffect(() => {
    let isMounted = true;
    const initialToken = getStoredToken();

    if (!initialToken) {
      setLoading(false);
      return;
    }

    getProfileRequest(initialToken)
      .then((profileUser) => {
        if (isMounted) {
          setUser(profileUser);
          saveSession(initialToken, profileUser);
          setLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) {
          const cachedUser = getStoredUser();
          if (cachedUser) {
            setUser(cachedUser);
          } else {
            clearSession();
          }
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [clearSession]);

  const hasRole = useCallback(
    (allowedRoles = []) => {
      if (!user) return false;

      // Obtener el nombre del rol del usuario (soporta formato string o { id, nombre })
      let userRole = "";
      if (typeof user.rol === "object" && user.rol !== null) {
        userRole = user.rol.nombre || user.rol.name || "";
      } else if (typeof user.role === "object" && user.role !== null) {
        userRole = user.role.nombre || user.role.name || "";
      } else {
        userRole = user.rol || user.role || "";
      }

      const normalizedUserRole = String(userRole).trim().toLowerCase();

      return allowedRoles.some((role) => {
        const normalizedAllowed = String(role).trim().toLowerCase();
        return normalizedAllowed === normalizedUserRole;
      });
    },
    [user]
  );

  const isAuthenticated = Boolean(token && user);

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      isAuthenticated,
      login,
      logout,
      clearSession,
      hasRole,
    }),
    [user, token, loading, isAuthenticated, login, logout, clearSession, hasRole]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthProvider;
