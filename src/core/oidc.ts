import {
  clientId,
  clientSecret,
  redirectUri,
  endpoint
} from '@/config/config.json';

// 使用动态 import 延迟加载 a1-sdk
let app: any;
let oidcClient: any;
let initPromise: Promise<void> | null = null;

async function initializeClients() {
  if (initPromise) {
    return initPromise;
  }
  
  initPromise = (async () => {
    const { protocol } = await import('a1-sdk');
    app = protocol.oauth.new(endpoint, clientId, clientSecret, redirectUri);
    oidcClient = protocol.oidc.new(endpoint, clientId, clientSecret, redirectUri);
  })();
  
  return initPromise;
}

// 获取登录URL
export const getLoginUrl = async () => {
  await initializeClients();
  return oidcClient.authorization_code?.gen_redirect_uri();
};

// 获取token
export const getToken = async (code: string) => {
  await initializeClients();
  return await oidcClient.authorization_code?.fetch_tokens_by_code(code);
};

// 获取用户信息
export const getUserInfo = async (id_token: string) => {
  await initializeClients();
  return await oidcClient.authorization_code?.get_user_claims();
};

// 获取console token
export const getConsoleToken = async () => {
  await initializeClients();
  return await app.client_credentials?.fetch_tokens();
};

export const getVaultToken = async () => {
  await initializeClients();
  return await app.client_credentials?.fetch_tokens();
};