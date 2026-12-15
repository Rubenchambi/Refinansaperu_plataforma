/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        pastel: {
          canvas: '#F8FAFC',       // Fondo general ultra limpio
          card: '#FFFFFF',         // Superficie de tarjetas
          sidebar: '#F1F5F9',      // Fondo barra lateral
          sky: '#E0F2FE',          // Celeste pastel (Primario suave)
          skyText: '#0369A1',
          mint: '#DCFCE7',         // Verde menta pastel (Activos / Éxito)
          mintText: '#15803D',
          lavender: '#EDE9FE',     // Lavanda pastel (Roles / Supervisores)
          lavenderText: '#6D28D9',
          peach: '#FFEDD5',        // Durazno pastel (Alertas / Suspendidos)
          peachText: '#C2410C',
          rose: '#FFE4E6',         // Rosa pastel (Bajas / Errores)
          roseText: '#BE123C',
        },
        brand: {
          primary: '#4F46E5',      // Índigo suave para botones principales
          hover: '#4338CA',
          navy: '#0F172A',         // Títulos y contraste legible
        },
      },
    },
  },
  plugins: [],
};