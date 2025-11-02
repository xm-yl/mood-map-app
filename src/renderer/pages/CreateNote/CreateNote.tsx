import React, { useState } from 'react';
import { noteApi, CreateNoteRequest } from '../../services/noteApi.ts';
import { useLocationStore } from '../../../features/world-map/stores/locationStore.ts';
import { 
  MapPin, 
  X, 
  Camera, 
  Tag, 
  Map,
  Send,
  ChevronLeft
} from 'lucide-react';
import './CreateNote.css';

interface CreateNoteProps {
  onClose: () => void;
  onPublish: (note: any) => void;
}

const CreateNote: React.FC<CreateNoteProps> = ({ onClose, onPublish }) => {
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    category: '',
    location: '',
    isPublic: true,
    tags: [] as string[]
  });

  const [loading, setLoading] = useState(false);
  const categories = ['美食', '景点', '学习', '工作', '生活', '娱乐', '其他'];
  const popularTags = ['推荐', '必去', '隐藏地点', '拍照圣地', '安静', 'WiFi快'];

  //从locationStore 获取坐标信息
  const { getCurrentLocation } = useLocationStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.content) {
      alert('请填写标题和内容');
      return;
    }
    
    setLoading(true);

    try {
      //获取当前位置信息，包括坐标和远程模式等
      const locationInfo = getCurrentLocation();
      // 准备发送到后端的数据
      const noteRequest: CreateNoteRequest = {
        title: formData.title,
        content: formData.content,
        category: formData.category,
        location: formData.location,
        latitude: locationInfo.currentLocation?.latitude || 30.5533, // 暂时使用固定坐标
        longitude: locationInfo.currentLocation?.longitude || 114.3712,
        isPublic: formData.isPublic,
        isRemoteMode: locationInfo.isRemoteMode,           // 添加：默认非远程模式
        locationDeviation: locationInfo.locationDeviation,       // 添加
        actualLatitude: locationInfo.gpsLocation?.latitude || null,          // 添加
        actualLongitude: locationInfo.gpsLocation?.longitude || null,         // 添加
        gridId: "s",                  // 添加
        tags: formData.tags
      };
      
      // 调用后端 API
      const noteId = await noteApi.createNote(noteRequest);
      
      console.log('✅ 笔记发布成功，ID:', noteId);
      
      // 调用父组件的回调
      const publishedNote = {
        id: noteId,
        ...formData,
        createdAt: new Date().toISOString(),
        latitude: 30.5533,
        longitude: 114.3712,
        rating: 0,
        likes: 0
      };
      
      onPublish(publishedNote);
      onClose();
      
    } catch (error) {
      console.error('❌ 发布笔记失败:', error);
      alert('发布失败，请检查网络连接或稍后重试');
    } finally {
      setLoading(false);
    }
  };

  const handleAddTag = (tag: string) => {
    if (!formData.tags.includes(tag)) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, tag]
      }));
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  return (
    <div className="create-note-overlay">
      <div className="create-note-container">
        {/* 头部 */}
        <div className="create-note-header">
          <button className="back-btn" onClick={onClose}>
            <ChevronLeft size={20} />
            <span>返回</span>
          </button>
          <h2>发布新笔记</h2>
          <button className="publish-btn" onClick={handleSubmit}>
            <Send size={16} />
            <span>发布</span>
          </button>
        </div>

        <form className="create-note-form" onSubmit={handleSubmit}>
          {/* 标题 */}
          <div className="form-group">
            <label className="form-label">标题 *</label>
            <input
              type="text"
              className="form-input"
              placeholder="给笔记起个吸引人的标题..."
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              maxLength={50}
            />
            <div className="char-count">{formData.title.length}/50</div>
          </div>

          {/* 内容 */}
          <div className="form-group">
            <label className="form-label">内容 *</label>
            <textarea
              className="form-textarea"
              placeholder="分享你的体验和感受..."
              value={formData.content}
              onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
              rows={6}
              maxLength={500}
            />
            <div className="char-count">{formData.content.length}/500</div>
          </div>

          {/* 分类 */}
          <div className="form-group">
            <label className="form-label">分类</label>
            <div className="category-grid">
              {categories.map(category => (
                <button
                  key={category}
                  type="button"
                  className={`category-option ${formData.category === category ? 'selected' : ''}`}
                  onClick={() => setFormData(prev => ({ ...prev, category }))}
                >
                  <Tag size={14} />
                  {category}
                </button>
              ))}
            </div>
          </div>

          {/* 位置 */}
          <div className="form-group">
            <label className="form-label">位置</label>
            <div className="location-input">
              <MapPin size={16} className="location-icon" />
              <input
                type="text"
                className="form-input"
                placeholder="选择或输入地点位置..."
                value={formData.location}
                onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
              />
              <button type="button" className="map-btn">
                <Map size={16} />
              </button>
            </div>
          </div>

          {/* 标签 */}
          <div className="form-group">
            <label className="form-label">标签</label>
            <div className="tags-section">
              <div className="selected-tags">
                {formData.tags.map(tag => (
                  <span key={tag} className="tag">
                    {tag}
                    <button type="button" onClick={() => handleRemoveTag(tag)}>
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>
              <div className="popular-tags">
                {popularTags.map(tag => (
                  <button
                    key={tag}
                    type="button"
                    className="tag-option"
                    onClick={() => handleAddTag(tag)}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 图片上传 */}
          <div className="form-group">
            <label className="form-label">图片</label>
            <div className="image-upload">
              <div className="upload-placeholder">
                <Camera size={24} />
                <span>点击上传图片</span>
              </div>
            </div>
          </div>

          {/* 隐私设置 */}
          <div className="form-group">
            <label className="form-label">隐私设置</label>
            <div className="privacy-options">
              <label className="radio-option">
                <input
                  type="radio"
                  name="privacy"
                  checked={formData.isPublic}
                  onChange={() => setFormData(prev => ({ ...prev, isPublic: true }))}
                />
                <span className="radio-label">公开</span>
                <span className="radio-description">所有用户可见</span>
              </label>
              <label className="radio-option">
                <input
                  type="radio"
                  name="privacy"
                  checked={!formData.isPublic}
                  onChange={() => setFormData(prev => ({ ...prev, isPublic: false }))}
                />
                <span className="radio-label">私密</span>
                <span className="radio-description">仅自己可见</span>
              </label>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateNote;