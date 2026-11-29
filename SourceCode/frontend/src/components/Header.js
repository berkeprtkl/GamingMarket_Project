import React, { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useSearch } from "../context/SearchContext";
import { useThemeMode } from "../context/ThemeContext";
import { useLanguage } from "../context/LanguageContext";
import { useAuth } from "../context/AuthContext";
import { useWishlist } from "../context/WishlistContext";

import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  InputBase,
  IconButton,
  Badge,
  Button,
  Popover,
  Paper,
  Drawer,
  List,
  ListItemButton,
  ListItemText,
  Divider,
  Tooltip,
  Stack,
  Container,
} from "@mui/material";

import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import SupportAgentIcon from "@mui/icons-material/SupportAgent";
import MenuIcon from "@mui/icons-material/Menu";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import SportsEsportsIcon from "@mui/icons-material/SportsEsports";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import BuildOutlinedIcon from "@mui/icons-material/BuildOutlined";

const MEGA = {
  peripherals: {
    titleKey: "nav.peripherals",
    items: [
      { label: "Monitor", sub: "monitor" },
      { label: "Mouse", sub: "mouse" },
      { label: "Keyboard", sub: "keyboard" },
      { label: "Headset", sub: "headset" },
      { label: "Mouse Pad", sub: "mousepad" },
      { label: "Gamepad", sub: "gamepad" },
      { label: "Laptop Cooler", sub: "cooler" },
      { label: "Gaming Chair", sub: "chair" },
    ],
  },
  components: {
    titleKey: "nav.components",
    items: [
      { label: "Case", sub: "case" },
      { label: "CPU", sub: "cpu" },
      { label: "Motherboard", sub: "motherboard" },
      { label: "RAM", sub: "ram" },
      { label: "GPU", sub: "gpu" },
      { label: "SSD", sub: "ssd" },
      { label: "PSU", sub: "psu" },
      { label: "Cooling", sub: "cooling" },
    ],
  },
};

function MegaMenu({ anchorEl, open, onClose, onKeepOpen, categoryKey }) {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const data = MEGA[categoryKey];
  if (!data) return null;

  const handleGo = (sub) => {
    navigate(`/category/${categoryKey}?sub=${encodeURIComponent(sub)}`);
    onClose();
  };

  return (
    <Popover
      open={open}
      anchorEl={anchorEl}
      onClose={onClose}
      disableScrollLock
      sx={{ pointerEvents: "none" }}
      anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
      transformOrigin={{ vertical: "top", horizontal: "left" }}
      PaperProps={{
        onMouseEnter: onKeepOpen,
        onMouseLeave: onClose,
        sx: (theme) => ({
          pointerEvents: "auto",
          mt: 0.75,
          width: "min(760px, 92vw)",
          borderRadius: 3,
          overflow: "hidden",
          border: `1px solid ${theme.palette.divider}`,
          boxShadow: theme.shadows[12],
        }),
      }}
    >
      <Paper sx={{ p: 3 }}>
        <Typography variant="subtitle1" fontWeight={800} sx={{ mb: 2, color: "primary.main" }}>
          {t(data.titleKey)}
        </Typography>

        <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1.5 }}>
          {data.items.map((it) => (
            <Box
              key={it.sub}
              onClick={() => handleGo(it.sub)}
              sx={(theme) => ({
                p: 1.5,
                borderRadius: 2,
                cursor: "pointer",
                transition: "background-color 0.15s ease",
                "&:hover": {
                  backgroundColor:
                    theme.palette.mode === "dark"
                      ? "rgba(124, 58, 237, 0.16)"
                      : "rgba(109, 40, 217, 0.08)",
                },
              })}
            >
              <Typography fontWeight={700} variant="body1">
                {it.label}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {t("nav.viewCategory", { name: it.label })}
              </Typography>
            </Box>
          ))}
        </Box>
      </Paper>
    </Popover>
  );
}

