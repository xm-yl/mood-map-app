// backend/routes/message.routes.ts
import express from 'express';
const { Router, Request, Response } = express;
import { CloudMessageService } from '../services/cloudMessage.service.ts';

const router = Router();

// backend/routes/message.routes.ts

/**
 * 获取消息列表 - 简化版本
 * GET /api/messages?filter=all|unread
 */
router.get('/', async (req: Request, res: Response) => {
  const messageService = new CloudMessageService();
  
  try {
    const { filter } = req.query;
    
    console.log(`📨 获取消息列表, filter: ${filter}`);
    
    const result = await messageService.getUserMessages(filter as 'all' | 'unread');
    
    res.json({
      success: true,
      data: result,
      message: `获取到 ${result.messages.length} 条消息`
    });
  } catch (error) {
    console.error('❌ 获取消息列表失败:', error);
    res.status(500).json({ 
      success: false,
      error: '获取消息列表失败'
    });
  }
});

/**
 * 获取未读消息数量
 * GET /api/messages/unread-count
 */
router.get('/unread-count', async (req: Request, res: Response) => {
  const messageService = new CloudMessageService();
  
  try {
    console.log(`🔔 获取未读消息数量`);
    
    const count = await messageService.getUnreadCount();
    
    res.json({
      success: true,
      data: { count },
      message: `当前有 ${count} 条未读消息`
    });
  } catch (error) {
    console.error('❌ 获取未读消息数量失败:', error);
    res.status(500).json({ 
      success: false,
      error: '获取未读消息数量失败'
    });
  }
});

/**
 * 获取未读消息列表
 * GET /api/messages/unread
 */
router.get('/unread', async (req: Request, res: Response) => {
  const messageService = new CloudMessageService();
  
  try {
    console.log(`📨 获取未读消息列表`);
    
    const messages = await messageService.getUnreadMessages();
    
    res.json({
      success: true,
      data: { messages },
      message: `获取到 ${messages.length} 条未读消息`
    });
  } catch (error) {
    console.error('❌ 获取未读消息列表失败:', error);
    res.status(500).json({ 
      success: false,
      error: '获取未读消息列表失败'
    });
  }
});

/**
 * 标记单条消息为已读
 * PUT /api/messages/:messageId/read
 */
router.put('/:messageId/read', async (req: Request, res: Response) => {
  const messageService = new CloudMessageService();
  
  try {
    const { messageId } = req.params;
    
    console.log(`✅ 标记消息为已读: ${messageId}`);
    
    if (!messageId) {
      return res.status(400).json({ 
        success: false, 
        message: '消息ID不能为空' 
      });
    }
    
    const success = await messageService.markAsRead(messageId);
    
    res.json({
      success,
      message: success ? '标记已读成功' : '标记已读失败'
    });
  } catch (error) {
    console.error('❌ 标记消息已读失败:', error);
    res.status(500).json({ 
      success: false,
      error: '标记消息已读失败'
    });
  }
});

/**
 * 标记所有消息为已读
 * PUT /api/messages/read-all
 */
router.put('/read-all', async (req: Request, res: Response) => {
  const messageService = new CloudMessageService();
  
  try {
    console.log(`✅ 标记所有消息为已读`);
    
    const success = await messageService.markAllAsRead();
    
    res.json({
      success,
      message: success ? '全部标记已读成功' : '全部标记已读失败'
    });
  } catch (error) {
    console.error('❌ 标记所有消息已读失败:', error);
    res.status(500).json({ 
      success: false,
      error: '标记所有消息已读失败'
    });
  }
});

/**
 * 删除单条消息
 * DELETE /api/messages/:messageId
 */
router.delete('/:messageId', async (req: Request, res: Response) => {
  const messageService = new CloudMessageService();
  
  try {
    const { messageId } = req.params;
    
    console.log(`🗑️ 删除消息: ${messageId}`);
    
    if (!messageId) {
      return res.status(400).json({ 
        success: false, 
        message: '消息ID不能为空' 
      });
    }
    
    const success = await messageService.deleteMessage(messageId);
    
    res.json({
      success,
      message: success ? '删除消息成功' : '删除消息失败'
    });
  } catch (error) {
    console.error('❌ 删除消息失败:', error);
    res.status(500).json({ 
      success: false,
      error: '删除消息失败'
    });
  }
});

/**
 * 批量删除消息
 * POST /api/messages/batch-delete
 * Body: { messageIds: string[] }
 */
router.post('/batch-delete', async (req: Request, res: Response) => {
  const messageService = new CloudMessageService();
  
  try {
    const { messageIds } = req.body as { messageIds: string[] };
    
    if (!Array.isArray(messageIds)) {
      return res.status(400).json({
        success: false,
        error: '需要提供 messageIds 数组'
      });
    }
    
    console.log(`🗑️ 批量删除消息: ${messageIds.length} 条`);
    
    const results = [];
    for (const messageId of messageIds) {
      const success = await messageService.deleteMessage(messageId);
      results.push({ messageId, success });
    }
    
    const successCount = results.filter(result => result.success).length;
    
    res.json({
      success: true,
      data: { results },
      message: `成功删除 ${successCount} 条消息`
    });
  } catch (error) {
    console.error('❌ 批量删除消息失败:', error);
    res.status(500).json({ 
      success: false,
      error: '批量删除消息失败'
    });
  }
});

/**
 * 获取消息统计信息
 * GET /api/messages/stats
 */
router.get('/stats', async (req: Request, res: Response) => {
  const messageService = new CloudMessageService();
  
  try {
    console.log(`📊 获取消息统计`);
    
    // 获取各种统计信息
    const [totalResult, unreadCount] = await Promise.all([
      messageService.getUserMessages(1, 1), // 只为了获取总数
      messageService.getUnreadCount()
    ]);
    
    const stats = {
      total: totalResult.total,
      unread: unreadCount,
      read: totalResult.total - unreadCount
    };
    
    res.json({
      success: true,
      data: stats,
      message: '获取消息统计成功'
    });
  } catch (error) {
    console.error('❌ 获取消息统计失败:', error);
    res.status(500).json({ 
      success: false,
      error: '获取消息统计失败'
    });
  }
});

/**
 * 清空所有消息
 * DELETE /api/messages/clear-all
 */
router.delete('/clear-all', async (req: Request, res: Response) => {
  const messageService = new CloudMessageService();
  
  try {
    console.log(`💥 清空所有消息`);
    
    // 先获取所有消息
    const { messages } = await messageService.getUserMessages(1, 1000);
    const messageIds = messages.map(msg => msg.id);
    
    // 批量删除
    let successCount = 0;
    for (const messageId of messageIds) {
      const success = await messageService.deleteMessage(messageId);
      if (success) successCount++;
    }
    
    const success = successCount === messageIds.length;
    
    res.json({
      success,
      message: success ? '清空所有消息成功' : '清空所有消息失败'
    });
  } catch (error) {
    console.error('❌ 清空所有消息失败:', error);
    res.status(500).json({ 
      success: false,
      error: '清空所有消息失败'
    });
  }
});

export default router;