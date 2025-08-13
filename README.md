# Boss Admin API

> Boss 管理后台 API 服务，基于 Koa.js 构建的企业级后端服务

## 📋 项目简介

Boss Admin API 是一个功能完整的企业管理后台 API 服务，提供以下核心功能：

- 🔐 **用户认证** - 基于 OIDC 协议的单点登录
- 🔒 **JWT 认证** - 安全的 Token 认证机制
- 📊 **日志监控** - 完整的请求日志记录

## 🛠 技术栈

- **框架**: Koa.js + TypeScript
- **数据库**: MongoDB (Mongoose)
- **缓存**: Redis
- **认证**: JWT + OIDC
- **目录服务**: LDAP
- **日志**: Log4js
- **包管理**: pnpm

## 📦 安装依赖

```bash
# 安装依赖
pnpm install
```

## 🚀 启动项目

### 开发环境

```bash
pnpm start:dev
```

### 生产环境

```bash
pnpm start:prod
```

## 🐳 Docker 运行

```bash
# 构建镜像
docker build -t boss-admin-api .

# 运行容器
docker run -p 80:80 boss-admin-api
```

## 📁 项目结构

```
src/
├── api/           # API 路由
│   └── v1/        # v1 版本接口
├── config/        # 配置文件
├── core/          # 核心功能模块
├── dao/           # 数据访问层
├── db/            # 数据库连接
├── lib/           # 工具库
├── middlewares/   # 中间件
├── model/         # 数据模型
├── services/      # 业务服务层
└── utils/         # 工具函数
```

## 🔧 环境配置

### 环境变量

项目需要配置以下环境变量：

- `SERVER_PORT` - 服务端口
- `CURRENT_ENV` - 当前环境 (dev/prod)

### 配置文件 (src/config/config.json)

项目的核心配置通过 `config.json` 文件管理，包含以下配置项：

```json
{
  "mongodb": {
    "host": "127.0.0.1", // MongoDB 主机地址
    "port": 27017, // MongoDB 端口
    "dbName": "boss-admin", // 数据库名称
    "username": "", // 数据库用户名
    "password": "" // 数据库密码
  },
  "secret": "your-jwt-secret", // JWT 签名密钥
  "expiresIn": "2h", // Token 过期时间

  // OIDC 认证配置
  "clientId": "your-client-id",
  "clientSecret": "your-client-secret",
  "endpoint": "https://your-oidc-provider.com",
  "redirectUri": "http://localhost:3050/api/v1/auth/callback",
  "jumpUrl": "http://your-frontend-callback-url.com",

  // 控制台域名
  "consoleDomain": "https://your-console-domain.com",

  // LDAP 配置
  "ldapUrl": "ldap://your-ldap-server.com:1389",
  "ldapPassword": "ldap-admin-password",
  "ldapUserBaseDN": "ou=users,dc=example,dc=org",
  "ldapBindDN": "cn=admin,dc=example,dc=org"
}
```

#### 配置项说明

| 配置项           | 说明                   | 必填 |
| ---------------- | ---------------------- | ---- |
| `mongodb.*`      | MongoDB 数据库连接配置 | ✅   |
| `secret`         | JWT Token 签名密钥     | ✅   |
| `expiresIn`      | JWT Token 过期时间     | ✅   |
| `clientId`       | OIDC 客户端 ID         | ✅   |
| `clientSecret`   | OIDC 客户端密钥        | ✅   |
| `endpoint`       | OIDC 服务端点          | ✅   |
| `redirectUri`    | OIDC 回调地址          | ❌   |
| `jumpUrl`        | 前端回调地址           | ❌   |
| `consoleDomain`  | 控制台域名             | ✅   |
| `ldapUrl`        | LDAP 服务器地址        | ✅   |
| `ldapPassword`   | LDAP 管理员密码        | ✅   |
| `ldapUserBaseDN` | LDAP 用户基础 DN       | ✅   |
| `ldapBindDN`     | LDAP 绑定 DN           | ✅   |

## 📚 API 文档

### 认证相关

- `GET /api/v1/auth/login` - 用户登录
- `GET /api/v1/auth/callback` - OIDC 回调
- `POST /api/v1/auth/getLoginUrl` - 获取登录链接

### 应用管理

- `GET /api/v1/application/list` - 获取应用列表
- `POST /api/v1/application/create` - 创建应用

### 租户管理

- `GET /api/v1/tenant/list` - 获取租户列表

## 👨‍💻 维护者

- **邮箱**: fengtengfei@huanqiu.com
