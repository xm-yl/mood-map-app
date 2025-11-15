import express from 'express';
const { Router, Request, Response } = express;
import { NoteService } from '../services/note.service.ts';
import { CloudSyncService } from '../services/cloudSync.service.ts';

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
  const cloudSyncService = new CloudSyncService();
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
    
    const noteId = await noteService.createNote({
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
    
    console.log('✅ 笔记创建成功:', noteId);

    const createdNote = await noteService.getNoteById(noteId);
  if (!createdNote) {
    throw new Error('笔记创建后未找到');
  }

    
    // 🔥 新增：如果是公开笔记，异步同步到云端
    if (isPublic ?? true) {
      console.log('🔄 开始云同步...');
      // 异步同步，不阻塞响应
      setTimeout(async () => {
        try {
          const localNote = await noteService.getNoteById(noteId);
          if (localNote) {
            const syncSuccess = await cloudSyncService.syncNoteToCloud(localNote);
            console.log('☁️ 云同步结果:', syncSuccess);
          }
        } catch (syncError) {
          console.error('❌ 云同步失败:', syncError);
        }
      }, 100);
    }

    res.status(201).json({
      success: true,
      data: createdNote,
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

/**
 * 删除笔记
 * DELETE /api/notes/:id
 */
router.delete('/:id', async (req: Request, res: Response) => {
  const noteService = new NoteService();
  const cloudSyncService = new CloudSyncService();
  try {
    const { id } = req.params;
    console.log(`🗑️ 删除笔记: ${id}`);
    
    // 先检查笔记是否存在
    const note = await noteService.getNoteById(id);
    if (!note) {
      return res.status(404).json({
        success: false,
        error: '笔记不存在'
      });
    }
    
    // 如果是公开笔记，先从云端删除
    if (note.isPublic) {
      await cloudSyncService.deleteCloudNote(id);
    }
    
    // 然后删除本地笔记
    const success = await noteService.deleteNote(id);
    
    if (success) {
      res.json({
        success: true,
        message: '笔记删除成功'
      });
    } else {
      res.status(500).json({
        success: false,
        error: '删除笔记失败'
      });
    }
  } catch (error) {
    console.error('❌ 删除笔记失败:', error);
    res.status(500).json({ 
      success: false,
      error: '删除笔记失败'
    });
  }
});


// 新增的云同步路由使用 CloudSyncService 直接操作
router.post('/:id/sync', async (req: Request, res: Response) => {
  const noteService = new NoteService();
  const cloudSyncService = new CloudSyncService(); // 直接创建实例
  try {
    const { id } = req.params;
    console.log(`☁️ 同步笔记到云端: ${id}`);
    
    // 获取本地笔记
    const localNote = await noteService.getNoteById(id);
    if (!localNote) {
      return res.status(404).json({
        success: false,
        error: '笔记不存在'
      });
    }
    
    // 使用 CloudSyncService 直接同步
    const success = await cloudSyncService.syncNoteToCloud(localNote);
    
    if (success) {
      res.json({
        success: true,
        message: '笔记同步到云端成功'
      });
    } else {
      res.status(500).json({
        success: false,
        error: '同步到云端失败'
      });
    }
  } catch (error) {
    console.error('❌ 同步笔记失败:', error);
    res.status(500).json({ 
      success: false,
      error: '同步笔记失败'
    });
  }
});

/**
 * 更新笔记的公开状态
 * PATCH /api/notes/:id/visibility
 * Body: { isPublic: boolean }
 */
router.patch('/:id/visibility', async (req: Request, res: Response) => {
  const noteService = new NoteService();
  const cloudSyncService = new CloudSyncService();
  
  try {
    const { id } = req.params;
    const { isPublic } = req.body as { isPublic: boolean };
    
    console.log(`🔄 更新笔记可见性: ${id}, isPublic: ${isPublic}`);
    
    if (typeof isPublic !== 'boolean') {
      return res.status(400).json({
        success: false,
        error: 'isPublic 参数必须为布尔值'
      });
    }
    
    // 1. 先获取当前笔记状态
    const currentNote = await noteService.getNoteById(id);
    if (!currentNote) {
      return res.status(404).json({
        success: false,
        error: '笔记不存在'
      });
    }
    
    // 2. 更新本地数据库
    const database = (await noteService.getDb()).getInstance();
    const stmt = database.prepare('UPDATE notes SET is_public = ? WHERE id = ?');
    const result = stmt.run(isPublic ? 1 : 0, id);
    
    if (result.changes === 0) {
      return res.status(500).json({
        success: false,
        error: '更新失败'
      });
    }
    
    console.log(`✅ 本地状态更新成功: ${id} -> ${isPublic}`);
    
    // 3. 处理云端同步
    if (isPublic) {
      // 设置为公开：同步到云端
      console.log('🔄 开始同步到云端...');
      setTimeout(async () => {
        try {
          const updatedNote = await noteService.getNoteById(id);
          if (updatedNote) {
            const syncSuccess = await cloudSyncService.syncNoteToCloud(updatedNote);
            console.log(`☁️ 公开笔记同步结果: ${syncSuccess ? '成功' : '失败'}`);
          }
        } catch (syncError) {
          console.error('❌ 云同步失败:', syncError);
        }
      }, 100);
    } else {
      // 设置为私有：从云端删除
      console.log('🗑️ 从云端删除笔记...');
      setTimeout(async () => {
        try {
          const deleteSuccess = await cloudSyncService.deleteCloudNote(id);
          console.log(`☁️ 私有笔记删除结果: ${deleteSuccess ? '成功' : '失败'}`);
        } catch (deleteError) {
          console.error('❌ 云端删除失败:', deleteError);
        }
      }, 100);
    }
    
    res.json({
      success: true,
      message: isPublic ? '笔记已设为公开' : '笔记已设为私密',
      data: {
        id,
        isPublic,
        previousState: currentNote.isPublic
      }
    });
    
  } catch (error) {
    console.error('❌ 更新笔记可见性失败:', error);
    res.status(500).json({
      success: false,
      error: '更新失败'
    });
  }
});

// 在 notes.routes.ts 中添加
router.get('/cloud/public', async (req: Request, res: Response) => {
  const cloudSyncService = new CloudSyncService();
  
  try {
    console.log('☁️ 获取云端公开笔记请求');
    
    const { page = 1, pageSize = 20 } = req.query;
    
    const cloudNotes = await cloudSyncService.getPublicNotes(
      parseInt(page as string),
      parseInt(pageSize as string)
    );
    
    res.json({
      success: true,
      data: cloudNotes,
      count: cloudNotes.length,
      message: `获取到 ${cloudNotes.length} 条公开笔记`
    });
    
  } catch (error) {
    console.error('❌ 获取云端笔记失败:', error);
    res.status(500).json({
      success: false,
      error: '获取云端笔记失败'
    });
  }
});

/**
 * 根据ID获取云端笔记
 * GET /api/notes/cloud/:noteId
 */
router.get('/cloud/:noteId', async (req: Request, res: Response) => {
  const cloudSyncService = new CloudSyncService();
  
  try {
    const { noteId } = req.params;
    
    console.log(`☁️ 获取云端笔记: ${noteId}`);
    
    const note = await cloudSyncService.getNoteById(noteId);
    
    if (note) {
      res.json({
        success: true,
        data: note,
        message: '获取云端笔记成功'
      });
    } else {
      res.status(404).json({
        success: false,
        error: '云端笔记不存在'
      });
    }
  } catch (error) {
    console.error('❌ 获取云端笔记失败:', error);
    res.status(500).json({ 
      success: false,
      error: '获取云端笔记失败'
    });
  }
});

/**
 * 批量获取云端笔记
 * POST /api/notes/cloud/batch
 * Body: { noteIds: string[] }
 */
router.post('/cloud/batch', async (req: Request, res: Response) => {
  const cloudSyncService = new CloudSyncService();
  
  try {
    const { noteIds } = req.body as { noteIds: string[] };
    
    if (!Array.isArray(noteIds)) {
      return res.status(400).json({
        success: false,
        error: '需要提供 noteIds 数组'
      });
    }
    
    console.log(`☁️ 批量获取云端笔记: ${noteIds.length} 条`);
    
    const notes = await cloudSyncService.getNotesByIds(noteIds);
    
    res.json({
      success: true,
      data: notes,
      message: `成功获取 ${notes.length} 条云端笔记`
    });
  } catch (error) {
    console.error('❌ 批量获取云端笔记失败:', error);
    res.status(500).json({ 
      success: false,
      error: '批量获取云端笔记失败'
    });
  }
});

export default router;