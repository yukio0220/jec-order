// api/user.ts
import { http } from '@/utils/http'
import type { Login } from '@/types/login'



// 登录响应数据结构
interface LoginResult {
	email : string
	token : string
}

// 封装登录 API
export const loginAPI = (data : Login) => {
	return http<LoginResult>({
		url: '/user/user/login',
		method: 'POST',
		data, // 自动转为 JSON body
	})
}

export const registerAPI = (data : { email : string; password : string }) => {
	return http<void>({ // 或者 http<null>
		url: '/user/user/register',
		method: 'POST',
		data,
	})
}