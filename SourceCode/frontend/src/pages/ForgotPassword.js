import React, { useState } from "react";
import { Link } from "react-router-dom";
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
import LockResetIcon from "@mui/icons-material/LockReset";
import MarkEmailReadOutlinedIcon from "@mui/icons-material/MarkEmailReadOutlined";
import { forgotPasswordApi } from "../services/authService";
import { useLanguage } from "../context/LanguageContext";
import { isValidEmail, translateApiError } from "../utils/errorMessages";

export default function ForgotPassword() {
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!isValidEmail(email)) {
      setError(t("errors.INVALID_EMAIL"));
      return;
    }
    setSubmitting(true);
    try {
      await forgotPasswordApi(email.trim());
      setSent(true);
    } catch (err) {
      setError(translateApiError(err, t));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container maxWidth="xs" sx={{ py: 8 }}>
      <Paper
        sx={(theme) => ({
          p: 4,
          borderRadius: 4,
          border: `1px solid ${theme.palette.divider}`,
        })}
      >
        {sent ? (
          <Stack alignItems="center" spacing={2} textAlign="center">
            <MarkEmailReadOutlinedIcon color="secondary" sx={{ fontSize: 54 }} />
            <Typography variant="h5" fontWeight={800}>
              {t("auth.forgotSentTitle")}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
              {t("auth.forgotSentBody")}
            </Typography>
            <Button
              component={Link}
              to="/login"
              variant="contained"
              fullWidth
              size="large"
              sx={{ mt: 1 }}
            >
              {t("auth.backToLogin")}
            </Button>
          </Stack>
        ) : (
          <>
            <Stack alignItems="center" spacing={1} mb={3} textAlign="center">
              <LockResetIcon color="primary" sx={{ fontSize: 44 }} />
              <Typography variant="h5" fontWeight={800}>
                {t("auth.forgotTitle")}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {t("auth.forgotSubtitle")}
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
                  label={t("auth.email")}
                  type="email"
                  fullWidth
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  fullWidth
                  disabled={submitting}
                  sx={{ py: 1.3 }}
                >
                  {t("auth.sendResetLink")}
                </Button>
              </Stack>
            </Box>

            <Typography variant="body2" textAlign="center" mt={3}>
              <MuiLink component={Link} to="/login" fontWeight={700} underline="hover">
                ← {t("auth.backToLogin")}
              </MuiLink>
            </Typography>
          </>
        )}
      </Paper>
    </Container>
  );
}
