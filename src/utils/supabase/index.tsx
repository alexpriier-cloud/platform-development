// Re-export all client functions
export * from './client';

// Also export the individual functions for explicit imports
export {
  supabase,
  serverUrl,
  getCurrentSession,
  signOut,
  signIn,
  signUp,
  apiCall,
  fetchSpectacles,
  fetchUserProfile,
  fetchUserTickets,
  bookSpectacle
} from './client';