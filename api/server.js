import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { GoogleGenerativeAI } from '@google/generative-ai';
import db from './db.js';
import { runCodeWithTests } from './codeRunner.js';
import { setup } from './setup.js';

const app = express();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production';
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

// Initialize Gemini
let genAI = null;
let model = null;

if (GEMINI_API_KEY) {
  genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
  model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
} else {
  console.warn("⚠️ GEMINI_API_KEY is not set in environment variables. AI features will not work.");
}

// Middleware для проверки JWT токена
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (token == null) return res.sendStatus(401);

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

const optionalAuthenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (token == null) {
    req.user = null;
    return next();
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
        req.user = null;
    } else {
        req.user = user;
    }
    next();
  });
};

app.use(cors());
app.use(express.json());

// --- AI Endpoints ---

// Получение истории чата
app.get('/api/ai/chat/history', authenticateToken, (req, res) => {
  const userId = req.user.id;
  
  db.all('SELECT role, content FROM chat_history WHERE user_id = ? ORDER BY created_at ASC', [userId], (err, rows) => {
    if (err) {
      console.error('Error fetching chat history:', err);
      return res.status(500).json({ error: 'Failed to fetch history' });
    }
    res.json({ history: rows });
  });
});

// Очистка истории чата
app.delete('/api/ai/chat/clear', authenticateToken, (req, res) => {
  const userId = req.user.id;
  
  db.run('DELETE FROM chat_history WHERE user_id = ?', [userId], (err) => {
    if (err) {
      console.error('Error clearing chat history:', err);
      return res.status(500).json({ error: 'Failed to clear history' });
    }
    res.json({ message: 'History cleared' });
  });
});

app.post('/api/ai/chat', authenticateToken, async (req, res) => {
  if (!model) {
    return res.status(503).json({ error: 'AI service not configured (missing API key)' });
  }

  const userId = req.user.id;
  const { message, history } = req.body;

  try {
    // 1. Save User Message
    await new Promise((resolve, reject) => {
      db.run('INSERT INTO chat_history (user_id, role, content) VALUES (?, ?, ?)', [userId, 'user', message], (err) => {
        if (err) reject(err);
        else resolve();
      });
    });

    // Sanitize history: Gemini expects history to start with 'user' role
    let chatHistory = history || [];
    if (chatHistory.length > 0 && chatHistory[0].role === 'model') {
      chatHistory = chatHistory.slice(1);
    }

    const chat = model.startChat({
      history: chatHistory,
      generationConfig: {
        maxOutputTokens: 1000,
      },
    });

    const result = await chat.sendMessage(message);
    const response = await result.response;
    const text = response.text();

    // 2. Save Model Response
    await new Promise((resolve, reject) => {
      db.run('INSERT INTO chat_history (user_id, role, content) VALUES (?, ?, ?)', [userId, 'model', text], (err) => {
        if (err) reject(err);
        else resolve();
      });
    });

    res.json({ text });
  } catch (error) {
    console.error('AI Chat Error:', error);
    res.status(500).json({ error: 'Failed to generate response' });
  }
});

// Получение последнего роадмапа
app.get('/api/ai/roadmap', authenticateToken, (req, res) => {
  const userId = req.user.id;

  db.get('SELECT topic, content, created_at FROM user_roadmaps WHERE user_id = ? ORDER BY created_at DESC LIMIT 1', [userId], (err, row) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    if (!row) {
      return res.json({ roadmap: null });
    }
    try {
      res.json({ 
        roadmap: JSON.parse(row.content), 
        topic: row.topic,
        created_at: row.created_at 
      });
    } catch (e) {
      res.status(500).json({ error: 'Failed to parse roadmap' });
    }
  });
});

