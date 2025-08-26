import React from 'react';
import { AuthUser } from '../services/auth';
import { UserRole } from '../constants/types';

interface SchoolsScreenProps {}
interface NotificationsScreenProps {}
interface ProfileScreenProps {
  currentUser: AuthUser | null;
  userRole: UserRole;
  onSignOut: () => void;
}

export function SchoolsScreen({}: SchoolsScreenProps) {
  return (
    <div className="min-h-screen bg-lavender p-4 pb-20 flex items-center justify-center">
      <div className="text-center">
        <div className="text-6xl mb-4">🏫</div>
        <h2 className="font-amatic text-3xl font-bold text-black mb-2">
          Écoles & Associations
        </h2>
        <p className="font-raleway text-black/80">
          Gestion des partenariats éducatifs
        </p>
      </div>
    </div>
  );
}

export function NotificationsScreen({}: NotificationsScreenProps) {
  return (
    <div className="min-h-screen bg-soft-pink p-4 pb-20 flex items-center justify-center">
      <div className="text-center">
        <div className="text-6xl mb-4">🔔</div>
        <h2 className="font-amatic text-3xl font-bold text-black mb-2">
          Notifications
        </h2>
        <p className="font-raleway text-black/80">
          Vos alertes et rappels
        </p>
      </div>
    </div>
  );
}

export function ProfileScreen({ currentUser, userRole, onSignOut }: ProfileScreenProps) {
  return (
    <div className="min-h-screen bg-pastel-yellow p-4 pb-20">
      <div className="max-w-md mx-auto pt-16">
        <div className="text-center mb-8">
          <div className="text-6xl mb-4">👤</div>
          <h2 className="font-amatic text-3xl font-bold text-black mb-2">
            Mon Profil
          </h2>
          <p className="font-raleway text-black/80 mb-4">
            {currentUser?.name} - {userRole}
          </p>
          <p className="font-raleway text-sm text-black/60 mb-6">
            {currentUser?.email}
          </p>
          
          <button
            onClick={onSignOut}
            className="bg-red-500 hover:bg-red-600 text-white px-6 py-2 rounded-lg font-raleway font-medium transition-colors"
          >
            Se Déconnecter
          </button>
        </div>
      </div>
    </div>
  );
}