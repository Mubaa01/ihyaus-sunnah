import { useCallback, useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import {
  FaCheckCircle,
  FaPlus,
  FaShieldAlt,
  FaTrash,
  FaUserPlus,
  FaUsers,
} from "react-icons/fa";
import { usersAPI, currentUserAPI } from "../../../services/api";

const initialForm = { name: "", email: "", role: "admin", temporaryPassword: "" };
const roleLabels = { director: "Director", admin: "Administrator", staff: "Staff" };

const formatDate = (value) => {
  if (!value) return "Not recorded";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Not recorded" : date.toLocaleDateString();
};

const UserManagementPage = () => {
  const [profile, setProfile] = useState(null);
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await usersAPI.getAll({ limit: 100 });
      setUsers(response?.data || []);
    } catch (requestError) {
      setError(requestError.message || "Unable to load user accounts.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    currentUserAPI
      .getProfile()
      .then((response) => {
        if (active) setProfile(response?.data || response?.user || null);
      })
      .catch(() => {
        if (active) setProfile(null);
      });
    loadUsers();
    return () => {
      active = false;
    };
  }, [loadUsers]);

  const sortedUsers = useMemo(
    () => [...users].sort((a, b) => String(a.name || "").localeCompare(String(b.name || ""))),
    [users]
  );

  if (profile && profile.role !== "director") return <Navigate to="/admin" replace />;
  if (!profile) return <div className="rounded-lg bg-white p-8 text-sm text-neutral-500">Checking account permissions...</div>;

  const updateForm = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setNotice("");
    setError("");
  };

  const createAccount = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await usersAPI.create(form);
      setForm(initialForm);
      setNotice("Account created. Give the temporary password to the user securely.");
      await loadUsers();
    } catch (requestError) {
      setError(requestError.message || "Unable to create the account.");
    } finally {
      setSaving(false);
    }
  };

  const updateRole = async (user) => {
    const role = window.prompt(`Enter the new role for ${user.name}: director, admin, or staff`, user.role);
    if (!role || !["director", "admin", "staff"].includes(role) || role === user.role) return;
    if (!window.confirm(`Change ${user.name}'s role to ${roleLabels[role]}?`)) return;
    try {
      await usersAPI.updateRole(user._id, role);
      await loadUsers();
    } catch (requestError) {
      setError(requestError.message || "Unable to update the role.");
    }
  };

  const toggleActive = async (user) => {
    const action = user.isActive ? "deactivate" : "activate";
    if (!window.confirm(`Are you sure you want to ${action} ${user.name}'s account?`)) return;
    try {
      await usersAPI.toggleActive(user._id);
      await loadUsers();
    } catch (requestError) {
      setError(requestError.message || "Unable to update the account status.");
    }
  };

  const deleteAccount = async (user) => {
    if (!window.confirm(`Delete ${user.name}'s account permanently? This cannot be undone.`)) return;
    try {
      await usersAPI.remove(user._id);
      await loadUsers();
    } catch (requestError) {
      setError(requestError.message || "Unable to delete the account.");
    }
  };

  return (
    <div className="space-y-6">
      <header className="rounded-lg border border-neutral-200 bg-white p-5 shadow-sm lg:p-6">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary text-xl text-white"><FaShieldAlt /></div>
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-secondary">Director controls</p>
            <h1 className="mt-2 text-3xl font-semibold text-primary">User Management</h1>
            <p className="mt-2 max-w-3xl text-sm text-neutral-500 sm:text-base">Create individual console accounts and review their access. Passwords are never displayed after account creation.</p>
          </div>
        </div>
      </header>

      {error && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{error}</div>}
      {notice && <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700" role="status">{notice}</div>}

      <section className="rounded-lg border border-neutral-200 bg-white p-5 shadow-sm lg:p-6">
        <div className="mb-5 flex items-center gap-3"><FaUserPlus className="text-secondary" /><div><h2 className="text-xl font-semibold text-primary">Create an account</h2><p className="text-sm text-neutral-500">The new user must replace the temporary password at first sign-in.</p></div></div>
        <form onSubmit={createAccount} className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <label className="text-sm font-semibold text-primary">Full name<input className="login-field mt-2" name="name" value={form.name} onChange={updateForm} minLength={2} required /></label>
          <label className="text-sm font-semibold text-primary">Email address<input className="login-field mt-2" name="email" type="email" value={form.email} onChange={updateForm} required /></label>
          <label className="text-sm font-semibold text-primary">Role<select className="login-field mt-2" name="role" value={form.role} onChange={updateForm}><option value="admin">Administrator</option><option value="director">Director</option><option value="staff">Staff</option></select></label>
          <label className="text-sm font-semibold text-primary">Temporary password<input className="login-field mt-2" name="temporaryPassword" type="password" value={form.temporaryPassword} onChange={updateForm} minLength={12} autoComplete="new-password" required /></label>
          <div className="md:col-span-2 xl:col-span-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><p className="text-xs text-neutral-500">Use 12+ characters with uppercase, lowercase, a number, and a special character.</p><button type="submit" disabled={saving} className="btn-primary inline-flex items-center justify-center gap-2 px-5 py-3 disabled:cursor-not-allowed disabled:opacity-60"><FaPlus />{saving ? "Creating..." : "Create account"}</button></div>
        </form>
      </section>

      <section className="overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-neutral-200 p-5"><div className="flex items-center gap-3"><FaUsers className="text-secondary" /><div><h2 className="text-xl font-semibold text-primary">Console accounts</h2><p className="text-sm text-neutral-500">{users.length} account{users.length === 1 ? "" : "s"}</p></div></div><FaCheckCircle className="text-green-600" /></div>
        {loading ? <div className="p-8 text-sm text-neutral-500">Loading accounts...</div> : sortedUsers.length === 0 ? <div className="p-8 text-sm text-neutral-500">No accounts found.</div> : <div className="overflow-x-auto"><table className="min-w-full divide-y divide-neutral-200 text-left text-sm"><thead className="bg-neutral-50 text-xs uppercase tracking-wide text-neutral-500"><tr><th className="px-5 py-3">Account</th><th className="px-5 py-3">Role</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">First login</th><th className="px-5 py-3">Created</th><th className="px-5 py-3">Actions</th></tr></thead><tbody className="divide-y divide-neutral-100">{sortedUsers.map((user) => { const isCurrent = String(user._id) === String(profile._id); return <tr key={user._id} className="align-top"><td className="px-5 py-4"><p className="font-semibold text-primary">{user.name}</p><p className="mt-1 text-neutral-500">{user.email}</p></td><td className="px-5 py-4 text-neutral-700">{roleLabels[user.role] || user.role}</td><td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${user.isActive ? "bg-green-50 text-green-700" : "bg-neutral-100 text-neutral-500"}`}>{user.isActive ? "Active" : "Inactive"}</span></td><td className="px-5 py-4 text-neutral-600">{user.mustChangePassword ? "Required" : "Complete"}</td><td className="px-5 py-4 text-neutral-600">{formatDate(user.createdAt)}</td><td className="px-5 py-4"><div className="flex flex-wrap gap-2">{!isCurrent && <><button type="button" onClick={() => updateRole(user)} className="rounded-md border border-neutral-200 px-2.5 py-1.5 text-xs font-semibold text-primary hover:bg-neutral-50">Role</button><button type="button" onClick={() => toggleActive(user)} className="rounded-md border border-neutral-200 px-2.5 py-1.5 text-xs font-semibold text-primary hover:bg-neutral-50">{user.isActive ? "Deactivate" : "Activate"}</button><button type="button" onClick={() => deleteAccount(user)} className="inline-flex items-center gap-1 rounded-md border border-red-200 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"><FaTrash /> Delete</button></>}</div></td></tr>; })}</tbody></table></div>}
      </section>
    </div>
  );
};

export default UserManagementPage;
