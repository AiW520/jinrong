# 当前开发交付

2026-11-17，按用户选择 A（严格文档技术栈）在 market-radar 目录初始化。当前处于 Sprint 0，基础代码与本机前后端验证已完成；数据库、Redis、Docker 联调未完成，不能视为完整 Sprint 0 验收通过。

## 已实现

- Git 仓库与忽略规则，根目录 .env 和 .env.example，API Key 默认为空，开发数据库密码随机生成。
- Python 3.12 独立虚拟环境；后端依赖锁定；Next.js 16、React、TypeScript、Tailwind、TanStack Query、Zustand 与 Zod。
- FastAPI 配置、CORS、脱敏错误边界、依赖检查、OpenAPI。
- PostgreSQL 模型和 Alembic 0001：assets、market_quotes；UTC、精确金额、来源、观察时间和采集时间。
- 市场概览从数据库查询，按资产取最新记录；不写入随机或演示行情。
- Celery worker/Beat 真正任务定义、Compose 服务依赖与一次性迁移服务。
- 前端同源 API 代理、自动刷新、加载/失败/空状态、导航、设置持久化和移动端布局。
- 架构图、当前/规划 ER、Sprint 任务清单、启动与检查脚本、CI 配置。

## API

| 方法与路径 | 行为 |
|---|---|
| GET / | 服务与文档入口 |
| GET /api/v1/system/live | 进程存活，200 |
| GET /api/v1/system/health | PostgreSQL 迁移状态与 Redis；不可用为 503 |
| GET /api/v1/market/overview | 数据库最新行情；空库为空集合；连接故障为 503 |
| GET /api/market/overview（前端） | 同源代理，保留上游失败状态 |

## 文件与配置变化

- backend/app：配置、API、模型、schema、Provider 注册、Celery。
- backend/alembic：迁移环境、模板、0001 显式 DDL。
- backend/tests：6 项单元/接口测试，2 项需真实基础设施的集成测试。
- frontend/app、components、lib：工作台、路由、查询层、偏好、样式与 schema 验证。
- docker-compose.yml、各 Dockerfile/.dockerignore：启动、依赖、迁移、持久化、非 root 应用用户。
- scripts：bootstrap.ps1、start-backend.ps1、check.ps1。
- docs：ARCHITECTURE.md、DATABASE.md、SPRINTS.md、VALIDATION.md。
- .github/workflows/ci.yml：Linux 上运行 PostgreSQL/Redis 集成测试和前端构建，尚未远程执行。

新增环境变量详见 .env.example：POSTGRES_PASSWORD、MARKET_RADAR_DATABASE_URL、MARKET_RADAR_REDIS_URL、CORS/日志/环境设置、FRED/行情/新闻/LLM Key、LLM 地址与模型。前端自定义 API_INTERNAL_BASE_URL 为服务端变量；Compose 自动设置为 http://backend:8000，本机默认 http://127.0.0.1:8000。本机要覆盖它，在启动 Next.js 的终端设置该变量。

## 验证结果

- 后端：6 passed，2 skipped。跳过项是实际 PostgreSQL 迁移/查询/回滚和 Redis 队列执行，原因是没有测试服务连接。
- Ruff 检查通过；Alembic PostgreSQL SQL 生成通过。
- 前端生产构建与 TypeScript 检查通过；依赖安装审计 0 项漏洞。
- Uvicorn/Next.js 已启动；真实 HTTP 请求验证 live=200、健康/行情/代理=503（依赖缺失）。
- ego-browser：桌面错误状态、模块导航、设置保存与重载；390px 手机页面无横向溢出，截图已检查。
- 测试库给出 Starlette 关于 httpx TestClient 的弃用提示，目前不影响测试通过；后续升级测试客户端时处理。

## 当前限制

Docker CLI 不可用；机器保留了停止的 Docker 服务记录，但安装目录不可用，未启动或修改系统服务。PostgreSQL/Redis 尚未连接。Compose 和真实队列测试未运行，CI 未远程执行。

尚未接入金融供应商和模型；13 个导航入口可打开，其中设置和概览基础链路已实现，其他业务页明确标示未开放。没有报告、图表、Agent、回测或知识库的已完成声明。

## 下一步

待确认部署方式和已有 Key 的服务商名称后，先完成 PostgreSQL/Redis/Compose 联调，再按 Sprint 1 清单接入已授权真实行情源。无需把密钥发送到聊天中；只写入根目录 .env。

既定约束：UTC、来源与时间、不得伪造行情、外部文本仅作数据、无实盘交易。无需再次选择技术栈。
