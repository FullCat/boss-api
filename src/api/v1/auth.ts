import Router from 'koa-router';
import Resolve from '@/lib/helper';
import { secret, expiresIn, permissionId } from '@/config/config.json';
import usersDao from '@/dao/users';
import { v4 as uuidv4 } from 'uuid';
import jwt from 'jsonwebtoken';
import { autoRefreshToken } from '@/middlewares/jwt';
import { getToken, getUserInfo, getLoginUrl } from '@/core/oidc';
import type { UserClaims } from 'a1-sdk';

const res = new Resolve();

const authRouter = new Router({ prefix: '/api/v1/auth' });

// 登录
authRouter.get('/login', async (ctx) => {
  try {
    const loginUrl = await getLoginUrl();
    if (loginUrl) {
      ctx.redirect(loginUrl);
      return;
    }
    ctx.body = res.fail('', '登录失败');
  } catch (error: any) {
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
    const oidcUserInfo = await getUserInfo(oidcToken.id_token) as UserClaims;

    const { roles } = oidcUserInfo;

    const hasPermission = roles.some((role: any) => role.id === permissionId);
    if (!hasPermission) {
      ctx.body = res.fail('', '你还没有管理权限，请联系系统管理员添加权限');
      return;
    }

    // 查询用户信息
    const [err, userInfo] = await usersDao.getUserByUserId(oidcUserInfo?.sub as string);

    if (err) {
      ctx.body = res.fail(err, '登录失败');
      return;
    }

    let token;

    if (!userInfo) {
      // 用户不存在，创建新用户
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
      // 用户存在，检查是否需要更新用户信息
      const newUserInfo = {
        name: oidcUserInfo.name,
        nickname: oidcUserInfo.nickname,
        avatar: oidcUserInfo.picture || '',
      };

      // 比较用户信息是否有变化
      const hasChanges =
        userInfo.name !== newUserInfo.name ||
        userInfo.nickname !== newUserInfo.nickname ||
        userInfo.avatar !== newUserInfo.avatar;

      let finalUserInfo = userInfo;

      if (hasChanges) {
        // 只有在数据有变化时才更新数据库
        await usersDao.updateUser(oidcUserInfo.sub, newUserInfo);
        finalUserInfo = {
          ...userInfo,
          ...newUserInfo,
        };
      }

      token = jwt.sign(finalUserInfo, secret, {
        expiresIn,
      });
    }
    // 前端页面
    ctx.body = res.json({ token, idToken: oidcToken.id_token });
    // ctx.redirect(`${jumpUrl}?token=${token}`);
  } catch (error: any) {
    ctx.body = res.fail(error, '登录失败');
  }
});

// 获取登录链接
authRouter.get('/getLoginUrl', async (ctx) => {
  const loginUrl = getLoginUrl();
  ctx.body = res.json({ loginUrl });
});

export default authRouter;
