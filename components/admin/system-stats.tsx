import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, Zap, FileText, DollarSign, TrendingUp, AlertTriangle } from "lucide-react"

const stats = [
  {
    title: "Total Users",
    value: "1,234",
    change: "+12%",
    changeType: "positive" as const,
    icon: Users,
  },
  {
    title: "Active Meters",
    value: "987",
    change: "+5%",
    changeType: "positive" as const,
    icon: Zap,
  },
  {
    title: "Monthly Bills",
    value: "₦2.4M",
    change: "+18%",
    changeType: "positive" as const,
    icon: FileText,
  },
  {
    title: "Revenue",
    value: "₦1.8M",
    change: "+22%",
    changeType: "positive" as const,
    icon: DollarSign,
  },
  {
    title: "Efficiency",
    value: "94.2%",
    change: "+2.1%",
    changeType: "positive" as const,
    icon: TrendingUp,
  },
  {
    title: "Alerts",
    value: "23",
    change: "-8%",
    changeType: "negative" as const,
    icon: AlertTriangle,
  },
]

export function SystemStats() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      {stats.map((stat) => (
        <Card key={stat.title} className="meter-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
            <stat.icon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stat.value}</div>
            <p className={`text-xs ${stat.changeType === "positive" ? "text-green-500" : "text-red-500"}`}>
              {stat.change} from last month
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
