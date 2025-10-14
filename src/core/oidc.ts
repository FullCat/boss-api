import { App } from 'a1-sdk-node';
import {
  clientId,
  clientSecret,
  redirectUri,
  endpoint,
} from '@/config/config.json';

let app = new App(endpoint, clientId, clientSecret, redirectUri);

// 获取登录URL
export const getLoginUrl = () => app.oidc.authorization_code.gen_redirect_uri();

// 获取token
export const getToken = async (code: string) =>
  await app.oidc.authorization_code.get_token(code);

// 获取用户信息
export const getUserInfo = async (id_token: string) =>
  await app.oidc.authorization_code.get_userinfo(id_token);

// 获取console token
export const getConsoleToken = async () =>
  await app.oauth.client_credentials.get_token_by_target('console');

export const getVaultToken = async () =>
  await app.oauth.client_credentials.get_token_by_target('vault');
