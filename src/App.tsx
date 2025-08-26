import React, { useState } from 'react';
import { WelcomeAnimation } from './components/WelcomeAnimation';
import { RoleSelection } from './components/RoleSelection';
import { BottomNavigation } from './components/BottomNavigation';
import { SpectaclesList } from './components/SpectaclesList';
import { TicketWallet } from './components/TicketWallet';
import { AuthForm } from './components/AuthForm';
import { LoadingScreen } from './components/LoadingScreen';
import { PendingApprovalScreen } from './components/PendingApprovalScreen';
import { AdminDashboard } from './components/AdminDashboard';
import { AdminLogin } from './components/AdminLogin';
import { SchoolsScreen, NotificationsScreen, ProfileScreen } from './components/PlaceholderScreens';
import { spectaclesService } from './services/spectacles';
import { useSession } from './hooks/useSession';
import { UserRole, TabName } from './constants/types';

export default function App() {
  const {
    currentUser,
    userRole,
    appState,
    isLoading,
    setAppState,
    setUserRole,
    setIsLoading,
    handleAuthSuccess,
    handleSignOut
  } = useSession();
  
  const [activeTab, setActiveTab] = useState<TabName>('spectacles');

  const handleWelcomeComplete = () => {
    setAppState('role-selection');
  };

  const handleRoleSelect = (role: UserRole) => {
    setUserRole(role);
    if (role === 'admin') {
      setAppState('admin-login');
    } else {
      setAppState('auth');
    }
  };

  const handleSpectacleSelect = async (spectacle: any) => {
    console.log('Selected spectacle:', spectacle, 'User role:', userRole);
    
    if (userRole === 'family') {
      try {
        setIsLoading(true);
        const result = await spectaclesService.bookTickets(spectacle.id, 1);
        if (result.success) {
          setActiveTab('tickets');
        } else {
          alert(`Booking failed: ${result.error}`);
        }
      } catch (error) {
        console.error('Booking error:', error);
        alert('Booking failed. Please try again.');
      } finally {
        setIsLoading(false);
      }
    } else {
      alert(`Booking flow for ${userRole} role not yet implemented`);
    }
  };

  const handleSignOutComplete = async () => {
    const success = await handleSignOut();
    if (success) {
      setActiveTab('spectacles');
    }
  };

  const renderMainContent = () => {
    switch (activeTab) {
      case 'spectacles':
        return (
          <SpectaclesList 
            userRole={userRole || 'family'} 
            onSpectacleSelect={handleSpectacleSelect}
            isLoading={isLoading}
          />
        );
      case 'schools':
        return <SchoolsScreen />;
      case 'tickets':
        return (
          <TicketWallet 
            userRole={userRole || 'family'} 
            userName={currentUser?.name || 'Utilisateur'}
            userId={currentUser?.id}
          />
        );
      case 'notifications':
        return <NotificationsScreen />;
      case 'profile':
        return (
          <ProfileScreen 
            currentUser={currentUser}
            userRole={userRole}
            onSignOut={handleSignOutComplete}
          />
        );
      default:
        return null;
    }
  };

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (appState === 'welcome') {
    return <WelcomeAnimation onComplete={handleWelcomeComplete} />;
  }

  if (appState === 'role-selection') {
    return <RoleSelection onRoleSelect={handleRoleSelect} />;
  }

  if (appState === 'auth') {
    return (
      <AuthForm 
        userRole={userRole!} 
        onAuthSuccess={handleAuthSuccess}
        onBack={() => setAppState('role-selection')}
      />
    );
  }

  if (appState === 'admin-login') {
    return (
      <AdminLogin 
        onAuthSuccess={handleAuthSuccess}
        onBack={() => setAppState('role-selection')}
      />
    );
  }

  if (appState === 'pending-approval') {
    return <PendingApprovalScreen onSignOut={handleSignOutComplete} />;
  }

  if (appState === 'admin-dashboard') {
    return <AdminDashboard onSignOut={handleSignOutComplete} />;
  }

  return (
    <div className="min-h-screen bg-white font-raleway">
      <div className="transition-all duration-500 ease-in-out">
        {renderMainContent()}
      </div>
      
      <BottomNavigation 
        activeTab={activeTab} 
        onTabChange={setActiveTab}
      />
    </div>
  );
}