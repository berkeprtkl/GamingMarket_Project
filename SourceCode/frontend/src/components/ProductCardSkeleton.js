import React from "react";
import { Card, CardContent, Skeleton, Box, Grid } from "@mui/material";

export function ProductCardSkeleton() {
  return (
    <Card
      sx={(theme) => ({
        height: "100%",
        borderRadius: 3,
        border: `1px solid ${theme.palette.divider}`,
        overflow: "hidden",
      })}
    >
      <Skeleton variant="rectangular" height={210} animation="wave" />
      <CardContent sx={{ p: 2 }}>
        <Skeleton width="40%" height={18} sx={{ mb: 1 }} />
        <Skeleton width="90%" height={24} />
        <Skeleton width="70%" height={20} sx={{ mb: 2 }} />
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Skeleton width="45%" height={28} />
          <Skeleton variant="circular" width={36} height={36} />
        </Box>
      </CardContent>
    </Card>
  );
}

export function ProductGridSkeleton({ count = 8, md = 3 }) {
  return (
    <Grid container spacing={2.5}>
      {Array.from({ length: count }).map((_, idx) => (
        <Grid item xs={12} sm={6} md={md} key={idx}>
          <ProductCardSkeleton />
        </Grid>
      ))}
    </Grid>
  );
}
