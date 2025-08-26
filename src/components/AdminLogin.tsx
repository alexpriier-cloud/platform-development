import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Mail, Lock, Shield } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card } from './ui/card';
import { authService, AuthUser } from '../services/auth';

interface AdminLoginProps {
  onAuthSuccess: (user: AuthUser) => void;
  onBack: () => void;
}

export function AdminLogin({ onAuthSuccess, onBack }: AdminLoginProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.email || !formData.password) {
      setError('Email et mot de passe requis');
      return;
    }

    setIsLoading(true);

    try {
      const result = await authService.signIn(formData.email, formData.password);
      
      if (result.success && result.user) {
        // Check if this is actually an admin user
        if (result.user.role === 'admin') {
          onAuthSuccess(result.user);
        } else {
          setError('Accès administrateur requis');
        }
      } else {
        setError(result.error || 'Connexion échouée');
      }
    } catch (error: any) {
      console.error('Admin login error:', error);
      setError('Une erreur est survenue. Veuillez réessayer.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 via-white to-blue-100 p-4">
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
            <h1 className="font-amatic text-3xl font-bold text-black flex items-center">
              <Shield className="mr-2 text-purple-600" size={28} />
              Connexion Admin
            </h1>
            <p className="font-raleway text-sm text-black/80">
              Accès réservé aux administrateurs
            </p>
          </div>
        </div>

        {/* Form Card */}
        <Card className="p-6 bg-white/95 backdrop-blur-sm border-2 border-purple-200/50 shadow-xl">
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <Label htmlFor="email" className="font-raleway text-sm font-medium">
                <Mail size={16} className="inline mr-2 text-purple-600" />
                Email Administrateur
              </Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                className="mt-1 border-purple-200 focus:border-purple-400"
                placeholder="admin@example.com"
                required
              />
            </div>

            {/* Password */}
            <div>
              <Label htmlFor="password" className="font-raleway text-sm font-medium">
                <Lock size={16} className="inline mr-2 text-purple-600" />
                Mot de passe
              </Label>
              <div className="relative mt-1">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={(e) => handleInputChange('password', e.target.value)}
                  className="border-purple-200 focus:border-purple-400"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-purple-600"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Error message */}
            {error && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded font-raleway text-sm">
                {error}
              </div>
            )}

            {/* Submit button */}
            <Button
              type="submit"
              className="w-full bg-purple-600 hover:bg-purple-700 text-white font-amatic text-lg font-bold"
              disabled={isLoading}
            >
              {isLoading ? (
                <div className="flex items-center">
                  <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"></div>
                  Connexion...
                </div>
              ) : (
                <>
                  <Shield className="mr-2" size={18} />
                  Se Connecter
                </>
              )}
            </Button>
          </form>
        </Card>

        {/* Security notice */}
        <div className="mt-4 p-4 bg-white/80 rounded-lg border border-purple-200/50">
          <p className="font-handwriting text-sm text-black/80 text-center">
            🔒 Accès sécurisé réservé aux administrateurs autorisés
          </p>
        </div>
      </div>
    </div>
  );
}
