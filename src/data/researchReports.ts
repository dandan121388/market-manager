import type { ResearchReport } from "../types";

export type ResearchReportTemplate = Omit<ResearchReport, "id" | "confidence"> & {
  id: string;
  confidenceRange: [number, number];
};

export const RESEARCH_REPORT_TEMPLATES: ResearchReportTemplate[] = [
  {
    id: "macro-inflation-pressure",
    analystType: "macro",
    title: "通胀压力可能继续扰动市场",
    summary:
      "宏观研究员认为，近期通胀数据仍可能高于市场预期，权益资产短期承压，债券也可能受到利率上行影响。",
    equityView: "bearish",
    bondView: "bearish",
    confidenceRange: [66, 78],
    accuracyTag: "medium",
  },
  {
    id: "equity-earnings-improve",
    analystType: "equity",
    title: "企业盈利预期有所改善",
    summary: "权益研究员认为，部分行业盈利修复迹象增强，股票资产短期可能具备更好的表现。",
    equityView: "bullish",
    bondView: "neutral",
    confidenceRange: [62, 74],
    accuracyTag: "medium",
  },
  {
    id: "fixed-income-rate-down",
    analystType: "fixedIncome",
    title: "利率下行空间仍然存在",
    summary: "固收研究员认为，市场对政策宽松存在预期，债券资产可能受益。",
    equityView: "neutral",
    bondView: "bullish",
    confidenceRange: [70, 82],
    accuracyTag: "high",
  },
  {
    id: "risk-volatility-up",
    analystType: "risk",
    title: "市场波动可能放大",
    summary: "风险研究员提示，近期市场风险偏好下降，组合应适当控制股票仓位并保留一定现金。",
    equityView: "bearish",
    bondView: "neutral",
    confidenceRange: [58, 70],
    accuracyTag: "medium",
  },
  {
    id: "macro-growth-resilience",
    analystType: "macro",
    title: "增长韧性支撑风险偏好",
    summary: "宏观研究员认为，经济数据仍有韧性，股票资产可能受益，但债券收益率或维持高位震荡。",
    equityView: "bullish",
    bondView: "bearish",
    confidenceRange: [55, 68],
    accuracyTag: "low",
  },
  {
    id: "fixed-income-credit-watch",
    analystType: "fixedIncome",
    title: "信用利差需要保持警惕",
    summary: "固收研究员认为，信用风险扰动仍未完全消退，高等级债券更具防御价值。",
    equityView: "bearish",
    bondView: "neutral",
    confidenceRange: [60, 76],
    accuracyTag: "medium",
  },
  {
    id: "equity-valuation-pressure",
    analystType: "equity",
    title: "估值修复需要更多盈利确认",
    summary: "权益研究员认为，股票市场短期仍缺少明确上行动能，配置上不宜过度追高。",
    equityView: "neutral",
    bondView: "neutral",
    confidenceRange: [50, 63],
    accuracyTag: "low",
  },
];
