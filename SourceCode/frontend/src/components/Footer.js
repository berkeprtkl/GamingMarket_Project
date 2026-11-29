import React from "react";
import { Link } from "react-router-dom";
import {
  Box,
  Container,
  Grid,
  Typography,
  Stack,
  Divider,
  Link as MuiLink,
} from "@mui/material";
import SportsEsportsIcon from "@mui/icons-material/SportsEsports";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import ReplayOutlinedIcon from "@mui/icons-material/ReplayOutlined";
import { useLanguage } from "../context/LanguageContext";

export default function Footer() {
  const { t } = useLanguage();

  return (
    <Box
      component="footer"
      sx={(theme) => ({
        mt: "auto",
        pt: 6,
        pb: 4,
        borderTop: `1px solid ${theme.palette.divider}`,
        backgroundColor:
          theme.palette.mode === "dark" ? "#060911" : "#f1f5f9",
      })}
    >
      <Container maxWidth="lg">
        <Grid container spacing={4}>
          {/* Brand */}
          <Grid item xs={12} md={4}>
            <Stack direction="row" alignItems="center" spacing={1} mb={1.5}>
              <SportsEsportsIcon color="primary" sx={{ fontSize: 30 }} />
              <Typography variant="h6" fontWeight={800}>
                GamingMarket
              </Typography>
            </Stack>
            <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 320, lineHeight: 1.7 }}>
              {t("footer.tagline")}
            </Typography>
          </Grid>

          {/* Categories */}
          <Grid item xs={6} sm={4} md={2.5}>
            <Typography variant="subtitle2" fontWeight={800} mb={1.5}>
              {t("footer.categories")}
            </Typography>
            <Stack spacing={1}>
              {[
                { label: t("nav.desktop"), to: "/category/desktop" },
                { label: t("nav.laptop"), to: "/category/laptop" },
                { label: t("nav.peripherals"), to: "/category/peripherals" },
                { label: t("nav.components"), to: "/category/components" },
              ].map((item) => (
                <MuiLink
                  key={item.to}
                  component={Link}
                  to={item.to}
                  underline="hover"
                  color="text.secondary"
                  variant="body2"
                  sx={{ "&:hover": { color: "primary.main" } }}
                >
                  {item.label}
                </MuiLink>
              ))}
            </Stack>
          </Grid>

          {/* Support */}
          <Grid item xs={6} sm={4} md={2.5}>
            <Typography variant="subtitle2" fontWeight={800} mb={1.5}>
              {t("footer.supportTitle")}
            </Typography>
            <Stack spacing={1}>
              <MuiLink
                component={Link}
                to="/help"
                underline="hover"
                color="text.secondary"
                variant="body2"
                sx={{ "&:hover": { color: "primary.main" } }}
              >
                {t("footer.helpCenter")}
              </MuiLink>
              <MuiLink
                component={Link}
                to="/support"
                underline="hover"
                color="text.secondary"
                variant="body2"
                sx={{ "&:hover": { color: "primary.main" } }}
              >
                {t("footer.contactSupport")}
              </MuiLink>
              <MuiLink
                component={Link}
                to="/orders"
                underline="hover"
                color="text.secondary"
                variant="body2"
                sx={{ "&:hover": { color: "primary.main" } }}
              >
                {t("orders.title")}
              </MuiLink>
              <MuiLink
                component={Link}
                to="/cart"
                underline="hover"
                color="text.secondary"
                variant="body2"
                sx={{ "&:hover": { color: "primary.main" } }}
              >
                {t("nav.cart")}
              </MuiLink>
            </Stack>
          </Grid>

          {/* Trust Signals */}
          <Grid item xs={12} sm={4} md={3}>
            <Typography variant="subtitle2" fontWeight={800} mb={1.5}>
              {t("footer.trustTitle")}
            </Typography>
            <Stack spacing={1.2}>
              <Stack direction="row" spacing={1} alignItems="center">
                <LocalShippingOutlinedIcon fontSize="small" color="secondary" />
                <Typography variant="body2" color="text.secondary">
                  {t("footer.trust1")}
                </Typography>
              </Stack>
              <Stack direction="row" spacing={1} alignItems="center">
                <VerifiedUserOutlinedIcon fontSize="small" color="secondary" />
                <Typography variant="body2" color="text.secondary">
                  {t("footer.trust2")}
                </Typography>
              </Stack>
              <Stack direction="row" spacing={1} alignItems="center">
                <ReplayOutlinedIcon fontSize="small" color="secondary" />
                <Typography variant="body2" color="text.secondary">
                  {t("footer.trust3")}
                </Typography>
              </Stack>
            </Stack>
          </Grid>
        </Grid>

        <Divider sx={{ my: 3 }} />

        <Typography variant="caption" color="text.secondary" display="block" textAlign="center">
          © {new Date().getFullYear()} GamingMarket. {t("footer.rights")}
        </Typography>
      </Container>
    </Box>
  );
}
