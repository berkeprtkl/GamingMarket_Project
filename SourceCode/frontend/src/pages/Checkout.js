import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Container,
  Typography,
  Paper,
  Grid,
  TextField,
  Button,
  Alert,
  Divider,
  Box,
  Stepper,
  Step,
  StepLabel,
  Stack,
  Chip,
} from "@mui/material";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { createOrderApi, validateCouponApi } from "../services/orderService";

const FREE_SHIPPING_THRESHOLD = 2500;
const STANDARD_SHIPPING_COST = 79.9;

function digitsOnly(str) {
  return String(str || "").replace(/\D/g, "");
}

function formatCardNumber16(digits) {
  return digits.replace(/(.{4})/g, "$1 ").trim();
}

function formatExpiryMMYY(value) {
  const d = digitsOnly(value).slice(0, 4);
  if (d.length <= 2) return d;
  return `${d.slice(0, 2)}/${d.slice(2)}`;
}

function isValidExpiryMMYY(value) {
  if (!/^\d{2}\/\d{2}$/.test(value)) return false;
  const [mmStr, yyStr] = value.split("/");
  const mm = Number(mmStr);
  const yy = Number(yyStr);
  if (mm < 1 || mm > 12) return false;

  const now = new Date();
  const curYY = now.getFullYear() % 100;
  const curMM = now.getMonth() + 1;

  if (yy < curYY) return false;
  if (yy === curYY && mm < curMM) return false;
  return true;
}

function formatMoney(n) {
  return Number(n || 0).toLocaleString("tr-TR", { minimumFractionDigits: 2 });
}

