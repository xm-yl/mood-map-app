import express from 'express';
import cors from 'cors';
import noteRoutes from './routes/notes.ts';
import favoriteRoutes from './routes/favorite.routes.ts';
import messageRoutes from './routes/message.routes.ts'
import { initializeDatabase } from '../core/database/init.ts';

const app = express();

// 中间件
app.use(cors());
app.use(express.json()); // 解析 application/json
app.use(express.urlencoded({ extended: true })); // 解析 applicati

// 日志中间件
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// 异步启动函数
async function startServer() {
  try {
    // 🗄️ 统一初始化数据库（无论什么环境）
    console.log('🗄️ 初始化数据库...');
    await initializeDatabase();
    console.log('✅ 数据库准备就绪');

    // 路由
    app.use('/api/notes', noteRoutes);
    app.use('/api/favorites', favoriteRoutes);
    app.use('/api/messages', messageRoutes);

    // 健康检查端点
    app.get('/health', (req, res) => {
      res.json({ 
        status: 'ok', 
        message: 'MoodMap 后端服务运行正常',
        timestamp: new Date().toISOString()
      });
    });

    // 启动服务器
    const PORT = process.env.PORT || 3001;
    app.listen(PORT, () => {
      console.log('🎯 MoodMap 后端服务启动成功!');
      console.log(`📍 地址: http://localhost:${PORT}`);
    });
    
  } catch (error) {
    console.error('❌ 启动失败:', error);
    process.exit(1);
  }
}

// 🚀 启动服务
startServer();