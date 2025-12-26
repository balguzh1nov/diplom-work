import db from './db.js';

export const createTables = () => {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      let completed = 0;
      const total = 6;
      
      const checkComplete = () => {
        completed++;
        if (completed === total) {
          resolve();
        }
      };

      // Chat History Table
      db.run(`
        CREATE TABLE IF NOT EXISTS chat_history (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          role TEXT NOT NULL,
          content TEXT NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users (id)
        )
      `, (err) => {
        if (err) console.error("Error creating chat_history:", err);
        else console.log("✅ Table 'chat_history' ready.");
        checkComplete();
      });

      // User Roadmaps Table
      db.run(`
        CREATE TABLE IF NOT EXISTS user_roadmaps (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          topic TEXT NOT NULL,
          content TEXT NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users (id)
        )
      `, (err) => {
        if (err) console.error("Error creating user_roadmaps:", err);
        else console.log("✅ Table 'user_roadmaps' ready.");
        checkComplete();
      });

      // Lesson Tasks Table
      db.run(`
        CREATE TABLE IF NOT EXISTS lesson_tasks (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          lesson_id INTEGER NOT NULL,
          title TEXT NOT NULL,
          description TEXT NOT NULL,
          starter_code TEXT,
          test_cases TEXT,
          solution_hint TEXT,
          order_index INTEGER DEFAULT 0,
          FOREIGN KEY (lesson_id) REFERENCES lessons (id)
        )
      `, (err) => {
        if (err) console.error("Error creating lesson_tasks:", err);
        else console.log("✅ Table 'lesson_tasks' ready.");
        checkComplete();
      });

      // User Task Attempts Table
      db.run(`
        CREATE TABLE IF NOT EXISTS user_task_attempts (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          task_id INTEGER NOT NULL,
          code TEXT NOT NULL,
          passed BOOLEAN DEFAULT FALSE,
          test_results TEXT,
          submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users (id),
          FOREIGN KEY (task_id) REFERENCES lesson_tasks (id)
        )
      `, (err) => {
        if (err) console.error("Error creating user_task_attempts:", err);
        else console.log("✅ Table 'user_task_attempts' ready.");
        checkComplete();
      });

      // User Projects Table
      db.run(`
        CREATE TABLE IF NOT EXISTS user_projects (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          title TEXT NOT NULL,
          description TEXT,
          code TEXT NOT NULL,
          language TEXT DEFAULT 'javascript',
          tags TEXT,
          is_public BOOLEAN DEFAULT FALSE,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users (id)
        )
      `, (err) => {
        if (err) console.error("Error creating user_projects:", err);
        else console.log("✅ Table 'user_projects' ready.");
        checkComplete();
      });

      // Add has_tasks column to lessons table (only if table exists)
      db.get("SELECT name FROM sqlite_master WHERE type='table' AND name='lessons'", (err, row) => {
        if (err) {
          console.error("Error checking lessons table:", err);
          checkComplete();
          return;
        }
        
        if (row) {
          // Table exists, try to add column
          db.run(`
            ALTER TABLE lessons ADD COLUMN has_tasks BOOLEAN DEFAULT FALSE
          `, (err) => {
            if (err) {
              if (err.message.includes('duplicate column')) {
                console.log("✅ Column 'has_tasks' already exists in lessons table.");
              } else {
                console.error("Error adding has_tasks column:", err);
              }
            } else {
              console.log("✅ Column 'has_tasks' added to lessons table.");
            }
            checkComplete();
          });
        } else {
          // Table doesn't exist yet, skip (will be added later in seed.js)
          console.log("⚠️  Table 'lessons' doesn't exist yet. Column 'has_tasks' will be added when table is created.");
          checkComplete();
        }
      });
    });
  });
};

// Если скрипт запущен напрямую
const isMainModule = process.argv[1] && process.argv[1].endsWith('create_tables.js');
if (isMainModule) {
  createTables()
    .then(() => {
      console.log('✅ All tables created.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('❌ Error:', err);
      process.exit(1);
    });
}
