import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { INITIAL_USERS } from '../data/initialData';
import { useSessionUser } from '../components/auth/AuthGate';

interface AuthContextType {
  currentUser: User;
  activeRole: UserRole;
  allUsers: User[];
  loginAsUser: (userId: string) => void;
  setActiveRole: (role: UserRole) => void;
  hasRole: (role: UserRole) => boolean;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const sessionUser = useSessionUser();
  const serverRoles = sessionUser?.roles.map((role) => role.toLowerCase() as UserRole) ?? [];
  const serverUser: User | undefined = sessionUser ? { id: `server-${sessionUser.email}`, name: `${sessionUser.firstName} ${sessionUser.lastName}`, email: sessionUser.email, roles: serverRoles } : undefined;
  const [allUsers] = useState<User[]>(INITIAL_USERS);
  const [currentUserId, setCurrentUserId] = useState<string>(() => {
    return localStorage.getItem('sms_current_user_id') || 'usr-2'; // Default to Dr. Grace Mrema (School Admin)
  });

  const currentUser = serverUser || allUsers.find((u) => u.id === currentUserId) || allUsers[1];

  const [activeRole, setActiveRoleState] = useState<UserRole>(() => {
    const saved = localStorage.getItem('sms_active_role') as UserRole;
    if (saved && currentUser.roles.includes(saved)) {
      return saved;
    }
    return serverUser?.roles[0] || currentUser.roles[0];
  });

  useEffect(() => {
    if (serverUser) setActiveRoleState(serverUser.roles[0]);
  }, [sessionUser?.email]);

  useEffect(() => {
    localStorage.setItem('sms_current_user_id', currentUser.id);
    localStorage.setItem('sms_active_role', activeRole);
  }, [currentUser, activeRole]);

  const loginAsUser = (userId: string) => {
    const user = allUsers.find((u) => u.id === userId);
    if (user) {
      setCurrentUserId(user.id);
      setActiveRoleState(user.roles[0]);
    }
  };

  const setActiveRole = (role: UserRole) => {
    setActiveRoleState(role);
  };

  const hasRole = (role: UserRole) => {
    return currentUser.roles.includes(role);
  };

  const logout = () => {
    // Switch to parent or login view
    setCurrentUserId('usr-9');
    setActiveRoleState('parent');
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        activeRole,
        allUsers,
        loginAsUser,
        setActiveRole,
        hasRole,
        logout,
        isAuthenticated: true,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
