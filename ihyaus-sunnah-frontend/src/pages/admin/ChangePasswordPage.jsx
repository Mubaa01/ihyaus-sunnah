import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { currentUserAPI } from "../../services/api";

const ChangePasswordPage = () => {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    if (newPassword !== confirmPassword) return setError("The new passwords do not match.");
    setSaving(true);
    try {
      await currentUserAPI.changePassword({ oldPassword, newPassword });
      navigate("/admin", { replace: true });
    } catch (requestError) {
      setError(requestError.message || "Unable to change password.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="login-background flex min-h-screen items-center justify-center px-4 py-10">
      <div className="login-card w-full max-w-md">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand-400">Account security</p>
        <h1 className="mt-3 text-3xl font-heading font-bold text-primary">Change your password</h1>
        <p className="mt-2 text-sm text-neutral-500">Your temporary password must be replaced before you can access the admin console.</p>
        <form className="mt-8 space-y-5" onSubmit={submit}>
          {error && <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{error}</p>}
          <label className="block text-sm font-semibold text-neutral-700">Current password<input className="login-field mt-2" type="password" autoComplete="current-password" value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} required /></label>
          <label className="block text-sm font-semibold text-neutral-700">New password<input className="login-field mt-2" type="password" autoComplete="new-password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} minLength={12} required /></label>
          <label className="block text-sm font-semibold text-neutral-700">Confirm new password<input className="login-field mt-2" type="password" autoComplete="new-password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} minLength={12} required /></label>
          <p className="text-xs text-neutral-500">Use at least 12 characters with uppercase, lowercase, a number, and a special character.</p>
          <button className="btn-primary w-full py-3 font-semibold disabled:opacity-60" disabled={saving}>{saving ? "Updating..." : "Update password"}</button>
        </form>
      </div>
    </div>
  );
};

export default ChangePasswordPage;
