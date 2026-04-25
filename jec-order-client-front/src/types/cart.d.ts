// 分类列表
export type CartDTO = Partial<{
  dishId: number
  dishFlavor: string
}>

// 购物车列表
export type CartItem = {
  id: number
  name: string
  email: string
  dishId: number
  dishFlavor: string
  number: number
  amount: number
  pic: string
  createTime: string
}
