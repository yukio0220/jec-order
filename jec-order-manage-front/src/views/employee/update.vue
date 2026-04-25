<script lang="ts" setup>
import { reactive, ref } from 'vue'
import { getEmployeeByEmailAPI, updateEmployeeAPI } from '@/api/employee'
import { getStallPageListAPI } from '@/api/stall'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useUserInfoStore } from '@/store'

// ------ 数据 ------
let userInfoStore = useUserInfoStore()

const formLabelWidth = '150px'
const email = ref()
const form = reactive({
  name: '',
  email: '',
  phone: '',
  // age: '',
  // gender: '',
  pic: '',
  stallId: 1
})

interface Stall {
  id: number
  name: string
}
const stallList = ref<Stall[]>([])

// const genders = [
//   {
//     value: 1,
//     label: '男性',
//   },
//   {
//     value: 0,
//     label: '女性',
//   }
// ]
const inputRef1 = ref<HTMLInputElement | null>(null)
const updateRef = ref()

// 表单校验
// const checkAge = (rule: any, value: string, callback: (error?: Error) => void) => {
//   if (value === '' || value === undefined) {
//     callback(new Error('年齢を入力してください'));
//   } else if (!/^\d+$/.test(value)) {
//     callback(new Error('数字を入力してください'));
//   } else {
//     const age = parseInt(value);
//     if (age < 15) {
//       callback(new Error('15~99以上の数字を入力してください'));
//     } else if (age > 99) {
//       callback(new Error('15~99以上の数字を入力してください'));
//     } else {
//       callback();
//     }
//   }
// }
const rules = {
  name: [
    { required: true, trigger: 'blur', message: 'この項目は必須です' },
    { min: 2, message: '2〜32文字で入力してください', trigger: 'blur' },
    { max: 32, message: '2〜32文字で入力してください', trigger: 'blur' },
  ],
  email: [
    { required: true, trigger: 'blur', message: 'この項目は必須です' },
    { pattern: /^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$/, message: 'メールアドレスを入力してください', trigger: 'blur' }
  ],
  password: [
    { required: true, trigger: 'blur', message: 'この項目は必須です' },
    { pattern: /^\S{8,16}$/, message: '8〜16の文字で入力してください', trigger: 'blur' }
  ],
  phone: [
    { required: true, trigger: 'blur', message: 'この項目は必須です' },
    { pattern: /^\d{11}$/, message: '11桁の数字で入力してください', trigger: 'blur' }
  ],
  stallId: [
    { required: true, type: 'number', trigger: 'change', message: '屋台を選択してください' }
  ]
  // age: [
  //   { required: true, trigger: 'blur', message: 'この項目は必須です' },
  //   { validator: checkAge, trigger: 'blur' }
  // ],
  // gender: [
  //   { required: true, trigger: 'blur', message: 'この項目は必須です' },
  // ],
}


// ------ 方法 ------

const router = useRouter()
const route = useRoute()

// 选择图片->点击事件->让选择框出现
const chooseImg = () => {
  // 模拟点击input框的行为，通过点击按钮触发另一个input框的事件，移花接木
  // 否则直接调用input框，其样式不太好改    input框中有个inputRef1属性，让inputRef1去click模拟点击行为
  if (inputRef1.value) {
    inputRef1.value.click() // 当input框的type是file时，click()方法会触发选择文件的对话框(弹出文件管理器)
  }
}

// 在文件管理器中选择图片后触发的改变事件：预览
const onFileChange1 = (e: Event) => {
  // 获取用户选择的文件列表（伪数组）
  console.log(e)
  const target = e.target as HTMLInputElement
  const files = target.files;
  if (files && files.length > 0) {
    // 选择了图片
    console.log(files[0])
    // 文件 -> base64字符串  (可以发给后台)
    // 1. 创建 FileReader 对象
    const fr = new FileReader()
    // 2. 调用 readAsDataURL 函数，读取文件内容
    fr.readAsDataURL(files[0])
    // 3. 监听 fr 的 onload 事件，文件转为base64字符串成功后会触发该事件
    fr.onload = () => {
      // 4. 通过 e.target.result 获取到读取的结果，值是字符串（base64 格式的字符串）
      form.pic = fr.result as string
      console.log('avatar')
      console.log(form.pic)
    }
  }
}

