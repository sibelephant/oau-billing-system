import { type NextRequest, NextResponse } from "next/server"
import { registerUser } from "@/lib/auth"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password, first_name, last_name, phone, address } = body

    if (!email || !password || !first_name || !last_name) {
      return NextResponse.json({ error: "Email, password, first name, and last name are required" }, { status: 400 })
    }

    const result = await registerUser({
      email,
      password,
      first_name,
      last_name,
      phone,
      address,
    })

    if (!result) {
      return NextResponse.json({ error: "Registration failed" }, { status: 400 })
    }

    const response = NextResponse.json({
      message: "Registration successful",
      user: result.user,
    })

    // Set HTTP-only cookie
    response.cookies.set("auth-token", result.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60, // 7 days
    })

    return response
  } catch (error) {
    console.error("Registration API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
