import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Light theme color tokens (inverted from dark)
        ink: {
          50: '#FAFBFC',   /* app background - clean whiteish */
          100: '#F0F2F5', /* elevated surface / sidebar */
          200: '#E1E4E8', /* card / panel fill */
          300: '#CCD0D5', /* borders, dividers */
          400: '#9AA0A6', /* muted borders */
          500: '#666D75', /* secondary text */
          600: '#424851', /* body text */
          700: '#252A31', /* headings */
          800: '#12171E', /* strong text */
          900: '#090D12', /* near-black */
        },
        paper: '#FFFFFF',
        // Brand accent — sole periwinkle, replaces cornflower-blue everywhere
        periwinkle: '#6495ED',
        // Legacy alias kept for backward compatibility during migration
        'cornflower-blue': '#6495ED',
        'ocean-teal': '#2FBFA6',
        coral: '#E8654A',
        amber: '#E0A83E',
        'sky-tint': '#A9CBEF',
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        // Alias for Fraunces usage in class utilities: font-display
        sans: ['General Sans', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['IBM Plex Mono', 'monospace'],
      },
      fontSize: {
        '2xs': '11px',
        'xs': '12px',
        'sm': '13px',
        'base': '15px',
        'lg': '18px',
        'xl': '24px',
        '2xl': '32px',
        '3xl': '48px',
        '4xl': '72px',
      },
      borderRadius: {
        'card': '6px',
      },
      spacing: {
        '18': '4.5rem',
        '22': '5.5rem',
      },
    },
  },
  plugins: [],
};

export default config;