export default function Checkout() {
  const navigate = useNavigate();
  const { items, total, payment } = useCart();
  const { user } = useAuth();
  const { t } = useLanguage();

  const [activeStep, setActiveStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  // Coupon state
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponMsg, setCouponMsg] = useState({ type: "", text: "" });
  const [checkingCoupon, setCheckingCoupon] = useState(false);

  const [address, setAddress] = useState({
    fullName: "",
    email: "",
    phone: "",
    city: "",
    district: "",
    addressLine: "",
  });

  // Pre-fill shipping address from user profile
  useEffect(() => {
    if (user) {
      setAddress((prev) => ({
        fullName: prev.fullName || user.fullName || "",
        email: prev.email || user.email || "",
        phone: prev.phone || user.phone || "",
        city: prev.city || user.city || "",
        district: prev.district || user.district || "",
        addressLine: prev.addressLine || user.addressLine || "",
      }));
    }
  }, [user]);

  const [card, setCard] = useState({
    cardName: "",
    cardNumber: "",
    expiry: "",
    cvc: "",
  });

  const [touched, setTouched] = useState({
    fullName: false,
    email: false,
    phone: false,
    city: false,
    district: false,
    addressLine: false,
    cardName: false,
    cardNumber: false,
    expiry: false,
    cvc: false,
  });

  const discountAmount = appliedCoupon ? Number(appliedCoupon.discountAmount || 0) : 0;
  const afterDiscount = Math.max(0, total - discountAmount);
  const shippingCost = afterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_COST;
  const grandTotal = afterDiscount + shippingCost;

  // Validations
  const phoneDigits = useMemo(() => digitsOnly(address.phone).slice(0, 11), [address.phone]);
  const phoneStartsWithZero = useMemo(() => phoneDigits.startsWith("0"), [phoneDigits]);
  const emailOk = useMemo(
    () => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address.email.trim()),
    [address.email]
  );

  const addressOk = useMemo(
    () =>
      address.fullName.trim().length >= 3 &&
      emailOk &&
      phoneDigits.length === 11 &&
      phoneStartsWithZero &&
      address.city.trim().length >= 2 &&
      address.district.trim().length >= 2 &&
      address.addressLine.trim().length >= 8,
    [address, emailOk, phoneDigits, phoneStartsWithZero]
  );

  const cardDigits = useMemo(() => digitsOnly(card.cardNumber).slice(0, 16), [card.cardNumber]);
  const cardNumberOk = useMemo(() => cardDigits.length === 16, [cardDigits]);
  const cvcDigits = useMemo(() => digitsOnly(card.cvc).slice(0, 4), [card.cvc]);
  const cvcOk = useMemo(() => cvcDigits.length === 3 || cvcDigits.length === 4, [cvcDigits]);
  const expiryOk = useMemo(() => isValidExpiryMMYY(card.expiry), [card.expiry]);

  const paymentOk = useMemo(
    () => card.cardName.trim().length >= 3 && cardNumberOk && expiryOk && cvcOk,
    [card, cardNumberOk, expiryOk, cvcOk]
  );

  const canPlaceOrder = useMemo(
    () => items.length > 0 && addressOk && paymentOk && !submitting,
    [items.length, addressOk, paymentOk, submitting]
  );

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    setCheckingCoupon(true);
    setCouponMsg({ type: "", text: "" });
    try {
      const res = await validateCouponApi(couponInput, total);
      if (res.valid) {
        setAppliedCoupon(res);
        setCouponMsg({ type: "success", text: `${res.code} (-%${res.discountPercent})` });
      } else {
        setAppliedCoupon(null);
        setCouponMsg({ type: "error", text: res.message });
      }
    } catch {
      setCouponMsg({ type: "error", text: t("common.errorGeneric") });
    } finally {
      setCheckingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput("");
    setCouponMsg({ type: "", text: "" });
  };

  const steps = [t("checkout.stepCart"), t("checkout.stepAddress"), t("checkout.stepPayment")];

  const goNextFromCart = () => {
    if (items.length === 0) return;
    setActiveStep(1);
  };

  const goNextFromAddress = () => {
    setTouched((prev) => ({
      ...prev,
      fullName: true,
      email: true,
      phone: true,
      city: true,
      district: true,
      addressLine: true,
    }));
    if (!addressOk) return;
    setActiveStep(2);
  };

  const goBack = () => setActiveStep((s) => Math.max(0, s - 1));

  const handlePlaceOrder = async () => {
    setTouched((prev) => ({
      ...prev,
      cardName: true,
      cardNumber: true,
      expiry: true,
      cvc: true,
    }));
    if (!canPlaceOrder) return;

    setSubmitting(true);
    setSubmitError("");
    try {
      const order = await createOrderApi({
        fullName: address.fullName.trim(),
        email: address.email.trim(),
        phone: phoneDigits,
        city: address.city.trim(),
        district: address.district.trim(),
        addressLine: address.addressLine.trim(),
        couponCode: appliedCoupon?.code || null,
        items: items.map((x) => ({
          productId: x.product.id,
          quantity: x.qty,
        })),
      });

      payment();
      navigate("/order-success", { state: { order } });
    } catch (err) {
      setSubmitError(err?.response?.data?.message || t("common.errorGeneric"));
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <Container sx={{ py: 4 }}>
        <Typography variant="h4" fontWeight={900} mb={2}>
          Checkout
        </Typography>
        <Alert severity="warning" sx={{ mb: 2 }}>
          {t("cart.empty")}
        </Alert>
        <Button component={Link} to="/" variant="contained">
          {t("cart.goShopping")}
        </Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" fontWeight={900} mb={2.5}>
        {t("checkout.title")}
      </Typography>

      <Paper sx={{ p: 2.5, mb: 3, borderRadius: 3 }}>
        <Stepper activeStep={activeStep} alternativeLabel>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
      </Paper>

      {submitError && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {submitError}
        </Alert>
      )}

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          {activeStep === 0 && (
            <Paper sx={{ p: 3, borderRadius: 3 }}>
              <Typography variant="h6" fontWeight={800} mb={2}>
                Review Cart
              </Typography>

              <Stack spacing={1.2}>
                {items.map((x) => (
                  <Box key={x.product.id} sx={{ display: "flex", justifyContent: "space-between" }}>
                    <Typography variant="body2">
                      {x.product.name} × {x.qty}
                    </Typography>
                    <Typography variant="body2" fontWeight={700}>
                      ₺ {formatMoney(Number(x.product.price) * x.qty)}
                    </Typography>
                  </Box>
                ))}
              </Stack>

              <Divider sx={{ my: 2 }} />

              <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                <Button variant="contained" onClick={goNextFromCart}>
                  Continue
                </Button>
              </Box>
            </Paper>
          )}

          {activeStep === 1 && (
            <Paper sx={{ p: 3, borderRadius: 3 }}>
              <Typography variant="h6" fontWeight={800} mb={2}>
                Shipping Address
              </Typography>

              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Full Name"
                    fullWidth
                    value={address.fullName}
                    onBlur={() => setTouched((p) => ({ ...p, fullName: true }))}
                    onChange={(e) => setAddress((p) => ({ ...p, fullName: e.target.value }))}
                    error={touched.fullName && address.fullName.trim().length < 3}
                    helperText={
                      touched.fullName && address.fullName.trim().length < 3
                        ? "Enter at least 3 characters."
                        : ""
                    }
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Email"
                    fullWidth
                    value={address.email}
                    onBlur={() => setTouched((p) => ({ ...p, email: true }))}
                    onChange={(e) => setAddress((p) => ({ ...p, email: e.target.value }))}
                    error={touched.email && !emailOk}
                    helperText={touched.email && !emailOk ? "Enter a valid email." : ""}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Phone Number (start with 0)"
                    fullWidth
                    value={address.phone}
                    onBlur={() => setTouched((p) => ({ ...p, phone: true }))}
                    onChange={(e) =>
                      setAddress((p) => ({ ...p, phone: digitsOnly(e.target.value).slice(0, 11) }))
                    }
                    inputProps={{ inputMode: "numeric", maxLength: 11 }}
                    error={touched.phone && (phoneDigits.length !== 11 || !phoneStartsWithZero)}
                    helperText={
                      touched.phone && (phoneDigits.length !== 11 || !phoneStartsWithZero)
                        ? "Phone number must be 11 digits and start with 0."
                        : ""
                    }
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    label="City"
                    fullWidth
                    value={address.city}
                    onBlur={() => setTouched((p) => ({ ...p, city: true }))}
                    onChange={(e) => setAddress((p) => ({ ...p, city: e.target.value }))}
                    error={touched.city && address.city.trim().length < 2}
                    helperText={touched.city && address.city.trim().length < 2 ? "Enter a city." : ""}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    label="District"
                    fullWidth
                    value={address.district}
                    onBlur={() => setTouched((p) => ({ ...p, district: true }))}
                    onChange={(e) => setAddress((p) => ({ ...p, district: e.target.value }))}
                    error={touched.district && address.district.trim().length < 2}
                    helperText={
                      touched.district && address.district.trim().length < 2 ? "Enter a district." : ""
                    }
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    label="Address Line"
                    fullWidth
                    multiline
                    minRows={2}
                    value={address.addressLine}
                    onBlur={() => setTouched((p) => ({ ...p, addressLine: true }))}
                    onChange={(e) => setAddress((p) => ({ ...p, addressLine: e.target.value }))}
                    error={touched.addressLine && address.addressLine.trim().length < 8}
                    helperText={
                      touched.addressLine && address.addressLine.trim().length < 8
                        ? "Enter a more detailed address."
                        : ""
                    }
                  />
                </Grid>
              </Grid>

              <Box sx={{ mt: 2.5, display: "flex", justifyContent: "space-between" }}>
                <Button variant="outlined" onClick={goBack}>
                  Back
                </Button>
                <Button variant="contained" onClick={goNextFromAddress}>
                  Continue
                </Button>
              </Box>
            </Paper>
          )}

          {activeStep === 2 && (
            <Paper sx={{ p: 3, borderRadius: 3 }}>
              <Typography variant="h6" fontWeight={800} mb={2}>
                Payment
              </Typography>

              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Name on Card"
                    fullWidth
                    value={card.cardName}
                    onBlur={() => setTouched((p) => ({ ...p, cardName: true }))}
                    onChange={(e) => setCard((p) => ({ ...p, cardName: e.target.value }))}
                    error={touched.cardName && card.cardName.trim().length < 3}
                    helperText={
                      touched.cardName && card.cardName.trim().length < 3
                        ? "Enter at least 3 characters."
                        : ""
                    }
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Card Number (16 digits)"
                    fullWidth
                    value={card.cardNumber}
                    onBlur={() => setTouched((p) => ({ ...p, cardNumber: true }))}
                    onChange={(e) =>
                      setCard((p) => ({
                        ...p,
                        cardNumber: formatCardNumber16(digitsOnly(e.target.value).slice(0, 16)),
                      }))
                    }
                    inputProps={{ inputMode: "numeric" }}
                    error={touched.cardNumber && !cardNumberOk}
                    helperText={
                      touched.cardNumber && !cardNumberOk ? "Card number must be 16 digits." : ""
                    }
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Expiry (MM/YY)"
                    fullWidth
                    value={card.expiry}
                    onBlur={() => setTouched((p) => ({ ...p, expiry: true }))}
                    onChange={(e) =>
                      setCard((p) => ({ ...p, expiry: formatExpiryMMYY(e.target.value) }))
                    }
                    inputProps={{ inputMode: "numeric" }}
                    error={touched.expiry && !expiryOk}
                    helperText={
                      touched.expiry && !expiryOk ? "Enter a valid expiry (MM/YY)." : ""
                    }
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    label="CVC (3–4 digits)"
                    fullWidth
                    value={card.cvc}
                    onBlur={() => setTouched((p) => ({ ...p, cvc: true }))}
                    onChange={(e) =>
                      setCard((p) => ({ ...p, cvc: digitsOnly(e.target.value).slice(0, 4) }))
                    }
                    inputProps={{ inputMode: "numeric" }}
                    error={touched.cvc && !cvcOk}
                    helperText={touched.cvc && !cvcOk ? "CVC must be 3 or 4 digits." : ""}
                  />
                </Grid>
              </Grid>

              <Box sx={{ mt: 2.5, display: "flex", justifyContent: "space-between" }}>
                <Button variant="outlined" onClick={goBack}>
                  Back
                </Button>
                <Button
                  variant="contained"
                  onClick={handlePlaceOrder}
                  disabled={!canPlaceOrder}
                >
                  {submitting ? t("common.loading") : "Place Order"}
                </Button>
              </Box>
            </Paper>
          )}
        </Grid>

        {/* Order Summary + Coupon */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, position: "sticky", top: 110, borderRadius: 3 }}>
            <Typography variant="h6" fontWeight={800} mb={2}>
              {t("checkout.orderSummary")}
            </Typography>

            <Stack spacing={1} mb={2}>
              {items.map((x) => (
                <Box key={x.product.id} sx={{ display: "flex", justifyContent: "space-between" }}>
                  <Typography variant="body2" noWrap sx={{ maxWidth: "65%" }}>
                    {x.product.name} × {x.qty}
                  </Typography>
                  <Typography variant="body2" fontWeight={700}>
                    ₺ {formatMoney(Number(x.product.price) * x.qty)}
                  </Typography>
                </Box>
              ))}
            </Stack>

            <Divider sx={{ my: 2 }} />

            {/* Coupon Box */}
            <Stack direction="row" spacing={1} mb={1}>
              <TextField
                size="small"
                fullWidth
                placeholder={t("orders.couponPlaceholder")}
                value={couponInput}
                disabled={Boolean(appliedCoupon)}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
              />
              {appliedCoupon ? (
                <Button variant="outlined" color="error" onClick={handleRemoveCoupon}>
                  {t("orders.removeCoupon")}
                </Button>
              ) : (
                <Button
                  variant="outlined"
                  onClick={handleApplyCoupon}
                  disabled={checkingCoupon || !couponInput.trim()}
                >
                  {t("orders.applyCoupon")}
                </Button>
              )}
            </Stack>

            {couponMsg.text && (
              <Typography
                variant="caption"
                color={couponMsg.type === "success" ? "success.main" : "error.main"}
                display="block"
                mb={1.5}
              >
                {couponMsg.text}
              </Typography>
            )}

            <Stack spacing={1} mt={2}>
              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                <Typography variant="body2" color="text.secondary">
                  {t("orders.subtotal")}
                </Typography>
                <Typography variant="body2" fontWeight={600}>
                  ₺ {formatMoney(total)}
                </Typography>
              </Box>

              {discountAmount > 0 && (
                <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                  <Typography variant="body2" color="success.main">
                    {t("orders.discount")} ({appliedCoupon?.code})
                  </Typography>
                  <Typography variant="body2" fontWeight={700} color="success.main">
                    - ₺ {formatMoney(discountAmount)}
                  </Typography>
                </Box>
              )}

              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <Typography variant="body2" color="text.secondary">
                  {t("orders.shipping")}
                </Typography>
                {shippingCost === 0 ? (
                  <Chip label={t("orders.freeShipping")} size="small" color="success" />
                ) : (
                  <Typography variant="body2" fontWeight={600}>
                    ₺ {formatMoney(shippingCost)}
                  </Typography>
                )}
              </Box>
            </Stack>

            <Divider sx={{ my: 2 }} />

            <Box sx={{ display: "flex", justifyContent: "space-between" }}>
              <Typography fontWeight={800}>{t("orders.total")}</Typography>
              <Typography variant="h6" fontWeight={900} color="primary.main">
                ₺ {formatMoney(grandTotal)}
              </Typography>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
}
