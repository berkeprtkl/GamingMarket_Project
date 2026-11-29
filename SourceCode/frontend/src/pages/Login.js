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
import { isValidEmail, translateApiError } from "../utils/errorMessages";

export default function Login() {
  const { login } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
      await login(email.trim(), password);
      navigate("/");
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
        <Stack alignItems="center" spacing={1} mb={3}>
          <SportsEsportsIcon color="primary" sx={{ fontSize: 42 }} />
          <Typography variant="h5" fontWeight={800}>
            {t("auth.loginTitle")}
          </Typography>
          <Typography variant="body2" color="text.secondary" textAlign="center">
            {t("auth.loginSubtitle")}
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
            <PasswordField
              label={t("auth.password")}
              fullWidth
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <Box sx={{ textAlign: "right" }}>
              <MuiLink
                component={Link}
                to="/forgot-password"
                variant="body2"
                underline="hover"
                color="secondary.main"
                fontWeight={600}
              >
                {t("auth.forgotPasswordLink")}
              </MuiLink>
            </Box>

            <Button
              type="submit"
              variant="contained"
              size="large"
              fullWidth
              disabled={submitting}
              sx={{ py: 1.3 }}
            >
              {t("auth.signIn")}
            </Button>
          </Stack>
        </Box>

        <Typography variant="body2" color="text.secondary" textAlign="center" mt={3}>
          {t("auth.noAccount")}{" "}
          <MuiLink component={Link} to="/register" fontWeight={700} underline="hover">
            {t("auth.signUp")}
          </MuiLink>
        </Typography>
      </Paper>
    </Container>
  );
}
