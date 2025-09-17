import { StatsCard } from "@/components/dashboard/stats-card"
import { ConsumptionChart } from "@/components/dashboard/consumption-chart"
import { RecentBills } from "@/components/dashboard/recent-bills"
import { Zap, FileText, CreditCard, TrendingUp } from "lucide-react"

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Welcome back!</h1>
        <p className="text-muted-foreground">Here's your electricity usage overview</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Current Usage"
          value="380 kWh"
          description="This month"
          icon={Zap}
          trend={{ value: 12, isPositive: false }}
        />
        <StatsCard title="Outstanding Bills" value="₦2,800" description="1 pending bill" icon={FileText} />
        <StatsCard
          title="Total Paid"
          value="₦15,250"
          description="Last 6 months"
          icon={CreditCard}
          trend={{ value: 8, isPositive: true }}
        />
        <StatsCard
          title="Efficiency Score"
          value="85%"
          description="AI prediction accuracy"
          icon={TrendingUp}
          trend={{ value: 3, isPositive: true }}
        />
      </div>

      {/* Charts and Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        <ConsumptionChart />
        <RecentBills />
      </div>
    </div>
  )
}