function Header() {
  const navigate = useNavigate();
  const { cartCount } = useCart();
  const { query, setQuery } = useSearch();
  const { mode, toggleMode } = useThemeMode();
  const { lang, toggleLang, t } = useLanguage();
  const { isAuthenticated, user } = useAuth();
  const { count: wishlistCount } = useWishlist();

  const [mega, setMega] = useState({ open: false, anchorEl: null, key: null });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const closeTimerRef = useRef(null);

  const clearCloseTimer = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const openMega = (key) => (e) => {
    clearCloseTimer();
    setMega({ open: true, anchorEl: e.currentTarget, key });
  };

  const scheduleClose = () => {
    clearCloseTimer();
    closeTimerRef.current = setTimeout(() => {
      setMega({ open: false, anchorEl: null, key: null });
    }, 200);
  };

  const keepOpen = () => clearCloseTimer();

  const closeNow = () => {
    clearCloseTimer();
    setMega({ open: false, anchorEl: null, key: null });
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      navigate("/category/all");
    }
  };

  const navBtnSx = (theme) => ({
    color: theme.palette.text.primary,
    textTransform: "none",
    fontWeight: 600,
    fontSize: "0.9rem",
    borderRadius: 2,
    px: 1.5,
    "&:hover": {
      backgroundColor:
        theme.palette.mode === "dark"
          ? "rgba(124, 58, 237, 0.18)"
          : "rgba(109, 40, 217, 0.08)",
      color: theme.palette.primary.main,
    },
  });

  return (
    <>
      <AppBar
        position="sticky"
        sx={(theme) => ({
          backgroundColor:
            theme.palette.mode === "dark"
              ? "rgba(9, 13, 22, 0.88)"
              : "rgba(255, 255, 255, 0.92)",
          backdropFilter: "blur(14px)",
          borderBottom: `1px solid ${theme.palette.divider}`,
          color: theme.palette.text.primary,
        })}
      >
        <Container maxWidth="lg" disableGutters>
          <Toolbar sx={{ display: "flex", justifyContent: "space-between", gap: { xs: 1, sm: 2 }, px: 2 }}>
            {/* Left: Mobile Menu + Brand */}
            <Stack direction="row" alignItems="center" spacing={1}>
              <IconButton
                color="inherit"
                onClick={() => setDrawerOpen(true)}
                sx={{ display: { xs: "inline-flex", md: "none" } }}
                aria-label={t("nav.menu")}
              >
                <MenuIcon />
              </IconButton>

              <Stack
                direction="row"
                alignItems="center"
                spacing={1}
                component={Link}
                to="/"
                sx={{ textDecoration: "none", color: "inherit" }}
              >
                <SportsEsportsIcon color="primary" sx={{ fontSize: 30 }} />
                <Typography
                  variant="h6"
                  fontWeight={800}
                  sx={{
                    letterSpacing: "-0.02em",
                    background: "linear-gradient(135deg, #7c3aed 0%, #06b6d4 100%)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  GamingMarket
                </Typography>
              </Stack>
            </Stack>

            {/* Center: Search */}
            <Box
              component="form"
              onSubmit={handleSearchSubmit}
              sx={(theme) => ({
                display: { xs: "none", sm: "flex" },
                alignItems: "center",
                backgroundColor:
                  theme.palette.mode === "dark"
                    ? "rgba(255, 255, 255, 0.06)"
                    : "rgba(15, 23, 42, 0.05)",
                border: `1px solid ${theme.palette.divider}`,
                px: 1.75,
                py: 0.4,
                borderRadius: 2.5,
                flex: 1,
                maxWidth: 480,
                transition: "border-color 0.2s",
                "&:focus-within": {
                  borderColor: theme.palette.primary.main,
                },
              })}
            >
              <SearchIcon sx={{ mr: 1, color: "text.secondary", fontSize: 20 }} />
              <InputBase
                placeholder={t("nav.searchPlaceholder")}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                sx={{ color: "text.primary", width: "100%", fontSize: "0.92rem" }}
              />
              {query && (
                <IconButton size="small" onClick={() => setQuery("")} aria-label="Clear search">
                  <CloseIcon fontSize="small" />
                </IconButton>
              )}
            </Box>

            {/* Right: Actions */}
            <Stack direction="row" alignItems="center" spacing={{ xs: 0.5, sm: 1 }}>
              <Tooltip title={lang === "tr" ? "Switch to English" : "Türkçe'ye Geç"}>
                <Button
                  size="small"
                  variant="outlined"
                  onClick={toggleLang}
                  sx={{
                    minWidth: 44,
                    px: 1,
                    py: 0.5,
                    fontSize: "0.78rem",
                    fontWeight: 700,
                    borderColor: "divider",
                    color: "text.primary",
                  }}
                >
                  {lang.toUpperCase()}
                </Button>
              </Tooltip>

              <Tooltip title={mode === "dark" ? t("nav.lightMode") : t("nav.darkMode")}>
                <IconButton color="inherit" onClick={toggleMode} aria-label="Toggle theme">
                  {mode === "dark" ? <LightModeOutlinedIcon /> : <DarkModeOutlinedIcon />}
                </IconButton>
              </Tooltip>

              <Button
                component={Link}
                to="/help"
                color="inherit"
                startIcon={<SupportAgentIcon />}
                sx={{
                  display: { xs: "none", lg: "inline-flex" },
                  fontWeight: 600,
                }}
              >
                {t("nav.support")}
              </Button>

              <Tooltip title={t("auth.wishlist")}>
                <IconButton color="inherit" component={Link} to="/wishlist" aria-label={t("auth.wishlist")}>
                  <Badge badgeContent={wishlistCount} color="secondary">
                    <FavoriteBorderIcon />
                  </Badge>
                </IconButton>
              </Tooltip>

              {isAuthenticated ? (
                <Button
                  component={Link}
                  to="/profile"
                  color="inherit"
                  startIcon={<PersonOutlineIcon />}
                  sx={{
                    display: { xs: "none", sm: "inline-flex" },
                    fontWeight: 600,
                    maxWidth: 140,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {(() => {
                    const first = user?.fullName?.trim()?.split(/\s+/)[0];
                    if (!first) return t("auth.profile");
                    return (
                      first.charAt(0).toLocaleUpperCase("tr-TR") +
                      first.slice(1).toLocaleLowerCase("tr-TR")
                    );
                  })()}
                </Button>
              ) : (
                <Button
                  component={Link}
                  to="/login"
                  variant="contained"
                  size="small"
                  sx={{ display: { xs: "none", sm: "inline-flex" }, px: 1.75 }}
                >
                  {t("auth.signIn")}
                </Button>
              )}

              <IconButton color="inherit" component={Link} to="/cart" aria-label={t("nav.cart")}>
                <Badge badgeContent={cartCount} color="primary">
                  <ShoppingCartIcon />
                </Badge>
              </IconButton>
            </Stack>
          </Toolbar>

          {/* Mobile Search Bar */}
          <Box
            component="form"
            onSubmit={handleSearchSubmit}
            sx={(theme) => ({
              display: { xs: "flex", sm: "none" },
              alignItems: "center",
              mx: 2,
              mb: 1.5,
              px: 1.5,
              py: 0.4,
              borderRadius: 2,
              backgroundColor:
                theme.palette.mode === "dark"
                  ? "rgba(255, 255, 255, 0.06)"
                  : "rgba(15, 23, 42, 0.05)",
              border: `1px solid ${theme.palette.divider}`,
            })}
          >
            <SearchIcon sx={{ mr: 1, color: "text.secondary", fontSize: 18 }} />
            <InputBase
              placeholder={t("nav.searchPlaceholder")}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              sx={{ color: "text.primary", width: "100%", fontSize: "0.9rem" }}
            />
          </Box>
        </Container>

        {/* Desktop Category Bar */}
        <Box
          sx={(theme) => ({
            display: { xs: "none", md: "block" },
            borderTop: `1px solid ${theme.palette.divider}`,
            backgroundColor:
              theme.palette.mode === "dark"
                ? "rgba(17, 24, 39, 0.72)"
                : "rgba(248, 250, 252, 0.9)",
          })}
        >
          <Container maxWidth="lg">
            <Stack direction="row" spacing={1} py={0.75}>
              <Button component={Link} to="/category/all" sx={navBtnSx}>
                {t("nav.allCategories")}
              </Button>
              <Button component={Link} to="/category/desktop" sx={navBtnSx}>
                {t("nav.desktop")}
              </Button>
              <Button component={Link} to="/category/laptop" sx={navBtnSx}>
                {t("nav.laptop")}
              </Button>
              <Button
                component={Link}
                to="/category/peripherals"
                onMouseEnter={openMega("peripherals")}
                onMouseLeave={scheduleClose}
                sx={navBtnSx}
              >
                {t("nav.peripherals")}
              </Button>
              <Button
                component={Link}
                to="/category/components"
                onMouseEnter={openMega("components")}
                onMouseLeave={scheduleClose}
                sx={navBtnSx}
              >
                {t("nav.components")}
              </Button>
              <Button
                component={Link}
                to="/pc-builder"
                startIcon={<BuildOutlinedIcon fontSize="small" />}
                color="secondary"
                variant="outlined"
                size="small"
                sx={{ ml: "auto !important", fontWeight: 700, borderRadius: 2 }}
              >
                {t("nav.pcBuilder")}
              </Button>
            </Stack>
          </Container>
        </Box>

        <MegaMenu
          anchorEl={mega.anchorEl}
          open={mega.open}
          onClose={closeNow}
          onKeepOpen={keepOpen}
          categoryKey={mega.key}
        />
      </AppBar>

      {/* Mobile Navigation Drawer */}
      <Drawer anchor="left" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
        <Box sx={{ width: 280, p: 2 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
            <Stack direction="row" alignItems="center" spacing={1}>
              <SportsEsportsIcon color="primary" />
              <Typography variant="h6" fontWeight={800}>
                GamingMarket
              </Typography>
            </Stack>
            <IconButton onClick={() => setDrawerOpen(false)}>
              <CloseIcon />
            </IconButton>
          </Stack>
          <Divider sx={{ mb: 1 }} />
          <List>
            {[
              { label: t("nav.allCategories"), to: "/category/all" },
              { label: t("nav.desktop"), to: "/category/desktop" },
              { label: t("nav.laptop"), to: "/category/laptop" },
              { label: t("nav.peripherals"), to: "/category/peripherals" },
              { label: t("nav.components"), to: "/category/components" },
              { label: t("nav.pcBuilder"), to: "/pc-builder" },
            ].map((item) => (
              <ListItemButton
                key={item.to}
                component={Link}
                to={item.to}
                onClick={() => setDrawerOpen(false)}
                sx={{ borderRadius: 2 }}
              >
                <ListItemText primary={item.label} primaryTypographyProps={{ fontWeight: 600 }} />
              </ListItemButton>
            ))}
            <Divider sx={{ my: 1.5 }} />
            <ListItemButton
              component={Link}
              to="/help"
              onClick={() => setDrawerOpen(false)}
              sx={{ borderRadius: 2 }}
            >
              <ListItemText primary={t("nav.support")} primaryTypographyProps={{ fontWeight: 600 }} />
            </ListItemButton>
          </List>
        </Box>
      </Drawer>
    </>
  );
}

export default Header;
