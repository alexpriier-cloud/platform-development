import React, { useState, useEffect } from 'react';
import { QrCode, Calendar, MapPin, User, Gift, RefreshCw } from 'lucide-react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { spectaclesService, Ticket } from '../services/spectacles';

interface TicketWalletProps {
  userRole: string;
  userName: string;
  userId?: string;
}

export function TicketWallet({ userRole, userName, userId }: TicketWalletProps) {
  const [selectedTicket, setSelectedTicket] = useState<string | null>(null);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (userId) {
      loadTickets();
    }
  }, [userId]);

  const loadTickets = async () => {
    try {
      setIsLoading(true);
      setError('');
      
      const result = await spectaclesService.getUserTickets();
      
      if (result.success && result.tickets) {
        setTickets(result.tickets);
      } else {
        setError(result.error || 'Erreur lors du chargement des billets');
      }
    } catch (error: any) {
      console.error('Tickets loading error:', error);
      setError('Erreur de connexion');
    } finally {
      setIsLoading(false);
    }
  };

  const handleTicketFlip = (ticketId: string) => {
    setSelectedTicket(selectedTicket === ticketId ? null : ticketId);
  };

  const handleRefresh = () => {
    loadTickets();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen chalkboard pb-20">
        {/* Header */}
        <div className="p-4 relative">
          <div className="max-w-md mx-auto text-center">
            <h1 className="font-amatic text-3xl font-bold text-white mb-2">
              Mes Billets Magiques ✨
            </h1>
            <p className="font-handwriting text-white/90 text-lg">
              Chargement de vos billets...
            </p>
          </div>
        </div>

        {/* Loading tickets */}
        <div className="max-w-md mx-auto p-4 space-y-6">
          {[1, 2].map((i) => (
            <Card key={i} className="p-4 bg-white/90 animate-pulse">
              <div className="space-y-3">
                <div className="h-6 bg-gray-200 rounded w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded w-full"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                <div className="h-8 bg-gray-200 rounded"></div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen chalkboard pb-20 flex items-center justify-center">
        <div className="text-center p-4 max-w-md mx-auto">
          <div className="text-6xl mb-4">😞</div>
          <h2 className="font-amatic text-2xl font-bold text-white mb-2">
            Erreur de chargement
          </h2>
          <p className="font-handwriting text-white/80 mb-4">
            {error}
          </p>
          <Button 
            onClick={handleRefresh}
            className="bg-lime-green hover:bg-lime-green/90 text-black font-amatic text-lg font-bold"
          >
            Réessayer
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen chalkboard pb-20">
      {/* Header */}
      <div className="p-4 relative">
        <div className="max-w-md mx-auto">
          <div className="flex items-center justify-between mb-2">
            <h1 className="font-amatic text-3xl font-bold text-white">
              Mes Billets Magiques ✨
            </h1>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleRefresh}
              className="text-white hover:bg-white/20"
            >
              <RefreshCw size={16} />
            </Button>
          </div>
          <p className="font-handwriting text-white/90 text-lg text-center">
            {tickets.length > 0 
              ? `${tickets.length} billet${tickets.length > 1 ? 's' : ''} dans votre collection`
              : 'Vos précieux sésames pour le monde du théâtre'
            }
          </p>
          
          {/* Chalk dust effect */}
          <div className="absolute top-4 right-8 w-2 h-2 bg-white rounded-full animate-twinkle opacity-60"></div>
          <div className="absolute top-12 left-12 w-1 h-1 bg-white rounded-full animate-twinkle opacity-40" style={{ animationDelay: '1s' }}></div>
        </div>
      </div>

      {/* Tickets */}
      <div className="max-w-md mx-auto p-4 space-y-6">
        {tickets.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🎭</div>
            <h3 className="font-amatic text-2xl font-bold text-white mb-2">
              Aucun billet pour le moment
            </h3>
            <p className="font-handwriting text-white/80">
              Réservez votre premier spectacle !
            </p>
          </div>
        ) : (
          tickets.map((ticket) => (
            <Card 
              key={ticket.id}
              className={`relative overflow-hidden bg-gradient-to-br from-white to-gray-50 border-2 border-lime-green shadow-lg transition-all duration-500 cursor-pointer ${
                selectedTicket === ticket.id ? 'transform scale-105 rotate-0' : 'hover:scale-102'
              }`}
              onClick={() => handleTicketFlip(ticket.id)}
              style={{
                transformStyle: 'preserve-3d',
                transform: selectedTicket === ticket.id ? 'rotateY(180deg)' : 'rotateY(0deg)'
              }}
            >
              {/* Front of ticket */}
              <div className={`p-4 ${selectedTicket === ticket.id ? 'opacity-0' : 'opacity-100'} transition-opacity duration-300`}>
                {/* Ticket header */}
                <div className="flex items-center justify-between mb-3">
                  <Badge className={`bg-lime-green text-black font-amatic font-bold ${
                    ticket.status === 'valid' ? 'bg-lime-green' :
                    ticket.status === 'used' ? 'bg-gray-500' : 'bg-red-500'
                  }`}>
                    {ticket.status === 'valid' ? '✅ Valide' :
                     ticket.status === 'used' ? '✓ Utilisé' : '❌ Expiré'}
                  </Badge>
                  
                  {ticket.isGift && (
                    <Badge className="bg-soft-pink text-black font-amatic font-bold">
                      <Gift size={12} className="mr-1" />
                      Offert
                    </Badge>
                  )}
                </div>
                
                {/* Title */}
                <h3 className="font-amatic text-xl font-bold text-black mb-3">
                  {ticket.spectacleTitle}
                </h3>
                
                {/* Details */}
                <div className="space-y-2 mb-4">
                  <div className="flex items-center text-sm text-gray-700">
                    <Calendar size={14} className="mr-2 text-lime-green" />
                    <span className="font-raleway">
                      {new Date(ticket.date).toLocaleDateString('fr-FR')} à {ticket.time}
                    </span>
                  </div>
                  
                  <div className="flex items-center text-sm text-gray-700">
                    <MapPin size={14} className="mr-2 text-lime-green" />
                    <span className="font-raleway">
                      {ticket.venue}, {ticket.city}
                    </span>
                  </div>
                  
                  <div className="flex items-center text-sm text-gray-700">
                    <User size={14} className="mr-2 text-lime-green" />
                    <span className="font-raleway">{ticket.userName}</span>
                  </div>
                  
                  {ticket.seatNumber && (
                    <div className="flex items-center text-sm text-gray-700">
                      <span className="mr-2">🪑</span>
                      <span className="font-raleway font-bold">Place {ticket.seatNumber}</span>
                    </div>
                  )}
                  
                  {ticket.partnerName && (
                    <div className="flex items-center text-sm text-gray-700">
                      <Gift size={14} className="mr-2 text-soft-pink" />
                      <span className="font-raleway">Offert par {ticket.partnerName}</span>
                    </div>
                  )}
                  
                  {ticket.associationName && (
                    <div className="flex items-center text-sm text-gray-700">
                      <span className="mr-2">🏛️</span>
                      <span className="font-raleway">{ticket.associationName}</span>
                    </div>
                  )}
                </div>
                
                {/* Tap to see QR */}
                <div className="text-center py-2 border-t border-gray-200">
                  <p className="font-handwriting text-sm text-gray-600">
                    Tapez pour voir le QR Code ✨
                  </p>
                </div>
                
                {/* Decorative elements */}
                <div className="absolute top-2 right-2 text-xs animate-twinkle">⭐</div>
                <div className="absolute bottom-2 left-2 text-xs animate-twinkle" style={{ animationDelay: '1s' }}>🎭</div>
              </div>
              
              {/* Back of ticket (QR Code) */}
              <div className={`absolute inset-0 p-4 bg-gradient-to-br from-black to-gray-800 ${
                selectedTicket === ticket.id ? 'opacity-100' : 'opacity-0'
              } transition-opacity duration-300 flex flex-col items-center justify-center`}>
                <div className="text-center">
                  <h4 className="font-amatic text-2xl font-bold text-white mb-4">
                    Code d'Entrée
                  </h4>
                  
                  {/* QR Code placeholder */}
                  <div className="w-32 h-32 bg-white rounded-lg flex items-center justify-center mb-4 relative">
                    <QrCode size={80} className="text-black" />
                    {/* Shine effect */}
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-pulse"></div>
                  </div>
                  
                  <p className="font-raleway text-white text-sm mb-2">
                    {ticket.qrCode}
                  </p>
                  
                  <p className="font-handwriting text-white/80 text-xs">
                    Présentez ce code à l'entrée
                  </p>
                  
                  {/* Sparkles */}
                  <div className="absolute top-4 left-4 text-lime-green animate-twinkle">✨</div>
                  <div className="absolute top-4 right-4 text-lime-green animate-twinkle" style={{ animationDelay: '0.5s' }}>✨</div>
                  <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 text-lime-green animate-twinkle" style={{ animationDelay: '1s' }}>⭐</div>
                </div>
                
                {/* Tap to return */}
                <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2">
                  <p className="font-handwriting text-white/60 text-xs">
                    Tapez pour retourner
                  </p>
                </div>
              </div>
              
              {/* Ticket perforations */}
              <div className="absolute left-0 top-1/2 transform -translate-y-1/2 w-full">
                <div className="flex justify-between px-2">
                  {Array.from({ length: 12 }).map((_, i) => (
                    <div key={i} className="w-1 h-1 bg-gray-300 rounded-full"></div>
                  ))}
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
      
      {/* Footer message */}
      <div className="text-center py-8">
        <p className="font-handwriting text-white text-lg">
          {tickets.length > 0 
            ? 'Collectionnez vos souvenirs magiques ! 🎪'
            : 'Votre collection de souvenirs magiques vous attend ! 🎪'
          }
        </p>
        <div className="mt-4 flex justify-center space-x-2">
          <span className="animate-bounce text-white" style={{ animationDelay: '0s' }}>🎭</span>
          <span className="animate-bounce text-white" style={{ animationDelay: '0.2s' }}>🎪</span>
          <span className="animate-bounce text-white" style={{ animationDelay: '0.4s' }}>✨</span>
        </div>
      </div>
    </div>
  );
}