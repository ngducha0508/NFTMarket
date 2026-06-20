import "./Toast.css";

export default function Toast({ toasts, onClose }) {
  return (
    <div className="toast-container">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast-${t.type}`}>
          <span className="toast-icon">
            {t.type === "loading" && <span className="spinner-sm" />}
            {t.type === "success" && "✅"}
            {t.type === "error" && "❌"}
          </span>
          <span className="toast-msg">{t.msg}</span>
          {t.type !== "loading" && (
            <button className="toast-close" onClick={() => onClose(t.id)}>×</button>
          )}
        </div>
      ))}
    </div>
  );
}
