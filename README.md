# 觅食点评（仿大众点评移动端网站）

> 高级网页设计I 三级项目 · 大连东软信息学院
> 作者：冀佳宁（jjn） 学号：24002120625

## 项目概况

"觅食点评"是一个仿大众点评的移动端美食点评网站，包含前台用户端与后台管理端。
用户可以浏览大连美食店铺分类、查看店铺详情与评价、搜索店铺、注册登录、收藏店铺，
并可通过 AI 助手获取个性化美食推荐；管理员可在后台对店铺、分类、评论、用户四类
实体进行增删改查管理，并在仪表盘查看经营数据图表。

## 技术架构

| 层次 | 技术 |
|------|------|
| 前台页面 | HTML5 + CSS3 + 原生 JavaScript（ES6+），Flex/Grid 布局，移动端适配 |
| 后端服务 | Node.js + Express |
| 数据库 | SQLite（node:sqlite 内置模块，文件：backend/jjn_dianping.db） |
| 图表 | ECharts 5（本地引入，无 CDN） |
| AI 能力 | 大模型对话式美食推荐（支持密钥配置，无密钥自动降级本地规则推荐） |

## 功能清单

### 前台（8+ 页面）
- index.html 首页：分类导航、轮播图、canvas 粒子动画、tab 榜单切换、最新评价
- list.html 分类列表页：分类筛选、四种排序、分页
- detail.html 店铺详情页：URL 传参按 id 加载、图册轮播、评价列表、发布评价、收藏
- search.html 搜索页：关键词搜索、localStorage 搜索历史
- login.html / register.html：正则表单校验、登录态保持（token）、密码加密存储
- profile.html 个人中心：统计、收藏入口、管理员后台入口
- favorite.html 我的收藏
- ai.html AI 美食推荐（LLM 调用）

### 后台管理（admin/）
- 仪表盘：统计卡片 + 4 个 ECharts 图表（数据来自统计接口，非写死）
- 店铺管理 / 分类管理 / 评论管理 / 用户管理：均为 列表+搜索+分页+增+改+删
- 鉴权拦截：未登录或非管理员访问后台一律跳转登录页；管理接口校验 token

## 本地运行步骤

```bash
# 1. 进入后端目录，安装依赖
cd backend
npm install

# 2. 初始化数据库（生成 SQLite 数据库与测试数据）
npm run initdb

# 3. 启动服务（同时托管前端静态页面与接口）
npm start
```

浏览器访问 http://localhost:3000/index.html（前台）
后台管理：先用 `jjn_admin / admin123` 登录，再访问 http://localhost:3000/admin/index.html

## 目录结构

见根目录 [agents.md](agents.md)。

## 相关文档

- 接口文档：docs/24002120625-冀佳宁-interface.md
- 数据库文档：docs/24002120625-冀佳宁-database.md
- 建库 SQL 导出：24002120625-冀佳宁.sql
- AI 提示词记录：docs/24002120625-冀佳宁-prompt.md

## 命名规范说明

所有自定义类名、变量、函数、数据表均以姓名拼音缩写 `jjn_` 开头（详见 agents.md）。
