<template>
	<view class="white_box">
		<view class="orderDetail">{{ statusList[order.status as number].name }}</view>
		<view class="time_box" v-if="order.status === 1">
			<view class="time" v-if="countdownStore.showM <= 0 && countdownStore.showS <= 0">タイムオーバーです。</view>
			<view class="time" v-else>
				残り決済時間
				<uni-countdown color="#888" :show-day="false" :show-hour="false" :minute="countdownStore.showM"
					:second="countdownStore.showS"></uni-countdown>
			</view>
		</view>
		<view class="btn_box">
			<!-- 1待付款 2待接单 3已接单 4派送中 5已完成 6已取消 -->
			<view class="reOrder" v-if="(order.status as number) <= 2" @click="cancelOrder">キャンセル</view>
			<view class="toPay" v-if="order.status === 1 && (countdownStore.showM > 0 || countdownStore.showS > 0)"
				@click="toPay">決済へ
			</view>
<!-- 			<view class="pushOrder" v-if="order.status === 2" @click="pushOrder">催促する</view> -->
			<view class="reOrder" v-if="order.status === 2 || order.status === 6" @click="reOrder">再注文</view>
		</view>
	</view>
	<!-- 1、订单菜品列表 -->
	<view class="white_box">
		<view class="word_text">
			<text class="word_style">JecOrder</text>
		</view>
		<view class="order-type">
			<view class="type_item" v-for="(obj, index) in order.orderDetailList" :key="index">
				<view class="dish_img">
					<image mode="aspectFill" :src="obj.pic" class="dish_img_url"></image>
				</view>
				<view class="dish_info">
					<view class="dish_name"> {{ obj.name }} </view>
					<view v-if="obj.dishFlavor" class="dish_flavor"> {{ obj.dishFlavor }} </view>
					<view class="dish_amount">
						<text v-if="obj.number && obj.number > 0" class="dish_number">x {{ obj.number }}</text>
					</view>
					<view class="dish_price"> <text class="ico">￥</text> {{ obj.price }} </view>
				</view>
			</view>
			<view class="word_text" v-if="!isPickup">
				<view class="word_left">パッケージ料</view>
				<view class="word_right">￥{{ packageFee }}</view>
			</view>
			<view class="word_text" v-if="!isPickup">
				<view class="word_left">配達料</view>
				<view class="word_right">￥{{ deliveryFee }}</view>
			</view>
			<view class="all_price">
				<text class="word_right">合計 ￥{{ order.amount }}</text>
			</view>
		</view>
	</view>
	<view class="white_box">
		<view class="text_center" @click="connectShop">お問い合わせする</view>
	</view>
	<!-- 2、备注+餐具份数+发票 -->
	<view class="white_box">
		<view class="bottom_text">
			<view class="text_left">備考</view>
			<view class="text_right">{{ order.remark }}</view>
		</view>
	</view>
	<view class="white_box">
		<view class="bottom_text">
			<view class="text_left">注文番号</view>
			<view class="text_right">{{ order.callNumber }}</view>
		</view>
		<view class="bottom_text">
			<view class="text_left">注文時間</view>
			<view class="text_right">{{ order.orderTime }}</view>
		</view>
		<view class="bottom_text">
			<view class="text_left">{{ isPickup ? '受取方法' : '届け先' }}</view>
			<view class="text_right">{{ isPickup ? '店頭受け取り' : order.addressDetail }}</view>
		</view>
	</view>

	<!-- 催单massageBox -->
	<pushMsg ref="childComp"></pushMsg>
</template>

