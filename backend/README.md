# 后端

从项目根目录使用 scripts/start-backend.ps1 启动。配置从根目录 .env 与环境变量读取，系统环境变量优先。密钥使用 SecretStr，禁止输出底层连接错误内容。

数据库迁移：在 backend 目录运行 .venv/Scripts/python.exe -m alembic upgrade head。

测试：.venv/Scripts/python.exe -m pytest -q。真实数据库和 Redis 测试需 TEST_DATABASE_URL、TEST_REDIS_URL，否则明确跳过。

Celery worker 在 Docker Linux 环境运行：celery -A app.worker.celery_app worker --loglevel=info。Beat 使用同一 app，单实例部署。当前仅有验证后台执行的 system.heartbeat；金融数据同步尚未注册。

生产容器按 requirements.lock 安装，开发环境额外使用 requirements-dev.lock。依赖升级需重新执行检查，不能仅修改版本范围。
