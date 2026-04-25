import { useUserStore } from '@/stores/modules/user'

// 请求基地址
const baseURL = 'api'

// 公开接口路径（不需要携带 token）
const PUBLIC_PATH = [
	'/user/user/login',
	'/user/user/register'
]

// 请求拦截器
const httpInterceptor = {
	invoke(options : UniApp.RequestOptions) {
		// 1. 拼接完整 URL（如果不是完整链接）
		if (!options.url.startsWith('http')) {
			options.url = baseURL + options.url
		}

		// 2. 设置超时时间（10秒）
		options.timeout = 10000

		// 3. 初始化 header（不再添加 source-client，因已舍弃小程序）
		options.header = {
			...options.header,
		}

		// 判断公开接口
		const isPublic = PUBLIC_PATH.some(path => options.url.includes(path))

		if (!isPublic) {
			const userStore = useUserStore()
			const token = userStore.profile?.token
			if (token) {
				options.header.Authorization = token
			}
		}
	},
}

// 拦截 request 请求
uni.addInterceptor('request', httpInterceptor)
// 拦截 uploadFile 文件上传
// uni.addInterceptor('uploadFile', httpInterceptor)

// 定义泛型接口
interface Data<T> {
	code : number
	msg : string
	data : T
}
// 相比axios，uniapp对ts不友好，因此自己封装函数升级request，实现响应拦截器的功能
// 直观体现： wx.request({}) -> async await promise对象
export const http = <T>(options : UniApp.RequestOptions) => {
	return new Promise<Data<T>>((resolve, reject) => {
		uni.request({
			...options,
			// 响应成功
			success(res) {
				console.log('响应  ', res)
				if (res.statusCode >= 200 && res.statusCode < 300) {
					// 获取数据成功, 调用resolve，返回的是res.data而不是res，能省掉一层嵌套
					// console.log('请求成功', res)
					resolve(res.data as Data<T>) // 类型断言
				} else if (res.statusCode === 401) {
					// 401错误, 说明token过期, 调用reject,
					// 清理用户信息
					const userStore = useUserStore()
					userStore.clearProfile()
					// 避免重复跳转
					if (location.pathname !== '/pages/login/login') {
						uni.navigateTo({ url: '/pages/login/login' })
					}
					reject(res)
				} else {
					let message = 'エラーが発生しました'

					// 尝试从后端响应体获取 msg
					const body = res.data as Data<unknown> | null
					if (body && typeof body === 'object' && body.msg) {
						// 可选：对敏感信息做简单过滤（如不含 "Exception", "Stack" 等）
						if (!/exception|stack|error/i.test(body.msg)) {
							message = body.msg
						}
					}

					// 根据状态码提供更友好的默认提示（可选）
					if (!body?.msg) {
						switch (res.statusCode) {
							case 400:
								message = 'リクエストが無効です'
								break
							case 403:
								message = '操作権限がありません'
								break
							case 404:
								message = 'リソースが見つかりません'
								break
							case 500:
								message = 'サーバーでエラーが発生しました。しばらくしてから再度お試しください'
								break
							default:
								message = 'エラーが発生しました'
						}
					}

					uni.showToast({ title: message, icon: 'none' })
					reject(res)
				}
			},
			// 响应失败
			fail(err) {
				// 网络错误, 调用reject
				uni.showToast({
					title: 'ネットワークに接続できません',
					icon: 'none',
					// mask: true,
				})
				reject(err)
			},
		})
	})
}