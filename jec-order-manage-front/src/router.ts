import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      component: () => import('./views/layout/index.vue'),
      redirect: '/dashboard', // ダッシュボードをホームページに設定する
      children: [
        {
          path: 'dashboard',
          name: 'dashboard',
          component: () => import('./views/dashboard/index.vue')
        },
        {
          path: 'statistics',
          name: 'statistics',
          component: () => import('./views/statistics/index.vue')
        },
        {
          path: 'order',
          name: 'order',
          component: () => import('./views/order/index.vue')
        },
        {
          path: 'stall',
          name: 'stall',
          component: () => import('./views/stall/index.vue')
        },
        {
          path: 'stall/add',
          name: 'stall_add',
          component: () => import('./views/stall/add.vue')
        },
        {
          path: 'stall/update',
          name: 'stall_update',
          component: () => import('./views/stall/update.vue')
        },
        {
          path: 'dish',
          name: 'dish',
          component: () => import('./views/dish/index.vue')
        },
        {
          path: 'dish/add',
          name: 'dish_add',
          component: () => import('./views/dish/add.vue')
        },
        {
          path: 'employee',
          name: 'employee',
          component: () => import('./views/employee/index.vue')
        },
        {
          path: 'employee/add',
          name: 'employee_add',
          component: () => import('./views/employee/add.vue')
        },
        {
          path: 'employee/update',
          name: 'employee_update',
          component: () => import('./views/employee/update.vue')
        }
      ]
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('./views/login/index.vue')
    },
    {
      path: '/reg',
      name: 'reg',
      component: () => import('./views/reg/index.vue')
    }
  ]
})

export default router
