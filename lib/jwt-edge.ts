import { jwtVerify, type JWTPayload } from "jose"

const DEFAULT_SECRET = "your-secret-key-change-in-production"

export interface EdgeAuthUser {
  id: number
  email: string
  role: "user" | "admin"
}

export async function verifyTokenEdge(token: string): Promise<EdgeAuthUser | null> {
  try {
    const secretString = process.env.JWT_SECRET || DEFAULT_SECRET
    const secret = new TextEncoder().encode(secretString)
    const { payload } = await jwtVerify(token, secret)
    const typed = payload as JWTPayload & { id?: number; email?: string; role?: "user" | "admin" }
    if (!typed || typeof typed.id !== "number" || typeof typed.email !== "string" || (typed.role !== "user" && typed.role !== "admin")) {
      return null
    }
    return { id: typed.id, email: typed.email, role: typed.role }
  } catch {
    return null
  }
} 