export const environment = {
  production: true,
  // apiURL: "https://parijat-api.trusttags.in/",
  apiURL: 'https://seeds-dev-api.trusttags.in/',
  apiUrl: 'http://localhost:3007/api',
  typeDouble: "A87dsjnjeFGs",
  versionKey: "89@SE@MS",
  recaptcha: {
    siteKey: "6LdV0PIfAAAAABIMFe-QOj3yFl0Y1pWJ-BIfhEZ6"
  },
  isEsignBased: false,
  isZrtBased: false,
  isProductLocationBased: false,
  allowedEmails: ['0@tt.in'],
  appName: 'ERP + QMS',
  appVersion: '1.0.0',
  features: {
    enableLogging: false,
    enableAnalytics: true,
    enableErrorTracking: true,
  },
  sessionTimeout: 15 * 60 * 1000,
  autoRefreshToken: true,
  tokenRefreshInterval: 10 * 60 * 1000,
};
