"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Package, Truck, CheckCircle, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

interface OrderItem {
  product_id: number
  product_name: string
  quantity: number
  price: number
}

interface Order {
  id: number
  user_id: number
  total_price: number
  status: string
  created_at: string
  items: OrderItem[]
}

export default function OrderDetailPage() {
  const params = useParams()
  const router = useRouter()
  const orderId = params.id
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchOrder = async () => {
      const token = localStorage.getItem("access_token")
      if (!token) {
        router.push("/login")
        return
      }

      try {
        const response = await fetch(`https://v0ec-backend.onrender.com/api/orders/${orderId}`, {
          headers: { Authorization: `Bearer ${token}` },
        })

        if (response.ok) {
          const data = await response.json()
          setOrder(data)
        }
      } catch (error) {
        console.error("Error fetching order:", error)
      } finally {
        setLoading(false)
      }
    }

    if (orderId) {
      fetchOrder()
    }
  }, [orderId, router])

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse">
          <div className="w-96 h-64 bg-muted rounded-lg" />
        </div>
      </div>
    )
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center">
        <p className="text-muted-foreground mb-4">Order not found</p>
        <Link href="/orders">
          <Button>Back to Orders</Button>
        </Link>
      </div>
    )
  }

  const statusSteps = ["pending", "processing", "shipped", "delivered"]
  const currentStep = statusSteps.indexOf(order.status)

  const stepIcons = {
    pending: Clock,
    processing: Package,
    shipped: Truck,
    delivered: CheckCircle,
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Link href="/orders" className="flex items-center gap-2 text-primary hover:underline mb-4">
            <ArrowLeft className="w-4 h-4" />
            Back to Orders
          </Link>
          <h1 className="text-3xl font-bold text-foreground">Order #{order.id}</h1>
          <p className="text-muted-foreground">
            Placed on{" "}
            {new Date(order.created_at).toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Order Status Timeline */}
        <Card className="p-8 mb-8">
          <h2 className="text-xl font-bold text-foreground mb-8">Order Status</h2>
          <div className="flex justify-between items-center">
            {statusSteps.map((step, index) => {
              const StepIcon = stepIcons[step as keyof typeof stepIcons]
              const isCompleted = index <= currentStep
              const isCurrent = index === currentStep

              return (
                <div key={step} className="flex flex-col items-center flex-1">
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center mb-3 transition-all ${
                      isCompleted ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                    } ${isCurrent ? "ring-2 ring-primary" : ""}`}
                  >
                    <StepIcon className="w-6 h-6" />
                  </div>
                  <p
                    className={`text-sm font-medium text-center capitalize ${
                      isCompleted ? "text-foreground" : "text-muted-foreground"
                    }`}
                  >
                    {step}
                  </p>

                  {index < statusSteps.length - 1 && (
                    <div
                      className={`absolute left-0 right-0 h-1 -z-10 ${
                        isCompleted && index < currentStep ? "bg-primary" : "bg-muted"
                      }`}
                      style={{
                        width: "100%",
                        marginLeft: "calc(50% + 1.5rem)",
                        marginRight: "calc(-50%)",
                      }}
                    />
                  )}
                </div>
              )
            })}
          </div>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Order Information */}
          <Card className="p-6 md:col-span-2">
            <h2 className="text-xl font-bold text-foreground mb-6">Order Items</h2>
            <div className="space-y-4">
              {order.items.map((item) => (
                <div
                  key={item.product_id}
                  className="flex items-center justify-between p-4 border border-border rounded-lg"
                >
                  <div>
                    <p className="font-semibold text-foreground">{item.product_name}</p>
                    <p className="text-sm text-muted-foreground">Quantity: {item.quantity}</p>
                  </div>
                  <p className="font-bold text-foreground">${(item.price * item.quantity).toFixed(2)}</p>
                </div>
              ))}
            </div>
          </Card>

          {/* Order Summary */}
          <Card className="p-6">
            <h2 className="text-xl font-bold text-foreground mb-6">Order Summary</h2>
            <div className="space-y-4">
              <div className="flex justify-between text-foreground">
                <span>Subtotal</span>
                <span>${(order.total_price * 0.909).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-foreground">
                <span>Tax (10%)</span>
                <span>${(order.total_price * 0.091).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-foreground">
                <span>Shipping</span>
                <span>Free</span>
              </div>
              <div className="border-t border-border pt-4 flex justify-between text-lg font-bold text-foreground">
                <span>Total</span>
                <span className="text-primary">${order.total_price.toFixed(2)}</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Actions */}
        <div className="flex gap-4">
          <Link href="/products" className="flex-1">
            <Button variant="outline" className="w-full bg-transparent">
              Continue Shopping
            </Button>
          </Link>
          <Link href="/orders" className="flex-1">
            <Button className="w-full">Back to Orders</Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
