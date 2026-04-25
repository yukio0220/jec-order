<script setup lang="ts">
import { reactive, ref } from 'vue'
import {
  getDishPageListAPI,
  updateDishStatusAPI,
  deleteDishesAPI
} from '@/api/dish'
import { getStallPageListAPI } from '@/api/stall'
import { ElMessage, ElMessageBox, ElTable } from 'element-plus'
import { useRouter } from 'vue-router'
import { useUserInfoStore } from '@/store'

/* ================= 类型 ================= */

interface DishRow {
  id: number
  name: string
  pic: string
  introduction: string
  price: number
  status: number
  stallId: number
  updateTime: string
}

interface StallOption {
  id: number
  name: string
}

/* ================= 数据 ================= */

const dishList = ref<DishRow[]>([])
const stallList = ref<StallOption[]>([])

const pageData = reactive({
  name: '',
  stallId: '',
  status: '',
  page: 1,
  pageSize: 6
})

const total = ref(0)

const options = [
  { value: '1', label: '販売開始' },
  { value: '0', label: '販売中止' }
]

const multiTableRef = ref<InstanceType<typeof ElTable>>()
const multiSelection = ref<DishRow[]>([])

const router = useRouter()
const userInfoStore = useUserInfoStore()

/* ================= 初始化 ================= */

const init = async () => {
  const { data } = await getStallPageListAPI({
    page: 1,
    pageSize: 100,
    type: 1
  })
  stallList.value = data.data.records
}

const showPageList = async () => {
  const { data } = await getDishPageListAPI(pageData)
  dishList.value = data.data.records
  total.value = data.data.total
}

init()
showPageList()

/* ================= 表格选择 ================= */

const handleSelectionChange = (val: DishRow[]) => {
  multiSelection.value = val
}

/* ================= 分页 ================= */

const handleCurrentChange = (val: number) => {
  pageData.page = val
  showPageList()
}

const handleSizeChange = (val: number) => {
  pageData.pageSize = val
  pageData.page = 1
  showPageList()
}

/* ================= 跳转 ================= */

const to_add_update = (row?: DishRow) => {
  if (row?.id) {
    router.push({ path: '/dish/add', query: { id: row.id } })
  } else {
    router.push('/dish/add')
  }
}

/* ================= 状态切换 ================= */

const change_btn = async (row: DishRow) => {
  await updateDishStatusAPI(row.id)
  ElMessage.success('変更完了しました')
  showPageList()
}

/* ================= 删除（修复误报） ================= */

const deleteBatch = (row?: DishRow) => {
  ElMessageBox.confirm(
    '本当に削除しますか？',
    'Warning',
    {
      confirmButtonText: 'OK',
      cancelButtonText: 'Cancel',
      type: 'warning'
    }
  )
    .then(async () => {
      try {
        let ids = ''

        if (row) {
          ids = String(row.id)
        } else {
          if (multiSelection.value.length === 0) {
            ElMessage.warning('削除したいメニューを選択してください')
            return
          }
          ids = multiSelection.value.map(i => i.id).join(',')
        }

        const res = await deleteDishesAPI(ids)
        console.log('Delete API response:', res)
        if (res.data.code !== 0) {
          throw new Error()
        }

        // 删除最后一条时页码回退
        if (dishList.value.length === 1 && pageData.page > 1) {
          pageData.page--
        }

        ElMessage.success('削除完了')
        showPageList()
      } catch {
        ElMessage.error('削除に失敗しました')
      }
    })
    .catch(() => {
      ElMessage.info('削除キャンセル')
    })
}
</script>

<template>
  <el-card>
    <div class="horizontal">
      <el-input size="large" class="input" v-model="pageData.name" placeholder="商品名" />
      <el-select size="large" class="input" clearable v-model="pageData.stallId" placeholder="屋台">
        <el-option v-for="item in stallList" :key="item.id" :label="item.name" :value="item.id" />
      </el-select>
      <el-select size="large" class="input" clearable v-model="pageData.status" placeholder="販売状況">
        <el-option v-for="item in options" :key="item.value" :label="item.label" :value="item.value" />
      </el-select>

      <el-button size="large" class="btn" type="success" @click="showPageList()">商品検索</el-button>
      <el-button size="large" class="btn" type="danger" :disabled="userInfoStore.userInfo?.jobId !== 1"
        @click="deleteBatch()">
        一括削除
      </el-button>
      <el-button size="large" class="btn" type="primary" @click="to_add_update()">
        商品追加
      </el-button>
    </div>

    <el-table class="table_box" ref="multiTableRef" stripe :data="dishList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" />
      <el-table-column prop="name" label="商品名" align="center" />
      <el-table-column label="写真" align="center">
        <template #default="scope">
          <img :src="scope.row.pic || '/src/assets/image/user_default.png'" />
        </template>
      </el-table-column>
      <el-table-column prop="introduction" label="詳細" align="center" />
      <el-table-column label="価格" align="center">
        <template #default="scope">￥{{ scope.row.price }}</template>
      </el-table-column>
      <el-table-column label="販売状態" align="center">
        <template #default="scope">
          <el-tag :type="scope.row.status === 1 ? 'success' : 'danger'">
            {{ scope.row.status === 1 ? '販売中' : '販売中止' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="所属屋台" align="center">
        <template #default="scope">
          {{stallList.find(item => item.id === scope.row.stallId)?.name}}
        </template>
      </el-table-column>
      <el-table-column prop="updateTime" label="前回の操作時間" align="center" />
      <el-table-column label="操作" width="300" align="center">
        <template #default="scope">
          <el-button @click="to_add_update(scope.row)" type="primary" :disabled="userInfoStore.userInfo?.jobId !== 1 &&
            userInfoStore.userInfo?.stallId !== scope.row.stallId">
            変更
          </el-button>
          <el-button style="min-width: 75px" plain :type="scope.row.status === 1 ? 'danger' : 'primary'"
            @click="change_btn(scope.row)" :disabled="userInfoStore.userInfo?.jobId !== 1 &&
              userInfoStore.userInfo?.stallId !== scope.row.stallId">
            {{ scope.row.status === 1 ? '販売中止' : '販売開始' }}
          </el-button>
          <el-button type="danger" @click="deleteBatch(scope.row)" :disabled="userInfoStore.userInfo?.jobId !== 1">
            削除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-pagination class="page" background layout="total, sizes, prev, pager, next, jumper" :total="total"
      :page-sizes="[2, 4, 6, 8]" v-model:current-page="pageData.page" v-model:page-size="pageData.pageSize"
      @current-change="handleCurrentChange" @size-change="handleSizeChange" />
  </el-card>
</template>

<style lang="less" scoped>
.el-table {
  width: 90%;
  height: 500px;
  margin: 3rem auto;
  text-align: center;
  border: 1px solid #e4e4e4;
}

:deep(.el-table tr) {
  font-size: 12px;
}

.el-button {
  width: 45px;
  font-size: 12px;
}

.el-pagination {
  justify-content: center;
}

.horizontal {
  display: flex;
  justify-content: space-around;
  align-items: center;
  margin: 0 80px;

  .input {
    width: 160px;
  }

  .btn {
    width: 120px;
  }
}

img {
  width: 50px;
  height: 50px;
  border-radius: 10px;
}
</style>
