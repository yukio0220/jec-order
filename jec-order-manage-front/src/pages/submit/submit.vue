<template>
	<view class="order_content">
		<scroll-view class="order_content_box" scroll-y scroll-top="0rpx">
			<view class="delivery-method">
				<view class="method-item" :class="{ active: deliveryMethod === 0 }" @click="selectDeliveryMethod(0)">
					ご来店受け取り
				</view>
				<view class="method-item" :class="{ active: deliveryMethod === 1 }" @click="selectDeliveryMethod(1)">
					配達
				</view>
			</view>
			<!-- 地址栏 -->
			<view class="new_address" v-if="deliveryMethod === 1">
				<!-- 上部 -->
				<view class="top" @click="goAddress">
					<view v-if="!address" class="address_name_disabled"> 届け先を選択してください </view>
					<view v-if="addressId" class="address_name">
						<view class="address">
							<!-- <text class="tag tag4">{{ addressId || '未選択' }}</text> -->
							<text class="word">{{ address }}</text>
						</view>
						<view class="name">
							<text class="name_1">{{ consignee }}</text>
							<text class="name_2">{{ phoneNumber }}</text>
						</view>
					</view>
					<view class="address_image">
						<image class="to_right" src="../../static/icon/toRight.png"></image>
					</view>
				</view>
			</view>
			<view class="order_list time-picker">
				<view class="bottom_text">
					<view class="text_left">受取見込時間</view>

					<picker mode="selector" :range="timeOptions" :value="timeIndex" @change="onTimeChange">
						<view class="text_right">
							{{ arrivalTime }}
						</view>
					</picker>

					<view class="right_image">
						<image class="to_right" src="../../static/icon/toRight.png"></image>
					</view>
				</view>
			</view>
			<!-- 两个白框栏 -->
			<view class="order_list_cont">
				<!-- 1、订单菜品列表 -->
				<view class="order_list">
					<view class="word_text">
						<text class="word_style">注文明細</text>
					</view>
					<view class="order-type">
						<view class="type_item" v-for="(obj, index) in cartList" :key="index">
							<view class="dish_img">
								<image mode="aspectFill" :src="obj.pic" class="dish_img_url"></image>
							</view>
							<view class="dish_info">
								<view class="dish_name"> {{ obj.name }} </view>
								<view v-if="obj.dishFlavor" class="dish_flavor"> {{ obj.dishFlavor }} </view>
								<view class="dish_amount">
									<text v-if="obj.number && obj.number > 0" class="dish_number">x
										{{ obj.number }}</text>
								</view>
								<view class="dish_price"> <text class="ico">￥</text> {{ obj.price }} </view>
							</view>
						</view>
						<view class="word_text" v-if="deliveryMethod === 1">
							<view class="word_left">パッケージ料</view>
							<view class="word_right">￥{{ CartAllNumber*10 }}</view>
						</view>
						<view class="word_text" v-if="deliveryMethod === 1">
							<view class="word_left">配達料</view>
							<view class="word_right">￥100</view>
						</view>
						<view class="all_price">
							<text class="word_right">合計 ￥{{ CartAllPrice }}</text>
						</view>

					</view>
				</view>
				<!-- 支付方式选择 -->
				<view class="pay-method-section" v-if="filteredPayMethods.length">
					支払い方法
					<view v-for="method in filteredPayMethods" :key="method.value" class="pay-item"
						:class="{ active: payMethod === method.value }" @click="selectPayMethod(method.value)">
						<image v-if="method.icon" :src="method.icon" class="pay-icon" />
						<text class="pay-name">{{ method.name }}</text>
					</view>
				</view>
				<!-- 2、备注+餐具份数+发票 -->
				<view class="order_list">
					<view class="bottom_text" @click="goRemark">
						<view class="text_left">備考</view>
						<view class="text_right">{{ remark || 'ご要求を入力してください' }}</view>
						<view class="right_image">
							<image class="to_right" src="../../static/icon/toRight.png"></image>
						</view>
					</view>
				</view>
			</view>
		</scroll-view>
		<!-- 底部购物车 -->
		<view class="footer_order_buttom order_form">
			<view class="order_number">
				<image src="../../static/images/cart_active.png" class="order_number_icon"></image>
				<view class="order_dish_num"> {{ CartAllNumber }} </view>
			</view>
			<view class="order_price">
				<text class="ico">￥ </text> {{ parseFloat((Math.round(CartAllPrice * 100) / 100).toFixed(2)) }}
			</view>
			<view class="order_but">
				<view class="order_but_rit" @click="payOrderHandle()"> 決済へ </view>
			</view>
		</view>
		<view class="mask-box"></view>

	</view>