// 修改员工信息后提交（只有管理员才能对其他员工进行修改，否则普通员工只能对自己进行修改）
const submit = async () => {
  try {
    const valid = await updateRef.value.validate();
    if (valid) {
      console.log('submit')
      console.log(form)
      // 在这里执行表单提交操作，比如调用updateUser(form)方法等
      const res = await updateEmployeeAPI(form)
      if (res.data.code !== 0) {
        // 响应拦截器已经用ElMessage打印了错误信息，这里直接return
        return false
      }
      // 如果修改的是当前用户信息，那么可能会更新当前登录系统员工的账号，即需要更新store的email值
      //但是现在用email做主键，不允许修改
      console.log('当前userInfo.id')
      console.log(userInfoStore.userInfo)
      if (userInfoStore.userInfo && userInfoStore.userInfo.email === form.email) {
        userInfoStore.userInfo.email = form.email
      }
      // 然后进行 消息提示，页面跳转 等操作
      ElMessage({
        message: '修改员工信息成功',
        type: 'success',
      })
      router.push({
        path: '/employee',
      })
    } else {
      console.log('form not valid!');
      return false;
    }
  } catch (error) {
    console.error('执行过程中失败:', error);
  }
}
// 取消修改
const cancel = () => {
  router.push({
    path: '/employee',
  })
}

const init = async () => {
  console.log(route.query)

  try {
    const { data: res } = await getStallPageListAPI({ page: 1, pageSize: 100, type: 1 })
    console.log('屋台リスト')
    console.log(res.data)
    // 确保 records 存在且是数组
    stallList.value = res.data && res.data.records ? res.data.records : []
    console.log('stallList: ', stallList.value)

    // 设置默认值
    if (stallList.value.length > 0) {
      form.stallId = stallList.value[0].id
    } else {
      form.stallId = 1
    }
  } catch (error) {
    console.error('屋台リストの取得中にエラーが発生しました:', error)
    ElMessage.error('屋台リストのロードに失敗しました。')
  }

  if (route.query) {
    email.value = Array.isArray(route.query.email) ? route.query.email[0] : route.query.email
    form.email = email.value
    let employee = await getEmployeeByEmailAPI(email.value)
    // 真服了，下面这种常规写法丢失响应式！因为对象重新赋值会分配新的引用地址，其指向的对象是新对象，因此丢失响应式！
    // form = song.data.data
    // 重新赋值，不改变引用的写法
    console.log(employee)
    Object.assign(form, employee.data.data)
    console.log(form)
  } else {
    console.log('没有email')
  }
  console.log(email)
}

init()
</script>

<template>
  <h1>店員詳細</h1>
  <el-card>
    <el-form :model="form" :rules="rules" ref="updateRef">
      <el-form-item label="名前" :label-width="formLabelWidth" prop="name">
        <el-input v-model="form.name" autocomplete="off" />
      </el-form-item>
      <el-form-item label="メールアドレス" :label-width="formLabelWidth" prop="email">
        <el-input v-model="form.email" autocomplete="off" disabled />
      </el-form-item>
      <el-form-item label="電話番号" :label-width="formLabelWidth" prop="phone">
        <el-input v-model="form.phone" autocomplete="off" />
      </el-form-item>
      <el-form-item label="屋台" :label-width="formLabelWidth" prop="stallId">
        <el-select clearable v-model="form.stallId" placeholder="屋台を選択してください" :disabled="userInfoStore.userInfo?.jobId !== 1">
          <el-option v-for="item in stallList" :key="item.id" :label="item.name" :value="item.id" />
        </el-select>
      </el-form-item>
      <!-- <el-form-item label="年齢" :label-width="formLabelWidth" prop="age">
        <el-input v-model="form.age" autocomplete="off" />
      </el-form-item>
      <el-form-item label="性別" :label-width="formLabelWidth" prop="gender">
        <el-select clearable v-model="form.gender" placeholder="性別を選択してください">
          <el-option v-for="item in genders" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item> -->
      <el-form-item label="アイコン" :label-width="formLabelWidth" prop="pic">
        <img class="the_img" v-if="!form.pic" src="/src/assets/image/user_default.png" alt="" />
        <img class="the_img" v-else :src="form.pic" alt="" />
        <input type="file" accept="image/*" style="display: none" ref="inputRef1" @change="onFileChange1" />
        <el-button type="primary" @click="chooseImg">
          <el-icon style="font-size: 15px; margin-right: 10px;">
            <Plus />
          </el-icon>
          画像をアップロード
        </el-button>
      </el-form-item>
    </el-form>
    <el-form-item class="btn_box">
      <el-button class="submit_btn" type="success" @click="submit">変更</el-button>
      <el-button class="cancel_btn" type="info" plain @click="cancel">キャンセル</el-button>
    </el-form-item>
  </el-card>
</template>

<style lang="less" scoped>
h1 {
  font-size: 20px;
  text-align: center;
  margin: 20px;
}

.el-form {
  margin-top: 30px;
  width: 500px;
  margin: 0 auto;
}

img {
  width: 50px;
  height: 50px;
  margin-right: 20px;
}

.btn_box {
  display: flex;
  justify-content: center;


  .submit_btn {
    width: 100px;
    height: 40px;
    margin: 30px 0 0 400px;
  }

  .cancel_btn {
    width: 100px;
    height: 40px;
    margin: 30px 0 0 200px;
  }
}
</style>
