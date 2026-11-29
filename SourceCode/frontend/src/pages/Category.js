import React, { useEffect, useMemo, useState } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import {
  Container,
  Grid,
  Typography,
  Alert,
  Paper,
  Box,
  TextField,
  MenuItem,
  FormControlLabel,
  Switch,
  Button,
  Divider,
  Pagination,
  Stack,
  Drawer,
  IconButton,
} from "@mui/material";
import FilterListIcon from "@mui/icons-material/FilterList";
import CloseIcon from "@mui/icons-material/Close";
import ProductCard from "../components/ProductCard";
import { ProductGridSkeleton } from "../components/ProductCardSkeleton";
import { useCart } from "../context/CartContext";
import { useSearch } from "../context/SearchContext";
import { useLanguage } from "../context/LanguageContext";
import { getBrands, searchProducts } from "../services/productService";

const PAGE_SIZE = 12;

function useQueryParams() {
  const { search } = useLocation();
  return useMemo(() => new URLSearchParams(search), [search]);
}

function Category() {
  const { addToCart } = useCart();
  const { query } = useSearch();
  const { t } = useLanguage();
  const { slug } = useParams();
  const queryParam = useQueryParams();
  const navigate = useNavigate();

  const sub = (queryParam.get("sub") || "").trim().toLowerCase();
  const isAllCategory = !slug || slug.toLowerCase() === "all";

  const [brands, setBrands] = useState([]);
  const [selectedBrand, setSelectedBrand] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  const [appliedFilters, setAppliedFilters] = useState({
    brand: "",
    minPrice: "",
    maxPrice: "",
    inStockOnly: false,
  });

  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [result, setResult] = useState({ content: [], totalElements: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getBrands()
      .then((data) => setBrands(Array.isArray(data) ? data : []))
      .catch(() => setBrands([]));
  }, []);

  // Reset page when route or search changes
  useEffect(() => {
    setPage(1);
  }, [slug, sub, query, sort, appliedFilters]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await searchProducts({
          q: query.trim() || undefined,
          category: isAllCategory ? undefined : slug,
          sub: sub || undefined,
          brand: appliedFilters.brand || undefined,
          minPrice: appliedFilters.minPrice || undefined,
          maxPrice: appliedFilters.maxPrice || undefined,
          inStock: appliedFilters.inStockOnly ? true : undefined,
          page: page - 1,
          size: PAGE_SIZE,
          sort,
        });
        if (active) {
          setResult(data || { content: [], totalElements: 0, totalPages: 0 });
        }
      } catch {
        if (active) {
          setError(t("common.errorGeneric"));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [slug, sub, isAllCategory, query, appliedFilters, sort, page, t]);

  const handleApplyFilters = () => {
    setAppliedFilters({
      brand: selectedBrand,
      minPrice,
      maxPrice,
      inStockOnly,
    });
    setMobileFilterOpen(false);
  };

  const handleClearFilters = () => {
    setSelectedBrand("");
    setMinPrice("");
    setMaxPrice("");
    setInStockOnly(false);
    setAppliedFilters({
      brand: "",
      minPrice: "",
      maxPrice: "",
      inStockOnly: false,
    });
  };

  const categoryTitle = isAllCategory
    ? t("category.all")
    : t(`category.${slug.toLowerCase()}`) !== `category.${slug.toLowerCase()}`
    ? t(`category.${slug.toLowerCase()}`)
    : slug;

  const filterPanel = (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
      <Typography variant="subtitle1" fontWeight={800}>
        {t("category.filters")}
      </Typography>

      <TextField
        select
        label={t("category.brand")}
        size="small"
        fullWidth
        value={selectedBrand}
        onChange={(e) => setSelectedBrand(e.target.value)}
      >
        <MenuItem value="">{t("category.allBrands")}</MenuItem>
        {brands.map((b) => (
          <MenuItem key={b} value={b}>
            {b}
          </MenuItem>
        ))}
      </TextField>

      <Box>
        <Typography variant="caption" fontWeight={700} color="text.secondary" display="block" mb={1}>
          {t("category.priceRange")}
        </Typography>
        <Stack direction="row" spacing={1}>
          <TextField
            label={t("category.minPrice")}
            type="number"
            size="small"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            inputProps={{ min: 0 }}
          />
          <TextField
            label={t("category.maxPrice")}
            type="number"
            size="small"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            inputProps={{ min: 0 }}
          />
        </Stack>
      </Box>

      <FormControlLabel
        control={
          <Switch
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            color="primary"
          />
        }
        label={<Typography variant="body2">{t("category.inStockOnly")}</Typography>}
      />

      <Divider />

      <Stack spacing={1}>
        <Button variant="contained" fullWidth onClick={handleApplyFilters}>
          {t("category.apply")}
        </Button>
        <Button variant="text" color="inherit" fullWidth onClick={handleClearFilters}>
          {t("category.clearFilters")}
        </Button>
      </Stack>
    </Box>
  );

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header Row */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", sm: "center" }}
        spacing={2}
        mb={3}
      >
        <Box>
          <Typography variant="h4" fontWeight={800}>
            {categoryTitle}
            {sub ? ` / ${sub.toUpperCase()}` : ""}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {t("category.resultsFound", { count: result.totalElements || 0 })}
            {query ? ` — "${query}"` : ""}
          </Typography>
        </Box>

        <Stack direction="row" spacing={1.5} alignItems="center">
          <Button
            variant="outlined"
            startIcon={<FilterListIcon />}
            onClick={() => setMobileFilterOpen(true)}
            sx={{ display: { xs: "inline-flex", md: "none" } }}
          >
            {t("category.filters")}
          </Button>

          <TextField
            select
            size="small"
            label={t("category.sortBy")}
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            sx={{ minWidth: 185 }}
          >
            <MenuItem value="newest">{t("category.sortNewest")}</MenuItem>
            <MenuItem value="price_asc">{t("category.sortPriceAsc")}</MenuItem>
            <MenuItem value="price_desc">{t("category.sortPriceDesc")}</MenuItem>
            <MenuItem value="name_asc">{t("category.sortNameAsc")}</MenuItem>
            <MenuItem value="name_desc">{t("category.sortNameDesc")}</MenuItem>
          </TextField>
        </Stack>
      </Stack>

      <Grid container spacing={3}>
        {/* Desktop Sidebar */}
        <Grid item md={3} sx={{ display: { xs: "none", md: "block" } }}>
          <Paper
            sx={(theme) => ({
              p: 2.5,
              borderRadius: 3,
              border: `1px solid ${theme.palette.divider}`,
              position: "sticky",
              top: 130,
            })}
          >
            {filterPanel}
          </Paper>
        </Grid>

        {/* Product Grid */}
        <Grid item xs={12} md={9}>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          {loading ? (
            <ProductGridSkeleton count={6} md={4} />
          ) : result.content.length === 0 ? (
            <Paper sx={{ p: 5, textAlign: "center", borderRadius: 3 }}>
              <Typography color="text.secondary" mb={2}>
                {t("category.noProducts")}
              </Typography>
              <Button variant="outlined" onClick={handleClearFilters}>
                {t("category.clearFilters")}
              </Button>
            </Paper>
          ) : (
            <>
              <Grid container spacing={2.5} alignItems="stretch">
                {result.content.map((p) => (
                  <Grid item xs={12} sm={6} md={4} key={p.id} sx={{ display: "flex" }}>
                    <ProductCard
                      product={p}
                      onView={(id) => navigate(`/products/${id}`)}
                      onAddToCart={() => addToCart(p)}
                      sx={{ flexGrow: 1 }}
                    />
                  </Grid>
                ))}
              </Grid>

              {result.totalPages > 1 && (
                <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}>
                  <Pagination
                    count={result.totalPages}
                    page={page}
                    onChange={(_, val) => {
                      setPage(val);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    color="primary"
                    shape="rounded"
                  />
                </Box>
              )}
            </>
          )}
        </Grid>
      </Grid>

      {/* Mobile Filter Drawer */}
      <Drawer
        anchor="right"
        open={mobileFilterOpen}
        onClose={() => setMobileFilterOpen(false)}
      >
        <Box sx={{ width: 290, p: 2.5 }}>
          <Stack direction="row" justifyContent="flex-end" mb={1}>
            <IconButton onClick={() => setMobileFilterOpen(false)}>
              <CloseIcon />
            </IconButton>
          </Stack>
          {filterPanel}
        </Box>
      </Drawer>
    </Container>
  );
}

export default Category;
