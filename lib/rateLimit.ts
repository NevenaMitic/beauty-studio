// lib/rateLimit.ts
import { Ratelimit } from "@upstash/ratelimit"
import { Redis } from "@upstash/redis"
import { NextResponse } from "next/server"

// Koliko zahteva sme jedna IP adresa u kom periodu
const LIMITS = {
  booking: { requests: 10, window: "1 h" }, // zakazivanje termina
  manage: { requests: 30, window: "10 m" }, // otvaranje i otkazivanje preko linka
  changeRequest: { requests: 3, window: "1 h" }, // zahtev za promenu termina (šalje mejl salonu)
  availability: { requests: 60, window: "1 m" }, // kalendar zauzetih termina
} as const

type Kind = keyof typeof LIMITS

const configured = Boolean(
  process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
)

const limiters: Partial<Record<Kind, Ratelimit>> = {}

function getLimiter(kind: Kind) {
  if (!configured) return null

  if (!limiters[kind]) {
    const { requests, window } = LIMITS[kind]
    limiters[kind] = new Ratelimit({
      redis: Redis.fromEnv(),
      limiter: Ratelimit.slidingWindow(requests, window),
      prefix: `leyluna:${kind}`,
      timeout: 1500, // ako Upstash ne odgovori na vreme, zahtev se propušta
    })
  }
  return limiters[kind]!
}

function clientIp(req: Request) {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    req.headers.get("x-real-ip") ||
    "unknown"
  )
}

// Vraća odgovor 429 ako je limit prekoračen, inače null
export async function rateLimit(
  req: Request,
  kind: Kind
): Promise<NextResponse | null> {
  const limiter = getLimiter(kind)
  if (!limiter) return null // Upstash nije podešen (npr. lokalno)

  try {
    const { success, reset } = await limiter.limit(clientIp(req))
    if (success) return null

    const retryAfter = Math.max(1, Math.ceil((reset - Date.now()) / 1000))
    return NextResponse.json(
      { error: "Previše zahteva. Pokušajte ponovo malo kasnije." },
      { status: 429, headers: { "Retry-After": String(retryAfter) } }
    )
  } catch (err) {
    // kvar u Upstash-u ne sme da onemogući zakazivanje
    console.error("RATE LIMIT ERROR:", err)
    return null
  }
}