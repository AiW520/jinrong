# 数据源适配层

当前仅有 MarketDataProvider Protocol 和 ProviderRegistry，不存在已接入的金融供应商。注册适配器不会自动授权供应商数据的使用。

新增供应商前记录授权用途、更新频率、额度、历史长度和 Key 环境变量名。适配器必须对外输出统一 schema，禁止把 ETF、期货代理价标为现货。后续加入 MacroDataProvider、NewsDataProvider、PreciousMetalsDataProvider 时保留同样的来源与时间约束。

网络调用需显式超时、有限重试、限流处理和可审计失败记录。数据质量不合格时不可作为 AI 的可靠事实。测试样本只用于 tests，不提供生产演示数据分支。
