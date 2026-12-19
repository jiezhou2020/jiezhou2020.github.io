# jiezhou2020.github.io

Academic personal website for jiezhou2020.

## 更新博客

用浏览器打开 `blog.html` 预览。当前三篇是排版示例，公开发布前请替换或删掉示例文章，并核对署名与日期。

编辑 `blog.html`，在 `<template id="posts">` 后面加入如下内容。每篇的 id 用不重复的英文小写字母、数字和短横线，日期用年-月-日。第一个段落会作为摘要，二级标题自动生成目录，分类及阅读时间自动生成。

```html
<article id="my-first-note" data-date="2026-12-19" data-category="素材库">
  <h1>笔记标题</h1>
  <p>用一两句话介绍这条素材。</p>
  <h2>值得记录的地方</h2>
  <p>这里写正文，可以附上 <a href="https://example.org/">原文链接</a>。</p>
</article>
```

插图可放在仓库的 `images` 文件夹，用 `<img src="images/example.png" alt="图片说明">` 引用。只放可公开的文件，不要直接粘贴来源不明的网页代码。发布后打开文章，复制地址栏即可分享；例如 `blog.html#my-first-note`。本地保存不会自动同步到 GitHub。
