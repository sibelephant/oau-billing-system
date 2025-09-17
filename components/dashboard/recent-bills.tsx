import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Eye } from "lucide-react"

const recentBills = [
  {
    id: 1,
    period: "January 2024",
    amount: "₦2,512.50",
    status: "paid",
    dueDate: "2024-02-15",
  },
  {
    id: 2,
    period: "February 2024",
    amount: "₦2,800.00",
    status: "pending",
    dueDate: "2024-03-15",
  },
  {
    id: 3,
    period: "March 2024",
    amount: "₦3,150.75",
    status: "overdue",
    dueDate: "2024-04-15",
  },
]

export function RecentBills() {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "paid":
        return "bg-green-500/20 text-green-400 border-green-500/30"
      case "pending":
        return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30"
      case "overdue":
        return "bg-red-500/20 text-red-400 border-red-500/30"
      default:
        return "bg-gray-500/20 text-gray-400 border-gray-500/30"
    }
  }

  return (
    <Card className="meter-card">
      <CardHeader>
        <CardTitle>Recent Bills</CardTitle>
        <CardDescription>Your latest electricity bills</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {recentBills.map((bill) => (
            <div key={bill.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
              <div className="flex-1">
                <p className="font-medium">{bill.period}</p>
                <p className="text-sm text-muted-foreground">Due: {bill.dueDate}</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="font-semibold">{bill.amount}</p>
                  <Badge className={getStatusColor(bill.status)}>{bill.status}</Badge>
                </div>
                <Button variant="ghost" size="sm">
                  <Eye className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