app.post('/api/ai/roadmap', authenticateToken, async (req, res) => {
  if (!model) {
    return res.status(503).json({ error: 'AI service not configured' });
  }

  const userId = req.user.id;

  try {
    const { topic } = req.body;
    const prompt = `Create a learning roadmap for the programming topic: "${topic}". 
    IMPORTANT INSTRUCTIONS:
    1. If the topic is NOT related to programming, software engineering, computer science, or IT skills, return ONLY an empty JSON array: [].
    2. All text (titles, descriptions, durations) MUST be in RUSSIAN language.
    3. Return ONLY a valid JSON array of objects. No markdown formatting, no code blocks.
    
    Each object in the array must have:
    - "title": string (step title in Russian)
    - "description": string (brief description in Russian)
    - "duration": string (estimated time in Russian, e.g. "2 недели")
    - "topics": array of strings (key concepts to learn in Russian)
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text();

    // Cleanup potential markdown
    text = text.replace(/```json/g, '').replace(/```/g, '').trim();
    
    // Check validity before saving
    const roadmap = JSON.parse(text);

    // Save to DB
    await new Promise((resolve, reject) => {
      db.run('INSERT INTO user_roadmaps (user_id, topic, content) VALUES (?, ?, ?)', [userId, topic, text], (err) => {
        if (err) reject(err);
        else resolve();
      });
    });

    res.json({ roadmap });
  } catch (error) {
    console.error('AI Roadmap Error:', error);
    res.status(500).json({ error: 'Failed to generate roadmap' });
  }
});

// --- Auth & Data Endpoints ---

// Регистрация пользователя
app.post('/api/auth/register', async (req, res) => {
  try {
    const { firstName, lastName, email, password, confirmPassword } = req.body;

    // Валидация
    if (!firstName || !lastName || !email || !password || !confirmPassword) {
      return res.status(400).json({ error: 'Все поля обязательны' });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ error: 'Пароли не совпадают' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Пароль должен содержать минимум 6 символов' });
    }

    // Проверяем, существует ли пользователь с таким email
    db.get('SELECT id FROM users WHERE email = ?', [email], async (err, row) => {
      if (err) {
        return res.status(500).json({ error: 'Ошибка сервера' });
      }

      if (row) {
        return res.status(400).json({ error: 'Пользователь с таким email уже существует' });
      }

      // Хешируем пароль
      const hashedPassword = await bcrypt.hash(password, 10);

      // Создаем пользователя
      db.run(
        'INSERT INTO users (first_name, last_name, email, password) VALUES (?, ?, ?, ?)',
        [firstName, lastName, email, hashedPassword],
        function(err) {
          if (err) {
            return res.status(500).json({ error: 'Ошибка при создании пользователя' });
          }

          // Создаем JWT токен
          const token = jwt.sign(
            {
              id: this.lastID,
              email: email,
              firstName: firstName,
              lastName: lastName
            },
            JWT_SECRET,
            { expiresIn: '7d' }
          );

          res.status(201).json({
            message: 'Пользователь успешно зарегистрирован',
            token: token,
            user: {
              id: this.lastID,
              firstName,
              lastName,
              email
            }
          });
        }
      );
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
});

// Авторизация пользователя
app.post('/api/auth/login', (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email и пароль обязательны' });
    }

    // Ищем пользователя
    db.get('SELECT * FROM users WHERE email = ?', [email], async (err, user) => {
      if (err) {
        return res.status(500).json({ error: 'Ошибка сервера' });
      }

      if (!user) {
        return res.status(400).json({ error: 'Неверный email или пароль' });
      }

      // Проверяем пароль
      const validPassword = await bcrypt.compare(password, user.password);
      if (!validPassword) {
        return res.status(400).json({ error: 'Неверный email или пароль' });
      }

      // Создаем JWT токен
      const token = jwt.sign(
        {
          id: user.id,
          email: user.email,
          firstName: user.first_name,
          lastName: user.last_name
        },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      res.json({
        message: 'Успешная авторизация',
        token: token,
        user: {
          id: user.id,
          firstName: user.first_name,
          lastName: user.last_name,
          email: user.email
        }
      });
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
});

// Получение профиля пользователя
app.get('/api/auth/profile', authenticateToken, (req, res) => {
  res.json({
    user: {
      id: req.user.id,
      firstName: req.user.firstName,
      lastName: req.user.lastName,
      email: req.user.email
    }
  });
});

// Обновление профиля пользователя
app.put('/api/auth/profile', authenticateToken, (req, res) => {
  try {
    const { firstName, lastName, email } = req.body;
    const userId = req.user.id;

    // Валидация
    if (!firstName || !lastName || !email) {
      return res.status(400).json({ error: 'Все поля обязательны' });
    }

    // Проверка формата email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Некорректный формат email' });
    }

    // Проверяем, не занят ли email другим пользователем
    db.get('SELECT id FROM users WHERE email = ? AND id != ?', [email, userId], (err, row) => {
      if (err) {
        console.error('Error checking email:', err);
        return res.status(500).json({ error: 'Ошибка при проверке email' });
      }

      if (row) {
        return res.status(400).json({ error: 'Email уже используется другим пользователем' });
      }

      // Обновляем профиль
      db.run(
        'UPDATE users SET first_name = ?, last_name = ?, email = ? WHERE id = ?',
        [firstName, lastName, email, userId],
        function(err) {
          if (err) {
            console.error('Error updating profile:', err);
            return res.status(500).json({ error: 'Ошибка при обновлении профиля' });
          }

          if (this.changes === 0) {
            return res.status(404).json({ error: 'Пользователь не найден' });
          }

          // Возвращаем обновленные данные
          res.json({
            message: 'Профиль успешно обновлен',
            user: {
              id: userId,
              firstName,
              lastName,
              email
            }
          });
        }
      );
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Внутренняя ошибка сервера' });
  }
});

// Получение популярных курсов
app.get('/api/courses/popular', (req, res) => {
  db.all('SELECT * FROM courses ORDER BY popularity DESC LIMIT 4', (err, courses) => {
    if (err) {
      return res.status(500).json({ error: 'Ошибка при получении популярных курсов' });
    }
    res.json({ courses });
  });
});

// Получение рекомендуемых курсов
app.get('/api/courses/recommended', (req, res) => {
  db.all('SELECT * FROM courses WHERE is_recommended = 1 LIMIT 4', (err, courses) => {
    if (err) {
      return res.status(500).json({ error: 'Ошибка при получении рекомендуемых курсов' });
    }
    res.json({ courses });
  });
});

// Получение всех курсов
app.get('/api/courses', (req, res) => {
  db.all('SELECT * FROM courses ORDER BY created_at DESC', (err, courses) => {
    if (err) {
      return res.status(500).json({ error: 'Ошибка при получении курсов' });
    }
    res.json({ courses });
  });
});

// Получение курса по ID
app.get('/api/courses/:id', (req, res) => {
  const courseId = req.params.id;

  db.get('SELECT * FROM courses WHERE id = ?', [courseId], (err, course) => {
    if (err) {
      return res.status(500).json({ error: 'Ошибка сервера' });
    }

    if (!course) {
      return res.status(404).json({ error: 'Курс не найден' });
    }

    res.json({ course });
  });
});

// Получение уроков курса
app.get('/api/courses/:id/lessons', optionalAuthenticateToken, (req, res) => {
  const courseId = req.params.id;

  db.all(`
    SELECT l.*, up.completed, up.progress
    FROM lessons l
    LEFT JOIN user_progress up ON l.id = up.lesson_id AND up.user_id = ?
    WHERE l.course_id = ?
    ORDER BY l.order_index
  `, [req.user ? req.user.id : null, courseId], (err, lessons) => {
    if (err) {
      return res.status(500).json({ error: 'Ошибка при получении уроков' });
    }

    res.json({ lessons: lessons.map(l => ({
        ...l,
        completed: !!l.completed // Ensure boolean
    })) });
  });
});

// Получение конкретного урока
app.get('/api/lessons/:id', (req, res) => {
  const lessonId = req.params.id;

  db.get('SELECT * FROM lessons WHERE id = ?', [lessonId], (err, lesson) => {
    if (err) {
      return res.status(500).json({ error: 'Ошибка сервера' });
    }

    if (!lesson) {
      return res.status(404).json({ error: 'Урок не найден' });
    }

    res.json({ lesson });
  });
});

// Запись на курс
app.post('/api/courses/:id/enroll', authenticateToken, (req, res) => {
  const courseId = req.params.id;
  const userId = req.user.id;

  // Проверяем, существует ли курс
  db.get('SELECT id FROM courses WHERE id = ?', [courseId], (err, course) => {
    if (err) {
      return res.status(500).json({ error: 'Ошибка сервера' });
    }

    if (!course) {
      return res.status(404).json({ error: 'Курс не найден' });
    }

    // Проверяем, не записан ли уже пользователь
    db.get('SELECT id FROM enrollments WHERE user_id = ? AND course_id = ?', [userId, courseId], (err, enrollment) => {
      if (err) {
        return res.status(500).json({ error: 'Ошибка сервера' });
      }

      if (enrollment) {
        return res.status(400).json({ error: 'Вы уже записаны на этот курс' });
      }

      // Записываем пользователя на курс
      db.run('INSERT INTO enrollments (user_id, course_id, last_accessed_at) VALUES (?, ?, CURRENT_TIMESTAMP)', [userId, courseId], function(err) {
        if (err) {
          return res.status(500).json({ error: 'Ошибка при записи на курс' });
        }

        res.status(201).json({
          message: 'Успешно записаны на курс',
          enrollment: { id: this.lastID, user_id: userId, course_id: courseId }
        });
      });
    });
  });
});

// Получение записей пользователя
app.get('/api/user/enrollments', authenticateToken, (req, res) => {
  const userId = req.user.id;

  const query = `
    SELECT 
      e.*, 
      c.title, c.description, c.category, c.level, c.duration, c.image,
      (SELECT COUNT(*) FROM lessons l WHERE l.course_id = c.id) as total_lessons,
      (SELECT COUNT(*) FROM user_progress up WHERE up.course_id = c.id AND up.user_id = e.user_id AND up.completed = 1) as completed_lessons
    FROM enrollments e
    JOIN courses c ON e.course_id = c.id
    WHERE e.user_id = ?
    ORDER BY e.last_accessed_at DESC
  `;

  db.all(query, [userId], (err, rows) => {
    if (err) {
      console.error('Error fetching enrollments:', err);
      return res.status(500).json({ error: 'Ошибка при получении записей' });
    }

    const enrollments = rows.map(row => {
      const total = row.total_lessons || 0;
      const completed = row.completed_lessons || 0;
      const progress = total > 0 ? Math.round((completed / total) * 100) : 0;

      return {
        id: row.id,
        user_id: row.user_id,
        course_id: row.course_id,
        enrolled_at: row.enrolled_at,
        last_accessed_at: row.last_accessed_at,
        title: row.title,
        description: row.description,
        category: row.category,
        level: row.level,
        duration: row.duration,
        image: row.image,
        total_lessons: total,
        completed_lessons: completed,
        progress: progress,
        completed: progress === 100
      };
    });

    res.json({ enrollments });
  });
});

// Получение прогресса пользователя по курсам (требует авторизации)
app.get('/api/user/progress', authenticateToken, (req, res) => {
  const userId = req.user.id;

  db.all(`
    SELECT
      c.*,
      up.progress,
      up.completed
    FROM courses c
    LEFT JOIN user_progress up ON c.id = up.course_id AND up.user_id = ?
    ORDER BY c.created_at DESC
  `, [userId], (err, courses) => {
    if (err) {
      return res.status(500).json({ error: 'Ошибка при получении прогресса' });
    }

    res.json({
      courses: courses.map(course => ({
        ...course,
        progress: course.progress || 0,
        completed: course.completed || false
      }))
    });
  });
});

// Получение статистики пользователя
app.get('/api/user/stats', authenticateToken, (req, res) => {
  const userId = req.user.id;

  const query = `
    SELECT
      (SELECT COUNT(*) FROM enrollments WHERE user_id = ?) as enrolled_count,
      (SELECT COUNT(*) FROM user_progress WHERE user_id = ? AND completed = 1) as completed_count,
      (
        SELECT COUNT(l.id) 
        FROM lessons l 
        JOIN enrollments e ON l.course_id = e.course_id 
        WHERE e.user_id = ?
      ) as total_lessons
  `;

  db.get(query, [userId, userId, userId], (err, row) => {
    if (err) {
      console.error('Error fetching stats:', err);
      return res.status(500).json({ error: 'Ошибка при получении статистики' });
    }

    const enrolledCourses = row.enrolled_count || 0;
    const completedLessons = row.completed_count || 0;
    const totalLessons = row.total_lessons || 0;
    const overallProgress = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

    // Рассчитываем streak (дни подряд) на основе дат завершения уроков
    const streakQuery = `
      SELECT DISTINCT DATE(completed_at) as completion_date
      FROM user_progress
      WHERE user_id = ? AND completed = 1 AND completed_at IS NOT NULL
      ORDER BY completion_date DESC
    `;

    db.all(streakQuery, [userId], (streakErr, dates) => {
      if (streakErr) {
        console.error('Error calculating streak:', streakErr);
        return res.json({
          stats: {
            enrolledCourses,
            completedLessons,
            totalLessons,
            overallProgress,
            xp: completedLessons * 10,
            streak: 0
          }
        });
      }

      // Рассчитываем последовательные дни
      let streak = 0;
      if (dates && dates.length > 0) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        let expectedDate = new Date(today);
        let foundToday = false;

        // Проверяем, есть ли завершения сегодня
        for (const dateRow of dates) {
          const completionDate = new Date(dateRow.completion_date);
          completionDate.setHours(0, 0, 0, 0);
          
          const daysDiff = Math.floor((today - completionDate) / (1000 * 60 * 60 * 24));
          
          if (daysDiff === 0) {
            foundToday = true;
            streak = 1;
            expectedDate = new Date(today);
            expectedDate.setDate(expectedDate.getDate() - 1);
            break;
          }
        }

        // Если сегодня нет завершений, начинаем с вчера
        if (!foundToday) {
          expectedDate = new Date(today);
          expectedDate.setDate(expectedDate.getDate() - 1);
        }

        // Считаем последовательные дни назад
        for (const dateRow of dates) {
          const completionDate = new Date(dateRow.completion_date);
          completionDate.setHours(0, 0, 0, 0);
          
          const daysDiff = Math.floor((expectedDate - completionDate) / (1000 * 60 * 60 * 24));
          
          if (daysDiff === 0) {
            streak++;
            expectedDate.setDate(expectedDate.getDate() - 1);
          } else if (daysDiff > 0) {
            // Пропущен день - streak прерывается
            break;
          }
        }
      }

      res.json({
        stats: {
          enrolledCourses,
          completedLessons,
          totalLessons,
          overallProgress,
          xp: completedLessons * 10,
          streak: streak
        }
      });
    });
  });
});

// Обновление прогресса по уроку
app.post('/api/lessons/:id/progress', authenticateToken, (req, res) => {
  const lessonId = req.params.id;
  const userId = req.user.id;
  const { completed, progress } = req.body;

  // 1. Update Lesson Progress
  db.run(`
    INSERT OR REPLACE INTO user_progress (user_id, course_id, lesson_id, progress, completed, completed_at)
    SELECT ?, l.course_id, ?, ?, ?, ?
    FROM lessons l
    WHERE l.id = ?
  `, [userId, lessonId, progress || 0, completed ? 1 : 0, completed ? new Date().toISOString() : null, lessonId], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Ошибка при обновлении прогресса' });
    }

    // 2. Update Enrollment Last Accessed
    db.run(`
      UPDATE enrollments
      SET last_accessed_at = CURRENT_TIMESTAMP
      WHERE user_id = ? AND course_id = (SELECT course_id FROM lessons WHERE id = ?)
    `, [userId, lessonId], (err) => {
         if (err) console.error("Error updating last_accessed:", err);
    });

    res.json({ message: 'Прогресс обновлен' });
  });
});

// --- Tasks Endpoints ---

// Получить задачи урока
app.get('/api/lessons/:id/tasks', optionalAuthenticateToken, (req, res) => {
  const lessonId = req.params.id;
  const userId = req.user ? req.user.id : null;

  db.all('SELECT * FROM lesson_tasks WHERE lesson_id = ? ORDER BY order_index', [lessonId], (err, tasks) => {
    if (err) {
      return res.status(500).json({ error: 'Ошибка при получении задач' });
    }

    // Если пользователь авторизован, получаем статус выполнения
    if (userId) {
      const tasksWithStatus = tasks.map(task => {
        return new Promise((resolve, reject) => {
          db.get(
            'SELECT passed FROM user_task_attempts WHERE user_id = ? AND task_id = ? AND passed = 1 ORDER BY submitted_at DESC LIMIT 1',
            [userId, task.id],
            (err, attempt) => {
              if (err) reject(err);
              else resolve({
                ...task,
                test_cases: JSON.parse(task.test_cases || '[]'),
                completed: !!attempt
              });
            }
          );
        });
      });

      Promise.all(tasksWithStatus)
        .then(results => res.json({ tasks: results }))
        .catch(err => res.status(500).json({ error: 'Ошибка при получении статуса задач' }));
    } else {
      res.json({
        tasks: tasks.map(t => ({
          ...t,
          test_cases: JSON.parse(t.test_cases || '[]'),
          completed: false
        }))
      });
    }
  });
});

// Отправить решение задачи
app.post('/api/tasks/:id/submit', authenticateToken, (req, res) => {
  const taskId = req.params.id;
  const userId = req.user.id;
  const { code } = req.body;

  if (!code) {
    return res.status(400).json({ error: 'Код не может быть пустым' });
  }

  // Получаем задачу с тестами
  db.get('SELECT * FROM lesson_tasks WHERE id = ?', [taskId], (err, task) => {
    if (err) {
      return res.status(500).json({ error: 'Ошибка сервера' });
    }

    if (!task) {
      return res.status(404).json({ error: 'Задача не найдена' });
    }

    try {
      const testCases = JSON.parse(task.test_cases || '[]');

      // Выполняем тесты
      const testResults = runCodeWithTests(code, testCases);

      // Сохраняем попытку
      db.run(
        'INSERT INTO user_task_attempts (user_id, task_id, code, passed, test_results) VALUES (?, ?, ?, ?, ?)',
        [userId, taskId, code, testResults.passed ? 1 : 0, JSON.stringify(testResults)],
        function(err) {
          if (err) {
            return res.status(500).json({ error: 'Ошибка при сохранении попытки' });
          }

          res.json({
            attemptId: this.lastID,
            ...testResults
          });
        }
      );
    } catch (error) {
      console.error('Error running tests:', error);
      res.status(500).json({ error: 'Ошибка при выполнении тестов' });
    }
  });
});

// Получить попытки пользователя
app.get('/api/tasks/:id/attempts', authenticateToken, (req, res) => {
  const taskId = req.params.id;
  const userId = req.user.id;

  db.all(
    'SELECT id, code, passed, test_results, submitted_at FROM user_task_attempts WHERE user_id = ? AND task_id = ? ORDER BY submitted_at DESC LIMIT 10',
    [userId, taskId],
    (err, attempts) => {
      if (err) {
        return res.status(500).json({ error: 'Ошибка при получении попыток' });
      }

      res.json({
        attempts: attempts.map(a => ({
          ...a,
          test_results: JSON.parse(a.test_results || '{}')
        }))
      });
    }
  );
});

// Получить подсказку от ИИ
app.post('/api/tasks/:id/hint', authenticateToken, async (req, res) => {
  if (!model) {
    return res.status(503).json({ error: 'AI сервис не настроен' });
  }

  const taskId = req.params.id;
  const { code } = req.body;

  try {
    // Получаем задачу
    db.get('SELECT * FROM lesson_tasks WHERE id = ?', [taskId], async (err, task) => {
      if (err || !task) {
        return res.status(404).json({ error: 'Задача не найдена' });
      }

      const prompt = `Ты - помощник по программированию.

Задача: ${task.title}
Описание: ${task.description}

Код пользователя:
\`\`\`javascript
${code || 'Код еще не написан'}
\`\`\`

Дай краткую подсказку (2-3 предложения) на русском языке, которая поможет пользователю решить задачу, но не раскрывай полное решение. Укажи на возможные ошибки или направление для размышлений.`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const hint = response.text();

      res.json({ hint });
    });
  } catch (error) {
    console.error('Error generating hint:', error);
    res.status(500).json({ error: 'Ошибка при генерации подсказки' });
  }
});

