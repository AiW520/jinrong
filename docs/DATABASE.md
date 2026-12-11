# 数据库设计

## Sprint 0 已实现

```mermaid
erDiagram
    assets ||--o{ market_quotes : has
    assets {
        int id PK
        string symbol UK
        string name
        string asset_type
        string currency
        timestamptz created_at
        timestamptz updated_at
    }
    market_quotes {
        int id PK
        int asset_id FK
        string symbol
        numeric price
        numeric change
        numeric change_percent
        string source
        string frequency
        string delay_status
        timestamptz observed_at
        timestamptz collected_at
    }
```

assets.symbol 唯一。market_quotes 对 asset_id、source、observed_at 建立联合唯一约束，用于后续幂等写入。行情金额精度 NUMERIC(24,8)，涨跌百分比 NUMERIC(16,8)。UTC 存储；显示采用浏览器时区。

迁移 0001 创建两张表及索引，支持 downgrade。迁移使用显式 DDL，避免未来模型修改影响历史迁移。行情不是种子数据；空库应返回真实空状态。

## 后续逻辑模型（尚未实现）

```mermaid
erDiagram
    users ||--|| user_settings : configures
    users ||--o{ watchlists : owns
    watchlists ||--o{ watchlist_items : includes
    assets ||--o{ watchlist_items : tracked
    assets ||--o{ historical_prices : has
    data_sources ||--o{ data_sync_logs : records
    macro_indicators ||--o{ macro_observations : has
    macro_indicators ||--o{ economic_events : schedules
    financial_news ||--o{ news_analysis : analyzed
    users ||--o{ agent_runs : starts
    agent_runs ||--o{ agent_messages : records
    agent_runs ||--o{ research_reports : produces
    research_reports ||--o{ research_hypotheses : states
    research_hypotheses ||--o{ research_evidence : supported_by
    users ||--o{ risk_alerts : subscribes
    risk_alerts ||--o{ notifications : delivers
    agent_runs ||--o{ opportunity_ideas : proposes
    users ||--o{ portfolios : owns
    portfolios ||--o{ portfolio_positions : holds
    portfolios ||--o{ simulated_trades : records
    assets ||--o{ simulated_trades : trades
    users ||--o{ backtest_strategies : owns
    backtest_strategies ||--o{ backtest_results : produces
    users ||--o{ documents : uploads
    documents ||--o{ document_chunks : contains
```

宏观数据另外保留 observation_period、published_at、vintage_at 与 collected_at，避免回测使用后来修订值。历史价格采用 asset_id、source、frequency、observed_at 联合唯一约束。经济日历记录原定时间和修订时间。报告与证据保存研究时使用的具体数据快照，不能只链接可变化的当前值。

组合与模拟交易使用用户外键和精确金额；组合绩效与现金流分开计算。文档与向量记录绑定 owner_id，检索先做权限过滤。新闻保留 URL、发布时间和采集时间。

分区和保留策略待 Sprint 1 根据采样频率、资产数量和存储预算确定。当前未在信息不足时自动启用逐 tick 存储，也未批量创建尚无行为约束的业务空表。
