import { createContext, useContext, useState, useEffect } from 'react';
import { login as loginApi, logout as logoutApi, isAuthenticated, getCurrentUser } from '../services/auth';
import { queryClient } from '../lib/queryClient';

const AuthContext = createContext(null);

// 관리자 전화번호 확인 함수
const isAdminUser = (phoneNumber) => {
  const ADMIN_PHONE = import.meta.env.VITE_ADMIN_PHONE;
  return phoneNumber === ADMIN_PHONE;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is already logged in
    if (isAuthenticated()) {
      const currentUser = getCurrentUser();
      // 관리자 여부 추가
      currentUser.isAdmin = isAdminUser(currentUser.number);
      setUser(currentUser);
    }
    setLoading(false);
  }, []);

  const login = async (number, password) => {
    try {
      const response = await loginApi(number, password);

      // Clear any previous user's cached data
      queryClient.clear();

      // Save to localStorage
      localStorage.setItem('apiKey', response.apiKey);
      localStorage.setItem('userNumber', response.number);
      localStorage.setItem('userName', response.name);

      // 관리자 여부 확인
      const isAdmin = isAdminUser(response.number);

      // Update state
      setUser({
        number: response.number,
        name: response.name,
        apiKey: response.apiKey,
        isAdmin: isAdmin,
      });

      return { success: true, isAdmin };
    } catch (error) {
      console.error('Login failed:', error);
      return {
        success: false,
        error: error.response?.data?.message || 'Login failed'
      };
    }
  };

  const logout = () => {
    // Clear localStorage
    logoutApi();

    // Clear React Query cache to prevent data leakage between users
    queryClient.clear();

    // Clear user state
    setUser(null);
  };

  const value = {
    user,
    login,
    logout,
    isAuthenticated: !!user,
    loading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Custom hook to use auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
