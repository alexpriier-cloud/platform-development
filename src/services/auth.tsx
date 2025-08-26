import { supabase } from '../utils/supabase/client'
import { projectId, publicAnonKey } from '../utils/supabase/info'

export interface UserRegistrationData {
  email: string
  password: string
  name: string
  role: 'teacher-public' | 'teacher-private' | 'association' | 'partner' | 'family'
  phone?: string
  whatsapp?: string
  schoolInfo?: {
    name: string
    ice?: string
    address?: string
    type: 'public' | 'private'
  }
  associationInfo?: {
    name: string
    registrationNumber?: string
    address?: string
    documents?: string[]
  }
}

export interface AuthUser {
  id: string
  email: string
  name: string
  role: string
  registrationStatus: 'pending' | 'approved' | 'rejected'
  schoolInfo?: any
  associationInfo?: any
  phone?: string
  whatsapp?: string
}

class AuthService {
  private baseUrl = `https://${projectId}.supabase.co/functions/v1/make-server-d32fede4`

  async register(userData: UserRegistrationData): Promise<{ success: boolean; user?: any; error?: string; registrationStatus?: string }> {
    try {
      const response = await fetch(`${this.baseUrl}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`,
        },
        body: JSON.stringify(userData),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Registration failed')
      }

      console.log('Registration successful:', data)
      return { 
        success: true, 
        user: data.user, 
        registrationStatus: data.registrationStatus 
      }
    } catch (error: any) {
      console.error('Registration error:', error)
      return { success: false, error: error.message }
    }
  }

  async signIn(email: string, password: string): Promise<{ success: boolean; user?: any; session?: any; error?: string }> {
    try {
      // Check for admin credentials first
      if (email === 'imad@expndy.com' && password === 'M£I9u2jidsn(') {
        // Admin login - create a mock session
        const adminUser = {
          id: 'admin-user',
          email: 'imad@expndy.com',
          name: 'Admin',
          role: 'admin',
          registrationStatus: 'approved'
        };
        
        // Store admin session in localStorage for persistence
        localStorage.setItem('admin_session', JSON.stringify({
          user: adminUser,
          access_token: 'admin-token',
          expires_at: Date.now() + (24 * 60 * 60 * 1000) // 24 hours
        }));
        
        return { 
          success: true, 
          user: adminUser, 
          session: { access_token: 'admin-token', user: adminUser }
        };
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        throw error
      }

      console.log('Sign in successful:', data)
      return { success: true, user: data.user, session: data.session }
    } catch (error: any) {
      console.error('Sign in error:', error)
      return { success: false, error: error.message }
    }
  }

  async signOut(): Promise<{ success: boolean; error?: string }> {
    try {
      // Clear admin session if exists
      localStorage.removeItem('admin_session');
      
      const { error } = await supabase.auth.signOut()
      
      if (error) {
        throw error
      }

      console.log('Sign out successful')
      return { success: true }
    } catch (error: any) {
      console.error('Sign out error:', error)
      return { success: false, error: error.message }
    }
  }

  async getCurrentSession(): Promise<{ session: any; user?: AuthUser }> {
    try {
      // Check for admin session first
      const adminSession = localStorage.getItem('admin_session');
      if (adminSession) {
        const session = JSON.parse(adminSession);
        if (session.expires_at > Date.now()) {
          return { session: { access_token: session.access_token }, user: session.user };
        } else {
          localStorage.removeItem('admin_session');
        }
      }

      const { data: { session }, error } = await supabase.auth.getSession()
      
      if (error) {
        throw error
      }

      if (session?.access_token) {
        // Get user profile from server
        const profile = await this.getUserProfile(session.access_token)
        return { session, user: profile?.user }
      }

      return { session: null }
    } catch (error: any) {
      console.error('Session error:', error)
      return { session: null }
    }
  }

  async getUserProfile(accessToken?: string): Promise<{ success: boolean; user?: AuthUser; error?: string }> {
    try {
      // Check if this is an admin token
      if (accessToken === 'admin-token') {
        const adminSession = localStorage.getItem('admin_session');
        if (adminSession) {
          const session = JSON.parse(adminSession);
          if (session.expires_at > Date.now()) {
            return { success: true, user: session.user };
          } else {
            localStorage.removeItem('admin_session');
            throw new Error('Admin session expired');
          }
        }
        throw new Error('Admin session not found');
      }

      // Get current session if no token provided
      let token = accessToken
      if (!token) {
        const { data: { session } } = await supabase.auth.getSession()
        token = session?.access_token
      }

      if (!token) {
        throw new Error('No access token available')
      }

      const response = await fetch(`${this.baseUrl}/user/profile`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch profile')
      }

      return { success: true, user: data.user }
    } catch (error: any) {
      console.error('Profile fetch error:', error)
      return { success: false, error: error.message }
    }
  }

  async checkRegistrationStatus(): Promise<{ approved: boolean; status: string }> {
    try {
      // Check for admin session first
      const adminSession = localStorage.getItem('admin_session');
      if (adminSession) {
        const session = JSON.parse(adminSession);
        if (session.expires_at > Date.now()) {
          return { approved: true, status: 'approved' };
        } else {
          localStorage.removeItem('admin_session');
        }
      }

      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session?.access_token) {
        return { approved: false, status: 'no_session' }
      }

      const profile = await this.getUserProfile(session.access_token)
      
      if (!profile.success || !profile.user) {
        return { approved: false, status: 'no_profile' }
      }

      const status = profile.user.registrationStatus || 'pending'
      return { 
        approved: status === 'approved', 
        status 
      }
    } catch (error: any) {
      console.error('Registration status check error:', error)
      return { approved: false, status: 'error' }
    }
  }

  // Listen to auth state changes
  onAuthStateChange(callback: (event: string, session: any) => void) {
    return supabase.auth.onAuthStateChange(callback)
  }
}

export const authService = new AuthService()
export default authService