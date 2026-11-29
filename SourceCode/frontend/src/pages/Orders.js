import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Container,
  Typography,
  Paper,
  Box,
  TextField,
  Button,
  Stack,
  Alert,
  Chip,
  Divider,
  Stepper,
  Step,
  StepLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  MenuItem,
} from "@mui/material";
import LocalShippingOutlinedIcon from "@mui/icons-material/LocalShippingOutlined";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useLanguage } from "../context/LanguageContext";
import { cancelOrderApi, getMyOrdersApi, trackOrderApi } from "../services/orderService";
import { translateApiError } from "../utils/errorMessages";

const STATUS_STEPS = ["PAID", "PROCESSING", "SHIPPED", "DELIVERED"];

function getStatusIndex(status) {
  const idx = STATUS_STEPS.indexOf(String(status || "").toUpperCase());
  return idx >= 0 ? idx : 0;
}

function getStatusLabel(status, t) {
  switch (String(status || "").toUpperCase()) {
    case "PAID":
      return t("orders.statusPaid");
    case "PROCESSING":
      return t("orders.statusProcessing");
    case "SHIPPED":
      return t("orders.statusShipped");
    case "DELIVERED":
      return t("orders.statusDelivered");
    case "CANCELLED":
      return t("orders.statusCancelled");
    default:
      return status;
  }
}

function getStatusColor(status) {
  switch (String(status || "").toUpperCase()) {
    case "CANCELLED":
      return "error";
    case "DELIVERED":
      return "success";
    case "SHIPPED":
      return "info";
    case "PROCESSING":
      return "warning";
    default:
      return "secondary";
  }
}

function formatMoney(n) {
  return Number(n || 0).toLocaleString("tr-TR", { minimumFractionDigits: 2 });
}

