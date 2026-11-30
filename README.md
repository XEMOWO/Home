# 恶魔工作室 · 团队主页

恶魔工作室的静态团队主页，基于 MIT 协议的 vCard 模板二次开发。

## 页面

- 关于我们
- 成员简历（孙嘉俊、曾家乐）
- 荣誉展示（奖状自动滚动）
- 作品集
- 博客
- 联系我们

## 本地预览

```bash
python3 -m http.server 8000
```

浏览器打开 `http://localhost:8000`。

## 目录

```text
index.html              页面结构
assets/css/style.css    样式
assets/js/script.js     交互（导航、轮播、壁纸）
assets/images/          图片、Logo、奖状
```

## 荣誉图片

替换 `assets/images/honors/honor-1.jpg` ~ `honor-6.jpg` 即可换成真实奖状，名称在 `index.html` 的荣誉展示区块修改。

## 说明

- 背景壁纸来自 Bing 每日壁纸接口，每次刷新随机
- 原始模板：https://github.com/codewithsadee/vcard-personal-portfolio （MIT）
