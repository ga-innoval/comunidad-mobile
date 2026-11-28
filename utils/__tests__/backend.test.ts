import type { AxiosRequestConfig } from 'axios';

type Handler = (config: AxiosRequestConfig) => { status: number; data?: any };

// Carga módulos frescos en cada test: los interceptores se registran sobre la
// instancia global `backend`.
function load(handler: Handler) {
  let mod: any;
  jest.isolateModules(() => {
    const { backend } = require('../../constants/Backend');
    const interceptors = require('../backend');
    const storage = require('../storage');
    const calls: AxiosRequestConfig[] = [];
    backend.defaults.adapter = async (config: AxiosRequestConfig) => {
      calls.push(config);
      const { status, data } = handler(config);
      const response = { status, data, headers: {}, config, statusText: '' };
      if (status >= 400) {
        const err: any = new Error(`Request failed with status ${status}`);
        err.config = config;
        err.response = response;
        err.isAxiosError = true;
        throw err;
      }
      return response;
    };
    mod = { backend, calls, ...interceptors, ...storage };
  });
  return mod;
}

describe('setAccessTokenInterceptor', () => {
  it('agrega el header Bearer si la petición no trae Authorization', async () => {
    const m = load(() => ({ status: 200 }));
    m.setAccessTokenInterceptor('abc');
    await m.backend.get('api/trivias/');
    expect(m.calls[0].headers.Authorization).toBe('Bearer abc');
  });

  it('respeta un Authorization explícito', async () => {
    const m = load(() => ({ status: 200 }));
    m.setAccessTokenInterceptor('abc');
    await m.backend.get('x', { headers: { Authorization: 'Bearer otro' } });
    expect(m.calls[0].headers.Authorization).toBe('Bearer otro');
  });

  it('reemplaza el interceptor anterior en vez de acumularlo', async () => {
    const m = load(() => ({ status: 200 }));
    m.setAccessTokenInterceptor('viejo');
    m.setAccessTokenInterceptor('nuevo');
    await m.backend.get('x');
    expect(m.calls[0].headers.Authorization).toBe('Bearer nuevo');
    expect(
      m.backend.interceptors.request.handlers.filter(Boolean)
    ).toHaveLength(1);
  });

  it('clearAuthInterceptors quita el token', async () => {
    const m = load(() => ({ status: 200 }));
    m.setAccessTokenInterceptor('abc');
    m.clearAuthInterceptors();
    await m.backend.get('x');
    expect(m.calls[0].headers.Authorization).toBeUndefined();
  });
});

describe('setRefreshTokenInterceptor', () => {
  it('ante un 401 refresca el token y reintenta la petición original', async () => {
    let first = true;
    const m = load((config) => {
      if (config.url === 'api/token/refresh/') {
        return { status: 200, data: { access: 'nuevo' } };
      }
      if (first) {
        first = false;
        return { status: 401 };
      }
      return { status: 200, data: 'ok' };
    });
    await m.secureSave('refreshToken', 'r1', 'err');
    m.setAccessTokenInterceptor('viejo');
    const onUnauthorized = jest.fn();
    m.setRefreshTokenInterceptor(onUnauthorized);

    const res = await m.backend.get('api/trivias/');

    expect(res.data).toBe('ok');
    const refreshCall = m.calls.find(
      (c: any) => c.url === 'api/token/refresh/'
    );
    expect(JSON.parse(refreshCall.data)).toEqual({ refresh: 'r1' });
    expect(m.calls[m.calls.length - 1].headers.Authorization).toBe(
      'Bearer nuevo'
    );
    expect(onUnauthorized).not.toHaveBeenCalled();
  });

  it('no intenta refrescar si el 401 viene de un endpoint de token', async () => {
    const m = load(() => ({ status: 401 }));
    const onUnauthorized = jest.fn();
    m.setRefreshTokenInterceptor(onUnauthorized);

    await expect(m.backend.post('api/token/', {})).rejects.toMatchObject({
      response: { status: 401 },
    });
    expect(m.calls).toHaveLength(1);
    expect(onUnauthorized).not.toHaveBeenCalled();
  });

  it('llama handleUnauthorized y rechaza si el refresh responde 401', async () => {
    const m = load(() => ({ status: 401 }));
    const onUnauthorized = jest.fn().mockResolvedValue(undefined);
    m.setRefreshTokenInterceptor(onUnauthorized);

    await expect(m.backend.get('api/trivias/')).rejects.toMatchObject({
      response: { status: 401 },
    });
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });

  it('llama handleUnauthorized si el refresh responde 403', async () => {
    const m = load((config) =>
      config.url === 'api/token/refresh/' ? { status: 403 } : { status: 401 }
    );
    const onUnauthorized = jest.fn().mockResolvedValue(undefined);
    m.setRefreshTokenInterceptor(onUnauthorized);

    await expect(m.backend.get('api/trivias/')).rejects.toBeDefined();
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });

  it('guarda el refresh token nuevo si la API lo rota', async () => {
    let first = true;
    const m = load((config) => {
      if (config.url === 'api/token/refresh/') {
        return { status: 200, data: { access: 'a2', refresh: 'r2' } };
      }
      if (first) {
        first = false;
        return { status: 401 };
      }
      return { status: 200, data: 'ok' };
    });
    await m.secureSave('refreshToken', 'r1', 'err');
    m.setRefreshTokenInterceptor(jest.fn());

    await m.backend.get('api/trivias/');
    expect(await m.getSecureValueFor('refreshToken')).toBe('r2');
  });

  it('no reintenta en bucle si la petición reintentada vuelve a dar 401', async () => {
    const m = load((config) =>
      config.url === 'api/token/refresh/'
        ? { status: 200, data: { access: 'a2' } }
        : { status: 401 }
    );
    m.setRefreshTokenInterceptor(jest.fn());

    await expect(m.backend.get('api/trivias/')).rejects.toMatchObject({
      response: { status: 401 },
    });
    const refreshes = m.calls.filter((c: any) => c.url === 'api/token/refresh/');
    expect(refreshes).toHaveLength(1);
  });

  it('un error de red (sin response) se rechaza sin tronar', async () => {
    const m = load(() => ({ status: 200 }));
    m.backend.defaults.adapter = async (config: any) => {
      const err: any = new Error('Network Error');
      err.config = config;
      err.isAxiosError = true;
      throw err;
    };
    m.setRefreshTokenInterceptor(jest.fn());
    await expect(m.backend.get('x')).rejects.toThrow('Network Error');
  });

  it('rechaza con el error original si el refresh falla por otra causa (500)', async () => {
    const m = load((config) =>
      config.url === 'api/token/refresh/' ? { status: 500 } : { status: 401 }
    );
    const onUnauthorized = jest.fn();
    m.setRefreshTokenInterceptor(onUnauthorized);

    await expect(m.backend.get('api/trivias/')).rejects.toMatchObject({
      response: { status: 401 },
    });
    expect(onUnauthorized).not.toHaveBeenCalled();
  });

  it('errores que no son 401 se rechazan sin refrescar', async () => {
    const m = load(() => ({ status: 500 }));
    m.setRefreshTokenInterceptor(jest.fn());
    await expect(m.backend.get('x')).rejects.toMatchObject({
      response: { status: 500 },
    });
    expect(m.calls).toHaveLength(1);
  });
});
