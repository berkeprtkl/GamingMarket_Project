import React, { useRef } from "react";
import { Box, Typography, IconButton } from "@mui/material";
import KeyboardArrowLeftIcon from "@mui/icons-material/KeyboardArrowLeft";
import KeyboardArrowRightIcon from "@mui/icons-material/KeyboardArrowRight";
import ProductCard from "./ProductCard";

function RecommendedRow({
  title = "Recommended for You",
  products = [],
  onAddToCart,
  onViewProduct,
}) {
  const scrollRef = useRef(null);

  const handleScroll = (direction) => {
    const container = scrollRef.current;
    if (!container) return;

    const firstCard = container.querySelector("[data-card]");
    const cardWidth = firstCard ? firstCard.clientWidth + 16 : 280;

    container.scrollBy({
      left: direction * cardWidth,
      behavior: "smooth",
    });
  };

  if (!products.length) return null;

  const arrowBtnSx = (theme) => ({
    position: "absolute",
    top: "50%",
    transform: "translateY(-50%)",
    zIndex: 3,
    color: theme.palette.text.primary,
    bgcolor: theme.palette.background.paper,
    border: `1px solid ${theme.palette.divider}`,
    boxShadow: theme.shadows[4],
    "&:hover": {
      bgcolor: theme.palette.primary.main,
      color: "#fff",
      transform: "translateY(-50%) scale(1.08)",
    },
    display: { xs: "none", sm: "flex" },
  });

  return (
    <Box sx={{ mt: 5, position: "relative" }}>
      <Typography variant="h5" fontWeight={800} mb={2.5}>
        {title}
      </Typography>

      <Box sx={{ position: "relative" }}>
        <IconButton
          onClick={() => handleScroll(-1)}
          sx={(theme) => ({ ...arrowBtnSx(theme), left: -20 })}
          aria-label="Scroll left"
        >
          <KeyboardArrowLeftIcon sx={{ fontSize: 30 }} />
        </IconButton>

        <Box
          ref={scrollRef}
          sx={{
            display: "flex",
            gap: 2.5,
            overflowX: "auto",
            scrollBehavior: "smooth",
            pb: 1.5,
            px: 0.5,
            alignItems: "stretch",
            scrollbarWidth: "none",
            "&::-webkit-scrollbar": { display: "none" },
          }}
        >
          {products.map((p) => (
            <Box
              key={p.id}
              data-card
              sx={{
                minWidth: { xs: 240, sm: 265, md: 280 },
                maxWidth: { xs: 240, sm: 265, md: 280 },
                display: "flex",
                flexDirection: "column",
                flexShrink: 0,
              }}
            >
              <ProductCard
                product={p}
                onAddToCart={() => onAddToCart?.(p)}
                onView={() => onViewProduct && onViewProduct(p)}
                sx={{ height: "100%", display: "flex", flexDirection: "column" }}
              />
            </Box>
          ))}
        </Box>

        <IconButton
          onClick={() => handleScroll(1)}
          sx={(theme) => ({ ...arrowBtnSx(theme), right: -20 })}
          aria-label="Scroll right"
        >
          <KeyboardArrowRightIcon sx={{ fontSize: 30 }} />
        </IconButton>
      </Box>
    </Box>
  );
}

export default RecommendedRow;
