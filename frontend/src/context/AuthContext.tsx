import { createContext, startTransition, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { User } from "../types/campus-event";
import * as authService from "../api/auth-service";
import { TOKEN_KEY, getStatus } from "../api/client";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  // Sayfa açılırken token kontrol ediliyor mu? (token yoksa kontrol edilecek bir şey yok)
  const [loading, setLoading] = useState(() => localStorage.getItem(TOKEN_KEY) !== null);

  // Sayfa yenilenince state sıfırlanır ama token localStorage'da durur:
  // token varsa /auth/me'ye sorulur, yanıt gelirse kullanıcı geri yüklenir
  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) return;
    let cancelled = false;
    authService
      .getCurrentUser()
      .then((me) => {
        if (!cancelled) setUser(me);
      })
      .catch((err) => {
        // 401: token'ın süresi dolmuş ya da geçersiz -> sil
        if (getStatus(err) === 401) localStorage.removeItem(TOKEN_KEY);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function login(email: string, password: string) {
    const result = await authService.login({ email, password });
    localStorage.setItem(TOKEN_KEY, result.token);
    setUser(result.user);
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY);
    // startTransition: Navigation'daki navigate("/") ile aynı geçişte işlenir,
    // böylece korumalı sayfadayken çıkış yapınca /login yerine / açılır
    startTransition(() => {
      setUser(null);
    });
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (value === null) throw new Error("AuthProvider yok");
  return value;
}
