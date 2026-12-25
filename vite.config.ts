import {defineConfig} from 'vite'

// base './' — щоб гра працювала і в корені домену, і в https://user.github.io/repo/
export default defineConfig({
  base: './',
  build: {target: 'es2022', chunkSizeWarningLimit: 1500},
})
