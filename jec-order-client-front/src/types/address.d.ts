export type Address = {
  id?: number
  email?: string
  consignee?: string // 荷受人
  phone?: string
  detail?: string
  isDefault?: number
}

// picker中具体省市区类型
export type SimpleAddress = {
  label?: string // 标签
  value?: string // 对应编号
}
