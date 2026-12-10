export default function ConfirmModal({ show, title, message, onConfirm, onCancel }) {
    if (!show) return null; 