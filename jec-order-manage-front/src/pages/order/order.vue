<template>
	<Navbar />
	<view class="viewport">
		<!-- 分类 -->
		<view class="stalls">
			<!-- 左侧：分类列表 -->
			<scroll-view class="primary" scroll-y>
				<view v-for="(item, index) in stallList" :key="item.id" class="item"
					:class="{active: index === activeIndex}" @tap="getDishList(index)">
					<text class="name"> {{ item.name }} </text>
				</view>
			</scroll-view>
			<!-- 右侧：菜品/套餐列表 -->
			<scroll-view class="secondary" scroll-y>
				<view class="section">
					<view v-for="dish in dishList" :key="dish.id" class="dish" hover-class="none">
						<!--这行插到上述括号内 @tap="goToDetail(dish.id)" -->
						<image class="image" :src="dish.pic"></image>
						<view class="dishinfo">
							<view class="name ellipsis">{{ dish.name }}</view>
							<view class="detail ellipsis">{{ dish.detail }}</view>
							<view class="price">
								<text class="symbol">¥</text>
								<text class="number">{{ dish.price }}</text>
							</view>
							<!-- 1、选择规格(口味) -->
							<image v-if="'flavors' in dish && dish.flavors.length > 0" class="selectnorm"
								src="../../static/images/customize.png" @tap.stop="selectNorm(dish)"
								mode="scaleToFill" />
							<!-- 2、加减菜品 -->
							<view v-else-if="!dish.flavors || dish.flavors.length === 0" class="sub_add" @tap.stop="">
								<!-- 减菜按钮 -->
								<image v-if="getCopies(dish) > 0" src="../../static/icon/sub.png"
									@tap.stop="subDishAction(dish, '普通')" class="sub"></image>
								<!-- 菜品份数 -->
								<text v-if="getCopies(dish) > 0" class="dish_num">{{ getCopies(dish) }}</text>
								<!-- 加菜按钮 -->
								<image src="../../static/icon/add.png" @tap.stop="addDishAction(dish, '普通')"
									class="add" />
							</view>
						</view>
					</view>
				</view>
			</scroll-view>
		</view>
	</view>

	<!-- 菜品口味选择dialog弹窗 -->
	<view class="dialog" v-show="visible">
		<view class="flavor_pop">
			<view class="title">カスタマイズ</view>
			<scroll-view class="scroll" scroll-y>
				<!-- 双层口味数组 -->
				<view v-for="flavor in flavors" :key="flavor.id" class="flavor">
					<view class="flavor-name">{{ flavor.name }}</view>
					<view v-for="opt in flavor.flavorOptions" :key="opt.id"
						:class="{ flavorItem: true, active: selectedOptionIds.includes(opt.id) }"
						@tap="selectFlavor(flavor.id, opt.id)">
						{{ opt.value }}
					</view>
				</view>
			</scroll-view>
			<view class="addToCart" @tap="addToCart(dialogDish as DishToCartItem)">カートに入れる</view>
		</view>
		<view class="close_dialog" @click="visible = false">×</view>
	</view>

	<!-- 灰色空购物车 -->
	<view class="footer_order_buttom" v-if="cartList.length === 0">
		<view class="order_num">
			<image src="../../static/images/cart_empty.png" class="order_num_icon"></image>
		</view>
		<view class="order_price"> <text class="ico">￥</text> 0 </view>
		<view class="order_btn"> 合計￥0 </view>
	</view>
	<!-- 亮起的购物车 -->
	<view class="footer_order_buttom" @click="() => (openCartList = !openCartList)" v-else>
		<view class="order_num">
			<image src="../../static/images/cart_active.png" class="order_num_icon"></image>
			<view class="order_dish_num"> {{ CartAllnum }} </view>
		</view>
		<view class="order_price">
			<text class="ico">￥ </text> {{ parseFloat((Math.round(CartAllPrice * 100) / 100).toFixed(2)) }}
		</view>
		<view class="order_btn_active" @click.stop="submitOrder()"> 決済へ </view>
	</view>

	<!-- 底部购物车菜品列表 -->
	<view class="pop_mask" v-show="openCartList" @click="openCartList = !openCartList">
		<view class="cart_pop" @click.stop="openCartList = openCartList">
			<view class="top_title">
				<view class="tit"> カート </view>
				<view class="clear" @click.stop="clearCart()">
					<image class="clear_icon" src="../../static/icon/clear.png"></image>
					<text class="clear-des"> クリーンアップ </text>
				</view>
			</view>
			<scroll-view class="card_order_list" scroll-y scroll-top="40rpx">
				<view class="type_item" v-for="(obj, index) in cartList" :key="index">
					<view class="dish_img">
						<image mode="aspectFill" :src="obj.pic" class="dish_img_url"></image>
					</view>
					<view class="dish_info">
						<view class="dish_name"> {{ obj.name }} </view>
						<view class="dish_price"> <text class="ico">￥</text> {{ obj.price }} </view>
						<view class="dish_flavor"> {{ obj.dishFlavor || '' }} </view>
						<view class="dish_active">
							<image v-if="obj.number && obj.number > 0" src="../../static/icon/sub.png"
								@click.stop="subCartItem(obj)" class="dish_sub"></image>
							<text v-if="obj.number && obj.number > 0" class="dish_num">{{ obj.number }}</text>
							<image src="../../static/icon/add.png" class="dish_add" @click.stop="addCartItem(obj)">
							</image>
						</view>
					</view>
				</view>
				<view class="seize_seat"></view>
			</scroll-view>
		</view>
	</view>

	<view v-show="!status" class="close" @click="goBack">
		<view class="text">休業中です</view>
	</view>
