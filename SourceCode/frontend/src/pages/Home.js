import React, { useEffect, useState } from "react";
import {
  Container,
  Grid,
  Typography,
  Button,
  Box,
  Paper,
  Stack,
  Chip,
  Alert,
} from "@mui/material";
import DesktopWindowsIcon from "@mui/icons-material/DesktopWindows";
import LaptopMacIcon from "@mui/icons-material/LaptopMac";
import HeadsetMicIcon from "@mui/icons-material/HeadsetMic";
import MemoryIcon from "@mui/icons-material/Memory";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import SupportAgentIcon from "@mui/icons-material/SupportAgent";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import ProductCard from "../components/ProductCard";
import { ProductGridSkeleton } from "../components/ProductCardSkeleton";
import RecommendedRow from "../components/RecommendedRow";
import { useCart } from "../context/CartContext";
import { useSearch } from "../context/SearchContext";
import { useLanguage } from "../context/LanguageContext";
import { getAllProducts, getFeaturedProducts } from "../services/productService";
import { useNavigate, Link } from "react-router-dom";

const PAGE_SIZE = 16;

function Home() {
  const { query } = useSearch();
  const { addToCart } = useCart();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [featured, setFeatured] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const loadProducts = async () => {
    setLoading(true);
    setError("");
    try {
      const [featuredData, allData] = await Promise.all([
        getFeaturedProducts(),
        getAllProducts(),
      ]);
      setFeatured(featuredData || []);
      setProducts(allData || []);
    } catch {
      setError(t("common.errorGeneric"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleView = (id) => navigate(`/products/${id}`);
  const handleAddToCart = (product) => addToCart(product);

  const q = query.trim().toLowerCase();
  const hasQuery = q.length > 0;

  const match = (p) =>
    [p.name, p.shortDescription, p.brand, p.category].some((v) =>
      String(v || "").toLowerCase().includes(q)
    );

  const filteredFeatured = hasQuery ? featured.filter(match) : featured;
  const filteredAll = hasQuery ? products.filter(match) : products;
  const visibleProducts = filteredAll.slice(0, visibleCount);
  const hasMore = visibleCount < filteredAll.length;

  const categoryCards = [
    {
      key: "desktop",
      title: t("nav.desktop"),
      desc: t("home.desktopDesc"),
      icon: <DesktopWindowsIcon sx={{ fontSize: 34 }} />,
      to: "/category/desktop",
      accent: "#7c3aed",
    },
    {
      key: "laptop",
      title: t("nav.laptop"),
      desc: t("home.laptopDesc"),
      icon: <LaptopMacIcon sx={{ fontSize: 34 }} />,
      to: "/category/laptop",
      accent: "#06b6d4",
    },
    {
      key: "peripherals",
      title: t("nav.peripherals"),
      desc: t("home.peripheralsDesc"),
      icon: <HeadsetMicIcon sx={{ fontSize: 34 }} />,
      to: "/category/peripherals",
      accent: "#ec4899",
    },
    {
      key: "components",
      title: t("nav.components"),
      desc: t("home.componentsDesc"),
      icon: <MemoryIcon sx={{ fontSize: 34 }} />,
      to: "/category/components",
      accent: "#10b981",
    },
  ];

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Hero Banner */}
      {!hasQuery && (
        <Paper
          sx={(theme) => ({
            position: "relative",
            overflow: "hidden",
            p: { xs: 3.5, md: 6 },
            mb: 5,
            borderRadius: 4,
            border: `1px solid ${theme.palette.divider}`,
            background:
              theme.palette.mode === "dark"
                ? "radial-gradient(circle at 85% 20%, rgba(124,58,237,0.32), transparent 50%), radial-gradient(circle at 15% 85%, rgba(6,182,212,0.22), transparent 45%), #111827"
                : "radial-gradient(circle at 85% 20%, rgba(124,58,237,0.14), transparent 50%), radial-gradient(circle at 15% 85%, rgba(6,182,212,0.12), transparent 45%), #ffffff",
          })}
        >
          <Box sx={{ maxWidth: 680 }}>
            <Chip
              label={t("hero.badge")}
              size="small"
              color="secondary"
              variant="outlined"
              sx={{ mb: 2, fontWeight: 700, letterSpacing: "0.06em" }}
            />
            <Typography
              variant="h3"
              sx={{
                fontSize: { xs: "2rem", md: "3rem" },
                lineHeight: 1.12,
                mb: 2,
              }}
            >
              {t("hero.title")}
            </Typography>
            <Typography
              variant="body1"
              color="text.secondary"
              sx={{ mb: 3.5, fontSize: { xs: "0.98rem", md: "1.08rem" }, lineHeight: 1.7 }}
            >
              {t("hero.subtitle")}
            </Typography>

            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} mb={4}>
              <Button
                component={Link}
                to="/category/components"
                variant="contained"
                size="large"
                endIcon={<ArrowForwardIcon />}
                sx={{ py: 1.3, px: 3 }}
              >
                {t("hero.ctaPrimary")}
              </Button>
              <Button
                component={Link}
                to="/pc-builder"
                variant="outlined"
                color="secondary"
                size="large"
                sx={{ py: 1.3, px: 3 }}
              >
                {t("nav.pcBuilder")}
              </Button>
            </Stack>

            <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 1.2, sm: 3 }}>
              <Stack direction="row" spacing={1} alignItems="center">
                <LocalShippingOutlinedIcon fontSize="small" color="secondary" />
                <Typography variant="caption" fontWeight={600} color="text.secondary">
                  {t("hero.featureShipping")}
                </Typography>
              </Stack>
              <Stack direction="row" spacing={1} alignItems="center">
                <VerifiedUserOutlinedIcon fontSize="small" color="secondary" />
                <Typography variant="caption" fontWeight={600} color="text.secondary">
                  {t("hero.featureWarranty")}
                </Typography>
              </Stack>
              <Stack direction="row" spacing={1} alignItems="center">
                <SupportAgentIcon fontSize="small" color="secondary" />
                <Typography variant="caption" fontWeight={600} color="text.secondary">
                  {t("hero.featureSupport")}
                </Typography>
              </Stack>
            </Stack>
          </Box>
        </Paper>
      )}

      {/* Shop by Category */}
      {!hasQuery && (
        <Box sx={{ mb: 5 }}>
          <Typography variant="h5" fontWeight={800} mb={2.5}>
            {t("home.shopByCategory")}
          </Typography>
          <Grid container spacing={2.5}>
            {categoryCards.map((cat) => (
              <Grid item xs={12} sm={6} md={3} key={cat.key}>
                <Paper
                  component={Link}
                  to={cat.to}
                  sx={(theme) => ({
                    display: "flex",
                    flexDirection: "column",
                    height: "100%",
                    p: 2.5,
                    borderRadius: 3,
                    textDecoration: "none",
                    color: "inherit",
                    border: `1px solid ${theme.palette.divider}`,
                    transition: "transform 0.2s, border-color 0.2s, box-shadow 0.2s",
                    "&:hover": {
                      transform: "translateY(-4px)",
                      borderColor: cat.accent,
                      boxShadow: `0 10px 24px -8px ${cat.accent}55`,
                    },
                  })}
                >
                  <Box
                    sx={{
                      width: 52,
                      height: 52,
                      borderRadius: 2.5,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      mb: 2,
                      color: cat.accent,
                      backgroundColor: `${cat.accent}1a`,
                    }}
                  >
                    {cat.icon}
                  </Box>
                  <Typography variant="subtitle1" fontWeight={800} gutterBottom>
                    {cat.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5, flexGrow: 1 }}>
                    {cat.desc}
                  </Typography>
                  <Typography
                    variant="caption"
                    fontWeight={700}
                    sx={{ color: cat.accent, display: "inline-flex", alignItems: "center", gap: 0.5 }}
                  >
                    {t("home.explore")} →
                  </Typography>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      {/* Error State */}
      {error && (
        <Alert
          severity="error"
          sx={{ mb: 3 }}
          action={
            <Button color="inherit" size="small" onClick={loadProducts}>
              {t("common.retry")}
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {/* Featured Products */}
      {!hasQuery && !loading && filteredFeatured.length > 0 && (
        <RecommendedRow
          title={t("home.recommended")}
          products={filteredFeatured}
          onAddToCart={handleAddToCart}
          onViewProduct={(p) => handleView(p.id)}
        />
      )}

      {/* All Products / Search Results */}
      <Typography variant="h5" fontWeight={800} mb={2.5} mt={hasQuery ? 0 : 5}>
        {hasQuery ? `${t("home.searchResults")}: "${query}"` : t("home.allProducts")}
      </Typography>

      {loading ? (
        <ProductGridSkeleton count={8} />
      ) : hasQuery && filteredAll.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: "center", borderRadius: 3 }}>
          <Typography color="text.secondary">
            "{query}" {t("home.noResults")}
          </Typography>
        </Paper>
      ) : (
        <>
          <Grid container spacing={2.5} alignItems="stretch">
            {visibleProducts.map((p) => (
              <Grid item xs={12} sm={6} md={3} key={p.id} sx={{ display: "flex" }}>
                <ProductCard
                  product={p}
                  onView={handleView}
                  onAddToCart={handleAddToCart}
                  sx={{ flexGrow: 1 }}
                />
              </Grid>
            ))}
          </Grid>

          {hasMore && (
            <Box sx={{ textAlign: "center", mt: 4 }}>
              <Button
                variant="outlined"
                size="large"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
              >
                {t("home.showMore")}
              </Button>
            </Box>
          )}
        </>
      )}
    </Container>
  );
}

export default Home;
