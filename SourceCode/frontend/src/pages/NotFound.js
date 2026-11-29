import React from "react";
import { Link } from "react-router-dom";
import { Container, Typography, Button, Paper, Box } from "@mui/material";
import SportsEsportsIcon from "@mui/icons-material/SportsEsports";
import { useLanguage } from "../context/LanguageContext";

export default function NotFound() {
  const { t } = useLanguage();

  return (
    <Container maxWidth="sm" sx={{ py: 10 }}>
      <Paper
        sx={(theme) => ({
          p: 5,
          textAlign: "center",
          borderRadius: 4,
          border: `1px solid ${theme.palette.divider}`,
        })}
      >
        <Box sx={{ mb: 2 }}>
          <SportsEsportsIcon color="primary" sx={{ fontSize: 56 }} />
        </Box>
        <Typography
          variant="h2"
          fontWeight={900}
          sx={{
            background: "linear-gradient(135deg, #7c3aed 0%, #06b6d4 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            mb: 1,
          }}
        >
          404
        </Typography>
        <Typography variant="h5" fontWeight={700} gutterBottom>
          {t("notFound.title")}
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 4 }}>
          {t("notFound.subtitle")}
        </Typography>
        <Button component={Link} to="/" variant="contained" size="large">
          {t("notFound.backHome")}
        </Button>
      </Paper>
    </Container>
  );
}
