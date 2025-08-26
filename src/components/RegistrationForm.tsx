import React, { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { ArrowLeft, Loader2, CheckCircle } from 'lucide-react';
import { signUp } from '../utils/supabase/client';

interface RegistrationFormProps {
  userRole: 'teacher-public' | 'teacher-private' | 'association' | 'partner' | 'family';
  onBack: () => void;
  onSuccess: (userData: any) => void;
}

export function RegistrationForm({ userRole, onBack, onSuccess }: RegistrationFormProps) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [registrationStatus, setRegistrationStatus] = useState<'pending' | 'active' | null>(null);
  
  const [formData, setFormData] = useState({
    // Basic info
    name: '',
    email: '',
    password: '',
    phone: '',
    whatsapp: '',
    
    // School info (for teachers)
    schoolName: '',
    schoolIce: '',
    schoolType: userRole.includes('teacher') ? userRole.split('-')[1] : '',
    
    // Association info
    associationName: '',
    associationDocuments: null as File | null,
    
    // Partner info (handled by admin)
    partnerName: '',
    
    // Family info
    childrenAges: ''
  });

  const getRoleDisplayName = () => {
    switch (userRole) {
      case 'teacher-public': return 'Enseignant(e) - École Publique';
      case 'teacher-private': return 'Enseignant(e) - École Privée';
      case 'association': return 'Association';
      case 'partner': return 'Partenaire';
      case 'family': return 'Famille';
      default: return '';
    }
  };

  const getMaxSteps = () => {
    return userRole === 'partner' ? 2 : 3;
  };

  const handleInputChange = (field: string, value: string | File) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setError('');
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError('');

    try {
      // Validate required fields
      if (!formData.name || !formData.email || !formData.password) {
        throw new Error('Veuillez remplir tous les champs obligatoires');
      }

      // Prepare registration data
      const registrationData = {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: userRole,
        phone: formData.phone,
        whatsapp: formData.whatsapp
      };

      // Add role-specific data
      if (userRole.includes('teacher')) {
        (registrationData as any).schoolInfo = {
          name: formData.schoolName,
          ice: formData.schoolIce,
          type: formData.schoolType
        };
      } else if (userRole === 'association') {
        (registrationData as any).associationInfo = {
          name: formData.associationName,
          hasDocuments: !!formData.associationDocuments
        };
      } else if (userRole === 'family') {
        (registrationData as any).familyInfo = {
          childrenAges: formData.childrenAges
        };
      }

      const result = await signUp(formData.email, formData.password, registrationData);
      
      setRegistrationStatus(result.status);
      
      // If successful, proceed to next step or complete
      setTimeout(() => {
        onSuccess({
          user: result.user,
          status: result.status,
          role: userRole,
          name: formData.name
        });
      }, 2000);

    } catch (error: any) {
      console.error('Registration error:', error);
      setError(error.message || 'Erreur lors de l\'inscription');
    } finally {
      setLoading(false);
    }
  };

  const renderStep = () => {
    if (registrationStatus) {
      return (
        <div className="text-center py-8">
          <div className="w-16 h-16 bg-lime-green rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle size={32} className="text-black" />
          </div>
          
          <h3 className="font-amatic text-2xl font-bold text-black mb-4">
            {registrationStatus === 'pending' ? 'En attente de validation ✨' : 'Inscription réussie ! 🎉'}
          </h3>
          
          <p className="font-raleway text-gray-600 mb-6">
            {registrationStatus === 'pending' 
              ? 'Votre demande sera examinée par notre équipe. Vous recevrez une notification une fois approuvée.'
              : 'Bienvenue dans notre communauté magique ! Vous pouvez maintenant explorer nos spectacles.'
            }
          </p>
          
          <div className="flex justify-center space-x-2 text-2xl">
            <span className="animate-bounce" style={{ animationDelay: '0s' }}>🎭</span>
            <span className="animate-bounce" style={{ animationDelay: '0.2s' }}>✨</span>
            <span className="animate-bounce" style={{ animationDelay: '0.4s' }}>🎪</span>
          </div>
        </div>
      );
    }

    switch (step) {
      case 1:
        return (
          <div className="space-y-4">
            <h3 className="font-amatic text-xl font-bold text-black mb-4">
              Informations personnelles
            </h3>
            
            <Input
              placeholder="Nom complet *"
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              className="font-raleway"
            />
            
            <Input
              type="email"
              placeholder="Email *"
              value={formData.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              className="font-raleway"
            />
            
            <Input
              type="password"
              placeholder="Mot de passe *"
              value={formData.password}
              onChange={(e) => handleInputChange('password', e.target.value)}
              className="font-raleway"
            />
            
            <Input
              placeholder="Numéro de téléphone"
              value={formData.phone}
              onChange={(e) => handleInputChange('phone', e.target.value)}
              className="font-raleway"
            />
            
            <Input
              placeholder="WhatsApp (optionnel)"
              value={formData.whatsapp}
              onChange={(e) => handleInputChange('whatsapp', e.target.value)}
              className="font-raleway"
            />
          </div>
        );

      case 2:
        if (userRole.includes('teacher')) {
          return (
            <div className="space-y-4">
              <h3 className="font-amatic text-xl font-bold text-black mb-4">
                Informations scolaires
              </h3>
              
              <Input
                placeholder="Nom de l'école *"
                value={formData.schoolName}
                onChange={(e) => handleInputChange('schoolName', e.target.value)}
                className="font-raleway"
              />
              
              {userRole === 'teacher-public' && (
                <Input
                  placeholder="ICE de l'école *"
                  value={formData.schoolIce}
                  onChange={(e) => handleInputChange('schoolIce', e.target.value)}
                  className="font-raleway"
                />
              )}
            </div>
          );
        } else if (userRole === 'association') {
          return (
            <div className="space-y-4">
              <h3 className="font-amatic text-xl font-bold text-black mb-4">
                Informations association
              </h3>
              
              <Input
                placeholder="Nom de l'association *"
                value={formData.associationName}
                onChange={(e) => handleInputChange('associationName', e.target.value)}
                className="font-raleway"
              />
              
              <div>
                <label className="block font-raleway text-sm text-gray-600 mb-2">
                  Documents officiels (optionnel)
                </label>
                <Input
                  type="file"
                  accept=".pdf,.jpg,.png"
                  onChange={(e) => handleInputChange('associationDocuments', e.target.files?.[0] || null)}
                  className="font-raleway"
                />
              </div>
            </div>
          );
        } else if (userRole === 'family') {
          return (
            <div className="space-y-4">
              <h3 className="font-amatic text-xl font-bold text-black mb-4">
                Informations famille
              </h3>
              
              <Input
                placeholder="Âges des enfants (ex: 5, 8, 12)"
                value={formData.childrenAges}
                onChange={(e) => handleInputChange('childrenAges', e.target.value)}
                className="font-raleway"
              />
            </div>
          );
        }
        return null;

      case 3:
        return (
          <div className="space-y-4 text-center">
            <h3 className="font-amatic text-xl font-bold text-black mb-4">
              Confirmation
            </h3>
            
            <div className="bg-gray-50 p-4 rounded-lg text-left">
              <p className="font-raleway text-sm"><strong>Nom:</strong> {formData.name}</p>
              <p className="font-raleway text-sm"><strong>Email:</strong> {formData.email}</p>
              <p className="font-raleway text-sm"><strong>Rôle:</strong> {getRoleDisplayName()}</p>
              
              {userRole.includes('teacher') && (
                <p className="font-raleway text-sm"><strong>École:</strong> {formData.schoolName}</p>
              )}
              
              {userRole === 'association' && (
                <p className="font-raleway text-sm"><strong>Association:</strong> {formData.associationName}</p>
              )}
            </div>
            
            <p className="font-handwriting text-sm text-gray-600">
              Vérifiez vos informations avant de continuer
            </p>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-blue to-white p-4">
      {/* Floating clouds */}
      <div className="absolute top-10 left-10 w-16 h-10 bg-white rounded-full opacity-60 animate-float"></div>
      <div className="absolute top-32 right-16 w-20 h-12 bg-white rounded-full opacity-50 animate-float" style={{ animationDelay: '1s' }}></div>
      
      <div className="max-w-md mx-auto pt-8">
        {/* Header */}
        <div className="flex items-center mb-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={onBack}
            className="mr-4"
          >
            <ArrowLeft size={20} />
          </Button>
          
          <div className="flex-1">
            <Badge className="bg-lime-green text-black font-amatic font-bold mb-2">
              {getRoleDisplayName()}
            </Badge>
            <div className="flex space-x-1">
              {Array.from({ length: getMaxSteps() }).map((_, i) => (
                <div
                  key={i}
                  className={`h-2 flex-1 rounded-full ${
                    i < step ? 'bg-lime-green' : 'bg-gray-200'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Form Card */}
        <Card className="p-6 bg-white/90 backdrop-blur-sm">
          {error && (
            <div className="bg-red-100 border border-red-300 text-red-700 px-4 py-2 rounded mb-4">
              <p className="font-raleway text-sm">{error}</p>
            </div>
          )}

          {renderStep()}

          {!registrationStatus && (
            <div className="flex gap-3 mt-6">
              {step > 1 && (
                <Button
                  variant="outline"
                  onClick={() => setStep(step - 1)}
                  className="flex-1 font-raleway"
                  disabled={loading}
                >
                  Précédent
                </Button>
              )}
              
              <Button
                onClick={step === getMaxSteps() ? handleSubmit : () => setStep(step + 1)}
                className="flex-1 bg-lime-green hover:bg-lime-green/90 text-black font-raleway"
                disabled={loading}
              >
                {loading ? (
                  <Loader2 size={16} className="animate-spin mr-2" />
                ) : null}
                {step === getMaxSteps() ? 'S\'inscrire' : 'Suivant'}
              </Button>
            </div>
          )}
        </Card>

        {/* Fun doodles */}
        <div className="text-center mt-8">
          <div className="inline-flex space-x-2 text-2xl">
            <span className="animate-bounce" style={{ animationDelay: '0s' }}>🎭</span>
            <span className="animate-bounce" style={{ animationDelay: '0.2s' }}>📝</span>
            <span className="animate-bounce" style={{ animationDelay: '0.4s' }}>✨</span>
          </div>
        </div>
      </div>
    </div>
  );
}