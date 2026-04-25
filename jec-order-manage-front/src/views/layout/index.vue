<!-- 
Layout
├── Header
│    ├── logo、展開ボタン
│    ├── 営業状態の表示と変更
│    ├── ユーさー情報（パスワード変更、ログアウト）
├── Aside
│    ├── el-menu 動態的に menuList を探索
├── Main（主要内容区）
│    ├── <router-view> 動態的に子分ページを切り替える
└── Footer
 -->

<script setup lang="ts" name="layout">
import { RouterView, useRouter, useRoute } from 'vue-router'
import { ElMessageBox, ElMessage, ElNotification } from 'element-plus'
import { useUserInfoStore } from '@/store'
import { ref, reactive, onMounted, onBeforeUnmount } from 'vue'
// パスワード変更APIの導入
import { fixPwdAPI } from '@/api/employee'
// 営業状態ゲットAIP、営業状態変更API
import { getStatusAPI, fixStatusAPI } from '@/api/shop'

// ------ data ------
const dialogFormVisible = ref(false)
const dialogStatusVisible = ref(false)
const formLabelWidth = '120px'
const isCollapse = ref(false)

const menuList = [
  {
    title: 'ダッシュボード',
    path: '/dashboard',
    icon: 'pieChart',
  },
  {
    title: 'データー分析',
    path: '/statistics',
    icon: 'trendCharts',
  },
  {
    title: '注文管理',
    path: '/order',
    icon: 'tickets',
  },
  {
    title: '屋台管理',
    path: '/stall',
    icon: 'shop',
  },
  // {
  //   title: 'セット管理',
  //   path: '/setmeal',
  //   icon: 'user',
  // },
  {
    title: '商品管理',
    path: '/dish',
    icon: 'dish',
  },
  {
    title: '店員管理',
    path: '/employee',
    icon: 'user',
  },
]

const form = reactive({
  oldPwd: '',
  newPwd: '',
  rePwd: '',
})
const pwdRef = ref()
const status = ref(1)
const status_active = ref(1) // 单选框绑定的动态值

// カスタムルール: パスワード一致しているか
const samePwd = (rules: any, value: any, callback: any) => {
  if (value !== form.newPwd) {
    // 失敗したらcallbackの時にerror objectを作る
    callback(new Error('パスワードは一致しておりません'))
  } else {
    // 成功したら直接にcallbackする
    callback()
  }
}
const rules = {
  oldPwd: [
    { required: true, message: '元のパスワードを入力してください', trigger: 'blur' },
    {
      pattern: /^[a-zA-Z0-9]{1,10}$/,
      message: '英字や0-9の数字を入力してください',
      trigger: 'blur'
    }
  ],
  newPwd: [
    { required: true, message: '新しいパスワードを入力してください', trigger: 'blur' },
    { pattern: /^\S{6,15}$/, message: '6-15桁の英数字を入力してください', trigger: 'blur' }
  ],
  rePwd: [
    { required: true, message: '新しいパスワードを入力してください', trigger: 'blur' },
    { pattern: /^\S{6,15}$/, message: '6-15桁の英数字を入力してください', trigger: 'blur' },
    { validator: samePwd, trigger: 'blur' }
  ]
}

// ------ method ------
const router = useRouter()
const userInfoStore = useUserInfoStore()
const route = useRoute();

// いまのルートパスによってメニューリストのどれかがハイライトする
const getActiveAside = () => {
  console.log('現在ルートのパスは---', route.path)
  return route.path;
};

// 営業状態をゲット
const init = async () => {
  const { data: res } = await getStatusAPI()
  console.log('最初の営業状態は', res.data, '、それをstatus status_activeに代入しました')
  status.value = res.data
  status_active.value = res.data
}
init()

// 営業状態変更のキャンセル
const cancelStatus = () => {
  ElMessage({
    type: 'info',
    message: '変更をキャンセルしました',
  })
  dialogStatusVisible.value = false
}

// パスワード変更のキャンセル
const cancelForm = () => {
  ElMessage({
    type: 'info',
    message: '変更をキャンセルしました',
  })
  dialogFormVisible.value = false
}

