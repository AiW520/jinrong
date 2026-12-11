# MARKET RADAR 架构

本项目遵循已选定的严格技术栈，采用 Next.js、FastAPI、PostgreSQL、Redis、Celery 的模块化单体。当前是 Sprint 0 工程基础，业务功能按 Sprint 逐步接入。

## 当前部署结构

```mermaid
flowchart LR
    U[浏览器] --> F[Next.js UI 与同源 API 代理]
    F --> B[FastAPI 模块化单体]
    B --> P[(PostgreSQL)]
    B --> R[(Redis)]
    S[Celery Beat] --> R
    R --> W[Celery Worker]
    W --> P
    M[Alembic 一次性迁移] --> P
```

浏览器仅访问同源 /api/market/overview；Next.js 通过服务端 API_INTERNAL_BASE_URL 访问后端。容器中使用 http://backend:8000，避免将容器 localhost 误认为后端。API Key 永不经 NEXT_PUBLIC 环境变量发送到浏览器。

Compose 启动顺序：数据库就绪 → 迁移完成 → 后端依赖就绪 → worker、scheduler 和 frontend。Celery 的 system.heartbeat 是真实队列任务，只验证后台执行，不宣称同步了行情。Beat 只运行一个实例，调度状态存储于独立卷。

## 模块与后续边界

- core：环境变量、数据库连接、Redis、日志。
- data_sources：Provider 接口与注册。每个供应商独立适配，不向业务层泄漏原始字段。
- api / schemas：REST 接口、结构化验证、明确失败状态。
- models：金融记录使用 NUMERIC；时间使用带时区时间戳。
- services / analytics / risk：后续同步、研究统计和预警计算。
- agents / workflows：Sprint 3 引入 LangGraph，统一研究上下文、工具白名单、预算和结构化结果。
- reports / knowledge：后续报告引用与 pgvector 检索；外部文本不得成为工具执行指令。

## 数据契约

行情的观察时间 observed_at 与采集时间 collected_at 独立保留，查询时间 generated_at 不能替代行情时间。每条行情提供 source、frequency、delay_status。available 只表示数据库存在记录，不表示实时；延迟、过期和交易日历质量规则在 Sprint 1 接入。

数据库中的 price、change 与 change_percent 使用 Decimal，JSON 使用十进制字符串。展示环节可计算百分比格式，但模拟交易的会计运算不使用二进制浮点。

市场概览每个资产只取一条最新记录，时间相同用主键排序保证结果确定。最多返回 100 个资产；完整市场列表后续提供分页接口。

## 故障与安全

- /system/live：进程是否可服务，不依赖数据库或 Redis。
- /system/health：并发检查数据库迁移状态和 Redis，单项 3 秒超时；不可用返回 HTTP 503。
- 市场数据存储失败返回 HTTP 503 与稳定错误代码，不伪造空数据成功。
- 日志和响应不包含底层连接异常文本；API Key 使用 SecretStr。
- 本阶段只开放读取接口；认证、账户隔离、上传限制与频率限制是上线前门槛。
- Compose 所有宿主机端口绑定 127.0.0.1，当前配置仅用于本地开发，不是公网生产部署方案。
- 生产上线前还需 TLS、认证、备份恢复演练、资源限制、镜像漏洞扫描和数据授权审核。
