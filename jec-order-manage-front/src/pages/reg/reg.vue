<template>
	<view class="viewport">
		<view class="register">
			<!-- 输入邮箱 -->
			<input class="input" type="text" placeholder="メールアドレス" v-model="email" />

			<!-- 输入密码 -->
			<input class="input" type="password" placeholder="パスワード" v-model="password" />

			<!-- 确认密码 -->
			<input class="input" type="password" placeholder="パスワード確認" v-model="confirmPassword" />

			<!-- 注册按钮 -->
			<button class="button" @tap="register">新規登録</button>

			<view class="extra">
				<view class="caption">
					<text>その他の操作</text>
				</view>
				<view class="options">
					<button class="small_btn" @tap="toLogin">ログインへ</button>
				</view>
			</view>

			<view class="tips">
				登録すると、「サービス条項」と「プライバシーポリシー」に同意したとみなされます
			</view>
		</view>
	</view>
</template>

<script lang="ts" setup>
	import { ref } from 'vue'
	import { registerAPI } from '@/api/login' // 假设你有注册接口
	import { useUserStore } from '@/stores/modules/user'
	import type { LoginResult } from '@/types/user'

	const email = ref('')
	const password = ref('')
	const confirmPassword = ref('')

	const register = async () => {
		// 表单校验
		if (!email.value || !password.value || !confirmPassword.value) {
			uni.showToast({
				title: 'すべての項目を入力してください',
				icon: 'none'
			})
			return
		}

		if (password.value !== confirmPassword.value) {
			uni.showToast({
				title: 'パスワードが一致しません',
				icon: 'none'
			})
			return
		}

		try {
			const res = await registerAPI({
				email: email.value,
				password: password.value
			})

			if (res.code !== 0) {
				uni.showToast({
					title: res.msg || '登録に失敗しました',
					icon: 'none'
				})
				return
			}

			// ❗注册成功但不自动登录
			uni.showToast({
				title: '登録成功',
				icon: 'success'
			})

			// 延迟 500ms 跳转登录页面
			setTimeout(() => {
				uni.navigateTo({ url: '/pages/login/login' })
			}, 500)

		} catch (err) {
			uni.showToast({
				title: '登録に失敗しました',
				icon: 'none'
			})
		}
	}

	const toLogin = () => {
		uni.navigateTo({ url: '/pages/login/login' })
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

	.register {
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