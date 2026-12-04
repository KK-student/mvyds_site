import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'build', // Specify the output directory
    sourcemap: true, // Generate source maps for debugging

    rollupOptions: {
      main: 'index.html',
      sample_story: 'sample_story.html',
      watch: 'watch.html',
      login: 'login.html',
      account: 'account.html',
      account_videos: './account/videos.html',
      account_comments: './account/comments.html',
      account_playlists: './account/playlists.html',
      account_playlist: './account/playlist.html',
    }
  },
  optimizeDeps: {
    exclude: ['shaka-player']
  }
})
