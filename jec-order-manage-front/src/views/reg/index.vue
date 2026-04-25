<script setup lang="ts" name:="my-register">
import { registerAPI } from '@/api/employee'
import { useRouter } from 'vue-router'
import { ref } from 'vue'
import { ElMessage } from 'element-plus'

const form = ref({
  email: '',
  password: '',
  repassword: ''
})

// 正規表現ためのref
const registerRef = ref()

// カスタムルール: パスワード一致してるか
const samePwd = (rules: any, value: any, callback: any) => {
  if (value !== form.value.password) {
    // 失敗したらcallbackの時にerror objectを作る
    callback(new Error('パスワードが一致しておりません'))
  } else {
    // 成功したら直接callbackする
    callback()
  }
}
const rules = {
  email: [
    { required: true, message: 'メールアドレスを入力してください', trigger: 'blur' },
    {
      type: 'email',
      message: 'メールアドレスを入力してください',
      trigger: 'blur'
    }
  ],
  password: [
    { required: true, message: 'パスワードを入力してください', trigger: 'blur' },
    {
      pattern: /^\S{6,15}$/,
      message: '6-15桁の英数字を入力してください',
      trigger: 'blur'
    }
  ],
  repassword: [
    { required: true, message: 'パスワードを再入力してください', trigger: 'blur' },
    { pattern: /^\S{6,15}$/, message: '6-15桁の英数字を入力してください', trigger: 'blur' },
    { validator: samePwd, trigger: 'blur' }
  ]
}

const router = useRouter()

const registerFn = async () => {
  try {
    // 1. 正規表現チェック
    const valid = await registerRef.value.validate()
    if (!valid) {
      ElMessage.warning('入力内容を確認してください')
      return false
    }

    // 2.登録API呼び出し
    const { data: res } = await registerAPI(form.value)

    // 3. 業務ロジック（code !== 0 は業務エラー）
    if (res.code !== 0) {
      console.warn('登録失敗:', res)
      ElMessage.error(res.message || '登録に失敗しました')
      return false
    }

    // 登録成功
    ElMessage.success('登録完了')
    await router.push('/login')
  } catch (error) {
    // すべての異常をキャッチ
    console.error('登録中にエラーが発生しました:', error)
    ElMessage.error('登録中に問題が発生しました。もう一度お試しください。')
    return false
  }
}
</script>

<template>

  <div class="background">

    <div class="reg-box">

      <div class="title-box">新規登録</div>

      <el-form :model="form" label-width="0px" :rules="rules" ref="registerRef">
        <el-form-item prop="email">
          <el-input placeholder="メールアドレス" v-model="form.email"></el-input>
        </el-form-item>
        <el-form-item prop="password">
          <el-input type="password" placeholder="パスワード" v-model="form.password"></el-input>
        </el-form-item>
        <el-form-item prop="repassword">
          <el-input type="password" placeholder="パスワードの再確認" v-model="form.repassword"></el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" class="btn-reg" @click="registerFn">登録</el-button>
          <el-link class="router" type="info" @click="router.push('/login')">ログインへ</el-link>
        </el-form-item>
      </el-form>
    </div>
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
  overflow: hidden;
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

.reg-box {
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
    height: 60px;
    line-height: 60px;
    font-size: 24px;
    font-weight: bold;
    text-align: center;
    color: #14af67;
    margin-bottom: 20px;
  }

  .btn-reg {
    width: 100%; // 可以让其占满一行，不用考虑怎么变成块级然后独占一行之类的...
  }

  .router {
    text-align: left;
  }

  .el-link {
    margin-top: 20px;
  }
}
</style>
