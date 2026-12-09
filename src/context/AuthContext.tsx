import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import * as SecureStore from "../utils/secureStorage";

import type { User } from "../types";

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isReturningUser: boolean;
  isLoading: boolean;
  setSession: (token: string, user: User) => Promise<void>;
  signOut: () => Promise<void>;
}

const TOKEN_KEY = "marketlink_auth_token";
const USER_KEY = "marketlink_user";
const RETURNING_USER_KEY = "marketlink_has_account";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isReturningUser, setIsReturningUser] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Restore the previous login session when the app opens.
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const [savedToken, savedUser, hasAccount] = await Promise.all([
          SecureStore.getItem(TOKEN_KEY),
          SecureStore.getItem(USER_KEY),
          SecureStore.getItem(RETURNING_USER_KEY),
        ]);

        if (savedToken && savedUser) {
          setToken(savedToken);
          setUser(JSON.parse(savedUser) as User);
        }
        setIsReturningUser(
          hasAccount === "1" || Boolean(savedToken && savedUser),
        );
      } catch (error) {
        console.error("Could not restore login session:", error);
      } finally {
        setIsLoading(false);
      }
    };

    restoreSession();
  }, []);

  // Save a new login session securely and remember that this user has an account.
  const setSession = async (newToken: string, newUser: User): Promise<void> => {
    await Promise.all([
      SecureStore.setItem(TOKEN_KEY, newToken),
      SecureStore.setItem(USER_KEY, JSON.stringify(newUser)),
      SecureStore.setItem(RETURNING_USER_KEY, "1"),
    ]);

    setToken(newToken);
    setUser(newUser);
    setIsReturningUser(true);
  };

  // Remove the current login session while keeping returning-user status for Welcome Back routing.
  const signOut = async (): Promise<void> => {
    await SecureStore.deleteItem(TOKEN_KEY);
    await SecureStore.deleteItem(USER_KEY);
    await SecureStore.setItem(RETURNING_USER_KEY, "1");

    setToken(null);
    setUser(null);
    setIsReturningUser(true);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token && user),
        isReturningUser,
        isLoading,
        setSession,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider.");
  }

  return context;
};
