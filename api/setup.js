import db from './db.js';
import { createTables } from './create_tables.js';
import { seed } from './seed.js';
import { seedTasks } from './seed-tasks.js';

/**
 * Проверяет, нужно ли инициализировать БД
 * Возвращает true, если БД пустая и нужна инициализация
 */
export const needsSetup = () => {
  return new Promise((resolve, reject) => {
    // Проверяем, есть ли курсы в БД
    db.get('SELECT COUNT(*) as count FROM courses', (err, row) => {
      if (err) {
        // Если таблицы не существует, значит нужна инициализация
        if (err.message.includes('no such table')) {
          resolve(true);
        } else {
          reject(err);
        }
      } else {
        // Если курсов нет, нужна инициализация
        resolve(row.count === 0);
      }
    });
  });
};

/**
 * Выполняет полную настройку БД
 */
export const setup = async (force = false) => {
  try {
    if (!force) {
      console.log('🔍 Checking database...');
      
      const needsInit = await needsSetup();
      
      if (!needsInit) {
        console.log('✅ Database already initialized. Skipping setup.');
        return false;
      }
    } else {
      console.log('🔄 Force mode: Reinitializing database...\n');
    }

    console.log('📦 Database is empty. Starting initialization...\n');

    // 1. Заполняем основными данными (курсы, уроки, пользователи)
    // seed.js создает основные таблицы и удаляет все существующие
    console.log('🌱 Seeding database with courses and lessons...');
    await seed();
    console.log('✅ Database seeded with courses and lessons.\n');

    // 2. Создаем дополнительные таблицы (после seed, чтобы не удалились)
    console.log('📋 Creating additional tables...');
    await createTables();
    console.log('✅ Additional tables created.\n');

    // 3. Добавляем задания
    console.log('🎯 Adding tasks to lessons...');
    await new Promise((resolve, reject) => {
      seedTasks();
      // seedTasks использует db.serialize, нужно подождать
      setTimeout(() => {
        resolve();
      }, 3000);
    });
    console.log('✅ Tasks added.\n');

    console.log('🎉 Database setup completed successfully!');
    return true;
  } catch (error) {
    console.error('❌ Error during setup:', error);
    throw error;
  }
};

// Если скрипт запущен напрямую (не импортирован)
const isMainModule = process.argv[1] && process.argv[1].endsWith('setup.js');

if (isMainModule) {
  // При запуске напрямую всегда принудительно пересоздаем БД
  setup(true)
    .then((initialized) => {
      if (initialized) {
        console.log('\n✅ Setup complete! You can now start the server.');
      }
      process.exit(0);
    })
    .catch((error) => {
      console.error('Setup failed:', error);
      process.exit(1);
    });
}