// --- Projects Endpoints ---

// Получить список проектов пользователя
app.get('/api/user/projects', authenticateToken, (req, res) => {
  const userId = req.user.id;

  db.all(
    'SELECT id, title, description, language, tags, is_public, created_at, updated_at FROM user_projects WHERE user_id = ? ORDER BY updated_at DESC',
    [userId],
    (err, projects) => {
      if (err) {
        return res.status(500).json({ error: 'Ошибка при получении проектов' });
      }

      res.json({
        projects: projects.map(p => ({
          ...p,
          tags: JSON.parse(p.tags || '[]')
        }))
      });
    }
  );
});

// Создать проект
app.post('/api/user/projects', authenticateToken, (req, res) => {
  const userId = req.user.id;
  const { title, description, code, language, tags, is_public } = req.body;

  if (!title || !code) {
    return res.status(400).json({ error: 'Название и код обязательны' });
  }

  db.run(
    'INSERT INTO user_projects (user_id, title, description, code, language, tags, is_public) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [userId, title, description || '', code, language || 'javascript', JSON.stringify(tags || []), is_public ? 1 : 0],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Ошибка при создании проекта' });
      }

      res.status(201).json({
        message: 'Проект создан',
        projectId: this.lastID
      });
    }
  );
});

// Получить проект по ID
app.get('/api/user/projects/:id', authenticateToken, (req, res) => {
  const projectId = req.params.id;
  const userId = req.user.id;

  db.get('SELECT * FROM user_projects WHERE id = ? AND user_id = ?', [projectId, userId], (err, project) => {
    if (err) {
      return res.status(500).json({ error: 'Ошибка сервера' });
    }

    if (!project) {
      return res.status(404).json({ error: 'Проект не найден' });
    }

    res.json({
      project: {
        ...project,
        tags: JSON.parse(project.tags || '[]')
      }
    });
  });
});

