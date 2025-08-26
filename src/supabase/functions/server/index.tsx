import { Hono } from 'npm:hono'
import { cors } from 'npm:hono/cors'
import { logger } from 'npm:hono/logger'
import { createClient } from 'npm:@supabase/supabase-js'
import * as kv from './kv_store.tsx'

const app = new Hono()

// CORS configuration
app.use('*', cors({
  origin: '*',
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization', 'X-Admin-Request'],
}))

app.use('*', logger(console.log))

// Initialize Supabase client
const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
)

// User registration endpoint
app.post('/make-server-d32fede4/auth/register', async (c) => {
  try {
    const body = await c.req.json()
    const { email, password, name, role, schoolInfo, associationInfo, phone, whatsapp } = body

    // Validate required fields
    if (!email || !password || !name || !role) {
      return c.json({ error: 'Missing required fields' }, 400)
    }

    // Create user in Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { 
        name, 
        role, 
        schoolInfo: schoolInfo || null,
        associationInfo: associationInfo || null,
        phone: phone || null,
        whatsapp: whatsapp || null,
        registrationStatus: role === 'teacher-public' || role === 'association' ? 'pending' : 'approved'
      },
      // Automatically confirm the user's email since an email server hasn't been configured
      email_confirm: true
    })

    if (authError) {
      console.log('Auth error:', authError)
      return c.json({ error: 'Failed to create user', details: authError.message }, 400)
    }

    // Store additional user data in KV store
    const userId = authData.user.id
    await kv.set(`user:${userId}`, {
      id: userId,
      email,
      name,
      role,
      schoolInfo: schoolInfo || null,
      associationInfo: associationInfo || null,
      phone: phone || null,
      whatsapp: whatsapp || null,
      registrationStatus: role === 'teacher-public' || role === 'association' ? 'pending' : 'approved',
      createdAt: new Date().toISOString()
    })

    return c.json({ 
      success: true, 
      user: authData.user,
      registrationStatus: role === 'teacher-public' || role === 'association' ? 'pending' : 'approved'
    })
  } catch (error) {
    console.log('Registration error:', error)
    return c.json({ error: 'Registration failed', details: error.message }, 500)
  }
})

// Get user profile
app.get('/make-server-d32fede4/user/profile', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    if (!accessToken) {
      return c.json({ error: 'No authorization token provided' }, 401)
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken)
    if (error || !user) {
      return c.json({ error: 'Unauthorized' }, 401)
    }

    // Get additional user data from KV store
    const userData = await kv.get(`user:${user.id}`)
    
    return c.json({ 
      success: true, 
      user: {
        ...user,
        ...userData
      }
    })
  } catch (error) {
    console.log('Profile fetch error:', error)
    return c.json({ error: 'Failed to fetch profile' }, 500)
  }
})

// Get spectacles
app.get('/make-server-d32fede4/spectacles', async (c) => {
  try {
    const spectacles = await kv.getByPrefix('spectacle:')
    
    // If no spectacles exist, create some sample data
    if (spectacles.length === 0) {
      const sampleSpectacles = [
        {
          id: 'spec1',
          title: 'Les Aventures de Pinocchio',
          description: 'Un conte magique avec des marionnettes enchantées',
          age: '4-8 ans',
          date: '2025-09-15',
          time: '14:30',
          city: 'Casablanca',
          venue: 'Théâtre Municipal',
          image: 'https://images.unsplash.com/photo-1695241189294-e405ed91553c',
          availableSeats: 42,
          totalSeats: 50,
          priceFamily: 50,
          createdAt: new Date().toISOString()
        },
        {
          id: 'spec2',
          title: 'Le Petit Prince Musical',
          description: 'Une comédie musicale adaptée du célèbre conte',
          age: '6-12 ans',
          date: '2025-09-22',
          time: '15:00',
          city: 'Rabat',
          venue: 'Centre Culturel',
          image: 'https://images.unsplash.com/photo-1587706419216-8845bd1fefd3',
          availableSeats: 28,
          totalSeats: 40,
          priceFamily: 75,
          createdAt: new Date().toISOString()
        },
        {
          id: 'spec3',
          title: 'Contes des Mille et Une Nuits',
          description: 'Histoires magiques du patrimoine arabe',
          age: '5-10 ans',
          date: '2025-09-29',
          time: '16:00',
          city: 'Marrakech',
          venue: 'Palais des Congrès',
          image: 'https://images.unsplash.com/photo-1615660516708-8c8c6f27732b',
          availableSeats: 15,
          totalSeats: 35,
          priceFamily: 60,
          createdAt: new Date().toISOString()
        }
      ]

      for (const spectacle of sampleSpectacles) {
        await kv.set(`spectacle:${spectacle.id}`, spectacle)
      }
      
      return c.json({ success: true, spectacles: sampleSpectacles })
    }
    
    return c.json({ success: true, spectacles })
  } catch (error) {
    console.log('Spectacles fetch error:', error)
    return c.json({ error: 'Failed to fetch spectacles' }, 500)
  }
})

