import { protocol } from "a1-sdk";

import {
  clientId,
  clientSecret,
  clientId1,
  clientSecret1,
  redirectUri,
  endpoint
} from '@/config/config.json';


let app = protocol.oauth.new(endpoint, clientId, clientSecret, redirectUri);

let oidcClient = protocol.oidc.new(endpoint, clientId1, clientSecret1, redirectUri);

// 获取登录URL
export const getLoginUrl = () => oidcClient.authorization_code?.gen_redirect_uri();

// 获取token
export const getToken = async (code: string) =>
  await oidcClient.authorization_code?.fetch_tokens_by_code(code);

// 获取用户信息
export const getUserInfo = async (id_token: string) =>
  await oidcClient.authorization_code?.get_user_claims();

// 获取console token
export const getConsoleToken = async () =>
  await app.client_credentials?.fetch_tokens();

export const getVaultToken = async () =>
  await app.client_credentials?.fetch_tokens();
