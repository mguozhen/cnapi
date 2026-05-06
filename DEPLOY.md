# CNAPI Production Deploy — Vercel + Railway + Cloudflare

参考 ai-crypto-claw 的部署模板。预计 30 分钟从零到上线。

```
cnapi.io          → Vercel (Next.js)        ← 落地页 + Stripe
api.cnapi.io      → Railway (one-api)       ← AI 网关
admin.cnapi.io    → Railway (one-api 同实例) ← 后台管理
```

---

## 一、部署 Gateway（Railway）— 先做这个

### 1.1 创建 Railway 项目

```bash
cd ~/cnapi/gateway
railway login           # 已登录跳过
railway init            # 项目名: cnapi-gateway
railway up              # 推 Dockerfile，会自动 build & deploy
```

### 1.2 加 Persistent Volume

Railway dashboard → cnapi-gateway → Settings → Volumes → Add Volume：
- Mount path: `/data`
- Size: 1 GB（够用）

### 1.3 加自定义域名

Railway dashboard → Settings → Networking → Add Custom Domain：
- `api.cnapi.io`
- `admin.cnapi.io`（同一个服务，两个域名）

Railway 会显示 CNAME target，记下来填到 Cloudflare。

---

## 二、配 Cloudflare DNS

登录 Cloudflare → cnapi.io → DNS → 添加：

```
api.cnapi.io        CNAME   <Railway 给的 target>     DNS only (灰云)
admin.cnapi.io      CNAME   <Railway 给的 target>     DNS only (灰云)
cnapi.io            A       76.76.21.21               DNS only  ← Vercel 默认 IP
www.cnapi.io        CNAME   cname.vercel-dns.com      DNS only
```

⚠ **首次部署**全部用灰云让 SSL 证书顺利下发。生效后再决定是否开橙云（CDN）。

---

## 三、初始化 one-api

### 3.1 浏览器打开 https://admin.cnapi.io
- 默认账号 `root` / `123456`
- **立即改密码**（右上角设置）

### 3.2 拿 admin token
- 个人设置 → 生成 Access Token → 拷贝（32 字符）

### 3.3 配置 channels

控制台 → 渠道 → 新建：

**Qwen via DashScope**：
- 类型：阿里通义千问
- 名称：Qwen 4折批发
- 密钥：你的 DASHSCOPE_API_KEY
- 模型：`qwen-max,qwen-plus,qwen-turbo,qwen-long,qwen2.5-72b-instruct`

**DeepSeek**：
- 类型：DeepSeek
- 密钥：你的 DEEPSEEK_API_KEY
- 模型：`deepseek-chat,deepseek-reasoner`

### 3.4 设倍率（可选，先用默认）
设置 → 操作设置 → 模型倍率：

```json
{
  "qwen2.5-72b-instruct": 1.5,
  "qwen-max": 1.5,
  "qwen-plus": 1.5,
  "qwen-turbo": 1.5,
  "qwen-long": 1.5,
  "deepseek-chat": 1.0,
  "deepseek-reasoner": 1.0
}
```

---

## 四、部署 Web（Vercel）

### 4.1 推到 GitHub

```bash
cd ~/cnapi
git init
git add .
git commit -m "Initial CNAPI"
gh repo create cnapi --private --source=. --push
```

### 4.2 导入到 Vercel

```bash
cd ~/cnapi/web
npx vercel              # 第一次需要登录
# Setup and deploy?  → Y
# Which scope?         → 你的账号
# Link to existing?    → N
# Project name?        → cnapi
# Directory?           → ./ (web 目录)
# Auto-detect framework → Next.js ✓
```

### 4.3 添加环境变量（Vercel dashboard）

Project → Settings → Environment Variables：

```
STRIPE_SECRET_KEY        sk_live_xxx (或 sk_test_xxx 测试)
STRIPE_WEBHOOK_SECRET    whsec_xxx  (Stripe webhook 配完后填)
ONEAPI_URL               https://api.cnapi.io
ONEAPI_ADMIN_TOKEN       <第 3.2 步生成的 token>
ONEAPI_QUOTA_PER_UNIT    500000
ADMIN_TOKEN              <openssl rand -hex 32 生成>
NEXT_PUBLIC_BASE_URL     https://cnapi.io
NEXT_PUBLIC_API_URL      https://api.cnapi.io
```

### 4.4 添加自定义域名

Vercel project → Settings → Domains → Add：
- `cnapi.io`
- `www.cnapi.io`

按提示在 Cloudflare 加 DNS（已在第二步完成）。

---

## 五、配 Stripe

### 5.1 注册 + 拿 keys
[stripe.com](https://stripe.com) → Dashboard → Developers → API Keys
- 拷贝 `sk_test_xxx` 或 `sk_live_xxx`

### 5.2 设 Webhook
Webhooks → Add endpoint：
- URL: `https://cnapi.io/api/billing/webhook`
- Event: `checkout.session.completed`
- 拿到 `whsec_xxx`

把这俩 key 填到 Vercel 环境变量（第 4.3 步），然后 redeploy 一次。

---

## 六、端到端测试

### 6.1 测试支付（用 Stripe 测试卡）
```
卡号:  4242 4242 4242 4242
有效期: 任意未来日期
CVC:   任意 3 位
```

### 6.2 看 success 页面是否显示 API key
```
https://cnapi.io/billing/success?session_id=...
```

应该 5-10 秒内出现你的 API key。

### 6.3 用拿到的 key 调一次活的
```bash
curl https://api.cnapi.io/v1/chat/completions \
  -H "Authorization: Bearer sk-..." \
  -H "Content-Type: application/json" \
  -d '{
    "model": "qwen2.5-72b-instruct",
    "messages": [{"role": "user", "content": "Hello!"}]
  }'
```

应该返回 Qwen 的回答。

---

## 七、上线前清单

- [ ] Stripe 切到 Live mode（默认 Test）
- [ ] one-api 改 root 密码 + 关闭注册（设置 → 系统 → 关闭"新用户注册"）
- [ ] one-api 邮件配置（设置 → 邮箱）→ Resend / Mailgun
- [ ] Cloudflare WAF：admin.cnapi.io 限制只允许你的 IP
- [ ] Railway 备份：dashboard → Volumes → enable backups
- [ ] Stripe 通知：Dashboard → Settings → Notifications → 收款邮件提醒
- [ ] Vercel Analytics 启用（免费）

---

## 八、运维命令

```bash
# Railway 日志
railway logs --tail

# Vercel 日志
npx vercel logs https://cnapi.io --follow

# Railway 重启 gateway
railway restart

# 重新部署 web
cd ~/cnapi/web && npx vercel --prod

# Stripe 本地测试 webhook
stripe listen --forward-to https://cnapi.io/api/billing/webhook
```

---

## 目录结构

```
~/cnapi/
├── web/                Next.js → Vercel
│   ├── src/app/
│   │   ├── page.tsx              landing
│   │   ├── billing/success/page.tsx
│   │   └── api/billing/
│   │       ├── checkout/route.ts
│   │       ├── webhook/route.ts
│   │       └── by-session/[id]/route.ts
│   ├── src/lib/oneapi.ts          one-api admin client
│   ├── package.json
│   ├── next.config.ts
│   └── vercel.json
├── gateway/            one-api → Railway
│   ├── Dockerfile
│   └── railway.toml
└── DEPLOY.md           ← this file
```
