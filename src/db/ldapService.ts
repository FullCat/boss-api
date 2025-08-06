import ldap, { AttributeJson } from 'ldapjs';
import dotenv from 'dotenv';
import {
  ldapUrl,
  ldapBindDN,
  ldapPassword,
  ldapUserBaseDN,
} from '@/config/config.json';

dotenv.config();

interface LdapConfig {
  url: string;
  bindDN: string;
  bindPassword: string;
  userBaseDN: string;
}

interface User {
  id: string;
  kind: string;
  cn: string;
  sn: string;
  mail: string;
  avatar: string;
  postalAddress: string;
  telephoneNumber: string;
  totp: string;
  userPassword: string;
  googleId: string;
  wechatOpenid: string;
  appleSub: string;
  source: string;
  createdAt: string;
  updatedAt: string;
}

interface SearchOptions {
  page?: number;
  pageSize?: number;
  filter?: string;
  attributes?: string[];
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

interface PaginatedResult<T> {
  total: number;
  page: number;
  pageSize: number;
  data: T[];
}

function arrayToObject(items: AttributeJson[]): Record<string, any> {
  return items.reduce((acc, item) => {
    // 取value数组的第一个元素作为值
    acc[item.type] = item.values[0];
    return acc;
  }, {} as Record<string, any>);
}

export class LdapService {
  private config: LdapConfig;
  private client: ldap.Client | null;

  constructor() {
    console.log(ldapUrl, ldapBindDN, ldapPassword, ldapUserBaseDN);
    this.config = {
      url: ldapUrl || '',
      bindDN: ldapBindDN || '',
      bindPassword: ldapPassword || '',
      userBaseDN: ldapUserBaseDN || '',
    };
    this.client = null;
  }

  private async connect(): Promise<ldap.Client> {
    if (this.client) return this.client;

    return new Promise((resolve, reject) => {
      this.client = ldap.createClient({
        url: this.config.url,
        reconnect: true,
      });

      this.client.bind(this.config.bindDN, this.config.bindPassword, (err) => {
        if (err) {
          this.client?.destroy();
          this.client = null;
          reject(new Error(`LDAP bind failed: ${err.message}`));
        } else {
          resolve(this.client as ldap.Client);
        }
      });

      this.client.on('error', (err: Error) => {
        console.error('LDAP connection error:', err.message);
        this.client = null;
      });
    });
  }

  private async disconnect(): Promise<void> {
    if (this.client) {
      return new Promise((resolve) => {
        this.client?.unbind(() => {
          this.client = null;
          resolve();
        });
      });
    }
  }

  public async searchUsers(
    options: SearchOptions
  ): Promise<PaginatedResult<User>> {
    const {
      page = 1,
      pageSize = 10,
      filter = '(objectClass=*)',
      attributes = [],
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = options;

    await this.connect();

    return new Promise((resolve, reject) => {
      const allEntries: User[] = [];

      const searchOptions: ldap.SearchOptions = {
        filter: filter,
        scope: 'sub',
        attributes:
          attributes.length > 0
            ? attributes
            : [
                'id',
                'kind',
                'cn',
                'sn',
                'mail',
                'avatar',
                'postalAddress',
                'telephoneNumber',
                'totp',
                'userPassword',
                'googleId',
                'wechatOpenid',
                'appleSub',
                'source',
                'createdAt',
                'updatedAt',
              ],
        sizeLimit: 0, // 获取所有数据
        timeLimit: 30,
      };

      this.client?.search(this.config.userBaseDN, searchOptions, (err, res) => {
        if (err) {
          this.disconnect();
          reject(new Error(`LDAP search failed: ${err.message}`));
          return;
        }
        // ldap.SearchEntry
        res.on('searchEntry', (entry: ldap.SearchEntry) => {
          const user = this.mapLdapEntryToUser(
            arrayToObject(entry.json.attributes)
          );
          allEntries.push(user);
        });

        res.on('error', (searchErr: Error) => {
          this.disconnect();
          reject(new Error(`LDAP search error: ${searchErr.message}`));
        });
        // ldap.SearchCallbackResponse
        res.on('end', (result: any) => {
          this.disconnect();
          if (result.status !== 0) {
            reject(
              new Error(`LDAP search ended with status: ${result.status}`)
            );
          } else {
            // 根据指定字段进行排序
            allEntries.sort((a, b) => {
              const getFieldValue = (user: User, field: string): any => {
                return (user as any)[field] || '';
              };

              const valueA = getFieldValue(a, sortBy);
              const valueB = getFieldValue(b, sortBy);

              // 如果是日期字段，特殊处理
              if (sortBy === 'createdAt' || sortBy === 'updatedAt') {
                const dateA = new Date(valueA === 'none' ? 0 : valueA);
                const dateB = new Date(valueB === 'none' ? 0 : valueB);
                const comparison = dateB.getTime() - dateA.getTime();
                return sortOrder === 'desc' ? comparison : -comparison;
              }

              // 字符串排序
              const comparison = String(valueA).localeCompare(String(valueB));
              return sortOrder === 'desc' ? -comparison : comparison;
            });

            // 在内存中进行分页
            const startIndex = (page - 1) * pageSize;
            const endIndex = startIndex + pageSize;
            const paginatedData = allEntries.slice(startIndex, endIndex);

            resolve({
              total: allEntries.length,
              page,
              pageSize,
              data: paginatedData,
            });
          }
        });
      });
    });
  }

  private mapLdapEntryToUser(entry: any): User {
    return {
      id: entry.id || 'none',
      kind: entry.kind || 'normal',
      cn: entry.cn || 'none',
      sn: entry.sn || 'none',
      mail: entry.mail || 'none',
      avatar: entry.avatar || 'none',
      postalAddress: entry.postalAddress || 'none',
      telephoneNumber: entry.telephoneNumber || 'none',
      totp: entry.totp || 'none',
      userPassword: entry.userPassword || 'none',
      googleId: entry.googleId || 'none',
      wechatOpenid: entry.wechatOpenid || 'none',
      appleSub: entry.appleSub || 'none',
      source: entry.source || 'default',
      createdAt: entry.createdAt || 'none',
      updatedAt: entry.updatedAt || 'none',
    };
  }
}

// Singleton instance
export const ldapService = new LdapService();
