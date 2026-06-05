import { FileText, Newspaper, PieChart, PlayCircle, Trophy, WalletCards } from "lucide-react";

const steps = [
  {
    title: "选择基金类型",
    description: "先确定产品定位、收益目标和最大回撤限制。",
    icon: WalletCards,
  },
  {
    title: "查看市场信息",
    description: "阅读市场环境、新闻事件和研究员报告。",
    icon: Newspaper,
  },
  {
    title: "调整资产配置",
    description: "配置股票、债券、商品和现金，合计必须为 100%。",
    icon: PieChart,
  },
  {
    title: "推进交易日",
    description: "点击 Next Day 结算收益、排名、信心和基金规模。",
    icon: PlayCircle,
  },
  {
    title: "复盘赛季结果",
    description: "查看评分、成就、策略标签和 Markdown 报告导出。",
    icon: Trophy,
  },
];

export function HowToPlayPanel() {
  return (
    <section className="rounded-lg border border-neutral-800 bg-neutral-900/80 p-5 shadow-terminal">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-teal-300" />
          <h2 className="text-lg font-semibold text-white">How to Play</h2>
        </div>
        <span className="rounded-lg border border-neutral-700 bg-black/20 px-3 py-1 text-sm text-neutral-300">
          5 步完成一季
        </span>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {steps.map((step, index) => {
          const Icon = step.icon;

          return (
            <article key={step.title} className="rounded-lg border border-neutral-800 bg-black/20 p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-lg border border-white/10 bg-white/5 text-teal-200">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="font-mono text-sm text-neutral-500">0{index + 1}</span>
              </div>
              <h3 className="mt-4 font-semibold text-white">{step.title}</h3>
              <p className="mt-2 text-sm leading-6 text-neutral-400">{step.description}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
