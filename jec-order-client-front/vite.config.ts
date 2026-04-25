import { defineConfig } from 'vite'
import uni from '@dcloudio/vite-plugin-uni'

// https://vitejs.dev/config/
export default defineConfig({
	plugins: [uni()],
	server: {
		port: 9000,           // ← 修改端口
		open: false,           // 如果想自动打开浏览器改成 true
		proxy: {
			'/api': {
				target: 'http://localhost:8081',
				changeOrigin: true,
				rewrite: (path) => path.replace(/^\/api/, '')
			}
		}
	},
	build: {
		rollupOptions: {
			external: ['@components'],
		},
	},
})