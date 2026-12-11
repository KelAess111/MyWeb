import illustratedArticle from './kiriaina-article.json'
import projectArticleContent from './projectArticleContent.json'
import prologuePdf from '../assets/project-documents/tidal-bone-echo-prologue.pdf?url'
import kel1001Pdf from '../assets/project-documents/kel-1001.pdf?url'
import iceMatchDevNotesPdf from '../assets/project-documents/ice-match-dev-notes.pdf?url'

// 同时读取 .txt、.md 和 .pdf 文件
const txtModules = import.meta.glob('../assets/article/*.txt', {
  eager: true,
  query: '?raw',
  import: 'default',
})

const mdModules = import.meta.glob('../assets/article/*.md', {
  eager: true,
  query: '?raw',
  import: 'default',
})

const pdfModules = import.meta.glob('../assets/article/*.pdf', {
  eager: true,
  query: '?url',
  import: 'default',
})

// 外部 PDF 文件（从 GitHub Releases）
const externalPdfArticles = {
  'ディメンション凸ラバース!!_設定資料集': {
    url: 'https://github.com/KelAess111/MyWeb/releases/download/v1.0.0/_.pdf',
    title: 'ディメンション凸ラバース!!_設定資料集',
  },
}

const articleModules = { ...txtModules, ...mdModules, ...pdfModules }

const articleCollator = new Intl.Collator('zh-Hans-CN', {
  numeric: true,
  sensitivity: 'base',
})

function getFileName(path) {
  return path.split('/').pop() ?? ''
}

function getTitle(path) {
  return getFileName(path).replace(/\.(txt|md|pdf)$/, '').trim()
}

// 判断文件格式
function isMarkdownFile(path) {
  return path.endsWith('.md')
}

function isPdfFile(path) {
  return path.endsWith('.pdf')
}

function getSlug(title, index) {
  const normalized = title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9一-龥]+/g, '-')
    .replace(/^-+|-+$/g, '')

  return normalized || `article-${index + 1}`
}

function parseArticleContent(rawContent, isPdf) {
  // PDF 文件返回 URL，不需要解析内容
  if (isPdf) {
    return { title: '', content: '', pdfUrl: rawContent }
  }

  const lines = String(rawContent ?? '').split('\n')
  const title = lines[0]?.trim() || ''
  const content = lines.slice(1).join('\n').trim()

  return { title, content }
}

// 处理本地文件
const localArticles = Object.entries(articleModules).map(([path, rawContent]) => {
  const fileName = getTitle(path)
  const isPdf = isPdfFile(path)
  const parsed = parseArticleContent(rawContent, isPdf)
  const isMarkdown = isMarkdownFile(path)

  return {
    path,
    fileName,
    title: parsed.title || fileName,
    content: parsed.content,
    rawContent: isPdf ? null : rawContent,
    pdfUrl: parsed.pdfUrl,
    isMarkdown,
    isPdf,
  }
})

// 处理外部 PDF 文件
const externalArticles = Object.entries(externalPdfArticles).map(([key, data]) => ({
  path: `external://${key}`,
  fileName: data.title,
  title: data.title,
  content: '',
  rawContent: null,
  pdfUrl: data.url,
  isMarkdown: false,
  isPdf: true,
}))

const illustrated = {
  ...illustratedArticle,
  path: 'illustrated://kiriaina',
  fileName: illustratedArticle.title,
  isIllustrated: true,
  content: [
    illustratedArticle.intro,
    ...illustratedArticle.sections.flatMap(({ title, paragraphs }) => [title, ...paragraphs]),
    illustratedArticle.ending,
  ].join('\n'),
}

function projectSearchText({ byline, sections }) {
  return [
    ...byline,
    ...sections.flatMap(({ title, blocks, figures = [] }) => [
      title,
      ...blocks.flatMap(block => block.type === 'table' ? block.rows.flat() : [block.text]),
      ...figures.map(figure => figure.caption),
    ]),
  ].filter(Boolean).join('\n')
}

const projectArticles = [
  {
    slug: 'tidal-bone-echo-prologue',
    title: '《潮汐骨骼回声》序章关卡策划案（增订版）',
    category: '策划案',
    summary: '从滨海车站到海底城市的序章设计，记录场景白模、叙事推进与骨骼共振谜题。',
    pdfUrl: prologuePdf,
  },
  {
    slug: 'kel-1001',
    title: '《潮汐骨骼回声》开发日志 Kel-1001',
    category: '开发日志',
    summary: '记录滨海关卡白模、芮瑟特角色建模，以及电车开场对话的视觉设计和 UE 测试。',
    pdfUrl: kel1001Pdf,
  },
  {
    slug: 'ice-match-dev-notes',
    title: '《冰冰冰清理高手》设计开发说明',
    category: '开发日志',
    summary: '记录校园清雪的创作背景、三消关卡、Unity 实现与素材分工。',
    pdfUrl: iceMatchDevNotesPdf,
  },
].map((article) => {
  const content = projectArticleContent[article.slug]
  return {
    ...article,
    ...content,
    path: `project://${article.slug}`,
    fileName: article.title,
    content: projectSearchText(content),
    isIllustrated: true,
  }
})

const kelChatWith = {
  path: 'download://kelchatwith-unity',
  slug: 'kelchatwith-unity',
  title: 'KelChatWith for Unity v0.2.0',
  category: '工具与插件',
  fileName: 'KelChatWith-Unity-0.2.0.unitypackage',
  content: '面向 Unity 项目的通用对话编辑器，适用于视觉小说、剧情演出和角色对话。',
  downloadUrl: 'https://github.com/KelAess111/MyWeb/releases/download/kelchatwith-unity-v0.2.0/KelChatWith-Unity-0.2.0.unitypackage',
}

export const articles = [illustrated, ...localArticles, ...externalArticles, ...projectArticles, kelChatWith]
  .filter((item) => item.title)
  .sort((left, right) => articleCollator.compare(left.title, right.title))
  .map((item, index) => ({
    ...item,
    id: `article-${index + 1}`,
    slug: item.slug ?? (item.isIllustrated ? 'kiriaina' : getSlug(item.fileName, index)),
    excerpt: item.isPdf ? 'PDF 文档' : (item.content.slice(0, 180).trim() + (item.content.length > 180 ? '…' : '')),
  }))

export function findArticleBySlug(slug) {
  return articles.find((article) => article.slug === slug)
}
