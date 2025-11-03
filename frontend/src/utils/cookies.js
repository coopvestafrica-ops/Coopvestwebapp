export const cookies = {
  set(name, value, options = {}) {
    let cookieString = `${encodeURIComponent(name)}=${encodeURIComponent(value)}`;

    if (options.expires) {
      if (typeof options.expires === 'number') {
        const d = new Date();
        d.setTime(d.getTime() + options.expires * 24 * 60 * 60 * 1000);
        options.expires = d;
      }
      cookieString += `; expires=${options.expires.toUTCString()}`;
    }

    if (options.path) cookieString += `; path=${options.path}`;
    if (options.domain) cookieString += `; domain=${options.domain}`;
    if (options.secure) cookieString += '; secure';
    if (options.sameSite) cookieString += `; samesite=${options.sameSite}`;

    document.cookie = cookieString;
  },

  get(name) {
    const cookies = document.cookie ? document.cookie.split('; ') : [];
    const prefix = `${encodeURIComponent(name)}=`;
    
    for (const cookie of cookies) {
      if (cookie.startsWith(prefix)) {
        return decodeURIComponent(cookie.substring(prefix.length));
      }
    }
    
    return undefined;
  },

  remove(name, options = {}) {
    this.set(name, '', { ...options, expires: new Date(0) });
  },

  getAll() {
    const cookies = document.cookie ? document.cookie.split('; ') : [];
    const result = {};

    for (const cookie of cookies) {
      const [name, value] = cookie.split('=');
      result[decodeURIComponent(name)] = decodeURIComponent(value);
    }

    return result;
  },

  clear(options = {}) {
    const all = this.getAll();
    for (const name of Object.keys(all)) {
      this.remove(name, options);
    }
  }
};