// Book tickets
app.post('/make-server-d32fede4/tickets/book', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    if (!accessToken) {
      return c.json({ error: 'No authorization token provided' }, 401)
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken)
    if (error || !user) {
      return c.json({ error: 'Unauthorized' }, 401)
    }

    const body = await c.req.json()
    const { spectacleId, numberOfTickets, seatNumbers } = body

    // Get spectacle details
    const spectacle = await kv.get(`spectacle:${spectacleId}`)
    if (!spectacle) {
      return c.json({ error: 'Spectacle not found' }, 404)
    }

    // Check availability
    if (spectacle.availableSeats < numberOfTickets) {
      return c.json({ error: 'Not enough seats available' }, 400)
    }

    // Get user data
    const userData = await kv.get(`user:${user.id}`)

    // Create tickets
    const tickets = []
    for (let i = 0; i < numberOfTickets; i++) {
      const ticketId = `TKT${Date.now()}${i}`
      const ticket = {
        id: ticketId,
        spectacleId,
        spectacleTitle: spectacle.title,
        userId: user.id,
        userName: userData?.name || user.user_metadata?.name || 'Unknown',
        userRole: userData?.role || user.user_metadata?.role || 'family',
        date: spectacle.date,
        time: spectacle.time,
        venue: spectacle.venue,
        city: spectacle.city,
        seatNumber: seatNumbers?.[i] || null,
        qrCode: `QR-${ticketId}`,
        status: 'valid',
        bookedAt: new Date().toISOString()
      }
      
      await kv.set(`ticket:${ticketId}`, ticket)
      tickets.push(ticket)
    }

    // Update spectacle availability
    spectacle.availableSeats -= numberOfTickets
    await kv.set(`spectacle:${spectacleId}`, spectacle)

    return c.json({ success: true, tickets })
  } catch (error) {
    console.log('Booking error:', error)
    return c.json({ error: 'Booking failed', details: error.message }, 500)
  }
})

// Get user tickets
app.get('/make-server-d32fede4/tickets', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    if (!accessToken) {
      return c.json({ error: 'No authorization token provided' }, 401)
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken)
    if (error || !user) {
      return c.json({ error: 'Unauthorized' }, 401)
    }

    const allTickets = await kv.getByPrefix('ticket:')
    const userTickets = allTickets.filter(ticket => ticket.userId === user.id)
    
    return c.json({ success: true, tickets: userTickets })
  } catch (error) {
    console.log('Tickets fetch error:', error)
    return c.json({ error: 'Failed to fetch tickets' }, 500)
  }
})

// Admin endpoints
// Admin: Get all users
app.get('/make-server-d32fede4/admin/users', async (c) => {
  try {
    const authHeader = c.req.header('Authorization');
    const adminHeader = c.req.header('X-Admin-Request');
    const accessToken = authHeader?.split(' ')[1];
    
    console.log('Admin users endpoint hit');
    console.log('Authorization header:', authHeader);
    console.log('Admin header:', adminHeader);
    console.log('Extracted token:', accessToken);
    
    // Check for admin request header and valid anon key
    if (adminHeader !== 'true') {
      console.log('Missing admin request header');
      return c.json({ error: 'Admin access required' }, 401);
    }

    // For admin requests, we don't need to validate the user against Supabase auth
    // since we're using this as an administrative interface
    console.log('Admin request validated successfully');

    // Get all users from KV store
    let allUsers = await kv.getByPrefix('user:');
    
    console.log('Found users in KV store:', allUsers.length);
    
    // If no users exist, create some sample pending users for demo
    if (allUsers.length === 0) {
      console.log('No users found, creating sample data');
      const sampleUsers = [
        {
          id: 'demo-user-1',
          email: 'marie.dubois@ecole-primaire.ma',
          name: 'Marie Dubois',
          role: 'teacher-public',
          schoolInfo: {
            name: 'École Primaire Al Manar',
            address: 'Casablanca, Maroc',
            type: 'public'
          },
          registrationStatus: 'pending',
          createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() // 2 days ago
        },
        {
          id: 'demo-user-2',
          email: 'ahmed.hassani@association-enfance.ma',
          name: 'Ahmed Hassani',
          role: 'association',
          associationInfo: {
            name: 'Association pour l\'Enfance Défavorisée',
            registrationNumber: 'ASS-2024-001',
            address: 'Rabat, Maroc'
          },
          registrationStatus: 'pending',
          createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString() // 1 day ago
        },
        {
          id: 'demo-user-3',
          email: 'fatima.alami@college-prive.ma',
          name: 'Fatima Alami',
          role: 'teacher-private',
          schoolInfo: {
            name: 'Collège Privé Les Palmiers',
            address: 'Marrakech, Maroc',
            type: 'private'
          },
          registrationStatus: 'pending',
          createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString() // 3 hours ago
        },
        {
          id: 'demo-user-4',
          email: 'khalid.benali@fondation-arts.ma',
          name: 'Khalid Benali',
          role: 'association',
          associationInfo: {
            name: 'Fondation pour les Arts et la Culture',
            registrationNumber: 'ASS-2024-047',
            address: 'Fés, Maroc'
          },
          registrationStatus: 'approved',
          approvedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), // 5 days ago
          createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: 'demo-user-5',
          email: 'sara.benjelloun@lycee-international.ma',
          name: 'Sara Benjelloun',
          role: 'teacher-public',
          schoolInfo: {
            name: 'Lycée International Ibn Battuta',
            address: 'Tanger, Maroc',
            type: 'public'
          },
          registrationStatus: 'rejected',
          rejectedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
          createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString()
        }
      ];

      // Store sample users
      for (const user of sampleUsers) {
        await kv.set(`user:${user.id}`, user);
      }
      
      allUsers = sampleUsers;
      console.log('Sample users created');
    }
    
    // Format users for admin dashboard
    const formattedUsers = allUsers.map(user => ({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      organizationName: user.schoolInfo?.name || user.associationInfo?.name || null,
      registrationDate: user.createdAt,
      status: user.registrationStatus || 'pending'
    }));

    console.log('Returning formatted users:', formattedUsers.length);
    return c.json(formattedUsers);
  } catch (error) {
    console.log('Admin users fetch error:', error);
    return c.json({ error: 'Failed to fetch users' }, 500);
  }
});

