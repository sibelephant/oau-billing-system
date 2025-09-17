// Client-safe payment utility functions
export function formatNairaAmount(amount: number): string {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
  }).format(amount)
}

export function getPaymentMethodName(method: string): string {
  const methods: Record<string, string> = {
    bank_transfer: "Bank Transfer",
    card: "Debit/Credit Card",
    ussd: "USSD Code",
    mobile_money: "Mobile Money",
    pos: "POS Terminal",
  }
  return methods[method] || method
}

export function getPaymentStatusColor(status: string): string {
  switch (status) {
    case "completed":
      return "bg-green-500/20 text-green-400 border-green-500/30"
    case "pending":
      return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30"
    case "failed":
      return "bg-red-500/20 text-red-400 border-red-500/30"
    case "refunded":
      return "bg-blue-500/20 text-blue-400 border-blue-500/30"
    default:
      return "bg-gray-500/20 text-gray-400 border-gray-500/30"
  }
}
