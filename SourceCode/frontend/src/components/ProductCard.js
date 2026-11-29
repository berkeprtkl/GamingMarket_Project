import React from "react";
import {
  Card,
  CardActionArea,
  CardContent,
  Box,
  Typography,
  IconButton,
  Chip,
  Tooltip,
} from "@mui/material";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import FavoriteIcon from "@mui/icons-material/Favorite";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import { useLanguage } from "../context/LanguageContext";
import { useWishlist } from "../context/WishlistContext";

function formatPrice(price) {
  const n = Number(price) || 0;
  return n.toLocaleString("tr-TR", { minimumFractionDigits: 0 }) + " ₺";
}

export default function ProductCard({ product, onView, onAddToCart, sx }) {
  const { t } = useLanguage();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const {
    id,
    name = "Product",
    shortDescription = "",
    price = 0,
    imageUrl,
    brand,
    stock,
    featured,
  } = product || {};

  const liked = id ? isInWishlist(id) : false;

  const getFirstImage = () => {
    if (!imageUrl) return "/images/placeholder.png";
    let images = [];
    if (Array.isArray(imageUrl)) {
      images = imageUrl;
    } else if (typeof imageUrl === "string") {
      images = imageUrl.split(",").map((s) => s.trim());
    }
    return images.filter(Boolean)[0] || "/images/placeholder.png";
  };

  const firstImage = getFirstImage();
  const hasStockInfo = typeof stock === "number";
  const isOutOfStock = hasStockInfo && stock <= 0;
  const isLowStock = hasStockInfo && stock > 0 && stock <= 5;

  return (
    <Card
      sx={(theme) => ({
        height: "100%",
        display: "flex",
        flexDirection: "column",
        borderRadius: 3,
        border: `1px solid ${theme.palette.divider}`,
        backgroundColor: theme.palette.background.paper,
        boxShadow:
          theme.palette.mode === "dark"
            ? "0 4px 20px rgba(0, 0, 0, 0.25)"
            : "0 2px 10px rgba(15, 23, 42, 0.05)",
        overflow: "hidden",
        transition: "transform 0.22s ease, box-shadow 0.22s ease, border-color 0.22s ease",
        "&:hover": {
          transform: "translateY(-4px)",
          borderColor: theme.palette.primary.main,
          boxShadow:
            theme.palette.mode === "dark"
              ? "0 12px 28px -6px rgba(124, 58, 237, 0.28)"
              : "0 12px 24px -6px rgba(109, 40, 217, 0.16)",
        },
        ...sx,
      })}
    >
      <CardActionArea
        onClick={() => onView && onView(id)}
        sx={{
          flexGrow: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "stretch",
        }}
      >
        {/* Image Area */}
        <Box
          sx={{
            position: "relative",
            width: "100%",
            height: 215,
            backgroundColor: "#ffffff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
            borderBottom: (theme) => `1px solid ${theme.palette.divider}`,
          }}
        >
          {/* Badges */}
          <Box
            sx={{
              position: "absolute",
              top: 10,
              left: 10,
              right: 10,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              zIndex: 1,
              pointerEvents: "none",
            }}
          >
            <Box>
              {featured && (
                <Chip
                  label={t("product.featured")}
                  size="small"
                  color="primary"
                  sx={{ fontWeight: 700, fontSize: "0.7rem", height: 22 }}
                />
              )}
            </Box>

            {isOutOfStock ? (
              <Chip
                label={t("product.outOfStock")}
                size="small"
                color="error"
                sx={{ fontWeight: 700, fontSize: "0.7rem", height: 22 }}
              />
            ) : isLowStock ? (
              <Chip
                label={t("product.lowStock", { count: stock })}
                size="small"
                color="warning"
                sx={{ fontWeight: 700, fontSize: "0.7rem", height: 22 }}
              />
            ) : null}
          </Box>

          <Box
            component="img"
            src={firstImage}
            alt={name}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = "/images/placeholder.png";
            }}
            sx={{
              width: "100%",
              height: "100%",
              objectFit: "contain",
              p: 1.5,
              opacity: isOutOfStock ? 0.55 : 1,
            }}
          />
        </Box>

        {/* Content Area */}
        <CardContent
          sx={{
            flexGrow: 1,
            display: "flex",
            flexDirection: "column",
            gap: 0.75,
            p: 2,
          }}
        >
          {brand && (
            <Typography
              variant="caption"
              fontWeight={700}
              sx={{
                color: "secondary.main",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
              }}
            >
              {brand}
            </Typography>
          )}

          <Typography
            variant="subtitle1"
            fontWeight={700}
            sx={{
              lineHeight: 1.3,
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
              minHeight: "2.6em",
              color: "text.primary",
            }}
          >
            {name}
          </Typography>

          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
              minHeight: "2.8em",
              fontSize: "0.85rem",
            }}
          >
            {shortDescription}
          </Typography>

          {/* Price + Add to Cart */}
          <Box
            sx={{
              mt: "auto",
              pt: 1.5,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Typography variant="h6" fontWeight={800} color="primary.main">
              {formatPrice(price)}
            </Typography>

            <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
              <IconButton
                size="small"
                color={liked ? "error" : "default"}
                onClick={(e) => {
                  e.stopPropagation();
                  toggleWishlist(product);
                }}
                aria-label="Toggle wishlist"
              >
                {liked ? <FavoriteIcon fontSize="small" /> : <FavoriteBorderIcon fontSize="small" />}
              </IconButton>

              <Tooltip title={isOutOfStock ? t("product.outOfStock") : t("product.addToCart")}>
                <span>
                  <IconButton
                    color="primary"
                    disabled={isOutOfStock}
                    onClick={(e) => {
                      e.stopPropagation();
                      onAddToCart && onAddToCart(product);
                    }}
                    sx={(theme) => ({
                      backgroundColor:
                        theme.palette.mode === "dark"
                          ? "rgba(124, 58, 237, 0.18)"
                          : "rgba(109, 40, 217, 0.1)",
                      "&:hover": {
                        backgroundColor: theme.palette.primary.main,
                        color: "#fff",
                      },
                    })}
                    aria-label={t("product.addToCart")}
                  >
                    <ShoppingCartIcon fontSize="small" />
                  </IconButton>
                </span>
              </Tooltip>
            </Box>
          </Box>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}
