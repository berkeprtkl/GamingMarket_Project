import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "./AuthContext";
import { useCart } from "./CartContext";
import { useLanguage } from "./LanguageContext";
import {
  addToWishlistApi,
  getWishlistApi,
  removeFromWishlistApi,
} from "../services/wishlistService";

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const { showToast } = useCart();
  const { t } = useLanguage();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    if (!isAuthenticated) {
      setItems([]);
      return;
    }

    setLoading(true);
    getWishlistApi()
      .then((data) => {
        if (active) setItems(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (active) setItems([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  const wishlistIds = useMemo(() => new Set(items.map((p) => p.id)), [items]);

  const isInWishlist = (productId) => wishlistIds.has(productId);

  const toggleWishlist = async (product) => {
    if (!isAuthenticated) {
      showToast(t("toasts.loginForWishlist"), "info");
      return false;
    }
    const exists = wishlistIds.has(product.id);
    try {
      const updated = exists
        ? await removeFromWishlistApi(product.id)
        : await addToWishlistApi(product.id);
      setItems(Array.isArray(updated) ? updated : []);
      showToast(
        exists ? t("toasts.removedFromWishlist") : t("toasts.addedToWishlist"),
        exists ? "info" : "success"
      );
      return true;
    } catch {
      showToast(t("common.errorGeneric"), "error");
      return false;
    }
  };

  const value = useMemo(
    () => ({
      items,
      count: items.length,
      loading,
      isInWishlist,
      toggleWishlist,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [items, loading, wishlistIds, isAuthenticated]
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used within WishlistProvider");
  return ctx;
}
