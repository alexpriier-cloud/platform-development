import React, { useState, useEffect } from 'react';
import { Calendar, MapPin, Users, Clock } from 'lucide-react';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { spectaclesService, Spectacle } from '../services/spectacles';

interface SpectaclesListProps {
  userRole: string;
  onSpectacleSelect: (spectacle: Spectacle) => void;
  isLoading?: boolean;
}

export function SpectaclesList({ userRole, onSpectacleSelect, isLoading: externalLoading }: SpectaclesListProps) {
  const [spectacles, setSpectacles] = useState<Spectacle[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadSpectacles();
  }, []);

  const loadSpectacles = async () => {
    try {
      setIsLoading(true);
      setError('');
      
      const result = await spectaclesService.getSpectacles();
      
      if (result.success && result.spectacles) {
        setSpectacles(result.spectacles);
      } else {
        setError(result.error || 'Erreur lors du chargement des spectacles');
      }
    } catch (error: any) {
      console.error('Spectacles loading error:', error);
      setError('Erreur de connexion');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSpectacleClick = (spectacle: Spectacle) => {
    if (!externalLoading) {
      onSpectacleSelect(spectacle);
    }
  };

  if (isLoading || externalLoading) {
    return (
      <div className="min-h-screen bg-white paper-texture pb-20">
        {/* Header */}
        <div className="bg-sky-blue p-4 relative overflow-hidden">
          <div className="absolute top-2 right-8 w-12 h-8 bg-white rounded-full opacity-60 animate-float"></div>
          <div className="absolute top-6 left-16 w-8 h-6 bg-white rounded-full opacity-50 animate-float" style={{ animationDelay: '1s' }}></div>
          
          <div className="max-w-md mx-auto">
            <h1 className="font-amatic text-3xl font-bold text-black text-center mb-2">
              Spectacles Magiques ✨
            </h1>
            <p className="font-raleway text-black/80 text-center text-sm">
              Chargement...
            </p>
          </div>
        </div>

        {/* Loading state */}
        <div className="max-w-md mx-auto p-4 space-y-6">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="p-4 animate-pulse">
              <div className="bg-gray-200 h-32 rounded-lg mb-4"></div>
              <div className="space-y-2">
                <div className="h-6 bg-gray-200 rounded w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded w-full"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-white paper-texture pb-20 flex items-center justify-center">
        <div className="text-center p-4">
          <div className="text-6xl mb-4">😞</div>
          <h2 className="font-amatic text-2xl font-bold text-black mb-2">
            Oops ! Une erreur est survenue
          </h2>
          <p className="font-raleway text-black/80 mb-4">
            {error}
          </p>
          <Button 
            onClick={loadSpectacles}
            className="bg-lime-green hover:bg-lime-green/90 text-black font-amatic text-lg font-bold"
          >
            Réessayer
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white paper-texture pb-20">
      {/* Header */}
      <div className="bg-sky-blue p-4 relative overflow-hidden">
        {/* Floating clouds */}
        <div className="absolute top-2 right-8 w-12 h-8 bg-white rounded-full opacity-60 animate-float"></div>
        <div className="absolute top-6 left-16 w-8 h-6 bg-white rounded-full opacity-50 animate-float" style={{ animationDelay: '1s' }}></div>
        
        <div className="max-w-md mx-auto">
          <h1 className="font-amatic text-3xl font-bold text-black text-center mb-2">
            Spectacles Magiques ✨
          </h1>
          <p className="font-raleway text-black/80 text-center text-sm">
            {spectacles.length} spectacles disponibles
          </p>
        </div>
      </div>

      {/* Spectacles Grid */}
      <div className="max-w-md mx-auto p-4 space-y-6">
        {spectacles.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🎭</div>
            <h3 className="font-amatic text-2xl font-bold text-black mb-2">
              Aucun spectacle disponible
            </h3>
            <p className="font-raleway text-black/80">
              Revenez bientôt pour découvrir nos nouveaux spectacles !
            </p>
          </div>
        ) : (
          spectacles.map((spectacle, index) => (
            <Card 
              key={spectacle.id}
              className={`relative overflow-hidden bg-white border-2 border-gray-200 shadow-lg transform hover:rotate-0 transition-all duration-300 hover:scale-105 cursor-pointer ${
                externalLoading ? 'opacity-50 pointer-events-none' : ''
              }`}
              style={{ 
                transform: `rotate(${index % 2 === 0 ? '1deg' : '-1deg'})`,
                marginTop: index > 0 ? '-10px' : '0'
              }}
              onClick={() => handleSpectacleClick(spectacle)}
            >
              {/* Tape effect */}
              <div className="absolute -top-2 right-8 w-16 h-8 bg-pastel-yellow opacity-80 transform rotate-12 rounded-sm">
                <div className="absolute inset-1 border border-gray-300 rounded-sm"></div>
              </div>
              
              {/* Content */}
              <div className="p-4">
                {/* Image */}
                <div className="relative mb-4 rounded-lg overflow-hidden">
                  <ImageWithFallback
                    src={spectacle.image}
                    alt={spectacle.title}
                    className="w-full h-32 object-cover"
                  />
                  
                  {/* Age badge */}
                  <Badge className="absolute top-2 left-2 bg-lime-green text-black font-amatic font-bold">
                    {spectacle.age}
                  </Badge>
                  
                  {/* Available seats indicator */}
                  <div className={`absolute top-2 right-2 px-2 py-1 rounded-full text-xs font-raleway font-bold ${
                    spectacle.availableSeats > 30 ? 'bg-green-500 text-white' :
                    spectacle.availableSeats > 10 ? 'bg-orange-500 text-white' :
                    'bg-red-500 text-white'
                  }`}>
                    {spectacle.availableSeats} places
                  </div>
                </div>
                
                {/* Title */}
                <h3 className="font-amatic text-xl font-bold text-black mb-2">
                  {spectacle.title}
                </h3>
                
                {/* Description */}
                <p className="font-raleway text-sm text-gray-600 mb-3">
                  {spectacle.description}
                </p>
                
                {/* Details */}
                <div className="space-y-2 mb-4">
                  <div className="flex items-center text-sm text-gray-700">
                    <Calendar size={14} className="mr-2 text-lime-green" />
                    <span className="font-raleway">{new Date(spectacle.date).toLocaleDateString('fr-FR')}</span>
                    <Clock size={14} className="ml-4 mr-2 text-lime-green" />
                    <span className="font-raleway">{spectacle.time}</span>
                  </div>
                  
                  <div className="flex items-center text-sm text-gray-700">
                    <MapPin size={14} className="mr-2 text-lime-green" />
                    <span className="font-raleway">{spectacle.venue}, {spectacle.city}</span>
                  </div>
                  
                  {spectacle.priceFamily && userRole === 'family' && (
                    <div className="flex items-center text-sm text-gray-700">
                      <span className="mr-2">💰</span>
                      <span className="font-raleway font-bold">{spectacle.priceFamily} MAD</span>
                    </div>
                  )}
                </div>
                
                {/* Action Button */}
                <Button 
                  className="w-full bg-lime-green hover:bg-lime-green/90 text-black font-amatic text-lg font-bold"
                  onClick={() => handleSpectacleClick(spectacle)}
                  disabled={externalLoading || spectacle.availableSeats === 0}
                >
                  {spectacle.availableSeats === 0 ? 'Complet' :
                   userRole === 'family' ? 'Acheter Billets' :
                   userRole === 'teacher-private' ? 'Demander Devis' :
                   'Réserver Session'} 🎭
                </Button>
              </div>
              
              {/* Decorative doodles */}
              <div className="absolute bottom-2 right-2 text-xs">
                <span className="inline-block animate-twinkle">⭐</span>
              </div>
              <div className="absolute top-1/2 left-1 text-xs">
                <span className="inline-block animate-twinkle" style={{ animationDelay: '1s' }}>🎈</span>
              </div>
            </Card>
          ))
        )}
      </div>
      
      {/* Fun footer doodles */}
      <div className="text-center py-8">
        <div className="inline-flex space-x-4 text-2xl">
          <span className="animate-bounce" style={{ animationDelay: '0s' }}>🎭</span>
          <span className="animate-bounce" style={{ animationDelay: '0.3s' }}>🎪</span>
          <span className="animate-bounce" style={{ animationDelay: '0.6s' }}>🎨</span>
          <span className="animate-bounce" style={{ animationDelay: '0.9s' }}>✨</span>
        </div>
      </div>
    </div>
  );
}