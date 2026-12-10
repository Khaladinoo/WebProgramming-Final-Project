export default function SubscriptionCard({ sub, onToggleStatus, onEdit, onDelete }) {
return (
    <div className="card h-100">
      <div className="card-body d-flex flex-column justify-content-between">
        <div>
          <div className="d-flex justify-content-between align-items-start mb-2">
            <h5 className="card-title mb-0">{sub.name}</h5>
            <span className={`badge ${sub.status === 'active' ? 'bg-success' : 'bg-secondary'}`}>
              {sub.status}
            </span>
          </div>
            <div className="small text-muted mb-2">Category: {sub.category_name}</div>

</div>
      </div>
    </div>
  );
}