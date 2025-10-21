import React from 'react';
import { MapPin } from 'lucide-react';
import './NotesGrid.css';

interface NotesGridProps {
  viewMode: 'grid' | 'list';
}

const NotesGrid: React.FC<NotesGridProps> = ({ viewMode }) => {
  const quickNotes = [
    { 
      title: '校园图书馆', 
      preview: '这里的自习环境很好，推荐三楼的靠窗位置...', 
      distance: '500米', 
      time: '2小时前',
      rating: 4.8,
      likes: 1200,
      category: '学习'
    },
    { 
      title: '咖啡厅推荐', 
      preview: '拿铁味道不错，WiFi很快，适合工作学习', 
      distance: '1.2公里', 
      time: '昨天',
      rating: 4.5,
      likes: 890,
      category: '美食'
    },
    { 
      title: '公园漫步', 
      preview: '下午的阳光很适合散步，湖边风景很美', 
      distance: '800米', 
      time: '3天前',
      rating: 4.7,
      likes: 1560,
      category: '景点'
    },
    { 
      title: '美食发现', 
      preview: '这家餐厅的披萨很正宗，价格也很合理', 
      distance: '2.1公里', 
      time: '1周前',
      rating: 4.6,
      likes: 2300,
      category: '美食'
    },
    { 
      title: '健身房体验', 
      preview: '设备齐全，教练专业，推荐早上去人少', 
      distance: '1.5公里', 
      time: '2天前',
      rating: 4.4,
      likes: 670,
      category: '生活'
    },
    { 
      title: '书店探店', 
      preview: '有很多小众书籍，环境安静适合阅读', 
      distance: '900米', 
      time: '4天前',
      rating: 4.9,
      likes: 1890,
      category: '学习'
    },
    { 
      title: '电影院', 
      preview: 'IMAX效果很棒，座椅舒适，爆米花好吃', 
      distance: '1.8公里', 
      time: '3天前',
      rating: 4.3,
      likes: 980,
      category: '娱乐'
    },
    { 
      title: '购物中心', 
      preview: '品牌齐全，经常有折扣活动，停车方便', 
      distance: '2.5公里', 
      time: '5天前',
      rating: 4.2,
      likes: 1450,
      category: '生活'
    }
  ];

  return (
    <div className={`notes-container ${viewMode}`}>
      <div className="notes-scrollable">
        {quickNotes.map((note, index) => (
          <div key={index} className="note-card">
            <div className="note-image">
              <div className="image-placeholder">
                <MapPin size={20} />
              </div>
              <div className="note-category">{note.category}</div>
            </div>
            <div className="note-content">
              <div className="note-header">
                <h4 className="note-title">{note.title}</h4>
                <div className="note-rating">
                  ⭐ {note.rating}
                </div>
              </div>
              <p className="note-description">{note.preview}</p>
              <div className="note-meta">
                <span className="note-author">用户{index + 1}</span>
                <div className="note-stats">
                  <span>📍 {note.distance}</span>
                  <span>⭐ {(note.rating * 1000).toLocaleString()}</span>
                  <span>❤️ {note.likes.toLocaleString()}</span>
                </div>
              </div>
              <div className="note-time">{note.time}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default NotesGrid;