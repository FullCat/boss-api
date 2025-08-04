// import { clientId, loginUrl, redirectUri } from '@/config/config.json';
import {App} from 'a1-sdk-node'

let app = new App('http://a1.com/', 'example', 'example', 'http://127.0.0.1:3000/callback');

export const getLoginUrl = () =>
  app.oidc.authorization_code.gen_redirect_uri()
