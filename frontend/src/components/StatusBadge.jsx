const colorMap = {
  New: 'badge new',
  Contacted: 'badge contacted',
  Converted: 'badge converted'
};

export default function StatusBadge({ status }) {
  return <span className={colorMap[status] || colorMap.New}>{status || 'New'}</span>;
}