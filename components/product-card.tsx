"use client"

import Link from "next/link"
import { ShoppingCart, Heart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { useState } from "react"

export default function ProductCard({ product }) {
  const [isWishlisted, setIsWishlisted] = useState(false)

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow h-full flex flex-col">
      <Link href={`/product/${product.id}`}>
        <div className="relative bg-muted h-48 overflow-hidden group">
          <img
            src={product.image_url || "/placeholder.svg?height=200&width=200&query=product"}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <button
            onClick={() => setIsWishlisted(!isWishlisted)}
            className="absolute top-3 right-3 p-2 bg-background rounded-full shadow-md hover:bg-primary hover:text-primary-foreground transition-colors"
          >
            <Heart className={`w-4 h-4 ${isWishlisted ? "fill-current" : ""}`} />
          </button>
        </div>
      </Link>

      <CardContent className="pt-4 flex-1">
        <Link href={`/product/${product.id}`}>
          <h3 className="font-semibold text-foreground line-clamp-2 hover:text-primary transition-colors">
            {product.name}
          </h3>
        </Link>
        {product.category && <p className="text-xs text-muted-foreground mt-1">{product.category}</p>}
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-xl font-bold text-primary">${product.price.toFixed(2)}</span>
        </div>
      </CardContent>

      <CardFooter className="pt-0">
        <Button className="w-full" size="sm" disabled={product.stock === 0}>
          <ShoppingCart className="w-4 h-4 mr-2" />
          {product.stock === 0 ? "Out of Stock" : "Add to Cart"}
        </Button>
      </CardFooter>
    </Card>
  )
}
