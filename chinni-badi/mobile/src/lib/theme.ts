import { Platform } from "react-native";

export const colors = {
  bg: "#F1EEFF",
  card: "#FFFFFF",
  ink: "#2B2350",
  muted: "#7A7396",
  line: "#E6E1F7",
  purple: "#7B5CF5",
  purpleDark: "#5B3FD9",
  purpleSoft: "#E9E3FF",
  mint: "#5FD3B8",
  mintSoft: "#DDF6EF",
  sun: "#FFC93C",
  sunSoft: "#FFF3CF",
  coral: "#FF8A7A",
  coralSoft: "#FFE3DE",
  sky: "#62B6FF",
  skySoft: "#DDEFFF",
  green: "#2EAD6B",
  danger: "#D9443B",
  white: "#FFFFFF",
};

export const radius = { sm: 12, md: 18, lg: 24, pill: 999 };

export const shadow = Platform.select({
  web: { boxShadow: "0 8px 24px rgba(91, 63, 217, 0.10)" },
  default: {
    shadowColor: "#5B3FD9",
    shadowOpacity: 0.12,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
}) as object;

export const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;
