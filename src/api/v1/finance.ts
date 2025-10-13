import Router from 'koa-router';
import Resolve from '@/lib/helper';
import { autoRefreshToken } from '@/middlewares/jwt';
import jwt from 'jsonwebtoken';
import { secret, vaultDomain } from '@/config/config.json';
import FinanceService from '@/services/FinanceService';
import {
  PaymentMethod,
  getPaymentMethodLabel,
  RechargeType,
  getRechargeTypeLabel,
  PaymentStatus,
  getPaymentStatusLabel,
} from '@/types';
import { formatDate } from '@/utils';

const res = new Resolve();

const financeRouter = new Router({ prefix: '/api/v1/finance' });

// 充值记录查询接口
financeRouter.get('/rechargeRecords', autoRefreshToken, async (ctx) => {
  try {
    const {
      endTime,
      keyword,
      page = '1',
      pageSize = '10',
      rechargeType,
      startTime,
      status,
    } = ctx.query;

    // 获取token
    const token = ctx.get('Authorization').split(' ')[1];
    // 解析token
    const decoded = jwt.verify(token, secret);
    let accessToken = '';
    if (typeof decoded === 'object') {
      accessToken = decoded.a1AccessToken;
    } else {
      accessToken = '';
    }
    if (!accessToken) {
      ctx.body = res.fail('', 'token解析失败');
      return;
    }
    const financeService = new FinanceService({
      baseURL: vaultDomain,
    });
    const recordsResult = await financeService.getTopUpRecords(accessToken, {
      page: parseInt(page as string),
      size: parseInt(pageSize as string),
    });

    if (recordsResult.code !== 0) {
      ctx.body = res.fail(recordsResult.message, '获取充值记录失败');
      return;
    }

    const recordsData = recordsResult.data;
    const recordsList = recordsData.rows;

    const list = recordsList.map((record: any) => {
      return {
        rechargeTime: formatDate(record.created_at),
        orderId: record.order_id,
        tenantName: record.user_name,
        amount: record.amount,
        paymentMethod: record.channel_type || '',
        paymentMethodLabel: getPaymentMethodLabel(
          record.channel_type as PaymentMethod
        ) || '',
        rechargeType: record.trade_type || '',
        rechargeTypeLabel: getRechargeTypeLabel(
          record.trade_type as RechargeType
        ) || '',
        status: record.status,
        statusLabel: getPaymentStatusLabel(record.status as PaymentStatus),
      };
    });

    const result = {
      list,
      total: recordsData.total,
    };

    ctx.body = res.json(result);
  } catch (error: any) {
    ctx.body = res.fail(error, '获取充值记录失败');
  }
});

// 充值记录查询接口
financeRouter.get('/tenantsBills', autoRefreshToken, async (ctx) => {
  try {
    const {
      keyword,
      page = '1',
      pageSize = '10',
      billingItem,
      startTime,
      endTime,
      provider,
    } = ctx.query;

    // 获取token
    const token = ctx.get('Authorization').split(' ')[1];
    // 解析token
    const decoded = jwt.verify(token, secret);
    let accessToken = '';
    if (typeof decoded === 'object') {
      accessToken = decoded.a1AccessToken;
    } else {
      accessToken = '';
    }
    if (!accessToken) {
      ctx.body = res.fail('', 'token解析失败');
      return;
    }
    const financeService = new FinanceService({
      baseURL: vaultDomain,
    });
    const recordsResult = await financeService.getDeductionRecords(
      accessToken,
      {
        page: parseInt(page as string),
        size: parseInt(pageSize as string),
      }
    );

    if (recordsResult.code !== 0) {
      ctx.body = res.fail(recordsResult.message, '获取租户账单失败');
      return;
    }

    const recordsData = recordsResult.data;
    const recordsList = recordsData.rows;

    const list = recordsList.map((record: any) => {
      const { app_name, billing_item, service_provider, consumption_details } = JSON.parse(
        record.description
      );

      let usageDetails = '';
      if (consumption_details) {
        usageDetails = consumption_details.map((item: any) => {
          return `${item.key}: ${item.value}`;
        }).join(', ');
      }

      return {
        id: record.deduction_id,
        billingTime: formatDate(record.consumed_at),
        tenantName: record.user_name,
        appName: app_name,
        billingItem: billing_item,
        provider: service_provider,
        usageDetails,
        amount: record.amount,
      };
    });

    const result = {
      list,
      total: recordsData.total,
    };

    ctx.body = res.json(result);
  } catch (error: any) {
    ctx.body = res.fail(error, '获取租户账单失败');
  }
});

export default financeRouter;
