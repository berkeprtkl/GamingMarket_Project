import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Alert,
  Stack,
  Chip,
  InputAdornment,
} from "@mui/material";
import SecurityIcon from "@mui/icons-material/Security";
import VpnKeyOutlinedIcon from "@mui/icons-material/VpnKeyOutlined";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import PasswordField from "../components/PasswordField";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { translateApiError } from "../utils/errorMessages";

export default function AdminLogin() {
  const { adminLogin, isAuthenticated, user } = useAuth();
  const { lang, t } = useLanguage();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [accessKey, setAccessKey] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isTr = lang === "tr";

  useEffect(() => {
    if (isAuthenticated && user?.role?.toUpperCase() === "ADMIN") {
      navigate("/admin", { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await adminLogin(email.trim(), password, accessKey);
      navigate("/admin", { replace: true });
    } catch (err) {
      setError(translateApiError(err, t));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        p: 2,
        background:
          "radial-gradient(circle at 20% 20%, rgba(124,58,237,0.22), transparent 45%), radial-gradient(circle at 80% 80%, rgba(6,182,212,0.18), transparent 45%), #060911",
      }}
    >
      <Paper
        sx={{
          width: "100%",
          maxWidth: 440,
          p: { xs: 3, sm: 4.5 },
          borderRadius: 4,
          bgcolor: "rgba(17, 24, 39, 0.92)",
          color: "#f8fafc",
          border: "1px solid rgba(148, 163, 184, 0.18)",
          boxShadow: "0 24px 60px rgba(0, 0, 0, 0.55)",
        }}
      >
        <Stack alignItems="center" spacing={1.2} mb={3.5} textAlign="center">
          <Box
            sx={{
              width: 58,
              height: 58,
              borderRadius: 3,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "linear-gradient(135deg, #7c3aed 0%, #06b6d4 100%)",
              boxShadow: "0 10px 25px rgba(124, 58, 237, 0.4)",
            }}
          >
            <SecurityIcon sx={{ fontSize: 32, color: "#fff" }} />
          </Box>
          <Chip
            label="RESTRICTED ACCESS"
            size="small"
            color="secondary"
            variant="outlined"
            sx={{ fontWeight: 800, letterSpacing: "0.08em", fontSize: "0.68rem" }}
          />
          <Typography variant="h5" fontWeight={800}>
            {isTr ? "GamingMarket Yönetim Portalı" : "GamingMarket Admin Portal"}
          </Typography>
          <Typography variant="body2" sx={{ color: "#94a3b8" }}>
            {isTr
              ? "Yalnızca yetkili yöneticiler için 3 aşamalı güvenli giriş"
              : "3-factor restricted sign-in for authorized administrators only"}
          </Typography>
        </Stack>

        {error && (
          <Alert severity="error" sx={{ mb: 2.5 }}>
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit}>
          <Stack spacing={2.2}>
            <TextField
              label={isTr ? "Yönetici E-posta" : "Admin Email"}
              type="email"
              fullWidth
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <EmailOutlinedIcon fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />

            <PasswordField
              label={isTr ? "Yönetici Şifresi" : "Admin Password"}
              fullWidth
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LockOutlinedIcon fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />

            <PasswordField
              label={isTr ? "Yönetici Güvenlik Anahtarı (Access Key)" : "Admin Security Key"}
              fullWidth
              required
              placeholder="GM-ADMIN-XXXX"
              value={accessKey}
              onChange={(e) => setAccessKey(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <VpnKeyOutlinedIcon fontSize="small" color="secondary" />
                  </InputAdornment>
                ),
              }}
            />

            <Button
              type="submit"
              variant="contained"
              size="large"
              fullWidth
              disabled={submitting}
              sx={{
                py: 1.4,
                mt: 1,
                fontWeight: 700,
                background: "linear-gradient(135deg, #7c3aed 0%, #06b6d4 100%)",
              }}
            >
              {submitting
                ? isTr
                  ? "Doğrulanıyor..."
                  : "Verifying..."
                : isTr
                ? "Yönetim Paneline Gir"
                : "Enter Admin Console"}
            </Button>
          </Stack>
        </Box>
      </Paper>
    </Box>
  );
}
