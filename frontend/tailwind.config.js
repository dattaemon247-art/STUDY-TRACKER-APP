/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["Fraunces", "serif"],
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      colors: {
        paper: "#EEF1F6",
        surface: "#FFFFFF",
        ink: {
          DEFAULT: "#1E2235",
          muted: "#5B6178",
          faint: "#8B90A3",
        },
        border: "#DCE1EA",
        focus: {
          50: "#EEF1FD",
          100: "#DCE3FB",
          400: "#6C7FE0",
          500: "#3454D1",
          600: "#2A43AC",
          700: "#213486",
        },
        amber: {
          50: "#FDF6E8",
          400: "#F2A93B",
          500: "#DE9420",
        },
        success: {
          50: "#EAF7F1",
          500: "#2F9E6E",
          600: "#257F58",
        },
        danger: {
          50: "#FBEAE8",
          500: "#D6483A",
          600: "#B23A2F",
        },
      },
      boxShadow: {
        card: "0 1px 2px rgba(30, 34, 53, 0.06), 0 1px 0 rgba(30, 34, 53, 0.04)",
        pop: "0 10px 30px rgba(30, 34, 53, 0.12)",
      },
      borderRadius: {
        xl2: "1.25rem",
      },
    },
  },
  plugins: [],
};
