## 1. 架构设计

```mermaid
graph TB
    subgraph "前端层"
        A["React 18 应用"]
        B["Zustand 状态管理"]
        C["XLSX 解析引擎"]
        D["日历组件"]
        E["卡片组件"]
        F["导出模块"]
    end

    subgraph "数据层"
        G["localStorage 持久化"]
        H["内存状态树"]
    end

    subgraph "外部输入"
        I["Excel 文件拖入"]
    end

    I --> C
    C --> B
    B --> H
    H --> G
    B --> A
    A --> D
    A --> E
    A --> F
    F --> J["行动清单 CSV 导出"]
```

纯前端架构，无后端服务。所有数据通过 localStorage 持久化，Excel 通过 SheetJS（xlsx）在浏览器端解析。

## 2. 技术说明

- **前端框架**：React 18 + TypeScript + Vite
- **样式方案**：Tailwind CSS 3
- **状态管理**：Zustand（轻量、无 boilerplate）
- **Excel 解析**：SheetJS（xlsx 库）
- **日历组件**：自研轻量月历组件（避免重型依赖）
- **导出功能**：Blob + URL.createObjectURL 生成 CSV 下载
- **图标库**：lucide-react
- **数据持久化**：localStorage（JSON 序列化/反序列化）
- **无后端**：无数据库、无 API、无账号体系

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| / | 看板主页，包含全部五个功能区域 |

单页应用，所有功能集成在一个页面内，通过区域折叠/展开控制展示。

## 4. API 定义

不适用——纯前端应用，无后端 API。

## 5. 服务端架构

不适用——纯前端应用，无后端服务。

## 6. 数据模型

### 6.1 数据模型定义

```mermaid
erDiagram
    "Batch" {
        string id PK
        string brand
        string spec
        string batchNo
        number quantity
        number remaining
        date expiryDate
        date suggestedDate
        number purchasePrice
        string productType
    }

    "ConsumptionRecord" {
        string id PK
        string batchId FK
        string customerName
        date appointmentDate
        string status
        string failReason
        string handling
    }

    "DailyTarget" {
        date date PK
        number targetCount
        number actualCount
    }

    "ProjectMapping" {
        string productType PK
        string[] projects
        string[] reasons
    }

    "ScriptCard" {
        string id PK
        string productType
        string script
        string complianceNote
    }

    "Batch" ||--o{ "ConsumptionRecord" : "has"
    "ProjectMapping" ||--o{ "Batch" : "matches"
    "ScriptCard" ||--o{ "Batch" : "applies"
```

### 6.2 数据定义

**Batch（批次）**

| 字段 | 类型 | 说明 |
|------|------|------|
| id | string | UUID |
| brand | string | 品牌（如乔雅登、瑞蓝、润百颜等） |
| spec | string | 规格（如 0.5ml、1.0ml 等） |
| batchNo | string | 批号 |
| quantity | number | 导入数量 |
| remaining | number | 剩余数量 |
| expiryDate | string | 到期日（ISO 日期字符串） |
| suggestedDate | string | 建议消耗截止日（到期日前30天） |
| purchasePrice | number | 进价（可隐藏） |
| productType | string | 产品类型（大分子/中分子/小分子/交联/非交联） |

**ConsumptionRecord（消耗记录）**

| 字段 | 类型 | 说明 |
|------|------|------|
| id | string | UUID |
| batchId | string | 关联批次 ID |
| customerName | string | 顾客姓名 |
| appointmentDate | string | 预约日期 |
| status | string | 成交状态：dealt / not_dealt |
| failReason | string | 未成交原因 |
| handling | string | 临期处理方式：employee_purchase / old_customer_followup / combined_project / normal |

**DailyTarget（每日目标）**

| 字段 | 类型 | 说明 |
|------|------|------|
| date | string | 日期 |
| targetCount | number | 目标消耗支数 |
| actualCount | number | 实际消耗支数 |

**项目匹配规则（内置）**

| 产品类型 | 推荐项目 | 适配理由 |
|----------|----------|----------|
| 大分子 | 轮廓固定、下巴塑形、鼻部塑形 | 支撑力强，适合深层注射塑形 |
| 中分子 | 鼻唇沟、法令纹、苹果肌 | 适度支撑，适合中层填充 |
| 小分子 | 泪沟、唇部、细纹 | 柔软细腻，适合浅层精细填充 |
| 交联型 | 深层塑形、轮廓固定 | 交联度高，维持时间长 |
| 非交联型 | 水光、浅层补水 | 流动性好，适合大面积浅层 |

**话术卡片（内置）**

每个产品类型对应一组合规话术和合规提醒，如：
- 话术："这款产品特别适合XX部位改善，目前库存新鲜批次优先推荐"
- 合规提醒："⚠️ 可主推但不能夸大功效，不可承诺永久效果，不可对比竞品贬低"
