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
    this.config = {
      url: ldapUrl || 'ldap://123.249.28.213:1389',
      bindDN: ldapBindDN || 'cn=admin,dc=example,dc=org',
      bindPassword: ldapPassword || '123456',
      userBaseDN: ldapUserBaseDN || 'ou=users,dc=example,dc=org',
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
    } = options;

    await this.connect();

    return new Promise((resolve, reject) => {
      const entries: User[] = [];
      const startIndex = (page - 1) * pageSize;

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
        paged: true,
        sizeLimit: pageSize,
        timeLimit: 10,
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
          entries.push(user);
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
            resolve({
              total: entries.length,
              page,
              pageSize,
              data: entries,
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
