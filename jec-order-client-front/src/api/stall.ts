import type { StallItem } from '@/types/stall'
import { http } from '@/utils/http'

/**
 * 屋台リスト
 */
export const getStallAPI = () => {
  return http<StallItem[]>({
    method: 'GET',
    url: '/user/stall/list',
  })
}
