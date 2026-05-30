# SourceLens — 源码阅读平台

深度阅读优秀开源项目的源码，通过思维导图、流程图、设计亮点标注等方式，直观理解核心架构与设计思想。

## 项目结构

```
sourcelens/
├── index.html              # 首页 + 详情页框架
├── css/style.css           # 全局样式
├── js/
│   ├── app.js              # 应用逻辑：粒子系统、路由切换、导航追踪
│   └── projects/
│       ├── ants.js         # ants 协程池内容数据
│       └── gin.js          # gin Web 框架内容数据
└── package.json
```

## 启动方式

### 本地访问

```bash
cd sourcelens
python3 -m http.server 3000
```

浏览器打开 `http://localhost:3000`

### 局域网访问

```bash
python3 -m http.server 3000 --bind 0.0.0.0
```

其他设备通过 `http://<你的IP>:3000` 访问。

查看本机局域网 IP：

```bash
ipconfig getifaddr en0   # macOS
ip addr show              # Linux
```

## 已收录项目

| 项目 | 语言 | 描述 |
|---|---|---|
| 🐜 [ants](https://github.com/panjf2000/ants) | Go | 高性能 goroutine 池，13k+ Stars |
| 🍸 [gin](https://github.com/gin-gonic/gin) | Go | 高性能 HTTP Web 框架，80k+ Stars |

## 添加新项目

只需 3 步，即可新增一个源码阅读项目：

### 1. 创建内容文件

在 `js/projects/` 下新建 `xxx.js`，按以下结构定义项目数据：

```js
const xxxContent = {
  id: 'xxx',                    // 唯一 ID
  icon: '🦀',                   // 首页卡片图标
  name: 'xxx',                  // 项目名称
  title: '简短的标题描述',        // 首页卡片标题
  lang: 'Go',                   // 语言标签
  desc: '一句话描述...',         // 首页卡片描述
  tags: ['标签1', '标签2'],      // 首页卡片标签
  badges: 'Go 1.20+ | MIT | xxx/xxx',  // 详情页 badges

  hero: `<h1>🦀 <em>xxx</em> — 标题</h1>
<p class="subtitle">简介描述...</p>`,

  sidebar: [                    // 侧边栏目录
    { type:'sep', label:'概览' },
    { id:'xxx-overview', num:1, label:'项目简介' },
    { id:'xxx-arch', num:2, label:'整体架构' },
    { type:'sep', label:'设计亮点' },
    { id:'xxx-hl-1', num:3, label:'亮点一' },
  ],

  sections: {                   // 每个章节的 HTML 内容
    'xxx-overview': `...`,
    'xxx-arch': `...`,
    'xxx-hl-1': `...`,
  }
};
```

### 2. 注册到应用

在 `js/app.js` 顶部的 `allProjects` 对象中注册：

```js
const allProjects = { ants: antsContent, gin: ginContent, xxx: xxxContent };
```

### 3. 添加首页卡片

在 `index.html` 的 `#projects-section` 中添加：

```html
<div class="project-card" onclick="showDetail('xxx')">
  <div class="card-shine"></div>
  <div class="card-icon">🦀</div>
  <h3>xxx</h3>
  <div class="card-lang go">Go</div>
  <p>你的描述...</p>
  <div class="card-tags"><span>标签1</span><span>标签2</span></div>
</div>
```

并在 `index.html` 底部引入 JS 文件：

```html
<script src="js/projects/xxx.js"></script>
```

## 页面功能

- **粒子背景**：80 个蓝紫色交互粒子 + 浮动光晕
- **思维导图**：树形模块架构，彩色分类，可点击跳转
- **流程图**：菱形决策节点 + 分支路径，覆盖核心流程决策逻辑
- **代码高亮**：基于 highlight.js，Go 语法高亮
- **设计亮点**：紫色边框标注，解释精妙设计思路
- **模块详表**：文件引用 + 角色标签 + 职责说明
- **响应式布局**：适配桌面和移动端

## 内容模块说明

每个项目的内容组织遵循统一模式：

| 模块 | 说明 |
|---|---|
| 概览（项目简介 / 特性 / 场景） | 项目是什么、为什么用它、在哪里用 |
| 核心架构（思维导图 / 模块详表 / 流程） | 模块拆解、数据流、任务流程 |
| 核心模块（源码分析 + 流程图） | 逐个模块的代码精读与流程可视化 |
| 设计亮点（代码 + 设计解读） | 巧妙设计的实现方式与设计思路 |

## 依赖

- [highlight.js](https://highlightjs.org/) — CDN 引入，代码语法高亮
- 无其他构建依赖，纯静态页面
