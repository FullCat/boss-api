import Router from 'koa-router';
import Resolve from '@/lib/helper';
import { idp, secret, expiresIn } from '@/config/config.json';
import { fetchClaimsFromIDP } from '@/lib/idp';
import usersDao from '@/dao/users';
import { v4 as uuidv4 } from 'uuid';
import jwt from 'jsonwebtoken';
import { getLoginUrl } from '@/core/loginUrl';

const res = new Resolve();

const applicationRouter = new Router({ prefix: '/api/v1/application' });

// 获取应用列表
applicationRouter.get('/list', async (ctx) => {
  
});

// 获取应用配置相关信息
applicationRouter.get('/config', async (ctx) => {
  const { idToken } = ctx.request.query;

  try {
    const confItem = idp;
    let claims = await fetchClaimsFromIDP('', confItem, idToken as string);
  } catch (error: any) {
    ctx.body = res.fail(error, '获取应用配置相关信息失败');
  }
});
export default applicationRouter;
