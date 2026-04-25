<script lang="ts" setup>
import { reactive, ref } from 'vue'
import { addDishAPI, getDishByIdAPI, updateDishAPI } from '@/api/dish'
import { getStallPageListAPI } from '@/api/stall'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useUserInfoStore } from '@/store'

/* ================= 类型定义 ================= */

interface StallOption {
  id: number
  name: string
}

interface FlavorForm {
  name: string
  optionValues: string[]
}

/* ================= 响应式数据 ================= */

const stallOptions = ref<StallOption[]>([])
const formLabelWidth = '70px'

const dishForm = reactive({
  id: 0,
  name: '',
  pic: '',
  introduction: '',
  price: 0,
  status: '',
  stallId: '',
  flavorList: [] as FlavorForm[]
})

/* ================= refs ================= */

const dishFormRef = ref()
const imageInputRef = ref<HTMLInputElement | null>(null)

/* ================= 校验规则 ================= */

const rules = {
  name: [{ required: true, message: 'この項目は必須です', trigger: 'blur' }],
  price: [{ required: true, message: 'この項目は必須です', trigger: 'blur' }],
  stallId: [{ required: true, message: 'この項目は必須です', trigger: 'blur' }]
}

/* ================= 基础 ================= */

const router = useRouter()
const route = useRoute()
const userInfoStore = useUserInfoStore()

/* ================= 工具校验 ================= */

const isFlavorValid = (flavor: FlavorForm) => {
  if (!flavor.name.trim()) return false
  if (flavor.optionValues.some(v => !v.trim())) return false
  return true
}

/* ================= 图片 ================= */

const chooseImage = () => {
  imageInputRef.value?.click()
}

const onImageChange = (e: Event) => {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return

  const reader = new FileReader()
  reader.onload = () => {
    dishForm.pic = reader.result as string
  }
  reader.readAsDataURL(file)
}

/* ================= 口味 ================= */

const addFlavor = () => {
  for (const flavor of dishForm.flavorList) {
    if (!isFlavorValid(flavor)) {
      ElMessage.warning('風味名と風味値は必須です')
      return
    }
  }

  dishForm.flavorList.push({
    name: '',
    optionValues: ['']
  })
}

const removeFlavor = (index: number) => {
  dishForm.flavorList.splice(index, 1)
}

const addFlavorOption = (flavorIndex: number) => {
  const flavor = dishForm.flavorList[flavorIndex]

  if (!flavor.name.trim()) {
    ElMessage.warning('風味名を入力してください')
    return
  }

  if (flavor.optionValues.some(v => !v.trim())) {
    ElMessage.warning('風味値を入力してください')
    return
  }

  flavor.optionValues.push('')
}

const removeFlavorOption = (flavorIndex: number, optionIndex: number) => {
  const options = dishForm.flavorList[flavorIndex].optionValues
  if (options.length <= 1) {
    ElMessage.warning('風味値は1つ以上必要です')
    return
  }
  options.splice(optionIndex, 1)
}

/* ================= 提交 ================= */

const submit = async (keep: boolean) => {
  const valid = await dishFormRef.value?.validate()
  if (!valid) return

  for (const flavor of dishForm.flavorList) {
    if (!isFlavorValid(flavor)) {
      ElMessage.warning('未入力の項目があります')
      return
    }
  }

  const payload = {
    ...dishForm,
    flavors: dishForm.flavorList.map(f => ({
      name: f.name,
      flavorOptions: f.optionValues.map(v => ({ value: v }))
    }))
  }

  delete (payload as any).flavorList

  try {
    if (dishForm.id === 0) {
      const res = await addDishAPI(payload)
      if (res.data.code !== 0) throw new Error()
      ElMessage.success('追加しました')

      if (keep) {
        dishForm.name = ''
        dishForm.pic = ''
        dishForm.introduction = ''
        dishForm.price = 0
        dishForm.status = ''
        dishForm.stallId = ''
        dishForm.flavorList = []
      } else {
        router.push('/dish')
      }
    } else {
      const res = await updateDishAPI(payload)
      if (res.data.code !== 0) throw new Error()
      ElMessage.success('更新しました')
      router.push('/dish')
    }
  } catch {
    ElMessage.error('操作に失敗しました')
  }
}

/* ================= 取消 ================= */

const cancel = () => {
  router.push('/dish')
}

/* ================= 初始化 ================= */

