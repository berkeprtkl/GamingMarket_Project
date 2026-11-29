import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Container,
  Typography,
  Grid,
  Paper,
  Box,
  Button,
  Stack,
  Chip,
  Alert,
  Divider,
  LinearProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  TextField,
  FormControlLabel,
  Switch,
  IconButton,
  Slider,
  CircularProgress,
} from "@mui/material";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import SwapHorizIcon from "@mui/icons-material/SwapHoriz";
import ShoppingCartCheckoutIcon from "@mui/icons-material/ShoppingCartCheckout";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import BoltIcon from "@mui/icons-material/Bolt";
import CloseIcon from "@mui/icons-material/Close";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import { getProductsByCategory } from "../services/productService";
import { useCart } from "../context/CartContext";
import { useLanguage } from "../context/LanguageContext";
import {
  PC_SLOTS,
  autoBuildPC,
  evaluateCompatibility,
  extractSpecs,
  isCandidateCompatible,
} from "../utils/pcCompatibility";

function formatPrice(price) {
  return Number(price || 0).toLocaleString("tr-TR", { minimumFractionDigits: 0 }) + " ₺";
}

function firstImage(imageUrl) {
  if (!imageUrl) return "/images/placeholder.png";
  return String(imageUrl).split(",")[0].trim() || "/images/placeholder.png";
}

