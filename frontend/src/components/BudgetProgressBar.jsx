export default function BudgetProgressBar({ limit, spent }) {
  const safeLimit = limit > 0 ? limit : 0;
  const pct = safeLimit > 0 ? Math.min(100, Math.round((spent / safeLimit) * 100)) : 0;
  const barClass = pct >= 90 ? 'bg-danger' : pct >= 70 ? 'bg-warning' : 'bg-success';

   return (
    <div className="card mb-4">
      <div className="card-body">
        


          </div>
    </div>
  );
}