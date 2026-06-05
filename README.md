# Market Manager

Market Manager 是一个受 Football Manager 启发的多资产基金经理经营模拟游戏。玩家扮演基金经理，在 30 个交易日内根据市场环境、新闻事件和研究员报告调整股票、债券、商品和现金配置，同时管理收益、回撤、投资人信心、基金规模和职业表现。

## Live Demo

[https://market-manager-six.vercel.app](https://market-manager-six.vercel.app)

## Core Features

- 基金类型选择
- 多资产配置
- 市场环境系统
- 新闻事件系统
- 研究员报告与准确率回测
- 投资人信心
- 基金规模申购赎回
- 清盘机制
- 投资委员会评价
- 收益归因
- 风险归因
- 基金经理评分
- 成就系统
- 策略标签
- 历史赛季记录
- 赛季对比分析
- 事件日志
- 关键事件摘要
- Markdown 赛季报告导出

## Tech Stack

- React
- TypeScript
- Tailwind CSS
- Recharts
- localStorage
- Vite

## Local Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

The production build is generated in `dist`.

## Project Structure

```text
src/
  App.tsx                 # Top-level state, routing between fund selector, tabs, and season summary
  types.ts                # Shared game, analytics, history, and report types
  components/             # Reusable UI panels
    AppTabs.tsx
    FundTypeSelector.tsx
    SeasonSummary.tsx
    tabs/                 # Dashboard, Market, Portfolio, Risk, Research, Career tabs
  data/                   # Fund types, news events, market regimes, research templates
  utils/
    format.ts             # Number, money, and percent formatting
    game.ts               # Core game engine and rule calculations
    history.ts            # Local season history storage and analytics helpers
    report.ts             # Markdown season report generation and download
```

## Game Rules Overview

The player starts with a simulated portfolio value of 1,000,000 and manages a 30-trading-day season. Each day, the player allocates across equities, bonds, commodities, and cash. The four allocation weights must add up to 100% before the player can advance to the next day.

Daily market results are driven by random news events and the current market regime. Research reports provide imperfect signals for equities and bonds, but they do not directly determine asset returns. Portfolio returns update net asset value, cumulative return, max drawdown, ranking, investor confidence, AUM flows, attribution, risk analytics, and the season event log.

Every five trading days, an investment committee review evaluates performance against the selected fund type's return target and drawdown limit. If investor confidence falls below 10, the fund is liquidated early. Otherwise, the season ends after Day 30 and produces a final manager score, achievements, strategy tags, key turning points, and an exportable Markdown report.

## Deployment

This project is ready for static deployment:

- `npm run build` produces a Vite `dist` folder.
- No backend is required.
- No environment variables are required.
- No real market API is used.
- Game and career data are stored in browser `localStorage`.

### Vercel

1. Push the project to GitHub.
2. Import the repository in Vercel.
3. Select Vite as the framework.
4. Build Command: `npm run build`
5. Output Directory: `dist`

### Netlify

1. Push the project to GitHub.
2. Import the repository in Netlify.
3. Build Command: `npm run build`
4. Publish Directory: `dist`

## Portfolio Description

### 中文项目介绍

Market Manager 是一个受 Football Manager 启发的多资产基金经理模拟游戏。项目将资产配置、市场环境、研究员观点、投资人信心、基金规模变化、风险归因和赛季评分整合到一个交互式前端产品中，用于模拟基金经理在不同市场条件下的决策过程。

### English Project Description

Market Manager is a Football Manager-inspired multi-asset fund management simulation game. It combines asset allocation, market regimes, research signals, investor confidence, AUM flows, risk attribution, performance scoring, and career history into an interactive front-end product that simulates fund manager decision-making under changing market conditions.

### Resume Bullets

- Built a React and TypeScript-based fund management simulation game inspired by Football Manager, integrating asset allocation, market regimes, investor confidence, AUM flows, and performance scoring.
- Designed rule-based game mechanics to simulate multi-asset portfolio decisions across equities, bonds, commodities, and cash under changing macro environments.
- Implemented attribution, risk analysis, research signal tracking, career history, and Markdown report export using localStorage and Recharts.

## Showcase Highlights

- 将经营模拟游戏机制迁移到金融资产管理场景。
- 将收益、风险、投资人行为和基金规模联动。
- 使用规则驱动方式模拟市场周期和基金经理表现评价。
- 适合作为 fintech、data analytics、product analytics 或 business analytics 项目展示。
