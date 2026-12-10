export default function ConfirmModal({ show, title, message, onConfirm, onCancel }) {
    if (!show) return null; 
    return (
    <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
            <div className="modal-header">
            <h5 className="modal-title">{title || 'Confirm Action'}</h5>
            <button type="button" className="btn-close" onClick={onCancel} />
            </div>    
            <div className="modal-body">
            <p className="mb-0">{message || 'Are you sure you want to proceed?'}</p>
          </div>
          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={onCancel}>Cancel</button>
            <button className="btn btn-danger" onClick={onConfirm}>Confirm</button>
          </div>
             </div>
      </div>
    </div>
  );
}