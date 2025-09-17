"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { CreditCard, Smartphone, Building2, Hash, Banknote } from "lucide-react"
import { formatNairaAmount } from "@/lib/payment-utils"

interface PaymentModalProps {
  isOpen: boolean
  onClose: () => void
  bill: {
    id: number
    amount: number
    bill_period_start: string
    bill_period_end: string
    meter_number: string
  }
  onPaymentSuccess: () => void
}

const paymentMethods = [
  {
    id: "card",
    name: "Debit/Credit Card",
    description: "Pay with your bank card",
    icon: CreditCard,
    popular: true,
  },
  {
    id: "bank_transfer",
    name: "Bank Transfer",
    description: "Transfer to our account",
    icon: Building2,
    popular: false,
  },
  {
    id: "ussd",
    name: "USSD Code",
    description: "Pay with USSD banking",
    icon: Hash,
    popular: true,
  },
  {
    id: "mobile_money",
    name: "Mobile Money",
    description: "Pay with mobile wallet",
    icon: Smartphone,
    popular: false,
  },
  {
    id: "pos",
    name: "POS Terminal",
    description: "Pay at any POS location",
    icon: Banknote,
    popular: false,
  },
]

export function PaymentModal({ isOpen, onClose, bill, onPaymentSuccess }: PaymentModalProps) {
  const [selectedMethod, setSelectedMethod] = useState("card")
  const [customerPhone, setCustomerPhone] = useState("")
  const [loading, setLoading] = useState(false)
  const [paymentStep, setPaymentStep] = useState<"select" | "processing" | "success" | "failed">("select")
  const [paymentDetails, setPaymentDetails] = useState<{
    transactionReference?: string
    paymentUrl?: string
    ussdCode?: string
  }>({})

  const handlePayment = async () => {
    setLoading(true)
    setPaymentStep("processing")

    try {
      const response = await fetch("/api/payments/initialize", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          billId: bill.id,
          amount: bill.amount,
          paymentMethod: selectedMethod,
          customerPhone,
        }),
      })

      const data = await response.json()

      if (response.ok) {
        setPaymentDetails({
          transactionReference: data.transactionReference,
          paymentUrl: data.paymentUrl,
          ussdCode: data.ussdCode,
        })

        // Simulate payment processing
        setTimeout(async () => {
          const verifyResponse = await fetch("/api/payments/verify", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              transactionReference: data.transactionReference,
            }),
          })

          const verifyData = await verifyResponse.json()

          if (verifyData.success) {
            setPaymentStep("success")
            onPaymentSuccess()
          } else {
            setPaymentStep("failed")
          }
        }, 3000)
      } else {
        setPaymentStep("failed")
      }
    } catch (error) {
      console.error("Payment error:", error)
      setPaymentStep("failed")
    } finally {
      setLoading(false)
    }
  }

  const resetModal = () => {
    setPaymentStep("select")
    setPaymentDetails({})
    setSelectedMethod("card")
    setCustomerPhone("")
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={resetModal}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Pay Electricity Bill</DialogTitle>
          <DialogDescription>
            Bill for {bill.meter_number} ({bill.bill_period_start} to {bill.bill_period_end})
          </DialogDescription>
        </DialogHeader>

        {paymentStep === "select" && (
          <div className="space-y-6">
            <div className="text-center p-4 bg-primary/10 rounded-lg">
              <p className="text-sm text-muted-foreground">Amount to Pay</p>
              <p className="text-2xl font-bold text-primary">{formatNairaAmount(bill.amount)}</p>
            </div>

            <div className="space-y-4">
              <Label>Select Payment Method</Label>
              <RadioGroup value={selectedMethod} onValueChange={setSelectedMethod}>
                {paymentMethods.map((method) => (
                  <div key={method.id} className="flex items-center space-x-3 p-3 rounded-lg border hover:bg-muted/50">
                    <RadioGroupItem value={method.id} id={method.id} />
                    <method.icon className="h-5 w-5 text-muted-foreground" />
                    <div className="flex-1">
                      <Label htmlFor={method.id} className="flex items-center gap-2">
                        {method.name}
                        {method.popular && <Badge variant="secondary">Popular</Badge>}
                      </Label>
                      <p className="text-xs text-muted-foreground">{method.description}</p>
                    </div>
                  </div>
                ))}
              </RadioGroup>
            </div>

            {(selectedMethod === "mobile_money" || selectedMethod === "ussd") && (
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  placeholder="Enter your phone number"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                />
              </div>
            )}

            <div className="flex gap-3">
              <Button variant="outline" onClick={onClose} className="flex-1 bg-transparent">
                Cancel
              </Button>
              <Button onClick={handlePayment} disabled={loading} className="flex-1 electricity-gradient text-white">
                {loading ? "Processing..." : "Pay Now"}
              </Button>
            </div>
          </div>
        )}

        {paymentStep === "processing" && (
          <div className="text-center py-8 space-y-4">
            <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full mx-auto" />
            <div>
              <h3 className="font-semibold">Processing Payment</h3>
              <p className="text-sm text-muted-foreground">Please wait while we process your payment...</p>
              {paymentDetails.ussdCode && (
                <div className="mt-4 p-3 bg-muted rounded-lg">
                  <p className="text-sm font-medium">Dial this USSD code:</p>
                  <p className="text-lg font-mono">{paymentDetails.ussdCode}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {paymentStep === "success" && (
          <div className="text-center py-8 space-y-4">
            <div className="h-16 w-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto">
              <div className="h-8 w-8 bg-green-500 rounded-full flex items-center justify-center">
                <span className="text-white text-sm">✓</span>
              </div>
            </div>
            <div>
              <h3 className="font-semibold text-green-600">Payment Successful!</h3>
              <p className="text-sm text-muted-foreground">Your electricity bill has been paid successfully.</p>
              {paymentDetails.transactionReference && (
                <p className="text-xs text-muted-foreground mt-2">Reference: {paymentDetails.transactionReference}</p>
              )}
            </div>
            <Button onClick={resetModal} className="electricity-gradient text-white">
              Done
            </Button>
          </div>
        )}

        {paymentStep === "failed" && (
          <div className="text-center py-8 space-y-4">
            <div className="h-16 w-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto">
              <div className="h-8 w-8 bg-red-500 rounded-full flex items-center justify-center">
                <span className="text-white text-sm">✗</span>
              </div>
            </div>
            <div>
              <h3 className="font-semibold text-red-600">Payment Failed</h3>
              <p className="text-sm text-muted-foreground">
                We couldn't process your payment. Please try again or contact support.
              </p>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={resetModal}>
                Close
              </Button>
              <Button onClick={() => setPaymentStep("select")} className="electricity-gradient text-white">
                Try Again
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
