import React, { useState } from 'react';
import { GraduationCap, Users, HandHeart, Heart, ChevronRight, Shield } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { UserRole } from '../constants/types';

interface RoleSelectionProps {
  onRoleSelect: (role: NonNullable<UserRole>) => void;
}

export function RoleSelection({ onRoleSelect }: RoleSelectionProps) {
  const [adminTaps, setAdminTaps] = useState(0);
  const [showAdmin, setShowAdmin] = useState(false);

  const handleStarTap = () => {
    const newTaps = adminTaps + 1;
    setAdminTaps(newTaps);
    
    if (newTaps >= 5) {
      setShowAdmin(true);
    }
  };

  const roles = [
    {
      id: 'teacher-public' as const,
      title: 'Enseignant(e)',
      subtitle: 'École publique',
      description: 'Réservez des spectacles pour votre classe',
      icon: GraduationCap,
      bgColor: 'bg-sky-blue',
      emoji: '🏫'
    },
    {
      id: 'teacher-private' as const,
      title: 'Enseignant(e)',
      subtitle: 'École privée',
      description: 'Obtenez un devis et réservez',
      icon: GraduationCap,
      bgColor: 'bg-lavender',
      emoji: '🎓'
    },
    {
      id: 'association' as const,
      title: 'Association',
      subtitle: 'Organisation communautaire',
      description: 'Accédez aux spectacles gratuits',
      icon: Users,
      bgColor: 'bg-soft-pink',
      emoji: '👥'
    },
    {
      id: 'partner' as const,
      title: 'Partenaire',
      subtitle: 'Sponsor ou donateur',
      description: 'Gérez l\'attribution des billets',
      icon: HandHeart,
      bgColor: 'bg-pastel-yellow',
      emoji: '🤝'
    },
    {
      id: 'family' as const,
      title: 'Famille',
      subtitle: 'Particulier',
      description: 'Achetez des billets pour vos enfants',
      icon: Heart,
      bgColor: 'bg-lime-green',
      emoji: '👨‍👩‍👧‍👦'
    }
  ];

  // Add admin role if unlocked
  if (showAdmin) {
    roles.push({
      id: 'admin' as const,
      title: 'Administrateur',
      subtitle: 'Gestion des utilisateurs',
      description: 'Validez les inscriptions et gérez la plateforme',
      icon: Shield,
      bgColor: 'bg-red-100',
      emoji: '👑'
    });
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-blue to-white p-4">
      {/* Floating clouds */}
      <div className="absolute top-10 left-10 w-16 h-10 bg-white rounded-full opacity-60 animate-float"></div>
      <div className="absolute top-32 right-16 w-20 h-12 bg-white rounded-full opacity-50 animate-float" style={{ animationDelay: '1s' }}></div>
      
      <div className="max-w-md mx-auto pt-16">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-lime-green rounded-full mb-4">
            <span className="text-2xl">⭐</span>
          </div>
          <h1 className="font-amatic text-3xl font-bold text-black mb-2">
            Qui êtes-vous ?
          </h1>
          <p className="font-raleway text-gray-600">
            Choisissez votre rôle pour personnaliser votre expérience
          </p>
        </div>

        {/* Role Cards */}
        <div className="space-y-4">
          {roles.map((role) => {
            const IconComponent = role.icon;
            return (
              <Card 
                key={role.id}
                className={`relative overflow-hidden cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-lg ${role.bgColor} border-2 border-white/50 ${role.id === 'admin' ? 'border-red-300' : ''}`}
                onClick={() => onRoleSelect(role.id)}
              >
                <div className="p-4 flex items-center">
                  {/* Icon and Emoji */}
                  <div className="flex-shrink-0 mr-4">
                    <div className="w-12 h-12 bg-white/80 rounded-full flex items-center justify-center relative">
                      <IconComponent size={24} className="text-black" />
                      <span className="absolute -top-1 -right-1 text-lg">{role.emoji}</span>
                    </div>
                  </div>
                  
                  {/* Content */}
                  <div className="flex-1">
                    <h3 className="font-amatic text-xl font-bold text-black">
                      {role.title}
                    </h3>
                    <p className="font-raleway text-sm font-medium text-black/80">
                      {role.subtitle}
                    </p>
                    <p className="font-raleway text-xs text-black/70 mt-1">
                      {role.description}
                    </p>
                  </div>
                  
                  {/* Arrow */}
                  <ChevronRight size={20} className="text-black/60" />
                </div>
                
                {/* Decorative doodles */}
                <div className="absolute top-2 right-2 w-2 h-2 bg-white rounded-full animate-twinkle"></div>
                <div className="absolute bottom-2 left-2 w-1 h-1 bg-white rounded-full animate-twinkle" style={{ animationDelay: '1s' }}></div>
              </Card>
            );
          })}
        </div>

        {/* Fun doodles */}
        <div className="mt-8 text-center">
          <div className="inline-flex space-x-2 text-2xl">
            <span className="animate-bounce" style={{ animationDelay: '0s' }}>🎭</span>
            <span className="animate-bounce" style={{ animationDelay: '0.2s' }}>🎈</span>
            <span 
              className="animate-bounce cursor-pointer" 
              style={{ animationDelay: '0.4s' }}
              onClick={handleStarTap}
            >⭐</span>
            <span className="animate-bounce" style={{ animationDelay: '0.6s' }}>🎪</span>
          </div>
          {adminTaps > 0 && adminTaps < 5 && (
            <p className="text-xs text-gray-500 mt-2">
              Appuyez encore {5 - adminTaps} fois...
            </p>
          )}
          {showAdmin && (
            <p className="text-xs text-red-500 mt-2 font-medium">
              Mode admin déverrouillé 👑
            </p>
          )}
        </div>
      </div>
    </div>
  );
}