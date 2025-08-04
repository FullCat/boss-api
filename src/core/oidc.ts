import {App} from 'a1-sdk-node' 

let app = new App('http://a1.com/', 'example', 'example', 'http://127.0.0.1:3000/callback');

export const getLoginUrl = () =>
  app.oidc.authorization_code.gen_redirect_uri()

export const getToken = async (code: string) =>
  await app.oidc.authorization_code.get_token(code)

export const getUserInfo = async (id_token: string) =>
  await app.oidc.authorization_code.get_userinfo(id_token)