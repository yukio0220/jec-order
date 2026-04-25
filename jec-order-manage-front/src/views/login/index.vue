<script setup lang="ts">
import { loginAPI } from '@/api/employee'
import { useRouter } from 'vue-router'
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { useUserInfoStore } from '@/store'

// 倉庫を導入
const userInfoStore = useUserInfoStore()

const form = ref({
  email: '',
  password: ''
});

// 正規表現ためのref
const loginRef = ref()

const rules = {
  email: [
    { required: true, message: 'メールアドレスを入力してください', trigger: 'blur' },
    { type: 'email', message: 'メールアドレスを入力してください', trigger: 'blur' }
  ],
  password: [
    { required: true, message: 'パスワードを入力してください', trigger: 'blur' },
    { pattern: /^\S{6,15}$/, message: '6-15桁の英数字を入力してください', trigger: 'blur' }
  ]
}

const router = useRouter()

const loginFn = async () => {
  try {
    // 1. 正規表現チェック
    const valid = await loginRef.value.validate()
    if (!valid) return false

    // 2. ログインAPI呼び出し
    const { data: res } = await loginAPI(form.value)

    // 3. 業務ロジック（code !== 0 は業務エラー）
    if (res.code !== 0) {
      console.warn('ログイン失敗:', res)
      ElMessage.error(res.message || 'ログイン失敗')
      return false
    }

    // 4. ログイン成功
    ElMessage.success('ログインしました')
    userInfoStore.userInfo = res.data
    router.push('/')
  } catch (error) {
    // すべての異常をキャッチ：ネットエラー、オーバータイム、サーバー応答なしなど
    ElMessage.error('ネットワークエラーまたはサーバーが応答しません')
    console.error('登录请求失败:', error)
  }
}
</script>

<template>
  <div class="background">

    <el-form label-width="0px" class="login-box" :model="form" :rules="rules" ref="loginRef">
      <div class="title-box">ログイン</div>
      <el-form-item prop="email">
        <el-input v-model="form.email" placeholder="メールアドレス"></el-input>
      </el-form-item>
      <el-form-item prop="password">
        <el-input type="password" v-model="form.password" placeholder="パスワード"></el-input>
      </el-form-item>
      <el-form-item class="my-el-form-item">
        <el-button type="primary" class="btn-login" @click="loginFn">ログイン</el-button>
        <el-link type="info" @click="$router.push('/reg')">新規登録</el-link>
      </el-form-item>
    </el-form>
  </div>
</template>


<style lang="less" scoped>
body {
  margin: 0;
  padding: 0;
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: hidden;
}

.background {
  width: 100%;
  height: 100vh;
  background-size: cover;
  background-image: url('../../assets/image/DenshiSchool-green.png');
  overflow: hidden; // 防止页面滚动条闪动
}

.background::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.6);
  /* 黑色半透明 */
  z-index: 1;
  /* 确保伪元素在背景图之上 */
}

.login-box {
  z-index: 10;
  width: 400px;
  height: 340px;
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  padding: 0 30px;
  box-sizing: border-box;
  background-color: rgba(0, 0, 0, 0.2);
  border-radius: 10px;
  box-shadow: #dddddd 0 0 100px;

  .title-box {
    height: 100px;
    line-height: 100px;
    font-size: 24px;
    font-weight: bold;
    text-align: center;
    color: #14af67;
  }

  .el-form-item {
    margin-bottom: 20px;
  }

  .btn-login {
    width: 100%;
  }

  .el-link {
    margin-top: 25px;
  }
}
</style>