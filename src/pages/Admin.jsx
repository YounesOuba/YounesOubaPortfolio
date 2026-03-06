import { useState, useEffect, useRef, useCallback } from "react";
import Cursor from "../components/Cursor";
import logo from "../assets/whiteLogo.png";

const API = "https://spotyflex.com/portfolioApi";

const EMPTY = {
    title: "", description: "", stack: "",
    url_live: "", url_github: "", color: "#c8ff00",
    image: "", featured: false, sort_order: 0,
};

/* ── tiny helpers ── */
const token = () => localStorage.getItem("admin_token");
const authHeaders = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${token()}`,
});

/* ── Icons ── */
const Icon = {
    Plus: () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>,
    Edit: () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>,
    Trash: () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /><path d="M10 11v6" /><path d="M14 11v6" /><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" /></svg>,
    Logout: () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" /></svg>,
    Close: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>,
    Star: () => <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" stroke="none"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>,
    Link: () => <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" /></svg>,
};

/* ── Field ── */
function Field({ label, name, value, onChange, type = "text", multiline, required }) {
    const [focused, setFocused] = useState(false);
    const filled = String(value).length > 0;
    const base = {
        width: "100%", background: "transparent", border: "none", outline: "none",
        borderBottom: `1px solid ${focused ? "#0a0a0a" : "#ddd"}`,
        fontFamily: "inherit", fontSize: ".88rem", fontWeight: 300, color: "#0a0a0a",
        padding: "1rem 0 .5rem", resize: "none", transition: "border-color .2s", display: "block",
    };
    return (
        <div style={{ position: "relative", paddingTop: ".9rem" }}>
            <label style={{
                position: "absolute", left: 0,
                top: focused || filled ? 0 : "1.6rem",
                fontFamily: "monospace", fontSize: focused || filled ? ".5rem" : ".65rem",
                letterSpacing: ".18em", textTransform: "uppercase",
                color: focused ? "#0a0a0a" : "#aaa",
                transition: "all .2s cubic-bezier(.4,0,.2,1)", pointerEvents: "none",
            }}>
                {label}{required && " *"}
            </label>
            {multiline
                ? <textarea name={name} value={value} onChange={onChange} rows={3}
                    onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} style={{ ...base, paddingTop: "1.4rem" }} />
                : <input type={type} name={name} value={value} onChange={onChange}
                    onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} style={base} />
            }
            <div style={{
                position: "absolute", bottom: 0, left: 0, height: "1px",
                width: focused ? "100%" : "0%", background: "#0a0a0a",
                transition: "width .3s cubic-bezier(.4,0,.2,1)",
            }} />
        </div>
    );
}

/* ── Project Form Modal ── */
function ProjectModal({ project, onClose, onSave }) {
    const [form, setForm] = useState(project || EMPTY);
    const [saving, setSaving] = useState(false);
    const [err, setErr] = useState("");

    const onChange = useCallback((e) => {
        const { name, value, type, checked } = e.target;
        setForm(f => ({ ...f, [name]: type === "checkbox" ? checked : value }));
    }, []);

    const onSubmit = async (e) => {
        e.preventDefault();
        if (!form.title || !form.description) { setErr("Title and description are required."); return; }
        setSaving(true); setErr("");
        const payload = { ...form, stack: form.stack, sort_order: Number(form.sort_order) };
        try {
            const url = form.id
                ? `${API}/projects/update.php`
                : `${API}/projects/create.php`;
            const method = form.id ? "PUT" : "POST";
            const r = await fetch(url, { method, headers: authHeaders(), body: JSON.stringify(payload) });
            const d = await r.json();
            if (d.error) { setErr(d.error); setSaving(false); return; }
            onSave();
        } catch { setErr("Save failed."); setSaving(false); }
    };

    return (
        <div style={{
            position: "fixed", inset: 0, zIndex: 100,
            background: "rgba(10,10,10,.7)", backdropFilter: "blur(4px)",
            display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem",
        }}>
            <div style={{
                background: "#fff", width: "100%", maxWidth: 640,
                maxHeight: "90vh", overflowY: "auto",
                padding: "2.5rem", position: "relative",
                boxShadow: "0 32px 80px rgba(0,0,0,.25)",
            }}>
                {/* header */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "2rem" }}>
                    <div>
                        <p style={{ fontFamily: "monospace", fontSize: ".5rem", letterSpacing: ".2em", textTransform: "uppercase", color: "#aaa", marginBottom: ".4rem" }}>
                            {form.id ? "Edit Project" : "New Project"}
                        </p>
                        <h2 style={{ fontFamily: "var(--ff-display, sans-serif)", fontSize: "2rem", letterSpacing: ".04em", lineHeight: 1 }}>
                            {form.title || "Untitled"}
                        </h2>
                    </div>
                    <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: "#aaa", padding: ".25rem" }}>
                        <Icon.Close />
                    </button>
                </div>

                <form onSubmit={onSubmit}>
                    <div style={{ display: "flex", flexDirection: "column", gap: "1.4rem" }}>
                        <Field label="Title" name="title" value={form.title} onChange={onChange} required />
                        <Field label="Description" name="description" value={form.description} onChange={onChange} multiline required />
                        <Field label="Stack (comma-separated)" name="stack" value={form.stack} onChange={onChange} />
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.4rem" }}>
                            <Field label="Live URL" name="url_live" value={form.url_live} onChange={onChange} />
                            <Field label="GitHub URL" name="url_github" value={form.url_github} onChange={onChange} />
                        </div>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.4rem" }}>
                            <Field label="Image URL" name="image" value={form.image} onChange={onChange} />
                            <Field label="Sort Order" name="sort_order" type="number" value={form.sort_order} onChange={onChange} />
                        </div>

                        {/* color + featured */}
                        <div style={{ display: "flex", alignItems: "center", gap: "2rem", paddingTop: ".5rem" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: ".75rem" }}>
                                <label style={{ fontFamily: "monospace", fontSize: ".55rem", letterSpacing: ".15em", textTransform: "uppercase", color: "#aaa" }}>Accent</label>
                                <input type="color" name="color" value={form.color} onChange={onChange}
                                    style={{ width: 36, height: 28, border: "1px solid #ddd", cursor: "pointer", padding: 2, background: "none" }} />
                                <span style={{ fontFamily: "monospace", fontSize: ".65rem", color: "#888" }}>{form.color}</span>
                            </div>
                            <label style={{ display: "flex", alignItems: "center", gap: ".5rem", cursor: "pointer" }}>
                                <input type="checkbox" name="featured" checked={form.featured} onChange={onChange}
                                    style={{ width: 14, height: 14, accentColor: "#c8ff00" }} />
                                <span style={{ fontFamily: "monospace", fontSize: ".55rem", letterSpacing: ".15em", textTransform: "uppercase", color: "#888" }}>Featured</span>
                            </label>
                        </div>
                    </div>

                    {err && <p style={{ fontFamily: "monospace", fontSize: ".58rem", color: "#cc3333", marginTop: "1rem", letterSpacing: ".05em" }}>{err}</p>}

                    <div style={{ display: "flex", gap: "1rem", marginTop: "2rem", paddingTop: "1.5rem", borderTop: "1px solid #eee" }}>
                        <button type="submit" disabled={saving} style={{
                            fontFamily: "monospace", fontSize: ".6rem", letterSpacing: ".14em",
                            textTransform: "uppercase", fontWeight: 700,
                            padding: ".8rem 2rem", border: "none", cursor: saving ? "default" : "pointer",
                            background: saving ? "#ddd" : "#c8ff00", color: "#000",
                            transition: "background .2s",
                        }}>
                            {saving ? "Saving..." : form.id ? "Update Project" : "Create Project"}
                        </button>
                        <button type="button" onClick={onClose} style={{
                            fontFamily: "monospace", fontSize: ".6rem", letterSpacing: ".14em",
                            textTransform: "uppercase", padding: ".8rem 1.5rem",
                            border: "1px solid #ddd", background: "none", cursor: "pointer",
                            transition: "border-color .2s, background .2s",
                        }}>
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

/* ── Delete confirm ── */
function DeleteConfirm({ project, onClose, onDeleted }) {
    const [deleting, setDeleting] = useState(false);
    const confirm = async () => {
        setDeleting(true);
        await fetch(`${API}/projects/delete.php`, {
            method: "DELETE", headers: authHeaders(),
            body: JSON.stringify({ id: project.id }),
        });
        onDeleted();
    };
    return (
        <div style={{
            position: "fixed", inset: 0, zIndex: 100,
            background: "rgba(10,10,10,.7)", backdropFilter: "blur(4px)",
            display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem",
        }}>
            <div style={{ background: "#fff", padding: "2.5rem", maxWidth: 420, width: "100%" }}>
                <p style={{ fontFamily: "monospace", fontSize: ".5rem", letterSpacing: ".2em", textTransform: "uppercase", color: "#aaa", marginBottom: ".5rem" }}>Confirm Delete</p>
                <h3 style={{ fontFamily: "var(--ff-display, sans-serif)", fontSize: "1.5rem", marginBottom: "1rem" }}>{project.title}</h3>
                <p style={{ fontSize: ".85rem", color: "#666", marginBottom: "2rem", lineHeight: 1.6 }}>
                    This action cannot be undone. The project will be permanently removed from your portfolio.
                </p>
                <div style={{ display: "flex", gap: "1rem" }}>
                    <button onClick={confirm} disabled={deleting} style={{
                        fontFamily: "monospace", fontSize: ".6rem", letterSpacing: ".14em",
                        textTransform: "uppercase", fontWeight: 700,
                        padding: ".75rem 1.5rem", border: "none", cursor: "pointer",
                        background: "#cc3333", color: "#fff",
                    }}>{deleting ? "Deleting..." : "Delete"}</button>
                    <button onClick={onClose} style={{
                        fontFamily: "monospace", fontSize: ".6rem", letterSpacing: ".14em",
                        textTransform: "uppercase", padding: ".75rem 1.5rem",
                        border: "1px solid #ddd", background: "none", cursor: "pointer",
                    }}>Cancel</button>
                </div>
            </div>
        </div>
    );
}

/* ── Project Card ── */
function ProjectCard({ project, onEdit, onDelete }) {
    const stack = Array.isArray(project.stack)
        ? project.stack
        : (typeof project.stack === "string" ? project.stack.split(",").map(s => s.trim()).filter(Boolean) : []);

    return (
        <div style={{
            border: "1px solid #eee", padding: "1.5rem",
            transition: "border-color .2s, box-shadow .2s",
            position: "relative", background: "#fff",
        }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = "#0a0a0a"; e.currentTarget.style.boxShadow = "0 4px 24px rgba(0,0,0,.06)"; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = "#eee"; e.currentTarget.style.boxShadow = "none"; }}
        >
            {/* accent bar */}
            <div style={{ position: "absolute", top: 0, left: 0, width: 3, height: "100%", background: project.color || "#c8ff00" }} />

            <div style={{ paddingLeft: "0.75rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: ".75rem" }}>
                    <div>
                        <div style={{ display: "flex", alignItems: "center", gap: ".5rem", marginBottom: ".3rem" }}>
                            {project.featured && (
                                <span style={{ color: "#c8ff00", filter: "brightness(.7)" }}><Icon.Star /></span>
                            )}
                            <h3 style={{ fontFamily: "var(--ff-display, sans-serif)", fontSize: "1.1rem", letterSpacing: ".04em" }}>{project.title}</h3>
                        </div>
                        <p style={{ fontFamily: "monospace", fontSize: ".55rem", letterSpacing: ".1em", color: "#aaa", textTransform: "uppercase" }}>
                            Order: {project.sort_order}
                        </p>
                    </div>
                    <div style={{ display: "flex", gap: ".5rem" }}>
                        {project.url_live && (
                            <a href={project.url_live} target="_blank" rel="noreferrer"
                                style={{ color: "#aaa", display: "flex", alignItems: "center", padding: ".35rem", border: "1px solid #eee", transition: "color .2s, border-color .2s" }}
                                onMouseEnter={e => { e.currentTarget.style.color = "#0a0a0a"; e.currentTarget.style.borderColor = "#0a0a0a"; }}
                                onMouseLeave={e => { e.currentTarget.style.color = "#aaa"; e.currentTarget.style.borderColor = "#eee"; }}>
                                <Icon.Link />
                            </a>
                        )}
                        <button onClick={() => onEdit(project)} style={{
                            background: "none", border: "1px solid #eee", cursor: "pointer",
                            color: "#aaa", padding: ".35rem", display: "flex", alignItems: "center",
                            transition: "color .2s, border-color .2s",
                        }}
                            onMouseEnter={e => { e.currentTarget.style.color = "#0a0a0a"; e.currentTarget.style.borderColor = "#0a0a0a"; }}
                            onMouseLeave={e => { e.currentTarget.style.color = "#aaa"; e.currentTarget.style.borderColor = "#eee"; }}>
                            <Icon.Edit />
                        </button>
                        <button onClick={() => onDelete(project)} style={{
                            background: "none", border: "1px solid #eee", cursor: "pointer",
                            color: "#aaa", padding: ".35rem", display: "flex", alignItems: "center",
                            transition: "color .2s, border-color .2s",
                        }}
                            onMouseEnter={e => { e.currentTarget.style.color = "#cc3333"; e.currentTarget.style.borderColor = "#cc3333"; }}
                            onMouseLeave={e => { e.currentTarget.style.color = "#aaa"; e.currentTarget.style.borderColor = "#eee"; }}>
                            <Icon.Trash />
                        </button>
                    </div>
                </div>

                <p style={{ fontSize: ".82rem", color: "#666", lineHeight: 1.65, marginBottom: "1rem", fontWeight: 300 }}>
                    {project.description?.slice(0, 120)}{project.description?.length > 120 ? "..." : ""}
                </p>

                <div style={{ display: "flex", flexWrap: "wrap", gap: ".4rem" }}>
                    {stack.map(s => (
                        <span key={s} style={{
                            fontFamily: "monospace", fontSize: ".5rem", letterSpacing: ".1em",
                            textTransform: "uppercase", padding: ".25rem .6rem",
                            background: "#f5f5f5", color: "#555",
                        }}>{s}</span>
                    ))}
                </div>
            </div>
        </div>
    );
}

/* ── Login ── */
function Login({ onLogin }) {
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [err, setErr] = useState("");

    const submit = async (e) => {
        e.preventDefault();
        setLoading(true); setErr("");
        try {
            const r = await fetch(`${API}/admin/login.php`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ password }),
            });
            const d = await r.json();
            if (d.token) { onLogin(d.token); }
            else { setErr(d.error || "Invalid password"); }
        } catch { setErr("Connection failed"); }
        setLoading(false);
    };

    return (
        <div style={{
            minHeight: "100vh", background: "#0a0a0a",
            display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem",
        }}>
            <div style={{ width: "100%", maxWidth: 400 }}>
                <p style={{ fontFamily: "monospace", fontSize: ".52rem", letterSpacing: ".3em", textTransform: "uppercase", color: "rgba(255,255,255,.2)", marginBottom: "1rem" }}>
                    Portfolio / Admin
                </p>
                <h1 style={{ fontFamily: "var(--ff-display, sans-serif)", fontSize: "clamp(3rem,8vw,4.5rem)", color: "#fff", letterSpacing: ".04em", lineHeight: .9, marginBottom: "3rem" }}>
                    ADMIN<br /><span style={{ color: "#c8ff00" }}>LOGIN</span>
                </h1>

                <form onSubmit={submit}>
                    <div style={{ position: "relative", marginBottom: "2rem" }}>
                        <input
                            type="password"
                            placeholder=" "
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            style={{
                                width: "100%", background: "transparent",
                                border: "none", borderBottom: "1px solid rgba(255,255,255,.15)",
                                outline: "none", color: "#fff", fontFamily: "monospace",
                                fontSize: ".9rem", padding: "1rem 0 .6rem",
                                boxSizing: "border-box",
                            }}
                        />
                        <label style={{
                            position: "absolute", bottom: ".7rem", left: 0,
                            fontFamily: "monospace", fontSize: ".55rem", letterSpacing: ".2em",
                            textTransform: "uppercase", color: "rgba(255,255,255,.3)",
                            pointerEvents: "none",
                            opacity: password ? 0 : 1, transition: "opacity .2s",
                        }}>Password</label>
                        <div style={{ position: "absolute", bottom: 0, left: 0, height: "1px", width: "100%", background: "rgba(255,255,255,.1)" }} />
                    </div>

                    {err && <p style={{ fontFamily: "monospace", fontSize: ".55rem", letterSpacing: ".1em", color: "#ff6b6b", marginBottom: "1rem" }}>{err}</p>}

                    <button type="submit" disabled={loading} style={{
                        width: "100%", fontFamily: "monospace", fontSize: ".65rem",
                        letterSpacing: ".2em", textTransform: "uppercase", fontWeight: 700,
                        padding: "1rem", border: "none", cursor: loading ? "default" : "pointer",
                        background: loading ? "#555" : "#c8ff00", color: "#000",
                        transition: "background .2s",
                    }}>
                        {loading ? "Verifying..." : "Enter Dashboard →"}
                    </button>
                </form>
            </div>
        </div>
    );
}

/* ── Main Dashboard ── */
export default function Admin() {
    const [tok, setTok] = useState(localStorage.getItem("admin_token"));
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(false);
    const [modal, setModal] = useState(null);   // null | { mode: "create"|"edit"|"delete", project? }
    const [toast, setToast] = useState("");

    const showToast = (msg) => {
        setToast(msg);
        setTimeout(() => setToast(""), 3000);
    };

    const fetchProjects = useCallback(async () => {
        setLoading(true);
        try {
            const r = await fetch(`${API}/projects/index.php`);
            const d = await r.json();
            setProjects(Array.isArray(d) ? d : []);
        } catch { showToast("Failed to load projects"); }
        setLoading(false);
    }, []);

    useEffect(() => { if (tok) fetchProjects(); }, [tok]);

    const handleLogin = (token) => {
        localStorage.setItem("admin_token", token);
        setTok(token);
    };

    const handleLogout = () => {
        localStorage.removeItem("admin_token");
        setTok(null);
    };

    const onSaved = () => {
        setModal(null);
        fetchProjects();
        showToast(modal?.mode === "create" ? "Project created." : "Project updated.");
    };

    const onDeleted = () => {
        setModal(null);
        fetchProjects();
        showToast("Project deleted.");
    };

    if (!tok) return (
        <>
            <Cursor />
            <Login onLogin={handleLogin} />
        </>
    );

    const featured = projects.filter(p => p.featured);
    const rest = projects.filter(p => !p.featured);

    return (
        <div style={{ minHeight: "100vh", background: "#fafafa", fontFamily: "sans-serif" }}>
            <Cursor />

            {/* Top bar */}
            <div style={{
                background: "#0a0a0a", padding: "1rem 2.5rem",
                display: "flex", alignItems: "center", justifyContent: "space-between",
                position: "sticky", top: 0, zIndex: 50,
            }}>
                <div style={{ display: "flex", alignItems: "center", gap: "1.5rem" }}>
                    <img src={logo} alt="Logo" style={{ width: "6rem", height: "auto" }} />
                    <span style={{ width: 1, height: 16, background: "rgba(255,255,255,.1)" }} />
                    <span style={{ fontFamily: "monospace", fontSize: ".55rem", letterSpacing: ".2em", textTransform: "uppercase", color: "rgba(255,255,255,.3)" }}>Dashboard</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                    <span style={{ fontFamily: "monospace", fontSize: ".52rem", letterSpacing: ".1em", color: "rgba(255,255,255,.2)" }}>
                        {projects.length} project{projects.length !== 1 ? "s" : ""}
                    </span>
                    <button onClick={handleLogout} style={{
                        fontFamily: "monospace", fontSize: ".55rem", letterSpacing: ".14em",
                        textTransform: "uppercase", background: "none",
                        border: "1px solid rgba(255,255,255,.1)", color: "rgba(255,255,255,.4)",
                        padding: ".5rem 1rem", cursor: "pointer", display: "flex", alignItems: "center", gap: ".5rem",
                        transition: "border-color .2s, color .2s",
                    }}
                        onMouseEnter={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,.4)"; e.currentTarget.style.color = "#fff"; }}
                        onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,.1)"; e.currentTarget.style.color = "rgba(255,255,255,.4)"; }}
                    >
                        <Icon.Logout /> Logout
                    </button>
                </div>
            </div>

            {/* Content */}
            <div style={{ maxWidth: 1100, margin: "0 auto", padding: "3rem 2rem" }}>

                {/* Header row */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "3rem", paddingBottom: "2rem", borderBottom: "1px solid #e8e8e8" }}>
                    <div>
                        <p style={{ fontFamily: "monospace", fontSize: ".52rem", letterSpacing: ".22em", textTransform: "uppercase", color: "#aaa", marginBottom: ".5rem" }}>
                            Portfolio Management
                        </p>
                        <h1 style={{ fontFamily: "var(--ff-display, sans-serif)", fontSize: "clamp(2.5rem,5vw,4rem)", letterSpacing: ".04em", lineHeight: .9, color: "#0a0a0a" }}>
                            PROJECTS
                        </h1>
                    </div>
                    <button onClick={() => setModal({ mode: "create" })} style={{
                        fontFamily: "monospace", fontSize: ".62rem", letterSpacing: ".14em",
                        textTransform: "uppercase", fontWeight: 700,
                        padding: ".85rem 1.8rem", border: "none", cursor: "pointer",
                        background: "#c8ff00", color: "#000",
                        display: "flex", alignItems: "center", gap: ".6rem",
                        transition: "background .2s",
                    }}
                        onMouseEnter={e => e.currentTarget.style.background = "#d4ff33"}
                        onMouseLeave={e => e.currentTarget.style.background = "#c8ff00"}
                    >
                        <Icon.Plus /> Add Project
                    </button>
                </div>

                {/* Stats row */}
                <div style={{ display: "flex", gap: "2rem", marginBottom: "3rem", flexWrap: "wrap" }}>
                    {[
                        { num: projects.length, label: "Total" },
                        { num: featured.length, label: "Featured" },
                        { num: rest.length, label: "Others" },
                    ].map(s => (
                        <div key={s.label} style={{ padding: "1.2rem 2rem", background: "#fff", border: "1px solid #eee", minWidth: 100 }}>
                            <div style={{ fontFamily: "var(--ff-display, sans-serif)", fontSize: "2.2rem", lineHeight: 1, color: "#0a0a0a" }}>{s.num}</div>
                            <div style={{ fontFamily: "monospace", fontSize: ".5rem", letterSpacing: ".18em", textTransform: "uppercase", color: "#aaa", marginTop: ".3rem" }}>{s.label}</div>
                        </div>
                    ))}
                </div>

                {loading ? (
                    <p style={{ fontFamily: "monospace", fontSize: ".6rem", letterSpacing: ".1em", color: "#aaa" }}>Loading projects...</p>
                ) : projects.length === 0 ? (
                    <div style={{ textAlign: "center", padding: "5rem 2rem", border: "1px dashed #ddd" }}>
                        <p style={{ fontFamily: "var(--ff-display, sans-serif)", fontSize: "1.5rem", color: "#ccc", marginBottom: "1rem" }}>No projects yet</p>
                        <button onClick={() => setModal({ mode: "create" })} style={{
                            fontFamily: "monospace", fontSize: ".6rem", letterSpacing: ".14em",
                            textTransform: "uppercase", padding: ".75rem 1.8rem",
                            border: "1px solid #ddd", background: "none", cursor: "pointer",
                        }}>
                            Add your first project
                        </button>
                    </div>
                ) : (
                    <>
                        {featured.length > 0 && (
                            <div style={{ marginBottom: "2.5rem" }}>
                                <p style={{ fontFamily: "monospace", fontSize: ".52rem", letterSpacing: ".2em", textTransform: "uppercase", color: "#aaa", marginBottom: "1rem", display: "flex", alignItems: "center", gap: ".5rem" }}>
                                    <span style={{ color: "#c8ff00", filter: "brightness(.7)" }}><Icon.Star /></span> Featured
                                </p>
                                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "1rem" }}>
                                    {featured.map(p => (
                                        <ProjectCard key={p.id} project={p}
                                            onEdit={p => setModal({ mode: "edit", project: { ...p, stack: Array.isArray(p.stack) ? p.stack.join(", ") : p.stack } })}
                                            onDelete={p => setModal({ mode: "delete", project: p })}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}
                        {rest.length > 0 && (
                            <div>
                                <p style={{ fontFamily: "monospace", fontSize: ".52rem", letterSpacing: ".2em", textTransform: "uppercase", color: "#aaa", marginBottom: "1rem" }}>
                                    All Projects
                                </p>
                                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "1rem" }}>
                                    {rest.map(p => (
                                        <ProjectCard key={p.id} project={p}
                                            onEdit={p => setModal({ mode: "edit", project: { ...p, stack: Array.isArray(p.stack) ? p.stack.join(", ") : p.stack } })}
                                            onDelete={p => setModal({ mode: "delete", project: p })}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* Modals */}
            {modal?.mode === "create" && (
                <ProjectModal onClose={() => setModal(null)} onSave={onSaved} />
            )}
            {modal?.mode === "edit" && (
                <ProjectModal project={modal.project} onClose={() => setModal(null)} onSave={onSaved} />
            )}
            {modal?.mode === "delete" && (
                <DeleteConfirm project={modal.project} onClose={() => setModal(null)} onDeleted={onDeleted} />
            )}

            {/* Toast */}
            {toast && (
                <div style={{
                    position: "fixed", bottom: "2rem", right: "2rem", zIndex: 200,
                    background: "#0a0a0a", color: "#fff",
                    fontFamily: "monospace", fontSize: ".6rem", letterSpacing: ".1em",
                    padding: "1rem 1.5rem",
                    boxShadow: "0 8px 32px rgba(0,0,0,.2)",
                    animation: "fadeIn .2s ease",
                }}>
                    {toast}
                </div>
            )}

            <style>{`@keyframes fadeIn { from { opacity:0; transform:translateY(8px) } to { opacity:1; transform:translateY(0) } }`}</style>
        </div>
    );
}