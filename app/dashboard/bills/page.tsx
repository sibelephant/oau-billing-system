"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { FileText, Eye, CreditCard } from "lucide-react"
import { PaymentModal } from "@/components/payments/payment-modal"
import { formatNairaAmount } from "@/lib/payment-utils"

interface Bill {
  id: number
  amount: number
  status: string
  bill_period_start: string
  bill_period_end: string
  due_date: string
  meter_number: string
  units_consumed: number
  created_at: string
}

export default function BillsPage() {
  const [bills, setBills] = useState<Bill[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedBill, setSelectedBill] = useState<Bill | null>(null)
  const [paymentModalOpen, setPaymentModalOpen] = useState(false)

  useEffect(() => {
    fetchBills()
  }, [])

  const fetchBills = async () => {
    try {
      const response = await fetch("/api/bills")
      if (response.ok) {
        const data = await response.json()
        setBills(data.bills)
      }
    } catch (error) {
      console.error("Error fetching bills:", error)
    } finally {
      setLoading(false)
    }
  }

  const handlePayBill = (bill: Bill) => {
    setSelectedBill(bill)
    setPaymentModalOpen(true)
  }

  const handlePaymentSuccess = () => {
    fetchBills() // Refresh bills after successful payment
  }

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

  const totalOutstanding = bills
    .filter((b) => b.status === "pending" || b.status === "overdue")
    .reduce((sum, b) => sum + b.amount, 0)

  const overdueCount = bills.filter((b) => b.status === "overdue").length

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-muted rounded w-1/4 mb-2" />
          <div className="h-4 bg-muted rounded w-1/2" />
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Electricity Bills</h1>
        <p className="text-muted-foreground">View and pay your electricity bills</p>
      </div>

      {/* Bill Summary */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="meter-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Outstanding Amount</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatNairaAmount(totalOutstanding)}</div>
            <p className="text-xs text-muted-foreground">Unpaid bills</p>
          </CardContent>
        </Card>

        <Card className="meter-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overdue Bills</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overdueCount}</div>
            <p className="text-xs text-muted-foreground">Past due date</p>
          </CardContent>
        </Card>

        <Card className="meter-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Bills</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{bills.length}</div>
            <p className="text-xs text-muted-foreground">All time</p>
          </CardContent>
        </Card>
      </div>

      {/* Bills Table */}
      <Card className="meter-card">
        <CardHeader>
          <CardTitle>Your Bills</CardTitle>
          <CardDescription>Manage your electricity bills and payments</CardDescription>
        </CardHeader>
        <CardContent>
          {bills.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No bills yet</h3>
              <p className="text-muted-foreground">Your electricity bills will appear here once generated.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Bill Period</TableHead>
                  <TableHead>Meter</TableHead>
                  <TableHead>Usage</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bills.map((bill) => (
                  <TableRow key={bill.id}>
                    <TableCell>
                      {bill.bill_period_start} to {bill.bill_period_end}
                    </TableCell>
                    <TableCell>{bill.meter_number}</TableCell>
                    <TableCell>{bill.units_consumed} kWh</TableCell>
                    <TableCell className="font-medium">{formatNairaAmount(bill.amount)}</TableCell>
                    <TableCell>{bill.due_date}</TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(bill.status)}>{bill.status}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm">
                          <Eye className="h-4 w-4" />
                        </Button>
                        {(bill.status === "pending" || bill.status === "overdue") && (
                          <Button
                            size="sm"
                            className="electricity-gradient text-white"
                            onClick={() => handlePayBill(bill)}
                          >
                            <CreditCard className="h-4 w-4 mr-1" />
                            Pay
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Payment Modal */}
      {selectedBill && (
        <PaymentModal
          isOpen={paymentModalOpen}
          onClose={() => setPaymentModalOpen(false)}
          bill={selectedBill}
          onPaymentSuccess={handlePaymentSuccess}
        />
      )}
    </div>
  )
}
