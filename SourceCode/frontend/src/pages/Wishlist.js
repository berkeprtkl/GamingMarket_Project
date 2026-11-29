import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Container, Typography, Grid, Paper, Button } from "@mui/material";
import ProductCard from "../components/ProductCard";
import { useAuth } from "../context/AuthContext";
import { useWishlist } from "../context/WishlistContext";
import { useCart } from "../context/CartContext";
import { useLanguage } from "../context/LanguageContext";

export default function Wishlist() {
  const { isAuthenticated } = useAuth();
  const { items } = useWishlist();
  const { addToCart } = useCart();
  const { t } = useLanguage();
  const navigate = useNavigate();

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

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" fontWeight={800} mb={3}>
        {t("wishlist.title")} ({items.length})
      </Typography>

      {items.length === 0 ? (
        <Paper sx={{ p: 5, textAlign: "center", borderRadius: 3 }}>
          <Typography color="text.secondary" mb={2.5}>
            {t("wishlist.empty")}
          </Typography>
          <Button component={Link} to="/category/all" variant="contained">
            {t("wishlist.explore")}
          </Button>
        </Paper>
      ) : (
        <Grid container spacing={2.5} alignItems="stretch">
          {items.map((p) => (
            <Grid item xs={12} sm={6} md={3} key={p.id} sx={{ display: "flex" }}>
              <ProductCard
                product={p}
                onView={(id) => navigate(`/products/${id}`)}
                onAddToCart={() => addToCart(p)}
                sx={{ flexGrow: 1 }}
              />
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  );
}