export default function PcBuilder() {
  const { addToCart, showToast } = useCart();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [components, setComponents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [build, setBuild] = useState({});

  // Auto-builder controls
  const [budget, setBudget] = useState(35000);
  const [purpose, setPurpose] = useState("gaming");

  // Picker modal state
  const [activeSlot, setActiveSlot] = useState(null);
  const [pickerSearch, setPickerSearch] = useState("");
  const [onlyCompatible, setOnlyCompatible] = useState(true);

  useEffect(() => {
    setLoading(true);
    getProductsByCategory("components")
      .then((data) => setComponents(Array.isArray(data) ? data : []))
      .catch(() => setComponents([]))
      .finally(() => setLoading(false));
  }, []);

  const compat = useMemo(() => evaluateCompatibility(build, t), [build, t]);

  const selectedList = useMemo(
    () => PC_SLOTS.map((s) => build[s.key]).filter(Boolean),
    [build]
  );

  const totalPrice = useMemo(
    () => selectedList.reduce((sum, p) => sum + Number(p.price || 0), 0),
    [selectedList]
  );

  const wattUsagePercent = useMemo(() => {
    if (!compat.psuWatts || !compat.estimatedWatts) return 0;
    return Math.min(100, Math.round((compat.estimatedWatts / compat.psuWatts) * 100));
  }, [compat]);

  const handleAutoBuild = () => {
    const generated = autoBuildPC(components, budget, purpose);
    setBuild(generated);
    showToast(t("pcBuilder.autoBuildDone"), "success");
  };

  const handleClearBuild = () => {
    setBuild({});
  };

  const handleAddAllToCart = () => {
    if (selectedList.length === 0) return;
    selectedList.forEach((p) => addToCart(p));
    showToast(t("pcBuilder.addedAllToCart", { count: selectedList.length }), "success");
    navigate("/cart");
  };

  const pickerCandidates = useMemo(() => {
    if (!activeSlot) return [];
    const q = pickerSearch.trim().toLowerCase();
    return components
      .filter((p) => String(p.subCategory || "").toLowerCase() === activeSlot)
      .filter((p) => !q || `${p.name} ${p.brand || ""}`.toLowerCase().includes(q))
      .map((p) => ({
        product: p,
        specs: extractSpecs(p),
        compatible: isCandidateCompatible(activeSlot, p, build),
        outOfStock: typeof p.stock === "number" && p.stock <= 0,
      }))
      .filter((item) => (!onlyCompatible ? true : item.compatible))
      .sort((a, b) => Number(a.product.price) - Number(b.product.price));
  }, [activeSlot, components, pickerSearch, onlyCompatible, build]);

  const purposes = [
    { key: "esports", label: t("pcBuilder.purposeEsports") },
    { key: "gaming", label: t("pcBuilder.purposeGaming") },
    { key: "workstation", label: t("pcBuilder.purposeWorkstation") },
  ];

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header + Smart Budget Auto-Builder */}
      <Paper
        sx={(theme) => ({
          p: { xs: 3, md: 4 },
          mb: 4,
          borderRadius: 4,
          border: `1px solid ${theme.palette.divider}`,
          background:
            theme.palette.mode === "dark"
              ? "radial-gradient(circle at 90% 15%, rgba(6,182,212,0.22), transparent 45%), radial-gradient(circle at 10% 85%, rgba(124,58,237,0.25), transparent 45%), #111827"
              : "radial-gradient(circle at 90% 15%, rgba(6,182,212,0.12), transparent 45%), radial-gradient(circle at 10% 85%, rgba(124,58,237,0.12), transparent 45%), #ffffff",
        })}
      >
        <Stack direction="row" spacing={1} alignItems="center" mb={1}>
          <AutoAwesomeIcon color="secondary" />
          <Typography variant="overline" fontWeight={800} color="secondary.main">
            {t("pcBuilder.badge")}
          </Typography>
        </Stack>
        <Typography variant="h4" fontWeight={900} gutterBottom>
          {t("pcBuilder.title")}
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 3, maxWidth: 720 }}>
          {t("pcBuilder.subtitle")}
        </Typography>

        <Grid container spacing={2.5} alignItems="center">
          <Grid item xs={12} md={4}>
            <Typography variant="caption" fontWeight={700} color="text.secondary">
              {t("pcBuilder.targetBudget")}: <strong>{formatPrice(budget)}</strong>
            </Typography>
            <Slider
              value={budget}
              onChange={(_, v) => setBudget(v)}
              min={18000}
              max={90000}
              step={1000}
              color="primary"
            />
          </Grid>

          <Grid item xs={12} md={5}>
            <Typography variant="caption" fontWeight={700} color="text.secondary" display="block" mb={1}>
              {t("pcBuilder.purposeLabel")}
            </Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              {purposes.map((p) => (
                <Chip
                  key={p.key}
                  label={p.label}
                  color={purpose === p.key ? "primary" : "default"}
                  variant={purpose === p.key ? "filled" : "outlined"}
                  onClick={() => setPurpose(p.key)}
                  sx={{ fontWeight: 700 }}
                />
              ))}
            </Stack>
          </Grid>

          <Grid item xs={12} md={3}>
            <Stack direction="row" spacing={1}>
              <Button
                variant="contained"
                fullWidth
                size="large"
                startIcon={<AutoAwesomeIcon />}
                onClick={handleAutoBuild}
                disabled={loading || components.length === 0}
              >
                {t("pcBuilder.autoBuildBtn")}
              </Button>
              {selectedList.length > 0 && (
                <IconButton onClick={handleClearBuild} color="error" aria-label="Clear">
                  <RestartAltIcon />
                </IconButton>
              )}
            </Stack>
          </Grid>
        </Grid>
      </Paper>

      {loading ? (
        <Box sx={{ py: 8, textAlign: "center" }}>
          <CircularProgress />
        </Box>
      ) : (
        <Grid container spacing={3}>
          {/* Left: 8 Component Slots */}
          <Grid item xs={12} md={8}>
            <Stack spacing={2}>
              {PC_SLOTS.map((slot, index) => {
                const selected = build[slot.key];
                const specs = selected ? extractSpecs(selected) : null;

                return (
                  <Paper
                    key={slot.key}
                    sx={(theme) => ({
                      p: 2.2,
                      borderRadius: 3,
                      border: `1px solid ${
                        selected ? theme.palette.primary.main : theme.palette.divider
                      }`,
                      transition: "border-color 0.2s",
                    })}
                  >
                    <Stack
                      direction={{ xs: "column", sm: "row" }}
                      justifyContent="space-between"
                      alignItems={{ xs: "flex-start", sm: "center" }}
                      spacing={2}
                    >
                      <Stack direction="row" spacing={2} alignItems="center" sx={{ minWidth: 0, flex: 1 }}>
                        <Box
                          sx={{
                            width: 58,
                            height: 58,
                            borderRadius: 2,
                            bgcolor: selected ? "#ffffff" : "action.hover",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            overflow: "hidden",
                            flexShrink: 0,
                          }}
                        >
                          {selected ? (
                            <Box
                              component="img"
                              src={firstImage(selected.imageUrl)}
                              alt={selected.name}
                              sx={{ width: "100%", height: "100%", objectFit: "contain", p: 0.5 }}
                            />
                          ) : (
                            <Typography fontWeight={900} color="text.secondary">
                              {index + 1}
                            </Typography>
                          )}
                        </Box>

                        <Box sx={{ minWidth: 0, flex: 1 }}>
                          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                            <Typography variant="caption" fontWeight={800} color="secondary.main">
                              {t(`pcBuilder.slot_${slot.key}`)}
                            </Typography>
                            {!slot.required && (
                              <Chip label={t("pcBuilder.optional")} size="small" variant="outlined" sx={{ height: 18, fontSize: "0.68rem" }} />
                            )}
                          </Stack>

                          {selected ? (
                            <>
                              <Typography variant="subtitle1" fontWeight={700} noWrap>
                                {selected.name}
                              </Typography>
                              <Stack direction="row" spacing={0.75} mt={0.5} flexWrap="wrap" useFlexGap>
                                {specs?.socket && <Chip label={specs.socket} size="small" sx={{ height: 20, fontSize: "0.7rem" }} />}
                                {specs?.ramType && <Chip label={specs.ramType} size="small" sx={{ height: 20, fontSize: "0.7rem" }} />}
                                {specs?.watts && <Chip label={`${specs.watts}W`} size="small" sx={{ height: 20, fontSize: "0.7rem" }} />}
                              </Stack>
                            </>
                          ) : (
                            <Typography variant="body2" color="text.secondary">
                              {t("pcBuilder.notSelected")}
                            </Typography>
                          )}
                        </Box>
                      </Stack>

                      <Stack direction="row" spacing={1} alignItems="center" flexShrink={0}>
                        {selected && (
                          <Typography variant="subtitle1" fontWeight={800} color="primary.main" mr={1}>
                            {formatPrice(selected.price)}
                          </Typography>
                        )}
                        <Button
                          variant={selected ? "outlined" : "contained"}
                          size="small"
                          startIcon={selected ? <SwapHorizIcon /> : <AddCircleOutlineIcon />}
                          onClick={() => {
                            setActiveSlot(slot.key);
                            setPickerSearch("");
                          }}
                        >
                          {selected ? t("pcBuilder.change") : t("pcBuilder.select")}
                        </Button>
                        {selected && (
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() =>
                              setBuild((prev) => {
                                const next = { ...prev };
                                delete next[slot.key];
                                return next;
                              })
                            }
                          >
                            <DeleteOutlineIcon fontSize="small" />
                          </IconButton>
                        )}
                      </Stack>
                    </Stack>
                  </Paper>
                );
              })}
            </Stack>
          </Grid>

          {/* Right: Sticky Summary + Compatibility + Watt Meter */}
          <Grid item xs={12} md={4}>
            <Paper
              sx={(theme) => ({
                p: 3,
                borderRadius: 3,
                border: `1px solid ${theme.palette.divider}`,
                position: "sticky",
                top: 120,
              })}
            >
              <Typography variant="h6" fontWeight={800} mb={2}>
                {t("pcBuilder.summaryTitle")}
              </Typography>

              {/* Compatibility Status */}
              {compat.errors.length > 0 ? (
                <Alert severity="error" icon={<ErrorOutlineIcon />} sx={{ mb: 2 }}>
                  {compat.errors.map((err, i) => (
                    <Typography key={i} variant="caption" display="block">
                      • {err}
                    </Typography>
                  ))}
                </Alert>
              ) : compat.warnings.length > 0 ? (
                <Alert severity="warning" icon={<WarningAmberIcon />} sx={{ mb: 2 }}>
                  {compat.warnings.map((w, i) => (
                    <Typography key={i} variant="caption" display="block">
                      • {w}
                    </Typography>
                  ))}
                </Alert>
              ) : (
                <Alert severity="success" icon={<CheckCircleOutlineIcon />} sx={{ mb: 2 }}>
                  {selectedList.length > 0
                    ? t("pcBuilder.allCompatible")
                    : t("pcBuilder.startHint")}
                </Alert>
              )}

              {/* Live Watt Meter */}
              <Box
                sx={(theme) => ({
                  p: 2,
                  borderRadius: 2.5,
                  bgcolor: theme.palette.action.hover,
                  mb: 2.5,
                })}
              >
                <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <BoltIcon fontSize="small" color="warning" />
                    <Typography variant="caption" fontWeight={800}>
                      {t("pcBuilder.estimatedPower")}
                    </Typography>
                  </Stack>
                  <Typography variant="subtitle2" fontWeight={900}>
                    {compat.estimatedWatts}W {compat.psuWatts ? `/ ${compat.psuWatts}W` : ""}
                  </Typography>
                </Stack>
                <LinearProgress
                  variant="determinate"
                  value={wattUsagePercent}
                  color={wattUsagePercent > 85 ? "error" : wattUsagePercent > 70 ? "warning" : "secondary"}
                  sx={{ height: 8, borderRadius: 4, mb: 1 }}
                />
                {compat.recommendedPsu > 0 && (
                  <Typography variant="caption" color="text.secondary">
                    {t("pcBuilder.recommendedPsu")}: <strong>{compat.recommendedPsu}W+</strong>
                  </Typography>
                )}
              </Box>

              <Stack spacing={1} mb={2}>
                <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                  <Typography variant="body2" color="text.secondary">
                    {t("pcBuilder.selectedCount")}
                  </Typography>
                  <Typography variant="body2" fontWeight={700}>
                    {selectedList.length} / {PC_SLOTS.length}
                  </Typography>
                </Box>
              </Stack>

              <Divider sx={{ my: 2 }} />

              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2.5 }}>
                <Typography fontWeight={800}>{t("orders.total")}</Typography>
                <Typography variant="h5" fontWeight={900} color="primary.main">
                  {formatPrice(totalPrice)}
                </Typography>
              </Box>

              <Button
                variant="contained"
                size="large"
                fullWidth
                startIcon={<ShoppingCartCheckoutIcon />}
                disabled={selectedList.length === 0 || !compat.isCompatible}
                onClick={handleAddAllToCart}
                sx={{ py: 1.4 }}
              >
                {t("pcBuilder.addAllToCart")}
              </Button>
            </Paper>
          </Grid>
        </Grid>
      )}

      {/* Part Picker Dialog */}
      <Dialog
        open={Boolean(activeSlot)}
        onClose={() => setActiveSlot(null)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography variant="h6" fontWeight={800}>
              {activeSlot ? t(`pcBuilder.slot_${activeSlot}`) : ""}
            </Typography>
            <IconButton onClick={() => setActiveSlot(null)}>
              <CloseIcon />
            </IconButton>
          </Stack>
        </DialogTitle>
        <DialogContent dividers>
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "stretch", sm: "center" }}
            spacing={2}
            mb={2.5}
          >
            <TextField
              size="small"
              placeholder={t("nav.searchPlaceholder")}
              value={pickerSearch}
              onChange={(e) => setPickerSearch(e.target.value)}
              sx={{ flex: 1 }}
            />
            <FormControlLabel
              control={
                <Switch
                  checked={onlyCompatible}
                  onChange={(e) => setOnlyCompatible(e.target.checked)}
                />
              }
              label={<Typography variant="body2">{t("pcBuilder.onlyCompatible")}</Typography>}
            />
          </Stack>

          {pickerCandidates.length === 0 ? (
            <Alert severity="info">{t("pcBuilder.noCompatibleParts")}</Alert>
          ) : (
            <Stack spacing={1.5}>
              {pickerCandidates.map(({ product, specs, compatible, outOfStock }) => (
                <Paper
                  key={product.id}
                  variant="outlined"
                  sx={{ p: 2, borderRadius: 2.5 }}
                >
                  <Stack
                    direction={{ xs: "column", sm: "row" }}
                    justifyContent="space-between"
                    alignItems={{ xs: "flex-start", sm: "center" }}
                    spacing={2}
                  >
                    <Stack direction="row" spacing={2} alignItems="center" sx={{ flex: 1, minWidth: 0 }}>
                      <Box
                        component="img"
                        src={firstImage(product.imageUrl)}
                        alt={product.name}
                        sx={{
                          width: 56,
                          height: 56,
                          objectFit: "contain",
                          bgcolor: "#fff",
                          borderRadius: 1.5,
                          p: 0.5,
                          flexShrink: 0,
                        }}
                      />
                      <Box sx={{ minWidth: 0 }}>
                        <Typography fontWeight={700}>{product.name}</Typography>
                        <Stack direction="row" spacing={0.75} mt={0.5} flexWrap="wrap" useFlexGap>
                          {product.brand && <Chip label={product.brand} size="small" variant="outlined" sx={{ height: 20, fontSize: "0.7rem" }} />}
                          {specs.socket && <Chip label={specs.socket} size="small" sx={{ height: 20, fontSize: "0.7rem" }} />}
                          {specs.ramType && <Chip label={specs.ramType} size="small" sx={{ height: 20, fontSize: "0.7rem" }} />}
                          {specs.watts && <Chip label={`${specs.watts}W`} size="small" sx={{ height: 20, fontSize: "0.7rem" }} />}
                          {!compatible && <Chip label={t("pcBuilder.incompatible")} color="error" size="small" sx={{ height: 20, fontSize: "0.7rem" }} />}
                          {outOfStock && <Chip label={t("product.outOfStock")} color="error" size="small" sx={{ height: 20, fontSize: "0.7rem" }} />}
                        </Stack>
                      </Box>
                    </Stack>

                    <Stack direction="row" spacing={1.5} alignItems="center" flexShrink={0}>
                      <Typography fontWeight={800} color="primary.main">
                        {formatPrice(product.price)}
                      </Typography>
                      <Button
                        variant="contained"
                        size="small"
                        disabled={outOfStock}
                        onClick={() => {
                          setBuild((prev) => ({ ...prev, [activeSlot]: product }));
                          setActiveSlot(null);
                        }}
                      >
                        {t("pcBuilder.select")}
                      </Button>
                    </Stack>
                  </Stack>
                </Paper>
              ))}
            </Stack>
          )}
        </DialogContent>
      </Dialog>
    </Container>
  );
}