</template>

<script lang="ts" setup>
	import { getDefaultAddressAPI } from '@/api/address'
	import { getCartAPI } from '@/api/cart'
	import { submitOrderAPI, getUnPayOrderAPI } from '@/api/order'
	import type { CartItem } from '@/types/cart'
	import { useAddressStore } from '@/stores/modules/address'
	import { onLoad, onShow } from '@dcloudio/uni-app'
	import { ref, computed } from 'vue'

	const deliveryMethod = ref<0 | 1>(1)

	// store
	const store = useAddressStore()

	// 购物车列表
	const cartList = ref<CartItem[]>([])
	const CartAllNumber = ref(0)
	const CartAllPrice = ref(0)

	// 收货地址信息，如果有选择好后跳回来，则在路径参数里拿到这个address地址信息
	const address = ref('')
	const consignee = ref('')
	const phoneNumber = ref('')

	// 预计送达时间
	const estimatedDeliveryTime = ref('')
	const remark = ref('')
	const arrivalTime = ref('')
	const addressId = ref(0)

	// 支付方式配置（可从 API 获取，这里写死示例）
	const payMethods = ref([
		{ value: 1, name: '現金', icon: '' }, // 现金无图标或可加本地路径
		{ value: 2, name: 'クレジットカード', icon: '' },
		{ value: 3, name: 'PayPay', icon: '' },
		// 可继续添加
	])

	// 当前选中的支付方式（默认 0 表示未选）
	const payMethod = ref<number>(0)

	// 配送时不显示现金（value === 1）
	const filteredPayMethods = computed(() => {
		if (deliveryMethod.value === 1) {
			return payMethods.value.filter(m => m.value !== 1)
		}
		return payMethods.value
	})

	const selectPayMethod = (value : number) => {
		payMethod.value = value
	}

	// 可选时间列表（picker 用）
	const timeOptions = ref<string[]>([])
	// picker 当前选中 index
	const timeIndex = ref(0)

	const calcTotalPrice = () => {
		// 1. 菜品总价
		const goodsTotal = cartList.value.reduce((acc, cur) => {
			const price = Number(cur.price) || 0
			const number = Number(cur.number) || 0
			return acc + price * number
		}, 0)

		// 2. 外送才有的费用
		let extraFee = 0
		if (deliveryMethod.value === 1) {
			// 打包费：10 / 份
			extraFee += CartAllNumber.value * 10
			// 配送费
			extraFee += 100
		}

		CartAllPrice.value = goodsTotal + extraFee
	}
	// 查询获取购物车列表
	const getCartList = async () => {
		const res = await getCartAPI()
		console.log('初始化购物车列表', res)
		cartList.value = res.data
		// 计算总数量
		CartAllNumber.value = cartList.value.reduce((acc, cur) => acc + cur.number, 0)
		// 计算总价格
		calcTotalPrice()
		console.log('CartAllNumber', CartAllNumber.value)
		console.log('CartAllPrice', CartAllPrice.value)
	}

	onLoad(async (options : any) => {
		if (deliveryMethod.value === 1) {
			// 先加载默认地址(如果有的话)
			await getAddressBookDefault()
		}
		// 再看看路径参数有没有传过来的地址，有的话以这个地址为准
		console.log('options', options)
		if (options.address && deliveryMethod.value === 1) {
			const addressObj = JSON.parse(options.address)
			console.log('获取新的地址啊！addressObj', addressObj)
			addressId.value = addressObj.id
			address.value = addressObj.detail
			phoneNumber.value = addressObj.phone
			consignee.value = addressObj.consignee
		} else if (options.remark) {
			remark.value = options.remark
		}
		console.log('我地址id赋值了啊1-------------', addressId.value)
		// 获取购物车列表
		await getCartList()
		generateTimeOptions()
	})

	onShow(async (options : any) => {
		console.log('options', options)
		await getCartList()
	})

	// 日期转字符串格式
	const DateToStr = (date : Date) => {
		var year = date.getFullYear() //年
		var month = date.getMonth() //月
		var day = date.getDate() //日
		var hours = date.getHours() //时
		var min = date.getMinutes() //分
		var second = date.getSeconds() //秒
		return (
			year +
			'-' +
			(month + 1 > 9 ? month + 1 : '0' + (month + 1)) +
			'-' +
			(day > 9 ? day : '0' + day) +
			' ' +
			(hours > 9 ? hours : '0' + hours) +
			':' +
			(min > 9 ? min : '0' + min) +
			':' +
			(second > 9 ? second : '0' + second)
		)
	}

	const formatTime = (date : Date) => {
		const h = date.getHours().toString().padStart(2, '0')
		const m = date.getMinutes().toString().padStart(2, '0')
		return `${h}:${m}`
	}

	const generateTimeOptions = () => {
		const now = new Date()
		const options : string[] = []

		// 起始时间
		const start = new Date(now)
		if (deliveryMethod.value === 1) {
			// 配送：30 分钟后
			start.setMinutes(start.getMinutes() + 30)
		}
		// 堂食：从现在开始（不加）

		// 结束时间 = 当前 + 2 小时
		const end = new Date(now)
		end.setHours(end.getHours() + 2)

		// 最晚 16:50
		const limit = new Date(now)
		limit.setHours(16, 50, 0, 0)

		const finalEnd = end < limit ? end : limit

		// 对齐到 10 分钟
		start.setMinutes(Math.ceil(start.getMinutes() / 10) * 10)
		start.setSeconds(0)

		while (start <= finalEnd) {
			options.push(formatTime(start))
			start.setMinutes(start.getMinutes() + 10)
		}

		timeOptions.value = options

		if (options.length === 0) {
			// 已过可预约时间
			timeOptions.value = []
			arrivalTime.value = '本日は受付終了'
			estimatedDeliveryTime.value = ''
			return
		}

		// 默认选中第一个
		timeIndex.value = 0
		arrivalTime.value = options[0]
		estimatedDeliveryTime.value = buildFullDateTime(options[0])
	}

	const onTimeChange = (e : any) => {
		timeIndex.value = e.detail.value
		arrivalTime.value = timeOptions.value[timeIndex.value]
		estimatedDeliveryTime.value = buildFullDateTime(arrivalTime.value)
	}

	const buildFullDateTime = (time : string) => {
		const date = new Date()
		const [h, m] = time.split(':')
		date.setHours(Number(h), Number(m), 0)
		return DateToStr(date)
	}

	const selectDeliveryMethod = (method : 0 | 1) => {
		deliveryMethod.value = method

		if (method === 1 && payMethod.value === 1) {
			payMethod.value = 0
		}

		if (method === 0) {
			// 堂食
			address.value = ''
			addressId.value = 0
			consignee.value = ''
			phoneNumber.value = ''
		} else {
			// 配送（必要的话可以在这里拉默认地址）
			getAddressBookDefault()
		}

		// ⚠️ 切换方式后，一定要重新算时间和金额
		generateTimeOptions()
		calcTotalPrice()
	}

	// 默认地址查询
	const getAddressBookDefault = async () => {
		const res = await getDefaultAddressAPI()
		if (res.code === 0) {
			console.log('默认地址', res.data)
			addressId.value = 0
			address.value = res.data.detail || '' as string
			phoneNumber.value = res.data.phone as string
			consignee.value = res.data.consignee as string
			addressId.value = res.data.id as number
		}
	}

	// 去地址页面
	const goAddress = () => {
		// 记录等下跳转到地址管理后，选好地址要返回当前这个订单页面
		store.addressBackUrl = '/pages/submit/submit'
		uni.redirectTo({
			url: '/pages/address/address',
		})
	}

	// 去备注页面
	const goRemark = () => {
		uni.redirectTo({
			url: '/pages/remark/remark',
		})
	}

	// 支付下单
	const payOrderHandle = async () => {
		if (payMethod.value === 0) {
			uni.showToast({
				title: 'お支払い方法を選択してください',
				icon: 'none'
			})
			return
		}
		// 先去后端查询一下是否有未支付但没取消的订单，如果有的话无法下单
		const unPayRes = await getUnPayOrderAPI()
		console.log('未支付订单', unPayRes)
		if (unPayRes.data !== 0) {
			console.log('有未支付订单', unPayRes.data)
			uni.showToast({
				title: '有未支付订单，请先支付或取消！',
				icon: 'none',
			})
			return false
		}
		if (deliveryMethod.value === 1 && !address.value) {
			uni.showToast({
				title: '请选择收货地址',
				icon: 'none',
			})
			return
		}
		console.log('我传地址id了啊2--------------', addressId.value)
		const params = {
			deliveryMethod: deliveryMethod.value,
			payMethod: payMethod.value,
			addressId: deliveryMethod.value === 1 ? addressId.value : null,
			remark: remark.value,
			estimatedDeliveryTime: estimatedDeliveryTime.value, // 预计到达时间
			deliveryTimeType: timeIndex.value === 0 ? 0 : 1,
			amount: CartAllPrice.value,
		}
		console.log('生成订单params', params)
		const res = await submitOrderAPI(params)
		if (res.code === 0) {
			console.log('订单生成成功', res.data)
			// 此时订单已生成，跳转到支付页面
			// uni.navigateTo({url: '/pages/order/success'})
			uni.redirectTo({
				url:
					'/pages/pay/pay?' +
					'orderId=' +
					res.data!.id +
					'&orderAmount=' +
					res.data!.orderAmount +
					'&callNumber=' +
					res.data!.callNumber +
					'&orderTime=' +
					res.data!.orderTime +
					'&payMethod=' +
					res.data!.payMethod
			})
		} else {
			uni.showToast({
				title: res.msg || '操作失敗しました',
				icon: 'none',
			})
		}
	}
