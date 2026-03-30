# 五险一金计算器 - 项目规范文档

## 1. 项目概述

### 项目名称
迷你五险一金计算器 (Social Insurance Calculator)

### 项目目标
根据预设的员工工资数据和城市社保标准，计算公司为每位员工应缴纳的社保公积金费用，并将结果清晰展示。

### 技术栈
- **前端框架**: Next.js (App Router)
- **UI/样式**: Tailwind CSS
- **数据库/后端**: Supabase
- **部署平台**: Vercel

---

## 2. Supabase 配置

### 连接信息
| 配置项 | 值 |
|--------|-----|
| Supabase URL | https://gdgqkijcsqhmpdwmlwod.supabase.co |
| Supabase Key | eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdkZ3FraWpjc3FobXBkd21sd29kIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ1NTU1NzUsImV4cCI6MjA5MDEzMTU3NX0.akPLj5Jxg07lZOcOmy7046frTaXm84MFQc4mcRNojqQ |

---

## 3. 数据库设计 (Supabase)

### 3.1 cities 表 - 城市社保标准
| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 主键，自增 |
| city_name | text | 城市名称 |
| year | text | 年份 (如 "2024") |
| base_min | int | 社保基数下限 |
| base_max | int | 社保基数上限 |
| rate | float | 综合缴纳比例 (如 0.15) |

### 3.2 salaries 表 - 员工工资数据
| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 主键，自增 |
| employee_id | text | 员工工号 |
| employee_name | text | 员工姓名 |
| month | text | 年份月份 (YYYYMM) |
| salary_amount | int | 该月工资金额 |

### 3.3 results 表 - 计算结果
| 字段 | 类型 | 说明 |
|------|------|------|
| id | int | 主键，自增 |
| employee_name | text | 员工姓名 |
| avg_salary | float | 年度月平均工资 |
| contribution_base | float | 最终缴费基数 |
| company_fee | float | 公司缴纳金额 |

---

## 4. 核心业务逻辑

### 4.1 计算函数 executeCalculation()

**执行步骤**:

1. **读取工资数据**: 从 `salaries` 表读取所有数据

2. **分组计算平均工资**: 按 `employee_name` 分组，计算每位员工的年度月平均工资
   ```
   avg_salary = sum(salary_amount) / count(months)
   ```

3. **获取城市标准**: 从 `cities` 表查询佛山的标准数据 (city_name = "佛山")
   - 获取: year, base_min, base_max, rate

4. **确定缴费基数**: 比较员工平均工资与城市基数上下限
   ```
   if avg_salary < base_min: contribution_base = base_min
   else if avg_salary > base_max: contribution_base = base_max
   else: contribution_base = avg_salary
   ```

5. **计算公司缴纳金额**:
   ```
   company_fee = contribution_base * rate
   ```

6. **存储结果**: 将每位员工的计算结果存入 `results` 表
   - 先清空 `results` 表，再插入新结果

### 4.2 扩展性设计
- 代码支持多城市计算，后续可通过城市选择器扩展
- 计算函数设计为可复用，支持传入不同城市参数

---

## 5. 前端页面设计

### 5.1 页面路由结构
```
/           → 主页 (导航中枢)
/upload     → 数据上传与操作页
/results    → 结果查询与展示页
```

### 5.2 首页 (/)

**定位**: 应用入口和导航中枢

**布局**: 页面中心放置两个功能卡片（并排或垂直排列）

**卡片一: 数据上传**
- 标题: "数据上传"
- 说明: "上传Excel数据并执行计算"
- 行为: 整个卡片可点击，跳转至 `/upload`

**卡片二: 结果查询**
- 标题: "结果查询"
- 说明: "查看员工社保计算结果"
- 行为: 整个卡片可点击，跳转至 `/results`

**样式**:
- 使用 Tailwind CSS
- 卡片带圆角、阴影、hover效果
- 简洁现代风格

### 5.3 上传页 (/upload)

**定位**: 后台操作控制面板

**功能按钮**:

1. **上传数据**
   - 点击后打开文件选择器
   - 支持上传两个Excel文件:
     - `cities.xlsx` → 插入到 Supabase `cities` 表
     - `salaries.xlsx` → 插入到 Supabase `salaries` 表
   - 需要先清空对应表再插入新数据

2. **执行计算并存储结果**
   - 点击后触发 `executeCalculation()` 函数
   - 执行完整的计算逻辑
   - 将结果存入 `results` 表
   - 操作完成后给出成功/失败提示

### 5.4 结果页 (/results)

**定位**: 计算成果展示页面

**功能**:
- 页面加载时自动从 `results` 表获取所有数据
- 使用 Tailwind CSS 表格展示结果
- 表头字段对应: employee_name, avg_salary, contribution_base, company_fee
- 表格样式: 简洁清晰，带表头背景色，奇偶行交替背景色

---

## 6. 开发任务清单 (TodoList)

### Phase 1: 环境搭建
- [ ] 1.1 初始化 Next.js 项目 (npx create-next-app)
- [ ] 1.2 配置 Tailwind CSS
- [ ] 1.3 安装 Supabase 客户端库 (@supabase/supabase-js)
- [ ] 1.4 配置环境变量 (.env.local)
- [ ] 1.5 本地运行验证 (npm run dev)

### Phase 2: 数据库配置
- [ ] 2.1 在 Supabase 后台创建 cities 表
- [ ] 2.2 在 Supabase 后台创建 salaries 表
- [ ] 2.3 在 Supabase 后台创建 results 表

### Phase 3: 核心功能开发
- [ ] 3.1 创建 Supabase 客户端工具 (lib/supabase.ts)
- [ ] 3.2 实现 Excel 解析工具 (xlsx 库)
- [ ] 3.3 实现数据上传函数 (uploadExcelToSupabase)
- [ ] 3.4 实现核心计算函数 (executeCalculation)

### Phase 4: 前端页面开发
- [ ] 4.1 开发首页 (/) - 导航卡片
- [ ] 4.2 开发上传页 (/upload) - 上传按钮 + 计算按钮
- [ ] 4.3 开发结果页 (/results) - 结果表格展示

### Phase 5: 部署上线
- [ ] 5.1 配置 Vercel 部署
- [ ] 5.2 配置生产环境环境变量
- [ ] 5.3 部署测试验证