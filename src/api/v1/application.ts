import Router from 'koa-router';
import Resolve from '@/lib/helper';
import { applicationService } from '@/services';
import { autoRefreshToken } from '@/middlewares/jwt';
import { getConsoleToken } from '@/core/oidc';
import ApplicationService from '@/services/ApplicationService';
import { consoleDomain } from '@/config/config.json';

const res = new Resolve();

const applicationRouter = new Router({ prefix: '/api/v1/application' });

// 获取应用列表
applicationRouter.get('/list', autoRefreshToken, async (ctx) => {
  try {
    const { page = '1', pageSize = '10', name, creatorId } = ctx.query;
    const consoleToken = await getConsoleToken();
    const applicationService = new ApplicationService({
      baseURL: consoleDomain || '',
    });
    applicationService.setAuthToken(consoleToken.access_token);
    const result = await applicationService.getApplicationList({
      page: parseInt(page as string),
      page_size: parseInt(pageSize as string),
      name: name as string,
      creator_id: creatorId as string,
    });
    ctx.body = res.json(result.data);
  } catch (error: any) {
    ctx.body = res.fail(error, '获取应用列表失败');
  }
});

// 获取应用配置相关信息
applicationRouter.get('/config', autoRefreshToken, async (ctx) => {
  try {
    const { id } = ctx.query;
    const consoleToken = await getConsoleToken();
    const applicationService = new ApplicationService({
      baseURL: consoleDomain || '',
    });
    applicationService.setAuthToken(consoleToken.access_token);
    const result = await applicationService.getApplicationConfig(id as string);
    const knowledgeIds = result.data.knowledge_base;

    // 批量获取分类详情
    let categoryDetails = await Promise.all(
      knowledgeIds.map((knowledgeId: string) =>
        applicationService.getCategoryDetail(knowledgeId)
      )
    );

    categoryDetails = categoryDetails.map((item: any) => item.data);

    result.data.knowledge_details = categoryDetails;

    ctx.body = res.json(result.data);
  } catch (error: any) {
    ctx.body = res.fail(error, error.message || '获取应用配置失败');
  }
});
export default applicationRouter;
