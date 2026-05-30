const ginContent = {
  id: 'gin',
  icon: '🍸',
  name: 'gin',
  title: 'Go Web 框架',
  lang: 'Go',
  desc: '高性能 HTTP Web 框架 — 基于 Radix Tree 路由，支持中间件链、参数绑定、多格式渲染，速度比 HttpRouter 更快。',
  tags: ['Web框架','Radix Tree','中间件','绑定','渲染'],
  badges: 'Go 1.25+ | ⭐ 80k+ GitHub Stars | MIT | gin-gonic/gin',

  hero: `<h1>🍸 <em>gin</em> — Go Web 框架</h1>
<p class="subtitle">高性能 HTTP Web 框架，基于 httprouter 的 Radix Tree 路由，支持中间件链、请求参数自动绑定、多格式响应渲染。</p>`,

  sidebar: [
    { type:'sep', label:'概览' },
    { id:'gin-overview', num:1, label:'项目简介' },
    { id:'gin-request-lifecycle', num:2, label:'请求生命周期' },
    { id:'gin-features', num:3, label:'核心特性' },
    { type:'sep', label:'核心架构' },
    { id:'gin-arch', num:4, label:'整体架构' },
    { id:'gin-engine', num:5, label:'Engine 引擎' },
    { id:'gin-tree', num:6, label:'Radix Tree 路由' },
    { id:'gin-context', num:7, label:'Context 上下文' },
    { id:'gin-handlerchain', num:8, label:'中间件链' },
    { id:'gin-routergroup', num:9, label:'RouterGroup' },
    { id:'gin-respwriter', num:10, label:'ResponseWriter' },
    { id:'gin-binding', num:11, label:'请求绑定' },
    { id:'gin-render', num:12, label:'响应渲染' },
    { type:'sep', label:'内置中间件' },
    { id:'gin-logger', num:13, label:'Logger 日志' },
    { id:'gin-recovery', num:14, label:'Recovery 恢复' },
    { type:'sep', label:'设计亮点' },
    { id:'gin-hl-pool', num:15, label:'Context 对象池' },
    { id:'gin-hl-tree', num:16, label:'Radix Tree 设计' },
    { id:'gin-hl-chain', num:17, label:'Next/Abort 流控' },
    { id:'gin-hl-lazy', num:18, label:'延迟写响应头' },
    { id:'gin-hl-casesens', num:19, label:'大小写不敏感路由' },
    { id:'gin-hl-body', num:20, label:'Body 缓存绑定' },
    { id:'gin-hl-broken', num:21, label:'Broken Pipe 检测' },
    { id:'gin-hl-neg', num:22, label:'内容协商' },
  ],

  sections: {
    'gin-overview': `<p class="file-ref">文件：<code>gin.go</code> · <code>context.go</code> · <code>tree.go</code> · 30+ 文件</p>
      <p>gin 是 Go 生态中 star 最多的 Web 框架。核心设计理念：<strong>零分配路由</strong>（sync.Pool 复用 Context）、<strong>高效的 Radix Tree 路由</strong>（基于 httprouter）、<strong>灵活的中间件链</strong>。</p>
      <div class="tip"><strong>与标准库的关系：</strong> gin 不替换 net/http，而是实现了 http.Handler 接口，作为标准库的上层封装。所有标准库中间件可直接使用。</div>`,

    'gin-request-lifecycle': `
      <h3>📥 完整请求处理流程</h3>
      <p style="color:var(--text2);font-size:12px;margin-bottom:16px;">从 HTTP 请求到达到响应返回的全链路决策流程</p>
      <div class="fc">
        <div class="fc-node start">HTTP 请求到达<br><code>ServeHTTP(w, req)</code></div>
        <div class="fc-arrow"></div>

        <div class="fc-node proc"><span class="fc-tag">Phase 1</span><code>engine.pool.Get()</code> 从 sync.Pool 取 Context<br><code>c.writermem.reset(w)</code> · <code>c.reset()</code><br>重置所有字段（零分配复用）</div>
        <div class="fc-arrow"></div>

        <div class="fc-node proc"><span class="fc-tag">Phase 2</span><code>handleHTTPRequest(c)</code><br>按 HTTP Method 找到 methodTree<br>调用 <code>root.getValue(path, ...)</code></div>
        <div class="fc-arrow"></div>

        <div class="fc-node dec"><span class="dec-text">路由<br>匹配？</span></div>
        <div class="fc-branch">
          <div class="fc-branch-col">
            <span class="fc-branch-label yes">匹配成功</span>
            <div class="fc-arrow green"></div>
            <div class="fc-node proc"><span class="fc-tag">Phase 3</span>赋值 <code>c.handlers</code> · <code>c.Params</code><br>调用 <code>c.Next()</code> 执行中间件链<br>→ 终止后 <code>WriteHeaderNow()</code></div>
            <div class="fc-arrow green"></div>
            <div class="fc-node end">✓ 完成</div>
          </div>
          <div class="fc-branch-col">
            <span class="fc-branch-label no">未匹配</span>
            <div class="fc-arrow"></div>
            <div class="fc-node dec"><span class="dec-text">配置了<br>TSR？</span></div>
          </div>
        </div>

        <div class="fc-arrow"></div>
        <div class="fc-branch" style="justify-content:center;">
          <div class="fc-branch-col">
            <span class="fc-branch-label yes">是 · 斜杠重定向</span>
            <div class="fc-arrow accent"></div>
            <div class="fc-node proc"><code>redirectTrailingSlash(c)</code><br>301/307 重定向到带/去斜杠的路径</div>
            <div class="fc-arrow accent"></div>
            <div class="fc-node end">✓ 重定向完成</div>
          </div>
          <div class="fc-branch-col" style="margin-left:20px;">
            <span class="fc-branch-label no">否</span>
            <div class="fc-arrow"></div>
            <div class="fc-node dec"><span class="dec-text">405 检查？</span></div>
          </div>
        </div>

        <div class="fc-arrow"></div>
        <div class="fc-branch" style="justify-content:center;">
          <div class="fc-branch-col">
            <span class="fc-branch-label yes">其他 Method 存在</span>
            <div class="fc-arrow accent"></div>
            <div class="fc-node proc">设置 Allow Header<br>调用 <code>allNoMethod handlers</code><br>返回 405 + Allow</div>
          </div>
          <div class="fc-branch-col" style="margin-left:20px;">
            <span class="fc-branch-label no">全无</span>
            <div class="fc-arrow red"></div>
            <div class="fc-node proc">调用 <code>allNoRoute handlers</code><br>返回 404</div>
          </div>
        </div>

        <div class="fc-arrow" style="height:20px;"></div>
        <div class="fc-node proc"><span class="fc-tag">Phase 5</span><code>engine.pool.Put(c)</code><br>Context 归还 sync.Pool<br>等待下次复用</div>
        <div class="fc-arrow green"></div>
        <div class="fc-node end">✓ 请求处理完毕</div>
      </div>`,

    'gin-features': `<div class="cards">
        <div class="card"><h4>🌲 Radix Tree 路由</h4><p>基于 httprouter，优先级排序，O(log n) 匹配，支持 :param 和 *catchAll。</p></div>
        <div class="card"><h4>🔗 中间件链</h4><p>灵活的手写链式调用，Next()/Abort() 控制流，coordinated handlers。</p></div>
        <div class="card"><h4>📦 自动绑定</h4><p>支持 JSON/XML/YAML/TOML/Form/Query/Header/URI 多种数据源自动绑定到 struct。</p></div>
        <div class="card"><h4>🎨 多格式渲染</h4><p>JSON/PureJSON/XML/YAML/TOML/HTML/ProtoBuf/SSE 等多种响应格式。</p></div>
        <div class="card"><h4>🔄 对象复用</h4><p>sync.Pool 管理 Context，每个请求零内存分配。</p></div>
        <div class="card"><h4>🧪 易测试</h4><p>提供 gin.CreateTestContext() 和 httptest 集成。</p></div>
        <div class="card"><h4>⚡ 高性能</h4><p>比 HttpRouter 更快，零分配路由，手写 Radix Tree。</p></div>
        <div class="card"><h4>🌍 内容协商</h4><p>Accept Header 解析，自动选择最佳响应格式。</p></div>
      </div>`,

    'gin-arch': `
      <h3 style="margin-bottom:16px;">🧠 模块思维导图</h3>
      <div class="mindmap">
        <div class="mindmap-root" data-scroll="gin-engine">
          🍸 gin Engine
          <span class="root-sub">HTTP 框架调度中心 · 实现 http.Handler</span>
        </div>
        <div class="mindmap-levels">
          <!-- Level 1: 五大核心模块 -->
          <div class="mindmap-level">
            <div class="mindmap-branch">
              <div class="mindmap-node module" data-scroll="gin-tree">🌲 Radix Tree 路由</div>
              <div class="mindmap-sub">
                <span class="mindmap-leaf accent">methodTrees · 每 Method 一棵树</span>
                <span class="mindmap-leaf accent">node 压缩前缀树节点</span>
                <span class="mindmap-leaf accent">addRoute 分裂/合并算法</span>
                <span class="mindmap-leaf accent">priority 命中重排序</span>
                <span class="mindmap-leaf accent">:param / *catchAll 通配</span>
                <span class="mindmap-leaf accent">TSR · 尾部斜杠重定向</span>
              </div>
            </div>
            <div class="mindmap-branch">
              <div class="mindmap-node worker" data-scroll="gin-context">📦 Context 上下文</div>
              <div class="mindmap-sub">
                <span class="mindmap-leaf orange">sync.Pool 对象复用</span>
                <span class="mindmap-leaf orange">Params · URL 路径参数</span>
                <span class="mindmap-leaf orange">Keys · 跨中间件传值</span>
                <span class="mindmap-leaf orange">Errors · 错误收集</span>
                <span class="mindmap-leaf orange">Next/Abort · 流控</span>
                <span class="mindmap-leaf orange">Copy · 协程安全传递</span>
              </div>
            </div>
            <div class="mindmap-branch">
              <div class="mindmap-node io" data-scroll="gin-binding">📥 Binding 绑定</div>
              <div class="mindmap-sub">
                <span class="mindmap-leaf">JSON / XML / YAML / TOML</span>
                <span class="mindmap-leaf">Form / Query / Header / URI</span>
                <span class="mindmap-leaf">ProtoBuf / BSON / MsgPack</span>
                <span class="mindmap-leaf cyan">MustBind · 自动 400</span>
                <span class="mindmap-leaf cyan">ShouldBind · 手动处理</span>
                <span class="mindmap-leaf cyan">Body 缓存 · 多次绑定</span>
              </div>
            </div>
            <div class="mindmap-branch">
              <div class="mindmap-node data" data-scroll="gin-render">📤 Render 渲染</div>
              <div class="mindmap-sub">
                <span class="mindmap-leaf green">JSON / PureJSON / SecureJSON</span>
                <span class="mindmap-leaf green">XML / YAML / TOML / HTML</span>
                <span class="mindmap-leaf green">ProtoBuf / BSON / MsgPack</span>
                <span class="mindmap-leaf green">SSE / Stream / Redirect</span>
                <span class="mindmap-leaf green">Negotiate · 内容协商</span>
              </div>
            </div>
            <div class="mindmap-branch">
              <div class="mindmap-node queue" data-scroll="gin-handlerchain">🔗 中间件系统</div>
              <div class="mindmap-sub">
                <span class="mindmap-leaf purple">HandlersChain · 整数索引链</span>
                <span class="mindmap-leaf purple">RouterGroup · 层级组合</span>
                <span class="mindmap-leaf purple">combineHandlers · 注册时拼接</span>
                <span class="mindmap-leaf purple">Logger · 带颜色日志</span>
                <span class="mindmap-leaf purple">Recovery · Panic 捕获</span>
              </div>
            </div>
          </div>
        </div>
        <div class="mindmap-legend">
          <span><span class="dot m"></span> 路由系统</span>
          <span><span class="dot w"></span> 请求上下文</span>
          <span><span class="dot i"></span> 输入绑定</span>
          <span><span class="dot d"></span> 输出渲染</span>
          <span><span class="dot q"></span> 中间件链</span>
        </div>
      </div>

      <div class="arch-detail">
        <h3>📋 模块职责详表</h3>
        <table class="arch-table">
          <thead><tr><th style="width:25%">模块</th><th style="width:20%">核心文件</th><th style="width:15%">角色</th><th>职责说明</th></tr></thead>
          <tbody>
            <tr>
              <td><strong>Engine</strong></td>
              <td class="file-cell">gin.go:92-189</td>
              <td class="tag-cell"><span class="m">框架实例</span></td>
              <td class="desc-cell"><strong>嵌入 RouterGroup</strong> 获得路由注册能力，实现 <strong>http.Handler</strong>。持有 Radix Tree、sync.Pool、配置项。New() 初始化，Default() 自带 Logger + Recovery。</td>
            </tr>
            <tr>
              <td><strong>ServeHTTP</strong></td>
              <td class="file-cell">gin.go:663-676</td>
              <td class="tag-cell"><span class="m">请求入口</span></td>
              <td class="desc-cell">每个 HTTP 请求的入口：从 sync.Pool <strong>Get Context → reset → handleHTTPRequest → Put</strong>。零分配路由的核心。</td>
            </tr>
            <tr>
              <td><strong>node</strong></td>
              <td class="file-cell">tree.go:99-108</td>
              <td class="tag-cell"><span class="m">树节点</span></td>
              <td class="desc-cell">Radix Tree 节点：<strong>path</strong>（压缩路径）、<strong>indices</strong>（子节点首字符索引）、<strong>priority</strong>（命中次数）、<strong>nType</strong>（static/param/catchAll）。wildChild 标志。</td>
            </tr>
            <tr>
              <td><strong>addRoute</strong></td>
              <td class="file-cell">tree.go:135-249</td>
              <td class="tag-cell"><span class="m">路由注册</span></td>
              <td class="desc-cell">遍历树找<strong>最长公共前缀</strong>，分裂节点或继续深入。<strong>incrementChildPrio</strong> 在命中后前移高频节点，自适应优化。</td>
            </tr>
            <tr>
              <td><strong>getValue</strong></td>
              <td class="file-cell">tree.go:418-665</td>
              <td class="tag-cell"><span class="m">路由匹配</span></td>
              <td class="desc-cell">按 indices 快速匹配子节点，<strong>skippedNodes 回溯</strong>处理参数路由匹配失败。TSR 建议、参数提取、通配符捕获。</td>
            </tr>
            <tr>
              <td><strong>Context</strong></td>
              <td class="file-cell">context.go:61-96</td>
              <td class="tag-cell"><span class="w">请求环境</span></td>
              <td class="desc-cell">每个请求的<strong>全能上下文</strong>：Request/Writer 持有、Params 参数、Keys 跨中间件存储、Errors 收集、queryCache/formCache 懒加载缓存。</td>
            </tr>
            <tr>
              <td><strong>Next / Abort</strong></td>
              <td class="file-cell">context.go:188-209</td>
              <td class="tag-cell"><span class="w">流控</span></td>
              <td class="desc-cell"><strong>整数索引自增</strong>驱动 for 循环执行 handlers。Next() 继续，Abort() 设 index=63 跳过后续。洋葱模型。</td>
            </tr>
            <tr>
              <td><strong>RouterGroup</strong></td>
              <td class="file-cell">routergroup.go:55-61</td>
              <td class="tag-cell"><span class="q">路由组</span></td>
              <td class="desc-cell">IRouter + IRoutes 接口体系。<strong>combineHandlers</strong> 将 group 中间件 + route handlers 注册时拼接为完整链。root 标志控制返回类型。</td>
            </tr>
            <tr>
              <td><strong>binding</strong></td>
              <td class="file-cell">binding/ (30 文件)</td>
              <td class="tag-cell"><span class="i">输入</span></td>
              <td class="desc-cell">自动根据 Content-Type 选绑定器。支持 JSON/XML/YAML/TOML/Form/Query/Header/URI 等。Default() 做 Method + ContentType 匹配。</td>
            </tr>
            <tr>
              <td><strong>render</strong></td>
              <td class="file-cell">render/ (17 文件)</td>
              <td class="tag-cell"><span class="d">输出</span></td>
              <td class="desc-cell">Render 接口统一响应写入，15+ 内置实现。HTML 支持 Debug 模式热加载。Negotiate 根据 Accept 头自动选择格式。</td>
            </tr>
            <tr>
              <td><strong>responseWriter</strong></td>
              <td class="file-cell">response_writer.go</td>
              <td class="tag-cell"><span class="d">响应</span></td>
              <td class="desc-cell">包装 http.ResponseWriter，<strong>延迟写头</strong>：WriteHeader 只缓存，Write/WriteString 才真正写。支持 Hijack/Flush/CloseNotify。</td>
            </tr>
            <tr>
              <td><strong>Logger</strong></td>
              <td class="file-cell">logger.go</td>
              <td class="tag-cell"><span class="q">中间件</span></td>
              <td class="desc-cell">可配置 Formatter，<strong>ANSI 颜色</strong>区分状态码。支持 SkipPaths、SkipQueryString。默认格式打印 Method/Path/Status/Latency/ClientIP。</td>
            </tr>
            <tr>
              <td><strong>Recovery</strong></td>
              <td class="file-cell">recovery.go</td>
              <td class="tag-cell"><span class="q">中间件</span></td>
              <td class="desc-cell">捕获 panic 返回 500。<strong>Broken Pipe 检测</strong>（EPIPE/ECONNRESET）跳过堆栈。<strong>secureRequestDump</strong> 遮盖 Authorization 头。</td>
            </tr>
          </tbody>
        </table>
      </div>`,

    'gin-engine': `<p class="file-ref">文件：<code>gin.go:92-189</code></p>
      <p>Engine 是框架的核心实例，嵌入 RouterGroup 获得路由注册能力，实现 http.Handler 接口。</p>
<div class="code-block"><div class="label">gin.go:92-189 (精简)</div>
<pre><code class="language-go">type Engine struct {
    RouterGroup                    // 嵌入，继承路由注册能力
    trees            methodTrees   // 每种 HTTP Method 一棵 Radix Tree
    pool             sync.Pool     // Context 对象池
    maxParams        uint16        // 预分配 Params 容量
    // 配置项
    RedirectTrailingSlash  bool    // 自动重定向尾部斜杠
    RedirectFixedPath      bool    // 修复路径大小写
    HandleMethodNotAllowed bool    // 405 响应
    ForwardedByClientIP    bool    // 代理 IP 识别
}

func New(opts ...OptionFunc) *Engine {
    engine := &Engine{...}
    engine.pool.New = func() any {
        return engine.allocateContext(engine.maxParams)
    }
    return engine
}

// 实现 http.Handler
func (engine *Engine) ServeHTTP(w http.ResponseWriter, req *http.Request) {
    c := engine.pool.Get().(*Context)  // 从池取
    c.reset()
    engine.handleHTTPRequest(c)        // 路由 → 执行
    engine.pool.Put(c)                 // 归还池
}</code></pre></div>
      <div class="design-note"><div class="dn-title">💡 嵌入 RouterGroup</div><div class="dn-body"><p>Engine 直接嵌入 RouterGroup，使得 <code>r.GET("/ping", ...)</code> 可以直接在 engine 上调用。RouterGroup.returnObj() 通过 root 标志位决定返回 engine 还是 group 自身。</p></div><div class="dn-file">gin.go:92-93, routergroup.go:257-261</div></div>`,

    'gin-tree': `<p class="file-ref">文件：<code>tree.go</code> (950 行)</p>
      <p>gin 的 Radix Tree 实现基于 httprouter，但做了大量改进。核心结构：</p>
<div class="code-block"><div class="label">tree.go:99-108</div>
<pre><code class="language-go">type node struct {
    path      string          // 当前节点路径片段
    indices   string          // 子节点首字符索引（加速查找）
    wildChild bool            // 是否有通配子节点
    nType     nodeType        // static / root / param / catchAll
    priority  uint32          // 优先级（命中次数，用于重排序）
    children  []*node         // 子节点
    handlers  HandlersChain   // 路由处理函数
    fullPath  string
}</code></pre></div>
      <h3>路由插入（addRoute）</h3>
      <p>核心算法：遍历 Radix Tree，找最长公共前缀，执行节点分裂或合并。通配符（:param / *catchAll）始终放在 children 末尾。</p>
<div class="code-block"><div class="label">tree.go:135-249 (精简)</div>
<pre><code class="language-go">func (n *node) addRoute(path string, handlers HandlersChain) {
    // 1. 找最长公共前缀
    i := longestCommonPrefix(path, n.path)
    // 2. 需要分裂当前节点
    if i < len(n.path) {
        child := node{path: n.path[i:], ...}
        n.children = []*node{&child}
        n.path = path[:i]
    }
    // 3. 继续处理剩余路径
    if i < len(path) {
        c := path[i] // 下一个字节
        // 在 indices 中查找匹配的子节点
        for j := 0; j < len(n.indices); j++ {
            if c == n.indices[j] {
                n = n.children[j]
                continue walk  // 走向子节点
            }
        }
        // 没有匹配，插入新子节点
    }
    n.handlers = handlers
}</code></pre></div>
      <div class="design-note"><div class="dn-title">💡 Priority 优先级</div><div class="dn-body"><p>每次路由命中后对应节点的 priority++，然后通过 incrementChildPrio 将高频节点前移。这样热门路由在 indices 中更靠前，减少遍历次数。这是 Radix Tree 的自适应优化。</p></div><div class="dn-file">tree.go:111-131</div></div>

      <h3>🌲 Radix Tree 路由插入算法流程</h3>
      <p style="color:var(--text2);font-size:12px;margin-bottom:12px;">以注册 <code>GET /user/profile</code> 和 <code>GET /user/settings</code> 为例（树中已存在 <code>/user/logout</code>）</p>
      <div class="fc">
        <div class="fc-node start">addRoute("/user/profile", handlers)</div>
        <div class="fc-arrow"></div>

        <div class="fc-node proc"><span class="fc-tag">Step 1</span>计算 <code>longestCommonPrefix(path, n.path)</code><br>与根节点 "/user/" 对比 → 公共前缀 i=6</div>
        <div class="fc-arrow"></div>

        <div class="fc-node dec"><span class="dec-text">i ＜<br>len(path)？</span></div>
        <div class="fc-branch">
          <div class="fc-branch-col">
            <span class="fc-branch-label yes">剩余 "profile" 需处理</span>
            <div class="fc-arrow green"></div>
            <div class="fc-node proc"><span class="fc-tag">Step 2</span>在 n.indices 中查找首字符 'p'<br>→ 未找到 → 创建新子节点</div>
            <div class="fc-arrow green"></div>
            <div class="fc-node proc">n.indices 追加 'p'<br>addChild 插入 profile 节点<br><code>handlers 赋值</code></div>
            <div class="fc-arrow green"></div>
            <div class="fc-node end">✓ 插入完成<br>树结构：/user/ → [logout, profile, settings]</div>
          </div>
          <div class="fc-branch-col">
            <span class="fc-branch-label no">路径完全匹配</span>
            <div class="fc-arrow red"></div>
            <div class="fc-node warn">panic：handler 已注册</div>
          </div>
        </div>
      </div>

      <h3>🔀 节点分裂示意</h3>
      <p style="color:var(--text2);font-size:12px;margin-bottom:12px;">注册 <code>/user/admin</code> 时，与已存在的 <code>/user/profile</code> 分裂</p>
      <div class="fc-horizontal">
        <div class="fc-h-step"><div class="fc-h-node blue">/user/</div><div class="fc-h-label">分裂前<br>含 profile</div></div>
        <div class="fc-h-arrow"></div>
        <div class="fc-h-step"><div class="fc-h-node orange">分裂</div><div class="fc-h-label">公共前缀<br>无新增</div></div>
        <div class="fc-h-arrow"></div>
        <div class="fc-h-step"><div class="fc-h-node green">/user/</div><div class="fc-h-label">分裂后<br>indices="pa"</div></div>
        <div class="fc-h-arrow"></div>
        <div class="fc-h-step"><div class="fc-h-node purple">admin</div><div class="fc-h-label">新子节点<br>handlers 赋值</div></div>
      </div>
      <p style="color:var(--text2);font-size:11px;margin-top:8px;">若注册 <code>/use</code>（比 /user/ 短），则 /user/ 节点自身会被分裂为 /use 和 /r/</p>`,

    'gin-context': `<p class="file-ref">文件：<code>context.go</code> (1518 行)</p>
      <p>Context 是 gin 中最核心的类型，贯穿整个请求生命周期。它是每个请求的"环境"，承载了请求数据、响应写入、参数解析等功能。</p>
<div class="code-block"><div class="label">context.go:61-96</div>
<pre><code class="language-go">type Context struct {
    writermem responseWriter
    Request   *http.Request
    Writer    ResponseWriter
    Params    Params              // URL 参数
    handlers  HandlersChain       // 中间件链
    index     int8                // 当前执行到的 handler 索引
    fullPath  string
    engine    *Engine
    Keys      map[any]any         // 请求级别的 KV 存储
    Errors    errorMsgs           // 错误收集
    Accepted  []string            // Accept 解析结果
    queryCache url.Values         // 查询参数缓存
    formCache  url.Values         // 表单参数缓存
}</code></pre></div>
      <p>Context 提供的能力可以概括为：<strong>输入 + 输出 + 流程控制</strong>。</p>
      <ul style="margin:10px 0 0 20px;color:var(--text2);font-size:13px;">
        <li><strong>输入：</strong>Param/Query/PostForm、Bind/BindJSON/ShouldBind、ClientIP、GetHeader</li>
        <li><strong>输出：</strong>JSON/XML/YAML/HTML/String/File、Status/Header/SetCookie、Redirect</li>
        <li><strong>流程控制：</strong>Next/Abort、Error/AbortWithStatus、Set/Get（跨中间件传值）</li>
      </ul>`,

    'gin-handlerchain': `<p class="file-ref">文件：<code>context.go:188-195</code> · <code>gin.go:56-65</code></p>
      <p>gin 的中间件链通过 <strong>整数索引自增</strong> 实现，不依赖栈帧或递归调用，是手写的高性能流控机制。</p>
<div class="code-block"><div class="label">context.go:188-195</div>
<pre><code class="language-go">func (c *Context) Next() {
    c.index++
    for c.index < safeInt8(len(c.handlers)) {
        if c.handlers[c.index] != nil {
            c.handlers[c.index](c)  // 调用下一个 handler
        }
        c.index++
    }
}

func (c *Context) Abort() {
    c.index = abortIndex  // math.MaxInt8 >> 1 = 63
}</code></pre></div>
      <div class="design-note"><div class="dn-title">💡 链式执行的精妙设计</div><div class="dn-body"><p><strong>组合时机：</strong> RouterGroup.combineHandlers 在路由注册时就将 group 中间件 + route handlers 合并为完整链条，运行时无需拼接。</p><p><strong>Abort 机制：</strong> 将 index 设为 abortIndex (63)，后续 handler 因 index >= len(handlers) 被跳过。不停止当前 handler，只阻止后续。</p><p><strong>重入安全：</strong> HandleContext 保存/恢复 index 和 handlers，支持在 handler 内部重新路由。</p></div><div class="dn-file">context.go:188-209, routergroup.go:244-251</div></div>

      <h3>🔄 中间件链执行流程（洋葱模型）</h3>
      <div class="fc">
        <div class="fc-node start">c.Next() 被调用<br><code>c.index = -1</code> 初始值</div>
        <div class="fc-arrow"></div>

        <div class="fc-node proc"><span class="fc-tag">Step 1</span><code>c.index++ → index=0</code><br>执行 <code>AuthMiddleware(c)</code><br>中间件内部调用 <code>c.Next()</code></div>
        <div class="fc-arrow"></div>

        <div class="fc-node proc"><span class="fc-tag">Step 2</span><code>c.index++ → index=1</code><br>执行 <code>LoggerMiddleware(c)</code><br>中间件内部调用 <code>c.Next()</code></div>
        <div class="fc-arrow"></div>

        <div class="fc-node proc"><span class="fc-tag">Step 3</span><code>c.index++ → index=2</code><br>执行 <strong>业务 Handler</strong><br>（不调用 Next，直接 return）</div>
        <div class="fc-arrow"></div>

        <div class="fc-node proc" style="border-color:var(--purple);"><span class="fc-tag" style="background:var(--purple);">回溯</span>LoggerMiddleware 中 <code>c.Next()</code> 之后的代码执行<br>（如记录 latency、日志输出）</div>
        <div class="fc-arrow"></div>

        <div class="fc-node proc" style="border-color:var(--purple);"><span class="fc-tag" style="background:var(--purple);">回溯</span>AuthMiddleware 中 <code>c.Next()</code> 之后的代码执行</div>
        <div class="fc-arrow"></div>

        <div class="fc-node end">✓ 链执行完毕<br>回到 handleHTTPRequest → WriteHeaderNow()</div>
      </div>

      <h3>🚫 Abort 中断流程</h3>
      <div class="fc-horizontal">
        <div class="fc-h-step"><div class="fc-h-node blue">A</div><div class="fc-h-label">Auth 中间件<br>验证失败</div></div>
        <div class="fc-h-arrow"></div>
        <div class="fc-h-step"><div class="fc-h-node orange">Abort</div><div class="fc-h-label"><code>AbortWithStatus(401)</code><br>设置 <code>c.index = 63</code></div></div>
        <div class="fc-h-arrow"></div>
        <div class="fc-h-step"><div class="fc-h-node purple">✗</div><div class="fc-h-label">后续 handler<br>全部被跳过</div></div>
        <div class="fc-h-arrow"></div>
        <div class="fc-h-step"><div class="fc-h-node green">→</div><div class="fc-h-label">返回 401<br>响应已写入</div></div>
      </div>`,

    'gin-routergroup': `<p class="file-ref">文件：<code>routergroup.go</code> (262 行)</p>
      <p>RouterGroup 实现路由分组和中间件作用域。核心接口和类型：</p>
<div class="code-block"><div class="label">routergroup.go:27-61</div>
<pre><code class="language-go">type IRouter interface { IRoutes; Group(string, ...HandlerFunc) *RouterGroup }
type IRoutes interface {
    Use(...HandlerFunc) IRoutes
    GET/POST/PUT/DELETE/...(string, ...HandlerFunc) IRoutes
    Static/StaticFS/StaticFile(string, string) IRoutes
}
type RouterGroup struct {
    Handlers HandlersChain   // 该 group 的中间件
    basePath string          // 路径前缀
    engine   *Engine         // 反向引用
    root     bool            // 是否是 Engine 本身
}

func (group *RouterGroup) Group(relativePath string, handlers ...HandlerFunc) *RouterGroup {
    return &RouterGroup{
        Handlers: group.combineHandlers(handlers),  // 继承父 group 的中间件
        basePath: group.calculateAbsolutePath(relativePath),
        engine:   group.engine,
    }
}</code></pre></div>
      <div class="design-note"><div class="dn-title">💡 稳定的组合策略</div><div class="dn-body"><p>每个子 Group 创建时，通过 combineHandlers 将父 Group 的中间件合并到自己的 Handlers 中。路由注册时再次 combine，最终形成：<strong>全局中间件 + Group 中间件 + 路由 Handler</strong> 的完整链条。所有组合在注册时完成，运行时零开销。</p></div></div>`,

    'gin-respwriter': `<p class="file-ref">文件：<code>response_writer.go</code> (141 行)</p>
      <p>gin 自定义了 ResponseWriter，包装 http.ResponseWriter 并添加多种实用能力：</p>
<div class="code-block"><div class="label">response_writer.go:49-83 (精简)</div>
<pre><code class="language-go">type responseWriter struct {
    http.ResponseWriter
    size   int     // 已写入字节数
    status int     // HTTP 状态码（缓存）
}

func (w *responseWriter) WriteHeader(code int) {
    if w.Written() { return }  // 防止重复写头
    w.status = code             // 只缓存，不写
}

func (w *responseWriter) WriteHeaderNow() {
    if !w.Written() {
        w.size = 0
        w.ResponseWriter.WriteHeader(w.status)  // 真正写头
    }
}

func (w *responseWriter) Write(data []byte) (int, error) {
    w.WriteHeaderNow()  // 首次写 body 时才写头
    n, err := w.ResponseWriter.Write(data)
    w.size += n
    return n, err
}</code></pre></div>
      <div class="design-note"><div class="dn-title">💡 延迟写头（Lazy Header Write）</div><div class="dn-body"><p>gin 的 WriteHeader 只缓存状态码，不立刻写入。真正的头写入发生在第一次 Write/WriteString 时。这使得中间件可以在 handler 执行后修改状态码（例如从 200 改为 500），而不会触发 "headers already written" 错误。</p></div><div class="dn-file">response_writer.go:67-82</div></div>`,

    'gin-binding': `<p class="file-ref">目录：<code>binding/</code> (30 个文件)</p>
      <p>binding 包实现请求数据的自动绑定。支持 JSON、XML、YAML、TOML、Form、Query、Header、URI、ProtoBuf、BSON 等多种数据源：</p>
<div class="code-block"><div class="label">binding/binding.go (精简)</div>
<pre><code class="language-go">type Binding interface {
    Name() string
    Bind(*http.Request, any) error
}
type BindingBody interface {
    Binding
    BindBody([]byte, any) error
}

var (
    JSON = jsonBinding{}
    XML  = xmlBinding{}
    YAML = yamlBinding{}
    Form = formBinding{}
    Query = queryBinding{}
    ...
)

// 根据 Method 和 Content-Type 自动选择 Binding
func Default(method, contentType string) Binding { ... }</code></pre></div>
      <p>Context 层提供三种风格的 API：</p>
      <table style="font-size:12px;color:var(--text2);width:100%;border-collapse:collapse;">
        <tr style="background:var(--bg3)"><td style="padding:6px 12px"><strong>MustBind</strong></td><td>绑定失败自动 Abort + 返回 400</td></tr>
        <tr><td style="padding:6px 12px"><strong>ShouldBind</strong></td><td>绑定失败只返回 error，不自动 Abort</td></tr>
        <tr style="background:var(--bg3)"><td style="padding:6px 12px"><strong>ShouldBindBodyWith</strong></td><td>缓存 body，多次绑定只读一次</td></tr>
      </table>

      <h3>🔗 自动绑定决策流程</h3>
      <div class="fc">
        <div class="fc-node start">调用 c.Bind(&obj) / c.ShouldBind(&obj)</div>
        <div class="fc-arrow"></div>

        <div class="fc-node proc"><span class="fc-tag">Step 1</span><code>binding.Default(method, contentType)</code><br>根据 HTTP Method + Content-Type 自动选绑定器</div>
        <div class="fc-arrow"></div>

        <div class="fc-node dec"><span class="dec-text">找到<br>匹配？</span></div>
        <div class="fc-branch">
          <div class="fc-branch-col">
            <span class="fc-branch-label yes">匹配到绑定器</span>
            <div class="fc-arrow green"></div>
            <div class="fc-node proc"><span class="fc-tag">Step 2</span>调用 <code>binding.Bind(req, &obj)</code><br>解析 Body/Query/Header/URI 等<br>通过反射填充 struct 字段</div>
          </div>
          <div class="fc-branch-col">
            <span class="fc-branch-label no">无匹配</span>
            <div class="fc-arrow red"></div>
            <div class="fc-node warn">返回错误</div>
          </div>
        </div>
        <div class="fc-arrow"></div>

        <div class="fc-node dec"><span class="dec-text">绑定<br>成功？</span></div>
        <div class="fc-branch">
          <div class="fc-branch-col">
            <span class="fc-branch-label yes">成功</span>
            <div class="fc-arrow green"></div>
            <div class="fc-node end">✓ 返回 nil<br>obj 已填充</div>
          </div>
          <div class="fc-branch-col">
            <span class="fc-branch-label no">失败</span>
            <div class="fc-arrow red"></div>
            <div class="fc-node proc" style="border-color:var(--red);">MustBind → <code>AbortWithError(400)</code><br>ShouldBind → 返回 error，不 Abort<br>ShouldBindBodyWith → 缓存 body 重试</div>
          </div>
        </div>
      </div>

      <h3>📋 绑定器选择表（binding.Default）</h3>
      <table class="arch-table" style="margin-top:16px;">
        <thead><tr><th>HTTP Method</th><th>Content-Type</th><th>选择的 Binding</th></tr></thead>
        <tbody>
          <tr><td>GET</td><td>—</td><td><strong>Form</strong>（从 Query 解析）</td></tr>
          <tr><td>POST/PUT/PATCH</td><td>application/json</td><td><strong>JSON</strong></td></tr>
          <tr><td>POST/PUT/PATCH</td><td>application/xml</td><td><strong>XML</strong></td></tr>
          <tr><td>POST/PUT/PATCH</td><td>application/x-www-form-urlencoded</td><td><strong>Form</strong></td></tr>
          <tr><td>POST/PUT/PATCH</td><td>multipart/form-data</td><td><strong>Form</strong></td></tr>
          <tr><td>POST/PUT/PATCH</td><td>application/yaml</td><td><strong>YAML</strong></td></tr>
          <tr><td>任意</td><td>—</td><td>回退到 <strong>Form</strong></td></tr>
        </tbody>
      </table>`,

    'gin-render': `<p class="file-ref">目录：<code>render/</code> (17 个文件)</p>
      <p>render 包用策略模式封装各种响应格式：</p>
<div class="code-block"><div class="label">render/render.go</div>
<pre><code class="language-go">type Render interface {
    Render(http.ResponseWriter) error
    WriteContentType(http.ResponseWriter)
}

// 内置实现
type JSON       struct { Data any }      // c.JSON(200, obj)
type IndentedJSON struct { Data any }    // 缩进 JSON
type SecureJSON struct { Prefix string; Data any }
type AsciiJSON  struct { Data any }
type PureJSON   struct { Data any }      // 不转义 HTML
type XML        struct { Data any }      // c.XML(200, obj)
type YAML       struct { Data any }
type TOML       struct { Data any }
type ProtoBuf   struct { Data any }
type HTML       struct { ... }           // 模板渲染
type Redirect   struct { ... }           // 重定向
type Reader     struct { ... }           // io.Reader 流式
type String     struct { ... }           // 字符串
type Data       struct { ... }           // 原始字节</code></pre></div>`,

    'gin-logger': `<p class="file-ref">文件：<code>logger.go</code> (314 行)</p>
      <p>Logger 中间件记录每个请求的延迟、状态码、方法、路径、IP：</p>
<div class="code-block"><div class="label">logger.go (精简)</div>
<pre><code class="language-go">func Logger() HandlerFunc { return LoggerWithConfig(LoggerConfig{}) }

func LoggerWithConfig(conf LoggerConfig) HandlerFunc {
    return func(c *Context) {
        start := time.Now()
        c.Next()  // 执行后续 handler
        latency := time.Since(start)

        // 根据状态码选择颜色：2xx=绿 3xx=白 4xx=黄 5xx=红
        statusCode := c.Writer.Status()
        color := statusColor(statusCode)

        fmt.Fprintf(out, "[GIN] %v |%s %3d %s| %13v | %15s | %-7s %#v\n",
            time.Now().Format("2006/01/02 - 15:04:05"),
            color, statusCode, reset,
            latency, c.ClientIP(), c.Request.Method, path,
        )
    }
}</code></pre></div>
      <div class="design-note"><div class="dn-title">💡 灵活的 Formatter 接口</div><div class="dn-body"><p>LoggerConfig.Formatter 允许完全自定义日志格式。传入 LogFormatterParams（含 Method/Path/Status/Latency/ClientIP 等），返回格式化字符串。可轻松集成 ELK、Prometheus 等监控系统。</p></div></div>`,

    'gin-recovery': `<p class="file-ref">文件：<code>recovery.go</code> (199 行)</p>
      <p>Recovery 中间件捕获 panic，打印堆栈，返回 500。设计了 Broken Pipe 检测和自定义 Recovery 函数：</p>
<div class="code-block"><div class="label">recovery.go:53-91 (精简)</div>
<pre><code class="language-go">func CustomRecoveryWithWriter(out io.Writer, handle RecoveryFunc) HandlerFunc {
    return func(c *Context) {
        defer func() {
            if rec := recover(); rec != nil {
                // 检测 Broken Pipe（连接断开不应算 panic）
                var isBrokenPipe bool
                if err, ok := rec.(error); ok {
                    isBrokenPipe = errors.Is(err, syscall.EPIPE) ||
                        errors.Is(err, syscall.ECONNRESET)
                }
                if isBrokenPipe {
                    c.Abort()
                } else {
                    handle(c, rec)  // 自定义恢复逻辑
                }
                // Debug 模式下打印完整堆栈和请求信息
                if IsDebugging() { /* print stack + request dump */ }
            }
        }()
        c.Next()
    }
}</code></pre></div>
      <div class="design-note"><div class="dn-title">💡 Broken Pipe 特殊处理</div><div class="dn-body"><p>panic 可能只是客户端断连（EPIPE/ECONNRESET），不应记录为严重错误。Recovery 通过 errors.Is 检测这些系统错误，跳过堆栈打印，只 Abort 而不返回 500。</p><p>secureRequestDump 会自动遮盖 Authorization 头，防止密码泄露到日志。</p></div></div>`,

    'gin-hl-pool': `<h2 style="color:var(--purple)">💎 Context 对象池 — 零分配路由</h2>
      <p class="file-ref">文件：<code>gin.go:228-231</code> · <code>gin.go:663-676</code></p>
      <div class="code-block"><div class="label">gin.go</div>
<pre><code class="language-go">engine.pool.New = func() any {
    return engine.allocateContext(engine.maxParams)
}
func (engine *Engine) ServeHTTP(w http.ResponseWriter, req *http.Request) {
    c := engine.pool.Get().(*Context)  // 从池中获取，零分配
    c.writermem.reset(w)
    c.Request = req
    c.reset()
    engine.handleHTTPRequest(c)
    engine.pool.Put(c)                 // 归还，下次复用
}</code></pre></div>
      <div class="design-note"><div class="dn-title">💡 为什么重要</div><div class="dn-body"><p>每个 HTTP 请求创建一个 Context 会产生海量 GC 压力。sync.Pool 管理 Context，高并发下几乎所有请求都从池中取用现有对象，实现<strong>零分配</strong>。context.go 的 reset() 方法精心重置所有字段（切片截零、map 置 nil），确保复用无残留。</p></div></div>`,

    'gin-hl-tree': `<h2 style="color:var(--purple)">💎 Radix Tree — 前缀树路由</h2>
      <p class="file-ref">文件：<code>tree.go</code></p>
      <p>Radix Tree（压缩前缀树）是 gin 高性能路由的核心。相比普通前缀树，它把单子节点的路径压缩为一个节点，大幅减少节点数和查找步数。</p>
      <div class="code-block"><div class="label">示例：注册 /user/profile 和 /user/settings</div>
<pre><code class="language-go">// Radix Tree 结构：
// root: "/user/"
//   ├── "profile"    (handlers)
//   └── "settings"   (handlers)
//
// 普通 Trie 结构 (每个字符一个节点)：
// root → u → s → e → r → / → p → r → o → f → i → l → e (handlers)
//                            → s → e → ... (much longer path)</code></pre></div>
      <div class="design-note"><div class="dn-title">💡 精准的节点管理</div><div class="dn-body"><p><strong>indices 字符串：</strong> 每个节点存储子节点首字符的集合，查找子节点时先检查 byte 匹配，O(1) 定位。<strong>priority 排序：</strong> 命中频率影响子节点顺序，热门路由前缀靠前。<strong>wildChild 标志：</strong> 通配符节点固定放在 children 末尾，静态路由优先匹配。</p></div></div>`,

    'gin-hl-chain': `<h2 style="color:var(--purple)">💎 Next/Abort 流控 — 手写索引链</h2>
      <p class="file-ref">文件：<code>context.go:188-209</code></p>
      <p>大多数 Web 框架的中间件链通过栈帧递归实现。gin 创新性地使用<strong>整数索引 + for 循环</strong>，性能更高、更可控：</p>
      <div class="code-block"><div class="label">中间件执行示意</div>
<pre><code class="language-go">// 注册顺序：
r.Use(AuthMiddleware)    // index 0
r.Use(LoggerMiddleware)  // index 1
r.GET("/", handler)      // index 2

// 执行流程：
// c.index=-1 → Next() → c.index=0 → AuthMiddleware(c)
//   AuthMiddleware 内部调用 c.Next()
//   → c.index=1 → LoggerMiddleware(c)
//     LoggerMiddleware 内部调用 c.Next()
//     → c.index=2 → handler(c)
//     ← handler 返回
//   ← LoggerMiddleware 继续执行 Next() 之后的代码
// ← AuthMiddleware 继续执行 Next() 之后的代码</code></pre></div>
      <div class="design-note"><div class="dn-title">💡 洋葱模型</div><div class="dn-body"><p>中间件通过 Next() 实现洋葱模型：请求进入时层层穿透，响应返回时层层回溯。AuthMiddleware 可以在 handler 执行前验证，在 handler 返回后记录耗时等。</p></div></div>`,

    'gin-hl-lazy': `<h2 style="color:var(--purple)">💎 延迟写响应头</h2>
      <p class="file-ref">文件：<code>response_writer.go:67-82</code></p>
<div class="code-block"><div class="label">response_writer.go</div>
<pre><code class="language-go">func (w *responseWriter) WriteHeader(code int) {
    if w.Written() { return }  // 不允许重复写
    w.status = code             // 缓存，不写
}
func (w *responseWriter) Write(data []byte) (int, error) {
    w.WriteHeaderNow()          // 首次写 body 时才真正写头
    return w.ResponseWriter.Write(data)
}</code></pre></div>
      <div class="design-note"><div class="dn-title">💡 核心价值</div><div class="dn-body"><p>允许中间件在 handler 执行后修改状态码（如 200 → 500），而不触发 Go 标准库的 "headers already written" 错误。也避免了无 body 响应（204/304）的冗余头写入。</p></div></div>`,

    'gin-hl-casesens': `<h2 style="color:var(--purple)">💎 大小写不敏感路由查找</h2>
      <p class="file-ref">文件：<code>tree.go:671-949</code></p>
      <p>当 RedirectFixedPath 开启时，路由失败会尝试大小写不敏感查找：</p>
<div class="code-block"><div class="label">tree.go:671-684</div>
<pre><code class="language-go">func (n *node) findCaseInsensitivePath(path string, fixTrailingSlash bool) ([]byte, bool) {
    ciPath := n.findCaseInsensitivePathRec(path, buf, [4]byte{}, fixTrailingSlash)
    return ciPath, ciPath != nil
}

// 递归查找，支持 Unicode 大小写转换
func (n *node) findCaseInsensitivePathRec(path string, ciPath []byte, rb [4]byte, fixTrailingSlash bool) []byte {
    // 使用 strings.EqualFold 比较路径片段
    // 对不匹配的 rune 执行 unicode.ToLower/ToUpper 转换后再匹配
    // 支持多字节 UTF-8 字符
}</code></pre></div>
      <div class="design-note"><div class="dn-title">💡 真正的 Unicode 支持</div><div class="dn-body"><p>不只是 ASCII 的 tolower，而是使用 <code>unicode.ToLower</code>/<code>unicode.ToUpper</code> 处理完整 Unicode 字符集。rb [4]byte 作为 rune 缓冲区在递归中传递，避免额外分配。同时尝试大小写两种匹配，取首次成功的结果。</p></div></div>`,

    'gin-hl-body': `<h2 style="color:var(--purple)">💎 Body 缓存绑定</h2>
      <p class="file-ref">文件：<code>context.go:949-972</code></p>
      <p>ShouldBindBodyWith 读取一次 body 后缓存到 Context.Keys，后续绑定直接从缓存读取，支持多次绑定同一 body：</p>
<div class="code-block"><div class="label">context.go:957-972</div>
<pre><code class="language-go">func (c *Context) ShouldBindBodyWith(obj any, bb binding.BindingBody) (err error) {
    var body []byte
    if cb, ok := c.Get(BodyBytesKey); ok {
        body = cb.([]byte)  // 优先从缓存取
    }
    if body == nil {
        body, err = io.ReadAll(c.Request.Body)  // 首次读取
        if err != nil { return err }
        c.Set(BodyBytesKey, body)  // 缓存
    }
    return bb.BindBody(body, obj)
}</code></pre></div>
      <div class="design-note"><div class="dn-title">💡 一次读取，多次绑定</div><div class="dn-body"><p>http.Request.Body 是 io.ReadCloser，只能读一次。gin 缓存后支持先绑定 JSON → 验证 → 再绑定到另一个 struct → 记录审计日志，多次使用同一 body 数据。</p></div></div>`,

    'gin-hl-broken': `<h2 style="color:var(--purple)">💎 Broken Pipe 智能检测</h2>
      <p class="file-ref">文件：<code>recovery.go:63-69</code></p>
      <p>panic 不一定是 bug。客户端断连（EPIPE/ECONNRESET）或 AbortHandler 会触发 panic，但这些不应该记录为错误：</p>
<div class="code-block"><div class="label">recovery.go</div>
<pre><code class="language-go">var isBrokenPipe bool
if err, ok := rec.(error); ok {
    isBrokenPipe = errors.Is(err, syscall.EPIPE) ||
        errors.Is(err, syscall.ECONNRESET) ||
        errors.Is(err, http.ErrAbortHandler)
}
if isBrokenPipe {
    c.Abort()       // 只 Abort，不写 500，不打印 stack
} else {
    handle(c, rec)  // 正常恢复：500 + stack trace
}</code></pre></div>
      <div class="design-note"><div class="dn-title">💡 生产环境友好</div><div class="dn-body"><p>高并发下客户端随时可能断连，Broken Pipe 是正常现象。gin 自动识别这些场景，不污染日志、不触发告警。secureRequestDump 遮盖 Authorization 头，防止密码泄漏到日志。</p></div></div>`,

    'gin-hl-neg': `<h2 style="color:var(--purple)">💎 内容协商（Content Negotiation）</h2>
      <p class="file-ref">文件：<code>context.go:1379-1456</code></p>
      <p>gin 实现了完整的 HTTP Accept Header 解析和内容协商：</p>
<div class="code-block"><div class="label">context.go:1393-1426</div>
<pre><code class="language-go">func (c *Context) NegotiateFormat(offered ...string) string {
    if c.Accepted == nil {
        c.Accepted = parseAccept(c.requestHeader("Accept"))  // 解析 Accept 头
    }
    for _, accepted := range c.Accepted {
        for _, offer := range offered {
            if matches(accepted, offer) { return offer }
        }
    }
    return offered[0]  // 默认返回第一个
}

func (c *Context) Negotiate(code int, config Negotiate) {
    switch c.NegotiateFormat(config.Offered...) {
    case MIMEJSON: c.JSON(code, ...)
    case MIMEXML:  c.XML(code, ...)
    ...
    }
}</code></pre></div>
      <div class="design-note"><div class="dn-title">💡 一个接口，多格式响应</div><div class="dn-body"><p>Negotiate 方法让同一个接口根据客户端 Accept 头自动返回 JSON/XML/HTML 等不同格式。parseAccept 解析完整的 Accept 头（含 q 值优先级），NegotiateFormat 做匹配。这是 RESTful API 最佳实践。</p></div></div>`,
  }
};
