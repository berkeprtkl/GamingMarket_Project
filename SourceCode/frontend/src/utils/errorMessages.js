export function translateApiError(err, t) {
  const data = err?.response?.data;
  const code = data?.code;
  const retryAfterMinutes = data?.retryAfterMinutes;

  if (code) {
    if (code === "ACCOUNT_LOCKED") {
      return t("errors.ACCOUNT_LOCKED", { minutes: retryAfterMinutes || 15 });
    }
    const key = `errors.${code}`;
    const translated = t(key);
    if (translated !== key) {
      return translated;
    }
  }

  // Check validation field errors
  const valErrors = data?.validationErrors;
  if (valErrors && typeof valErrors === "object") {
    const firstVal = Object.values(valErrors)[0];
    if (typeof firstVal === "string") {
      const valKey = `errors.${firstVal}`;
      const translatedVal = t(valKey);
      if (translatedVal !== valKey) return translatedVal;
    }
    return t("errors.VALIDATION_ERROR");
  }

  return t("common.errorGeneric");
}

export const STRICT_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const TR_PHONE_REGEX = /^0\d{10}$/;

export function isValidEmail(email) {
  return STRICT_EMAIL_REGEX.test(String(email || "").trim());
}

export function normalizePhoneDigits(phone) {
  return String(phone || "").replace(/\D/g, "").slice(0, 11);
}

export function isValidTrPhone(phone, allowEmpty = true) {
  const digits = normalizePhoneDigits(phone);
  if (!digits) return allowEmpty;
  return TR_PHONE_REGEX.test(digits);
}
