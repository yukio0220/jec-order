<template>
	<view class="customer-box">
		<view class="add_edit" :style="{height: `calc(100% - ${statusBarHeight} - 44px)`}">
			<form class="form_address">
				<view class="uni-form-item uni-column form_item">
					<view class="title">荷受人</view>
					<input class="uni-input" placeholder-class="uni-place" v-model="form.consignee"
						placeholder="入力してください" :maxlength="10" />
				</view>
				<view class="uni-form-item uni-column form_item">
					<view class="title">携帯番号</view>
					<input class="uni-input" v-model="form.phone" type="number" placeholder-class="uni-place"
						placeholder="入力してください" :maxlength="11" />
				</view>

				<view class="uni-form-item uni-column form_item">
					<view class="title">届け先</view>
					<!-- 第一行：号馆 + 階 -->
					<view class="picker-row">
						<picker mode="selector" :range="kanOptions" @change="selectKan">
							<view class="uni-input picker-item">
								{{ form.kan || '号館' }}
							</view>
						</picker>

						<picker mode="selector" :range="kaiOptions" :disabled="!form.kan" @change="selectKai">
							<view class="uni-input picker-item">
								{{ form.kai || '階' }}
							</view>
						</picker>
					</view>

					<!-- 第二行：详细地址 -->
					<view class="detail-row">
						<input class="uni-input detail-input" v-model="form.detail" placeholder="詳細"
							placeholder-class="uni-place" />
					</view>
				</view>

			</form>
			<view class="add_address">
				<button class="add_btn" @click="addAddress()">保存する</button>
				<button v-if="showDel" class="del_btn" type="default" plain @click="deleteAddress()">削除する</button>
			</view>
		</view>
	</view>
</template>

