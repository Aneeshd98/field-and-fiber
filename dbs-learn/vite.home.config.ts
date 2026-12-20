import { defineConfig } from 'vite'
import { fileURLToPath } from 'node:url'
import { lessons, modules } from './src/course/content'
import { lessons as vLessons, modules as vModules } from './vagus/course/content'
import { lessons as fLessons, modules as fModules } from './foundations/course/content'

// The Field & Fiber landing page. It builds into site/, and scripts/assemble-site.mjs then puts
// each lab's own build beside it (Subthalamic Lab at site/subthalamic/). Lab facts come from the
// labs themselves, so the landing page can't fall out of step with them.
const here = (p: string) => fileURLToPath(new URL(p, import.meta.url))

export default defineConfig({
  root: here('./home'),
  base: './',
  publicDir: here('./home/public'),
  define: {
    __VAGUS__: JSON.stringify({ modules: vModules.length, lessons: vLessons.map((l) => ({ id: l.id, title: l.title })) }),
    __FOUNDATIONS__: JSON.stringify({ modules: fModules.length, lessons: fLessons.map((l) => ({ id: l.id, title: l.title })) }),
    __SUBTHALAMIC__: JSON.stringify({ modules: modules.length, lessons: lessons.map((l) => ({ id: l.id, title: l.title })) }),
  },
  build: { outDir: here('./site'), emptyOutDir: true },
})
