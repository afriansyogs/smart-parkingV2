import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Base Colors
        'surface-bg': '#F4F6F8',
        'card-bg': '#FFFFFF',
        'sidebar-bg': '#FCFCFD',
        'border': '#E6E8EC',
        'text-primary': '#1F2937',
        'text-secondary': '#6B7280',

        // Accent Colors
        'primary': '#2563EB',
        'primary-hover': '#1D4ED8',
        'soft-accent-bg': '#EFF6FF',

        // Status Colors
        'status-available': '#22C55E',
        'status-occupied': '#EF4444',
        'status-warning': '#F59E0B',
        'status-realtime': '#06B6D4',
        'status-paid': '#10B981',
        'status-pending': '#F59E0B',
      },
      backgroundImage: {
        'gradient-brand':
          'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)',
      },
      boxShadow: {
        'sm': '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
        'md': '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
        'lg': '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
      },
      borderRadius: {
        'xs': '0.25rem',
        'sm': '0.375rem',
        'md': '0.5rem',
        'lg': '0.75rem',
        'xl': '1rem',
      },
    },
  },
  plugins: [],
};

export default config;
