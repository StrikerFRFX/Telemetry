import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        telemetry: {
          bg: '#080A0D',
          panel: '#10131A',
          accent: '#FF3B30',
          warning: '#FFC857'
        }
      }
    }
  },
  plugins: []
};

export default config;
