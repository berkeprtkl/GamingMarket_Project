import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Typography,
  Grid,
  Paper,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  FormControlLabel,
  Switch,
  Stack,
  Alert,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Tooltip,
  CircularProgress,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import DashboardOutlinedIcon from "@mui/icons-material/DashboardOutlined";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import SupportAgentOutlinedIcon from "@mui/icons-material/SupportAgentOutlined";
import LogoutIcon from "@mui/icons-material/Logout";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import RefreshIcon from "@mui/icons-material/Refresh";
import MenuIcon from "@mui/icons-material/Menu";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import SecurityIcon from "@mui/icons-material/Security";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useThemeMode } from "../context/ThemeContext";
import { useLanguage } from "../context/LanguageContext";
import { getAllProducts } from "../services/productService";
import {
  createProductApi,
  deleteProductApi,
  getAdminOrdersApi,
  getAdminStatsApi,
  getAdminTicketsApi,
  updateOrderStatusApi,
  updateProductApi,
  updateTicketStatusApi,
} from "../services/adminService";

const SIDEBAR_WIDTH = 250;

const EMPTY_FORM = {
  name: "",
  shortDescription: "",
  price: "",
  imageUrl: "",
  category: "components",
  subCategory: "",
  brand: "",
  stock: 10,
  featured: false,
  details: "",
  technicalDetails: "",
};

