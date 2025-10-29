# moodshare
```markdown
# MoodShare

一个最小可运行的心情分享示例应用（前后端分离）。
- 用户可以注册 / 登录（JWT）。
- 每位用户每天最多发布一条心情帖（包含文字 + 可选歌曲链接）。
- 可使用 Docker Compose 一键启动后端与 MongoDB，前端可本地启动开发模式。

状态
- 后端：Node.js + Express + MongoDB (Mongoose)
- 前端：React（简单示例）
- 约定日期格式：YYYY-MM-DD（后端在 dateFor 字段使用此格式）

主要功能
- 注册 / 登录（bcrypt、JWT）
- 发布每日心情（每天仅允许一条）
- 分享歌曲信息（title / artist / url）
- 获取 Feed（最近发布的心情）
- 查询用户当天帖子：GET /api/posts/mine?date=YYYY-MM-DD

目录结构（简要）
- backend/ — Node + Express 后端代码
- frontend/ — React 前端
- docker-compose.yml — 一键启动 MongoDB + 后端（可选）

快速开始（推荐：Docker Compose）
1. 克隆仓库并进入目录：
   git clone https://github.com/CXR-LYL/moodshare.git
   cd moodshare

2. 一键启动（会构建并运行后端与 MongoDB）：
   docker-compose up --build

3. 后端将监听： http://localhost:4000  
   前端在开发时默认： http://localhost:3000（需在 frontend/ 启动）

本地单独运行（不使用 Docker）
1. 启动 MongoDB（本地或 Atlas），并设置 MONGO_URI。
2. 后端：
   cd backend
   cp .env.example .env
   # 编辑 .env 中的 MONGO_URI 和 JWT_SECRET
   npm install
   npm run dev   # 或 npm start

3. 前端：
   cd frontend
   npm install
   npm start

环境变量（backend/.env 或 docker-compose 环境）
- MONGO_URI — MongoDB 连接字符串（例：mongodb://localhost:27017/moodshare）
- JWT_SECRET — 用于签发/验证 JSON Web Token 的密钥
- PORT — 后端端口（默认 4000）

重要 API 参考（HTTP 示例）
- 注册
  POST /api/auth/register
  Content-Type: application/json
  Body:
  {
    "username": "alice",
    "email": "alice@example.com",
    "password": "password123"
  }

- 登录
  POST /api/auth/login
  Body:
  {
    "emailOrUsername": "alice",
    "password": "password123"
  }
  Response:
  {
    "token": "<JWT>",
    "username": "alice"
  }

- 发布心情（需要 Authorization: Bearer <token>）
  POST /api/posts
  Body:
  {
    "mood": "happy",
    "text": "今天很开心",
    "song": { "title": "Song", "artist": "Artist", "url": "http://..." },
    "dateFor": "2025-10-29"    // 可选，默认使用今天 YYYY-MM-DD
  }
  注意：同一用户同一 dateFor 只能发布一次，重复会返回 HTTP 409 并带有提示。

- 获取 Feed（所有用户的最近帖子）
  GET /api/posts
  Response: array of posts (包含 author.username)

- 查询当前用户某日帖子（需要 Authorization）
  GET /api/posts/mine?date=YYYY-MM-DD
  - 若存在则返回该帖（200）
  - 若不存在返回 404

示例 curl（登录后发布）
1) 登录并保存 token：
   curl -s -X POST http://localhost:4000/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"emailOrUsername":"alice","password":"password123"}' | jq

2) 发布今日心情：
   curl -X POST http://localhost:4000/api/posts \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer <token>" \
     -d '{"mood":"happy","text":"今天心情不错","song":{"title":"Song","artist":"Artist","url":"https://..."}}'

注意与建议（安全/生产）
- 在生产环境务必使用 HTTPS。
- JWT_SECRET 必须足够随机并妥善保存（不要提交到仓库）。
- 考虑把 access token 放 httpOnly cookie 而不是 localStorage，或实现 refresh token 流程。
- 对用户输入与上传的 URL 做白名单/格式验证，避免 SSRF/嵌入外部恶意内容。
- 文件/媒体（如音频、图片）建议使用对象存储（S3 等）并对上传做大小限制与病毒检测。

要我帮你做的下一步（可选）
- 我可以把这份 README.md 直接提交到仓库并创建 feature 分支 + PR（如果我有写权限），或把 README 文本复制给你方便手动粘贴。
- 我也可以把 README 扩展为包含 API 文档（OpenAPI/Swagger）、或在 README 中加入开发者运行示例截图。

贡献与许可
- 欢迎提 Issue / PR。
- 默认 LICENSE: MIT（如需其它许可证，请说明）。

作者
- CXR-LYL

```