<script lang="ts" setup>
	import { ref } from 'vue'
	import { addAddressAPI, deleteAddressAPI, getAddressByIdAPI, updateAddressAPI } from '@/api/address'
	import { onLoad, onShow, onUnload } from '@dcloudio/uni-app'
	import { reactive } from 'vue'
	import type { Address } from '@/types/address'


	const platform = ref('ios')
	const showDel = ref(false)
	const form = reactive({
		id: 0,
		consignee: '',
		phone: '',
		kan: '', // 号館
		kai: '', // 階
		detail: '',
	})

	// 创建号館选项
	const kanOptions = Array.from({ length: 13 }, (_, i) => `${i + 1}号館`)

	// 创建階选项
	const kaiOptions = ref<string[]>([])

	const kanKaiMap : Record<string, number[]> = {
		'1号館': [-1, 1, 2, 3, 4, 5, 6, 7, 8],
		'2号館': [-1, 1, 2, 3, 4, 5],
		'3号館': [-1, 1, 2, 3, 4],
		'4号館': [1, 2, 3, 4],
		'5号館': [1, 2, 3, 4],
		'6号館': [1, 2, 3, 4, 5, 6, 7, 8, 9],
		'7号館': [-2, -1, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
		'8号館': [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
		'9号館': [-1, 1, 2, 3],
		'10号館': [-1, 1, 2, 3],
		'11号館': [1, 2, 3],
		'12号館': [1, 2, 3, 4, 5, 6, 7],
		'13号館': [1, 2, 3]
	}

	// 选择号館的方法
	const selectKan = (e : any) => {
		const selectedKan = kanOptions[e.detail.value]

		// 设置馆
		form.kan = selectedKan

		// 重置楼层选择
		form.kai = ''

		// 根据馆生成楼层选项
		const floors = kanKaiMap[selectedKan] || []

		kaiOptions.value = floors.map(f => `${f}階`)
	}

	// 选择階的方法
	const selectKai = (e : any) => {
		form.kai = kaiOptions.value[e.detail.value]
	}

	// 保存将要删除的
	const delId = ref<number>()

	onLoad(async (options) => {
		init()
		if (options && options.type === '编辑') {
			delId.value = -1 // 初始时没有要删除的地址，其id为-1
			showDel.value = true
			uni.setNavigationBarTitle({
				title: '编辑收货地址',
			})
			// 保存将要删除的id
			delId.value = options.id
			// 查询详情，用于回显原状态信息
			await queryAddressBookById(options.id)
		} else {
			showDel.value = false
		}
	})
	onUnload(() => {
		uni.removeStorage({
			key: 'edit',
		})
	})
	const statusBarHeight = () => {
		return uni.getSystemInfoSync().statusBarHeight + 'px'
	}
	const init = () => {
		const res = uni.getSystemInfoSync()
		platform.value = res.platform
	}
	const goBack = () => {
		uni.redirectTo({
			url: '/pages/address/address',
		})
	}
	// 查询地址详情接口
	const queryAddressBookById = async (id : number) => {
		const res = await getAddressByIdAPI(id)
		if (res.code === 0) {
			Object.assign(form, {
				id: res.data.id,
				consignee: res.data.consignee,
				phone: res.data.phone,
				detail: res.data.detail,
			})
		}
	}

	// 新增地址
	const addAddress = async () => {
		// 1、先校验
		if (form.consignee === '') {
			return uni.showToast({
				title: '荷受人を入力してください',
				duration: 1000,
				icon: 'none',
			})
		} else if (form.phone === '') {
			return uni.showToast({
				title: '携帯番号を入力してください',
				duration: 1000,
				icon: 'none',
			})
		} else if (!form.kan || !form.kai) {
			return uni.showToast({
				title: '館と階を選択してください',
				duration: 1000,
				icon: 'none',
			})
		} else if (form.detail === '') {
			return uni.showToast({
				title: '詳細を入力してください',
				duration: 1000,
				icon: 'none',
			})
		}
		if (form.phone) {
			const reg = /^(070|080|090)\d{8}$/
			if (!reg.test(form.phone)) {
				return uni.showToast({
					title: '正しい携帯番号を入力してください',
					duration: 1000,
					icon: 'none',
				})
			}
		}

		const params = {
			...form,
			detail: `${form.kan}${form.kai}${form.detail}` // 拼接详细地址
		}

		// 3、编辑 or 新增 地址
		if (showDel.value) {
			console.log('update params !!!', params)
			const res = await updateAddressAPI(params)
			if (res.code === 0) {
				uni.redirectTo({
					url: '/pages/address/address',
				})
			}
		} else {
			delete params.id
			console.log('add params', params)
			const res = await addAddressAPI(params)
			if (res.code === 0) {
				uni.redirectTo({
					url: '/pages/address/address',
				})
			}
		}
	}
	// 删除地址
	const deleteAddress = async () => {
		if (delId.value === -1 || !delId.value) {
			return uni.showToast({
				title: '削除失敗しました',
				duration: 1000,
				icon: 'none',
			})
		}
		const res = await deleteAddressAPI(delId.value)
		if (res.code === 0) {
			uni.redirectTo({
				url: '/pages/address/address',
			})
			uni.showToast({
				title: '削除しました',
				duration: 1000,
				icon: 'none',
			})
			form.consignee = ''
			form.phone = ''
			// form.address = ''
		}
	}
</script>

<style lang="less" scoped>
	.picker-row {
		display: flex;
		gap: 20rpx;
	}

	.picker-item {
		flex: 1;
		height: 72rpx;
		line-height: 72rpx;
		padding: 0 20rpx;
		border-radius: 8rpx;
		white-space: nowrap; // 不换行
		overflow: hidden; // 超出隐藏
		text-overflow: ellipsis;
	}

	picker[disabled] .picker-item {
		color: #bbb;
	}

	.add_edit {
		width: 750rpx;
		height: 100%;
		background-color: #fff;

		.form_address {
			.form_item {
				margin: 0 22rpx;
				height: 110rpx;
				line-height: 110rpx;
				border-bottom: 1px solid #efefef;
				display: flex;

				.title {
					width: 140rpx;
					opacity: 1;
					font-size: 28rpx;
					font-family: PingFangSC, PingFangSC-Medium;
					font-weight: 500;
					text-align: left;
					color: #333333;
					letter-spacing: 0px;
				}

				.uni-input {
					flex: 1;
					height: 110rpx;
					line-height: 110rpx;
				}

				/deep/ .uni-place {
					font-size: 26rpx;
					font-family: PingFangSC, PingFangSC-Regular;
					font-weight: 400;
					color: #999999;
				}

				.radio {
					opacity: 1;
					font-size: 26rpx;
					font-family: PingFangSC, PingFangSC-Regular;
					font-weight: 400;
					text-align: left;
					color: #333333;
					letter-spacing: 0px;
					display: flex;
					padding-right: 20rpx;

					.radio-item {
						display: flex;
						align-items: center;

						&:first-child {
							margin-right: 54rpx;
						}
					}

					.radio-img {
						width: 32rpx;
						height: 32rpx;
						margin-right: 10rpx;
					}
				}

				// 标签
				.tag_text {
					width: 68rpx;
					height: 44rpx;
					line-height: 40rpx;
					border: 1px solid #e5e4e4;
					display: inline-block;
					border-radius: 6rpx;
					text-align: center;
					margin-top: 34rpx;
					box-sizing: border-box;
					color: #333333;
					font-size: 24rpx;

					&:nth-child(3) {
						margin: 34rpx 20rpx;
					}

					&:nth-child(3) {
						&.active {
							background: #fef8e7;
							border: 1px solid #fef8e7;
						}
					}

					&:nth-child(4) {
						&.active {
							background: #e7fef8;
							border: 1px solid #e7fef8;
						}
					}
				}

				.active {
					background: #e1f1fe;
					border: 1px solid #e1f1fe;
				}
			}

			// 详细地址
			.detail {
				padding: 20rpx 22rpx;
				width: 100%;
				box-sizing: border-box;

				/deep/ .uni-place {
					font-size: 26rpx;
					font-family: PingFangSC, PingFangSC-Regular;
					font-weight: 400;
					color: #999999;
					text-align: left;
				}

				// color: #999;
			}

			.detail-ios {
				padding: 20rpx 14rpx;
			}
		}

		// .tag-box {
		//   // border-top: 1px solid #efefef;
		// }

		.add_address {
			margin: 0 auto;

			.add_btn {
				margin-top: 40rpx;
				width: 668rpx;
				height: 72rpx;
				line-height: 72rpx;
				border-radius: 36rpx;
				background: #22ccff;
				border: 1px solid #22ccff;
				opacity: 1;
				font-size: 30rpx;
				font-family: PingFangSC, PingFangSC-Medium;
				font-weight: 500;
				text-align: center;
				color: #ffffff;
				letter-spacing: 0px;

				.img_btn {
					width: 44rpx;
					height: 44rpx;
					vertical-align: middle;
					margin-bottom: 8rpx;
				}
			}

			.del_btn {
				margin-top: 40rpx;
				opacity: 1;
				background: #f6f6f6;
				border: 1px solid #f6f6f6;
				width: 668rpx;
				height: 72rpx;
				line-height: 72rpx;
				border-radius: 72rpx;
				font-size: 30rpx;
				font-family: PingFangSC, PingFangSC-Medium;
				font-weight: 550;
				text-align: center;
				color: #333333;
				letter-spacing: 0px;
			}
		}
	}

	.customer-box {
		height: 100vh;
	}
</style>