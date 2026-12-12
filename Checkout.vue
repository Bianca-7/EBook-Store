<template>
  <div class="checkout">
    <h2 class="page-title">订单结算</h2>
    <!-- 购物车为空的情况 -->
    <div v-if="cartStore.isEmpty" class="empty-tip">
      <p>购物车暂无商品，无法结算</p>
      <router-link to="/cart" class="back-cart-btn">去购物车</router-link>
    </div>
    <div v-else class="checkout-container">
      <!-- 收货表单区域 -->
      <div class="form-wrapper">
        <h3>收货信息</h3>
        <div class="form-item">
          <label>收货人姓名 <span class="required">*</span></label>
          <input v-model="orderForm.receiverName" type="text" placeholder="请输入姓名" />
          <span v-if="errors.receiverName" class="error">{{ errors.receiverName }}</span>
        </div>
        <div class="form-item">
          <label>手机号码 <span class="required">*</span></label>
          <input v-model="orderForm.phone" type="text" placeholder="请输入11位手机号" />
          <span v-if="errors.phone" class="error">{{ errors.phone }}</span>
        </div>
        <div class="form-item">
          <label>所在城市 <span class="required">*</span></label>
          <input v-model="orderForm.city" type="text" placeholder="例：杭州市" />
          <span v-if="errors.city" class="error">{{ errors.city }}</span>
        </div>
        <div class="form-item">
          <label>详细地址 <span class="required">*</span></label>
          <textarea v-model="orderForm.address" rows="3" placeholder="请输入详细收货地址"></textarea>
          <span v-if="errors.address" class="error">{{ errors.address }}</span>
        </div>

        <h3>配送方式</h3>
        <div class="radio-group">
          <label class="radio-item">
            <input v-model="orderForm.delivery" value="standard" type="radio" />
            <span>标准配送（免运费）</span>
          </label>
          <label class="radio-item">
            <input v-model="orderForm.delivery" value="express" type="radio" />
            <span>极速配送（+¥10）</span>
          </label>
        </div>
      </div>

      <!-- 订单商品与汇总 -->
      <div class="summary-wrapper">
        <h3>订单商品</h3>
        <div class="checkout-items">
          <div v-for="item in cartStore.items" :key="item.id" class="checkout-item">
            <span>{{ item.name }}</span>
            <span>×{{ item.quantity }}</span>
            <span>¥{{ ((item.price ?? 0) * (item.quantity ?? 1)).toFixed(2) }}</span>
          </div>
        </div>
        <div class="checkout-summary">
          <div class="row">
            <span>商品总价：</span>
            <span>¥{{ (cartStore.cartTotal ?? 0).toFixed(2) }}</span>
          </div>
          <div v-if="cartStore.discountAmount > 0" class="row discount-row">
            <span>优惠抵扣【{{  }}】：</span>
            <span>-¥{{ (cartStore.discountAmount ?? 0).toFixed(2) }}</span>
          </div>
          <div class="row">
            <span>配送费：</span>
            <span>¥{{ shippingFee }}</span>
          </div>
          <div class="row total-row">
            <span>应付金额：</span>
            <span class="total-price">¥{{ (finalPayAmount ?? 0).toFixed(2) }}</span>
          </div>
        </div>
        <button class="submit-order-btn" @click="submitOrder">提交订单</button>
        <router-link to="/cart" class="link‑back‑cart">返回购物车</router-link>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '../stores/cart'
import { useOrderStore } from '../stores/orders'

const router = useRouter()
const cartStore = useCartStore()
const orderStore = useOrderStore()

// 订单表单，保留reactive
interface OrderForm {
  receiverName: string
  phone: string
  city: string
  address: string
  delivery: string
}
const orderForm = reactive<OrderForm>({
  receiverName: '',
  phone: '',
  city: '',
  address: '',
  delivery: 'standard'
})

const errors = reactive<Record<string, string>>({})

// 配送费计算
const shippingFee = computed(() => {
  return orderForm.delivery === 'express' ? 10 : 0
})

// 最终应付 = 购物车优惠后实付金额 + 配送费，全部兜底0，防止NaN
const finalPayAmount = computed(() => {
  const realPay = cartStore.finalTotal ?? 0
  const ship = shippingFee.value ?? 0
  return realPay + ship
})

