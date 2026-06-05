const isFiniteNumber = (value: number) => Number.isFinite(value);

export const formatMoney = (value: number) =>
  isFiniteNumber(value)
    ? new Intl.NumberFormat("zh-CN", {
    maximumFractionDigits: 0,
      }).format(value)
    : "N/A";

export const formatSignedMoney = (value: number) => {
  if (!isFiniteNumber(value)) {
    return "N/A";
  }

  if (value === 0) {
    return "0";
  }

  return value > 0 ? `+${formatMoney(value)}` : `-${formatMoney(Math.abs(value))}`;
};

export const formatPercent = (value: number, options?: { signed?: boolean; digits?: number }) => {
  if (!isFiniteNumber(value)) {
    return "N/A";
  }

  const digits = options?.digits ?? 2;
  const formatted = `${(value * 100).toFixed(digits)}%`;

  if (!options?.signed || value === 0) {
    return formatted;
  }

  return value > 0 ? `+${formatted}` : formatted;
};

export const formatDrawdown = (value: number) => {
  if (!isFiniteNumber(value)) {
    return "N/A";
  }

  if (value === 0) {
    return "0.00%";
  }

  return `-${(value * 100).toFixed(2)}%`;
};

export const formatRange = ([min, max]: [number, number]) =>
  `${formatPercent(min, { signed: true, digits: 1 })} 至 ${formatPercent(max, {
    signed: true,
    digits: 1,
  })}`;
