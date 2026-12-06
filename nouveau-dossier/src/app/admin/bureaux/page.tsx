"use client";
import { useEffect, useState, useCallback } from "react";

interface LocationItem {
  id: string;
  cdnId: string;
  title: string;
  slug: string;
  zipcode: string;
  country: string;
  city: string;
  address: string;
  address2: string;
  phone: string;
  phoneParsed: string;
  lat: number;
  lon: number;
  province: string;
  type: string;
  disabled: boolean;
  weeklyHours?: { day: string; hours: string }[];
}

const DEFAULT_HOURS = [
  { day: "Lundi", hours: "09h00 - 18h00" },
  { day: "Mardi", hours: "09h00 - 18h00" },
  { day: "Mercredi", hours: "09h00 - 18h00" },
  { day: "Jeudi", hours: "09h00 - 18h00" },
  { day: "Vendredi", hours: "09h00 - 17h00" },
  { day: "Samedi", hours: "10h00 - 13h00" },
  { day: "Dimanche", hours: "Fermé" },
];

const EMPTY: Partial<LocationItem> = {
  title: "",
  city: "",
  address: "",
  zipcode: "",
  phone: "",
  country: "FR",
  province: "",
  lat: 48.8566,
  lon: 2.3522,
  disabled: false,
  weeklyHours: DEFAULT_HOURS,
};

