const ldap = require('ldapjs');

class LdapService {
  constructor(config) {
    this.config = config;
    this.client = null;
  }

  async connect() {
    return new Promise((resolve, reject) => {
      this.client = ldap.createClient({
        url: this.config.url,
        reconnect: true,
      });

      this.client.bind(
        this.config.bindDN,
        this.config.bindCredentials,
        (err) => {
          if (err) {
            this.client.destroy();
            reject(new Error(`LDAP绑定失败: ${err.message}`));
          } else {
            resolve(this.client);
          }
        }
      );

      this.client.on('error', (err) => {
        console.error('LDAP连接错误:', err.message);
      });
    });
  }
  
  async search(base, options) {
    if (!this.client) {
      await this.connect();
    }

    return new Promise((resolve, reject) => {
      const entries = [];
      
      this.client.search(base, options, (err, res) => {
        if (err) {
          reject(new Error(`LDAP搜索失败: ${err.message}`));
          return;
        }

        res.on('searchEntry', (entry) => {
          entries.push(entry.object);
        });

        res.on('error', (searchErr) => {
          reject(new Error(`LDAP搜索错误: ${searchErr.message}`));
        });

        res.on('end', (result) => {
          if (result.status !== 0) {
            reject(new Error(`LDAP搜索结束状态异常: ${result.status}`));
          } else {
            resolve(entries);
            this.client.unbind();
            this.client = null;
            console.log('LDAP连接已关闭');
          }
        });
      });
    });
  }
}

// 配置LDAP连接
const ldapConfig = {
  url: process.env.LDAP_URL || 'ldap://123.249.28.213:1389',
  bindDN: process.env.LDAP_BIND_DN || 'cn=admin,dc=example,dc=org',
  bindCredentials: process.env.LDAP_BIND_PASSWORD || '123456'
};

module.exports = new LdapService(ldapConfig);
