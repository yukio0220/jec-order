// 提交订单返回的信息
export type OrderSubmitVO = Partial<{
  id: number // 订单ID
  orderAmount: number // 订单金额
  callNumber: string // 订单编号
  orderTime: Date // 下单时间
  payMethod: number
}>

// 订单信息
export type Order = Partial<{
  id: number // 订单id
  
  email: string // 下单用户id
  consignee: string // 收货人
  phone: string // 手机号
  addressDetail: string // 地址
  
  remark: string // 备注
  amount: number // 实收金额
  callNumber: string // 订单号
  
  status: number // 订单状态 1待付款 2待接单 3已接单 4派送中 5已完成 6已取消

  orderTime: Date // 下单时间
  checkoutTime: Date // 结账时间
  
  payMethod: number // 支付方式 1微信，2支付宝
  payStatus: number // 支付状态 0未支付 1已支付 2退款

  cancelReason: string // 订单取消原因
  rejectionReason: string // 订单拒绝原因
  cancelTime: Date // 订单取消时间
  
  deliveryMethod: number
  estimatedDeliveryTime: Date // 预计送达时间
  deliveryTimeType: number // 配送状态  1立即送出  0选择具体时间
  deliveryTime: Date // 送达时间
}>

// 订单详细菜品信息
export type OrderDetail = Partial<{
  id: number
  name: string // 名称
  orderId: number // 订单id
  dishId: number // 菜品id
  dishFlavor: string // 口味
  number: number // 数量
  amount: number // 金额
  pic: string // 图片
}>

// 订单分页条件
export type OrderPageDTO = {
  page: number // 当前页
  pageSize: number // 每页显示数量
  // number: string // 订单号
  // phone: string // 手机号
  status?: number // 订单状态 1待付款 2待接单 3已接单 4派送中 5已完成 6已取消
  // beginTime: Date // 开始时间
  // endTime: Date // 结束时间
  // email: number // 用户id
}

// 订单所有信息
export type OrderVO = Order & {
  orderDetailList: OrderDetail[]
}

// 分页接口
export type PageVO<T> = {
  total: number
  records: T[]
}

// 支付信息
export type OrderPaymentDTO = {
  callNumber: string // 订单号
  payMethod: number // 支付方式 1微信，2支付宝
}
