import type { User } from '@/models/User'

// Freundschaft oder offene Freundschaftsanfrage. "user" ist immer die andere Person.
export interface Friendship {
  id: number
  user: User
  isAccepted: boolean
  incoming: boolean // true = die andere Person hat die Anfrage geschickt
  isRead: boolean
  createdAt: Date
}

// Anfrage, einen Termin eines Freundes zu verschieben
export interface ChangeRequest {
  id: number
  appointmentId: number
  appointmentTitle: string
  oldStartTime: Date
  oldEndTime: Date
  newStartTime: Date
  newEndTime: Date
  requester: User // möchte verschieben
  owner: User // dem gehört der Termin
  status: 'pending' | 'accepted' | 'declined'
  isRead: boolean
  createdAt: Date
  decidedAt: Date | null
}

// Posteingang des eingeloggten Users
export interface Inbox {
  friendRequests: Friendship[] // Freundschaftsanfragen an mich
  changeRequests: ChangeRequest[] // Anfragen, meine Termine zu verschieben
  decisions: ChangeRequest[] // Antworten auf meine eigenen Verschiebe-Anfragen
}
