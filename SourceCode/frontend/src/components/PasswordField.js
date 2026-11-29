import React, { useState } from "react";
import { TextField, InputAdornment, IconButton, Tooltip } from "@mui/material";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import VisibilityOffOutlinedIcon from "@mui/icons-material/VisibilityOffOutlined";
import { useLanguage } from "../context/LanguageContext";

export default function PasswordField({ InputProps, ...props }) {
  const [visible, setVisible] = useState(false);
  const { lang } = useLanguage();
  const toggleLabel =
    lang === "tr"
      ? visible
        ? "Şifreyi gizle"
        : "Şifreyi göster"
      : visible
      ? "Hide password"
      : "Show password";

  return (
    <TextField
      {...props}
      type={visible ? "text" : "password"}
      InputProps={{
        ...InputProps,
        endAdornment: (
          <InputAdornment position="end">
            <Tooltip title={toggleLabel}>
              <IconButton
                onClick={() => setVisible((v) => !v)}
                onMouseDown={(e) => e.preventDefault()}
                edge="end"
                aria-label={toggleLabel}
                size="small"
              >
                {visible ? (
                  <VisibilityOffOutlinedIcon fontSize="small" />
                ) : (
                  <VisibilityOutlinedIcon fontSize="small" />
                )}
              </IconButton>
            </Tooltip>
          </InputAdornment>
        ),
      }}
    />
  );
}
