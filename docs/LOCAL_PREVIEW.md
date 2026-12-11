# 当前本地预览

当前阶段仅在本机运行，不部署到公网。前端地址 http://127.0.0.1:3000，后端文档 http://127.0.0.1:8000/docs。

用户提供的 OpenFox 模型供应商已经写入根目录 .env，Base URL 为 https://api.openfox.vip/v1，默认模型按用户选择设为 gpt-6.1-sol。密钥仅写入被 Git 忽略的 .env，不写入前端或示例配置。

2026-11-17 验证：GET /v1/models 返回 HTTP 200，所选模型存在于供应商列表中。一次最小 POST /v1/chat/completions 请求返回 HTTP 200，回复严格为 OK，供应商报告共使用 22 tokens。测试只发送连接验证文字，没有发送金融资料或项目代码。此结果验证供应商接口兼容性，不表示已完成多 Agent 研究系统。

从项目根目录可再次运行只读认证检查：

```powershell
.\backend\.venv\Scripts\python.exe .\scripts\check-provider.py
```

该脚本不输出密钥或响应正文，不发起模型生成请求。

当前 PostgreSQL 和 Redis 尚未连接，行情页面会明确显示服务不可用。AI 服务商不是金融行情供应商，配置模型 Key 不会自动产生真实市场数据。后续完成本地数据服务联调，再接入用户选定且授权可用的行情源。

启动本地服务：根目录执行 scripts/start-backend.ps1，另一个终端在 frontend 目录执行 npm run dev。修改 .env 后需重启后端以加载新配置。
