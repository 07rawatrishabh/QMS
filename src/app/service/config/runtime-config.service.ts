import { Injectable } from '@angular/core';
import { defaultRuntimeConfig, RuntimeConfig } from './runtime-config.model';

@Injectable({ providedIn: 'root' })
export class RuntimeConfigService {
  private config: RuntimeConfig = defaultRuntimeConfig;

  get snapshot(): RuntimeConfig {
    return this.config;
  }

  async load(): Promise<void> {
    try {
      const response = await fetch('assets/config/runtime-config.json', { cache: 'no-store' });
      if (!response.ok) {
        throw new Error(`Runtime config request failed with status ${response.status}.`);
      }

      const loaded = (await response.json()) as Partial<RuntimeConfig>;
      this.config = {
        ...defaultRuntimeConfig,
        ...loaded,
        apiBaseUrl: this.normalizeApiBaseUrl(loaded.apiBaseUrl ?? defaultRuntimeConfig.apiBaseUrl),
      };
    } catch (error) {
      console.error('Failed to load runtime configuration. Falling back to defaults.', error);
      this.config = defaultRuntimeConfig;
    }
  }

  isApiRequest(url: string): boolean {
    const normalizedUrl = url.toLowerCase();
    const apiBaseUrl = this.config.apiBaseUrl.toLowerCase();

    return normalizedUrl.startsWith('/api') || (!!apiBaseUrl && normalizedUrl.startsWith(apiBaseUrl));
  }

  buildApiUrl(url: string): string {
    if (!url.startsWith('/api')) {
      return url;
    }

    const { apiBaseUrl } = this.config;
    if (!apiBaseUrl) {
      return url;
    }

    const path = url.replace(/^\/api/, '');
    return `${apiBaseUrl}${path}`;
  }

  private normalizeApiBaseUrl(value: string): string {
    if (!value || value === '/') {
      return '';
    }

    return value.endsWith('/') ? value.slice(0, -1) : value;
  }
}