// Обновить проект
app.put('/api/user/projects/:id', authenticateToken, (req, res) => {
  const projectId = req.params.id;
  const userId = req.user.id;
  const { title, description, code, language, tags, is_public } = req.body;

  db.run(
    `UPDATE user_projects
     SET title = ?, description = ?, code = ?, language = ?, tags = ?, is_public = ?, updated_at = CURRENT_TIMESTAMP
     WHERE id = ? AND user_id = ?`,
    [title, description, code, language, JSON.stringify(tags || []), is_public ? 1 : 0, projectId, userId],
    function(err) {
      if (err) {
        return res.status(500).json({ error: 'Ошибка при обновлении проекта' });
      }

      if (this.changes === 0) {
        return res.status(404).json({ error: 'Проект не найден' });
      }

      res.json({ message: 'Проект обновлен' });
    }
  );
});

// Удалить проект
app.delete('/api/user/projects/:id', authenticateToken, (req, res) => {
  const projectId = req.params.id;
  const userId = req.user.id;

  db.run('DELETE FROM user_projects WHERE id = ? AND user_id = ?', [projectId, userId], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Ошибка при удалении проекта' });
    }

    if (this.changes === 0) {
      return res.status(404).json({ error: 'Проект не найден' });
    }

    res.json({ message: 'Проект удален' });
  });
});

