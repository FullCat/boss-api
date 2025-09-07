import Router from 'koa-router';
import Resolve from '@/lib/helper';
import { costConfig } from '@/config/config.json';

const res = new Resolve();

const applicationRouter = new Router({ prefix: '/api/v1/config' });

// 获取应用配置相关信息
applicationRouter.get('/cost', async (ctx) => {
  try {
    if (!costConfig) {
      ctx.body = res.fail('', '配置不存在');
      return;
    }
    ctx.body = res.json(costConfig);
  } catch (error: any) {
    ctx.body = res.fail(error, error.message || '获取配置失败');
  }
});
export default applicationRouter;