const init = async () => {
  const { data } = await getStallPageListAPI({ page: 1, pageSize: 100, type: 1 })
  stallOptions.value = data.data.records

  if (route.query.id) {
    const id = Number(route.query.id)
    dishForm.id = id

    const res = await getDishByIdAPI(id)
    const dish = res.data.data

    Object.assign(dishForm, {
      name: dish.name,
      pic: dish.pic,
      introduction: dish.introduction,
      price: dish.price,
      status: dish.status,
      stallId: dish.stallId
    })

    dishForm.flavorList =
      dish.flavors?.map((f: any) => ({
        name: f.name,
        optionValues: f.flavorOptions?.map((opt: any) => opt.value) || []
      })) || []
  }
}

init()
</script>

<template>
  <h1>商品詳細</h1>

  <el-card>
    <el-form ref="dishFormRef" :model="dishForm" :rules="rules">
      <!-- 名称 -->
      <el-form-item label="名前" :label-width="formLabelWidth" prop="name">
        <el-input v-model="dishForm.name" />
      </el-form-item>

      <!-- 图片 -->
      <el-form-item label="写真" :label-width="formLabelWidth">
        <img class="dish-img" :src="dishForm.pic || '/src/assets/image/user_default.png'" />
        <input ref="imageInputRef" type="file" accept="image/*" hidden @change="onImageChange" />
        <el-button type="primary" @click="chooseImage">写真を選択</el-button>
      </el-form-item>

      <!-- 口味 -->
      <el-form-item label="風味配置">
        <div class="flavor-box">
          <span v-if="dishForm.flavorList.length === 0" class="add-btn" @click="addFlavor">
            + 風味を追加
          </span>

          <div v-else class="flavor-panel">
            <div v-for="(flavor, fIndex) in dishForm.flavorList" :key="fIndex" class="flavor-item">
              <el-input v-model="flavor.name" placeholder="例：甘さ" size="small" class="flavor-name" />

              <div class="option-list">
                <div v-for="(opt, oIndex) in flavor.optionValues" :key="oIndex" class="option-item">
                  <el-input v-model="flavor.optionValues[oIndex]" placeholder="例：多め" size="small" />
                  <el-button type="danger" size="small" circle @click="removeFlavorOption(fIndex, oIndex)">
                    −
                  </el-button>
                </div>

                <el-button size="small" type="primary" @click="addFlavorOption(fIndex)">
                  + オプション追加
                </el-button>
              </div>

              <span class="delete-flavor" @click="removeFlavor(fIndex)">
                削除
              </span>
            </div>

            <div class="add-btn" @click="addFlavor">+ 風味を追加</div>
          </div>
        </div>
      </el-form-item>

      <!-- 详情 -->
      <el-form-item label="詳細" :label-width="formLabelWidth">
        <el-input v-model="dishForm.introduction" type="textarea" />
      </el-form-item>

      <!-- 价格 -->
      <el-form-item label="価格" :label-width="formLabelWidth" prop="price">
        <el-input v-model.number="dishForm.price" type="number" />
      </el-form-item>

      <!-- 摊位 -->
      <el-form-item label="屋台" :label-width="formLabelWidth" prop="stallId">
        <el-select v-model="dishForm.stallId" clearable>
          <el-option v-for="item in stallOptions" :key="item.id" :label="item.name" :value="item.id" :disabled="userInfoStore.userInfo?.jobId !== 1 &&
            userInfoStore.userInfo?.stallId !== item.id
            " />
        </el-select>
      </el-form-item>

      <!-- 按钮 -->
      <el-form-item>
        <el-button type="primary" @click="submit(false)">追加して完了</el-button>
        <el-button v-if="dishForm.id === 0" plain @click="submit(true)">
          追加して次へ
        </el-button>
        <el-button type="info" plain @click="cancel">キャンセル</el-button>
      </el-form-item>
    </el-form>
  </el-card>
</template>

<style scoped lang="less">
h1 {
  text-align: center;
  margin: 20px;
}

.el-form {
  width: 800px;
  margin: auto;
}

.dish-img {
  width: 110px;
  height: 100px;
  object-fit: cover;
  margin-right: 20px;
}

.flavor-box {
  width: 100%;
}

.add-btn {
  display: inline-block;
  background: #409eff;
  color: #fff;
  padding: 0 20px;
  line-height: 40px;
  border-radius: 3px;
  cursor: pointer;
}

.flavor-panel {
  border: 1px solid #dfe2e8;
  padding: 15px;
  background: #fafafb;
}

.flavor-item {
  display: flex;
  align-items: flex-start;
  margin-bottom: 12px;
}

.flavor-name {
  width: 150px;
  margin-right: 15px;
}

.option-list {
  flex: 1;
}

.option-item {
  display: flex;
  align-items: center;
  margin-bottom: 6px;
}

.option-item .el-input {
  width: 120px;
  margin-right: 6px;
}

.delete-flavor {
  margin-left: 15px;
  color: #f56c6c;
  cursor: pointer;
}
</style>