function OrderCard({ order, t, canCancelAction, onOpenCancel }) {
  const normalizedStatus = String(order.status || "").toUpperCase();
  const isCancelled = normalizedStatus === "CANCELLED";
  const isShippedOrDelivered =
    normalizedStatus === "SHIPPED" || normalizedStatus === "DELIVERED";
  const isCancellable =
    canCancelAction && (normalizedStatus === "PAID" || normalizedStatus === "PROCESSING");

  const stepLabels = [
    t("orders.statusPaid"),
    t("orders.statusProcessing"),
    t("orders.statusShipped"),
    t("orders.statusDelivered"),
  ];

  return (
    <Paper
      sx={(theme) => ({
        p: 3,
        borderRadius: 3,
        border: `1px solid ${theme.palette.divider}`,
      })}
    >
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", sm: "center" }}
        spacing={1}
        mb={2}
      >
        <Box>
          <Typography variant="subtitle1" fontWeight={800} color="primary.main">
            {order.orderNumber}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {order.createdAt ? new Date(order.createdAt).toLocaleString() : ""} • {order.district},{" "}
            {order.city}
          </Typography>
        </Box>
        <Stack direction="row" spacing={1} alignItems="center">
          <Chip
            label={getStatusLabel(order.status, t)}
            color={getStatusColor(order.status)}
            size="small"
            sx={{ fontWeight: 700 }}
          />
          <Typography variant="h6" fontWeight={800}>
            ₺ {formatMoney(order.totalAmount)}
          </Typography>
        </Stack>
      </Stack>

      {isCancelled ? (
        <Alert severity="error" sx={{ my: 2 }}>
          <strong>{t("orders.statusCancelled")}</strong>
          {order.cancellationReason ? (
            <Box mt={0.5}>
              {t("orders.cancellationReasonTitle")}: {order.cancellationReason}
            </Box>
          ) : null}
        </Alert>
      ) : (
        <Stepper activeStep={getStatusIndex(order.status)} alternativeLabel sx={{ my: 2.5 }}>
          {stepLabels.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
      )}

      <Divider sx={{ my: 2 }} />

      <Stack spacing={1}>
        {(order.items || []).map((item, idx) => (
          <Box key={`${item.productId}-${idx}`} sx={{ display: "flex", justifyContent: "space-between" }}>
            <Typography variant="body2">
              {item.productName} × {item.quantity}
            </Typography>
            <Typography variant="body2" fontWeight={700}>
              ₺ {formatMoney(item.lineTotal)}
            </Typography>
          </Box>
        ))}
      </Stack>

      {/* Cancellation Action or Shipped Notice */}
      {isCancellable && (
        <Box sx={{ mt: 2.5, display: "flex", justifyContent: "flex-end" }}>
          <Button
            variant="outlined"
            color="error"
            size="small"
            startIcon={<CancelOutlinedIcon />}
            onClick={() => onOpenCancel(order)}
          >
            {t("orders.cancelOrder")}
          </Button>
        </Box>
      )}

      {canCancelAction && isShippedOrDelivered && (
        <Alert severity="info" sx={{ mt: 2.5 }}>
          {t("orders.shippedNoCancelNotice")}
        </Alert>
      )}
    </Paper>
  );
}

export default function Orders() {
  const { isAuthenticated } = useAuth();
  const { showToast } = useCart();
  const { t } = useLanguage();

  const [trackInput, setTrackInput] = useState("");
  const [trackedOrder, setTrackedOrder] = useState(null);
  const [trackError, setTrackError] = useState("");
  const [tracking, setTracking] = useState(false);

  const [myOrders, setMyOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  // Cancel modal state
  const [cancelTarget, setCancelTarget] = useState(null);
  const [reasonPreset, setReasonPreset] = useState("");
  const [customReason, setCustomReason] = useState("");
  const [cancelError, setCancelError] = useState("");
  const [cancelling, setCancelling] = useState(false);

  const loadMyOrders = () => {
    if (!isAuthenticated) {
      setMyOrders([]);
      return;
    }
    setLoadingOrders(true);
    getMyOrdersApi()
      .then((data) => setMyOrders(Array.isArray(data) ? data : []))
      .catch(() => setMyOrders([]))
      .finally(() => setLoadingOrders(false));
  };

  useEffect(() => {
    loadMyOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  const handleTrack = async (e) => {
    e.preventDefault();
    if (!trackInput.trim()) return;
    setTracking(true);
    setTrackError("");
    setTrackedOrder(null);
    try {
      const order = await trackOrderApi(trackInput);
      setTrackedOrder(order);
    } catch {
      setTrackError(t("orders.notFound"));
    } finally {
      setTracking(false);
    }
  };

  const openCancelDialog = (order) => {
    setCancelTarget(order);
    setReasonPreset("");
    setCustomReason("");
    setCancelError("");
  };

  const handleConfirmCancel = async (e) => {
    e.preventDefault();
    setCancelError("");

    const finalReason =
      reasonPreset === "other"
        ? customReason.trim()
        : reasonPreset
        ? customReason.trim()
          ? `${reasonPreset} — ${customReason.trim()}`
          : reasonPreset
        : "";

    if (!finalReason) {
      setCancelError(t("orders.cancelReasonRequired"));
      return;
    }

    setCancelling(true);
    try {
      const updated = await cancelOrderApi(cancelTarget.id, finalReason);
      setCancelTarget(null);
      showToast(t("orders.cancelSuccess"), "info");
      setMyOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
      if (trackedOrder && trackedOrder.id === updated.id) {
        setTrackedOrder(updated);
      }
    } catch (err) {
      setCancelError(translateApiError(err, t));
    } finally {
      setCancelling(false);
    }
  };

  const reasonOptions = [
    { value: t("orders.reasonChangedMind"), label: t("orders.reasonChangedMind") },
    { value: t("orders.reasonWrongProduct"), label: t("orders.reasonWrongProduct") },
    { value: t("orders.reasonBetterPrice"), label: t("orders.reasonBetterPrice") },
    { value: t("orders.reasonAddressError"), label: t("orders.reasonAddressError") },
    { value: "other", label: t("orders.reasonOther") },
  ];

  return (
    <Container maxWidth="md" sx={{ py: 5 }}>
      <Typography variant="h4" fontWeight={800} mb={3}>
        {t("orders.title")}
      </Typography>

      {/* Public Order Tracking Box */}
      <Paper
        component="form"
        onSubmit={handleTrack}
        sx={(theme) => ({
          p: 3,
          mb: 4,
          borderRadius: 3,
          border: `1px solid ${theme.palette.divider}`,
        })}
      >
        <Stack direction="row" spacing={1} alignItems="center" mb={2}>
          <LocalShippingOutlinedIcon color="secondary" />
          <Typography variant="h6" fontWeight={800}>
            {t("orders.trackTitle")}
          </Typography>
        </Stack>

        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
          <TextField
            fullWidth
            size="small"
            placeholder={t("orders.trackPlaceholder")}
            value={trackInput}
            onChange={(e) => setTrackInput(e.target.value)}
          />
          <Button type="submit" variant="contained" disabled={tracking} sx={{ minWidth: 120 }}>
            {t("orders.trackBtn")}
          </Button>
        </Stack>

        {trackError && (
          <Alert severity="warning" sx={{ mt: 2 }}>
            {trackError}
          </Alert>
        )}

        {trackedOrder && (
          <Box sx={{ mt: 3 }}>
            <OrderCard order={trackedOrder} t={t} canCancelAction={false} />
          </Box>
        )}
      </Paper>

      {/* Authenticated User's Order History */}
      <Typography variant="h5" fontWeight={800} mb={2}>
        {t("orders.historyTitle")}
      </Typography>

      {!isAuthenticated ? (
        <Paper sx={{ p: 4, textAlign: "center", borderRadius: 3 }}>
          <Typography color="text.secondary" mb={2}>
            {t("orders.loginHint")}
          </Typography>
          <Button component={Link} to="/login" variant="contained">
            {t("auth.signIn")}
          </Button>
        </Paper>
      ) : loadingOrders ? (
        <Typography color="text.secondary">{t("common.loading")}</Typography>
      ) : myOrders.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: "center", borderRadius: 3 }}>
          <Typography color="text.secondary" mb={2}>
            {t("orders.noOrders")}
          </Typography>
          <Button component={Link} to="/category/all" variant="contained">
            {t("cart.goShopping")}
          </Button>
        </Paper>
      ) : (
        <Stack spacing={2.5}>
          {myOrders.map((o) => (
            <OrderCard
              key={o.id}
              order={o}
              t={t}
              canCancelAction
              onOpenCancel={openCancelDialog}
            />
          ))}
        </Stack>
      )}

      {/* Cancel Order Reason Dialog */}
      <Dialog open={Boolean(cancelTarget)} onClose={() => setCancelTarget(null)} maxWidth="xs" fullWidth>
        <form onSubmit={handleConfirmCancel}>
          <DialogTitle fontWeight={800}>{t("orders.cancelModalTitle")}</DialogTitle>
          <DialogContent>
            <Typography variant="body2" color="text.secondary" mb={2}>
              {t("orders.cancelModalDesc")}
            </Typography>
            {cancelError && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {cancelError}
              </Alert>
            )}
            <Stack spacing={2}>
              <TextField
                select
                fullWidth
                required
                label={t("orders.cancelReasonLabel")}
                value={reasonPreset}
                onChange={(e) => setReasonPreset(e.target.value)}
              >
                {reasonOptions.map((opt) => (
                  <MenuItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                fullWidth
                multiline
                minRows={2}
                required={reasonPreset === "other"}
                label={t("orders.cancelReasonOther")}
                value={customReason}
                onChange={(e) => setCustomReason(e.target.value)}
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setCancelTarget(null)}>{t("profileSecurity.cancelBtn")}</Button>
            <Button type="submit" variant="contained" color="error" disabled={cancelling}>
              {cancelling ? t("common.loading") : t("orders.cancelConfirm")}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Container>
  );
}