// Обработка необработанных ошибок
process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
  // Не завершаем процесс, продолжаем работу
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  // Не завершаем процесс, продолжаем работу
});

// Автоматическая инициализация БД при первом запуске
setup()
  .then((initialized) => {
    if (initialized) {
      console.log('✅ Database initialized successfully on first run.');
    }
  })
  .catch((error) => {
    console.error('⚠️ Warning: Database setup check failed:', error.message);
    console.log('⚠️ Server will continue, but some features may not work.');
  });

// Запуск сервера
const server = app.listen(PORT, () => {
  console.log(`API сервер запущен на порту ${PORT}`);
  console.log(`📡 Сервер готов принимать запросы на http://localhost:${PORT}`);
});

// Обработка ошибок сервера
server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`❌ Порт ${PORT} уже занят!`);
    console.error(`💡 Решение: Завершите процесс, занимающий порт ${PORT}`);
    console.error(`   Выполните: lsof -ti:${PORT} | xargs kill -9`);
    console.error(`   Или измените PORT в .env файле`);
    process.exit(1);
  } else {
    console.error('❌ Server error:', error);
  }
});

// Предотвращаем завершение процесса при ошибках
process.on('SIGTERM', () => {
  console.log('SIGTERM received, closing server gracefully...');
  server.close(() => {
    console.log('Server closed');
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received, closing server gracefully...');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

export default app;
