<template>
<div class="login-page">
  <div class="login-box">
    <h2>用户登录</h2>
    <div class="form-item">
      <label>用户名</label>
      <input v-model="form.username" type="text" placeholder="请输入用户名"/>
    </div>
    <div class="form-item">
      <label>密码</label>
      <input v-model="form.password" type="password" placeholder="请输入密码"/>
    </div>
    <button class="login-btn" @click="handleLogin">登录</button>
    <div class="tip">
      还没有账号？
      <router-link to="/register">前往注册</router-link>
    </div>
  </div>
</div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '../stores/user'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const form = ref({
  username: '',
  password: ''
})

const handleLogin = () => {
  const ok = userStore.login(form.value.username, form.value.password)
  if(ok){
    // 如果守卫传过来redirect参数，就跳转到目标页面，否则首页
    const redirectUrl = route.query.redirect as string || '/'
    router.push(redirectUrl)
  }else{
    alert('用户名密码不能为空！')
  }
}
</script>

<style scoped>
.login-page{
  min-height:80vh;
  display:flex;
  justify-content:center;
  align-items:center;
}
.login-box{
  width:380px;
  padding:32px;
  background:#fff;
  border-radius:8px;
  box-shadow:0 2px 12px rgba(0,0,0,0.1);
}
h2{
  text-align:center;
  margin-bottom:24px;
  color:#333;
}
.form-item{
  margin-bottom:18px;
}
.form-item label{
  display:block;
  margin-bottom:6px;
  font-size:14px;
  color:#444;
}
.form-item input{
  width:100%;
  box-sizing:border-box;
  padding:10px 12px;
  border:1px solid #ddd;
  border-radius:4px;
}
.login-btn{
  width:100%;
  padding:12px;
  background:#4caf50;
  color:#fff;
  border:none;
  border-radius:4px;
  cursor:pointer;
  font-size:16px;
}
.tip{
  margin-top:16px;
  text-align:center;
  font-size:14px;
}
.tip a{
  color:#4caf50;
  text-decoration:none;
}
</style>
