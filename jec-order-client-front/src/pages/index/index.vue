<template>
	<view class="container">
		<view class="prad_box">
			<image class="prad_img prad_img_1" mode="widthFix" src="../../static/images/prad1.png"
				@tap="previewImage(0)" />
			<image class="prad_img prad_img_2" mode="widthFix" src="../../static/images/prad2.png"
				@tap="previewImage(1)" />
		</view>
		<swiper :autoplay="true" :circular="true" :indicator-dots="true" indicator-color="#ffffff"
			indicator-active-color="#19BE71" :interval="2000">
			<swiper-item>
				<a href="https://www.jec.ac.jp/course/it/jn/" target="_blank" rel="noopener noreferrer">
					<image mode="widthFix" src="../../static/images/ad1.png" />
				</a>
			</swiper-item>
			<swiper-item>
				<a href="https://www.jec.ac.jp/course/mobile/cm/" target="_blank" rel="noopener noreferrer">
					<image mode="widthFix" src="../../static/images/ad2.png" />
				</a>
			</swiper-item>
		</swiper>
		<view class="title" @tap="toOrderPage">注文する</view>
	</view>
</template>

<script setup lang="ts">
	const toOrderPage = () => {
		uni.navigateTo({
			url: '/pages/order/order',
		})
	}

	const pradImages = [
		'../../static/images/prad1.png',
		'../../static/images/prad2.png',
	]

	const previewImage = (index : number) => {
		uni.previewImage({
			urls: pradImages,   // 所有可预览的图片
			current: pradImages[index], // 当前点的那张
		})
	}
</script>

<style lang="less" scoped>
	.prad_box {
		width: 100%;
		background: #ffffff;
		border-radius: 24rpx;
		padding: 5rpx 20rpx;
		box-shadow: 0 12rpx 30rpx rgba(0, 0, 0, 0.08);
		margin-bottom: 30rpx;
		position: relative;
	}

	/* 公共图片样式 */
	.prad_img {
		width: 100%;
		border-radius: 16rpx;
		display: block;
	}

	/* 第一张 */
	// .prad_img_1 {
	// 	margin-bottom: 20rpx;
	// }

	/* 第二张，稍微错位制造层次 */
	.prad_img_2 {
		transform: translateY(-10rpx);
		box-shadow: 0 10rpx 20rpx rgba(0, 0, 0, 0.06);
	}

	swiper {
		width: 100%;
		height: calc(100vw * 360 / 810);

		image {
			//图片自适应屏幕大小
			width: 100%;
		}
	}

	.container {
		margin: 20rpx 80rpx 300rpx 80rpx;
		// margin-bottom: 100rpx;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		height: 90vh;
	}

	image {
		margin-top: 40rpx;
		width: 300rpx;
		height: 300rpx;
		text-align: center;
	}

	.title {
		width: 300rpx;
		height: 80rpx;
		background-color: #14af67;
		border-radius: 20rpx;
		font-size: 30rpx;
		color: #fff;
		text-align: center;
		line-height: 80rpx;
		margin-top: 20rpx;
	}
</style>