import request from '@/utils/request' // 引入自定义的axios函数

/**
 * ログインAPI
 * @param {Object} params
 * @param {string} params.account
 * @param {string} params.password
 * @returns {Promise<{ code: number, message: string, data: { token: string } }>} 返回一个 Promise，resolve 结果为服务器响应
 */
export const loginAPI = (params: any) => {
  return request({
    url: '/employee/login',
    method: 'post',
    data: { ...params }
  })
}

/**
 * 注册接口
 * @param params 注册的DTO对象
 * @returns 
 */
export const registerAPI = (params: any) => {
  console.log(params)
  console.log({ ...params })
  return request({
    url: '/employee/register',
    method: 'post',
    data: { ...params }
  })
}

/**
 * 修改密码接口
 * @param params 新旧密码的DTO对象
 * @returns 
 */
export const fixPwdAPI = (params: any) => {
  console.log(params)
  console.log({ ...params })
  return request({
    url: '/employee/fixpwd',
    method: 'put',
    data: { ...params }
  })
}

/**
 * 管理员添加员工
 * @param params 添加员工的DTO对象
 * @returns 
 */
export const addEmployeeAPI = (params: any) => {
  return request({
    url: '/employee/add',
    method: 'post',
    data: { ...params }
  })
}

/**
 * 获取员工分页列表
 * @param params 分页查询DTO
 * @returns 
 */
export const getEmployeePageListAPI = (params: any) => {
  console.log(params)
  return request({
    url: '/employee/page',
    method: 'get',
    params
  })
}

/**
 * 根据email获取员工信息，用于回显
 * @param email 员工email
 * @returns 
 */
export const getEmployeeByEmailAPI = (email: string) => {
  return request({
    url: `/employee/${email}`,
    method: 'get'
  })
}

/**
 * 修改员工信息
 * @param params 更新员工信息的DTO对象
 * @returns 
 */
export const updateEmployeeAPI = (params: any) => {
  return request({
    url: '/employee/update',
    method: 'put',
    data: { ...params }
  })
}

/**
 * 修改员工状态
 * @param params 员工email
 * @returns 
 */
export const updateEmployeeStatusAPI = (email: string) => {
  console.log('员工email', email)
  return request({
    url: `/employee/status/${email}`,
    method: 'put'
  })
}

/**
 * 管理员根据email删除员工
 * @param email 员工email
 * @returns 
 */
export const deleteEmployeeAPI = (email: string) => {
  return request({
    url: `/employee/delete/${email}`,
    method: 'delete'
  })
}