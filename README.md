# MARKET RADAR

全球金融市场研究与监控平台，按开发文档分阶段建设。使用 Next.js 16（满足文档 15+）、TypeScript、Tailwind、TanStack Query、Zustand、Zod；后端使用 Python 3.12、FastAPI、SQLAlchemy、Alembic、PostgreSQL、Redis、Celery。第一阶段仅研究与模拟投资。

当前为 Sprint 0 工程基础：可运行前后端、真实数据库查询接口、迁移、依赖健康检查、后台心跳任务、导航与设置。尚未接入真实行情或模型；其他模块页面明确展示交付计划。完整应用还需 PostgreSQL/Redis 和后续业务实现。

## 本地开发

使用 Python 3.12+，Node.js 22，npm。准备脚本不覆盖已有 .env；首次运行会生成随机本地 PostgreSQL 密码。

```powershell
.\scripts\bootstrap.ps1 -PythonCommand "你的 Python 3.12 python.exe 绝对路径"
```

本机已创建 backend/.venv 和根目录 .env，API Key 留空。填写 .env 中对应变量，不在聊天或 Git 中提交密钥。

数据库服务可用后运行迁移：

```powershell
cd backend
.\.venv\Scripts\python.exe -m alembic upgrade head
cd ..
.\scripts\start-backend.ps1
```

另一终端运行：

```powershell
cd frontend
npm run dev
```

前端 http://localhost:3000；API 文档 http://localhost:8000/docs。
无数据库时后端仍可启动，/api/v1/system/live 返回 200，/api/v1/system/health 和行情 API 返回 503。这是准确的降级状态，不是完整联调通过。

## Docker Compose

安装并启动 Docker Desktop（Linux containers），先准备 .env：

```powershell
docker compose up --build -d
docker compose ps
docker compose logs --tail 100 migrate backend worker scheduler
```

Compose 自动迁移后启动服务。数据库、Redis、前端和 API 端口只绑定本机。当前不是公网生产配置。停止使用 docker compose down；不加 -v 可保留数据卷。

数据库口令只在首次创建数据库卷时生效，已有数据库改密需另行迁移；不能仅修改 .env 就假定数据库密码已改变。

## 验证

```powershell
.\scripts\check.ps1
```

真实 PostgreSQL 集成测试的配置和验收见 docs/VALIDATION.md。测试样本仅在测试隔离环境中使用；不写入应用市场数据。

## 文档

- docs/ARCHITECTURE.md：当前架构、模块边界、故障与安全
- docs/DATABASE.md：已实现 ER 与后续逻辑模型
- docs/SPRINTS.md：Sprint 0–6 工作清单和验收门槛
- DEVELOPMENT.md：当前交付、待办与验证结果
- docs/VALIDATION.md：可复现验证命令和限制

行情、新闻和模型服务商尚待确认。Provider 接口保留在 backend/app/data_sources；严禁将 ETF/期货代理价标成现货，或把延迟数据标成实时。
