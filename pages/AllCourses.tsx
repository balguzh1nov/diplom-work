import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { courseService, Course } from '../services/courseService';
import { Play } from 'lucide-react';
import Loader from '../components/Loader';

const AllCourses: React.FC = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCourses = async () => {
      try {
        const data = await courseService.getCourses();
        setCourses(data);
      } catch (error) {
        console.error('Error loading courses:', error);
      } finally {
        setLoading(false);
      }
    };
    loadCourses();
  }, []);

  const getCourseImage = (course: Course) => {
     // Simplified image logic (can be shared utility later)
     const imageMap: Record<string, string> = {
      'JavaScript': 'https://images.unsplash.com/photo-1579468118864-1b9ea3c0db4a?w=400&h=225&fit=crop',
      'React': 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=400&h=225&fit=crop',
      'Python': 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=400&h=225&fit=crop',
      'default': 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=400&h=225&fit=crop'
    };
    return imageMap[course.category] || course.image || imageMap['default'];
  };

  return (
    <div className="space-y-8">
      <div className="text-center max-w-2xl mx-auto">
        <h1 className="text-3xl font-black text-slate-900 mb-4">Каталог курсов</h1>
        <p className="text-lg text-slate-600">
          Исследуйте все доступные материалы и выберите свой следующий шаг в обучении.
        </p>
      </div>

      {loading ? (
        <Loader text="Загрузка курсов..." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {courses.map((course) => (
            <div key={course.id} className="bento-card overflow-hidden group">
              <div className="aspect-video bg-slate-100 relative overflow-hidden">
                  <img
                    src={getCourseImage(course)}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    alt={course.title}
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.src = getCourseImage({ ...course, category: 'default' });
                    }}
                  />
                  <div className="absolute top-4 left-4">
                    <span className="px-3 py-1 bg-white/90 backdrop-blur rounded-full text-[10px] font-black uppercase text-slate-900 shadow-sm">
                      {course.category}
                    </span>
                  </div>
              </div>
              <div className="p-6">
                <h3 className="text-lg font-bold text-slate-900 mb-2 leading-tight min-h-[56px]">{course.title}</h3>
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-4 text-xs font-bold text-slate-400 uppercase tracking-widest">
                    <span>{course.level}</span>
                    <span>•</span>
                    <span>{course.duration}</span>
                  </div>
                </div>
                <button
                  onClick={() => navigate(`/course/${course.id}`)}
                  className="w-full py-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-700 group-hover:bg-indigo-600 group-hover:text-white group-hover:border-indigo-600 transition-all flex items-center justify-center gap-2"
                >
                  <Play className="w-4 h-4 fill-current" /> Подробнее
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AllCourses;