</template>

<script setup lang="ts">
	import { getStatusAPI } from '@/api/shop'
	import { getStallAPI } from '@/api/stall'
	import { getDishListAPI } from '@/api/dish'
	import { addToCartAPI, subCartAPI, getCartAPI, cleanCartAPI } from '@/api/cart'
	import type { StallItem } from '@/types/stall'
	import type { DishItem, FlavorItem, DishToCartItem } from '@/types/dish'
	import type { CartDTO, CartItem } from '@/types/cart'
	import { onLoad, onShow } from '@dcloudio/uni-app'
	import { ref } from 'vue'
	import Navbar from './components/Navbar.vue'

	// ------ data ------
	// 店铺营业状态
	const status = ref(true)
	// 左侧分类列表
	const stallList = ref<StallItem[]>([])
	// 高亮下标
	const activeIndex = ref(0)
	// 高亮口味下标
	const activeFlavorIndex = ref(0)
	// 菜品/套餐列表
	const dishList = ref<(DishItem)[]>([])
	// 是否打开底部购物车列表
	const openCartList = ref(false)
	// 购物车列表
	const cartList = ref<CartItem[]>([])
	const CartAllnum = ref(0)
	const CartAllPrice = ref(0)
	// 是否显示弹窗
	const visible = ref(false)
	// 弹窗中对应的菜品和口味数据，用于加入购物车
	const dialogDish = ref<DishToCartItem>()
	const flavors = ref<FlavorItem[]>([])
	// 已选择的口味列表
	const selectedOptionIds = ref<number[]>([])



	// ------ method ------
	const getStallData = async () => {
		const res = await getStallAPI()
		console.log(res)
		stallList.value = res.data
		console.log('stallList', stallList.value)
	}

	const getDishList = async (index : number) => {
		activeIndex.value = index
		console.log('index', index)
		console.log('getList by this stall', stallList.value[index])
		const res = await getDishListAPI(stallList.value[index].id)
		console.log(res)
		dishList.value = res.data
	}

	// 只有菜品才要选择规格/口味(多种口味规格数据处理)
	const selectNorm = (dish : DishItem) => {
		// 1. 构造 dialogDish（用于后续加入购物车）
		const tmpDish = {
			id: dish.id,
			name: dish.name,
			pic: dish.pic,
			price: dish.price,
			// 注意：这里不包含 flavors，它将在 selectFlavor 中动态拼接
		} as DishToCartItem

		dialogDish.value = tmpDish

		// 2. 处理口味数据供 UI 显示
		flavors.value = dish.flavors

		// 3. 初始化默认选中项
		selectedOptionIds.value = []
		flavors.value.forEach(flavor => {
			if (flavor.flavorOptions && flavor.flavorOptions.length > 0) {
				selectedOptionIds.value.push(flavor.flavorOptions[0].id)
			}
		})

		visible.value = true
	}

	// 每行口味只能选择0或1个口味
	const selectFlavor = (flavorId : number, optionId : number) => {
		// 1. 找到当前 flavor 对应的所有 option IDs
		const currentFlavor = flavors.value.find(f => f.id === flavorId)
		if (!currentFlavor) return

		const allOptionIdsInThisFlavor = currentFlavor.flavorOptions.map(opt => opt.id)

		// 2. 过滤掉当前分类下已选的旧选项
		const filtered = selectedOptionIds.value.filter(id =>
			!allOptionIdsInThisFlavor.includes(id)
		)

		// 3. 加入新选的 optionId
		selectedOptionIds.value = [...filtered, optionId]

	}

	// 【关键】获取某菜品（含口味）在购物车中的总份数
	// dish: 当前菜品对象（可能有 flavors）
	// 返回：匹配 dishId + dishFlavor 的数量之和
	const getCopies = (dish : DishItem) : number => {
		// 如果菜品有口味，则必须通过弹窗添加，普通视图不显示 +/-，所以这里主要处理无口味情况
		if (!dish.flavors || dish.flavors.length === 0) {
			// 无口味：匹配 dishId 且 dishFlavor 为空（null 或 ''）
			return cartList.value
				.filter(item =>
					item.dishId === dish.id &&
					(!item.dishFlavor || item.dishFlavor.trim() === '')
				)
				.reduce((sum, cur) => sum + cur.number, 0)
		} else {
			// 有口味的菜品，普通视图不显示 +/-，此函数理论上不会被调用
			return 0
		}
	}
	// dialog中点击加入购物车(有口味必定是菜品dish)
	const addToCart = async (dish : DishToCartItem) => {
		const partialCart : Partial<CartDTO> = {
			dishId: dish.id,
			flavorOptionIds: selectedOptionIds.value
		}
		await addToCartAPI(partialCart)
		await getCartList()
		visible.value = false
		selectedOptionIds.value = [] // 清空
	}

	// "+"按钮，form: 购物车/普通视图中的按钮
	const addDishAction = async (dish : DishItem) => {
		// 找已有 cart 记录
		const target = cartList.value.find(
			c => c.dishId === dish.id && !c.dishFlavor
		)

		if (target) {
			// 已存在 → 用 cartId +1
			await addToCartAPI({ cartId: target.id })
		} else {
			// 不存在 → 新建 cart
			await addToCartAPI({ dishId: dish.id })
		}

		await getCartList()
	}

	// "-"按钮，form: 购物车/普通视图中的按钮
	const subDishAction = async (dish : DishItem) => {
		const target = cartList.value.find(
			c => c.dishId === dish.id && !c.dishFlavor
		)
		if (!target) return

		await subCartAPI({ cartId: target.id })
		await getCartList()
	}

	const addCartItem = async (item : CartItem) => {
		await addToCartAPI({
			cartId: item.id
		})
		await getCartList()
	}

	const subCartItem = async (item : CartItem) => {
		await subCartAPI({
			cartId: item.id
		})
		await getCartList()
	}

	// 查询获取购物车列表
	const getCartList = async () => {
		const res = await getCartAPI()
		console.log('Cart API response:', res);
		cartList.value = res.data.map(item => ({
			...item,
			// 防止 price 为 null
			price: item.price != null ? parseFloat(item.price) : 0,
			// 防止 dishFlavor 为 null
			dishFlavor: item.dishFlavor || ''
		}))
		console.log('Mapped cart list:', cartList.value);
		// 安全计算总数和总价
		CartAllnum.value = cartList.value.reduce((acc, cur) => acc + (cur.number || 0), 0)
		CartAllPrice.value = cartList.value.reduce((acc, cur) => {
			const price = cur.price || 0
			const number = cur.number || 0
			return acc + price * number
		}, 0)
		console.log('Total price of cart:', CartAllPrice.value);
		if (cartList.value.length === 0) {
			openCartList.value = false
		}
	}

	const goToDetail = (id : number) => {
		uni.navigateTo({
			url: `/pages/detail/detail?dishId=${id}`
		})
	}

	// 清空购物车
	const clearCart = async () => {
		await cleanCartAPI()
		await getCartList()
		openCartList.value = false
	}

	// 提交订单
	const submitOrder = () => {
		console.log('submitOrder')
		// 跳转到订单确认页面
		uni.navigateTo({
			url: '/pages/submit/submit',
		})
	}

	const goBack = () => {
		uni.switchTab({ url: '/pages/index/index' })
	}

	// 页面加载
	onLoad(async () => {
		const res = await getStatusAPI()
		console.log('店铺状态---------', res)
		status.value = res.data === 1 ? true : false
		await getStallData()
		await getDishList(0) // 默认加载第一个分类下的菜品列表
		await getCartList() // 获取购物车列表(一开始为空)
	})
	onShow(async () => {
		await getStallData()
		await getCartList()
	})
