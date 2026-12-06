"use client";
import { useEffect, useState, useCallback } from "react";

interface FaqItem {
  id: string;
  question: string;
  answer: string;
  order: number;
}

const EMPTY: Partial<FaqItem> = {
  question: "",
  answer: "",
  order: 1,
};

export default function AdminFaq() {
  const [items, setItems] = useState<FaqItem[]>([]);
  const [editing, setEditing] = useState<Partial<FaqItem> | null>(null);
  const [toast, setToast] = useState<{ msg: string; type: string } | null>(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(() => {
    fetch("/api/admin/faq/")
      .then((r) => r.json())
      .then((d) => {
        setItems(d.items || []);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const showToast = (msg: string, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const save = async () => {
    if (!editing || !editing.question) {
      showToast("La question est obligatoire.", "error");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/admin/faq/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      if (res.ok) {
        showToast(editing.id ? "Question FAQ mise à jour !" : "Nouvelle question ajoutée !");
        setEditing(null);
        load();
      } else {
        const err = await res.json();
        showToast(err.error?.message || "Erreur lors de l'enregistrement.", "error");
      }
    } catch {
      showToast("Erreur de connexion.", "error");
    } finally {
      setLoading(false);
    }
  };

  const remove = async (id: string, q: string) => {
    if (!confirm(`Supprimer la question "${q}" ?`)) return;
    try {
      const res = await fetch("/api/admin/faq/", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (res.ok) {
        showToast("Question supprimée !");
        load();
      } else {
        const err = await res.json();
        showToast(err.error?.message || "Erreur.", "error");
      }
    } catch {
      showToast("Erreur de connexion.", "error");
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-header">
        <div>
          <h1>Foire Aux Questions (FAQ)</h1>
          <p>Gérez les questions fréquentes affichées à vos clients sur l&apos;achat, la vente et l&apos;expertise.</p>
        </div>
        <button
          className="admin-btn admin-btn--primary"
          onClick={() => setEditing({ ...EMPTY, order: items.length + 1 })}
        >
          + Nouvelle question
        </button>
      </div>

      {toast && <div className={`admin-toast admin-toast--${toast.type}`}>{toast.msg}</div>}

      <div className="admin-card">
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th style={{ width: 70 }}>Ordre</th>
                <th>Question</th>
                <th>Réponse</th>
                <th style={{ width: 120 }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td colSpan={4} style={{ textAlign: "center", padding: "40px", color: "#9ca3af" }}>
                    Aucune question FAQ configurée.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <span className="admin-badge admin-badge--cat">{item.order}</span>
                    </td>
                    <td>
                      <strong>{item.question}</strong>
                    </td>
                    <td style={{ maxWidth: 400, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {item.answer}
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "8px" }}>
                        <button
                          className="admin-btn admin-btn--sm admin-btn--secondary"
                          onClick={() => setEditing({ ...item })}
                        >
                          ✏️ Modifier
                        </button>
                        <button
                          className="admin-btn admin-btn--sm admin-btn--danger"
                          onClick={() => remove(item.id, item.question)}
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {editing && (
        <div className="admin-modal-backdrop" onClick={() => setEditing(null)}>
          <div className="admin-modal" style={{ maxWidth: 650 }} onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal__header">
              <h2>{editing.id ? "Modifier la question" : "Ajouter une question"}</h2>
              <button className="admin-modal__close" onClick={() => setEditing(null)}>✕</button>
            </div>

            <div className="admin-modal__body">
              <div className="admin-form-group">
                <label>Question *</label>
                <input
                  type="text"
                  className="admin-input"
                  value={editing.question || ""}
                  onChange={(e) => setEditing({ ...editing, question: e.target.value })}
                  placeholder="ex: Comment se déroule l'achat d'or chez Maison Joubert ?"
                />
              </div>

              <div className="admin-form-group">
                <label>Ordre d&apos;affichage</label>
                <input
                  type="number"
                  className="admin-input"
                  style={{ maxWidth: 120 }}
                  value={editing.order ?? 1}
                  onChange={(e) => setEditing({ ...editing, order: parseInt(e.target.value, 10) || 1 })}
                />
              </div>

              <div className="admin-form-group">
                <label>Réponse détaillée *</label>
                <textarea
                  className="admin-textarea"
                  rows={6}
                  value={editing.answer || ""}
                  onChange={(e) => setEditing({ ...editing, answer: e.target.value })}
                  placeholder="Explication claire et complète..."
                />
              </div>
            </div>

            <div className="admin-modal__footer">
              <button className="admin-btn admin-btn--secondary" onClick={() => setEditing(null)}>
                Annuler
              </button>
              <button className="admin-btn admin-btn--primary" onClick={save} disabled={loading}>
                {loading ? "Enregistrement..." : "Enregistrer"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
