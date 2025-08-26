import React from 'react';
import { Drama, School, Ticket, Bell, User } from 'lucide-react';
import { TabName } from '../constants/types';

interface BottomNavigationProps {
  activeTab: TabName;
  onTabChange: (tab: TabName) => void;
}

export function BottomNavigation({ activeTab, onTabChange }: BottomNavigationProps) {
  const tabs: Array<{
    id: TabName;
    icon: any;
    label: string;
    emoji: string;
  }> = [
    {
      id: 'spectacles',
      icon: Drama,
      label: 'Spectacles',
      emoji: '🎭'
    },
    {
      id: 'schools',
      icon: School,
      label: 'Écoles',
      emoji: '🏫'
    },
    {
      id: 'tickets',
      icon: Ticket,
      label: 'Mes Billets',
      emoji: '🎫'
    },
    {
      id: 'notifications',
      icon: Bell,
      label: 'Notifications',
      emoji: '🔔'
    },
    {
      id: 'profile',
      icon: User,
      label: 'Profil',
      emoji: '👤'
    }
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t-2 border-lime-green/20 shadow-lg z-40">
      <div className="flex items-center justify-around py-2 px-4 max-w-md mx-auto">
        {tabs.map((tab) => {
          const IconComponent = tab.icon;
          const isActive = activeTab === tab.id;
          
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`flex flex-col items-center py-2 px-3 rounded-lg transition-all duration-300 min-w-0 ${
                isActive 
                  ? 'bg-lime-green text-black scale-110' 
                  : 'text-gray-600 hover:text-black hover:bg-gray-100'
              }`}
            >
              <div className="relative">
                <IconComponent 
                  size={20} 
                  className={`transition-all duration-300 ${isActive ? 'mb-1' : 'mb-1'}`}
                />
                {isActive && (
                  <span className="absolute -top-1 -right-1 text-xs animate-twinkle">
                    {tab.emoji}
                  </span>
                )}
              </div>
              <span className={`text-xs font-raleway font-medium transition-all duration-300 ${
                isActive ? 'font-bold' : ''
              }`}>
                {tab.label}
              </span>
              
              {/* Active indicator */}
              {isActive && (
                <div className="absolute -top-1 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-black rounded-full animate-twinkle"></div>
              )}
            </button>
          );
        })}
      </div>
      
      {/* Decorative bottom border */}
      <div className="h-1 bg-gradient-to-r from-lime-green via-pastel-yellow to-lime-green"></div>
    </div>
  );
}