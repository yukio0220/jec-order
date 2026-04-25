import { http } from '@/utils/http'
import type { ProfileDetail } from '@/types/user'

// emailでユーザー情報を検索
export const getUserInfoAPI = (email: string) => {
  return http<ProfileDetail>({
    url: `/user/user/${email}`,
    method: 'GET',
  })
}

// ユーザー情報更新
export const updateUserAPI = (params: any) => {
  return http({
    url: '/user/user',
    method: 'PUT',
    data: params,
  })
}
