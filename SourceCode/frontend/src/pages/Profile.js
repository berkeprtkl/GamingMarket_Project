import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Container,
  Paper,
  Typography,
  Grid,
  TextField,
  Button,
  Alert,
  Stack,
  Chip,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import LogoutIcon from "@mui/icons-material/Logout";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import PasswordField from "../components/PasswordField";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import {
  isValidEmail,
  isValidTrPhone,
  normalizePhoneDigits,
  translateApiError,
} from "../utils/errorMessages";

export default function Profile() {
  const { user, isAuthenticated, updateProfile, logout } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    city: "",
    district: "",
    addressLine: "",
    newPassword: "",
    confirmNewPassword: "",
  });

  const [touched, setTouched] = useState({ email: false, phone: false });
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [modalError, setModalError] = useState("");
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) {
      setForm({
        fullName: user.fullName || "",
        email: user.email || "",
        phone: user.phone || "",
        city: user.city || "",
        district: user.district || "",
        addressLine: user.addressLine || "",
        newPassword: "",
        confirmNewPassword: "",
      });
    }
  }, [user]);

  if (!isAuthenticated) {
    return (
      <Container maxWidth="sm" sx={{ py: 8 }}>
        <Paper sx={{ p: 4, textAlign: "center", borderRadius: 3 }}>
          <Typography variant="h6" fontWeight={700} mb={2}>
            {t("auth.loginRequired")}
          </Typography>
          <Button component={Link} to="/login" variant="contained">
            {t("auth.signIn")}
          </Button>
        </Paper>
      </Container>
    );
  }

  const emailInvalid = touched.email && !isValidEmail(form.email);
  const phoneInvalid = touched.phone && !isValidTrPhone(form.phone, true);

  const handleRequestSave = (e) => {
    e.preventDefault();
    setSuccess("");
    setError("");
    setTouched({ email: true, phone: true });

    if (!isValidEmail(form.email)) {
      setError(t("errors.INVALID_EMAIL"));
      return;
    }
    if (!isValidTrPhone(form.phone, true)) {
      setError(t("errors.INVALID_PHONE"));
      return;
    }
    if (form.newPassword) {
      if (form.newPassword.length < 6) {
        setError(t("errors.PASSWORD_TOO_SHORT"));
        return;
      }
      if (form.newPassword !== form.confirmNewPassword) {
        setError(t("errors.PASSWORD_MISMATCH"));
        return;
      }
    }

    setCurrentPassword("");
    setModalError("");
    setConfirmOpen(true);
  };

  const handleConfirmSave = async (e) => {
    e.preventDefault();
    if (!currentPassword) {
      setModalError(t("errors.CURRENT_PASSWORD_REQUIRED"));
      return;
    }

    setSaving(true);
    setModalError("");
    try {
      await updateProfile({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: normalizePhoneDigits(form.phone),
        city: form.city.trim(),
        district: form.district.trim(),
        addressLine: form.addressLine.trim(),
        currentPassword,
        newPassword: form.newPassword || null,
        confirmNewPassword: form.confirmNewPassword || null,
      });
      setConfirmOpen(false);
      setCurrentPassword("");
      setForm((p) => ({ ...p, newPassword: "", confirmNewPassword: "" }));
      setSuccess(t("auth.profileSaved"));
    } catch (err) {
      setModalError(translateApiError(err, t));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: 5 }}>
      <Paper
        sx={(theme) => ({
          p: { xs: 3, md: 4 },
          borderRadius: 4,
          border: `1px solid ${theme.palette.divider}`,
        })}
      >
        <Stack
          direction={{ xs: "column", sm: "row" }}
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", sm: "center" }}
          spacing={2}
          mb={3}
        >
          <div>
            <Typography variant="h4" fontWeight={800}>
              {t("auth.profileTitle")}
            </Typography>
            <Stack direction="row" spacing={1} alignItems="center" mt={0.5}>
              <Typography variant="body2" color="text.secondary">
                {user.email}
              </Typography>
              <Chip label={user.role} size="small" color="secondary" variant="outlined" />
            </Stack>
          </div>

          <Stack direction="row" spacing={1} flexWrap="wrap">
            <Button component={Link} to="/orders" variant="outlined">
              {t("orders.historyTitle")}
            </Button>
            <Button
              component={Link}
              to="/wishlist"
              variant="outlined"
              startIcon={<FavoriteBorderIcon />}
            >
              {t("auth.wishlist")}
            </Button>
            <Button
              color="error"
              variant="outlined"
              startIcon={<LogoutIcon />}
              onClick={() => {
                logout();
                navigate("/");
              }}
            >
              {t("auth.logout")}
            </Button>
          </Stack>
        </Stack>

        <Divider sx={{ mb: 3 }} />

        {success && (
          <Alert severity="success" sx={{ mb: 2 }}>
            {success}
          </Alert>
        )}
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <form onSubmit={handleRequestSave}>
          <Grid container spacing={2.5}>
            <Grid item xs={12} sm={6}>
              <TextField
                label={t("auth.fullName")}
                fullWidth
                required
                value={form.fullName}
                onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label={t("auth.email")}
                type="email"
                fullWidth
                required
                value={form.email}
                onBlur={() => setTouched((p) => ({ ...p, email: true }))}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                error={emailInvalid}
                helperText={emailInvalid ? t("errors.INVALID_EMAIL") : ""}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label={`${t("auth.phone")} (05XXXXXXXXX)`}
                fullWidth
                value={form.phone}
                onBlur={() => setTouched((p) => ({ ...p, phone: true }))}
                onChange={(e) =>
                  setForm((p) => ({ ...p, phone: normalizePhoneDigits(e.target.value) }))
                }
                inputProps={{ inputMode: "numeric", maxLength: 11 }}
                error={phoneInvalid}
                helperText={phoneInvalid ? t("errors.INVALID_PHONE") : ""}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label={t("auth.city")}
                fullWidth
                value={form.city}
                onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label={t("auth.district")}
                fullWidth
                value={form.district}
                onChange={(e) => setForm((p) => ({ ...p, district: e.target.value }))}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                label={t("auth.addressLine")}
                fullWidth
                multiline
                minRows={2}
                value={form.addressLine}
                onChange={(e) => setForm((p) => ({ ...p, addressLine: e.target.value }))}
              />
            </Grid>

            <Grid item xs={12}>
              <Divider sx={{ my: 1 }} />
              <Stack direction="row" spacing={1} alignItems="center" mt={1.5} mb={0.5}>
                <LockOutlinedIcon fontSize="small" color="primary" />
                <Typography variant="subtitle1" fontWeight={800}>
                  {t("profileSecurity.changePasswordTitle")}
                </Typography>
              </Stack>
            </Grid>

            <Grid item xs={12} sm={6}>
              <PasswordField
                label={t("profileSecurity.newPassword")}
                fullWidth
                value={form.newPassword}
                onChange={(e) => setForm((p) => ({ ...p, newPassword: e.target.value }))}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <PasswordField
                label={t("profileSecurity.confirmNewPassword")}
                fullWidth
                value={form.confirmNewPassword}
                onChange={(e) => setForm((p) => ({ ...p, confirmNewPassword: e.target.value }))}
                error={
                  Boolean(form.confirmNewPassword) &&
                  form.newPassword !== form.confirmNewPassword
                }
                helperText={
                  Boolean(form.confirmNewPassword) &&
                  form.newPassword !== form.confirmNewPassword
                    ? t("errors.PASSWORD_MISMATCH")
                    : ""
                }
              />
            </Grid>

            <Grid item xs={12}>
              <Button type="submit" variant="contained" size="large">
                {t("auth.saveProfile")}
              </Button>
            </Grid>
          </Grid>
        </form>
      </Paper>

      {/* Current Password Confirmation Modal */}
      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)} maxWidth="xs" fullWidth>
        <form onSubmit={handleConfirmSave}>
          <DialogTitle fontWeight={800}>{t("profileSecurity.confirmModalTitle")}</DialogTitle>
          <DialogContent>
            <Typography variant="body2" color="text.secondary" mb={2}>
              {t("profileSecurity.confirmModalDesc")}
            </Typography>
            {modalError && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {modalError}
              </Alert>
            )}
            <PasswordField
              label={t("profileSecurity.currentPassword")}
              fullWidth
              required
              autoFocus
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setConfirmOpen(false)}>{t("profileSecurity.cancelBtn")}</Button>
            <Button type="submit" variant="contained" disabled={saving}>
              {saving ? t("common.loading") : t("profileSecurity.confirmBtn")}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Container>
  );
}
