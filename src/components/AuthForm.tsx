import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, User, Mail, Lock, Phone, School, FileText } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card } from './ui/card';
import { authService, UserRegistrationData, AuthUser } from '../services/auth';

interface AuthFormProps {
  userRole: 'teacher-public' | 'teacher-private' | 'association' | 'partner' | 'family';
  onAuthSuccess: (user: AuthUser) => void;
  onBack: () => void;
}

export function AuthForm({ userRole, onAuthSuccess, onBack }: AuthFormProps) {
  const [isLogin, setIsLogin] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState<Partial<UserRegistrationData>>({
    email: '',
    password: '',
    name: '',
    role: userRole,
    phone: '',
    whatsapp: '',
    schoolInfo: userRole.includes('teacher') ? {
      name: '',
      ice: '',
      address: '',
      type: userRole === 'teacher-public' ? 'public' : 'private'
    } : undefined,
    associationInfo: userRole === 'association' ? {
      name: '',
      registrationNumber: '',
      address: ''
    } : undefined
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleNestedInputChange = (parent: string, field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [parent]: {
        ...prev[parent as keyof UserRegistrationData],
        [field]: value
      }
    }));
  };

  const validateForm = (): boolean => {
    if (!formData.email || !formData.password) {
      setError('Email et mot de passe requis');
      return false;
    }

    if (!isLogin && !formData.name) {
      setError('Nom requis');
      return false;
    }

    if (!isLogin && userRole === 'teacher-public' && !formData.schoolInfo?.ice) {
      setError('ICE de l\'école requis pour les enseignants du public');
      return false;
    }

    if (!isLogin && userRole === 'association' && !formData.associationInfo?.name) {
      setError('Nom de l\'association requis');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      if (isLogin) {
        // Sign in
        const result = await authService.signIn(formData.email!, formData.password!);
        
        if (result.success && result.user) {
          // Get user profile
          const profileResult = await authService.getUserProfile();
          if (profileResult.success && profileResult.user) {
            onAuthSuccess(profileResult.user);
          } else {
            setError('Erreur lors de la récupération du profil');
          }
        } else {
          setError(result.error || 'Connexion échouée');
        }
      } else {
        // Register
        const result = await authService.register(formData as UserRegistrationData);
        
        if (result.success && result.user) {
          // Get user profile after registration
          const profileResult = await authService.getUserProfile();
          if (profileResult.success && profileResult.user) {
            onAuthSuccess(profileResult.user);
          } else {
            setError('Erreur lors de la récupération du profil');
          }
        } else {
          setError(result.error || 'Inscription échouée');
        }
      }
    } catch (error: any) {
      console.error('Auth error:', error);
      setError('Une erreur est survenue. Veuillez réessayer.');
    } finally {
      setIsLoading(false);
    }
  };

  const getRoleDisplayName = () => {
    switch (userRole) {
      case 'teacher-public': return 'Enseignant(e) Public';
      case 'teacher-private': return 'Enseignant(e) Privé';
      case 'association': return 'Association';
      case 'partner': return 'Partenaire';
      case 'family': return 'Famille';
      default: return '';
    }
  };

  const getRoleColor = () => {
    switch (userRole) {
      case 'teacher-public': return 'bg-sky-blue';
      case 'teacher-private': return 'bg-lavender';
      case 'association': return 'bg-soft-pink';
      case 'partner': return 'bg-pastel-yellow';
      case 'family': return 'bg-lime-green';
      default: return 'bg-gray-100';
    }
  };

  return (
    <div className={`min-h-screen ${getRoleColor()} p-4`}>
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
            className="mr-4 hover:bg-white/20"
          >
            <ArrowLeft size={20} />
          </Button>
          <div>
            <h1 className="font-amatic text-2xl font-bold text-black">
              {isLogin ? 'Connexion' : 'Inscription'}
            </h1>
            <p className="font-raleway text-sm text-black/80">
              {getRoleDisplayName()}
            </p>
          </div>
        </div>

        {/* Form Card */}
        <Card className="p-6 bg-white/95 backdrop-blur-sm border-2 border-white/50">
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <Label htmlFor="email" className="font-raleway text-sm font-medium">
                <Mail size={16} className="inline mr-2 text-lime-green" />
                Email
              </Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                className="mt-1"
                required
              />
            </div>

            {/* Password */}
            <div>
              <Label htmlFor="password" className="font-raleway text-sm font-medium">
                <Lock size={16} className="inline mr-2 text-lime-green" />
                Mot de passe
              </Label>
              <div className="relative mt-1">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={(e) => handleInputChange('password', e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Registration fields */}
            {!isLogin && (
              <>
                {/* Name */}
                <div>
                  <Label htmlFor="name" className="font-raleway text-sm font-medium">
                    <User size={16} className="inline mr-2 text-lime-green" />
                    Nom complet
                  </Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    className="mt-1"
                    required
                  />
                </div>

                {/* Phone */}
                <div>
                  <Label htmlFor="phone" className="font-raleway text-sm font-medium">
                    <Phone size={16} className="inline mr-2 text-lime-green" />
                    Téléphone
                  </Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    className="mt-1"
                  />
                </div>

                {/* WhatsApp */}
                <div>
                  <Label htmlFor="whatsapp" className="font-raleway text-sm font-medium">
                    <span className="inline-block mr-2">💬</span>
                    WhatsApp
                  </Label>
                  <Input
                    id="whatsapp"
                    type="tel"
                    value={formData.whatsapp}
                    onChange={(e) => handleInputChange('whatsapp', e.target.value)}
                    className="mt-1"
                  />
                </div>

                {/* School Info for Teachers */}
                {userRole.includes('teacher') && (
                  <>
                    <div>
                      <Label htmlFor="schoolName" className="font-raleway text-sm font-medium">
                        <School size={16} className="inline mr-2 text-lime-green" />
                        Nom de l'école
                      </Label>
                      <Input
                        id="schoolName"
                        value={formData.schoolInfo?.name}
                        onChange={(e) => handleNestedInputChange('schoolInfo', 'name', e.target.value)}
                        className="mt-1"
                        required
                      />
                    </div>

                    {userRole === 'teacher-public' && (
                      <div>
                        <Label htmlFor="schoolIce" className="font-raleway text-sm font-medium">
                          <FileText size={16} className="inline mr-2 text-lime-green" />
                          ICE de l'école
                        </Label>
                        <Input
                          id="schoolIce"
                          value={formData.schoolInfo?.ice}
                          onChange={(e) => handleNestedInputChange('schoolInfo', 'ice', e.target.value)}
                          className="mt-1"
                          required
                        />
                      </div>
                    )}
                  </>
                )}

                {/* Association Info */}
                {userRole === 'association' && (
                  <>
                    <div>
                      <Label htmlFor="associationName" className="font-raleway text-sm font-medium">
                        <span className="inline-block mr-2">🏛️</span>
                        Nom de l'association
                      </Label>
                      <Input
                        id="associationName"
                        value={formData.associationInfo?.name}
                        onChange={(e) => handleNestedInputChange('associationInfo', 'name', e.target.value)}
                        className="mt-1"
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="registrationNumber" className="font-raleway text-sm font-medium">
                        <FileText size={16} className="inline mr-2 text-lime-green" />
                        Numéro d'enregistrement
                      </Label>
                      <Input
                        id="registrationNumber"
                        value={formData.associationInfo?.registrationNumber}
                        onChange={(e) => handleNestedInputChange('associationInfo', 'registrationNumber', e.target.value)}
                        className="mt-1"
                      />
                    </div>
                  </>
                )}
              </>
            )}

            {/* Error message */}
            {error && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded font-raleway text-sm">
                {error}
              </div>
            )}

            {/* Submit button */}
            <Button
              type="submit"
              className="w-full bg-lime-green hover:bg-lime-green/90 text-black font-amatic text-lg font-bold"
              disabled={isLoading}
            >
              {isLoading ? (
                <div className="flex items-center">
                  <div className="animate-spin w-4 h-4 border-2 border-black border-t-transparent rounded-full mr-2"></div>
                  {isLogin ? 'Connexion...' : 'Inscription...'}
                </div>
              ) : (
                <>
                  {isLogin ? 'Se Connecter' : 'S\'inscrire'} ✨
                </>
              )}
            </Button>

            {/* Toggle login/register */}
            <div className="text-center">
              <button
                type="button"
                onClick={() => {
                  setIsLogin(!isLogin);
                  setError('');
                }}
                className="font-raleway text-sm text-black/70 hover:text-black underline"
              >
                {isLogin ? 'Pas encore de compte ? S\'inscrire' : 'Déjà un compte ? Se connecter'}
              </button>
            </div>
          </form>
        </Card>

        {/* Info message for pending approval roles */}
        {!isLogin && (userRole === 'teacher-public' || userRole === 'association') && (
          <div className="mt-4 p-4 bg-white/80 rounded-lg border border-white/50">
            <p className="font-handwriting text-sm text-black/80 text-center">
              ℹ️ Votre inscription sera soumise à validation par notre équipe
            </p>
          </div>
        )}
      </div>
    </div>
  );
}