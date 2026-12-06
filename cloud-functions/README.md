# 留言板邮件函数

`POST /api/message`

## EdgeOne 环境变量

在 EdgeOne Pages 项目设置 → 环境变量中配置：

- `SMTP_HOST`：`smtp.qq.com`
- `SMTP_PORT`：`465`
- `SMTP_USER`：`xemowo@qq.com`
- `SMTP_PASS`：QQ 邮箱 SMTP 授权码（不是登录密码）
- `MAIL_TO`：`xemowo@qq.com`

## QQ 邮箱

1. 登录 mail.qq.com → 设置 → 账号
2. 开启 POP3/IMAP/SMTP 服务
3. 生成授权码，填入 `SMTP_PASS`
4. 授权码只放环境变量，不要提交到仓库

## 本地调试

```bash
npm install -g edgeone@latest
edgeone pages dev
```

访问 `http://localhost:8088`，函数和静态页面同源，`/api/message` 可直接用。

## 路由

文件路径即路由：`cloud-functions/api/message.js` → `POST /api/message`。
