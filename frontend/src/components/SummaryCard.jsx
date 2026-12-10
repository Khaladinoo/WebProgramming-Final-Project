export default function SummaryCard({ title, value, subtitle, variant = 'primary' }) {
return (
    <div className={`card border-${variant} h-100`}>
      <div className="card-body">
         <div className="text-muted small mb-1">{title}</div>
        <h4 className={`card-title text-${variant} mb-1`}>{value}</h4>
        {subtitle && <div className="small text-secondary">{subtitle}</div>}
      </div>
    </div>
  );
}