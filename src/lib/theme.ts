export function getTheme(theme: string) {
  switch (theme) {
    case "rose-gold":
      return {
        primary: "#b76e79",
        secondary: "#e7b7c0",
        background: "#fff7f8",
      };

    case "emerald":
      return {
        primary: "#0f8b6f",
        secondary: "#6dd6b7",
        background: "#f4fffb",
      };

    case "midnight":
      return {
        primary: "#121826",
        secondary: "#4a5568",
        background: "#edf2f7",
      };

    case "lavender":
      return {
        primary: "#7c5cff",
        secondary: "#b8a9ff",
        background: "#f7f4ff",
      };

    default:
      return {
        primary: "#173d98",
        secondary: "#8dadff",
        background: "#eef6ff",
      };
  }
}