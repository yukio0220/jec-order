import type { Address } from '@/types/address'
import { http } from '@/utils/http'

/**
 * 届け先追加
 */
export const addAddressAPI = (address: Address) => {
  return http({
    method: 'POST',
    url: '/user/address',
    data: address,
  })
}

/**
 * デフォルト届け先を検索
 */
export const getDefaultAddressAPI = () => {
  return http<Address>({
    method: 'GET',
    url: '/user/address/default',
  })
}

/**
 * 今のユーザーの届け先リストを獲得
 */
export const getAddressListAPI = () => {
  return http<Address[]>({
    method: 'GET',
    url: '/user/address/list',
  })
}

/**
 * idで届け先検索
 */
export const getAddressByIdAPI = (id: number) => {
  return http<Address>({
    method: 'GET',
    url: `/user/address/${id}`,
  })
}

/**
 * 届け先変更
 */
export const updateAddressAPI = (address: Address) => {
  return http({
    method: 'PUT',
    url: '/user/address',
    data: address,
  })
}

/**
 * デフォルト届け先変更
 * @param address
 * @returns
 */
export const updateDefaultAddressAPI = (address: Address) => {
  return http({
    method: 'PUT',
    url: '/user/address/default',
    data: address,
  })
}

/**
 * 届け先削除
 */
export const deleteAddressAPI = (id: number) => {
  return http({
    method: 'DELETE',
    url: `/user/address/${id}`,
  })
}
