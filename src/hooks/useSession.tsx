import { useState, useEffect } from 'react';
import { authService, AuthUser } from '../services/auth';
import { UserRole, AppState } from '../constants/types';

export function useSession() {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [userRole, setUserRole] = useState<UserRole>(null);
  const [appState, setAppState] = useState<AppState>('welcome');
  const [isLoading, setIsLoading] = useState(false);

  const checkExistingSession = async () => {
    try {
      setIsLoading(true);
      
      // Check for admin session first
      const adminSession = localStorage.getItem('admin_session');
      if (adminSession) {
        const session = JSON.parse(adminSession);
        if (session.expires_at > Date.now()) {
          setCurrentUser(session.user);
          setUserRole(session.user.role as UserRole);
          setAppState('admin-dashboard');
          return;
        } else {
          localStorage.removeItem('admin_session');
        }
      }
      
      const { session, user } = await authService.getCurrentSession();
      
      if (session && user) {
        setCurrentUser(user);
        setUserRole(user.role as UserRole);
        
        // Check if user needs approval
        if (user.registrationStatus === 'pending') {
          setAppState('pending-approval');
        } else if (user.registrationStatus === 'approved') {
          setAppState('main-app');
        } else {
          // Rejected or other status
          setAppState('role-selection');
        }
      } else {
        setAppState('welcome');
      }
    } catch (error) {
      console.error('Session check error:', error);
      setAppState('welcome');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAuthSuccess = (user: AuthUser) => {
    setCurrentUser(user);
    
    // Handle admin user
    if (user.role === 'admin') {
      setAppState('admin-dashboard');
      return;
    }
    
    // Check registration status
    if (user.registrationStatus === 'pending') {
      setAppState('pending-approval');
    } else {
      setAppState('main-app');
    }
  };

  const handleSignOut = async () => {
    // Clear admin session if exists
    localStorage.removeItem('admin_session');
    
    const result = await authService.signOut();
    if (result.success) {
      setCurrentUser(null);
      setUserRole(null);
      setAppState('welcome');
      return true;
    }
    return false;
  };

  useEffect(() => {
    checkExistingSession();
  }, []);

  return {
    currentUser,
    userRole,
    appState,
    isLoading,
    setAppState,
    setUserRole,
    setIsLoading,
    handleAuthSuccess,
    handleSignOut
  };
}