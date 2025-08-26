import React from 'react';

interface PendingApprovalScreenProps {
  onSignOut: () => void;
}

export function PendingApprovalScreen({ onSignOut }: PendingApprovalScreenProps) {
  return (
    <div className="min-h-screen bg-sky-blue p-4 flex items-center justify-center">
      <div className="max-w-md mx-auto text-center">
        <div className="text-6xl mb-6">⏳</div>
        <h2 className="font-amatic text-3xl font-bold text-black mb-4">
          En Attente de Validation ✨
        </h2>
        <p className="font-raleway text-black/80 mb-6">
          Votre inscription est en cours de vérification par notre équipe. 
          Vous recevrez une notification dès que votre compte sera approuvé.
        </p>
        <button
          onClick={onSignOut}
          className="bg-white hover:bg-gray-100 text-black px-6 py-2 rounded-lg font-raleway font-medium transition-colors"
        >
          Changer de Compte
        </button>
      </div>
    </div>
  );
}