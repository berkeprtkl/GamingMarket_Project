import React from "react";
import { Container, Typography, Paper, Button, Box, Stack, Divider } from "@mui/material";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import { useLocation, useNavigate } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";

function OrderSuccess() {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useLanguage();
  const order = location.state?.order;

  return (
    <Container maxWidth="sm" sx={{ py: 7 }}>
      <Paper
        sx={(theme) => ({
          p: 4,
          textAlign: "center",
          borderRadius: 4,
          border: `1px solid ${theme.palette.divider}`,
        })}
      >
        <CheckCircleOutlineIcon color="success" sx={{ fontSize: 60, mb: 1.5 }} />
        <Typography variant="h4" fontWeight={800} gutterBottom>
          {t("checkout.orderConfirmed")}
        </Typography>

        <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
          {t("checkout.orderConfirmedSub")}
        </Typography>

        {order && (
          <>
            <Box
              sx={(theme) => ({
                p: 2,
                borderRadius: 2.5,
                bgcolor: theme.palette.action.hover,
                mb: 3,
              })}
            >
              <Typography variant="caption" color="text.secondary" display="block">
                {t("orders.orderNumber")}
              </Typography>
              <Typography variant="h5" fontWeight={900} color="primary.main">
                {order.orderNumber}
              </Typography>
            </Box>

            <Stack spacing={1} textAlign="left" mb={3}>
              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                <Typography variant="body2" color="text.secondary">
                  {t("orders.total")}
                </Typography>
                <Typography fontWeight={800}>
                  ₺ {Number(order.totalAmount).toLocaleString("tr-TR", { minimumFractionDigits: 2 })}
                </Typography>
              </Box>
              <Divider />
              <Typography variant="caption" color="text.secondary">
                {order.fullName} — {order.district}, {order.city}
              </Typography>
            </Stack>
          </>
        )}

        <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} justifyContent="center">
          <Button variant="contained" size="large" onClick={() => navigate("/orders")}>
            {t("orders.viewOrders")}
          </Button>
          <Button variant="outlined" size="large" onClick={() => navigate("/")}>
            {t("cart.continueShopping")}
          </Button>
        </Stack>
      </Paper>
    </Container>
  );
}

export default OrderSuccess;
