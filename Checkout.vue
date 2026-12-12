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
          <label>收货人姓名</label>
          <input v-model="orderForm.receiverName" type="text" placeholder="请输入姓名" />
          <span v-if="errors.receiverName" class="error">{{ errors.receiverName }}</span>
        </div>
        <div class="form-item">
          <label>手机号码</label>
          <input v-model="orderForm.phone" type="text" placeholder="请输入11位手机号" />
          <span v-if="errors.phone" class="error">{{ errors.phone }}</span>
        </div>
        <div class="form-item">
          <label>所在城市</label>
          <input v-model="orderForm.city" type="text" placeholder="例：杭州市" />
          <span v-if="errors.city" class="error">{{ errors.city }}</span>
        </div>
        <div class="form-item">
          <label>详细地址</label>
          <textarea v-model="orderForm.address" rows="3" placeholder="请输入详细收货地址"></textarea>
          <span v-if="errors.address" class="error">{{ errors.address }}</span>
        </div>
      </div>

      <!-- 订单商品与汇总 -->
      <div class="summary-wrapper">
        <h3>订单商品</h3>
        <div class="checkout-items">
          <div v-for="item in cartStore.items" :key="item.id" class="checkout-item">
            <span>{{ item.name }}</span>
            <span>×{{ item.quantity }}</span>
            <span>¥{{ (item.price * item.quantity).toFixed(2) }}</span>
          </div>
        </div>

        <div class="checkout-summary">
          <div class="row">
            <span>商品总价：</span>
            <span>¥{{ cartStore.cartTotal.toFixed(2) }}</span>
          </div>
          <div v-if="cartStore.discountAmount > 0" class="row discount-row">
            <span>优惠抵扣：</span>
            <span>-¥{{ cartStore.discountAmount.toFixed(2) }}</span>
          </div>
          <div class="row total-row">
            <span>应付金额：</span>
            <span class="total-price">¥{{ cartStore.finalTotal.toFixed(2) }}</span>
          </div>
        </div>

        <button class="submit-order-btn" @click="submitOrder">提交订单</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '../stores/cart'

const router = useRouter()
const cartStore = useCartStore()

// 订单表单
interface OrderForm {
  receiverName: string
  phone: string
  city: string
  address: string
}
const orderForm = reactive<OrderForm>({
  receiverName: '',
  phone: '',
  city: '',
  address: ''
})

const errors = reactive<Record<string, string>>({})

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
  const { isValid } = validateOrderForm()
  if (!isValid) return

  alert(`订单提交成功！应付金额：¥${cartStore.finalTotal.toFixed(2)}`)

  cartStore.clearCart()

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
.checkout-items{
  border-bottom:1px solid #eee;
  padding-bottom:12px;
  margin-bottom:16px;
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

@media(max-width:768px){
  .checkout-container{
    grid-template-columns: 1fr;
  }
}
</style>
