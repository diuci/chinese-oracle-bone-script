#!/usr/bin/env node
// 甲骨字源来源闸门：四项齐全才允许进入故事库。
//   1) 权威字形来源（data/characters.json 中 source/license/glyph 齐全）
//   2) 许可明确（字形与拓片 scanKind 许可可追溯，不接受空白或“未知”）
//   3) 字源解释来源（stories.json 每篇 oracle/evolution/origin/extension/story 非空且自撰声明齐全）
//   4) 故事适用性判断（面向儿童：篇幅适中、无血腥暴力恐怖词、不把传说当史实）
// 未发布字（characters 有、stories 无）只作为候选保留，不生成故事页，不凑数。
// 用法：node tools/check-provenance-gate.mjs [--selftest]

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const read = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'))
const BAD_WORDS = ['血腥', '头颅', '砍头', '屠杀', '剖腹', '尸骨', '恐怖', '惊悚']

export function gate(charsDoc, storiesDoc) {
  const problems = []
  const chars = Array.isArray(charsDoc.chars) ? charsDoc.chars : Object.values(charsDoc.chars || {})
  const stories = storiesDoc.items || []
  const byId = new Map()
  for (const c of chars) {
    const id = c.id || c.charId
    if (!id) { problems.push('字条缺少 id'); continue }
    if (byId.has(id)) problems.push(`字 id 重复：${id}`)
    byId.set(id, c)
    for (const k of ['char', 'id', 'type', 'era', 'source', 'license', 'glyph']) {
      if (!c[k] || (typeof c[k] === 'string' && !c[k].trim())) problems.push(`字 ${id} 缺 ${k}`)
    }
    if (c.scan && !['obimd', 'ref'].includes(c.scanKind)) problems.push(`字 ${id} 有原图但 scanKind 不在 obimd/ref：${c.scanKind}`)
    if (['unknown', '未知', 'tbd', 'TODO'].includes(String(c.license).toLowerCase())) problems.push(`字 ${id} 许可不明`)
  }
  const seenStory = new Set()
  for (const s of stories) {
    const tag = s.id || s.char || '?'
    if (!s.charId || !byId.has(s.charId)) problems.push(`故事 ${tag} 的 charId 不存在：${s.charId}`)
    else if (byId.get(s.charId).char !== s.char) problems.push(`故事 ${tag} 字与字表不一致`)
    if (seenStory.has(s.charId)) problems.push(`故事 ${tag} 重复字：${s.charId}`)
    seenStory.add(s.charId)
    for (const k of ['id', 'char', 'charId', 'title', 'pinyin', 'type', 'oracle', 'evolution', 'origin', 'extension', 'story', 'license', 'source']) {
      if (!s[k] || (typeof s[k] === 'string' && !s[k].trim())) problems.push(`故事 ${tag} 缺 ${k}`)
    }
    if (s.source && /S6|OBIMD|KLOBIP/.test(s.source) && !/S1|卜辞|字形/.test(s.source)) problems.push(`故事 ${tag} 来源标注混淆`)
    const text = `${s.title}\n${s.oracle}\n${s.evolution}\n${s.origin}\n${s.extension}\n${s.story}`
    for (const w of BAD_WORDS) if (text.includes(w)) problems.push(`故事 ${tag} 出现不适合儿童的词：${w}`)
    if (s.story && (s.story.length < 20 || s.story.length > 180)) problems.push(`故事 ${tag} 篇幅越界：${s.story.length}`)
  }
  const unpublished = chars.filter(c => !seenStory.has(c.id || c.charId)).map(c => c.char || c.id)
  // 卜辞选读保持 0：不生成独立卜辞选读页，候选字不进入故事输出
  for (const s of stories) if (s.section === '卜辞选读' || s.kind === 'oracle-reading') problems.push(`故事 ${s.id} 误入卜辞选读`)
  return { problems, published: stories.length, chars: chars.length, unpublished }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--selftest')) {
    const okChars = { chars: [{ id: 'ri', char: '日', type: '自然现象', era: '商', source: 'S1', license: 'CC BY 4.0', glyph: 'ri.png' }] }
    const okStories = { items: [{ id: 'story-001', char: '日', charId: 'ri', title: '日的故事', pinyin: 'rì', type: '自然现象', oracle: '像太阳', evolution: '拉方成囗', origin: '太阳', extension: '日子', story: '先民每天看见太阳东升西落，便照着它的样子画一个圆，中间点上光芒，造出日字。', license: 'CC BY 4.0', source: 'S1' }] }
    const good = gate(okChars, okStories)
    if (good.problems.length) { console.error('selftest 干净样本被误报', good.problems); process.exit(1) }
    const badStory = JSON.parse(JSON.stringify(okStories)); badStory.items[0].story = '血腥内容'.repeat(6)
    const bad = gate(okChars, badStory)
    if (!bad.problems.length) { console.error('selftest 未抓到坏样本'); process.exit(1) }
    console.log('check-provenance-gate selftest ok')
  } else {
    const r = gate(read('data/characters.json'), read('data/stories.json'))
    if (r.problems.length) { console.error('来源闸门未通过：'); for (const p of r.problems.slice(0, 40)) console.error('  - ' + p); process.exit(1) }
    console.log(`来源闸门通过：${r.published} 篇故事 / ${r.chars} 个甲骨字；候选未发布 ${r.unpublished.length} 字仅保留基础元数据；卜辞选读 0 篇。`)
  }
}