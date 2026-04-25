<script lang="ts" setup>
import { reactive, ref } from 'vue'
import { addStallAPI } from '@/api/stall'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'

// ------ 数据 ------
const formLabelWidth = '60px'
const form = reactive({
  id: 0,
  name: '',
  sort: '',
})
// const options = [
//   {
//     value: '1',
//     label: '菜品分类',
//   },
//   {
//     value: '2',
//     label: '套餐分类',
//   }
// ]

const addRef = ref()

// 表单校验
const rules = {
  name: [
    { required: true, trigger: 'blur', message: 'この項目は必須です' },
  ],
  // type: [
  //   { required: true, trigger: 'blur', message: 'この項目は必須です' },
  // ],
  sort: [
    { required: true, trigger: 'blur', message: 'この項目は必須です' },
  ],
}


// ------ 方法 ------

const router = useRouter()
const route = useRoute()

// 添加分类信息后提交（只有管理员才能对其他分类进行修改，否则普通分类只能对自己进行修改）
const submit = async () => {
  try {
    const valid = await addRef.value.validate();
    if (valid) {
      console.log('submit')
      console.log(form)
      // 在这里执行表单提交操作
      const res = await addStallAPI(form)
      if (res.data.code !== 0) {
        console.log('新增分类失败！')
        return false
      }
      // 然后进行 消息提示，页面跳转 等操作
      ElMessage({
        message: '追加しました',
        type: 'success',
      })
      router.push({
        path: '/stall',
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
    path: '/stall',
  })
}

const init = async () => {
  console.log(route.query)
}

init()
</script>

<template>
  <h1>屋台詳細</h1>
  <el-card>
    <el-form :model="form" :rules="rules" ref="addRef">
      <el-form-item label="名前" :label-width="formLabelWidth" prop="name">
        <el-input v-model="form.name" autocomplete="off" />
      </el-form-item>
      
      <!-- <el-form-item label="类型" :label-width="formLabelWidth" prop="type">
        <el-select clearable v-model="form.type" placeholder="选择分类类型">
          <el-option v-for="item in options" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </el-form-item> -->

      <el-form-item label="順番" :label-width="formLabelWidth" prop="sort">
        <el-input v-model="form.sort" autocomplete="off" />
      </el-form-item>

    </el-form>
    <el-form-item>
      <el-button class="submit_btn" type="primary" @click="submit">追加</el-button>
      <el-button class="cancel_btn" type="info" plain @click="cancel">キャンセル</el-button>
    </el-form-item>
  </el-card>
</template>

<style scoped>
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
  width: 60px;
  height: 50px;
  margin-right: 20px
}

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
</style>
