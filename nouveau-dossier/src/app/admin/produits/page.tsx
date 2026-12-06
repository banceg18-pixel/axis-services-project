"use client";
import { useEffect, useState, useCallback } from "react";

interface Product {
  id: number;
  name: string;
  slug: string;
  priceTaxIncl: number;
  quantity: number;
  active: boolean;
  manufacturer: string;
  coverImage: string;
  categoryPath: string;
}

const EMPTY: Partial<Product> = { name: "", priceTaxIncl: 0, quantity: 0, active: true, manufacturer: "", coverImage: "", categoryPath: "/boutique/", description: "", shortDescription: "" } as never;

export default function AdminProducts() {
  const [items, setItems] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Partial<Product> | null>(null);
  const [toast, setToast] = useState<{ msg: string; type: string } | null>(null);

  const load = useCallback(() => {
    fetch(`/api/admin/products/?search=${encodeURIComponent(search)}`)
      .then((r) => r.json())
      .then((d) => { setItems(d.items); setTotal(d.total); });
  }, [search]);

  useEffect(() => { load(); }, [load]);

  const showToast = (msg: string, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const save = async () => {
    if (!editing) return;
    const res = await fetch("/api/admin/products/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editing),
    });
    if (res.ok) {
      showToast(editing.id ? "Produit mis à jour !" : "Produit ajouté !");
      setEditing(null);
      load();
    } else {
      const err = await res.json();
      showToast(err.error?.message ?? "Erreur", "error");
    }
  };

  const remove = async (id: number) => {
    if (!confirm("Supprimer ce produit ?")) return;
    const res = await fetch("/api/admin/products/", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (res.ok) { showToast("Produit supprimé !"); load(); }
  };

  return (
    <>
      <h1>Produits</h1>
      <p>{total} produits au total</p>

      <div className="admin-table-wrap">
        <div className="admin-table-header">
          <h2>Liste des produits</h2>
          <div style={{ display: "flex", gap: 12 }}>
            <div className="admin-search">
              <input placeholder="Rechercher…" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <button className="admin-btn admin-btn--primary" onClick={() => setEditing({ ...EMPTY })}>
              + Ajouter
            </button>
          </div>
        </div>
        <table className="admin-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nom</th>
              <th>Prix TTC</th>
              <th>Stock</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 && (
              <tr><td colSpan={6} style={{ textAlign: "center", padding: 32, color: "#999" }}>Aucun produit trouvé.</td></tr>
            )}
            {items.map((p) => (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    {p.coverImage && <img src={p.coverImage} alt="" style={{ width: 36, height: 36, objectFit: "cover", borderRadius: 6 }} />}
                    <div>
                      <strong>{p.name}</strong>
                      {p.manufacturer && <div style={{ fontSize: 12, color: "#999" }}>{p.manufacturer}</div>}
                    </div>
                  </div>
                </td>
                <td>{p.priceTaxIncl?.toFixed(2)} €</td>
                <td>{p.quantity}</td>
                <td>
                  <span className={`admin-badge ${p.active ? "admin-badge--green" : "admin-badge--red"}`}>
                    {p.active ? "Actif" : "Inactif"}
                  </span>
                </td>
                <td className="actions">
                  <button className="admin-btn admin-btn--ghost admin-btn--sm" onClick={() => setEditing({ ...p })}>✏️</button>
                  <button className="admin-btn admin-btn--danger admin-btn--sm" onClick={() => remove(p.id)}>🗑️</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <div className="admin-modal-overlay" onClick={() => setEditing(null)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal__header">
              <h3>{editing.id ? "Modifier le produit" : "Nouveau produit"}</h3>
              <button className="admin-modal__close" onClick={() => setEditing(null)}>×</button>
            </div>
            <div className="admin-modal__body">
              <div className="admin-field">
                <label>Nom du produit *</label>
                <input value={editing.name ?? ""} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
              </div>
              <div className="admin-field--row">
                <div className="admin-field">
                  <label>Prix TTC (€)</label>
                  <input type="number" step="0.01" value={editing.priceTaxIncl ?? 0} onChange={(e) => setEditing({ ...editing, priceTaxIncl: Number(e.target.value) })} />
                </div>
                <div className="admin-field">
                  <label>Stock</label>
                  <input type="number" value={editing.quantity ?? 0} onChange={(e) => setEditing({ ...editing, quantity: Number(e.target.value) })} />
                </div>
              </div>
              <div className="admin-field--row">
                <div className="admin-field">
                  <label>Fabricant</label>
                  <input value={(editing as Record<string, string>).manufacturer ?? ""} onChange={(e) => setEditing({ ...editing, manufacturer: e.target.value })} />
                </div>
                <div className="admin-field">
                  <label>Catégorie</label>
                  <input value={editing.categoryPath ?? ""} onChange={(e) => setEditing({ ...editing, categoryPath: e.target.value })} />
                </div>
              </div>
              <div className="admin-field">
                <label>Image de couverture (URL)</label>
                <input value={editing.coverImage ?? ""} onChange={(e) => setEditing({ ...editing, coverImage: e.target.value })} />
              </div>
              <div className="admin-field">
                <label>Description courte</label>
                <textarea value={(editing as Record<string, string>).shortDescription ?? ""} onChange={(e) => setEditing({ ...editing, shortDescription: e.target.value } as never)} />
              </div>
              <div className="admin-field">
                <label>
                  <input type="checkbox" checked={editing.active !== false} onChange={(e) => setEditing({ ...editing, active: e.target.checked })} style={{ width: "auto", marginRight: 8 }} />
                  Produit actif
                </label>
              </div>
            </div>
            <div className="admin-modal__footer">
              <button className="admin-btn admin-btn--ghost" onClick={() => setEditing(null)}>Annuler</button>
              <button className="admin-btn admin-btn--primary" onClick={save}>Enregistrer</button>
            </div>
          </div>
        </div>
      )}

      {toast && <div className={`admin-toast admin-toast--${toast.type}`}>{toast.msg}</div>}
    </>
  );
}