</script>

<style lang="less" scoped>
	.order_content {
		height: 100vh;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: 20rpx 0 200rpx 0;
		position: relative;
		background-color: #cceeff;

		.order_content_box {
			width: 100%;
			height: 100%;

			// 不知道为啥要加这个，才有底部的padding出现
			.blank {
				height: 1rpx;
			}
		}

		box-sizing: border-box;

		.restaurant_info_box {
			position: relative;
			width: 100%;
			height: 160rpx;

			// 注释掉背景色
			.restaurant_info {
				position: absolute;
				z-index: 9;
				left: 30rpx;
				// transform: translateX(-50%);
				display: flex;
				width: calc(100% - 60rpx);
				// margin:0 auto;
				background: rgba(255, 255, 255, 0.97);
				box-shadow: 0px 4rpx 10rpx 0px rgba(69, 69, 69, 0.1);
				border-radius: 16rpx;
				padding: 40rpx;
				box-sizing: border-box;

				.left_info {
					flex: 1;

					.title {
						font-size: 36rpx;
					}

					.position {
						font-size: 36rpx;
					}
				}

				.restaurant_logo {
					.restaurant_logo_img {
						display: block;
						width: 320rpx;
						height: 120rpx;
						border-radius: 16rpx;
					}
				}
			}
		}

		.delivery-method {
			display: flex;
			width: 730rpx;
			margin: 0 auto 20rpx;
			background: #fff;
			border-radius: 12rpx;
			overflow: hidden;

			.method-item {
				flex: 1;
				height: 88rpx;
				line-height: 88rpx;
				text-align: center;
				font-size: 30rpx;
				color: #666;
				background: #f6f6f6;

				&.active {
					background: #22bbff;
					color: #fff;
					font-weight: 500;
				}
			}
		}

		// 地址栏
		.new_address {
			width: 730rpx;
			height: 150rpx;
			background-color: #fff;
			margin: 0 auto;
			border-radius: 12rpx;
			z-index: 10;
			margin-bottom: 20rpx;
			display: flex;
			flex-direction: column;

			// 上部
			.top {
				margin: 0 22rpx 0 30rpx;
				flex: 1;
				display: flex;

				// align-items: center;
				.address_name {
					flex: 1;
					// display: flex;
					// flex-direction: column;
					overflow: hidden;

					.address {
						// flex: 1;
						height: 50rpx;
						line-height: 50rpx;
						margin-top: 22rpx;
						overflow: hidden;
						text-overflow: ellipsis;
						white-space: nowrap;

						// 标签
						.tag {
							display: inline-block;
							width: 70rpx;
							height: 45rpx;
							border-radius: 4rpx;
							margin-right: 20rpx;
							font-size: 25rpx;
							line-height: 45rpx;
							color: #333333;
							text-align: center;
							background: #e1f1fe;
						}

						.tag2 {
							background: #fef8e7;
						}

						.tag3 {
							background: #e7fef8;
						}

						.tag4 {
							background: #fee7e7;
						}

						.word {
							vertical-align: middle;
							opacity: 1;
							font-size: 32rpx;
							font-family: PingFangSC, PingFangSC-Medium;
							font-weight: 550;
							color: #20232a;
						}
					}

					.name {
						// flex: 1;
						height: 34rpx;
						line-height: 34rpx;
						margin-top: 8rpx;

						.name_1,
						.name_2 {
							opacity: 1;
							font-size: 26rpx;
							font-family: PingFangSC, PingFangSC-Regular;
							font-weight: 400;
							text-align: center;
							color: #333333;
						}

						.name_2 {
							margin-left: 10rpx;
						}
					}
				}

				.address_name_disabled {
					flex: 1;
					font-size: 32rpx;
					font-family: PingFangSC, PingFangSC-Regular;
					font-weight: 400;
					color: #bdbdbd;
					align-self: center;
				}

				.address_image {
					width: 80rpx;
					height: 100%;
					position: relative;

					.to_right {
						width: 30rpx;
						height: 30rpx;
						vertical-align: middle;
						margin-bottom: 10rpx;
						position: absolute;
						top: 50%;
						right: 6rpx;
						transform: translateY(-50%);
					}
				}
			}
		}

		/* ===== 预计时间选择 ===== */
		.time-picker {
			border-radius: 15rpx;
			background-color: #fff;
			width: 730rpx;
			margin: 0 auto 20rpx;
			box-sizing: border-box;
		}

		.time-picker .bottom_text {
			display: flex;
			align-items: center;
			height: 100rpx;
			line-height: 100rpx;
			margin: 0 20rpx 0 30rpx;
		}

		.time-picker .text_left {
			width: 30%;
			font-size: 32rpx;
			color: #333;
			font-weight: 500;
		}

		/* picker 本体 */
		.time-picker picker {
			flex: 1;
			height: 100%;
		}

		/* 显示时间 */
		.time-picker .text_right {
			width: 100%;
			font-size: 28rpx;
			color: #22bbff;
			text-align: right;
			padding-right: 20rpx;
			box-sizing: border-box;
			font-weight: 500;
		}

		/* 右侧箭头 */
		.time-picker .right_image {
			width: 30rpx;
			height: 100%;
			position: relative;
			flex-shrink: 0;
		}

		.time-picker .right_image .to_right {
			width: 30rpx;
			height: 30rpx;
			position: absolute;
			top: 50%;
			right: 0;
			transform: translateY(-50%);
		}


		// 订单container，包括订单明细+备注
		.order_list_cont {
			width: 730rpx;
			margin: 0 auto;

			// 订单明细/备注 的白色圆角矩形容器
			.order_list {
				border-radius: 15rpx;
				background-color: #fff;
				width: 100%;
				height: 100%;
				box-sizing: border-box;
				position: relative;
				margin-bottom: 20rpx;

				&:last-child {
					margin-bottom: 176rpx;
				}

				// 菜品列表
				.order-type {
					padding: 40rpx 0 10rpx 0;

					// 菜品列表的每个元素
					.type_item {
						display: flex;
						margin-bottom: 30rpx;

						.dish_img {
							width: 100rpx;
							margin: 0 20rpx 0 32rpx;

							.dish_img_url {
								display: block;
								width: 100rpx;
								height: 100rpx;
								border-radius: 8rpx;
							}
						}

						.dish_info {
							position: relative;
							flex: 1;
							margin-right: 20rpx;

							// margin: 0 20rpx 20rpx 0;
							// margin-bottom: 200rpx;
							.dish_name {
								font-size: 30rpx;
								font-weight: bold;
								color: #20232a;
							}

							.dish_flavor {
								font-size: 24rpx;
								color: #818693;
								height: 30rpx;
								line-height: 30rpx;
								margin-top: 10rpx;
							}

							.dish_amount {
								font-size: 24rpx;
								color: #818693;
								height: 30rpx;
								line-height: 30rpx;
								margin-top: 10rpx;

								.ico {
									font-size: 24rpx;
								}

								.dish_number {
									padding: 10rpx 0;
									font-size: 24rpx;
								}
							}

							.dish_price {
								position: absolute;
								right: 20rpx;
								bottom: 40rpx;
								display: flex;
								font-size: 32rpx;
								color: #e94e3c;
								font-family: DIN, DIN-Medium;
								font-weight: 500;

								.ico {
									line-height: 42rpx;
									font-size: 24rpx;
								}
							}
						}
					}
				}

				.seize_seat {
					width: 100%;
					height: 98rpx;
				}

				.word_text {
					display: flex;
					align-items: center;
					margin: 0 20rpx 0 30rpx;
					border-bottom: 1px solid #efefef;
					height: 120rpx;
					line-height: 120rpx;

					.word_left {
						width: 50%;
						height: 44rpx;
						opacity: 1;
						font-size: 32rpx;
						text-align: left;
						color: #333333;
						line-height: 44rpx;
						letter-spacing: 0px;
					}

					.word_right {
						width: 50%;
						height: 44rpx;
						opacity: 1;
						font-size: 32rpx;
						text-align: right;
						color: #333333;
						line-height: 44rpx;
						letter-spacing: 0px;
						padding-right: 20rpx;
					}
				}

				.all_price {
					margin: 0 16rpx 0 22rpx;
					height: 120rpx;
					line-height: 120rpx;

					.word_right {
						height: 44rpx;
						opacity: 1;
						font-size: 32rpx;
						text-align: left;
						color: #333333;
						line-height: 44rpx;
						letter-spacing: 0px;
						padding-left: 500rpx;
					}
				}

				.bottom_text {
					display: flex;
					align-items: center;
					margin: 0 20rpx 0 30rpx;
					height: 100rpx;
					line-height: 100rpx;

					.text_left {
						width: 30%;
						height: 44rpx;
						opacity: 1;
						font-size: 32rpx;
						text-align: left;
						color: #333333;
						line-height: 44rpx;
						letter-spacing: 0px;
					}

					.text_right {
						width: 70%;
						height: 44rpx;
						font-size: 24rpx;
						text-align: right;
						color: #666666;
						line-height: 44rpx;
						letter-spacing: 0px;
						padding-right: 20rpx;
						overflow: hidden;
						text-overflow: ellipsis;
						white-space: nowrap;
					}

					.right_image {
						width: 30rpx;
						height: 100%;
						position: relative;

						.to_right {
							width: 30rpx;
							height: 30rpx;
							vertical-align: middle;
							margin-bottom: 10rpx;
							position: absolute;
							top: 50%;
							right: 6rpx;
							transform: translateY(-50%);
						}
					}
				}
			}
		}

		/* ===== 支付方式 ===== */
		.pay-method-section {
			margin: 0 auto 20rpx;
			width: 730rpx;
			background: #fff;
			border-radius: 15rpx;
			padding: 30rpx;
			box-sizing: border-box;

			font-size: 32rpx;
			font-weight: 500;
			color: #333;

			/* 标题和选项分开 */
			.pay-item {
				margin-top: 24rpx;
				display: flex;
				align-items: center;
				height: 96rpx;
				padding: 0 30rpx;
				border-radius: 12rpx;
				background: #f7f8fa;
				border: 2rpx solid transparent;
				box-sizing: border-box;
				transition: all 0.2s ease;

				/* 图标 */
				.pay-icon {
					width: 48rpx;
					height: 48rpx;
					margin-right: 20rpx;
					flex-shrink: 0;
				}

				/* 名称 */
				.pay-name {
					flex: 1;
					font-size: 30rpx;
					color: #333;
				}

				/* 右侧圆点（未选中） */
				&::after {
					content: '';
					width: 36rpx;
					height: 36rpx;
					border-radius: 50%;
					border: 2rpx solid #ccc;
					box-sizing: border-box;
				}

				/* 选中态 */
				&.active {
					background: rgba(34, 187, 255, 0.08);
					border-color: #22bbff;

					.pay-name {
						color: #22bbff;
						font-weight: 500;
					}

					&::after {
						border-color: #22bbff;
						background: #22bbff;
					}
				}

				/* 点击反馈 */
				&:active {
					transform: scale(0.98);
				}
			}
		}

		.footer_order_buttom {
			position: fixed;
			display: flex;
			bottom: 48rpx;
			width: calc(100% - 60rpx);
			height: 88rpx;
			margin: 0 auto;
			background: rgba(0, 0, 0, 0.9);
			border-radius: 50rpx;
			box-shadow: 0px 6rpx 10rpx 0px rgba(0, 0, 0, 0.25);
			z-index: 999;
			padding: 0rpx 10rpx;
			box-sizing: border-box;

			.order_number {
				position: relative;
				width: 120rpx;

				.order_number_icon {
					position: absolute;
					display: block;
					width: 120rpx;
					height: 118rpx;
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
				font-weight: bold;

				.ico {
					font-size: 24rpx;
				}
			}

			.order_but {
				// background-color: #d8d8d8;
				// width: 364rpx;
				height: 72rpx;
				line-height: 72rpx;
				border-radius: 72rpx;
				text-align: center;
				margin-top: 8rpx;
				display: flex;

				.order_but_left {
					flex: 1;
					background-color: #473d26;
					color: #ffb302;
					border-radius: 72rpx 0 0 72rpx;
				}

				.order_but_rit {
					// flex: 1;
					width: 200rpx;
					border-radius: 72rpx;
					background: #22bbff;
					font-size: 30rpx;
					font-family: PingFangSC, PingFangSC-Medium;
					font-weight: 500;
					color: #fff;
				}
			}
		}

		.pop_mask {
			position: fixed;
			width: 100%;
			height: 100vh;
			top: 0;
			left: 0;
			z-index: 999;
			background-color: rgba(0, 0, 0, 0.4);

			.cook_pop {
				width: 100%;
				height: 60vh;
				position: absolute;
				bottom: 0;
				left: 0;
				background-color: #fff;
				border-radius: 20rpx 20rpx 0 0;
				padding: 20rpx 30rpx 30rpx 30rpx;
				box-sizing: border-box;

				.top_title {
					// display: flex;
					// flex-direction: row;
					position: relative;
					// justify-content: space-between;
					border-bottom: solid 1px #ebeef5;
					padding-bottom: 20rpx;

					.title {
						width: 100%;
						text-align: center;
						font-size: 30rpx;
						line-height: 50rpx;
						font-weight: bold;
						color: #20232a;
					}

					.tips {
						width: 100%;
						text-align: center;
						font-size: 20rpx;
						line-height: 40rpx;
						color: #999999;
					}

					.close {
						position: absolute;
						top: 20rpx;
						right: 0;

						.close_img {
							width: 40rpx;
							height: 40rpx;
						}
					}
				}

				.picker {
					width: 100%;
					height: 400rpx;
				}

				.comfirm {
					display: flex;
					justify-content: space-between;
					align-items: center;
					// margin-top: 20rpx;
					width: 600rpx;
					margin: 20rpx auto;
					background-color: #fea;
					border-radius: 10rpx 10rpx 30rpx 30rpx;

					.after_action {
						// height: 200rpx;
						font-size: 24rpx;
						line-height: 60rpx;
						color: #999999;

						.checkbox {
							padding: 10rpx;

							radio .wx-radio-input {
								width: 30rpx;
								height: 30rpx;
								border-radius: 50%;
							}
						}

						.comfirm_btn {
							width: 600rpx;
							height: 80rpx;
							line-height: 80rpx;
							border-radius: 40rpx;
							background: #00aaff;
							color: #fff;
							font-size: 30rpx;
							text-align: center;
							letter-spacing: 0px;
							display: flex;
							align-items: center;
							justify-content: center;
						}
					}
				}
			}
		}

		.mask-box {
			position: absolute;
			height: 176rpx;
			width: 100%;
			bottom: 0;
			background-color: #f6f6f6;
			opacity: 0.5;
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

				.dish_number {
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

				.dish_number {
					line-height: 72rpx;
					font-size: 24rpx;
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
</style>