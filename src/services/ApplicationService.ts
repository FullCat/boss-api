import BaseService from './BaseService';
import { HttpClientConfig } from '@/lib/httpClient';
import { getConsoleToken } from '@/core/oidc';

export interface ApplicationListQuery {
  page?: number;
  page_size?: number;
  name?: string;
  creator_id?: string;
}

export interface ApplicationResponse {
  code: number;
  data: any;
  message: string;
}

class ApplicationService extends BaseService {
  constructor(config: HttpClientConfig = {}) {
    super('ApplicationService', {
      ...config,
    });
  }

  /**
   * 初始化令牌
   */
  private async initToken(): Promise<void> {
    const token = await getConsoleToken();
    this.httpClient.setBearerToken(token);
  }

  /**
   * 获取应用列表
   */
  async getApplicationList(query: ApplicationListQuery = {}): Promise<ApplicationResponse> {
    return this.apiCall('获取应用列表', () =>
      this.httpClient.get<ApplicationResponse>('/api/app/list', { params: query })
    );
  }

  /**
   * 获取应用配置
   */
  async getApplicationConfig(appId: string): Promise<ApplicationResponse> {
    return this.apiCall('获取应用配置', () =>
      this.httpClient.get<ApplicationResponse>(`/api/app/${appId}`)
    );
  }

  /**
   * 根据分类id查询分类详情
   */
  async getCategoryDetail(categoryId: string): Promise<ApplicationResponse> {
    return this.apiCall('获取分类', () =>
      this.httpClient.get<ApplicationResponse>(`/api/knowledge_base/${categoryId}`)
    );
  }
}

export default ApplicationService;