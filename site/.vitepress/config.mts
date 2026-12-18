import { defineConfig } from 'vitepress'

// 内容仓浏览站：直接浏览 markdown 甲骨文库。
// 部署到 GitHub Pages 项目页（base /<repo>/）；不绑自定义域（分站才是 jiagu.diuci.com）。
const base = process.env.SITE_BASE || '/chinese-oracle-bone-script/'

export default defineConfig({
  base,
  lang: 'zh-CN',
  title: '甲骨文开源库',
  titleTemplate: ':title | 甲骨文开源库',
  description: '字形可核验的开源甲骨文内容库：261 字 + 150 篇字源故事。商代公版卜辞，自撰释义 CC BY 4.0，逐字标注拓片与参考图来源。',

  themeConfig: {
    nav: [
      { text: '总览', link: '/' },
      { text: '索引', link: '/characters/索引' },
      { text: '打印版', link: '/print' },
      { text: '数据来源', link: '/sources' },
      { text: '指南', link: '/guide' },
    ],

    // 侧栏按目录结构自动生成：characters/<字类>/<字>
    sidebar: 'auto',

    search: {
      provider: 'local',
      options: {
        detailedView: true,
        miniSearch: {
          searchOptions: {
            fuzzy: 0.2,
            prefix: true,
            boost: { title: 4, char: 3 },
          },
        },
      },
    },

    outline: { level: [2, 3], label: '本页目录' },

    socialLinks: [
      { icon: 'github', link: 'https://github.com/diuci/chinese-oracle-bone-script' },
    ],

    footer: {
      message: '甲骨卜辞原文属公有领域（商代）；自撰释义、字源解说、选字编排与 150 篇故事采用 CC BY 4.0；第三方拓片与参考图逐字标注来源。',
      copyright: '内容来源与授权说明见「数据来源」。',
    },

    lastUpdated: true,
    docFooter: { prev: '上一篇', next: '下一篇' },
  },
})
