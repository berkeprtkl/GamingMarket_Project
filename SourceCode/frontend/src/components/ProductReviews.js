import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Box,
  Typography,
  Rating,
  TextField,
  Button,
  Paper,
  Stack,
  Divider,
  IconButton,
  Alert,
} from "@mui/material";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import {
  createReviewApi,
  deleteReviewApi,
  getProductReviewsApi,
} from "../services/reviewService";

export default function ProductReviews({ productId }) {
  const { user, isAuthenticated } = useAuth();
  const { t } = useLanguage();

  const [data, setData] = useState({ averageRating: 0, totalReviews: 0, reviews: [] });
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  const loadReviews = async () => {
    try {
      const res = await getProductReviewsApi(productId);
      setData(res || { averageRating: 0, totalReviews: 0, reviews: [] });
    } catch {
      setData({ averageRating: 0, totalReviews: 0, reviews: [] });
    }
  };

  useEffect(() => {
    if (productId) loadReviews();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setSubmitting(true);
    setFeedback({ type: "", text: "" });
    try {
      await createReviewApi(productId, rating, comment.trim());
      setComment("");
      setRating(5);
      setFeedback({ type: "success", text: t("reviews.submitted") });
      await loadReviews();
    } catch (err) {
      setFeedback({
        type: "error",
        text: err?.response?.data?.message || t("common.errorGeneric"),
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (reviewId) => {
    try {
      await deleteReviewApi(reviewId);
      setFeedback({ type: "info", text: t("reviews.deleted") });
      await loadReviews();
    } catch {
      setFeedback({ type: "error", text: t("common.errorGeneric") });
    }
  };

  return (
    <Box>
      {/* Summary */}
      <Stack direction="row" spacing={2} alignItems="center" mb={3}>
        <Typography variant="h4" fontWeight={900}>
          {data.averageRating.toFixed(1)}
        </Typography>
        <Box>
          <Rating value={data.averageRating} precision={0.1} readOnly />
          <Typography variant="body2" color="text.secondary">
            {t("reviews.count", { count: data.totalReviews })}
          </Typography>
        </Box>
      </Stack>

      {feedback.text && (
        <Alert severity={feedback.type || "info"} sx={{ mb: 2.5 }}>
          {feedback.text}
        </Alert>
      )}

      {/* Write Review Form */}
      {isAuthenticated ? (
        <Paper
          variant="outlined"
          component="form"
          onSubmit={handleSubmit}
          sx={{ p: 2.5, mb: 3, borderRadius: 2.5 }}
        >
          <Typography variant="subtitle1" fontWeight={800} mb={1.5}>
            {t("reviews.writeReview")}
          </Typography>
          <Stack direction="row" spacing={1.5} alignItems="center" mb={2}>
            <Typography variant="body2" color="text.secondary">
              {t("reviews.yourRating")}:
            </Typography>
            <Rating
              value={rating}
              onChange={(_, val) => setRating(val || 1)}
            />
          </Stack>
          <TextField
            fullWidth
            multiline
            minRows={3}
            required
            placeholder={t("reviews.commentPlaceholder")}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            sx={{ mb: 2 }}
          />
          <Button type="submit" variant="contained" disabled={submitting}>
            {t("reviews.submit")}
          </Button>
        </Paper>
      ) : (
        <Paper variant="outlined" sx={{ p: 2.5, mb: 3, borderRadius: 2.5 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1}>
            <Typography variant="body2" color="text.secondary">
              {t("reviews.loginToReview")}
            </Typography>
            <Button component={Link} to="/login" size="small" variant="contained">
              {t("auth.signIn")}
            </Button>
          </Stack>
        </Paper>
      )}

      {/* Review List */}
      {data.reviews.length === 0 ? (
        <Typography color="text.secondary">{t("reviews.noReviews")}</Typography>
      ) : (
        <Stack spacing={2} divider={<Divider />}>
          {data.reviews.map((rev) => {
            const canDelete =
              user && (user.id === rev.userId || user.role?.toUpperCase() === "ADMIN");
            return (
              <Box key={rev.id}>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Stack direction="row" spacing={1.5} alignItems="center">
                    <Typography fontWeight={700}>{rev.userName}</Typography>
                    <Rating value={rev.rating} size="small" readOnly />
                  </Stack>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Typography variant="caption" color="text.secondary">
                      {rev.createdAt ? new Date(rev.createdAt).toLocaleDateString() : ""}
                    </Typography>
                    {canDelete && (
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => handleDelete(rev.id)}
                        aria-label="Delete review"
                      >
                        <DeleteOutlineIcon fontSize="small" />
                      </IconButton>
                    )}
                  </Stack>
                </Stack>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1, whiteSpace: "pre-line" }}>
                  {rev.comment}
                </Typography>
              </Box>
            );
          })}
        </Stack>
      )}
    </Box>
  );
}
