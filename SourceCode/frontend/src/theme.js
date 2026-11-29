import { createTheme } from "@mui/material/styles";

export function buildTheme(mode = "dark") {
  const isDark = mode === "dark";

  return createTheme({
    palette: {
      mode,
      primary: {
        main: isDark ? "#7c3aed" : "#6d28d9",
        light: "#a78bfa",
        dark: "#5b21b6",
      },
      secondary: {
        main: "#06b6d4",
        light: "#22d3ee",
        dark: "#0891b2",
      },
      background: {
        default: isDark ? "#090d16" : "#f8fafc",
        paper: isDark ? "#111827" : "#ffffff",
      },
      text: {
        primary: isDark ? "#f8fafc" : "#0f172a",
        secondary: isDark ? "#94a3b8" : "#475569",
      },
      divider: isDark ? "rgba(148, 163, 184, 0.14)" : "rgba(15, 23, 42, 0.08)",
    },
    typography: {
      fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
      h1: { fontFamily: "'Space Grotesk', 'Inter', sans-serif", fontWeight: 700 },
      h2: { fontFamily: "'Space Grotesk', 'Inter', sans-serif", fontWeight: 700 },
      h3: { fontFamily: "'Space Grotesk', 'Inter', sans-serif", fontWeight: 700 },
      h4: { fontFamily: "'Space Grotesk', 'Inter', sans-serif", fontWeight: 700 },
      h5: { fontFamily: "'Space Grotesk', 'Inter', sans-serif", fontWeight: 700 },
      h6: { fontFamily: "'Space Grotesk', 'Inter', sans-serif", fontWeight: 700 },
      button: { textTransform: "none", fontWeight: 600 },
    },
    shape: {
      borderRadius: 12,
    },
    components: {
      MuiAppBar: {
        defaultProps: { elevation: 0 },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: "none",
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 10,
            paddingInline: 18,
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            backgroundImage: "none",
          },
        },
      },
    },
  });
}

export default buildTheme("dark");
