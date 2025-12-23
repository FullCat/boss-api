import Router from 'koa-router';
import Resolve from '@/lib/helper';
import { ldapService } from '@/db/ldapService';
import { autoRefreshToken } from '@/middlewares/jwt';

const res = new Resolve();

const tenantRouter = new Router({ prefix: '/api/v1/tenant' });

// 租户列表
tenantRouter.get('/list', autoRefreshToken, async (ctx) => {
  try {
    const {
      page = '1',
      pageSize = '10',
      keyword,
      sortBy,
      sortOrder,
    } = ctx.query;

    // 参数验证
    const pageNum = Math.max(1, parseInt(page as string) || 1);
    const pageSizeNum = Math.min(
      500,
      Math.max(1, parseInt(pageSize as string) || 10)
    ); // 限制最大页面大小

    let filter = '(&(objectClass=*)(personStatus=normal))';
    if (keyword) {
      filter = `(&(objectClass=*)(personStatus=normal)(|(displayName=${keyword})(mail=*${keyword}*)))`;
    }

    const result = await ldapService.searchUsers({
      page: pageNum,
      pageSize: pageSizeNum,
      filter: filter,
      sortBy: (sortBy as string) || 'createdAt',
      sortOrder: (sortOrder as 'asc' | 'desc') || 'desc',
    });

    ctx.body = res.json(result);
  } catch (err: any) {
    ctx.body = res.fail(err, '获取租户列表失败');
  }
});

export default tenantRouter;
