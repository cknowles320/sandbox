import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        status: {
          notStarted: "#ef4444",
          inProgress: "#f59e0b",
          done: "#22c55e",
        },
      },
    },
  },
  plugins: [],
};

export default config;
