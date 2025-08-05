require('module-alias/register');
import koa from 'koa';
import koaBody from 'koa-body';
import Cors from 'koa2-cors';

import authRouter from '@/api/v1/auth';
import tenantRouter from '@/api/v1/tenant';
import applicationRouter from '@/api/v1/application';
import '@/config';
import '@/db';
import { corsHandler } from '@/middlewares/cors';
import { loggerMiddleware } from '@/middlewares/logger';
import { errorHandler, responseHandler } from '@/middlewares/response';

const app = new koa();
// 日志打印
app.use(loggerMiddleware);
// 错误处理
app.use(errorHandler);
// 跨域
app.use(Cors(corsHandler));

// 请求参数解析
app.use(koaBody());

// 注册路由
app.use(authRouter.routes());
app.use(tenantRouter.routes());
app.use(applicationRouter.routes());
// 请求响应处理
app.use(responseHandler);

app.listen(process.env.SERVER_PORT, () => {
  console.log(`http://localhost:${process.env.SERVER_PORT}`);
});
