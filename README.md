```markdown
# MoodShare (最小可运行示例)

功能：
- 注册 / 登录（JWT）
- 每个用户每天最多发布一条心情帖（包含文字 + 可选歌曲链接）
- 前端会在加载时检测当日是否已发帖并禁用发帖表单
- Docker Compose 可一键启动 MongoDB + 后端

目录结构（简要）：
- backend/ - Node.js + Express 后端
- frontend/ - React 前端

快速开始（使用 Docker Compose，推荐）：
1. 在项目根目录执行：
   docker-compose up --build

2. 后端将监听在 http://localhost:4000
   前端在本地开发模式下默认是 http://localhost:3000（需在 frontend/ 启动）

本地单独启动（不使用 Docker）：
1. 启动 MongoDB（本地或 Mongo Atlas），并设置 BACKEND 的 MONGO_URI 环境变量或修改 backend/.env
2. 后端：
   cd backend
   cp .env.example .env
   # 编辑 .env 中的 MONGO_URI 和 JWT_SECRET
   npm install
   npm run dev   # 需要 nodemon 或使用 npm start

3. 前端：
   cd frontend
   npm install
   npm start

如何测试"每天仅允许一条心情"：
1. 注册并登录
2. 发布一条心情（CreatePost）
3. 再次尝试发布当天心情，应当在前端直接显示"今日已发布"，若绕过前端直接 POST，会收到 409 响应。
```
