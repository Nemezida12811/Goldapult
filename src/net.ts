import {joinRoom, type JsonValue} from 'trystero'

export type MsgType = 'hello' | 'state' | 'act' | 'pos' | 'gold' | 'kick' | 'fall' | 'fx' | 'snow' | 'bot' | 'full'

export interface Net {
  selfId: string
  send(type: MsgType, data: unknown, target?: string): void
  leave(): void
}

export interface NetHandlers {
  onMessage(type: MsgType, data: any, from: string): void
  onJoin(id: string): void
  onLeave(id: string): void
  onError(text: string): void
}

const APP_ID = 'zoloti-katapulty-v5'

/**
 * Кімната через WebRTC. Публічні Nostr-релеї потрібні лише щоб браузери знайшли одне одного,
 * далі дані гри йдуть напряму між гравцями.
 */
export async function connect(code: string, h: NetHandlers): Promise<Net> {
  // Свої релеї (через кому) і TURN можна задати під час збірки, див. README
  const relays = (import.meta.env.VITE_RELAYS as string | undefined)?.split(',').filter(Boolean)
  const turnUrl = import.meta.env.VITE_TURN_URL as string | undefined
  const room = joinRoom(
    {
      appId: APP_ID,
      identity: 'none',
      ...(relays?.length ? {relayConfig: {urls: relays}} : {}),
      ...(turnUrl
        ? {turnConfig: [{urls: turnUrl, username: import.meta.env.VITE_TURN_USER, credential: import.meta.env.VITE_TURN_PASS}]}
        : {}),
    },
    code,
  )
  const chan = room.makeAction<JsonValue>('m')
  chan.onMessage((raw, {peerId}) => {
    if (Array.isArray(raw) && typeof raw[0] === 'string') h.onMessage(raw[0] as MsgType, raw[1], peerId)
  })
  room.onError(e => {
    console.warn('[p2p]', e.code, e.message)
    if (e.code === 'peer-connect-failed')
      h.onError('Не вдалося з’єднатися з одним із гравців напряму: заважає NAT або фаєрвол. Спробуйте іншу мережу чи роздачу з телефона.')
  })
  const {peerId: selfId} = await room.getSelf()
  room.onPeerJoin(({peerId}) => h.onJoin(peerId))
  room.onPeerLeave(({peerId}) => h.onLeave(peerId))
  return {
    selfId,
    send(type, data, target) {
      chan.send([type, data as JsonValue], target ? {target} : undefined).catch(() => {})
    },
    leave: () => void room.leave(),
  }
}

/** Гра наодинці: ті самі правила, просто без мережі. */
export const offline = (): Net => ({selfId: 'solo', send() {}, leave() {}})
