"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

const data = [
  { month: "Jan", consumption: 245, predicted: 250 },
  { month: "Feb", consumption: 280, predicted: 275 },
  { month: "Mar", consumption: 320, predicted: 315 },
  { month: "Apr", consumption: 290, predicted: 295 },
  { month: "May", consumption: 350, predicted: 345 },
  { month: "Jun", consumption: 380, predicted: 375 },
]

export function ConsumptionChart() {
  return (
    <Card className="consumption-chart">
      <CardHeader>
        <CardTitle>Electricity Consumption</CardTitle>
        <CardDescription>Monthly usage vs AI predictions</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.25 0 0)" />
            <XAxis dataKey="month" stroke="oklch(0.7 0 0)" fontSize={12} />
            <YAxis stroke="oklch(0.7 0 0)" fontSize={12} />
            <Tooltip
              contentStyle={{
                backgroundColor: "oklch(0.12 0 0)",
                border: "1px solid oklch(0.25 0 0)",
                borderRadius: "8px",
                color: "oklch(0.98 0 0)",
              }}
            />
            <Line
              type="monotone"
              dataKey="consumption"
              stroke="oklch(0.65 0.25 280)"
              strokeWidth={3}
              dot={{ fill: "oklch(0.65 0.25 280)", strokeWidth: 2, r: 4 }}
              name="Actual Usage (kWh)"
            />
            <Line
              type="monotone"
              dataKey="predicted"
              stroke="oklch(0.7 0 0)"
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={{ fill: "oklch(0.7 0 0)", strokeWidth: 2, r: 3 }}
              name="AI Prediction (kWh)"
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
