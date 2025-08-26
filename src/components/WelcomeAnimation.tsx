import React, { useState, useEffect } from 'react';
import { Star } from 'lucide-react';

interface WelcomeAnimationProps {
  onComplete: () => void;
}

export function WelcomeAnimation({ onComplete }: WelcomeAnimationProps) {
  const [showCurtains, setShowCurtains] = useState(true);
  const [showStar, setShowStar] = useState(false);

  useEffect(() => {
    // Start opening curtains
    setTimeout(() => {
      setShowCurtains(false);
    }, 500);

    // Show star
    setTimeout(() => {
      setShowStar(true);
    }, 1000);

    // Complete animation
    setTimeout(() => {
      onComplete();
    }, 3000);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 bg-sky-blue z-50 flex items-center justify-center overflow-hidden">
      {/* Background with floating clouds */}
      <div className="absolute inset-0">
        <div className="absolute top-10 left-10 w-16 h-10 bg-white rounded-full opacity-60 animate-float"></div>
        <div className="absolute top-20 right-20 w-20 h-12 bg-white rounded-full opacity-50 animate-float" style={{ animationDelay: '1s' }}></div>
        <div className="absolute bottom-20 left-1/4 w-24 h-14 bg-white rounded-full opacity-40 animate-float" style={{ animationDelay: '2s' }}></div>
      </div>

      {/* Theatre Curtains */}
      <div className={`absolute inset-0 transition-transform duration-1000 ease-in-out ${showCurtains ? 'transform scale-y-100' : 'transform scale-y-0'}`}>
        {/* Left Curtain */}
        <div className="absolute left-0 top-0 w-1/2 h-full bg-gradient-to-r from-red-800 via-red-700 to-red-600 origin-left transition-transform duration-1000 ease-in-out"
             style={{ transform: showCurtains ? 'translateX(0)' : 'translateX(-100%)' }}>
          <div className="absolute right-0 top-0 w-8 h-full bg-gradient-to-r from-yellow-600 to-yellow-500 opacity-80"></div>
          {/* Curtain folds */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent to-black opacity-20"></div>
        </div>
        
        {/* Right Curtain */}
        <div className="absolute right-0 top-0 w-1/2 h-full bg-gradient-to-l from-red-800 via-red-700 to-red-600 origin-right transition-transform duration-1000 ease-in-out"
             style={{ transform: showCurtains ? 'translateX(0)' : 'translateX(100%)' }}>
          <div className="absolute left-0 top-0 w-8 h-full bg-gradient-to-l from-yellow-600 to-yellow-500 opacity-80"></div>
          {/* Curtain folds */}
          <div className="absolute inset-0 bg-gradient-to-l from-transparent to-black opacity-20"></div>
        </div>

        {/* Curtain top rail */}
        <div className="absolute top-0 left-0 right-0 h-8 bg-gradient-to-b from-yellow-700 to-yellow-600 shadow-lg"></div>
      </div>

      {/* Star Logo */}
      <div className={`transition-all duration-1000 ${showStar ? 'opacity-100 scale-100' : 'opacity-0 scale-0'}`}>
        <div className="relative">
          {/* Glow effect */}
          <div className="absolute inset-0 bg-lime-green rounded-full blur-xl opacity-50 animate-pulse"></div>
          
          {/* Main star */}
          <div className="relative bg-lime-green rounded-full p-8 animate-bounce-gentle">
            <Star size={64} className="text-black fill-current animate-twinkle" />
          </div>
          
          {/* Sparkles around star */}
          <div className="absolute -top-2 -left-2 w-4 h-4 bg-pastel-yellow rounded-full animate-twinkle"></div>
          <div className="absolute -bottom-2 -right-2 w-3 h-3 bg-pastel-yellow rounded-full animate-twinkle" style={{ animationDelay: '0.5s' }}></div>
          <div className="absolute top-1/2 -right-4 w-2 h-2 bg-white rounded-full animate-twinkle" style={{ animationDelay: '1s' }}></div>
          <div className="absolute top-1/4 -left-4 w-2 h-2 bg-white rounded-full animate-twinkle" style={{ animationDelay: '1.5s' }}></div>
        </div>
      </div>

      {/* Welcome text */}
      <div className={`absolute bottom-24 left-1/2 transform -translate-x-1/2 transition-all duration-1000 ${showStar ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
        <h1 className="font-amatic text-4xl font-bold text-black text-center">
          Bienvenue dans le monde magique<br />
          <span className="text-lime-green">du théâtre! ✨</span>
        </h1>
      </div>
    </div>
  );
}