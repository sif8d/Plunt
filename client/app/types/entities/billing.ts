export type PlanName = "Plus" | "Pro"

export type Plan = {
  name: PlanName
  description: string
  price: string
  period: string
  features: string[]
  featured: boolean
}