const validateOrderForm = () => {
  Object.keys(errors).forEach(key => {
    delete errors[key]
  })
  if (!orderForm.receiverName.trim()) {
    errors.receiverName = '请输入收货人姓名'
  }
  const phoneReg = /^1[3-9]\d{9}$/
  if (!orderForm.phone.trim()) {
    errors.phone = '请输入手机号码'
  } else if (!phoneReg.test(orderForm.phone.trim())) {
    errors.phone = '请输入正确的11位手机号'
  }
  if (!orderForm.city.trim()) {
    errors.city = '请输入所在城市'
  }
  if (!orderForm.address.trim()) {
    errors.address = '请输入详细收货地址'
  }
  return {
    isValid: Object.keys(errors).length === 0
  }
}

const submitOrder = () => {
  // 二次防护购物车
  if (cartStore.isEmpty) {
    alert('购物车没有商品，无法提交订单')
    router.push('/cart')
    return
  }
  const { isValid } = validateOrderForm()
  if (!isValid) return

  // 整理订单项
  const orderItems = cartStore.items.map(item => ({
    id: item.id,
    name: item.name,
    price: item.price,
    quantity: item.quantity
  }))
  const fullAddr = `${orderForm.city} ${orderForm.address}`
  // 创建订单存入orderStore
  const newOrder = orderStore.createOrder(
    orderItems,
    finalPayAmount.value,
    fullAddr,
  )
  cartStore.clearCart()
  alert(`订单提交成功！\n订单号：${newOrder.id}`)
  router.push('/user')
}
</script>

<style scoped>
.checkout {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}
.page-title {
  font-size: 30px;
  margin-bottom: 24px;
  color: #333;
}
.empty-tip {
  text-align: center;
  padding: 60px 0;
}
.back-cart-btn {
  display: inline-block;
  margin-top:12px;
  padding: 8px 16px;
  background:#4caf50;
  color:#fff;
  border-radius:4px;
  text-decoration:none;
}
.checkout-container {
  display: grid;
  grid-template-columns: 1fr 380px;
  gap:30px;
}
.form-wrapper,.summary-wrapper{
  background:#fff;
  padding:24px;
  border-radius:8px;
  box-shadow: 0 1px 4px #00000018;
}
/* 右侧汇总粘性定位 */
.summary-wrapper {
  height: fit-content;
  position: sticky;
  top: 100px;
}
h3{
  margin-top:0;
  margin-bottom:20px;
  color:#333;
}
.form-item{
  margin-bottom:16px;
  display:flex;
  flex-direction:column;
  gap:4px;
}
.required {
  color: red;
}
.form-item label{
  font-size:14px;
  color:#444;
}
.form-item input,.form-item textarea{
  padding:10px;
  border:1px solid #ddd;
  border-radius:4px;
  font-size:14px;
}
.error{
  font-size:12px;
  color:#f44336;
}
.radio-group {
  display: flex;
  gap: 24px;
}
.radio-item {
  display:flex;
  gap:6px;
  cursor:pointer;
}
.checkout-items{
  border-bottom:1px solid #eee;
  padding-bottom:12px;
  margin-bottom:16px;
  max-height:220px;
  overflow-y:auto;
}
.checkout-item{
  display:flex;
  justify-content:space-between;
  padding:6px 0;
  font-size:14px;
  color:#555;
}
.checkout-summary .row{
  display:flex;
  justify-content:space-between;
  padding:8px 0;
  font-size:14px;
}
.discount-row{
  color:#f44336;
}
.total-row{
  margin-top:8px;
  padding-top:10px;
  border-top:1px solid #eee;
  font-weight:bold;
  font-size:16px;
}
.total-price{
  color:#ff6b6b;
  font-size:18px;
}
.submit-order-btn{
  width:100%;
  margin-top:20px;
  padding:12px;
  background:#4caf50;
  color:white;
  border:none;
  border-radius:4px;
  font-size:16px;
  cursor:pointer;
}
.submit-order-btn:hover{
  background:#45a049;
}
.link‑back‑cart {
  display:block;
  text-align:center;
  margin-top:14px;
  color:#4caf50;
  text-decoration:none;
  font-size:14px;
}
@media(max-width:768px){
  .checkout-container{
    grid-template-columns: 1fr;
  }
  .summary-wrapper {
    position: relative;
    top: 0;
  }
  .radio-group {
    flex-direction: column;
    gap:10px;
  }
}
</style>