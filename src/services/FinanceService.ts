import BaseService from './BaseService';
import { HttpClientConfig } from '@/lib/httpClient';
import { getVaultToken } from '@/core/oidc';

export interface TopUpRecordsQuery {
  page?: number;
  size?: number;
}

export interface DeductionRecordsQuery {
  page?: number;
  size?: number;
}

export interface RecordsResponse {
  code: number;
  data: any;
  message: string;
}

class FinanceService extends BaseService {
  constructor(config: HttpClientConfig = {}) {
    super('ApplicationService', {
      ...config,
    });
  }

  /**
   * 确保console认证
   */
  private async ensureConsoleAuth(accessToken: string): Promise<void> {
    const consoleToken = await getVaultToken();
    this.setHeader('Authorization', `Bearer ${consoleToken.access_token}`);
  }

  /**
   * 带认证的API调用
   */
  private async authApiCall<T>(
    operation: string,
    accessToken: string,
    apiCall: () => Promise<any>
  ): Promise<T> {
    await this.ensureConsoleAuth(accessToken);
    return this.apiCall(operation, apiCall);
  }

  /**
   * 获取充值记录
   */
  async getTopUpRecords(
    accessToken: string,
    query: TopUpRecordsQuery = {}
  ): Promise<RecordsResponse> {
    return this.authApiCall('获取充值记录', accessToken, () =>
      this.httpClient.get<RecordsResponse>('/api/v1/orders', {
        params: query,
      })
    );
  }

  /**
   * 获取消费记录
   */
  async getDeductionRecords(
    accessToken: string,
    query: DeductionRecordsQuery = {}
  ): Promise<RecordsResponse> {
    return this.authApiCall('获取消费记录', accessToken, () =>
      this.httpClient.get<RecordsResponse>('/api/v1/deductions', {
        params: query,
      })
    );
  }
}

export default FinanceService;