<script lang="ts" setup>
	import pushMsg from '../../components/message/pushMsg.vue'
	import { ref, reactive, computed } from 'vue'
	import { onLoad } from '@dcloudio/uni-app'
	import { getOrderAPI, cancelOrderAPI, reOrderAPI, urgeOrderAPI, payOrderAPI } from '@/api/order'
	import { getDishListAPI } from '@/api/dish'
	import { cleanCartAPI } from '@/api/cart'
	import { useCountdownStore } from '@/stores/modules/countdown'
	import type { Order, OrderVO } from '@/types/order'

	const childComp : any = ref(null)

	const statusList = [
		{
			status: 0,
			name: 'すべての注文',
		},
		{
			status: 1,
			name: '未払い',
		},
		{
			status: 2,
			name: '受付待ち',
		},
		{
			status: 3,
			name: '配達待ち',
		},
		{
			status: 4,
			name: '配達中',
		},
		{
			status: 5,
			name: '完了',
		},
		{
			status: 6,
			name: 'キャンセル',
		},
	]

	const countdownStore = useCountdownStore()

	// 是否自取
	const isPickup = computed(() => order.deliveryMethod === 0)

	// 包装费（目前是 10 * 菜品种类数）
	const packageFee = computed(() => {
		if (isPickup.value) return 0
		return order.orderDetailList.length * 10
	})

	// 配送费
	const deliveryFee = computed(() => {
		if (isPickup.value) return 0
		return 100
	})

	const order = reactive<OrderVO>({
		id: 0, // 订单id
		number: '', // 订单号
		status: 0, // 订单状态 1待付款 2待接单 3已接单 4派送中 5已完成 6已取消
		email: '', // 下单用户id
		addressBookId: 0, // 地址id
		orderTime: '', // 下单时间
		orderDetailList: [], // 订单详情
		deliveryMethod: 0
	})

	onLoad(async (options) => {
		console.log('options', options)
		order.id = Number(options!.orderId)
		await getOrderDetail()
	})

	const getOrderDetail = async () => {
		console.log('获取订单详情')
		const res = await getOrderAPI(order.id as number)
		console.log('res', res)
		Object.assign(order, res.data)
		console.log('刷新得到新的order', order)
	}

	// 只有待付款，或者商家接单前，才能取消订单
	const cancelOrder = async () => {
		console.log('取消订单')
		const res = await cancelOrderAPI(order.id as number)
		if (res.code === 0) {
			uni.showToast({
				title: 'キャンセルしました',
				icon: 'none',
			})
		} else {
			uni.showModal({
				title: 'メッセージ',
				content: '受付済みのため、キャンセルしたい場合は電話でお問い合わせしてください',
				showCancel: false, // 不显示取消按钮
				success: function (res) {
					if (res.confirm) {
						console.log('用户点击确定')
					}
				},
			})
		}
		// 取消订单后，无论成功还是失败都要重新获取订单详情，刷新页面使得数据合法
		await getOrderDetail()
	}

	// 催单
	const pushOrder = async () => {
		console.log('催单')
		const res = await urgeOrderAPI(order.id as number)
		console.log('催单res信息', res.data)
		if (childComp.value) {
			childComp.value.openPopup()
		}
		// popup.value.open()
		// uni.showToast({
		//   title: '已催单',
		//   icon: 'none',
		// })
	}

	// 再来一单
	const reOrder = async () => {
		console.log('再来一单')
		// 菜品批量加入购物车之前，要先清空购物车，避免批量加入购物车后数据并不完全一样
		await cleanCartAPI()
		// 再来一单会将当前订单的菜品批量加入购物车，跳转到订单页面后，购物车将高亮显示
		await reOrderAPI(order.id as number)
		uni.redirectTo({
			url: '/pages/order/order',
		})
	}

	// 联系商家
	const connectShop = () => {
		console.log('联系商家')
		uni.makePhoneCall({
			phoneNumber: '1999',
		})
	}

	// 支付成功
	const toPay = async () => {
		console.log('支付成功')
		// 支付后修改订单状态
		const payDTO = {
			callNumber: order.number as string,
			payMethod: 1, // 本平台默认微信支付
		}
		await payOrderAPI(payDTO)
		// 关闭定时器
		if (countdownStore.timer !== undefined) {
			clearInterval(countdownStore.timer)
			countdownStore.timer = undefined
		}
		uni.redirectTo({
			url:
				'/pages/pay/pay?orderId=' +
				order.id +
				'&callNumber=' +
				order.number +
				'&orderAmount=' +
				order.amount +
				'&orderTime=' +
				order.orderTime,
		})
	}
</script>

<style lang="less" scoped>
	.white_box {
		margin: 20rpx;
		background-color: #fff;
		border-radius: 20rpx;

		// 订单状态
		.orderDetail {
			padding: 20rpx 0;
			font-size: 36rpx;
			color: #333333;
			font-weight: bold;
			text-align: center;
		}

		.time_box {
			// display: flex;
			// justify-content: center;
			padding: 20rpx 0;
			font-size: 24rpx;
			color: #333333;
			text-align: center;

			.time {
				display: flex;
				justify-content: center;
				font-size: 32rpx;
				color: #666666;
				font-weight: bold;
			}
		}

		.btn_box {
			display: flex;
			justify-content: center;

			// 再来一单
			.reOrder {
				width: 25%;
				padding: 15rpx 0;
				border: 1px solid #cccccc;
				border-radius: 10rpx;
				margin: 15rpx 10rpx;
				font-size: 28rpx;
				color: #333333;
				text-align: center;
			}

			// 立即支付
			.toPay,
			.pushOrder {
				width: 25%;
				padding: 15rpx 0;
				border: 1px solid #22ccff;
				background-color: #22ccff;
				border-radius: 10rpx;
				margin: 15rpx 10rpx;
				font-size: 28rpx;
				color: #ffffff;
				text-align: center;
			}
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

		// 居中文字
		.text_center {
			text-align: center;
			font-size: 32rpx;
			color: #333333;
			font-weight: bold;
			padding: 20rpx 0;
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
			position: relative;
			margin: 0 16rpx 0 22rpx;
			height: 120rpx;
			line-height: 120rpx;

			.word_right {
				position: absolute;
				height: 44rpx;
				opacity: 1;
				font-size: 32rpx;
				text-align: left;
				color: #333333;
				line-height: 44rpx;
				letter-spacing: 0px;
				top: 30rpx;
				right: 28rpx;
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
		}
	}

	.pop {
		position: absolute;
		left: 50%;
		top: 50%;
		transform: translate(-50%, -50%);
		background-color: #fff;
		border-radius: 16rpx;
		height: 576rpx;
		z-index: 99;
		width: 640rpx;
		padding: 30rpx 0;
	}

	.title {
		text-align: center;
		font-size: 34rpx;
		font-weight: 500;
		margin-top: 38rpx;
	}

	.tip-img {
		margin: 0 auto;
		width: 200rpx;
		height: 200rpx;
		margin-top: 64rpx;
	}

	.tip-img image {
		width: 100%;
		height: 100%;
		border-radius: 20px;
	}

	.tip-info {
		padding: 0 30rpx;
		font-size: 34rpx;
		color: #666;
		margin-top: 32rpx;
		margin-bottom: 64rpx;
		text-align: center;
	}

	.sure {
		width: 100%;
		border-top: 1rpx solid #d1d1d1;
		height: 112rpx;
		text-align: center;
		line-height: 112rpx;
		color: #22ccff;
		font-size: 34rpx;
		font-weight: 500;
	}
</style>

<style>
	page {
		background-color: #f8f8f8;
	}
</style>