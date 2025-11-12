// backend/routes/favorite.routes.ts
import express from 'express';
const { Router, Request, Response } = express;
import { FavoriteService } from '../services/favorite.service.ts';

const router = Router();

/**
 * 收藏笔记
 * POST /api/favorites/:noteId
 */
router.post('/:noteId', async (req: Request, res: Response) => {
  const favoriteService = new FavoriteService();
  
  try {
    const { noteId } = req.params;
    console.log(`❤️ 收藏笔记: ${noteId}`);
    
    const success = await favoriteService.addFavorite(noteId);
    
    res.json({
      success,
      message: success ? '收藏成功' : '收藏失败'
    });
  } catch (error) {
    console.error('❌ 收藏笔记失败:', error);
    res.status(500).json({ 
      success: false,
      error: '收藏失败'
    });
  }
});

/**
 * 取消收藏笔记
 * DELETE /api/favorites/:noteId
 */
router.delete('/:noteId', async (req: Request, res: Response) => {
  const favoriteService = new FavoriteService();
  
  try {
    const { noteId } = req.params;
    console.log(`💔 取消收藏笔记: ${noteId}`);
    
    const success = await favoriteService.removeFavorite(noteId);
    
    res.json({
      success,
      message: success ? '取消收藏成功' : '取消收藏失败'
    });
  } catch (error) {
    console.error('❌ 取消收藏失败:', error);
    res.status(500).json({ 
      success: false,
      error: '取消收藏失败'
    });
  }
});

/**
 * 检查收藏状态
 * GET /api/favorites/:noteId/status
 */
router.get('/:noteId/status', async (req: Request, res: Response) => {
  const favoriteService = new FavoriteService();
  
  try {
    const { noteId } = req.params;
    
    const isFavorited = await favoriteService.isFavorite(noteId);
    
    res.json({
      success: true,
      data: { isFavorited }
    });
  } catch (error) {
    console.error('❌ 检查收藏状态失败:', error);
    res.status(500).json({ 
      success: false,
      error: '检查收藏状态失败'
    });
  }
});

/**
 * 获取用户收藏列表
 * GET /api/favorites
 */
router.get('/', async (req: Request, res: Response) => {
  const favoriteService = new FavoriteService();
  
  try {
    const favorites = await favoriteService.getFavorites();
    
    res.json({
      success: true,
      data: favorites,
      count: favorites.length,
      message: `获取到 ${favorites.length} 个收藏`
    });
  } catch (error) {
    console.error('❌ 获取收藏列表失败:', error);
    res.status(500).json({ 
      success: false,
      error: '获取收藏列表失败'
    });
  }
});

/**
 * 批量检查收藏状态
 * POST /api/favorites/batch-status
 * Body: { noteIds: string[] }
 */
router.post('/batch-status', async (req: Request, res: Response) => {
  const favoriteService = new FavoriteService();
  
  try {
    const { noteIds } = req.body as { noteIds: string[] };
    
    if (!Array.isArray(noteIds)) {
      return res.status(400).json({
        success: false,
        error: '需要提供 noteIds 数组'
      });
    }
    
    const favoriteStatus = await favoriteService.getFavoriteStatus(noteIds);
    
    res.json({
      success: true,
      data: favoriteStatus,
      message: `成功获取 ${Object.keys(favoriteStatus).length} 个笔记的收藏状态`
    });
  } catch (error) {
    console.error('❌ 批量检查收藏状态失败:', error);
    res.status(500).json({ 
      success: false,
      error: '批量检查收藏状态失败'
    });
  }
});

/**
 * 获取云端收藏计数
 * GET /api/favorites/:noteId/cloud-count
 */
router.get('/:noteId/cloud-count', async (req: Request, res: Response) => {
  const favoriteService = new FavoriteService();
  
  try {
    const { noteId } = req.params;
    
    const count = await favoriteService.getCloudFavoriteCount(noteId);
    
    res.json({
      success: true,
      data: { count }
    });
  } catch (error) {
    console.error('❌ 获取云端收藏计数失败:', error);
    res.status(500).json({ 
      success: false,
      error: '获取云端收藏计数失败'
    });
  }
});

/**
 * 批量获取云端收藏计数
 * POST /api/favorites/batch-cloud-counts
 * Body: { noteIds: string[] }
 */
router.post('/batch-cloud-counts', async (req: Request, res: Response) => {
  const favoriteService = new FavoriteService();
  
  try {
    const { noteIds } = req.body as { noteIds: string[] };
    
    if (!Array.isArray(noteIds)) {
      return res.status(400).json({
        success: false,
        error: '需要提供 noteIds 数组'
      });
    }
    
    const counts = await favoriteService.getCloudFavoriteCounts(noteIds);
    
    res.json({
      success: true,
      data: counts,
      message: `成功获取 ${Object.keys(counts).length} 个笔记的云端收藏计数`
    });
  } catch (error) {
    console.error('❌ 批量获取云端收藏计数失败:', error);
    res.status(500).json({ 
      success: false,
      error: '批量获取云端收藏计数失败'
    });
  }
});

export default router;