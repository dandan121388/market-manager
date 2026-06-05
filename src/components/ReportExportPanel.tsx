import { CheckCircle2, Clipboard, Download, FileText } from "lucide-react";
import { useMemo, useState } from "react";
import type { GameState } from "../types";
import { downloadMarkdownReport, generateSeasonReportMarkdown } from "../utils/report";

interface ReportExportPanelProps {
  state: GameState;
}

const getReportFilename = () => {
  const date = new Date().toISOString().slice(0, 10);

  return `market-manager-season-report-${date}.md`;
};

export function ReportExportPanel({ state }: ReportExportPanelProps) {
  const [message, setMessage] = useState("");
  const markdown = useMemo(() => generateSeasonReportMarkdown(state), [state]);

  const handleDownload = () => {
    downloadMarkdownReport(markdown, getReportFilename());
    setMessage("Markdown 报告已生成下载。");
  };

  const handleCopy = async () => {
    if (!navigator.clipboard?.writeText) {
      setMessage("当前浏览器不支持复制到剪贴板。");
      return;
    }

    await navigator.clipboard.writeText(markdown);
    setMessage("报告内容已复制到剪贴板。");
  };

  return (
    <section className="rounded-lg border border-neutral-800 bg-neutral-900/80 p-5 shadow-terminal">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-teal-300" />
          <h2 className="text-lg font-semibold text-white">赛季报告导出</h2>
        </div>
        {message ? (
          <span className="inline-flex items-center gap-2 rounded-lg border border-teal-700/60 bg-teal-950/20 px-3 py-1 text-sm text-teal-100">
            <CheckCircle2 className="h-4 w-4" />
            {message}
          </span>
        ) : null}
      </div>

      <p className="mt-3 text-sm leading-6 text-neutral-300">
        将本赛季表现导出为 Markdown 报告，可用于复盘或作品集展示。
      </p>

      <div className="mt-4 flex flex-wrap gap-3">
        <button
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-teal-700/70 bg-teal-950/30 px-4 text-sm font-medium text-teal-100 transition hover:border-teal-300 hover:bg-teal-900/40"
          type="button"
          onClick={handleDownload}
        >
          <Download className="h-4 w-4" />
          导出赛季报告
        </button>
        <button
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-neutral-700 bg-black/20 px-4 text-sm font-medium text-neutral-200 transition hover:border-neutral-400 hover:text-white"
          type="button"
          onClick={handleCopy}
        >
          <Clipboard className="h-4 w-4" />
          复制报告内容
        </button>
      </div>
    </section>
  );
}
