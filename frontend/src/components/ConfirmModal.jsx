export default function ConfirmModal({ show, title, message, onConfirm, onCancel }) {
    if (!show) return null; 
    return (
    <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content">
            



             </div>
      </div>
    </div>
  );
}