export default function AdminBureaux() {
  const [items, setItems] = useState<LocationItem[]>([]);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Partial<LocationItem> | null>(null);
  const [toast, setToast] = useState<{ msg: string; type: string } | null>(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(() => {
    fetch(`/api/admin/locations/?search=${encodeURIComponent(search)}`)
      .then((r) => r.json())
      .then((d) => {
        setItems(d.items || []);
      })
      .catch(() => {});
  }, [search]);

  useEffect(() => {
    load();
  }, [load]);

  const showToast = (msg: string, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const save = async () => {
    if (!editing || !editing.title || !editing.city) {
      showToast("Veuillez saisir au moins le titre et la ville.", "error");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/admin/locations/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      if (res.ok) {
        showToast(editing.id ? "Bureau mis à jour avec succès !" : "Nouveau bureau ajouté avec succès !");
        setEditing(null);
        load();
      } else {
        const err = await res.json();
        showToast(err.error?.message || "Erreur lors de l'enregistrement.", "error");
      }
    } catch {
      showToast("Erreur de connexion au serveur.", "error");
    } finally {
      setLoading(false);
    }
  };

  const remove = async (id: string, title: string) => {
    if (!confirm(`Supprimer définitivement le bureau "${title}" ?`)) return;
    try {
      const res = await fetch("/api/admin/locations/", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (res.ok) {
        showToast("Bureau supprimé !");
        load();
      } else {
        const err = await res.json();
        showToast(err.error?.message || "Erreur de suppression.", "error");
      }
    } catch {
      showToast("Erreur de communication.", "error");
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-header">
        <div>
          <h1>Gestion des Bureaux & Emplacements</h1>
          <p>Ajoutez, configurez et visualisez la carte interactive de vos agences et bureaux.</p>
        </div>
        <button
          className="admin-btn admin-btn--primary"
          onClick={() => setEditing({ ...EMPTY, weeklyHours: [...DEFAULT_HOURS] })}
        >
          + Nouveau bureau
        </button>
      </div>

      {toast && <div className={`admin-toast admin-toast--${toast.type}`}>{toast.msg}</div>}

      <div className="admin-card">
        <div className="admin-filter-bar">
          <input
            type="text"
            placeholder="Rechercher par nom, ville, code postal..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="admin-input"
            style={{ maxWidth: 360 }}
          />
          <span style={{ fontSize: "0.9rem", color: "#6b7280" }}>
            Total : <strong>{items.length}</strong> bureau(x)
          </span>
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Ville & Titre</th>
                <th>Adresse</th>
                <th>Coordonnées Maps</th>
                <th>Téléphone</th>
                <th>Statut</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: "center", padding: "40px", color: "#9ca3af" }}>
                    Aucun bureau trouvé.
                  </td>
                </tr>
              ) : (
                items.map((loc) => (
                  <tr key={loc.id}>
                    <td>
                      <strong>{loc.title}</strong>
                      <br />
                      <small style={{ color: "#6b7280" }}>{loc.city} ({loc.zipcode})</small>
                    </td>
                    <td>{loc.address}</td>
                    <td>
                      <small style={{ fontFamily: "monospace", color: "#2563eb" }}>
                        {loc.lat?.toFixed(4)}, {loc.lon?.toFixed(4)}
                      </small>
                      <br />
                      <a
                        href={`https://maps.google.com/maps?q=${loc.lat},${loc.lon}`}
                        target="_blank"
                        rel="noreferrer"
                        style={{ fontSize: "0.8rem", color: "#059669", textDecoration: "underline" }}
                      >
                        Tester sur Maps ↗
                      </a>
                    </td>
                    <td>{loc.phone || "—"}</td>
                    <td>
                      <span className={`admin-badge ${loc.disabled ? "admin-badge--draft" : "admin-badge--published"}`}>
                        {loc.disabled ? "Inactif" : "Actif"}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "8px" }}>
                        <a
                          href={`/${loc.slug.replace(/^\/+/, "")}/`}
                          target="_blank"
                          rel="noreferrer"
                          className="admin-btn admin-btn--sm admin-btn--secondary"
                          title="Voir sur le site"
                        >
                          👁️ Voir
                        </a>
                        <button
                          className="admin-btn admin-btn--sm admin-btn--secondary"
                          onClick={() => setEditing({ ...loc })}
                        >
                          ✏️ Modifier
                        </button>
                        <button
                          className="admin-btn admin-btn--sm admin-btn--danger"
                          onClick={() => remove(loc.id, loc.title)}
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
              <h2>{editing.id ? "Modifier le bureau" : "Ajouter un bureau"}</h2>
              <button className="admin-modal__close" onClick={() => setEditing(null)}>✕</button>
            </div>

            <div className="admin-modal__body">
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <div className="admin-form-group">
                  <label>Nom / Titre du bureau *</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={editing.title || ""}
                    onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                    placeholder="ex: Paris Vendôme"
                  />
                </div>
                <div className="admin-form-group">
                  <label>Ville *</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={editing.city || ""}
                    onChange={(e) => setEditing({ ...editing, city: e.target.value })}
                    placeholder="ex: Paris"
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 16 }}>
                <div className="admin-form-group">
                  <label>Adresse postale</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={editing.address || ""}
                    onChange={(e) => setEditing({ ...editing, address: e.target.value })}
                    placeholder="ex: 15 Place Vendôme"
                  />
                </div>
                <div className="admin-form-group">
                  <label>Code Postal</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={editing.zipcode || ""}
                    onChange={(e) => setEditing({ ...editing, zipcode: e.target.value })}
                    placeholder="ex: 75001"
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <div className="admin-form-group">
                  <label>Téléphone affiché</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={editing.phone || ""}
                    onChange={(e) => setEditing({ ...editing, phone: e.target.value })}
                    placeholder="ex: 01 42 60 00 00"
                  />
                </div>
                <div className="admin-form-group">
                  <label>Région / Province</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={editing.province || ""}
                    onChange={(e) => setEditing({ ...editing, province: e.target.value })}
                    placeholder="ex: Île-de-France"
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginTop: 6 }}>
                <div className="admin-form-group">
                  <label>Latitude GPS (ex: 48.8566)</label>
                  <input
                    type="number"
                    step="0.0001"
                    className="admin-input"
                    value={editing.lat ?? 0}
                    onChange={(e) => setEditing({ ...editing, lat: parseFloat(e.target.value) || 0 })}
                  />
                </div>
                <div className="admin-form-group">
                  <label>Longitude GPS (ex: 2.3522)</label>
                  <input
                    type="number"
                    step="0.0001"
                    className="admin-input"
                    value={editing.lon ?? 0}
                    onChange={(e) => setEditing({ ...editing, lon: parseFloat(e.target.value) || 0 })}
                  />
                </div>
              </div>

              {/* Live interactive map preview */}
              <div style={{ marginTop: 12, marginBottom: 16 }}>
                <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: 6, color: "#374151" }}>
                  🗺️ Aperçu interactif Maps :
                </label>
                <div style={{ borderRadius: 8, overflow: "hidden", border: "1px solid #d1d5db" }}>
                  <iframe
                    title="Aperçu carte"
                    width="100%"
                    height="200"
                    style={{ border: 0, display: "block" }}
                    src={`https://maps.google.com/maps?q=${editing.lat && editing.lon ? `${editing.lat},${editing.lon}` : encodeURIComponent(`${editing.address || ""} ${editing.city || "Paris"}`)}&hl=fr&z=14&output=embed`}
                  />
                </div>
              </div>

              <div className="admin-form-group">
                <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
                  <input
                    type="checkbox"
                    checked={!editing.disabled}
                    onChange={(e) => setEditing({ ...editing, disabled: !e.target.checked })}
                  />
                  <span>Bureau actif et visible au public</span>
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
