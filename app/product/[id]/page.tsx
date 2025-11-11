"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import { ShoppingCart, Heart, Share2, ChevronLeft, Star } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

export default function ProductDetailPage() {
  const params = useParams()
  const productId = params.id
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [quantity, setQuantity] = useState(1)
  const [isWishlisted, setIsWishlisted] = useState(false)
  const [cart, setCart] = useState(() => {
    if (typeof window !== "undefined") {
      return JSON.parse(localStorage.getItem("cart") || "[]")
    }
    return []
  })

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await fetch(`https://v0ec-backend.onrender.com/api/products/${productId}`)
        if (response.ok) {
          const data = await response.json()
          setProduct(data)
        }
      } catch (error) {
        console.error("Error fetching product:", error)
      } finally {
        setLoading(false)
      }
    }

    if (productId) {
      fetchProduct()
    }
  }, [productId])

  const handleAddToCart = () => {
    const newCart = [...cart]
    const existingItem = newCart.find((item) => item.id === product.id)

    if (existingItem) {
      existingItem.quantity += quantity
    } else {
      newCart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        quantity: quantity,
        image_url: product.image_url,
      })
    }

    setCart(newCart)
    localStorage.setItem("cart", JSON.stringify(newCart))
    alert("Added to cart!")
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse">
          <div className="w-96 h-96 bg-muted rounded-lg" />
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center">
        <p className="text-muted-foreground mb-4">Product not found</p>
        <Link href="/products">
          <Button>Back to Products</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Breadcrumb */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <Link href="/products" className="flex items-center gap-2 text-primary hover:underline mb-6">
          <ChevronLeft className="w-4 h-4" />
          Back to Products
        </Link>
      </div>

      {/* Product Details */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
          {/* Product Image */}
          <div className="flex items-center justify-center bg-card rounded-lg p-8 h-96 md:h-auto">
            <img
              src={product.image_url || "/placeholder.svg?height=500&width=500&query=product-detail"}
              alt={product.name}
              className="max-h-96 max-w-96 object-contain"
            />
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            {product.category && <p className="text-sm font-medium text-primary">{product.category}</p>}

            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">{product.name}</h1>
              <div className="flex items-center gap-2">
                <div className="flex gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <span className="text-sm text-muted-foreground">(128 reviews)</span>
              </div>
            </div>

            {/* Price */}
            <div className="space-y-2">
              <p className="text-4xl font-bold text-foreground">${product.price.toFixed(2)}</p>
              <p className="text-sm text-muted-foreground">
                Stock:{" "}
                <span className={product.stock > 0 ? "text-green-600" : "text-red-600"}>
                  {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
                </span>
              </p>
            </div>

            {/* Description */}
            {product.description && (
              <div className="space-y-2">
                <h3 className="font-semibold text-foreground">Description</h3>
                <p className="text-muted-foreground">{product.description}</p>
              </div>
            )}

            {/* Quantity & Add to Cart */}
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <label className="text-sm font-medium text-foreground">Quantity:</label>
                <div className="flex items-center border border-border rounded-lg">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-3 py-2 text-foreground hover:bg-muted"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, Number.parseInt(e.target.value) || 1))}
                    className="w-16 text-center bg-background text-foreground border-l border-r border-border py-2 focus:outline-none"
                    min="1"
                    max={product.stock}
                  />
                  <button
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    className="px-3 py-2 text-foreground hover:bg-muted"
                  >
                    +
                  </button>
                </div>
              </div>

              <Button size="lg" className="w-full" onClick={handleAddToCart} disabled={product.stock === 0}>
                <ShoppingCart className="w-5 h-5 mr-2" />
                {product.stock === 0 ? "Out of Stock" : "Add to Cart"}
              </Button>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4 border-t border-border">
              <button
                onClick={() => setIsWishlisted(!isWishlisted)}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 border border-border rounded-lg hover:bg-muted transition-colors"
              >
                <Heart className={`w-5 h-5 ${isWishlisted ? "fill-current text-red-500" : ""}`} />
                <span className="text-sm font-medium">Wishlist</span>
              </button>
              <button className="flex-1 flex items-center justify-center gap-2 px-4 py-3 border border-border rounded-lg hover:bg-muted transition-colors">
                <Share2 className="w-5 h-5" />
                <span className="text-sm font-medium">Share</span>
              </button>
            </div>
          </div>
        </div>

        {/* Additional Info */}
        <Card className="mt-12 p-8">
          <h3 className="text-xl font-semibold text-foreground mb-6">Shipping & Returns</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h4 className="font-medium text-foreground mb-2">Free Shipping</h4>
              <p className="text-sm text-muted-foreground">On orders over $50. Free returns within 30 days.</p>
            </div>
            <div>
              <h4 className="font-medium text-foreground mb-2">Quality Guaranteed</h4>
              <p className="text-sm text-muted-foreground">All products are carefully inspected before shipping.</p>
            </div>
            <div>
              <h4 className="font-medium text-foreground mb-2">Secure Checkout</h4>
              <p className="text-sm text-muted-foreground">Your payment information is safe and secure.</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
