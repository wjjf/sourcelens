// Ants project content
const antsContent = {
  id: 'ants',
  icon: '🐜',
  name: 'ants',
  title: 'Go 协程池',
  lang: 'Go',
  desc: '高性能 goroutine 池 — 复用 goroutine 减少内存占用，支持动态扩缩、负载均衡、自动清理。',
  tags: ['协程池','并发控制','自旋锁','对象复用'],
  badges: 'Go 1.19+ | ⭐ 13k+ GitHub Stars | MIT | panjf2000/ants/v2',
  hero: `<h1>🐜 <em>ants</em> — Go 协程池</h1>
<p class="subtitle">一个高性能、大规模 goroutine 池的实现，用于管理&复用 goroutine，显著降低内存占用，提升并发处理性能。</p>`,

  sidebar: [
    { type:'sep', label:'概览' },
    { id:'ants-overview', num:1, label:'项目简介' },
    { id:'ants-features', num:2, label:'核心特性' },
    { id:'ants-scenarios', num:3, label:'适用场景' },
    { type:'sep', label:'核心架构' },
    { id:'ants-arch', num:4, label:'整体架构' },
    { id:'ants-pool', num:5, label:'Pool 核心' },
    { id:'ants-worker', num:6, label:'Worker 机制' },
    { id:'ants-wq', num:7, label:'Worker 队列' },
    { id:'ants-wstack', num:8, label:'Stack 实现' },
    { id:'ants-wloop', num:9, label:'LoopQueue 实现' },
    { id:'ants-multi', num:10, label:'MultiPool' },
    { id:'ants-pf', num:11, label:'PoolWithFunc' },
    { id:'ants-opts', num:12, label:'Options 配置' },
    { type:'sep', label:'设计亮点' },
    { id:'ants-hl-spin', num:13, label:'自旋锁' },
    { id:'ants-hl-cache', num:14, label:'Worker 缓存池' },
    { id:'ants-hl-chan', num:15, label:'自适应 Channel' },
    { id:'ants-hl-purge', num:16, label:'过期清理机制' },
    { id:'ants-hl-time', num:17, label:'时间缓存优化' },
    { id:'ants-hl-tune', num:18, label:'动态扩容策略' },
    { id:'ants-hl-cas', num:19, label:'CAS 状态管理' },
  ],

  sections: {
    'ants-overview': `
      <p class="file-ref">文件：<code>ants.go</code> · <code>pool.go</code></p>
      <p>ants 通过池化复用 goroutine，将内存占用降低 10~20 倍。核心是 <code>poolCommon</code> 结构体，被 Pool/PoolWithFunc 等嵌入复用。包级 <code>Submit()</code> 函数使用默认池。</p>
      <div class="code-block"><div class="label">ants.go:162-207</div>
<pre><code class="language-go">type poolCommon struct {
    capacity   int32          // 池容量，-1 为无限
    running    int32          // 当前运行数
    waiting    int32          // 阻塞等待中的任务数
    lock       sync.Locker    // 自旋锁
    workers    workerQueue    // 空闲 worker 队列 (Stack|LoopQueue)
    state      int32          // OPENED / CLOSED
    cond       *sync.Cond     // 条件变量

    workerCache sync.Pool     // Worker 对象缓存
    allDone     chan struct{}
    once        *sync.Once
    now        int64          // 缓存时间戳 (500ms 更新)
    options    *Options
}</code></pre></div>`,

    'ants-features': `
      <div class="cards">
        <div class="card"><h4>🔄 协程复用</h4><p>Worker 完成后归还池中等待下次调度，避免频繁创建/销毁。</p></div>
        <div class="card"><h4>📊 容量控制</h4><p>限制同时运行 goroutine 数，防止内存爆炸，支持无限模式。</p></div>
        <div class="card"><h4>⚡ 高性能自旋锁</h4><p>自研 spinLock 替代 sync.Mutex，低竞争场景大幅降低上下文切换。</p></div>
        <div class="card"><h4>🧹 自动清理</h4><p>定期扫描回收空闲过期 Worker，避免内存泄漏。</p></div>
        <div class="card"><h4>🎯 两种队列模式</h4><p>普通模式用栈（LIFO），预分配用环形队列（FIFO）。</p></div>
        <div class="card"><h4>🔀 负载均衡</h4><p>MultiPool 支持 RoundRobin 和 LeastTasks 策略。</p></div>
        <div class="card"><h4>🛡️ Panic 恢复</h4><p>每个 Worker 内置 panic 恢复，可自定义 PanicHandler。</p></div>
        <div class="card"><h4>🧬 泛型支持</h4><p>PoolWithFuncGeneric 利用泛型避免 interface{} 开销。</p></div>
        <div class="card"><h4>📏 动态扩缩</h4><p>运行时通过 Tune() 调整容量。</p></div>
        <div class="card"><h4>🔌 函数式选项</h4><p>WithXxx 模式配置池参数。</p></div>
      </div>`,

    'ants-scenarios': `
      <div class="cards">
        <div class="card"><h4>🌐 HTTP/API 服务</h4><p>限制请求 goroutine 数，防止突发流量。</p></div>
        <div class="card"><h4>📦 批量数据处理</h4><p>控制并发度，避免 OOM。</p></div>
        <div class="card"><h4>⏱ 异步任务系统</h4><p>复用 goroutine 减少 GC 压力。</p></div>
        <div class="card"><h4>🪟 连接池管理</h4><p>大量连接用池控制并发。</p></div>
      </div>
      <div class="tip"><strong>核心问题：</strong> goroutine 虽轻量（~2KB），百万级创建仍有显著内存和 GC 压力。池化复用将内存降低 10~20 倍。</div>`,

    'ants-arch': `
      <h3 style="margin-bottom:16px;">🧠 模块思维导图</h3>
      <div class="mindmap">
        <div class="mindmap-root" data-scroll="ants-pool">
          🐜 ants Pool
          <span class="root-sub">goroutine 池调度中心</span>
        </div>
        <div class="mindmap-levels">
          <!-- Level 1: 五大核心模块 -->
          <div class="mindmap-level">
            <div class="mindmap-branch">
              <div class="mindmap-node module" data-scroll="ants-pool">⚙️ poolCommon · 核心状态机</div>
              <div class="mindmap-sub">
                <span class="mindmap-leaf accent">capacity/running/waiting</span>
                <span class="mindmap-leaf accent">sync.Cond 条件变量</span>
                <span class="mindmap-leaf accent">SpinLock 自旋锁</span>
                <span class="mindmap-leaf accent">OPENED/CLOSED 状态</span>
              </div>
            </div>
            <div class="mindmap-branch">
              <div class="mindmap-node worker" data-scroll="ants-worker">👷 Worker 执行体</div>
              <div class="mindmap-sub">
                <span class="mindmap-leaf orange">goWorker · channel 收任务</span>
                <span class="mindmap-leaf orange">goWorkerWithFunc · 传参执行</span>
                <span class="mindmap-leaf orange">泛型版 · 避免 interface{}</span>
                <span class="mindmap-leaf orange">panic 恢复 + 优雅退出</span>
              </div>
            </div>
            <div class="mindmap-branch">
              <div class="mindmap-node queue" data-scroll="ants-wq">📚 Worker Queue 存储</div>
              <div class="mindmap-sub">
                <span class="mindmap-leaf purple">workerStack · LIFO 栈</span>
                <span class="mindmap-leaf purple">loopQueue · FIFO 环形队列</span>
                <span class="mindmap-leaf purple">二分查找过期清理</span>
                <span class="mindmap-leaf purple">策略模式可选替换</span>
              </div>
            </div>
            <div class="mindmap-branch">
              <div class="mindmap-node data">🗄️ 对象缓存层</div>
              <div class="mindmap-sub">
                <span class="mindmap-leaf green">sync.Pool workerCache</span>
                <span class="mindmap-leaf green">Get·Put 对象复用闭环</span>
                <span class="mindmap-leaf green">减少 GC 压力</span>
              </div>
            </div>
            <div class="mindmap-branch">
              <div class="mindmap-node io" data-scroll="ants-opts">🎛️ 配置 & 辅助</div>
              <div class="mindmap-sub">
                <span class="mindmap-leaf">Options 函数式选项</span>
                <span class="mindmap-leaf">Purge 定期清理器</span>
                <span class="mindmap-leaf">Ticktock 时间缓存</span>
                <span class="mindmap-leaf">MultiPool 负载均衡</span>
              </div>
            </div>
          </div>
        </div>
        <div class="mindmap-legend">
          <span><span class="dot m"></span> 核心模块</span>
          <span><span class="dot w"></span> 执行体</span>
          <span><span class="dot q"></span> 存储队列</span>
          <span><span class="dot d"></span> 缓存层</span>
          <span><span class="dot i"></span> 辅助系统</span>
        </div>
      </div>

      <div class="arch-detail">
        <h3>📋 模块职责详表</h3>
        <table class="arch-table">
          <thead><tr><th style="width:25%">模块</th><th style="width:20%">核心文件</th><th style="width:15%">角色</th><th>职责说明</th></tr></thead>
          <tbody>
            <tr>
              <td><strong>poolCommon</strong></td>
              <td class="file-cell">ants.go:162</td>
              <td class="tag-cell"><span class="m">核心状态机</span></td>
              <td class="desc-cell">维护 <strong>capacity/running/waiting</strong> 三大计数、通过 <strong>sync.Cond</strong> 实现阻塞/唤醒、持有 workerQueue 和 workerCache 两大存储。</td>
            </tr>
            <tr>
              <td><strong>Pool</strong></td>
              <td class="file-cell">pool.go</td>
              <td class="tag-cell"><span class="m">对外接口</span></td>
              <td class="desc-cell"><strong>Submit(func())</strong> 提交任务，内部调用 retrieveWorker → inputFunc → revertWorker。支持 Tune 动态扩缩容。</td>
            </tr>
            <tr>
              <td><strong>PoolWithFunc</strong></td>
              <td class="file-cell">pool_func.go</td>
              <td class="tag-cell"><span class="m">函数池</span></td>
              <td class="desc-cell">共享一个处理函数，只需传参。Invoke(arg) 代替 Submit。泛型版 <strong>PoolWithFuncGeneric[T]</strong> 避免 interface{} 开销。</td>
            </tr>
            <tr>
              <td><strong>MultiPool</strong></td>
              <td class="file-cell">multipool.go</td>
              <td class="tag-cell"><span class="m">多池</span></td>
              <td class="desc-cell">管理多个 Pool，<strong>RoundRobin</strong> 轮询或 <strong>LeastTasks</strong> 最少任务策略。池满降级重试，减少单池锁竞争。</td>
            </tr>
            <tr>
              <td><strong>goWorker</strong></td>
              <td class="file-cell">worker.go</td>
              <td class="tag-cell"><span class="w">执行体</span></td>
              <td class="desc-cell">内嵌 goroutine，通过 <strong>chan func()</strong> 接收任务，循环执行。完成后 <strong>revertWorker</strong> 归还队列，收到 nil 优雅退出。</td>
            </tr>
            <tr>
              <td><strong>workerQueue</strong></td>
              <td class="file-cell">worker_queue.go</td>
              <td class="tag-cell"><span class="q">接口</span></td>
              <td class="desc-cell">策略模式接口：insert/detach/refresh/reset。普通模式用 <strong>workerStack</strong>（slice 栈），预分配用 <strong>loopQueue</strong>（环形数组）。</td>
            </tr>
            <tr>
              <td><strong>workerStack</strong></td>
              <td class="file-cell">worker_stack.go</td>
              <td class="tag-cell"><span class="q">LIFO 栈</span></td>
              <td class="desc-cell">基于 slice，append 入 / 尾部出。LastUsedTime 天然有序，<strong>二分查找 O(log n) 定位过期边界</strong>，compact 移动存活元素。</td>
            </tr>
            <tr>
              <td><strong>loopQueue</strong></td>
              <td class="file-cell">worker_loop_queue.go</td>
              <td class="tag-cell"><span class="q">FIFO 环</span></td>
              <td class="desc-cell">预分配固定大小数组，head/tail 指针 + 模运算。环形上<strong>坐标映射二分查找</strong>，库中最精妙算法。</td>
            </tr>
            <tr>
              <td><strong>spinLock</strong></td>
              <td class="file-cell">pkg/sync/spinlock.go</td>
              <td class="tag-cell"><span class="d">锁</span></td>
              <td class="desc-cell">CAS 自旋 + <strong>指数退避</strong>（1→2→4→8→16）。实现 sync.Locker 接口，低竞争场景替代 Mutex。</td>
            </tr>
            <tr>
              <td><strong>Options</strong></td>
              <td class="file-cell">options.go</td>
              <td class="tag-cell"><span class="i">配置</span></td>
              <td class="desc-cell">函数式选项模式，WithXxx 风格。控制过期时间、预分配、非阻塞、最大阻塞数、PanicHandler、Logger。</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3>🔄 任务提交流程（Submit 全链路）</h3>
      <p style="color:var(--text2);font-size:12px;margin-bottom:16px;">从用户调用 <code>Submit()</code> 到任务执行完毕 Worker 归还的完整决策流程</p>
      <div class="fc">

        <div class="fc-node start">开始：Submit(func())</div>
        <div class="fc-arrow"></div>

        <div class="fc-node dec"><span class="dec-text">池是否已关闭？</span></div>
        <div class="fc-branch">
          <div class="fc-branch-col">
            <span class="fc-branch-label yes">是</span>
            <div class="fc-arrow red"></div>
            <div class="fc-node warn">返回 ErrPoolClosed</div>
          </div>
          <div class="fc-branch-col">
            <span class="fc-branch-label no">否</span>
            <div class="fc-arrow"></div>
            <div class="fc-node proc"><span class="fc-tag">Step 1</span>检索 Worker：<code>retrieveWorker()</code></div>
          </div>
        </div>

        <div class="fc-arrow"></div>
        <div class="fc-node dec"><span class="dec-text">队列中有空闲<br>Worker？</span></div>
        <div class="fc-branch">
          <div class="fc-branch-col">
            <span class="fc-branch-label yes">是</span>
            <div class="fc-arrow green"></div>
            <div class="fc-node proc"><span class="fc-tag">Step 2a</span>队列 detach() 取出 Worker</div>
          </div>
          <div class="fc-branch-col">
            <span class="fc-branch-label no">否</span>
            <div class="fc-arrow"></div>
            <div class="fc-node dec"><span class="dec-text">running ＜<br>capacity？</span></div>
          </div>
        </div>

        <div class="fc-arrow"></div>
        <div class="fc-branch" style="flex-direction:row;">
          <div class="fc-branch-col"></div>
          <div class="fc-branch-col"></div>
          <div class="fc-branch-col">
            <span class="fc-branch-label yes">是（未满）</span>
            <div class="fc-arrow green"></div>
            <div class="fc-node proc"><span class="fc-tag">Step 2b</span>workerCache.Get()<br>取出/创建 Worker<br>调用 <code>w.run()</code> 激活</div>
          </div>
          <div class="fc-branch-col">
            <span class="fc-branch-label no">否（池满）</span>
            <div class="fc-arrow"></div>
            <div class="fc-node dec"><span class="dec-text">允许阻塞？</span></div>
          </div>
        </div>

        <div class="fc-arrow"></div>
        <div class="fc-branch" style="justify-content:center;">
          <div class="fc-branch-col"></div>
          <div class="fc-branch-col"></div>
          <div class="fc-branch-col"></div>
          <div class="fc-branch-col"></div>
          <div class="fc-branch-col">
            <span class="fc-branch-label yes">是</span>
            <div class="fc-arrow"></div>
            <div class="fc-node proc"><span class="fc-tag">Step 2c</span><code>cond.Wait()</code><br>阻塞等待唤醒<br>被唤醒后 goto retry</div>
          </div>
          <div class="fc-branch-col">
            <span class="fc-branch-label no">否</span>
            <div class="fc-arrow red"></div>
            <div class="fc-node warn">返回<br>ErrPoolOverload</div>
          </div>
        </div>

        <div class="fc-arrow" style="height:20px;"></div>
        <div class="fc-node proc" style="border-color:var(--green);"><span class="fc-tag" style="background:var(--green);">Step 3</span><code>w.inputFunc(task)</code><br>通过 channel 发送任务给 Worker<br>Worker goroutine 执行 <code>fn()</code></div>

        <div class="fc-arrow"></div>
        <div class="fc-node dec"><span class="dec-text">任务完成<br>revertWorker？</span></div>
        <div class="fc-branch">
          <div class="fc-branch-col">
            <span class="fc-branch-label yes">成功归还队列</span>
            <div class="fc-arrow green"></div>
            <div class="fc-node proc"><span class="fc-tag">Step 4a</span>Worker 插入队列<br><code>cond.Signal()</code> 唤醒一个等待者<br>Worker 继续 for range 等待下一个任务</div>
          </div>
          <div class="fc-branch-col">
            <span class="fc-branch-label no">归还失败</span>
            <div class="fc-arrow red"></div>
            <div class="fc-node proc"><span class="fc-tag">Step 4b</span>Worker goroutine 退出<br><code>workerCache.Put(w)</code><br>归还对象到 sync.Pool</div>
          </div>
        </div>

        <div class="fc-arrow green" style="height:14px;"></div>
        <div class="fc-node end">✓ Worker 等待复用（循环）</div>
      </div>`,

    'ants-pool': `
      <p class="file-ref">文件：<code>ants.go</code> · <code>pool.go</code></p>
      <div class="code-block"><div class="label">pool.go:27-47</div>
<pre><code class="language-go">type Pool struct { *poolCommon }
func (p *Pool) Submit(task func()) error {
    if p.IsClosed() { return ErrPoolClosed }
    w, err := p.retrieveWorker()
    if w != nil { w.inputFunc(task) }
    return err
}</code></pre></div>`,

    'ants-worker': `
      <p class="file-ref">文件：<code>worker.go</code></p>
      <div class="code-block"><div class="label">worker.go:32-85 (精简)</div>
<pre><code class="language-go">type goWorker struct {
    pool     *Pool
    task     chan func()   // channel 接收任务
    lastUsed int64
}
func (w *goWorker) run() {
    w.pool.addRunning(1)
    go func() {
        defer func() {
            w.pool.addRunning(-1)
            w.pool.workerCache.Put(w)     // 归还 sync.Pool
            if p := recover(); p != nil { /* panic 恢复 */ }
            w.pool.cond.Signal()
        }()
        for fn := range w.task {
            if fn == nil { return }        // nil → 优雅退出
            fn()
            if ok := w.pool.revertWorker(w); !ok { return }
        }
    }()
}
func (w *goWorker) finish() { w.task <- nil }</code></pre></div>
      <div class="design-note"><div class="dn-title">💡 Worker 生命周期</div><div class="dn-body"><p>三种状态：<strong>空闲</strong>（在队列）→ <strong>运行</strong>（执行）→ <strong>等待</strong>（提交者阻塞）。退出路径：finish() 发 nil 优雅退出，或 revertWorker 返回 false。</p></div><div class="dn-file">worker.go:50-85</div></div>

      <h3>🔁 Worker 完整生命周期</h3>
      <div class="fc">

        <div class="fc-node start">Worker 被激活</div>
        <div class="fc-arrow"></div>

        <div class="fc-node proc"><span class="fc-tag">Phase 1</span><code>workerCache.Get()</code> 从 sync.Pool 获取<br>调用 <code>w.run()</code> → <code>addRunning(+1)</code><br>启动 goroutine</div>
        <div class="fc-arrow"></div>

        <div class="fc-node proc"><span class="fc-tag">Phase 2</span><code>for fn := range w.task</code><br>阻塞在 channel，等待任务</div>
        <div class="fc-arrow"></div>

        <div class="fc-node dec"><span class="dec-text">收到<br>什么信号？</span></div>
        <div class="fc-branch">
          <div class="fc-branch-col">
            <span class="fc-branch-label yes">fn == nil</span>
            <div class="fc-arrow red"></div>
            <div class="fc-node proc">收到 <code>finish()</code> 的退出信号<br>return → 进入 defer</div>
          </div>
          <div class="fc-branch-col">
            <span class="fc-branch-label no">fn != nil</span>
            <div class="fc-arrow green"></div>
            <div class="fc-node proc"><span class="fc-tag">Phase 3</span>执行用户任务 <code>fn()</code><br>如有 panic → PanicHandler 捕获</div>
          </div>
        </div>

        <div class="fc-arrow green"></div>
        <div class="fc-node dec"><span class="dec-text">revertWorker()<br>归还成功？</span></div>
        <div class="fc-branch">
          <div class="fc-branch-col">
            <span class="fc-branch-label yes">是：入队成功</span>
            <div class="fc-arrow green"></div>
            <div class="fc-node proc">setLastUsedTime<br>insert 到 Worker Queue<br><code>cond.Signal()</code> 唤醒等待者</div>
            <div class="fc-arrow green"></div>
            <div class="fc-node end">↻ 回到 Phase 2<br>等待下一个任务</div>
          </div>
          <div class="fc-branch-col">
            <span class="fc-branch-label no">否：池已关闭/缩容</span>
            <div class="fc-arrow red"></div>
            <div class="fc-node proc">return → 进入 defer</div>
          </div>
        </div>

        <div class="fc-arrow red" style="height:20px;"></div>
        <div class="fc-node proc" style="border-color:var(--red);">
          <span class="fc-tag" style="background:var(--red);">Defer 清理</span>
          <code>addRunning(-1)</code> · 若 running→0 且池关闭 → 关闭 <code>allDone</code><br>
          <code>workerCache.Put(w)</code> — 对象归还 sync.Pool<br>
          <code>cond.Signal()</code> — 通知等待者
        </div>
        <div class="fc-arrow red"></div>
        <div class="fc-node warn">✗ Worker 销毁<br>goroutine 退出</div>
      </div>`,

    'ants-wq': `
      <p class="file-ref">文件：<code>worker_queue.go</code></p>
      <div class="code-block"><div class="label">worker_queue.go:33-56</div>
<pre><code class="language-go">type worker interface {
    run(); finish(); lastUsedTime() int64
    setLastUsedTime(t int64); inputFunc(func()); inputArg(any)
}
type workerQueue interface {
    len() int; isEmpty() bool
    insert(worker) error; detach() worker
    refresh(duration time.Duration) []worker; reset()
}
func newWorkerQueue(qType queueType, size int) workerQueue {
    switch qType {
    case queueTypeStack:     return newWorkerStack(size)
    case queueTypeLoopQueue: return newWorkerLoopQueue(size)
    }
}</code></pre></div>
      <div class="tip"><strong>策略模式：</strong> workerQueue 接口使队列实现可替换。普通模式用 Stack（LIFO），预分配用 LoopQueue（FIFO）。</div>`,

    'ants-wstack': `
      <p class="file-ref">文件：<code>worker_stack.go</code></p>
      <div class="code-block"><div class="label">worker_stack.go:27-96 (精简)</div>
<pre><code class="language-go">type workerStack struct { items, expiry []worker }

func (ws *workerStack) insert(w worker) error {
    ws.items = append(ws.items, w)  // 尾部插入
    return nil
}
func (ws *workerStack) detach() worker {
    w := ws.items[ws.len()-1]        // 尾部取出 LIFO
    ws.items[ws.len()-1] = nil; ws.items = ws.items[:ws.len()-1]
    return w
}
func (ws *workerStack) refresh(duration time.Duration) []worker {
    expiryTime := time.Now().Add(-duration).UnixNano()
    index := ws.binarySearch(0, n-1, expiryTime)
    // 返回 [0..index] 过期 worker，compact 移动剩余
}
func (ws *workerStack) binarySearch(l, r int, expiryTime int64) int {
    for l <= r {
        mid := l + ((r - l) >> 1)  // 防溢出
        if expiryTime < ws.items[mid].lastUsedTime() { r = mid - 1 }
        else { l = mid + 1 }
    }
    return r
}</code></pre></div>
      <div class="design-note"><div class="dn-title">💡 有序性 + 二分查找</div><div class="dn-body"><p>Worker 插入时 lastUsedTime 单调递增 → 数组天然有序。清理过期 Worker O(log n) 二分定位边界，而非 O(n) 遍历。</p></div><div class="dn-file">worker_stack.go:86-96</div></div>`,

    'ants-wloop': `
      <p class="file-ref">文件：<code>worker_loop_queue.go</code></p>
      <div class="code-block"><div class="label">worker_loop_queue.go:27-93 (精简)</div>
<pre><code class="language-go">type loopQueue struct {
    items  []worker; head, tail, size int; isFull bool
}
func (wq *loopQueue) insert(w worker) error {
    if wq.isFull { return errQueueIsFull }
    wq.items[wq.tail] = w
    wq.tail = (wq.tail + 1) % wq.size        // 模运算循环
    return nil
}
func (wq *loopQueue) detach() worker {
    w := wq.items[wq.head]
    wq.head = (wq.head + 1) % wq.size; return w
}
// 环形二分查找 — 坐标映射
func (wq *loopQueue) binarySearch(expiryTime int64) int {
    r := (wq.tail - 1 - wq.head + nlen) % nlen
    basel = wq.head; l := 0
    for l <= r {
        mid = l + ((r - l) >> 1)
        tmid = (mid + basel + nlen) % nlen  // 映射回真实坐标
        ...
    }
    return (r + basel + nlen) % nlen
}</code></pre></div>
      <div class="design-note"><div class="dn-title">💡 环形 + 二分查找</div><div class="dn-body"><p>环形队列 head 可能 > tail（绕回），无法直接二分。解决方案：逻辑坐标映射为线性坐标，二分后转回真实坐标。这是库中最精妙的算法。</p></div><div class="dn-file">worker_loop_queue.go:130-165</div></div>`,

    'ants-multi': `
      <p class="file-ref">文件：<code>multipool.go</code></p>
      <div class="code-block"><div class="label">multipool.go (精简)</div>
<pre><code class="language-go">type LoadBalancingStrategy int
const ( RoundRobin LoadBalancingStrategy = 1 << (iota + 1); LeastTasks )

type MultiPool struct { pools []*Pool; index uint32; lbs LoadBalancingStrategy }

func NewMultiPool(...) (*MultiPool, error) {
    return &MultiPool{pools, math.MaxUint32, lbs}, nil  // index=MaxUint32
}
func (mp *MultiPool) Submit(task func()) error {
    if err = mp.pools[mp.next(mp.lbs)].Submit(task); err == nil { return }
    if err == ErrPoolOverload && mp.lbs == RoundRobin {
        return mp.pools[mp.next(LeastTasks)].Submit(task)  // 降级
    }
    return err
}</code></pre></div>
      <div class="design-note"><div class="dn-title">💡 溢出启动 + 降级策略</div><div class="dn-body"><p><strong>MaxUint32：</strong> AddUint32 溢出归零，首次得 0，更优雅。 <strong>降级：</strong> RoundRobin 池满时降级 LeastTasks 再试一次。</p></div><div class="dn-file">multipool.go:116,143-148</div></div>`,

    'ants-pf': `
      <p class="file-ref">文件：<code>pool_func.go</code> · <code>pool_func_generic.go</code></p>
      <div class="code-block"><div class="label">pool_func.go / pool_func_generic.go</div>
<pre><code class="language-go">type PoolWithFunc struct { *poolCommon; fn func(any) }
func (p *PoolWithFunc) Invoke(arg any) error {
    w, _ := p.retrieveWorker()
    if w != nil { w.inputArg(arg) }; return err
}
// 泛型版本 — 避免 interface{} 开销
type PoolWithFuncGeneric[T any] struct { *poolCommon; fn func(T) }
func (p *PoolWithFuncGeneric[T]) Invoke(arg T) error {
    w.(*goWorkerWithFuncGeneric[T]).arg <- arg
}</code></pre></div>`,

    'ants-opts': `
      <p class="file-ref">文件：<code>options.go</code></p>
      <div class="code-block"><div class="label">options.go:28-73</div>
<pre><code class="language-go">type Option func(opts *Options)
type Options struct {
    ExpiryDuration   time.Duration; PreAlloc bool
    MaxBlockingTasks int; Nonblocking bool
    PanicHandler func(any); Logger Logger; DisablePurge bool
}
// 示例：NewPool(1000, WithPreAlloc(true), WithExpiryDuration(10*time.Second))</code></pre></div>`,

    'ants-hl-spin': `
      <h2 style="color:var(--purple)">💎 自旋锁替代互斥锁</h2>
      <p class="file-ref">文件：<code>pkg/sync/spinlock.go</code></p>
      <div class="code-block"><div class="label highlight">pkg/sync/spinlock.go:13-37</div>
<pre><code class="language-go">type spinLock uint32; const maxBackoff = 16
func (sl *spinLock) Lock() {
    backoff := 1
    for !atomic.CompareAndSwapUint32((*uint32)(sl), 0, 1) {
        for i := 0; i < backoff; i++ { runtime.Gosched() }
        if backoff < maxBackoff { backoff <<= 1 }
    }
}
func (sl *spinLock) Unlock() { atomic.StoreUint32((*uint32)(sl), 0) }</code></pre></div>
      <div class="design-note"><div class="dn-title">💡 低竞争场景最优</div><div class="dn-body"><p>Worker 队列操作纳秒级，锁持有极短。自旋 + 指数退避比 Mutex 线程挂起/唤醒更高效。实现 sync.Locker 接口，零侵入替换。</p></div></div>`,

    'ants-hl-cache': `
      <h2 style="color:var(--purple)">💎 sync.Pool 缓存 Worker 对象</h2>
      <p class="file-ref">文件：<code>ants.go:188</code> · <code>pool.go:57</code></p>
      <div class="code-block"><div class="label">pool.go:57-62</div>
<pre><code class="language-go">pool.workerCache.New = func() any {
    return &goWorker{pool, make(chan func(), workerChanCap)}
}
// retrieveWorker: w = p.workerCache.Get().(worker)
// worker exit:   p.workerCache.Put(w)   // 完美的 Get-Put 闭环</code></pre></div>
      <div class="design-note"><div class="dn-title">💡 减少 GC 压力</div><div class="dn-body"><p>高频创建/销毁 Worker 产生大量 GC。sync.Pool Get-Put 形成闭环：Get 激活，Put 休眠。高频时不被 GC，低频时自动回收。</p></div></div>`,

    'ants-hl-chan': `
      <h2 style="color:var(--purple)">💎 自适应 Channel 缓冲容量</h2>
      <p class="file-ref">文件：<code>ants.go:93-104</code></p>
      <div class="code-block"><div class="label">ants.go:93-104</div>
<pre><code class="language-go">var workerChanCap = func() int {
    if runtime.GOMAXPROCS(0) == 1 { return 0 }  // 单核：无缓冲
    return 1  // 多核：缓冲为 1
}()</code></pre></div>
      <div class="design-note"><div class="dn-title">💡 借鉴 fasthttp</div><div class="dn-body"><p>单核：无缓冲 channel 发送方直接切接收方，省调度。多核：缓冲 1，避免接收方 CPU 密集拖慢发送方。</p></div></div>`,

    'ants-hl-purge': `
      <h2 style="color:var(--purple)">💎 过期 Worker 自动清理</h2>
      <div class="code-block"><div class="label">ants.go:254-298</div>
<pre><code class="language-go">func (p *poolCommon) purgeStaleWorkers() {
    ticker := time.NewTicker(p.options.ExpiryDuration)
    for {
        select { case <-p.purgeCtx.Done(): return; case <-ticker.C: }
        p.lock.Lock()
        staleWorkers := p.workers.refresh(p.options.ExpiryDuration)
        isDormant := n == 0 || n == len(staleWorkers)
        p.lock.Unlock()
        for i := range staleWorkers { staleWorkers[i].finish() }
        if isDormant && p.Waiting() > 0 { p.cond.Broadcast() }
    }
}</code></pre></div>

      <h3>🔍 清理流程详解</h3>
      <div class="fc">
        <div class="fc-node start">Ticker 触发 / 定期唤醒</div>
        <div class="fc-arrow"></div>

        <div class="fc-node proc"><span class="fc-tag">Step 1</span>加锁 → 调用 <code>workers.refresh(duration)</code><br>利用二分查找定位过期 Worker 边界<br>返回 staleWorkers 切片</div>
        <div class="fc-arrow"></div>

        <div class="fc-node dec"><span class="dec-text">有过期<br>Worker？</span></div>
        <div class="fc-branch">
          <div class="fc-branch-col">
            <span class="fc-branch-label no">否</span>
            <div class="fc-arrow"></div>
            <div class="fc-node end">等待下一个周期</div>
          </div>
          <div class="fc-branch-col">
            <span class="fc-branch-label yes">是</span>
            <div class="fc-arrow green"></div>
            <div class="fc-node proc"><span class="fc-tag">Step 2</span>逐个 <code>finish()</code><br>通过 channel 发送 nil →<br>Worker 优雅退出</div>
          </div>
        </div>
        <div class="fc-arrow"></div>

        <div class="fc-node dec"><span class="dec-text">休眠状态<br>判断？</span></div>
        <div class="fc-branch">
          <div class="fc-branch-col">
            <span class="fc-branch-label yes">n==0 或全部过期</span>
            <div class="fc-arrow green"></div>
            <div class="fc-node dec"><span class="dec-text">仍有<br>等待者？</span></div>
          </div>
          <div class="fc-branch-col">
            <span class="fc-branch-label no">还有 Worker 运行</span>
            <div class="fc-arrow"></div>
            <div class="fc-node end">清理完成，等待下一周期</div>
          </div>
        </div>
        <div class="fc-arrow"></div>
        <div class="fc-branch" style="justify-content:center;">
          <div class="fc-branch-col"><span class="fc-branch-label yes">Waiting() > 0</span></div>
          <div class="fc-branch-col" style="margin-left:60px;"><span class="fc-branch-label no">无等待者</span></div>
        </div>
        <div class="fc-branch" style="justify-content:center;">
          <div class="fc-branch-col">
            <div class="fc-arrow accent"></div>
            <div class="fc-node proc" style="border-color:var(--accent);"><code>cond.Broadcast()</code><br>唤醒所有等待者<br>→ 触发创建新 Worker</div>
            <div class="fc-arrow accent"></div>
            <div class="fc-node end">✓ 等待者获得新 Worker</div>
          </div>
          <div class="fc-branch-col" style="margin-left:40px;">
            <div class="fc-arrow"></div>
            <div class="fc-node end">清理完成<br>无等待者</div>
          </div>
        </div>
      </div>

      <div class="design-note"><div class="dn-title">💡 Dormant 广播</div><div class="dn-body"><p>所有 Worker 过期被清理后若还有等待者，必须 Broadcast 唤醒创建新 Worker。finish() 通过 channel nil 优雅退出。</p></div></div>`,

    'ants-hl-time': `
      <h2 style="color:var(--purple)">💎 时间缓存优化</h2>
      <div class="code-block"><div class="label">ants.go:301-346 (精简)</div>
<pre><code class="language-go">const nowTimeUpdateInterval = 500 * time.Millisecond
func (p *poolCommon) ticktock() {
    ticker := time.NewTicker(nowTimeUpdateInterval)
    for { select { case <-ticktockCtx.Done(): return; case <-ticker.C: }
        atomic.StoreInt64(&p.now, time.Now().UnixNano()) }
}
func (p *poolCommon) nowTime() int64 { return atomic.LoadInt64(&p.now) }</code></pre></div>
      <div class="design-note"><div class="dn-title">💡 减少系统调用</div><div class="dn-body"><p>time.Now() 在 Linux 走 vDSO 仍有开销。每次 revertWorker 调用会大量累积。500ms 缓存满足秒级清理需求，原子读写无竞争。</p></div></div>`,

    'ants-hl-tune': `
      <h2 style="color:var(--purple)">💎 动态扩容与惊群避免</h2>
      <div class="code-block"><div class="label">ants.go:374-392</div>
<pre><code class="language-go">func (p *poolCommon) Tune(size int) {
    atomic.StoreInt32(&p.capacity, int32(size))
    if size > capacity {
        if size-capacity == 1 { p.cond.Signal(); return }
        p.cond.Broadcast()
    }
    // 缩容：不主动 kill，自然淘汰
}</code></pre></div>

      <h3>📐 Tune() 扩容决策流程</h3>
      <div class="fc">
        <div class="fc-node start">调用 Tune(newSize)</div>
        <div class="fc-arrow"></div>

        <div class="fc-node dec"><span class="dec-text">可扩容？</span></div>
        <div class="fc-branch">
          <div class="fc-branch-col">
            <span class="fc-branch-label no">无限池/预分配/未变</span>
            <div class="fc-arrow red"></div>
            <div class="fc-node warn">直接 return<br>不做任何操作</div>
          </div>
          <div class="fc-branch-col">
            <span class="fc-branch-label yes">有效扩容</span>
            <div class="fc-arrow green"></div>
            <div class="fc-node proc"><code>atomic.StoreInt32(&capacity, size)</code><br>原子更新容量</div>
          </div>
        </div>
        <div class="fc-arrow"></div>

        <div class="fc-node dec"><span class="dec-text">扩容大小<br>是多少？</span></div>
        <div class="fc-branch">
          <div class="fc-branch-col">
            <span class="fc-branch-label yes">只扩容 + 1</span>
            <div class="fc-arrow accent"></div>
            <div class="fc-node proc" style="border-color:var(--accent);">🔑 <code>cond.Signal()</code><br>精准唤醒 <strong>1 个</strong>等待者<br>避免惊群效应</div>
          </div>
          <div class="fc-branch-col">
            <span class="fc-branch-label no">扩容多个</span>
            <div class="fc-arrow green"></div>
            <div class="fc-node proc">📢 <code>cond.Broadcast()</code><br>唤醒全部等待者<br>多个空位竞争上岗</div>
          </div>
        </div>
        <div class="fc-arrow green"></div>

        <div class="fc-node dec"><span class="dec-text">缩容？</span></div>
        <div class="fc-branch">
          <div class="fc-branch-col">
            <span class="fc-branch-label no">扩容 → 已完成</span>
            <div class="fc-arrow green"></div>
            <div class="fc-node end">✓ 新 Worker 将被创建</div>
          </div>
          <div class="fc-branch-col">
            <span class="fc-branch-label yes">size < capacity</span>
            <div class="fc-arrow"></div>
            <div class="fc-node proc">不主动 kill 运行中的 Worker<br>它们在下一次 revertWorker 时<br>发现 running > capacity → 退出</div>
            <div class="fc-arrow"></div>
            <div class="fc-node end">✓ 自然淘汰<br>安全不打断任务</div>
          </div>
        </div>
      </div>

      <div class="design-note"><div class="dn-title">💡 惊群控制</div><div class="dn-body"><p>扩容 +1 只 Signal() 一个，避免多个醒来发现无 Worker → 白费调度。扩容多个才 Broadcast。缩容自然淘汰不打断任务。</p></div></div>`,

    'ants-hl-cas': `
      <h2 style="color:var(--purple)">💎 CAS 无锁状态管理</h2>
      <div class="code-block"><div class="label">ants.go:400+483</div>
<pre><code class="language-go">func (p *poolCommon) Release() {
    if !atomic.CompareAndSwapInt32(&p.state, OPENED, CLOSED) { return }
}
func (p *poolCommon) Reboot() {
    if atomic.CompareAndSwapInt32(&p.state, CLOSED, OPENED) { /* 重启 */ }
}</code></pre></div>
      <div class="design-note"><div class="dn-title">💡 能原子不加锁</div><div class="dn-body"><p>所有状态变量（state, running, waiting）全部 atomic。公开查询方法 Running/Free/Cap/IsClosed 全部无锁读。</p></div></div>`,
  }
};
