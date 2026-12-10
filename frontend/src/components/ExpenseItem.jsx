export default function ExpenseItem({ expense, onEdit, onDelete }) {
  return (
    <tr>
      <td>{expense.title}</td>
      <td><span className="badge bg-info text-dark">{expense.category_name}</span></td>
      <td>${Number(expense.amount).toFixed(2)}</td>
      <td>{expense.expense_date}</td>
      <td className="text-end">
        <button className="btn btn-sm btn-outline-secondary me-2" onClick={() => onEdit(expense)}>
          Edit
        </button>
        <button className="btn btn-sm btn-outline-danger" onClick={() => onDelete(expense.id)}>
          Delete
        </button>
      </td>
    </tr>
  );
}