import { supabase } from '../utils/supabase/client'
import { projectId, publicAnonKey } from '../utils/supabase/info'

export interface Spectacle {
  id: string
  title: string
  description: string
  age: string
  date: string
  time: string
  city: string
  venue: string
  image: string
  availableSeats: number
  totalSeats: number
  priceFamily?: number
  createdAt: string
}

export interface Ticket {
  id: string
  spectacleId: string
  spectacleTitle: string
  userId: string
  userName: string
  userRole: string
  date: string
  time: string
  venue: string
  city: string
  seatNumber?: string
  qrCode: string
  status: 'valid' | 'used' | 'expired'
  bookedAt: string
  partnerName?: string
  associationName?: string
  isGift?: boolean
}

class SpectaclesService {
  private baseUrl = `https://${projectId}.supabase.co/functions/v1/make-server-d32fede4`

  async getSpectacles(): Promise<{ success: boolean; spectacles?: Spectacle[]; error?: string }> {
    try {
      const response = await fetch(`${this.baseUrl}/spectacles`, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
        },
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch spectacles')
      }

      console.log('Spectacles fetched successfully:', data.spectacles.length, 'spectacles')
      return { success: true, spectacles: data.spectacles }
    } catch (error: any) {
      console.error('Spectacles fetch error:', error)
      return { success: false, error: error.message }
    }
  }

  async bookTickets(
    spectacleId: string, 
    numberOfTickets: number, 
    seatNumbers?: string[]
  ): Promise<{ success: boolean; tickets?: Ticket[]; error?: string }> {
    try {
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session?.access_token) {
        throw new Error('User not authenticated')
      }

      const response = await fetch(`${this.baseUrl}/tickets/book`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          spectacleId,
          numberOfTickets,
          seatNumbers,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Booking failed')
      }

      console.log('Tickets booked successfully:', data.tickets.length, 'tickets')
      return { success: true, tickets: data.tickets }
    } catch (error: any) {
      console.error('Booking error:', error)
      return { success: false, error: error.message }
    }
  }

  async getUserTickets(): Promise<{ success: boolean; tickets?: Ticket[]; error?: string }> {
    try {
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session?.access_token) {
        throw new Error('User not authenticated')
      }

      const response = await fetch(`${this.baseUrl}/tickets`, {
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
        },
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch tickets')
      }

      console.log('User tickets fetched successfully:', data.tickets.length, 'tickets')
      return { success: true, tickets: data.tickets }
    } catch (error: any) {
      console.error('Tickets fetch error:', error)
      return { success: false, error: error.message }
    }
  }

  async validateTicket(qrCode: string): Promise<{ success: boolean; ticket?: Ticket; error?: string }> {
    try {
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session?.access_token) {
        throw new Error('User not authenticated')
      }

      const response = await fetch(`${this.baseUrl}/tickets/validate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({ qrCode }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Validation failed')
      }

      return { success: true, ticket: data.ticket }
    } catch (error: any) {
      console.error('Ticket validation error:', error)
      return { success: false, error: error.message }
    }
  }

  // For family role - get available seats for a spectacle
  async getAvailableSeats(spectacleId: string): Promise<{ success: boolean; seats?: string[]; error?: string }> {
    try {
      // This would typically fetch seat layout and availability from the server
      // For now, we'll generate some mock available seats
      const allSeats = []
      for (let row = 1; row <= 10; row++) {
        for (let seat = 1; seat <= 10; seat++) {
          allSeats.push(`${String.fromCharCode(64 + row)}${seat.toString().padStart(2, '0')}`)
        }
      }
      
      // Randomly mark some seats as taken
      const availableSeats = allSeats.filter(() => Math.random() > 0.3)
      
      return { success: true, seats: availableSeats.slice(0, 50) }
    } catch (error: any) {
      console.error('Seats fetch error:', error)
      return { success: false, error: error.message }
    }
  }

  // For teachers - request quote for private schools
  async requestQuote(
    spectacleId: string, 
    numberOfStudents: number, 
    schoolInfo: any
  ): Promise<{ success: boolean; quoteId?: string; error?: string }> {
    try {
      const { data: { session } } = await supabase.auth.getSession()
      
      if (!session?.access_token) {
        throw new Error('User not authenticated')
      }

      // This would typically create a quote request in the system
      const quoteId = `QUOTE-${Date.now()}`
      
      console.log('Quote requested:', { spectacleId, numberOfStudents, schoolInfo, quoteId })
      
      return { success: true, quoteId }
    } catch (error: any) {
      console.error('Quote request error:', error)
      return { success: false, error: error.message }
    }
  }
}

export const spectaclesService = new SpectaclesService()
export default spectaclesService