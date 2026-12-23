import {
  createSystem,
  defaultConfig,
  defineConfig,
  defineRecipe,
} from '@chakra-ui/react';

const FONT =
  "-apple-system, BlinkMacSystemFont, 'Inter Variable', 'Segoe UI', sans-serif";

const inputRecipe = defineRecipe({
  base: { borderRadius: 'control' },
  variants: {
    variant: {
      outline: {
        bg: 'white',
        borderColor: 'ui.border',
        boxShadow: 'inset 0 1px 1px rgba(0, 0, 0, 0.04)',
        focusRing: 'none',
        _focusVisible: {
          borderColor: 'accent.focusRing',
          boxShadow: '0 0 0 3px rgba(110, 110, 115, 0.25)',
        },
        _invalid: {
          borderColor: 'border.error',
          _focusVisible: { boxShadow: '0 0 0 3px rgba(255, 59, 48, 0.25)' },
        },
      },
    },
  },
});

const buttonRecipe = defineRecipe({
  base: { borderRadius: 'control', fontWeight: 'medium' },
});

const config = defineConfig({
  globalCss: {
    html: { colorPalette: 'accent' },
    body: {
      minH: '100vh',
      color: 'ui.text',
      letterSpacing: '-0.01em',
      bg: 'ui.background',
    },
  },
  theme: {
    tokens: {
      fonts: { body: { value: FONT }, heading: { value: FONT } },
      radii: { control: { value: '8px' }, card: { value: '14px' } },
    },
    semanticTokens: {
      colors: {
        accent: {
          solid: { value: '#3a3a3c' },
          contrast: { value: '#ffffff' },
          fg: { value: '#3a3a3c' },
          subtle: { value: '#ececee' },
          muted: { value: '#e0e0e3' },
          emphasized: { value: '#d1d1d6' },
          focusRing: { value: '#7c7c80' },
          border: { value: '#d1d1d6' },
        },
        ui: {
          text: { value: '#1d1d1f' },
          secondary: { value: '#5f5f64' },
          border: { value: 'rgba(0, 0, 0, 0.16)' },
          separator: { value: 'rgba(0, 0, 0, 0.1)' },
          background: { value: '#f2f2f4' },
          header: { value: 'rgba(250, 250, 251, 0.8)' },
          surface: { value: '#ffffff' },
        },
      },
      shadows: {
        card: {
          value:
            '0 1px 2px rgba(0, 0, 0, 0.04), 0 8px 24px rgba(0, 0, 0, 0.06)',
        },
      },
    },
    recipes: {
      input: inputRecipe,
      textarea: inputRecipe,
      button: buttonRecipe,
    },
  },
});

export const system = createSystem(defaultConfig, config);
