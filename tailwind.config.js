/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        "primary": "#5B58F3",
        "primary-hover": "#4845D6",
        "primary-light": "#E0E0FF",
        "accent-pink": "#FF6B95",
        "accent-orange": "#FF9F0A",
        "accent-purple": "#5B21B6",
        "accent-teal": "#30D1B7",
        "background-light": "#F5F5F7",
        "background-dark": "#000000",
        "surface-dark": "#1C1C1E",
        "text-light": "#1F2937",
        "text-muted-light": "#6B7280",
        "text-dark": "#F3F4F6",
        "text-muted-dark": "#9CA3AF",
      },
      boxShadow: {
        'glow': '0 10px 40px -10px rgba(91, 88, 243, 0.25)',
        'soft': '0 4px 20px -2px rgba(0, 0, 0, 0.05)',
        'card': '0 2px 8px rgba(0, 0, 0, 0.05)',
        'selected': '0 4px 12px rgba(91, 88, 243, 0.2)',
        'float': '0 15px 30px -5px rgba(0, 0, 0, 0.08)',
      },
      fontFamily: {
        "display": ["Inter", "sans-serif"],
      },
      animation: {
        'fade-in-up': 'fadeInUp 1.2s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'scale-pulse': 'scalePulse 3s ease-in-out infinite',
        'shimmer': 'shimmer 2.5s linear infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scalePulse: {
          '0%, 100%': { transform: 'scale(1)', opacity: '0.8' },
          '50%': { transform: 'scale(1.05)', opacity: '1' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-1000px 0' },
          '100%': { backgroundPosition: '1000px 0' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        }
      }
    },
  },
  plugins: [],
}
