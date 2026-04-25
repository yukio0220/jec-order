// 菜品列表
export type DishItem = {
	id : number
	name : string
	pic : string
	price : number
	introduction : string
	stallId : number
	flavors : FlavorItem[]
}

// 口味列表
export type FlavorItem = {
	id : number
	name : string
	flavorOptions : {
		id : number      // ← 必须有 id
		flavorId : number
		value : string   // ← 显示用
	}[]
}

export interface FlavorOption {
	id : number
	name : string
	price : number
	flavorId : number
}

// 要添加到购物车的菜品数据，口味为string
export type DishToCartItem = {
	id : number
	name : string
	pic : string
	price : number
	detail : string
	stallId : number
	flavors ?: string
}