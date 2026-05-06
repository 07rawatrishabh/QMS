// This file can be replaced during build by using the `fileReplacements` array.
// `ng build --prod` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

export const environment = {
  production: false,

  // apiURL: 'https://seeds-ls-api.trusttags.in/',

  // apiURL: 'https://seeds-dev-api.trusttags.in/',
  // apiURL: 'http://192.168.1.102:3001/', 
     apiURL: 'https://nongranulated-ungeodetically-kensley.ngrok-free.dev/',
  // https://nongranulated-ungeodetically-kensley.ngrok-free.dev

  typeDouble: "A87dsjnjeFGs",
  versionKey: "89@SE@MS",
  recaptcha: {
    siteKey: "6LdV0PIfAAAAABIMFe-QOj3yFl0Y1pWJ-BIfhEZ6"
  },
  isEsignBased: false,
  isZrtBased: true,
  isProductLocationBased: false,
  allowedEmails: ['0@tt.in'],
  appName: 'ERP + QMS',
  appVersion: '1.0.0',
  features: {
    enableLogging: true,
    enableAnalytics: false,
    enableErrorTracking: true,
  },
  sessionTimeout: 60 * 60 * 1000,
  autoRefreshToken: true,
  tokenRefreshInterval: 30 * 60 * 1000,
};

/*
  For easier debugging in development mode, you can import the following file
  to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.

  This import shoul be commented out in production mode because it will have a negative impact
  on performance if an error is thrown.
 */