// 営業状態変更
const fixStatus = async () => {
  console.log('変更した営業状態は', status_active.value)
  const { data: res } = await fixStatusAPI(status_active.value)
  if (res.code != 0) return   // 失敗したらインターセプター（拦截器）に提示するから
  // 成功したらstatusを変える
  status.value = status_active.value
  ElMessage({
    type: 'success',
    message: '変更完了しました',
  })
  dialogStatusVisible.value = false
}

// パスワード変更
const fixPwd = async () => {
  const valid = await pwdRef.value.validate()
  if (valid) {
    const submitForm = {
      oldPwd: form.oldPwd,
      newPwd: form.newPwd,
    }
    console.log('提出するフォームの情報')
    console.log(submitForm)
    const { data: res } = await fixPwdAPI(submitForm)
    if (res.code != 0) return   // 密码错误信息会在相应拦截器中捕获并提示
    ElMessage({
      type: 'success',
      message: '変更完了しました',
    })
    dialogFormVisible.value = false
  } else {
    return false
  }
}

// ログアウト
const quitFn = () => {
  ElMessageBox.confirm(
    '本当にログアウトしますか?',
    'ログアウト',
    {
      confirmButtonText: 'OK',
      cancelButtonText: 'Cancel',
      type: 'warning',
    }
  )
    .then(() => {
      ElMessage({
        type: 'success',
        message: 'ログアウトしました',
      })
      // ユーザー情報をクリア（token含め）
      userInfoStore.userInfo = null
      console.log(userInfoStore)
      router.push('/login')
    })
    .catch(() => {
      ElMessage({
        type: 'info',
        message: 'ログアウトをキャンセルしました',
      })
    })
}

// // websocket
// const websocket = ref<WebSocket | null>(null)
// const shopShow = ref(false)

// const audio1 = ref<HTMLAudioElement | null>(null)
// const audio2 = ref<HTMLAudioElement | null>(null)

// const webSocket = () => {
//   const clientId = Math.random().toString(36).slice(2)
//   const socketUrl = 'ws://localhost:8081/ws/' + clientId
//   console.log('socketUrl', socketUrl)

//   if (typeof WebSocket == 'undefined') {
//     console.log('情報をリアルタイムで受け取れません。Chromeなどのブラウザーを使用してください')
//     ElNotification({
//       title: '提示',
//       message: '情報をリアルタイムで受け取れません。Chromeなどのブラウザーを使用してください',
//       type: 'warning',
//       duration: 0,
//     })
//   } else {
//     //ブラウザーからサーバーにWebSocket接続を請求する。ここから本気
//     websocket.value = new WebSocket(socketUrl)
//     websocket.value.onopen = () => {
//       console.log('ブラウザーWebSocketオープンしました')
//     }
//     websocket.value.onmessage = (msg) => {
//       console.log('受け取れたメッセージは', msg)

//       // 音声を再生する
//       audio1.value && audio1.value.click()
//       // 音声をリセット
//       audio1.value!.currentTime = 0
//       audio2.value!.currentTime = 0

//       // サーバーからのメッセージをJSONに解析する
//       const jsonMsg = JSON.parse(msg.data)
//       if (jsonMsg.type === 1) {
//         audio1.value!.play()
//       } else if (jsonMsg.type === 2) {
//         audio2.value!.play()
//       }

//       // 右上にポップ
//       ElNotification({
//         title: jsonMsg.type === 1 ? '待接单' : '催单',
//         message: jsonMsg.type === 1
//           ? `<span>您有1个<span style="color:#419EFF">订单待处理</span>,${jsonMsg.content},请及时接单</span>`
//           : `${jsonMsg.content}<span style='color:#419EFF;cursor: pointer'>去处理</span>`,
//         // ポップは自動的に閉じない
//           duration: 0,
//         dangerouslyUseHTMLString: true,
//         onClick: () => {
//           router.push(`/order?orderId=${jsonMsg.orderId}`).catch((err) => {
//             console.log(err)
//           })
//           setTimeout(() => {
//             location.reload()
//           }, 100)
//         },
//       })
//     }
//     websocket.value.onerror = () => {
//       ElNotification({
//         title: 'エラー',
//         message: '服务器错误，无法接收实时报警信息',
//         type: 'error',
//         duration: 0,
//       })
//     }
//     websocket.value.onclose = () => {
//       console.log('WebSocket閉じました')
//     }
//   }
// }

