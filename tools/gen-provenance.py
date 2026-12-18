#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""从 data/characters.json 与 data/stories.json 生成 PROVENANCE.md 汇总台账。"""

import json
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CHARS = json.loads((ROOT / 'data' / 'characters.json').read_text(encoding='utf-8'))['chars']
STORIES = json.loads((ROOT / 'data' / 'stories.json').read_text(encoding='utf-8'))['items']
SCAN = Counter(x.get('scanKind') for x in CHARS)


def esc(s):
    return str(s).replace('|', '\\|').replace('\n', ' ').strip()


def scan_label(x):
    kind = x.get('scanKind')
    if kind == 'obimd':
        return 'S6 · KLOBIP / OBIMD 原拓片（CC BY 4.0）'
    if kind == 'ref':
        return 'S7 · Wikimedia Commons 参考图（公版 / CC0）'
    return '无原图；仅 tools/gen-glyphs.py 笔画渲染示意'


lines = []
a = lines.append
a('# 来源与版权台账')
a('')
a('> 最后核对：2026-12-17。逐字来源同时记录在 `characters/**/*.md` 的 frontmatter 与正文「原拓片图」行，')
a('> 以及 `data/characters.json`、`data/stories.json` 中；本文件按机读数据生成，')
a('> 可用 `python tools/gen-provenance.py` 重新生成本表。')
a('')
a('## 版权状态总览')
a('')
a(f'- **甲骨字 {len(CHARS)} 字**：甲骨卜辞原文按商代公有领域处理（作者佚名，年代上限远早于保护期）；')
a('  现代释义、字源解说、选字编排与笔画渲染字形为本仓自撰，采用 **CC BY 4.0**。')
a(f'- **原拓片扫描图**：{SCAN.get("obimd", 0)} 字来自 KLOBIP / OBIMD（S6），按 **CC BY 4.0** 署名使用；')
a(f'  另有 {SCAN.get("ref", 0)} 字（走、手、足、马）参考图来自 Wikimedia Commons（S7，公版 / CC0）；')
a(f'  {SCAN.get(None, 0)} 字（舟）无原拓片，仅使用笔画渲染示意图。')
a(f'- **自产字源故事 {len(STORIES)} 篇**：全部为自撰文字（公共字源知识整理），采用 **CC BY 4.0**，不使用外部故事文本。')
a('- 仍在著作权保护期内的当代释义或图像一律不收录；发现权利疑点会下架或补充授权。')
a('')
a('### 来源代号')
a('')
a('| 代号 | 来源 | 许可 | 用途 | 涉及字数 |')
a('|---|---|---|---|---:|')
a('| S1 | 《甲骨文合集》等商代卜辞字形与通行释读 | 公有领域（商代卜辞） | 字形依据、今字与字义框架 | 261 |')
a('| S2 | 甲骨文字典、学术机构公开甲骨资源 | 公有领域 / 公开检索 | 交叉比对、补漏 | 用于核对（不单独计入） |')
a('| S3 | 汉典（zdic）等开放收藏 | 以各自许可为准 | 仅比对用字，不复制释义 | 0 |')
a('| S4 | 当代已授权/来源确证的释义（如采用） | CC BY 4.0 | 当代释义 | 0 |')
a('| S5 | 商业站点 | 版权 | 仅比对用字，不复制 | 0 |')
a('| S6 | KLOBIP / OBIMD 甲骨拓片数据集 | CC BY 4.0 | 原拓片扫描图 | 256 |')
a('| S7 | Wikimedia Commons 甲骨文参考图 | 公版 / CC0 | 原形参考图 | 4 |')
a('| 自产 | 自撰现代释义、字源解说与 150 篇字源故事 | CC BY 4.0 | 直接收录 | 261 字 + 150 故事 |')
a('')
a('说明：`data/characters.json` 的 `source` 字段统一记为 S1（卜辞字形/释义依据），')
a('原拓片与参考图的许可另记在 `scanKind` 与每字条目正文中；第三方图像许可不并入本仓默认许可。')
a('')
a(f'## 逐字台账（{len(CHARS)} 字）')
a('')
a('| 今字 | id | 字类 | 原文版权 | 卜辞/字形依据 | 原拓片或参考图来源 |')
a('|---|---|---|---|---|---|')
for x in CHARS:
    a(f'| {esc(x["char"])} | {esc(x["id"])} | {esc(x["type"])} | {esc(x["license"])} | {esc(x["source"])} | {esc(scan_label(x))} |')
a('')
a(f'## 字源故事台账（{len(STORIES)} 篇）')
a('')
a('| id | 今字 | 标题 | 来源 | 许可 |')
a('|---|---|---|---|---|')
for x in STORIES:
    a(f'| {esc(x["id"])} | {esc(x["char"])} | {esc(x["title"])} | {esc(x.get("source", "自产字源故事"))} | {esc(x["license"])} |')
a('')
a('## 使用与纠错')
a('')
a('本仓内容按 `LICENSE` 分层授权：甲骨卜辞原文为公有领域；自撰释义、字源解说、选字编排与笔画渲染为 CC BY 4.0；')
a('`tools/` 脚本为 MIT。第三方拓片与参考图按上方逐字标注的许可使用，署名时请保留 KLOBIP/OBIMD 或 Wikimedia Commons 来源。')
a('发现来源或权利疑点时，请联系 **hi@diuci.com**，写明具体字目与依据；核实后会更正、下架、补充授权或保留处理记录。')
a('')

(ROOT / 'PROVENANCE.md').write_text('\n'.join(lines), encoding='utf-8', newline='\n')
print('PROVENANCE.md written:', len(CHARS), 'chars,', len(STORIES), 'stories')