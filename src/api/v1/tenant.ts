import Router from 'koa-router';
import Resolve from '@/lib/helper';
import { idp, secret, expiresIn } from '@/config/config.json';
import { fetchClaimsFromIDP } from '@/lib/idp';
import usersDao from '@/dao/users';
import { v4 as uuidv4 } from 'uuid';
import jwt from 'jsonwebtoken';
import { getLoginUrl } from '@/core/loginUrl';

const res = new Resolve();

const tenantRouter = new Router({ prefix: '/api/v1/tenant' });

// 校验登录
tenantRouter.get('/list', async (ctx) => {
  const { idToken } = ctx.request.query;

  try {
    const confItem = idp;
    let claims = await fetchClaimsFromIDP('', confItem, idToken as string);

    if (!claims) {
      ctx.body = res.fail('', '登录失败');
      return;
    }

    // 查询用户信息
    const [err, userInfo] = await usersDao.getUserByEmail(claims.email);

    if (err) {
      ctx.body = res.fail(err, '登录失败');
      return;
    }

    let token;

    if (!userInfo) {
      const addUser = {
        name: claims.name,
        email: claims.email,
        uid: uuidv4(),
      };
      await usersDao.create(addUser);
      token = jwt.sign(addUser, secret, {
        expiresIn,
      });
    } else {
      token = jwt.sign(userInfo, secret, {
        expiresIn,
      });
    }
    ctx.response.status = 200;
    ctx.body = res.json({
      token,
      loginUrl: getLoginUrl(),
    });
  } catch (error: any) {
    ctx.body = res.fail(error, '登录失败');
  }
});

export default tenantRouter;
