# 验证记录与复现

## 本机验证（2026-11-17）

- Python 3.12.14 虚拟环境安装成功，前端 Node.js 22.18.0。
- 后端接口单元测试覆盖：存活检查、依赖失败返回 503、成功状态、数据库空集、底层错误脱敏、Decimal 精度。
- Ruff 检查通过。
- Alembic 0001 的 PostgreSQL SQL 生成成功；这不等于真实数据库已迁移。
- Next.js 生产构建通过；npm 安装审计 0 项漏洞。
- 实际 Uvicorn 启动成功，存活接口 200。
- 实际 PostgreSQL/Redis 不可达时，健康接口、行情接口及前端同源代理均返回 503。
- 浏览器验收结果见 DEVELOPMENT.md。

## 本机完整检查

从项目根目录运行 scripts/check.ps1。没有 TEST_DATABASE_URL 和 TEST_REDIS_URL 时，对应真实服务测试明确标为 skipped，不计为通过。

真实服务就绪后，单独指定测试连接（不要用生产 Redis）：

```powershell
$env:TEST_DATABASE_URL = "postgresql+asyncpg://测试用户:密码@localhost:5432/测试库"
$env:TEST_REDIS_URL = "redis://localhost:6379/15"
cd backend
.\.venv\Scripts\python.exe -m pytest -q
```

PostgreSQL 测试建立 UUID 命名的独立 schema，在其中执行 upgrade、写入标为 test-fixture 的测试数据、验证最新行情查询、downgrade，最后仅删除该 schema。不会写入 public 应用表。测试账户需 CREATE SCHEMA 权限。

Redis 集成测试使用指定专用 Redis DB 与 radar-test 队列，真正启动测试 worker、发送 Celery 心跳、读取结果。不能以 eager 模式代替队列验证。

## CI

.github/workflows/ci.yml 定义 Linux PostgreSQL 16 和 Redis 7 服务、后端测试以及前端构建。尚未推送到远程，也没有声称远程 CI 已通过。

## 尚未验证

当前机器没有可调用的 Docker CLI，未运行 Docker Compose 构建与启动、真实 PostgreSQL 迁移或真实 Redis 队列测试。完整 Sprint 0 验收需补齐这些步骤。未调用任何收费行情或模型服务。