const CATEGORIES = ["desktop", "laptop", "peripherals", "components"];
const ORDER_STATUSES = ["PAID", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"];
const TICKET_STATUSES = ["OPEN", "IN_PROGRESS", "RESOLVED"];

function formatMoney(n) {
  return Number(n || 0).toLocaleString("tr-TR", { minimumFractionDigits: 2 });
}

function getOrderStatusLabel(status, t) {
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

export default function AdminDashboard() {
  const { user, isAuthenticated, loading: authLoading, logout } = useAuth();
  const { showToast } = useCart();
  const { mode, toggleMode } = useThemeMode();
  const { lang, toggleLang, t } = useLanguage();
  const navigate = useNavigate();

  const isAdmin = isAuthenticated && user?.role?.toUpperCase() === "ADMIN";
  const isTr = lang === "tr";

  const [section, setSection] = useState("overview");
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [productSearch, setProductSearch] = useState("");
  const [error, setError] = useState("");

  // Product modal state
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!authLoading && !isAdmin) {
      navigate("/gm-portal/login", { replace: true });
    }
  }, [authLoading, isAdmin, navigate]);

  const loadAll = async () => {
    setError("");
    try {
      const [s, p, o, tk] = await Promise.all([
        getAdminStatsApi(),
        getAllProducts(),
        getAdminOrdersApi(),
        getAdminTicketsApi(),
      ]);
      setStats(s);
      setProducts(Array.isArray(p) ? p : []);
      setOrders(Array.isArray(o) ? o : []);
      setTickets(Array.isArray(tk) ? tk : []);
    } catch {
      setError(t("common.errorGeneric"));
    }
  };

  useEffect(() => {
    if (isAdmin) loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin]);

  if (authLoading || !isAdmin) {
    return (
      <Box sx={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <CircularProgress />
      </Box>
    );
  }

  const openCreateModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setDialogOpen(true);
  };

  const openEditModal = (product) => {
    setEditingId(product.id);
    setForm({
      name: product.name || "",
      shortDescription: product.shortDescription || "",
      price: product.price ?? "",
      imageUrl: product.imageUrl || "",
      category: product.category || "components",
      subCategory: product.subCategory || "",
      brand: product.brand || "",
      stock: product.stock ?? 0,
      featured: Boolean(product.featured),
      details: product.details || "",
      technicalDetails: product.technicalDetails || "",
    });
    setDialogOpen(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        stock: Number(form.stock),
      };
      if (editingId) {
        await updateProductApi(editingId, payload);
        showToast(t("admin.productUpdated"), "success");
      } else {
        await createProductApi(payload);
        showToast(t("admin.productCreated"), "success");
      }
      setDialogOpen(false);
      await loadAll();
    } catch (err) {
      showToast(err?.response?.data?.message || t("common.errorGeneric"), "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm(t("admin.confirmDelete"))) return;
    try {
      await deleteProductApi(id);
      showToast(t("admin.productDeleted"), "info");
      await loadAll();
    } catch {
      showToast(t("common.errorGeneric"), "error");
    }
  };

  const handleOrderStatusChange = async (orderId, newStatus) => {
    try {
      await updateOrderStatusApi(orderId, newStatus);
      showToast(t("admin.statusUpdated"), "success");
      await loadAll();
    } catch {
      showToast(t("common.errorGeneric"), "error");
    }
  };

  const handleTicketStatusChange = async (ticketId, newStatus) => {
    try {
      await updateTicketStatusApi(ticketId, newStatus);
      showToast(t("admin.statusUpdated"), "success");
      await loadAll();
    } catch {
      showToast(t("common.errorGeneric"), "error");
    }
  };

  const lowStockList = products.filter((p) => (p.stock ?? 0) <= 5).slice(0, 8);
  const filteredProducts = products.filter((p) => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return true;
    return [p.name, p.brand, p.category, p.subCategory]
      .some((v) => String(v || "").toLowerCase().includes(q));
  });

  const navItems = [
    { key: "overview", label: isTr ? "Genel Bakış" : "Overview", icon: <DashboardOutlinedIcon /> },
    { key: "products", label: `${t("admin.productsTab")} (${products.length})`, icon: <Inventory2OutlinedIcon /> },
    { key: "orders", label: `${t("admin.ordersTab")} (${orders.length})`, icon: <ReceiptLongOutlinedIcon /> },
    { key: "tickets", label: `${t("admin.ticketsTab")} (${tickets.length})`, icon: <SupportAgentOutlinedIcon /> },
  ];

  const kpis = [
    { label: t("admin.revenue"), value: `₺ ${formatMoney(stats?.totalRevenue || 0)}`, color: "primary.main" },
    { label: t("admin.orders"), value: stats?.totalOrders ?? 0, color: "secondary.main" },
    {
      label: t("admin.products"),
      value: `${stats?.totalProducts ?? 0} (${stats?.lowStockProducts ?? 0} ${t("admin.lowStock")})`,
      color: "warning.main",
    },
    {
      label: t("admin.openTickets"),
      value: `${stats?.openTickets ?? 0} / ${stats?.totalUsers ?? 0} ${t("admin.users")}`,
      color: "success.main",
    },
  ];

  const sidebarContent = (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column", p: 2 }}>
      <Stack direction="row" spacing={1.2} alignItems="center" px={1} py={1.5}>
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "linear-gradient(135deg, #7c3aed 0%, #06b6d4 100%)",
          }}
        >
          <SecurityIcon sx={{ color: "#fff", fontSize: 20 }} />
        </Box>
        <Box>
          <Typography variant="subtitle1" fontWeight={800} lineHeight={1.1}>
            GM Console
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Admin Panel
          </Typography>
        </Box>
      </Stack>

      <Divider sx={{ my: 1.5 }} />

      <List sx={{ flexGrow: 1 }}>
        {navItems.map((item) => (
          <ListItemButton
            key={item.key}
            selected={section === item.key}
            onClick={() => {
              setSection(item.key);
              setMobileDrawerOpen(false);
            }}
            sx={{
              borderRadius: 2,
              mb: 0.75,
              "&.Mui-selected": {
                bgcolor: "primary.main",
                color: "#fff",
                "& .MuiListItemIcon-root": { color: "#fff" },
                "&:hover": { bgcolor: "primary.dark" },
              },
            }}
          >
            <ListItemIcon sx={{ minWidth: 38 }}>{item.icon}</ListItemIcon>
            <ListItemText primary={item.label} primaryTypographyProps={{ fontWeight: 600, fontSize: "0.9rem" }} />
          </ListItemButton>
        ))}
      </List>

      <Divider sx={{ my: 1.5 }} />

      <Stack spacing={1}>
        <Button
          variant="outlined"
          size="small"
          startIcon={<StorefrontOutlinedIcon />}
          onClick={() => window.open("/", "_blank")}
          fullWidth
        >
          {isTr ? "Mağazayı Görüntüle" : "View Storefront"}
        </Button>
        <Button
          variant="outlined"
          color="error"
          size="small"
          startIcon={<LogoutIcon />}
          onClick={() => {
            logout();
            navigate("/gm-portal/login", { replace: true });
          }}
          fullWidth
        >
          {t("auth.logout")}
        </Button>
      </Stack>
    </Box>
  );

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "background.default" }}>
      {/* Desktop Sidebar */}
      <Box
        sx={(theme) => ({
          width: SIDEBAR_WIDTH,
          flexShrink: 0,
          display: { xs: "none", md: "block" },
          borderRight: `1px solid ${theme.palette.divider}`,
          bgcolor: "background.paper",
        })}
      >
        <Box sx={{ position: "sticky", top: 0, height: "100vh" }}>{sidebarContent}</Box>
      </Box>

      {/* Mobile Sidebar */}
      <Drawer
        open={mobileDrawerOpen}
        onClose={() => setMobileDrawerOpen(false)}
        sx={{ display: { xs: "block", md: "none" } }}
      >
        <Box sx={{ width: SIDEBAR_WIDTH }}>{sidebarContent}</Box>
      </Drawer>

      {/* Main Content */}
      <Box sx={{ flexGrow: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        {/* Admin Top Bar */}
        <Box
          sx={(theme) => ({
            px: 3,
            py: 1.5,
            borderBottom: `1px solid ${theme.palette.divider}`,
            bgcolor: "background.paper",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 2,
          })}
        >
          <Stack direction="row" spacing={1.5} alignItems="center">
            <IconButton
              onClick={() => setMobileDrawerOpen(true)}
              sx={{ display: { xs: "inline-flex", md: "none" } }}
            >
              <MenuIcon />
            </IconButton>
            <Typography variant="h6" fontWeight={800}>
              {navItems.find((n) => n.key === section)?.label || t("admin.title")}
            </Typography>
          </Stack>

          <Stack direction="row" spacing={1} alignItems="center">
            <Tooltip title={isTr ? "Yenile" : "Refresh"}>
              <IconButton onClick={loadAll} size="small">
                <RefreshIcon />
              </IconButton>
            </Tooltip>
            <Button
              size="small"
              variant="outlined"
              onClick={toggleLang}
              sx={{ minWidth: 42, px: 1, fontWeight: 700, borderColor: "divider", color: "text.primary" }}
            >
              {lang.toUpperCase()}
            </Button>
            <IconButton size="small" onClick={toggleMode}>
              {mode === "dark" ? <LightModeOutlinedIcon /> : <DarkModeOutlinedIcon />}
            </IconButton>
            <Button variant="contained" size="small" startIcon={<AddIcon />} onClick={openCreateModal}>
              {t("admin.addProduct")}
            </Button>
          </Stack>
        </Box>

        {/* Body */}
        <Box sx={{ p: { xs: 2, md: 3.5 }, flexGrow: 1 }}>
          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}

          {/* OVERVIEW SECTION */}
          {section === "overview" && (
            <>
              <Grid container spacing={2.5} mb={4}>
                {kpis.map((kpi) => (
                  <Grid item xs={12} sm={6} lg={3} key={kpi.label}>
                    <Paper
                      sx={(theme) => ({
                        p: 2.5,
                        borderRadius: 3,
                        border: `1px solid ${theme.palette.divider}`,
                      })}
                    >
                      <Typography variant="caption" color="text.secondary" fontWeight={700}>
                        {kpi.label}
                      </Typography>
                      <Typography variant="h5" fontWeight={900} sx={{ color: kpi.color, mt: 0.75 }}>
                        {kpi.value}
                      </Typography>
                    </Paper>
                  </Grid>
                ))}
              </Grid>

              <Grid container spacing={3}>
                {/* Recent Orders */}
                <Grid item xs={12} lg={7}>
                  <Paper sx={(theme) => ({ p: 2.5, borderRadius: 3, border: `1px solid ${theme.palette.divider}` })}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
                      <Typography variant="subtitle1" fontWeight={800}>
                        {isTr ? "Son Siparişler" : "Recent Orders"}
                      </Typography>
                      <Button size="small" onClick={() => setSection("orders")}>
                        {isTr ? "Tümünü Gör" : "View All"}
                      </Button>
                    </Stack>
                    {orders.length === 0 ? (
                      <Typography variant="body2" color="text.secondary">
                        {isTr ? "Henüz sipariş yok." : "No orders yet."}
                      </Typography>
                    ) : (
                      <TableContainer>
                        <Table size="small">
                          <TableHead>
                            <TableRow>
                              <TableCell>{t("orders.orderNumber")}</TableCell>
                              <TableCell>{t("admin.customer")}</TableCell>
                              <TableCell align="right">{t("orders.total")}</TableCell>
                              <TableCell>{t("admin.status")}</TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {orders.slice(0, 6).map((o) => (
                              <TableRow key={o.id}>
                                <TableCell sx={{ fontWeight: 700, color: "primary.main" }}>{o.orderNumber}</TableCell>
                                <TableCell>{o.fullName}</TableCell>
                                <TableCell align="right">₺ {formatMoney(o.totalAmount)}</TableCell>
                                <TableCell>
                                  <Chip
                                    label={getOrderStatusLabel(o.status, t)}
                                    size="small"
                                    color={o.status === "CANCELLED" ? "error" : "secondary"}
                                  />
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </TableContainer>
                    )}
                  </Paper>
                </Grid>

                {/* Low Stock Alerts */}
                <Grid item xs={12} lg={5}>
                  <Paper sx={(theme) => ({ p: 2.5, borderRadius: 3, border: `1px solid ${theme.palette.divider}` })}>
                    <Stack direction="row" spacing={1} alignItems="center" mb={2}>
                      <WarningAmberRoundedIcon color="warning" />
                      <Typography variant="subtitle1" fontWeight={800}>
                        {isTr ? "Kritik Stok Uyarıları" : "Low Stock Alerts"}
                      </Typography>
                    </Stack>
                    {lowStockList.length === 0 ? (
                      <Typography variant="body2" color="text.secondary">
                        {isTr ? "Tüm ürünlerde yeterli stok mevcut." : "All products are well stocked."}
                      </Typography>
                    ) : (
                      <Stack spacing={1.2}>
                        {lowStockList.map((p) => (
                          <Stack
                            key={p.id}
                            direction="row"
                            justifyContent="space-between"
                            alignItems="center"
                            sx={{ py: 0.5 }}
                          >
                            <Typography variant="body2" noWrap sx={{ maxWidth: "70%", fontWeight: 600 }}>
                              {p.name}
                            </Typography>
                            <Stack direction="row" spacing={1} alignItems="center">
                              <Chip
                                label={p.stock ?? 0}
                                size="small"
                                color={(p.stock ?? 0) <= 0 ? "error" : "warning"}
                              />
                              <IconButton size="small" onClick={() => openEditModal(p)}>
                                <EditOutlinedIcon fontSize="small" />
                              </IconButton>
                            </Stack>
                          </Stack>
                        ))}
                      </Stack>
                    )}
                  </Paper>
                </Grid>
              </Grid>
            </>
          )}

          {/* PRODUCTS SECTION */}
          {section === "products" && (
            <Paper sx={(theme) => ({ borderRadius: 3, border: `1px solid ${theme.palette.divider}`, overflow: "hidden" })}>
              <Box sx={{ p: 2, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 2, flexWrap: "wrap" }}>
                <TextField
                  size="small"
                  placeholder={isTr ? "Ürün, marka veya kategori ara..." : "Filter products..."}
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  sx={{ minWidth: 260 }}
                />
                <Button variant="contained" startIcon={<AddIcon />} onClick={openCreateModal}>
                  {t("admin.addProduct")}
                </Button>
              </Box>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>ID</TableCell>
                      <TableCell>{t("admin.name")}</TableCell>
                      <TableCell>{t("admin.category")}</TableCell>
                      <TableCell>{t("admin.brand")}</TableCell>
                      <TableCell align="right">{t("admin.price")}</TableCell>
                      <TableCell align="center">{t("admin.stock")}</TableCell>
                      <TableCell align="right">{t("admin.actions")}</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredProducts.map((p) => (
                      <TableRow key={p.id} hover>
                        <TableCell>{p.id}</TableCell>
                        <TableCell sx={{ fontWeight: 600, maxWidth: 280 }} noWrap>
                          {p.name}
                        </TableCell>
                        <TableCell>
                          {p.category}
                          {p.subCategory ? ` / ${p.subCategory}` : ""}
                        </TableCell>
                        <TableCell>{p.brand || "—"}</TableCell>
                        <TableCell align="right">₺ {formatMoney(p.price)}</TableCell>
                        <TableCell align="center">
                          <Chip
                            label={p.stock ?? 0}
                            size="small"
                            color={(p.stock ?? 0) <= 0 ? "error" : (p.stock ?? 0) <= 5 ? "warning" : "success"}
                          />
                        </TableCell>
                        <TableCell align="right">
                          <IconButton size="small" onClick={() => openEditModal(p)}>
                            <EditOutlinedIcon fontSize="small" />
                          </IconButton>
                          <IconButton size="small" color="error" onClick={() => handleDeleteProduct(p.id)}>
                            <DeleteOutlineIcon fontSize="small" />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          )}

          {/* ORDERS SECTION */}
          {section === "orders" && (
            <Paper sx={(theme) => ({ borderRadius: 3, border: `1px solid ${theme.palette.divider}`, overflow: "hidden" })}>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>{t("orders.orderNumber")}</TableCell>
                      <TableCell>{t("admin.customer")}</TableCell>
                      <TableCell align="right">{t("orders.total")}</TableCell>
                      <TableCell>{t("admin.date")}</TableCell>
                      <TableCell>{t("admin.status")}</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {orders.map((o) => (
                      <TableRow key={o.id} hover>
                        <TableCell sx={{ fontWeight: 700, color: "primary.main" }}>{o.orderNumber}</TableCell>
                        <TableCell>
                          {o.fullName}
                          <Typography variant="caption" color="text.secondary" display="block">
                            {o.email} • {o.district}, {o.city}
                          </Typography>
                        </TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700 }}>
                          ₺ {formatMoney(o.totalAmount)}
                        </TableCell>
                        <TableCell>
                          {o.createdAt ? new Date(o.createdAt).toLocaleDateString() : "—"}
                        </TableCell>
                        <TableCell>
                          <TextField
                            select
                            size="small"
                            value={o.status}
                            onChange={(e) => handleOrderStatusChange(o.id, e.target.value)}
                            sx={{ minWidth: 165 }}
                          >
                            {ORDER_STATUSES.map((st) => (
                              <MenuItem key={st} value={st}>
                                {getOrderStatusLabel(st, t)}
                              </MenuItem>
                            ))}
                          </TextField>
                          {o.cancellationReason && (
                            <Typography variant="caption" color="error.main" display="block" mt={0.5}>
                              {t("orders.cancellationReasonTitle")}: {o.cancellationReason}
                            </Typography>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          )}

          {/* SUPPORT TICKETS SECTION */}
          {section === "tickets" && (
            <Paper sx={(theme) => ({ borderRadius: 3, border: `1px solid ${theme.palette.divider}`, overflow: "hidden" })}>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Ticket</TableCell>
                      <TableCell>{t("admin.customer")}</TableCell>
                      <TableCell>{t("admin.issue")}</TableCell>
                      <TableCell>{t("admin.status")}</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {tickets.map((tk) => (
                      <TableRow key={tk.id} hover>
                        <TableCell sx={{ fontWeight: 700 }}>{tk.ticketNumber}</TableCell>
                        <TableCell>
                          {tk.fullName}
                          <Typography variant="caption" color="text.secondary" display="block">
                            {tk.email} • {tk.phone}
                          </Typography>
                        </TableCell>
                        <TableCell sx={{ maxWidth: 380 }}>
                          <Typography variant="body2" fontWeight={700}>
                            {tk.issueType} {tk.orderNumber ? `(${tk.orderNumber})` : ""}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {tk.details}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <TextField
                            select
                            size="small"
                            value={tk.status}
                            onChange={(e) => handleTicketStatusChange(tk.id, e.target.value)}
                            sx={{ minWidth: 150 }}
                          >
                            {TICKET_STATUSES.map((st) => (
                              <MenuItem key={st} value={st}>
                                {st}
                              </MenuItem>
                            ))}
                          </TextField>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          )}
        </Box>
      </Box>

      {/* Create / Edit Product Modal */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="md" fullWidth>
        <Box component="form" onSubmit={handleSaveProduct}>
          <DialogTitle fontWeight={800}>
            {editingId ? t("admin.editProduct") : t("admin.addProduct")}
          </DialogTitle>
          <DialogContent dividers>
            <Grid container spacing={2} sx={{ mt: 0.25 }}>
              <Grid item xs={12} sm={8}>
                <TextField
                  label={t("admin.name")}
                  fullWidth
                  required
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  label={t("admin.brand")}
                  fullWidth
                  value={form.brand}
                  onChange={(e) => setForm((p) => ({ ...p, brand: e.target.value }))}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  label={t("admin.price")}
                  type="number"
                  fullWidth
                  required
                  inputProps={{ step: "0.01", min: 0 }}
                  value={form.price}
                  onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  label={t("admin.stock")}
                  type="number"
                  fullWidth
                  required
                  inputProps={{ min: 0 }}
                  value={form.stock}
                  onChange={(e) => setForm((p) => ({ ...p, stock: e.target.value }))}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  select
                  label={t("admin.category")}
                  fullWidth
                  required
                  value={form.category}
                  onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                >
                  {CATEGORIES.map((c) => (
                    <MenuItem key={c} value={c}>
                      {c}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Sub-Category (e.g. gpu, mouse, ram)"
                  fullWidth
                  value={form.subCategory}
                  onChange={(e) => setForm((p) => ({ ...p, subCategory: e.target.value }))}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Image URL(s) (comma-separated)"
                  fullWidth
                  value={form.imageUrl}
                  onChange={(e) => setForm((p) => ({ ...p, imageUrl: e.target.value }))}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  label="Short Description"
                  fullWidth
                  value={form.shortDescription}
                  onChange={(e) => setForm((p) => ({ ...p, shortDescription: e.target.value }))}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Details"
                  fullWidth
                  multiline
                  minRows={3}
                  value={form.details}
                  onChange={(e) => setForm((p) => ({ ...p, details: e.target.value }))}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Technical Specs (one per line)"
                  fullWidth
                  multiline
                  minRows={3}
                  value={form.technicalDetails}
                  onChange={(e) => setForm((p) => ({ ...p, technicalDetails: e.target.value }))}
                />
              </Grid>
              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={form.featured}
                      onChange={(e) => setForm((p) => ({ ...p, featured: e.target.checked }))}
                    />
                  }
                  label={t("product.featured")}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ p: 2 }}>
            <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={saving}>
              {saving ? t("common.loading") : t("admin.save")}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Box>
  );
}
