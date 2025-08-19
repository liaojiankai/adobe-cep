export default {
  content: ['./src/js/**/*.{html,js,ts,jsx,tsx,vue}'],
  darkMode: 'class',
  theme: {
    extend: {
      // Adobe 字体系统
      fontFamily: {
        adobe: ['Adobe Clean', 'Arial', 'sans-serif'],
        'adobe-serif': ['Adobe Clean Serif', 'Georgia', 'serif'],
        'adobe-mono': ['Source Code Pro', 'SF Mono', 'Monaco', 'monospace'],
        base: 'var(--font-family-base)',
        serif: 'var(--font-family-serif)',
        mono: 'var(--font-family-mono)',
      },

      // Adobe 字体大小系统 (基于 14px)
      fontSize: {
        xs: ['var(--font-size-xs)', { lineHeight: 'var(--line-height-xs)' }], // 11px
        sm: ['var(--font-size-sm)', { lineHeight: 'var(--line-height-sm)' }], // 12px
        base: [
          'var(--font-size-base)',
          { lineHeight: 'var(--line-height-base)' },
        ], // 14px
        md: ['var(--font-size-md)', { lineHeight: 'var(--line-height-md)' }], // 16px
        lg: ['var(--font-size-lg)', { lineHeight: 'var(--line-height-md)' }], // 18px
        xl: ['var(--font-size-xl)', { lineHeight: 'var(--line-height-md)' }], // 20px
        '2xl': [
          'var(--font-size-xxl)',
          { lineHeight: 'var(--line-height-sm)' },
        ], // 24px
        '3xl': [
          'var(--font-size-xxxl)',
          { lineHeight: 'var(--line-height-sm)' },
        ], // 28px
        '4xl': [
          'var(--font-size-display)',
          { lineHeight: 'var(--line-height-xs)' },
        ], // 36px
      },

      // Adobe 字重系统
      fontWeight: {
        light: 'var(--font-weight-light)', // 300
        normal: 'var(--font-weight-normal)', // 400
        medium: 'var(--font-weight-medium)', // 500
        semibold: 'var(--font-weight-semibold)', // 600
        bold: 'var(--font-weight-bold)', // 700
      },

      // Adobe Spectrum 间距系统 (4px 基础单位)
      spacing: {
        0.5: 'var(--space-25)', // 2px
        1: 'var(--space-50)', // 4px
        1.5: 'var(--space-75)', // 6px
        2: 'var(--space-100)', // 8px
        2.5: 'var(--space-125)', // 10px
        3: 'var(--space-150)', // 12px
        4: 'var(--space-200)', // 16px
        5: 'var(--space-250)', // 20px
        6: 'var(--space-300)', // 24px
        8: 'var(--space-400)', // 32px
        10: 'var(--space-500)', // 40px
        12: 'var(--space-600)', // 48px
        14: 'var(--space-700)', // 56px
        16: 'var(--space-800)', // 64px
        18: 'var(--space-900)', // 72px
        20: 'var(--space-1000)', // 80px
      },

      // Adobe 圆角系统
      borderRadius: {
        xs: 'var(--radius-xs)', // 4px
        sm: 'var(--radius-sm)', // 6px
        DEFAULT: 'var(--radius)', // 8px
        md: 'var(--radius-md)', // 12px
        lg: 'var(--radius-lg)', // 16px
        xl: 'var(--radius-xl)', // 24px
      },

      // 完整的颜色系统
      colors: {
        // 背景色
        background: 'var(--background-color)',
        color: 'var(--background-color)',

        // 主要颜色
        primary: 'var(--primary-color)',
        secondary: 'var(--secondary-color)',
        success: 'var(--success-color)',
        warning: 'var(--warning-color)',
        error: 'var(--error-color)',
        info: 'var(--info-color)',

        // Brand colors
        brand: {
          1: 'var(--brand-1)',
          2: 'var(--brand-2)',
          3: 'var(--brand-3)',
          4: 'var(--brand-4)',
          5: 'var(--brand-5)',
          6: 'var(--brand-6)',
          7: 'var(--brand-7)',
        },

        // 文字颜色
        text: {
          1: 'var(--text-1)',
          2: 'var(--text-2)',
          3: 'var(--text-3)',
          4: 'var(--text-4)',
          5: 'var(--text-5)',
          primary: 'var(--text-1)',
          secondary: 'var(--text-2)',
          tertiary: 'var(--text-3)',
          quaternary: 'var(--text-4)',
          disabled: 'var(--text-5)',
        },

        // 填充色
        fill: {
          1: 'var(--fill-1)',
          2: 'var(--fill-2)',
          3: 'var(--fill-3)',
          4: 'var(--fill-4)',
          5: 'var(--fill-5)',
          6: 'var(--fill-6)',
        },

        // 线条/边框色
        line: {
          1: 'var(--line-1)',
          2: 'var(--line-2)',
          3: 'var(--line-3)',
          4: 'var(--line-4)',
        },
        border: {
          DEFAULT: 'var(--border-color)',
          primary: 'var(--line-1)',
          secondary: 'var(--line-2)',
          tertiary: 'var(--line-3)',
          quaternary: 'var(--line-4)',
        },
      },

      // Adobe 阴影系统
      boxShadow: {
        xs: 'var(--shadow-xs)',
        sm: 'var(--shadow-sm)',
        DEFAULT: 'var(--shadow-md)',
        md: 'var(--shadow-md)',
        lg: 'var(--shadow-lg)',
        xl: 'var(--shadow-xl)',
      },

      // Adobe 过渡动画系统
      transitionDuration: {
        fast: 'var(--transition-fast)', // 130ms
        DEFAULT: 'var(--transition-base)', // 200ms
        slow: 'var(--transition-slow)', // 300ms
      },

      // Z-index 系统
      zIndex: {
        dropdown: 'var(--z-index-dropdown)',
        sticky: 'var(--z-index-sticky)',
        fixed: 'var(--z-index-fixed)',
        'modal-backdrop': 'var(--z-index-modal-backdrop)',
        modal: 'var(--z-index-modal)',
        popover: 'var(--z-index-popover)',
        tooltip: 'var(--z-index-tooltip)',
      },

      // 行高系统
      lineHeight: {
        xs: 'var(--line-height-xs)',
        sm: 'var(--line-height-sm)',
        base: 'var(--line-height-base)',
        md: 'var(--line-height-md)',
        lg: 'var(--line-height-lg)',
      },

      // 动画
      animation: {
        'spin-slow': 'spin 3s linear infinite',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },

      // 屏幕断点 (Adobe Spectrum 标准)
      screens: {
        xs: '480px',
        sm: '640px',
        md: '768px',
        lg: '1024px',
        xl: '1280px',
        '2xl': '1536px',
      },
    },
  },
  plugins: [
    // 添加自定义插件
    function ({ addUtilities, addComponents, theme }) {
      // 添加 Adobe 风格的组件类
      addComponents({
        '.btn-primary': {
          backgroundColor: 'var(--primary-color)',
          color: 'white',
          // padding: 'var(--space-200) var(--space-300)',
          borderRadius: 'var(--radius)',
          fontSize: 'var(--font-size-base)',
          fontWeight: 'var(--font-weight-medium)',
          transition: 'all var(--transition-base) ease-out',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: 'none',
          outline: 'none',
          cursor: 'pointer',
          '&:focus': {
            outline: 'none',
          },
          '&:hover': {
            backgroundColor: 'var(--brand-2)',
            opacity: '0.9',
          },
          '&:active': {
            transform: 'scale(0.98)',
            transition: 'all var(--transition-fast) ease-out',
          },
          '&:disabled': {
            opacity: '0.6',
            cursor: 'not-allowed',
            '&:hover': {
              backgroundColor: 'var(--primary-color)',
              opacity: '0.6',
            },
          },
        },
        '.btn-secondary': {
          backgroundColor: 'transparent',
          color: 'var(--text-3)',
          padding: 'var(--space-150) var(--space-200)',
          borderRadius: 'var(--radius-sm)',
          fontSize: 'var(--font-size-sm)',
          fontWeight: 'var(--font-weight-normal)',
          transition: 'var(--transition-fast)',
          border: '1px solid var(--line-4)',
          cursor: 'pointer',
          '&:hover': {
            backgroundColor: 'var(--fill-3)',
            color: 'var(--text-2)',
            borderColor: 'var(--line-3)',
          },
        },
        '.input-field': {
          width: '100%',
          padding: 'var(--space-150) var(--space-200)',
          border: '1px solid var(--line-3)',
          borderRadius: 'var(--radius)',
          fontSize: 'var(--font-size-base)',
          fontFamily: 'var(--font-family-base)',
          lineHeight: 'var(--line-height-base)',
          transition: 'var(--transition-base)',
          backgroundColor: 'var(--fill-2)',
          color: 'var(--text-1)',
          '&:focus': {
            outline: 'none',
            borderColor: 'var(--primary-color)',
            boxShadow: '0 0 0 2px rgba(20, 115, 230, 0.2)',
          },
          '&:disabled': {
            backgroundColor: 'var(--fill-4)',
            color: 'var(--text-5)',
            cursor: 'not-allowed',
            opacity: '0.6',
          },
        },
      });
    },
  ],
};
