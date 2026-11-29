import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Box,
  Alert,
  Stack,
  Link as MuiLink,
} from "@mui/material";
import SportsEsportsIcon from "@mui/icons-material/SportsEsports";
import PasswordField from "../components/PasswordField";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import {
  isValidEmail,
  isValidTrPhone,
  normalizePhoneDigits,
  translateApiError,
} from "../utils/errorMessages";

export default function Register() {
  const { register } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [touched, setTouched] = useState({ email: false, phone: false });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const emailInvalid = touched.email && !isValidEmail(email);
  const phoneInvalid = touched.phone && !isValidTrPhone(phone, true);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setTouched({ email: true, phone: true });

    if (fullName.trim().length < 2) {
      setError(t("errors.FULL_NAME_TOO_SHORT"));
      return;
    }
    if (!isValidEmail(email)) {
      setError(t("errors.INVALID_EMAIL"));
      return;
    }
    if (!isValidTrPhone(phone, true)) {
      setError(t("errors.INVALID_PHONE"));
      return;
    }
    if (password.length < 6) {
      setError(t("errors.PASSWORD_TOO_SHORT"));
      return;
    }
    if (password !== confirmPassword) {
      setError(t("errors.REGISTER_PASSWORD_MISMATCH"));
      return;
    }

    setSubmitting(true);
    try {
      await register(fullName.trim(), email.trim(), normalizePhoneDigits(phone), password);
      navigate("/");
    } catch (err) {
      setError(translateApiError(err, t));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container maxWidth="xs" sx={{ py: 7 }}>
      <Paper
        sx={(theme) => ({
          p: 4,
          borderRadius: 4,
          border: `1px solid ${theme.palette.divider}`,
        })}
      >
        <Stack alignItems="center" spacing={1} mb={3}>
          <SportsEsportsIcon color="primary" sx={{ fontSize: 42 }} />
          <Typography variant="h5" fontWeight={800}>
            {t("auth.registerTitle")}
          </Typography>
          <Typography variant="body2" color="text.secondary" textAlign="center">
            {t("auth.registerSubtitle")}
          </Typography>
        </Stack>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit}>
          <Stack spacing={2}>
            <TextField
              label={t("auth.fullName")}
              fullWidth
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
            <TextField
              label={t("auth.email")}
              type="email"
              fullWidth
              required
              value={email}
              onBlur={() => setTouched((p) => ({ ...p, email: true }))}
              onChange={(e) => setEmail(e.target.value)}
              error={emailInvalid}
              helperText={emailInvalid ? t("errors.INVALID_EMAIL") : ""}
            />
            <TextField
              label={`${t("auth.phone")} (05XXXXXXXXX)`}
              fullWidth
              value={phone}
              onBlur={() => setTouched((p) => ({ ...p, phone: true }))}
              onChange={(e) => setPhone(normalizePhoneDigits(e.target.value))}
              inputProps={{ inputMode: "numeric", maxLength: 11 }}
              error={phoneInvalid}
              helperText={phoneInvalid ? t("errors.INVALID_PHONE") : ""}
            />
            <PasswordField
              label={t("auth.password")}
              fullWidth
              required
              inputProps={{ minLength: 6 }}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <PasswordField
              label={t("auth.confirmPassword")}
              fullWidth
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              error={Boolean(confirmPassword) && password !== confirmPassword}
              helperText={
                Boolean(confirmPassword) && password !== confirmPassword
                  ? t("errors.REGISTER_PASSWORD_MISMATCH")
                  : ""
              }
            />

            <Button
              type="submit"
              variant="contained"
              size="large"
              fullWidth
              disabled={submitting}
              sx={{ py: 1.3 }}
            >
              {t("auth.signUp")}
            </Button>
          </Stack>
        </Box>

        <Typography variant="body2" color="text.secondary" textAlign="center" mt={3}>
          {t("auth.hasAccount")}{" "}
          <MuiLink component={Link} to="/login" fontWeight={700} underline="hover">
            {t("auth.signIn")}
          </MuiLink>
        </Typography>
      </Paper>
    </Container>
  );
}
