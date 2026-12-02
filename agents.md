# 项目规则（agents.md）

## 项目概况
- 项目名称：觅食点评（仿大众点评移动端网站）
- 作者：冀佳宁（jjn）
- 学号：24002120625
- 课程：高级网页设计I 三级项目
- 使用大模型：GLM（Trae 内置）
- 后端路径：A（Node.js Express + SQLite，使用 node:sqlite 内置模块）

## 命名约定
- 所有自定义类名、变量名、函数名、数据表名以姓名拼音缩写 `jjn_` 开头
  - 类名：`jjn_card`、`jjn_nav`、`jjn_btn`
  - 变量/函数：`jjnRenderList`、`jjnShopData`
  - 数据表：`jjn_users`、`jjn_shops`、`jjn_categories`、`jjn_comments`、`jjn_favorites`、`jjn_tokens`
- 外部 CSS 文件名：`jjn.css`（前台）、`jjn_admin.css`（后台）
- JS 文件：`jjn_common.js`、`jjn_index.js`、`jjn_list.js` 等按页面命名
- 页面文件全部英文小写：index.html、list.html、detail.html……

## 目录约定
```
Dianping/
├── index.html            # 首页
├── list.html             # 栏目/列表页
├── detail.html           # 店铺详情页
├── search.html           # 搜索结果页
├── login.html            # 登录页
├── register.html         # 注册页
├── profile.html          # 个人中心
├── favorite.html         # 我的收藏
├── ai.html               # AI 美食推荐（LLM 调用）
├── admin/                # 后台管理（不计入前台 8 页）
├── css/                  # 外部样式
├── js/                   # 公共脚本与各页面脚本
├── images/               # 图片素材（全部本地）
├── fonts/                # 自定义图标
├── backend/              # Node.js 后端（接口 + SQLite 数据库）
└── docs/                 # 接口文档、数据库文档、提示词记录
```

## 代码风格约定
- 使用 HTML5 + CSS3 + 原生 JavaScript（ES6+），禁止 Vue/React/jQuery/Bootstrap/UI 框架
- 禁止任何 CDN 引用，图片、图标、字体全部本地存放
- 布局使用 Flex/Grid，移动端优先，使用相对单位
- CSS 写在外部文件，页面 head 中设置 viewport
- 字符串使用模板字面量（`` ` ``），DOM 操作使用 querySelector / dataset / classList
- 接口响应统一格式：`{ "code": 0, "message": "ok", "data": { ... } }`
- 每个 HTML/CSS/JS 文件头部注释包含：姓名、学号、时间
- 每个 JS 函数上方添加 `// 主要功能：…` 注释，说明该函数职责
- 文件头部注明「使用大模型：GLM（Trae 内置）」

## 提交约定
- Git 提交信息使用 Conventional Commits 前缀：feat / fix / docs / style / chore
- 每完成一个功能提交一次，禁止一次性 push
- .gitignore 排除 node_modules/、*.db（数据库文件可重建）、.env
