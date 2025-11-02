import express from 'express';
const { Router, Request, Response } = express;
import { NoteService } from '../services/note.service.ts';

const router = Router();


/**
 * 获取所有笔记
 * GET /api/notes
 */
router.get('/', async (req: Request, res: Response) => {
  const noteService = new NoteService();
  try {
    console.log('📝 收到获取所有笔记请求');
    const notes = await noteService.getNotes();
    console.log(`✅ 返回 ${notes.length} 条笔记`);
    
    res.json({
      success: true,
      data: notes,
      count: notes.length,
      message: `成功获取 ${notes.length} 条笔记`
    });
  } catch (error) {
    console.error('❌ 获取笔记失败:', error);
    res.status(500).json({ 
      success: false,
      error: '获取笔记失败',
      message: '服务器内部错误'
    });
  }
});

/**
 * 创建新笔记
 * POST /api/notes
 * Body: {title, content, latitude, longitude, category }
 */
router.post('/', async (req: Request, res: Response) => {
  const noteService = new NoteService();
  try {
    console.log('📝 收到创建笔记请求:', req.body);
    // 🔧 先断言为 unknown，再断言为目标类型
    const body = req.body as unknown as {
      title?: string;
      content: string;
      latitude: number;
      longitude: number;
      category?: string;
      isPublic?: boolean;
      isRemoteMode?: boolean;
      locationDeviation?: number | null;
      actualLatitude?: number | null;
      actualLongitude?: number | null;
      gridId?: string | null;
      tags?: string[];
    };
    const {
      title,
      content, 
      latitude, 
      longitude, 
      category, 
      isPublic,
      isRemoteMode,
      locationDeviation,
      actualLatitude,
      actualLongitude,
      gridId,
      tags
    } = body;
    
    // 参数验证
    if (!content || !content.trim()) {
      return res.status(400).json({
        success: false,
        error: '内容不能为空'
      });
    }
    
    if (latitude === undefined || longitude === undefined) {
      return res.status(400).json({
        success: false,
        error: '需要提供经纬度坐标'
      });
    }
    
    const note = await noteService.createNote({
      title: title|| content.substring(0, 20) + '...',
      content: content.trim(),
      latitude: latitude,
      longitude: longitude,
      category: category?.trim() || '未分类',
      isPublic: isPublic ?? true,                    
      isRemoteMode: isRemoteMode ?? false,           
      locationDeviation: locationDeviation || null,  
      actualLatitude: actualLatitude || null,        
      actualLongitude: actualLongitude || null,      
      gridId: gridId || null,                        
      tags: tags || [],                              
    });
    
    console.log('✅ 笔记创建成功:', note);
    
    res.status(201).json({
      success: true,
      data: note,
      message: '笔记创建成功'
    });
  } catch (error) {
    console.error('❌ 创建笔记失败:', error);
    res.status(500).json({ 
      success: false,
      error: '创建笔记失败',
      message: '服务器内部错误'
    });
  }
});

/**
 * 获取附近笔记
 * GET /api/notes/nearby?lat=30.55&lng=114.30&radius=1000
 */
router.get('/nearby', async (req: Request, res: Response) => {
  const noteService = new NoteService();
  try {
    const { lat, lng, radius = 1000 } = req.query;
    
    console.log(`📍 查询附近笔记: lat=${lat}, lng=${lng}, radius=${radius}`);
    
    if (!lat || !lng) {
      return res.status(400).json({
        success: false,
        error: '需要提供 lat 和 lng 参数'
      });
    }
    
    const notes = await noteService.getNearbyNotes(
      parseFloat(lat as string),
      parseFloat(lng as string),
      parseFloat(radius as string)
    );
    
    console.log(`✅ 找到 ${notes.length} 条附近笔记`);
    
    res.json({
      success: true,
      data: notes,
      count: notes.length,
      message: `在指定位置附近找到 ${notes.length} 条笔记`
    });
  } catch (error) {
    console.error('❌ 获取附近笔记失败:', error);
    res.status(500).json({ 
      success: false,
      error: '获取附近笔记失败',
      message: '服务器内部错误'
    });
  }
});

/**
 * 根据ID获取单个笔记
 * GET /api/notes/:id
 */
router.get('/:id', async (req: Request, res: Response) => {
  const noteService = new NoteService();
  try {
    const { id } = req.params;
    console.log(`📝 请求笔记 ID: ${id}`);
    
    const note = await noteService.getNoteById(id);
    
    if (!note) {
      return res.status(404).json({
        success: false,
        error: '笔记不存在'
      });
    }
    
    res.json({
      success: true,
      data: note
    });
  } catch (error) {
    console.error('❌ 获取笔记详情失败:', error);
    res.status(500).json({ 
      success: false,
      error: '获取笔记详情失败'
    });
  }
});

export default router;