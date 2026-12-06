"use client";
import { useEffect, useState, useCallback } from "react";

interface NewsItem {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  date: string;
  image: string | null;
  published: boolean;
}

const EMPTY: Partial<NewsItem> = {
  title: "",
  slug: "",
  excerpt: "",
  body: "",
  date: new Date().toISOString().slice(0, 10),
  image: "",
  published: true,
};

export default function AdminNews() {
  const [items, setItems] = useState<NewsItem[]>([]);
  const [editing, setEditing] = useState<Partial<NewsItem> | null>(null);
  const [toast, setToast] = useState<{ msg: string; type: string } | null>(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(() => {
    fetch("/api/admin/news/")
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
    if (!editing || !editing.title) {
      showToast("Le titre de l'article est obligatoire.", "error");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/admin/news/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      if (res.ok) {
        showToast(editing.id ? "Article mis à jour avec succès !" : "Article publié avec succès !");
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

  const remove = async (id: string, title: string) => {
    if (!confirm(`Supprimer définitivement l'article "${title}" ?`)) return;
    try {
      const res = await fetch("/api/admin/news/", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (res.ok) {
        showToast("Article supprimé !");
        load();
      } else {
        const err = await res.json();
        showToast(err.error?.message || "Erreur de suppression.", "error");
      }
    } catch {
      showToast("Erreur de connexion.", "error");
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-header">
        <div>
          <h1>Actualités & Articles</h1>
          <p>Rédigez, modifiez et gérez la parution de vos articles et actualités du marché de l&apos;or.</p>
        </div>
        <button
          className="admin-btn admin-btn--primary"
          onClick={() => setEditing({ ...EMPTY })}
        >
          + Nouvel article
        </button>
      </div>

      {toast && <div className={`admin-toast admin-toast--${toast.type}`}>{toast.msg}</div>}

      <div className="admin-card">
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Titre</th>
                <th>Extrait</th>
                <th>Date</th>
                <th>Statut</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: "center", padding: "40px", color: "#9ca3af" }}>
                    Aucun article pour le moment.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.title}</strong>
                      <br />
                      <small style={{ color: "#6b7280" }}>/actualites/{item.slug}/</small>
                    </td>
                    <td style={{ maxWidth: 280, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {item.excerpt || "—"}
                    </td>
                    <td>{item.date}</td>
                    <td>
                      <span className={`admin-badge ${item.published ? "admin-badge--published" : "admin-badge--draft"}`}>
                        {item.published ? "Publié" : "Brouillon"}
                      </span>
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
                          onClick={() => remove(item.id, item.title)}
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
          <div className="admin-modal" style={{ maxWidth: 760 }} onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal__header">
              <h2>{editing.id ? "Modifier l'article" : "Créer un article"}</h2>
              <button className="admin-modal__close" onClick={() => setEditing(null)}>✕</button>
            </div>

            <div className="admin-modal__body">
              <div className="admin-form-group">
                <label>Titre de l&apos;article *</label>
                <input
                  type="text"
                  className="admin-input"
                  value={editing.title || ""}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  placeholder="ex: Le cours de l'or atteint un nouveau sommet historique"
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <div className="admin-form-group">
                  <label>Identifiant URL (slug)</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={editing.slug || ""}
                    onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                    placeholder="Laisser vide pour générer automatiquement"
                  />
                </div>
                <div className="admin-form-group">
                  <label>Date de publication</label>
                  <input
                    type="date"
                    className="admin-input"
                    value={editing.date || ""}
                    onChange={(e) => setEditing({ ...editing, date: e.target.value })}
                  />
                </div>
              </div>

              <div className="admin-form-group">
                <label>Image d&apos;illustration (URL)</label>
                <input
                  type="text"
                  className="admin-input"
                  value={editing.image || ""}
                  onChange={(e) => setEditing({ ...editing, image: e.target.value })}
                  placeholder="ex: /images/lingot-or.jpg"
                />
              </div>

              <div className="admin-form-group">
                <label>Extrait / Résumé d&apos;accroche</label>
                <textarea
                  className="admin-textarea"
                  rows={3}
                  value={editing.excerpt || ""}
                  onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })}
                  placeholder="Bref résumé visible dans les listes..."
                />
              </div>

              <div className="admin-form-group">
                <label>Contenu complet de l&apos;article</label>
                <textarea
                  className="admin-textarea"
                  rows={8}
                  value={editing.body || ""}
                  onChange={(e) => setEditing({ ...editing, body: e.target.value })}
                  placeholder="Texte complet de l'actualité..."
                />
              </div>

              <div className="admin-form-group">
                <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
                  <input
                    type="checkbox"
                    checked={editing.published !== false}
                    onChange={(e) => setEditing({ ...editing, published: e.target.checked })}
                  />
                  <span>Publier immédiatement sur le site</span>
                </label>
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
