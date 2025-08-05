import Router from 'koa-router';
import Resolve from '@/lib/helper';
import { ldapService } from '@/db/ldapService';
import { autoRefreshToken } from '@/middlewares/jwt';

const res = new Resolve();

const tenantRouter = new Router({ prefix: '/api/v1/tenant' });

// 租户列表
tenantRouter.get('/list', autoRefreshToken, async (ctx) => {
  try {
    const { page = '1', pageSize = '10', keyword } = ctx.query;

    let filter = '(objectClass=*)';
    if (keyword) {
      filter = `(&(objectClass=*)(|(name=*${keyword}*)(email=*${keyword}*)))`;
    }

    const result = await ldapService.searchUsers({
      page: parseInt(page as string),
      pageSize: parseInt(pageSize as string),
      filter: filter,
    });

    ctx.body = res.json(result);
  } catch (err: any) {
    ctx.body = res.fail(err, '获取租户列表失败');
  }
});

export default tenantRouter;