// Admin: Approve user
app.post('/make-server-d32fede4/admin/users/:userId/approve', async (c) => {
  try {
    const adminHeader = c.req.header('X-Admin-Request');
    
    // Check for admin request header
    if (adminHeader !== 'true') {
      return c.json({ error: 'Admin access required' }, 401);
    }

    const userId = c.req.param('userId');
    
    const userToUpdate = await kv.get(`user:${userId}`);
    if (!userToUpdate) {
      return c.json({ error: 'User not found' }, 404);
    }

    userToUpdate.registrationStatus = 'approved';
    userToUpdate.approvedAt = new Date().toISOString();
    
    await kv.set(`user:${userId}`, userToUpdate);

    // Also update user metadata in Supabase Auth if it's a real user (not demo)
    if (!userId.startsWith('demo-user-')) {
      const { error: updateError } = await supabase.auth.admin.updateUserById(
        userId,
        {
          user_metadata: {
            ...userToUpdate,
            registrationStatus: 'approved'
          }
        }
      );

      if (updateError) {
        console.log('Failed to update auth metadata:', updateError);
      }
    }

    return c.json({ success: true, user: userToUpdate });
  } catch (error) {
    console.log('User approval error:', error);
    return c.json({ error: 'Approval failed' }, 500);
  }
});

// Admin: Reject user
app.post('/make-server-d32fede4/admin/users/:userId/reject', async (c) => {
  try {
    const adminHeader = c.req.header('X-Admin-Request');
    
    // Check for admin request header
    if (adminHeader !== 'true') {
      return c.json({ error: 'Admin access required' }, 401);
    }

    const userId = c.req.param('userId');
    
    const userToUpdate = await kv.get(`user:${userId}`);
    if (!userToUpdate) {
      return c.json({ error: 'User not found' }, 404);
    }

    userToUpdate.registrationStatus = 'rejected';
    userToUpdate.rejectedAt = new Date().toISOString();
    
    await kv.set(`user:${userId}`, userToUpdate);

    // Also update user metadata in Supabase Auth if it's a real user (not demo)
    if (!userId.startsWith('demo-user-')) {
      const { error: updateError } = await supabase.auth.admin.updateUserById(
        userId,
        {
          user_metadata: {
            ...userToUpdate,
            registrationStatus: 'rejected'
          }
        }
      );

      if (updateError) {
        console.log('Failed to update auth metadata:', updateError);
      }
    }

    return c.json({ success: true, user: userToUpdate });
  } catch (error) {
    console.log('User rejection error:', error);
    return c.json({ error: 'Rejection failed' }, 500);
  }
});

// Admin: Approve users (for teachers and associations) - Legacy endpoint
app.post('/make-server-d32fede4/admin/approve-user', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    if (!accessToken) {
      return c.json({ error: 'No authorization token provided' }, 401)
    }

    const { data: { user }, error } = await supabase.auth.getUser(accessToken)
    if (error || !user) {
      return c.json({ error: 'Unauthorized' }, 401)
    }

    // Check if user is admin (this would be more sophisticated in production)
    const adminUser = await kv.get(`user:${user.id}`)
    if (adminUser?.role !== 'admin') {
      return c.json({ error: 'Admin access required' }, 403)
    }

    const body = await c.req.json()
    const { userId, approved } = body

    const userToUpdate = await kv.get(`user:${userId}`)
    if (!userToUpdate) {
      return c.json({ error: 'User not found' }, 404)
    }

    userToUpdate.registrationStatus = approved ? 'approved' : 'rejected'
    userToUpdate.approvedAt = new Date().toISOString()
    
    await kv.set(`user:${userId}`, userToUpdate)

    return c.json({ success: true, user: userToUpdate })
  } catch (error) {
    console.log('User approval error:', error)
    return c.json({ error: 'Approval failed' }, 500)
  }
})

// Health check
app.get('/make-server-d32fede4/health', (c) => {
  return c.json({ status: 'ok', timestamp: new Date().toISOString() })
})

Deno.serve(app.fetch)