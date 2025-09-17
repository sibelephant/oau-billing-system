// Authentication utilities and JWT handling
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import { sql } from "./database"
import type { User } from "./database"

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key-change-in-production"
const JWT_EXPIRES_IN = "7d"

export interface AuthUser {
  id: number
  email: string
  first_name: string
  last_name: string
  role: "user" | "admin"
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface RegisterData {
  email: string
  password: string
  first_name: string
  last_name: string
  phone?: string
  address?: string
}

// Hash password
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12)
}

// Verify password
export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword)
}

// Generate JWT token
export function generateToken(user: AuthUser): string {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN },
  )
}

// Verify JWT token
export function verifyToken(token: string): AuthUser | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any
    return {
      id: decoded.id,
      email: decoded.email,
      first_name: decoded.first_name || "",
      last_name: decoded.last_name || "",
      role: decoded.role,
    }
  } catch (error) {
    return null
  }
}

// Login user
export async function loginUser(credentials: LoginCredentials): Promise<{ user: AuthUser; token: string } | null> {
  try {
    const users = await sql`
      SELECT id, email, password_hash, first_name, last_name, role
      FROM users 
      WHERE email = ${credentials.email}
    `

    if (users.length === 0) {
      return null
    }

    const user = users[0] as User
    const isValidPassword = await verifyPassword(credentials.password, user.password_hash)

    if (!isValidPassword) {
      return null
    }

    const authUser: AuthUser = {
      id: user.id,
      email: user.email,
      first_name: user.first_name,
      last_name: user.last_name,
      role: user.role,
    }

    const token = generateToken(authUser)

    return { user: authUser, token }
  } catch (error) {
    console.error("Login error:", error)
    return null
  }
}

// Register user
export async function registerUser(userData: RegisterData): Promise<{ user: AuthUser; token: string } | null> {
  try {
    // Check if user already exists
    const existingUsers = await sql`
      SELECT id FROM users WHERE email = ${userData.email}
    `

    if (existingUsers.length > 0) {
      throw new Error("User already exists")
    }

    // Hash password
    const hashedPassword = await hashPassword(userData.password)

    // Insert new user
    const newUsers = await sql`
      INSERT INTO users (email, password_hash, first_name, last_name, phone, address, role)
      VALUES (${userData.email}, ${hashedPassword}, ${userData.first_name}, ${userData.last_name}, ${userData.phone || null}, ${userData.address || null}, 'user')
      RETURNING id, email, first_name, last_name, role
    `

    const user = newUsers[0] as User
    const authUser: AuthUser = {
      id: user.id,
      email: user.email,
      first_name: user.first_name,
      last_name: user.last_name,
      role: user.role,
    }

    const token = generateToken(authUser)

    return { user: authUser, token }
  } catch (error) {
    console.error("Registration error:", error)
    return null
  }
}

// Get user by ID
export async function getUserById(id: number): Promise<AuthUser | null> {
  try {
    const users = await sql`
      SELECT id, email, first_name, last_name, role
      FROM users 
      WHERE id = ${id}
    `

    if (users.length === 0) {
      return null
    }

    const user = users[0] as User
    return {
      id: user.id,
      email: user.email,
      first_name: user.first_name,
      last_name: user.last_name,
      role: user.role,
    }
  } catch (error) {
    console.error("Get user error:", error)
    return null
  }
}
