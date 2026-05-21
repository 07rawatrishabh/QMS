import { environment } from '../../../environments/environment';

export interface RuntimeConfig {
  production: boolean;
  appName: string;
  apiBaseUrl: string;
  authTokenStorageKey: string;
  requestTimeoutMs: number;
}

export const defaultRuntimeConfig: RuntimeConfig = {
  production: environment.production,
  appName: 'TrustTags QMS',
  apiBaseUrl: environment.apiURL,
  authTokenStorageKey: 'qms_token',
  requestTimeoutMs: 60000,
};