// const handleClose = () => {
//   shopShow.value = false
// }

// // lifecycle hooks
// onMounted(() => {
//   document.addEventListener('click', handleClose)
//   // getStatus()
//   webSocket()
// })

// onBeforeUnmount(() => {
//   if (websocket.value) {
//     websocket.value.close()
//   }
// })
</script>

<template>
  <div class="common-layout">
    <el-dialog v-model="dialogStatusVisible" title="営業状態変更" width="500">
      <el-radio-group v-model="status_active">
        <el-radio :value="1" size="large">営業開始
          <span>休業中です。OKを押すと営業状態に変わります。</span>
        </el-radio>
        <el-radio :value="0" size="large">営業終了
          <span>営業中です。OKを押すと休業状態に変わります。</span>
        </el-radio>
      </el-radio-group>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="cancelStatus">キャンセル</el-button>
          <el-button type="primary" @click="fixStatus" :disabled="userInfoStore.userInfo?.jobId !== 1">OK</el-button>
        </div>
      </template>
    </el-dialog>
    <el-dialog v-model="dialogFormVisible" title="パスワード変更" width="500">
      <el-form :model="form" :rules="rules" ref="pwdRef">
        <el-form-item prop="oldPwd" label="旧パスワード" :label-width="formLabelWidth">
          <el-input v-model="form.oldPwd" autocomplete="off" />
        </el-form-item>
        <el-form-item prop="newPwd" label="新パスワード" :label-width="formLabelWidth">
          <el-input v-model="form.newPwd" autocomplete="off" />
        </el-form-item>
        <el-form-item prop="rePwd" label="再確認" :label-width="formLabelWidth">
          <el-input v-model="form.rePwd" autocomplete="off" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="cancelForm">キャンセル</el-button>
          <el-button type="primary" @click="fixPwd">OK</el-button>
        </div>
      </template>
    </el-dialog>
    <el-container>
      <el-header>
        <img src="../../assets/image/logo.svg" class="logo" />
        <el-icon class="icon1" v-if="isCollapse">
          <Expand @click.stop="isCollapse = !isCollapse" />
        </el-icon>
        <el-icon class="icon1" v-else>
          <Fold @click.stop="isCollapse = !isCollapse" />
        </el-icon>
        <div class="status">{{ status == 1 ? '営業中' : "休業中" }}</div>
        <div class="rightAudio">
          <audio ref="audio1" hidden>
            <source src="../../assets/preview.mp3" type="audio/mp3" />
          </audio>
          <audio ref="audio2" hidden>
            <source src="../../assets/reminder.mp3" type="audio/mp3" />
          </audio>
        </div>
        <el-dropdown style="float: right">
          <el-button type="primary">
            {{ userInfoStore.userInfo ? userInfoStore.userInfo.email : 'ようこそ' }}
            <el-icon class="arrow-down-icon"><arrow-down /></el-icon>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item @click="dialogFormVisible = true">パスワード変更</el-dropdown-item>
              <el-dropdown-item @click="quitFn">ログアウト</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
        <el-button class="status-change" @click="dialogStatusVisible = true">営業状態変更</el-button>
      </el-header>
      <el-container class="box1">
        <!-- 左のメニュー -->
        <el-menu :width="isCollapse ? '640px' : '200px'" :default-active="getActiveAside()" :collapse="isCollapse"
          background-color="#009951" text-color="#fff" unique-opened router>
          <!-- 加了router模式，就会在激活导航时以 :index 作为path进行路径跳转（nb!不用自己写路由了!） -->
          <!-- 根据不同情况选择menu-item/submenu进行遍历，所以外层套template遍历，里面组件做判断看是否该次遍历到自己 -->
          <template v-for="item in menuList" :key="item.path">
            <el-menu-item :index="item.path">
              <el-icon>
                <component :is="item.icon" />
              </el-icon>
              <span>{{ item.title }}</span>
            </el-menu-item>
          </template>
        </el-menu>

        <el-container class="mycontainer">
          <el-main>
            <transition name="fade" mode="out-in">
              <router-view></router-view>
            </transition>
          </el-main>
          <el-footer>© 2025.9. Jec Order. All rights reserved.</el-footer>
        </el-container>
      </el-container>
    </el-container>
  </div>
