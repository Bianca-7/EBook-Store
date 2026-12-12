import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import type { Product } from './products'

export interface CartItem extends Product {
  quantity: number
}

export const useCartStore = defineStore('cart', () => {
  const items = ref<CartItem[]>([])
  const couponCode = ref('')

  const availableCoupons = ref([
    { code: 'SAVE10', type: 'fixed', value: 10, minAmount: 50, description: '满50减10' },
    { code: 'SAVE20', type: 'percent', value: 0.2, minAmount: 100, description: '满100打8折' },
    { code: 'NEWUSER', type: 'fixed', value: 15, minAmount: 0, description: '新用户立减15' }
  ])

  const cartCount = computed(() => {
    return items.value.reduce((sum, item) => sum + item.quantity, 0)
  })

  const cartTotal = computed(() => {
    return items.value.reduce((sum, item) => sum + item.price * item.quantity, 0)
  })

  const isEmpty = computed(() => {
    return items.value.length === 0
  })

  const discountAmount = computed(() => {
    const coupon = availableCoupons.value.find(c => c.code === couponCode.value)
    if (!coupon) return 0
    if (cartTotal.value < coupon.minAmount) return 0
    if (coupon.type === 'fixed') return coupon.value
    if (coupon.type === 'percent') return cartTotal.value * coupon.value
    return 0
  })

  const finalTotal = computed(() => {
    const total = cartTotal.value - discountAmount.value
    return total > 0 ? total : 0
  })

  const addToCart = (product: Product, quantity: number = 1) => {
    const addQty = Math.max(1, quantity)
    const existingItem = items.value.find(item => item.id === product.id)

    if (existingItem) {
      existingItem.quantity = Math.min(existingItem.quantity + addQty, existingItem.stock)
    } else {
      items.value.push({
        ...product,
        quantity: addQty
      })
    }
  }

  const removeFromCart = (productId: number) => {
    const index = items.value.findIndex(item => item.id === productId)
    if (index > -1) {
      items.value.splice(index, 1)
    }
  }

  const updateQuantity = (productId: number, quantity: number) => {
    const item = items.value.find(i => i.id === productId)
    if (!item) return
    let realQty = quantity
    if (isNaN(realQty) || realQty < 1) realQty = 1
    if (!Number.isInteger(realQty)) realQty = Math.floor(realQty)
    realQty = Math.min(realQty, item.stock)
    item.quantity = realQty
  }

  const increaseQuantity = (productId: number) => {
    const item = items.value.find(i => i.id === productId)
    if (item && item.quantity < item.stock) {
      item.quantity++
    }
  }

  const decreaseQuantity = (productId: number) => {
    const item = items.value.find(i => i.id === productId)
    if (item && item.quantity > 1) {
      item.quantity--
    }
  }

  const clearCart = () => {
    items.value = []
    couponCode.value = '' 
  }

  const applyCoupon = (code: string) => {
    const coupon = availableCoupons.value.find(c => c.code === code)
    if (coupon) {
      couponCode.value = code
      return true
    }
    return false
  }

  const removeCoupon = () => {
    couponCode.value = ''
  }

  const savedCart = localStorage.getItem('cart-items')
  if (savedCart) {
    try {
      items.value = JSON.parse(savedCart)
    } catch (err) {
      console.error('购物车数据解析失败', err)
      items.value = []
    }
  }
  watch(
    items,
    (newVal) => {
      localStorage.setItem('cart-items', JSON.stringify(newVal))
    },
    { deep: true }
  )

  return {
    items,
    couponCode,
    availableCoupons,
    cartCount,
    cartTotal,
    isEmpty,
    discountAmount,
    finalTotal,
    addToCart,
    removeFromCart,
    updateQuantity,
    increaseQuantity,
    decreaseQuantity,
    clearCart,
    applyCoupon,
    removeCoupon
  }
})