</script>

<style lang="less" scoped>
	.dialog {
		position: fixed;
		width: 100%;
		height: 100%;
		z-index: 1000;
		top: 0;
		left: 0;
		background: rgba(0, 0, 0, 0.6);

		.flavor_pop {
			position: relative;
			top: 50%;
			left: 50%;
			transform: translateX(-50%) translateY(-50%);
			padding: 40rpx;
			border-radius: 20rpx;
			width: 70%;
			height: 35%;
			background-color: #fff;
			justify-content: center;

			.title {
				font-size: 36rpx;
				font-weight: bold;
				margin-bottom: 10rpx;
			}

			.scroll {
				height: 80%;
				padding-bottom: 20rpx;
			}

			.flavor {
				padding: 10rpx 0;
			}

			.flavorItem {
				margin: 10rpx 20rpx 10rpx 0;
				padding: 10rpx 20rpx;
				display: inline-block;
				border: #14af67 1rpx solid;
				border-radius: 20rpx;
				text-align: center;
				font-size: 20rpx;
				color: #14af67;
				background: #fff;
			}

			.active {
				background-color: #14af67;
				color: #fff;
			}

			.addToCart {
				position: absolute;
				bottom: 20rpx;
				right: 30rpx;
				width: 150rpx;
				height: 50rpx;
				background-color: #14af67;
				color: #fff;
				font-size: 20rpx;
				text-align: center;
				line-height: 50rpx;
				border-radius: 30rpx;
			}
		}

		.close_dialog {
			position: fixed;
			top: 75%;
			left: 50%;
			transform: translateX(-50%) translateY(-50%);
			width: 60rpx;
			height: 60rpx;
			border-radius: 30rpx;
			background-color: rgba(0, 0, 0, 0.6);
			color: #fff;
			font-size: 40rpx;
			text-align: center;
			line-height: 60rpx;
		}
	}

	.setmeal_pop {
		position: relative;
		top: 50%;
		left: 50%;
		padding: 40rpx;
		transform: translateX(-50%) translateY(-50%);
		border-radius: 20rpx;
		width: 100%;
		height: 100%;
		background-color: #fff;
		justify-content: center;
	}

	.viewport {
		padding-top:20%;
		position: relative;
		height: calc(100vh - 88px); // 减去 Navbar
		margin-top: 88px; // 给内容让出空间
		display: flex;
		flex-direction: column;
		overflow: hidden;
	}

	.search {
		padding: 0 30rpx 20rpx;
		background-color: #fff;

		.input {
			display: flex;
			align-items: center;
			justify-content: space-between;
			height: 64rpx;
			padding-left: 26rpx;
			color: #8b8b8b;
			font-size: 28rpx;
			border-radius: 32rpx;
			background-color: #f3f4f4;
		}
	}

	.icon-search {
		&::before {
			margin-right: 10rpx;
		}
	}

	/* 分类 */
	.stalls {
		flex: 1;
		display: flex;
		height: 100%;
		overflow: hidden;
	}

	/* 一级分类 */
	.primary {
		overflow: hidden;
		width: 180rpx;
		flex: none;
		background-color: #f6f6f6;

		.item {
			display: flex;
			justify-content: center;
			align-items: center;
			height: 96rpx;
			font-size: 26rpx;
			color: #595c63;
			position: relative;

			&::after {
				content: '';
				position: absolute;
				left: 42rpx;
				bottom: 0;
				width: 96rpx;
				border-top: 1rpx solid #e3e4e7;
			}
		}

		.active {
			background-color: #fff;
		}
	}

	.primary .item:last-child::after,
	.primary .active::after {
		display: none;
	}

	/* 二级分类 */
	.secondary {
		height: 100%;
		background-color: #fff;

		.carousel {
			height: 200rpx;
			margin: 0 30rpx 20rpx;
			border-radius: 4rpx;
			overflow: hidden;
		}

		.panel {
			margin: 0 30rpx 0rpx;
		}

		.title {
			height: 60rpx;
			line-height: 60rpx;
			color: #333;
			font-size: 28rpx;
			border-bottom: 1rpx solid #f7f7f8;
		}

		.more {
			&::after {
				font-family: 'erabbit' !important;
				content: '\e6c2';
			}
		}

		.section {
			width: 100%;
			display: flex;
			flex-wrap: wrap;
			padding: 20rpx 0;

			.dish {
				width: 520rpx;
				margin: 10rpx 30rpx 10rpx 20rpx;
				// background-color: #f6f6f6;
				display: flex;

				image {
					width: 150rpx;
					height: 150rpx;
					border-radius: 15rpx;
				}

				.dishinfo {
					width: 300rpx;
					padding: 10rpx;
					display: flex;
					position: relative;
					flex-direction: column;
					justify-content: space-between;
					flex: 1;

					.ellipsis {
						overflow: hidden;
						text-overflow: ellipsis;
						white-space: nowrap;
					}

					.name {
						padding: 5rpx;
						font-size: 24rpx;
						color: #222;
					}

					.detail {
						padding: 5rpx;
						font-size: 18rpx;
						color: #333;
					}

					.price {
						padding: 5rpx;
						font-size: 18rpx;
						color: #cf4444;
					}

					.number {
						font-size: 24rpx;
						margin-left: 2rpx;
					}

					// image {
					//   position: absolute;
					//   right: 20rpx;
					//   bottom: 20rpx;
					//   width: 30rpx;
					//   height: 30rpx;
					// }

					.selectnorm {
						position: absolute;
						right: 20rpx;
						bottom: 10rpx;
						// width: 112rpx;
						height: 45rpx;
					}

					.sub_add {
						display: flex;
						position: absolute;
						right: 20rpx;
						bottom: 10rpx;

						.sub {
							// margin-right: 90rpx;
							width: 35rpx;
							height: 35rpx;
						}

						.add {
							width: 35rpx;
							height: 35rpx;
						}

						.dish_num {
							padding: 0 10rpx;
							line-height: 30rpx;
							font-size: 20rpx;
							font-family: PingFangSC, PingFangSC-Medium;
							font-weight: 500;
						}
					}
				}

				.name {
					padding: 5rpx;
					font-size: 22rpx;
					color: #333;
				}

				.price {
					padding: 5rpx;
					font-size: 18rpx;
					color: #cf4444;
				}

				.number {
					font-size: 24rpx;
					margin-left: 2rpx;
				}
			}
		}
	}

	.footer_order_buttom {
		position: fixed;
		display: flex;
		bottom: 48rpx;
		width: calc(100% - 60rpx);
		height: 88rpx;
		margin: 0 30rpx;
		background: rgba(0, 0, 0, 0.9);
		border-radius: 50rpx;
		box-shadow: 0px 6rpx 10rpx 0px rgba(0, 0, 0, 0.25);
		z-index: 1000;
		padding: 0rpx 10rpx;
		box-sizing: border-box;

		.order_num {
			position: relative;
			width: 120rpx;

			.order_num_icon {
				position: absolute;
				display: block;
				width: 120rpx;
				height: 120rpx;
				left: 12rpx;
				bottom: 0px;
			}

			.order_dish_num {
				position: absolute;
				display: inline-block;
				z-index: 9;
				// width: 36rpx;
				min-width: 12rpx;
				height: 36rpx;
				line-height: 36rpx;
				padding: 0 12rpx;
				left: 92rpx;
				font-size: 24rpx;
				top: -8rpx;
				// text-align: center;
				border-radius: 20rpx;
				background-color: #e94e3c;
				color: #fff;
				font-weight: 500;
			}
		}

		.order_price {
			flex: 1;
			text-align: left;
			color: #fff;
			line-height: 88rpx;
			padding-left: 34rpx;
			box-sizing: border-box;
			font-size: 36rpx;
			font-family: DIN, DIN-Medium;
			font-weight: 500;

			.ico {
				font-size: 24rpx;
			}
		}

		.order_btn {
			background-color: #d8d8d8;
			width: 204rpx;
			height: 72rpx;
			line-height: 72rpx;
			border-radius: 72rpx;
			color: #fff;
			text-align: center;
			font-weight: bold;
			margin-top: 8rpx;
		}

		.order_btn_active {
			width: 204rpx;
			height: 72rpx;
			line-height: 72rpx;
			border-radius: 72rpx;
			color: #fff;
			text-align: center;
			font-weight: bold;
			margin-top: 8rpx;
			background: #14af67;
		}
	}

	.pop_mask {
		position: fixed;
		width: 100%;
		height: 100vh;
		top: 0;
		left: 0;
		z-index: 500;
		background-color: rgba(0, 0, 0, 0.4);

		.pop {
			width: 60%;
			position: relative;
			top: 40%;
			left: 50%;
			transform: translateX(-50%) translateY(-50%);
			background: #fff;
			border-radius: 20rpx;

			.open_table_cont {
				padding-top: 60rpx;

				.cont_tit {
					font-size: 36rpx;
					color: #20232a;
					text-align: center;
				}

				.people_num_act {
					display: flex;
					width: 60%;
					margin: 0 auto;

					.red,
					.add {
						width: 112rpx;
						height: 112rpx;
					}

					.people_num {
						line-height: 112rpx;
						flex: 1;
						text-align: center;
						font-size: 30rpx;
						color: #20232a;
					}
				}
			}

			.butList {
				background: #f7f7f7;
				display: flex;
				text-align: center;
				border-radius: 20rpx;

				.define {
					flex: 1;
					font-size: 36rpx;
					line-height: 100rpx;
				}

				.cancel {
					flex: 1;
					font-size: 36rpx;
					line-height: 100rpx;
				}
			}
		}

		.cart_pop {
			width: 100%;
			position: absolute;
			bottom: 0;
			left: 0;
			height: 60vh;
			background-color: #fff;
			border-radius: 20rpx 20rpx 0 0;
			padding: 20rpx 30rpx 30rpx 30rpx;
			box-sizing: border-box;

			.top_title {
				display: flex;
				justify-content: space-between;
				border-bottom: solid 1px #ebeef5;
				padding-bottom: 20rpx;

				.tit {
					font-size: 40rpx;
					font-weight: bold;
					color: #20232a;
				}

				.clear {
					color: #999999;
					font-size: 28rpx;
					font-weight: 400;
					display: flex;
					align-items: center;
					font-family: PingFangSC, PingFangSC-Regular;

					// position: relative;
					// top: 14rpx;
					.clear_icon {
						// position: relative;
						// top: 0rpx;
						width: 30rpx;
						height: 30rpx;
						margin-right: 8rpx;
					}

					.clear-des {
						height: 56rpx;
						line-height: 56rpx;
					}
				}
			}

			.card_order_list {
				background-color: #fff;
				padding-top: 40rpx;
				box-sizing: border-box;
				height: calc(100% - 0rpx);
				flex: 1;
				position: relative;

				.type_item {
					display: flex;
					margin-bottom: 40rpx;

					.dish_img {
						width: 128rpx;
						margin-right: 30rpx;

						.dish_img_url {
							display: block;
							width: 128rpx;
							height: 128rpx;
							border-radius: 8rpx;
						}
					}

					.dish_info {
						position: relative;
						flex: 1;
						padding-bottom: 40rpx;
						border-bottom: solid 1px #ebeef5;

						.dish_name {
							font-size: 32rpx;
							color: #333333;
							font-family: PingFangSC, PingFangSC-Semibold;
							font-weight: 600;
						}

						.dish_price {
							font-size: 36rpx;
							color: #e94e3c;
							font-weight: bold;

							.ico {
								font-size: 24rpx;
							}
						}

						.dish_flavor {
							font-size: 20rpx;
							color: #666;
						}

						.dish_active {
							position: absolute;
							right: 20rpx;
							bottom: 20rpx;
							display: flex;

							.dish_add,
							.dish_sub {
								display: block;
								width: 50rpx;
								height: 50rpx;
								margin: 11rpx;
							}

							.dish_num {
								padding: 0 10rpx;
								line-height: 72rpx;
								font-size: 30rpx;
								font-family: PingFangSC, PingFangSC-Medium;
								font-weight: 500;
							}
						}
					}
				}

				&::before {
					content: '';
					position: absolute;
					width: 100vw;
					height: 120rpx;
					z-index: 99;
					background: linear-gradient(0deg, rgba(255, 255, 255, 1) 10%, rgba(255, 255, 255, 0));
					bottom: 0px;
					left: 0px;
				}

				.seize_seat {
					width: 100%;
					height: 120rpx;
				}
			}
		}

		.dish_detail_pop {
			width: calc(100vw - 160rpx);
			box-sizing: border-box;
			position: relative;
			top: 50%;
			left: 50%;
			padding: 40rpx;
			transform: translateX(-50%) translateY(-50%);
			background: #fff;
			border-radius: 20rpx;

			.div_big_image {
				width: 100%;
				height: 320rpx;
				border-radius: 10rpx;
			}

			.title {
				font-size: 40rpx;
				line-height: 80rpx;
				text-align: center;
				font-weight: bold;
			}

			.dish_items {
				height: 60vh;
			}

			.but_item {
				display: flex;
				position: relative;
				flex: 1;

				.price {
					text-align: left;
					color: #e94e3c;
					line-height: 88rpx;
					box-sizing: border-box;
					font-size: 48rpx;
					font-weight: bold;

					.ico {
						font-size: 28rpx;
					}
				}

				.active {
					position: absolute;
					right: 0rpx;
					bottom: 20rpx;
					display: flex;

					.dish_add,
					.dish_red {
						display: block;
						width: 72rpx;
						height: 72rpx;
					}

					.dish_num {
						padding: 0 10rpx;
						line-height: 72rpx;
						font-size: 30rpx;
						font-family: PingFangSC, PingFangSC-Medium;
						font-weight: 500;
					}

					.dish_card_add {
						width: 200rpx;
						line-height: 60rpx;
						text-align: center;
						font-weight: 500;
						font-size: 28rpx;
						opacity: 1;
						background: #ffc200;
						border-radius: 30rpx;
					}
				}
			}
		}

		.more_norm_pop {
			width: calc(100vw - 160rpx);
			box-sizing: border-box;
			position: relative;
			top: 50%;
			left: 50%;
			padding: 40rpx;
			transform: translateX(-50%) translateY(-50%);
			background: #fff;
			border-radius: 20rpx;

			.div_big_image {
				width: 100%;
				border-radius: 10rpx;
			}

			.title {
				font-size: 40rpx;
				line-height: 80rpx;
				text-align: center;
				font-weight: bold;
			}

			.items_cont {
				display: flex;
				flex-wrap: wrap;
				margin-left: -14rpx;
				max-height: 50vh;

				.item_row {
					.flavor_name {
						height: 40rpx;
						opacity: 1;
						font-size: 28rpx;
						font-family: PingFangSC, PingFangSC-Regular;
						font-weight: 400;
						text-align: left;
						color: #666666;
						line-height: 40rpx;
						padding-left: 10rpx;
						padding-top: 20rpx;
					}

					.flavor_item {
						display: flex;
						flex-wrap: wrap;

						.item {
							border: 1px solid #ffb302;
							border-radius: 12rpx;
							margin: 20rpx 10rpx;
							padding: 0 26rpx;
							height: 60rpx;
							line-height: 60rpx;
							font-family: PingFangSC, PingFangSC-Regular;
							font-weight: 400;
							color: #333333;
						}

						.act {
							// background: linear-gradient(144deg, #ffda05 18%, #ffb302 80%);
							background: #ffc200;
							border: 1px solid #ffc200;
							font-family: PingFangSC, PingFangSC-Medium;
							font-weight: 500;
						}
					}
				}
			}

			.but_item {
				display: flex;
				position: relative;
				flex: 1;
				padding-left: 10rpx;
				margin: 34rpx 0 -20rpx 0;

				.price {
					text-align: left;
					color: #e94e3c;
					line-height: 88rpx;
					box-sizing: border-box;
					font-size: 48rpx;
					font-family: DIN, DIN-Medium;
					font-weight: 500;

					.ico {
						font-size: 28rpx;
					}
				}

				.active {
					position: absolute;
					right: 0rpx;
					bottom: 20rpx;
					display: flex;

					.dish_add,
					.dish_red {
						display: block;
						width: 72rpx;
						height: 72rpx;
					}

					.dish_num {
						padding: 0 10rpx;
						line-height: 72rpx;
						font-size: 30rpx;
						font-family: PingFangSC, PingFangSC-Medium;
						font-weight: 500;
					}

					.dish_card_add {
						width: 200rpx;
						height: 60rpx;
						line-height: 60rpx;
						text-align: center;
						font-weight: 500;
						font-size: 28rpx;
						opacity: 1;
						// background: linear-gradient(144deg, #ffda05 18%, #ffb302 80%);
						background: #ffc200;
						border-radius: 30rpx;
					}
				}
			}
		}

		.lodding {
			position: relative;
			top: 40%;
			margin: 0 auto;
			display: flex;
			justify-content: center;
			align-items: center;

			.lodding_ico {
				width: 160rpx;
				height: 160rpx;
				border-radius: 100%;
			}
		}

		.close {
			position: absolute;
			bottom: -180rpx;
			left: 50%;
			transform: translateX(-50%);

			.close_img {
				width: 88rpx;
				height: 88rpx;
			}
		}
	}

	.close {
		position: absolute;
		top: 0;
		right: 0;
		width: 750rpx;
		height: 100%;
		z-index: 1000;
		background: rgba(0, 0, 0, 0.2);
		text-align: center;
		line-height: 40rpx;
		font-size: 24rpx;
		color: #000;

		.text {
			width: 750rpx;
			height: 200rpx;
			position: absolute;
			background-color: rgba(0, 0, 0, 0.5);
			bottom: 0;
			text-align: center;
			line-height: 200rpx;
			font-size: 40rpx;
			font-weight: bold;
			color: #fff;
		}
	}
</style>