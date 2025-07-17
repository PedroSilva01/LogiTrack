import { type ReactNode } from 'react';
/**
 * Application Configuration
 * 
 * This file contains all the application-wide configurations
 * such as API endpoints, feature flags, and other constants.
 */

export const APP_CONFIG = {
  // App Info
  APP_NAME: 'Fontenele Log',
  APP_DESCRIPTION: 'Sistema de gerenciamento de frotas e operações logísticas',
  APP_VERSION: '1.0.0',
  
  // API Configuration
  API: {
    BASE_URL: process.env.REACT_APP_API_URL || 'https://api.fontenelelog.com.br',
    TIMEOUT: 30000, // 30 seconds
    MAX_RETRIES: 2,
    CACHE_TTL: 5 * 60 * 1000, // 5 minutes in milliseconds
  },
  
  // Feature Flags
  FEATURES: {
    ENABLE_ANALYTICS: process.env.REACT_APP_ENABLE_ANALYTICS === 'true',
    ENABLE_OFFLINE: process.env.REACT_APP_ENABLE_OFFLINE === 'true',
    ENABLE_PUSH_NOTIFICATIONS: process.env.REACT_APP_ENABLE_PUSH_NOTIFICATIONS === 'true',
  },
  
  // Local Storage Keys
  STORAGE_KEYS: {
    AUTH: 'fontenele_auth',
    THEME: 'fontenele_theme',
    SETTINGS: 'fontenele_settings',
    CACHE: 'fontenele_cache',
  },
  
  // UI Constants
  UI: {
    // Breakpoints (in pixels)
    BREAKPOINTS: {
      XS: 0,
      SM: 600,
      MD: 900,
      LG: 1200,
      XL: 1536,
    },
    
    // Animation Durations (in milliseconds)
    ANIMATION: {
      FAST: 150,
      NORMAL: 300,
      SLOW: 500,
    },
    
    // Z-Index Layers
    Z_INDEX: {
      MODAL: 1300,
      SNACKBAR: 1400,
      TOOLTIP: 1500,
    },
  },
  
  // Default Pagination Settings
  PAGINATION: {
    DEFAULT_PAGE: 1,
    DEFAULT_PAGE_SIZE: 10,
    PAGE_SIZE_OPTIONS: [10, 25, 50, 100],
  },
  
  // Default Date/Time Formats
  DATE_FORMATS: {
    DATE: 'dd/MM/yyyy',
    TIME: 'HH:mm',
    DATETIME: 'dd/MM/yyyy HH:mm',
    API_DATE: 'yyyy-MM-dd',
    API_DATETIME: "yyyy-MM-dd'T'HH:mm:ss",
  },
  
  // Map Configuration
  MAP: {
    DEFAULT_ZOOM: 12,
    DEFAULT_CENTER: {
      lat: -15.7801,  // Default to Brasília
      lng: -47.9292,
    },
    TILE_LAYER: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    ATTRIBUTION: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  },
  
  // Validation Rules
  VALIDATION: {
    PASSWORD: {
      MIN_LENGTH: 8,
      REQUIRE_UPPERCASE: true,
      REQUIRE_LOWERCASE: true,
      REQUIRE_NUMBER: true,
      REQUIRE_SPECIAL_CHAR: true,
    },
    
    USERNAME: {
      MIN_LENGTH: 3,
      MAX_LENGTH: 30,
      ALLOWED_CHARS: 'a-zA-Z0-9_-.',
    },
  },
  
  // Error Messages
  ERROR_MESSAGES: {
    NETWORK_ERROR: 'Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.',
    TIMEOUT_ERROR: 'A requisição demorou muito para ser processada. Tente novamente mais tarde.',
    UNAUTHORIZED: 'Você não tem permissão para acessar este recurso.',
    FORBIDDEN: 'Acesso negado. Verifique suas permissões.',
    NOT_FOUND: 'O recurso solicitado não foi encontrado.',
    SERVER_ERROR: 'Ocorreu um erro no servidor. Tente novamente mais tarde.',
    VALIDATION_ERROR: 'Por favor, verifique os campos destacados e tente novamente.',
  },
  
  // Success Messages
  SUCCESS_MESSAGES: {
    SAVED: 'Dados salvos com sucesso!',
    UPDATED: 'Dados atualizados com sucesso!',
    DELETED: 'Registro excluído com sucesso!',
  },
};

// Export as default for easier imports
export default APP_CONFIG;
