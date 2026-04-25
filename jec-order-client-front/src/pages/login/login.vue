<template>
	<view class="viewport">
		<view class="login">

			<!-- 输入邮箱 -->
			<input class="input" type="text" placeholder="メールアドレス" v-model="email" />

			<!-- 输入密码 -->
			<input class="input" type="password" placeholder="パスワード" v-model="password" />

			<!-- 登录按钮 -->
			<button class="button" @tap="login">ログイン</button>

			<view class="extra">
				<view class="caption">
					<text>その他の操作</text>
				</view>
				<view class="options">
					<button class="small_btn" @tap="toRegister">新規登録</button>
				</view>
			</view>

			<view class="tips">
				ログインすると、「サービス条項」と「プライバシーポリシー」に同意したとみなされます
			</view>
		</view>
	</view>
</template>

<script lang="ts" setup>
	import { ref } from 'vue'
	import { onLoad } from '@dcloudio/uni-app'
	import { loginAPI } from '@/api/login'  // ← 你自己的邮箱登录接口
	import { useUserStore } from '@/stores/modules/user'
	import type { LoginResult } from '@/types/user'

	// 双向绑定的邮箱和密码
	const email = ref('')
	const password = ref('')

	// 登录处理逻辑
	const login = async () => {
		if (!email.value || !password.value) {
			uni.showToast({
				title: 'メールアドレスとパスワードを入力してください',
				icon: 'none'
			})
			return
		}

		try {
			// 调用你自己的登录接口
			const res = await loginAPI({
				email: email.value,
				password: password.value
			})
			// ❗先判断是否成功
			if (res.code !== 0) {
				uni.showToast({
					title: res.msg || 'ログイン失敗',
					icon: 'none'
				})
				return   // ❗失败时绝对不能往下走
			}
			loginSuccess(res.data)
		} catch (err) {
			uni.showToast({
				title: 'ログイン失敗しました',
				icon: 'none'
			})
		}
	}

	// 登录成功处理
	const loginSuccess = (profile : LoginResult) => {
		const userStore = useUserStore()
		userStore.setProfile(profile)

		uni.showToast({ icon: 'success', title: 'ログイン成功' })

		setTimeout(() => {
			uni.switchTab({ url: '/pages/my/my' })
		}, 500)
	}

	// 其他按钮提示
	const toRegister = () => {
		uni.navigateTo({
			url: '/pages/reg/reg',
		})
	}
</script>

<style lang="less" scoped>
	page {
		height: 100%;
	}

	.viewport {
		display: flex;
		flex-direction: column;
		height: 100%;
		padding: 20rpx 40rpx;
	}

	.logo {
		flex: 1;
		text-align: center;

		image {
			width: 220rpx;
			height: 220rpx;
			margin-top: 15vh;
		}
	}

	.login {
		display: flex;
		flex-direction: column;
		height: 60vh;
		padding: 40rpx 20rpx 20rpx;

		.input {
			width: 100%;
			height: 80rpx;
			font-size: 28rpx;
			border-radius: 72rpx;
			border: 1px solid #ddd;
			padding-left: 30rpx;
			margin-bottom: 20rpx;
		}

		.button {
			display: flex;
			align-items: center;
			justify-content: center;
			width: 100%;
			height: 80rpx;
			font-size: 28rpx;
			border-radius: 72rpx;
			background-color: #14af67;
			color: #fff;
		}

		.extra {
			flex: 1;
			padding: 70rpx 70rpx 0;

			.caption {
				width: 440rpx;
				line-height: 1;
				border-top: 1rpx solid #ddd;
				font-size: 26rpx;
				color: #999;
				position: relative;

				text {
					transform: translate(-40%);
					background-color: #fff;
					position: absolute;
					top: -12rpx;
					left: 50%;
				}
			}

			.options {
				display: flex;
				justify-content: center;
				align-items: center;
				margin-top: 70rpx;

				button {
					padding: 0;
					background-color: transparent;
				}

				.small_btn {
					width: 300rpx;
					height: 80rpx;
					font-size: 28rpx;
					border-radius: 72rpx;
					color: #14af67;
					border: #14af67 solid 1rpx;
				}
			}
		}
	}

	.tips {
		position: absolute;
		bottom: 80rpx;
		left: 20rpx;
		right: 20rpx;
		font-size: 22rpx;
		color: #999;
		text-align: center;
	}
</style>