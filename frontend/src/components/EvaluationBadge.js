export default function EvaluationBadge({ result, size = 'sm' }) {
  if (!result) return <span className="text-slate-400 text-xs">—</span>;

  const map = {
    'Intervention Effective': { cls: 'badge-effective', label: 'Hiệu Quả', icon: '✓' },
    'Intervention Not Effective': { cls: 'badge-not-effective', label: 'Không Hiệu Quả', icon: '✗' },
    'Revisit Required': { cls: 'badge-revisit', label: 'Cần Tái Khám', icon: '!' },
  };

  const config = map[result] || { cls: 'badge-revisit', label: result, icon: '?' };

  return (
    <span className={config.cls}>
      <span>{config.icon}</span>
      {config.label}
    </span>
  );
}
