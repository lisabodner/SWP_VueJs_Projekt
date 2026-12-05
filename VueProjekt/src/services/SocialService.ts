import { computed, reactive } from 'vue'
import { APIService, API_BASE_URL } from '@/services/APIService'
import { UserContext } from '@/services/UserContext'
import { toUser, type UserApiResponse } from '@/services/UserService'
import type { ChangeRequest, Friendship, Inbox } from '@/models/Social'
import { formatLocalDateTime } from '@/utils/date'

const FRIENDS_ENDPOINT = `${API_BASE_URL}/friends`
const CHANGE_REQUESTS_ENDPOINT = `${API_BASE_URL}/change-requests`
const INBOX_ENDPOINT = `${API_BASE_URL}/inbox`
const REFRESH_INTERVAL_MS = 30_000 // so oft wird nach neuen Anfragen geschaut

// ===== So schickt das Backend die Daten =====

type FriendshipApi = {
  id: number
  user: UserApiResponse
  isAccepted: boolean
  incoming: boolean
  isRead: boolean
  createdAt: string
}

type ChangeRequestApi = {
  id: number
  appointmentId: number
  appointmentTitle: string
  oldStartTime: string
  oldEndTime: string
  newStartTime: string
  newEndTime: string
  requester: UserApiResponse
  owner: UserApiResponse
  status: ChangeRequest['status']
  isRead: boolean
  createdAt: string
  decidedAt: string | null
}

type InboxApi = {
  friendRequests: FriendshipApi[]
  changeRequests: ChangeRequestApi[]
  decisions: ChangeRequestApi[]
}

function toFriendship(api: FriendshipApi): Friendship {
  return { ...api, user: toUser(api.user), createdAt: new Date(api.createdAt) }
}

function toChangeRequest(api: ChangeRequestApi): ChangeRequest {
  return {
    ...api,
    oldStartTime: new Date(api.oldStartTime),
    oldEndTime: new Date(api.oldEndTime),
    newStartTime: new Date(api.newStartTime),
    newEndTime: new Date(api.newEndTime),
    requester: toUser(api.requester),
    owner: toUser(api.owner),
    createdAt: new Date(api.createdAt),
    decidedAt: api.decidedAt ? new Date(api.decidedAt) : null,
  }
}

function emptyInbox(): Inbox {
  return { friendRequests: [], changeRequests: [], decisions: [] }
}

// ===== Gemeinsamer Zustand (Startseite, Freunde, Posteingang und Menü lesen daraus) =====

const state = reactive({
  friendships: [] as Friendship[],
  inbox: emptyInbox(),
})

export const friends = computed(() => state.friendships.filter((f) => f.isAccepted))
export const incomingFriendRequests = computed(() =>
  state.friendships.filter((f) => !f.isAccepted && f.incoming),
)
export const outgoingFriendRequests = computed(() =>
  state.friendships.filter((f) => !f.isAccepted && !f.incoming),
)
export const inbox = computed(() => state.inbox)
export const unreadCount = computed(
  () =>
    [...state.inbox.friendRequests, ...state.inbox.changeRequests, ...state.inbox.decisions].filter(
      (entry) => !entry.isRead,
    ).length,
)

let refreshTimer: number | undefined

function requireUserId(): number {
  const userId = UserContext.userId
  if (userId === null) {
    throw new Error('Kein Benutzer eingeloggt.')
  }
  return userId
}

export class SocialService {
  // ===== Laden =====

  // lädt Freunde und Posteingang neu
  static async refresh(): Promise<void> {
    const userId = requireUserId()
    const [friendships, inbox] = await Promise.all([
      APIService.get<FriendshipApi[]>(`${FRIENDS_ENDPOINT}/${userId}`),
      APIService.get<InboxApi>(`${INBOX_ENDPOINT}/${userId}`),
    ])
    state.friendships = friendships.map(toFriendship)
    state.inbox = {
      friendRequests: inbox.friendRequests.map(toFriendship),
      changeRequests: inbox.changeRequests.map(toChangeRequest),
      decisions: inbox.decisions.map(toChangeRequest),
    }
  }

  // nach dem Login: sofort laden und dann regelmäßig nach neuen Anfragen schauen
  static start(): void {
    SocialService.stop()
    const refreshQuietly = () => SocialService.refresh().catch((e) => console.error(e))
    void refreshQuietly()
    refreshTimer = window.setInterval(refreshQuietly, REFRESH_INTERVAL_MS)
  }

  // beim Logout
  static stop(): void {
    window.clearInterval(refreshTimer)
    state.friendships = []
    state.inbox = emptyInbox()
  }

  // ===== Freunde =====

  static async sendFriendRequest(addresseeId: number): Promise<void> {
    await APIService.post(`${FRIENDS_ENDPOINT}/${requireUserId()}`, { addresseeId })
    await SocialService.refresh()
  }

  static async acceptFriendRequest(friendshipId: number): Promise<void> {
    await APIService.post(`${FRIENDS_ENDPOINT}/${requireUserId()}/${friendshipId}/accept`, {})
    await SocialService.refresh()
  }

  // Anfrage ablehnen/zurückziehen oder Freundschaft beenden
  static async removeFriendship(friendshipId: number): Promise<void> {
    await APIService.delete(`${FRIENDS_ENDPOINT}/${requireUserId()}/${friendshipId}`)
    await SocialService.refresh()
  }

  // ===== Termine von Freunden verschieben =====

  static async requestAppointmentChange(
    appointmentId: number,
    newStartTime: Date,
    newEndTime: Date,
  ): Promise<void> {
    await APIService.post(`${CHANGE_REQUESTS_ENDPOINT}/${requireUserId()}`, {
      appointmentId,
      newStartTime: formatLocalDateTime(newStartTime),
      newEndTime: formatLocalDateTime(newEndTime),
    })
  }

  // eigene offene Anfragen (werden im gemeinsamen Kalender als Vorschau angezeigt)
  static async getOutgoingChangeRequests(): Promise<ChangeRequest[]> {
    const response = await APIService.get<ChangeRequestApi[]>(
      `${CHANGE_REQUESTS_ENDPOINT}/${requireUserId()}/outgoing`,
    )
    return response.map(toChangeRequest)
  }

  static async decideChangeRequest(requestId: number, accept: boolean): Promise<void> {
    const action = accept ? 'accept' : 'decline'
    await APIService.post(
      `${CHANGE_REQUESTS_ENDPOINT}/${requireUserId()}/${requestId}/${action}`,
      {},
    )
    await SocialService.refresh()
    if (accept) {
      // eigener Termin wurde verschoben
      await UserContext.reload()
    }
  }

  // ===== Posteingang =====

  static async markInboxAsRead(): Promise<void> {
    await APIService.post(`${INBOX_ENDPOINT}/${requireUserId()}/read`, {})
    await SocialService.refresh()
  }
}
