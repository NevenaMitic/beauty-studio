import { randomBytes, createHash } from "crypto"

// token ide klijentu u link, u bazi se čuva samo hash
export function createManageToken() {
  const token = randomBytes(32).toString("base64url") // 43 karaktera
  return { token, hash: hashToken(token) }
}

export function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex")
}