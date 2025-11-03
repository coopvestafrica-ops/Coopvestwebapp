class HttpError extends Error {
  constructor(response, data, message) {
    super(message || 'HTTP Error');
    this.name = 'HttpError';
    this.response = response;
    this.data = data;
  }
}

class NetworkError extends Error {
  constructor(message) {
    super(message || 'Network Error');
    this.name = 'NetworkError';
  }
}

class TimeoutError extends Error {
  constructor(timeout) {
    super(`Request timeout after ${timeout}ms`);
    this.name = 'TimeoutError';
  }
}

export class HttpClient {
  constructor(baseURL = '', defaultConfig = {}) {
    this.baseURL = baseURL;
    this.defaultConfig = {
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 30000,
      retry: 3,
      retryDelay: 1000,
      ...defaultConfig,
    };
  }

  async request(url, options = {}) {
    const config = this._mergeConfig(options);
    const fullUrl = this._buildUrl(url, config.params);
    
    let lastError;
    for (let attempt = 0; attempt <= config.retry; attempt++) {
      try {
        const response = await this._fetchWithTimeout(fullUrl, config);
        return await this._handleResponse(response);
      } catch (error) {
        lastError = error;
        if (error instanceof TimeoutError || error instanceof NetworkError) {
          if (attempt < config.retry) {
            await this._delay(config.retryDelay);
            continue;
          }
        }
        throw error;
      }
    }
    throw lastError;
  }

  async get(url, config = {}) {
    return this.request(url, { ...config, method: 'GET' });
  }

  async post(url, data, config = {}) {
    return this.request(url, { ...config, method: 'POST', body: data });
  }

  async put(url, data, config = {}) {
    return this.request(url, { ...config, method: 'PUT', body: data });
  }

  async delete(url, config = {}) {
    return this.request(url, { ...config, method: 'DELETE' });
  }

  async patch(url, data, config = {}) {
    return this.request(url, { ...config, method: 'PATCH', body: data });
  }

  _mergeConfig(options) {
    const config = {
      ...this.defaultConfig,
      ...options,
      headers: {
        ...this.defaultConfig.headers,
        ...options.headers,
      },
    };

    if (config.body && typeof config.body === 'object') {
      config.body = JSON.stringify(config.body);
    }

    return config;
  }

  _buildUrl(url, params = {}) {
    const fullUrl = url.startsWith('http') ? url : `${this.baseURL}${url}`;
    const searchParams = new URLSearchParams();
    
    Object.entries(params || {}).forEach(([key, value]) => {
      if (value != null) {
        searchParams.append(key, value);
      }
    });

    const queryString = searchParams.toString();
    return queryString ? `${fullUrl}?${queryString}` : fullUrl;
  }

  async _fetchWithTimeout(url, config) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), config.timeout);

    try {
      const response = await fetch(url, {
        ...config,
        signal: controller.signal,
      });
      return response;
    } catch (error) {
      if (error.name === 'AbortError') {
        throw new TimeoutError(config.timeout);
      }
      throw new NetworkError(error.message);
    } finally {
      clearTimeout(timeout);
    }
  }

  async _handleResponse(response) {
    let data;
    try {
      data = await response.json();
    } catch (e) {
      data = null;
    }

    if (!response.ok) {
      throw new HttpError(response, data);
    }

    return data;
  }

  _delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}