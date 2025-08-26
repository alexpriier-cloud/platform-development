import React from 'react';

export function LoadingScreen() {
  return (
    <div className="min-h-screen bg-sky-blue flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin w-16 h-16 border-4 border-lime-green border-t-transparent rounded-full mx-auto mb-4"></div>
        <h2 className="font-amatic text-2xl font-bold text-black">
          Chargement...
        </h2>
      </div>
    </div>
  );
}