</template>

<style lang="less">
/* 修改 dropdown hover 样式 */
.el-dropdown-menu__item:hover {
  background-color: #14af67 !important; // 深绿
  color: #fff !important; // 白字
}

.fade-enter-active, .fade-leave-active {
  transition: opacity 0.1s ease;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
}
</style>


<style lang="less" scoped>
.common-layout {
  height: 100%;
  background-color: #eee
}

.el-header {
  background-color: #14af67;
  color: #ffffff;
  line-height: 60px;

  .logo {
    display: inline-block;
    margin: 5px 10px;
    height: 100%;
  }

  .icon1 {
    position: absolute;
    top: 18px;
    margin: 5px 10px 0 0;
  }

  .status {
    display: inline-block;
    vertical-align: top;
    line-height: 30px;
    margin: 14px 50px;
    padding: 0 10px;
    border-radius: 5px;
    background-color: #eebb00;
    color: #fff;
  }
}

.rightAudio {
  float: right;
  // margin: 14px 20px;
}

.status-change {
  float: right;
  margin: 14px 20px;
  background-color: rgba(255, 255, 255, 0.3);
  border: none;
  color: #fff;
}

.user {
  float: right;
  margin-right: 20px;
}

.el-dropdown .el-button {
  float: right;
  min-width: 100px;
  width: auto;
  margin: 14px 20px;
  padding: 0px 20px;
  text-align: center;
  background-color: #eebb00;
  border-color: #eebb00;
  color: #fff;

  .arrow-down-icon {
    margin-left: 10px;
  }
}

.box1 {
  display: flex;
  height: 92vh;
}

.mycontainer {
  display: flex;
  flex: 6;
  flex-direction: column;
}

.el-main {
  flex: 1;
  background-color: #E5F2EC;
  color: #333;
  /* text-align: center; */
  /* line-height: 80px; */
}

a {
  display: block;
  height: 4rem;
  color: #01522c;
  font-size: 20px;
  font-weight: bold;
  text-decoration: none;
}

a:hover {
  background-color: #009951;
  color: #eee;
}

.el-footer {
  background-color: #eee;
  font-size: 12px;
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>



<style lang="less">
.el-dialog {
  border-radius: 2%;
}

.el-dialog__header {
  height: 60px;
  line-height: 60px;
  padding: 0 30px;
  font-weight: bold;
}

.el-dialog__body {
  padding: 10px 30px 30px;

  .el-radio,
  .el-radio__input {
    white-space: normal; // 设置其自动换行，别撑不下还挤在一起...
  }

  .el-radio__label {
    padding-top: 15px;
    color: #01522c;
    font-weight: 700;

    span {
      display: block;
      line-height: 20px;
      padding: 12px 0 20px 0;
      color: #666;
      font-weight: normal;
    }
  }

  .el-radio-group {
    &>.is-checked {
      border: 1px solid #009951;
    }
  }

  .el-radio {
    width: 410px; // 本来想设置100%的，但是设置成固定值能去除el-radio-last-child的样式影响
    height: 100px;
    background: #fbfbfa;
    border: 1px solid #e5e4e4;
    border-radius: 4px;
    padding: 14px 22px;
    margin-top: 20px;
  }

  // .el-radio__input.is-checked+.el-radio__label {
  //   span {}
  // }
}

.el-badge__content.is-fixed {
  top: 24px;
  right: 2px;
  width: 18px;
  height: 18px;
  font-size: 10px;
  line-height: 16px;
  font-size: 10px;
  border-radius: 50%;
  padding: 0;
}

.badgeW {
  .el-badge__content.is-fixed {
    width: 30px;
    border-radius: 20px;
  }
}

.el-menu {
  padding: 30px 0 0 0;
  background-color: #01522c;
}

.el-menu-item {
  margin: 10px;
  padding-right: 30px;
  border-radius: 10px;
}

.el-menu-item.is-active {
  background-color: #009951;
  color: #fff;
}

.el-menu--collapse {
  width: 85px;
}
</style>