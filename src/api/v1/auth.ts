import Router from 'koa-router';
import Resolve from '@/lib/helper';
import { secret, expiresIn } from '@/config/config.json';
import usersDao from '@/dao/users';
import { v4 as uuidv4 } from 'uuid';
import jwt from 'jsonwebtoken';
import { autoRefreshToken } from '@/middlewares/jwt';
import { getToken, getUserInfo, getLoginUrl } from '@/core/oidc';

const res = new Resolve();

const authRouter = new Router({ prefix: '/api/v1/auth' });

// 登录
authRouter.get('/login', async (ctx) => {
  try{
    const loginUrl = getLoginUrl();
    ctx.redirect(loginUrl);
  }catch(error: any){
    ctx.body = res.fail(error, '登录失败');
  }
});

// 用户信息
authRouter.get('/userinfo', autoRefreshToken, (ctx) => {
  const { id, name, nickname, avatar } = ctx.state.user;
  if (id) {
    ctx.response.status = 200;
    ctx.body = res.json({
      name,
      id,
      nickname,
      avatar,
    });
  } else {
    ctx.body = res.fail('', '获取用户信息失败');
  }
});

// 登录回调
authRouter.get('/callback', async (ctx) => {
  const { code } = ctx.request.query;

  try {
    const oidcToken = await getToken(code as string);

    if (!oidcToken) {
      ctx.body = res.fail('', '登录失败');
      return;
    }

    // 查询用户信息
    const oidcUserInfo = await getUserInfo(oidcToken.id_token);

    // 查询用户信息
    const [err, userInfo] = await usersDao.getUserByUserId(oidcUserInfo.sub);

    if (err) {
      ctx.body = res.fail(err, '登录失败');
      return;
    }

    let token;

    if (!userInfo) {
      const addUser = {
        id: oidcUserInfo.sub,
        name: oidcUserInfo.name,
        nickname: oidcUserInfo.nickname,
        avatar: oidcUserInfo.picture || '',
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
    // 前端页面
    ctx.body = res.json({token});
    // ctx.redirect(`${jumpUrl}?token=${token}`);
  } catch (error: any) {
    ctx.body = res.fail(error, '登录失败');
  }
});

export default authRouter;
