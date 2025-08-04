import Router from 'koa-router';
import Resolve from '@/lib/helper';
import { idp, secret, jumpUrl, expiresIn } from '@/config/config.json';
import { fetchClaimsFromIDP } from '@/lib/idp';
import usersDao from '@/dao/users';
import { v4 as uuidv4 } from 'uuid';
import jwt from 'jsonwebtoken';
import { autoRefreshToken } from '@/middlewares/jwt';
// import { getLoginUrl } from '@/core/loginUrl';
import { getToken, getUserInfo, getLoginUrl } from '@/core/oidc';

const res = new Resolve();

const authRouter = new Router({ prefix: '/api/v1/auth' });

authRouter.get('/login', async (ctx) => {
  const loginUrl = getLoginUrl();
  ctx.redirect(loginUrl);
});

// 校验登录
// authRouter.get('/', async (ctx) => {
//   const { idToken } = ctx.request.query;

//   try {
//     const confItem = idp;
//     let claims = await fetchClaimsFromIDP('', confItem, idToken as string);

//     if (!claims) {
//       ctx.body = res.fail('', '登录失败');
//       return;
//     }

//     // 查询用户信息
//     const [err, userInfo] = await usersDao.getUserByUserId(claims.sub);

//     if (err) {
//       ctx.body = res.fail(err, '登录失败');
//       return;
//     }

//     let token;

//     if (!userInfo) {
//       const addUser = {
//         id: claims.sub,
//         name: claims.name,
//         nickname: claims.nickname,
//         avatar: claims.avatar,
//         address: claims.address,
//         email: claims.email,
//       };
//       await usersDao.create(addUser);
//       token = jwt.sign(addUser, secret, {
//         expiresIn,
//       });
//     } else {
//       token = jwt.sign(userInfo, secret, {
//         expiresIn,
//       });
//     }
//     ctx.response.status = 200;
//     ctx.body = res.json({
//       token,
//       loginUrl: getLoginUrl(),
//     });
//   } catch (error: any) {
//     ctx.body = res.fail(error, '登录失败');
//   }
// });

// 用户信息
authRouter.get('/userinfo', autoRefreshToken, (ctx) => {
  const { id, name, email, nickname, avatar, address } = ctx.state.user;
  if (id) {
    ctx.response.status = 200;
    ctx.body = res.json({
      name,
      id,
      email,
      nickname,
      avatar,
      address,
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
        avatar: oidcUserInfo.avatar,
        address: oidcUserInfo.address,
        email: oidcUserInfo.email,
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
    ctx.redirect(`${jumpUrl}?token=${token}`);
  } catch (error: any) {
    ctx.body = res.fail(error, '登录失败');
  }
});

export default authRouter;
