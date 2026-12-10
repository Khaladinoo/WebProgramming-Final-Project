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
          <p className="mb-1">
            <strong>Amount:</strong> ${sub.amount.toFixed(2)} ({sub.billing_cycle})
          </p>
          <p className="mb-1">
            <strong>Monthly Eq.:</strong> ${sub.monthly_equivalent.toFixed(2)}/mo
          </p>
          <p className="mb-2">
            <strong>Next Renewal:</strong> {sub.next_renewal_date}
            {sub.due_within_7_days && (
              <span className="badge bg-warning text-dark ms-2">Due within 7d</span>
            )}
          </p>
        </div>
        <div className="d-flex gap-2 mt-2">
          <button
            className="btn btn-sm btn-outline-primary"
            onClick={() => onToggleStatus(sub)}
          >
            {sub.status === 'active' ? 'Pause' : 'Activate'}
          </button>
          <button className="btn btn-sm btn-outline-secondary" onClick={() => onEdit(sub)}>
            Edit
          </button>
          <button className="btn btn-sm btn-outline-danger" onClick={() => onDelete(sub.id)}>
            Delete
          </button>
</div>
      </div>
    </div>
  );
}