// Database connection and query utilities
import { neon } from "@neondatabase/serverless"

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL environment variable is required")
}

const sql = neon(process.env.DATABASE_URL)

export { sql }

// Database types
export interface User {
  id: number
  email: string
  password_hash: string
  first_name: string
  last_name: string
  phone?: string
  address?: string
  role: "user" | "admin"
  created_at: Date
  updated_at: Date
}

export interface Meter {
  id: number
  meter_number: string
  user_id: number
  location?: string
  meter_type: string
  status: "active" | "inactive" | "maintenance"
  installation_date?: Date
  created_at: Date
}

export interface Reading {
  id: number
  meter_id: number
  reading_value: number
  reading_date: Date
  reading_type: "automatic" | "manual"
  created_at: Date
}

export interface Bill {
  id: number
  user_id: number
  meter_id: number
  bill_period_start: Date
  bill_period_end: Date
  previous_reading?: number
  current_reading?: number
  units_consumed?: number
  rate_per_unit: number
  amount: number
  status: "pending" | "paid" | "overdue" | "cancelled"
  due_date?: Date
  created_at: Date
  updated_at: Date
}

export interface Payment {
  id: number
  bill_id: number
  user_id: number
  amount: number
  payment_method?: string
  transaction_reference?: string
  payment_status: "pending" | "completed" | "failed" | "refunded"
  payment_date: Date
  created_at: Date
}

export interface ConsumptionPrediction {
  id: number
  meter_id: number
  predicted_consumption?: number
  prediction_date?: Date
  actual_consumption?: number
  accuracy_score?: number
  model_version?: string
  created_at: Date
}
