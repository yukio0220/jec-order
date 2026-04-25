import request from '@/utils/request' // 引入自定义的axios函数

/**
 * 添加分类
 * @param params 添加分类的DTO对象
 * @returns
 */
export const addStallAPI = (params: any) => {
  return request({
    url: '/stall',
    method: 'post',
    data: { ...params }
  })
}

/**
 * 获取分类分页列表
 * @param params page,pageSize,type
 * @returns
 */
export const getStallPageListAPI = (params: any) => {
  console.log('type呢！！！', params)
  return request({
    url: '/stall/page',
    method: 'get',
    params
  })
}

/**
 * 根据id获取分类信息，用于回显
 * @param id 分类id
 * @returns
 */
export const getStallByIdAPI = (id: number) => {
  return request({
    url: `/stall/${id}`,
    method: 'get'
  })
}

/**
 * 修改分类信息
 * @param params 更新分类信息的DTO对象
 * @returns
 */
export const updateStallAPI = (params: any) => {
  return request({
    url: '/stall',
    method: 'put',
    data: { ...params }
  })
}

/**
 * 修改分类状态
 * @param params 分类id
 * @returns
 */
export const updateStallStatusAPI = (id: number) => {
  console.log('发请求啊！', id)
  return request({
    url: `/stall/status/${id}`,
    method: 'put'
  })
}

/**
 * 根据id删除分类
 * @param id 分类id
 * @returns
 */
export const deleteStallAPI = (id: number) => {
  return request({
    url: `/stall/${id}`,
    method: 'delete'
  })
}
