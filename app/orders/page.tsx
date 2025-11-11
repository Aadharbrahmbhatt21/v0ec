"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Package, Calendar, Truck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

interface Order {
  id: number
  total_price: number
  status: string
  created_at: string
  items_count: number
}

export default function OrdersPage() {
  const router = useRouter()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState("all")

  useEffect(() => {
    const checkAuthAndFetch = async () => {
      const token = localStorage.getItem("access_token")
      if (!token) {
        router.push("/login")
        return
      }

      try {
        const response = await fetch("https://v0ec-backend.onrender.com/api/orders", {
          headers: { Authorization: `Bearer ${token}` },
        })

        if (response.ok) {
          const data = await response.json()
          setOrders(data)
        }
      } catch (error) {
        console.error("Error fetching orders:", error)
      } finally {
        setLoading(false)
      }
    }

    checkAuthAndFetch()
  }, [router])

  const filteredOrders = filterStatus === "all" ? orders : orders.filter((order) => order.status === filterStatus)

  const statusStyles = {
    pending: "bg-yellow-50 text-yellow-700 border-yellow-200",
    processing: "bg-blue-50 text-blue-700 border-blue-200",
    shipped: "bg-purple-50 text-purple-700 border-purple-200",
    delivered: "bg-green-50 text-green-700 border-green-200",
  }

  const statusIcon = {
    pending: Package,
    processing: Package,
    shipped: Truck,
    delivered: Package,
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">My Orders</h1>
          <p className="text-muted-foreground">Track and manage your orders</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filter Tabs */}
        <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
          {["all", "pending", "processing", "shipped", "delivered"].map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap ${
                filterStatus === status
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-foreground hover:bg-muted/80"
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>

        {/* Orders List */}
        {loading ? (
          <div className="grid grid-cols-1 gap-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-32 bg-muted rounded-lg animate-pulse" />
            ))}
          </div>
        ) : filteredOrders.length === 0 ? (
          <Card className="p-12 text-center">
            <Package className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-2xl font-bold text-foreground mb-2">No orders found</h2>
            <p className="text-muted-foreground mb-6">
              {filterStatus === "all" ? "You haven't placed any orders yet" : `No ${filterStatus} orders`}
            </p>
            <Link href="/products">
              <Button>Start Shopping</Button>
            </Link>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {filteredOrders.map((order) => {
              const StatusIcon = statusIcon[order.status as keyof typeof statusIcon] || Package
              return (
                <Link key={order.id} href={`/orders/${order.id}`}>
                  <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
                      {/* Order ID & Status */}
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Order ID</p>
                        <p className="font-bold text-lg text-foreground">#{order.id}</p>
                        <span
                          className={`inline-block mt-2 px-3 py-1 text-sm font-medium rounded-full border ${
                            statusStyles[order.status as keyof typeof statusStyles] || statusStyles.pending
                          }`}
                        >
                          {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                        </span>
                      </div>

                      {/* Items & Date */}
                      <div className="hidden md:block">
                        <p className="text-sm text-muted-foreground mb-1">Items</p>
                        <p className="font-semibold text-foreground">
                          {order.items_count} item{order.items_count !== 1 ? "s" : ""}
                        </p>
                        <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {new Date(order.created_at).toLocaleDateString()}
                        </p>
                      </div>

                      {/* Total */}
                      <div className="hidden md:block">
                        <p className="text-sm text-muted-foreground mb-1">Total</p>
                        <p className="font-bold text-xl text-primary">${order.total_price.toFixed(2)}</p>
                      </div>

                      {/* Mobile Summary */}
                      <div className="md:hidden space-y-1">
                        <p className="text-sm">
                          <span className="text-muted-foreground">Items:</span> {order.items_count}
                        </p>
                        <p className="text-sm">
                          <span className="text-muted-foreground">Date:</span>{" "}
                          {new Date(order.created_at).toLocaleDateString()}
                        </p>
                        <p className="font-bold text-primary">${order.total_price.toFixed(2)}</p>
                      </div>

                      {/* View Button */}
                      <div className="text-right">
                        <Button variant="outline" size="sm">
                          View Details
                        </Button>
                      </div>
                    </div>
                  </Card>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
