import db from './db.js';
import bcrypt from 'bcryptjs';

const seed = async () => {
  console.log('🌱 Starting seed process...');

  const serialize = () => new Promise((resolve, reject) => {
    db.serialize(() => {
      // 1. Drop Tables to ensure clean state (including tables from create_tables.js)
      db.run("DROP TABLE IF EXISTS user_task_attempts");
      db.run("DROP TABLE IF EXISTS lesson_tasks");
      db.run("DROP TABLE IF EXISTS user_projects");
      db.run("DROP TABLE IF EXISTS user_roadmaps");
      db.run("DROP TABLE IF EXISTS chat_history");
      db.run("DROP TABLE IF EXISTS user_progress");
      db.run("DROP TABLE IF EXISTS lessons");
      db.run("DROP TABLE IF EXISTS enrollments");
      db.run("DROP TABLE IF EXISTS courses");
      db.run("DROP TABLE IF EXISTS users");

      // 2. Create Users Table
      db.run(`
        CREATE TABLE users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          first_name TEXT NOT NULL,
          last_name TEXT NOT NULL,
          email TEXT UNIQUE NOT NULL,
          password TEXT NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // 3. Create Courses Table
      db.run(`
        CREATE TABLE courses (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT NOT NULL,
          description TEXT,
          category TEXT NOT NULL,
          level TEXT NOT NULL,
          duration TEXT NOT NULL,
          image TEXT,
          popularity INTEGER DEFAULT 0,
          is_recommended BOOLEAN DEFAULT 0,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);

      // 4. Create Lessons Table
      db.run(`
        CREATE TABLE lessons (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          course_id INTEGER NOT NULL,
          title TEXT NOT NULL,
          content TEXT NOT NULL,
          order_index INTEGER NOT NULL,
          type TEXT DEFAULT 'text',
          has_tasks BOOLEAN DEFAULT FALSE,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (course_id) REFERENCES courses (id)
        )
      `);

      // 5. Create Enrollments Table (Added last_accessed)
      db.run(`
        CREATE TABLE enrollments (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          course_id INTEGER NOT NULL,
          enrolled_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          last_accessed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users (id),
          FOREIGN KEY (course_id) REFERENCES courses (id),
          UNIQUE(user_id, course_id)
        )
      `);

      // 6. Create Progress Table
      db.run(`
        CREATE TABLE user_progress (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER NOT NULL,
          course_id INTEGER NOT NULL,
          lesson_id INTEGER,
          progress INTEGER DEFAULT 0,
          completed BOOLEAN DEFAULT FALSE,
          completed_at DATETIME,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (user_id) REFERENCES users (id),
          FOREIGN KEY (course_id) REFERENCES courses (id),
          FOREIGN KEY (lesson_id) REFERENCES lessons (id),
          UNIQUE(user_id, lesson_id)
        )
      `);

      resolve();
    });
  });

  await serialize();
  console.log('✅ Tables created.');

  // 7. Seed Data
  // Wait a bit to ensure all tables are fully created
  await new Promise(resolve => setTimeout(resolve, 100));

  // Users
  const hashedPassword = await bcrypt.hash('password123', 10);
  const insertUser = () => new Promise((resolve, reject) => {
    const userStmt = db.prepare('INSERT INTO users (first_name, last_name, email, password) VALUES (?, ?, ?, ?)');
    userStmt.run('Demo', 'User', 'demo@example.com', hashedPassword, (err) => {
      if (err) {
        userStmt.finalize();
        reject(err);
      } else {
        userStmt.finalize();
        resolve();
      }
    });
  });
  
  await insertUser();

  // Courses Data
  const courses = [
    {
      title: 'JavaScript для начинающих',
      description: 'Полное погружение в современный JavaScript. От переменных до асинхронности.',
      category: 'JavaScript',
      level: 'Beginner',
      duration: '20 ч',
      image: 'https://images.unsplash.com/photo-1579468118864-1b9ea3c0db4a?auto=format&fit=crop&w=800&q=80',
      popularity: 100,
      is_recommended: 1,
      lessons: [
        { title: 'Введение в JavaScript', content: '# Введение\n\nJavaScript - это язык программирования, который делает веб-страницы интерактивными. Он работает в браузере и позволяет создавать динамический контент.\n\n## История\n\nJavaScript был создан в 1995 году Бренданом Айком для браузера Netscape. Сейчас это один из самых популярных языков программирования.\n\n## Где используется\n\n- Веб-разработка (фронтенд и бэкенд)\n- Мобильные приложения\n- Десктопные приложения\n- Игры' },
        { title: 'Переменные и типы', content: '# Переменные и типы данных\n\n## Объявление переменных\n\nВ JavaScript есть три способа объявления переменных:\n\n- `var` - устаревший способ\n- `let` - для переменных, которые могут изменяться\n- `const` - для констант (нельзя изменить)\n\n## Типы данных\n\n- **Number** - числа (5, 3.14)\n- **String** - строки ("Привет")\n- **Boolean** - логические значения (true, false)\n- **Object** - объекты\n- **Array** - массивы\n- **null** и **undefined**' },
        { title: 'Функции', content: '# Функции\n\nФункции - это блоки кода, которые можно переиспользовать.\n\n## Обычные функции\n\n```javascript\nfunction greet(name) {\n  return `Привет, ${name}!`;\n}\n```\n\n## Стрелочные функции\n\n```javascript\nconst greet = (name) => {\n  return `Привет, ${name}!`;\n};\n```\n\n## Параметры и возврат значений\n\nФункции могут принимать параметры и возвращать значения с помощью `return`.' },
        { title: 'Массивы и методы', content: '# Массивы\n\nМассивы - это структуры данных для хранения списков значений.\n\n## Создание массивов\n\n```javascript\nconst fruits = ["яблоко", "банан", "апельсин"];\n```\n\n## Методы массивов\n\n- `push()` - добавить элемент\n- `pop()` - удалить последний элемент\n- `length` - длина массива\n- `map()` - преобразовать элементы\n- `filter()` - отфильтровать элементы' },
        { title: 'Объекты', content: '# Объекты\n\nОбъекты хранят данные в виде пар ключ-значение.\n\n## Создание объектов\n\n```javascript\nconst person = {\n  name: "Иван",\n  age: 25,\n  city: "Москва"\n};\n```\n\n## Доступ к свойствам\n\n```javascript\nperson.name; // "Иван"\nperson["age"]; // 25\n```\n\n## Методы объектов\n\nМетоды - это функции, которые являются свойствами объекта.' },
        { title: 'Условия и циклы', content: '# Условия и циклы\n\n## Условные операторы\n\n```javascript\nif (age >= 18) {\n  console.log("Совершеннолетний");\n} else {\n  console.log("Несовершеннолетний");\n}\n```\n\n## Циклы\n\n### for\n```javascript\nfor (let i = 0; i < 10; i++) {\n  console.log(i);\n}\n```\n\n### while\n```javascript\nwhile (condition) {\n  // код\n}\n```' }
      ]
    },
    {
      title: 'HTML и CSS с нуля',
      description: 'Освойте основы веб-разработки. Верстка, стили, адаптивный дизайн.',
      category: 'Frontend',
      level: 'Beginner',
      duration: '20 ч',
      image: 'https://images.unsplash.com/photo-1542831371-29b0f74f9713?auto=format&fit=crop&w=800&q=80',
      popularity: 90,
      is_recommended: 1,
      lessons: [
        { title: 'Введение в HTML', content: '# HTML - структура веб-страницы\n\nHTML (HyperText Markup Language) - язык разметки для создания веб-страниц.\n\n## Основы HTML\n\n```html\n<!DOCTYPE html>\n<html>\n<head>\n  <title>Моя страница</title>\n</head>\n<body>\n  <h1>Заголовок</h1>\n  <p>Параграф текста</p>\n</body>\n</html>\n```\n\n## Теги\n\n- `<h1>` - заголовок\n- `<p>` - параграф\n- `<div>` - контейнер\n- `<img>` - изображение\n- `<a>` - ссылка' },
        { title: 'CSS основы', content: '# CSS - стилизация\n\nCSS (Cascading Style Sheets) - язык для оформления веб-страниц.\n\n## Подключение CSS\n\n```html\n<link rel="stylesheet" href="style.css">\n```\n\n## Селекторы\n\n```css\n/* По тегу */\np { color: blue; }\n\n/* По классу */\n.button { background: red; }\n\n/* По ID */\n#header { height: 100px; }\n```' },
        { title: 'Flexbox и Grid', content: '# Современная верстка\n\n## Flexbox\n\n```css\n.container {\n  display: flex;\n  justify-content: center;\n  align-items: center;\n}\n```\n\n## CSS Grid\n\n```css\n.grid {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  gap: 20px;\n}\n```\n\n## Когда использовать?\n\n- **Flexbox** - для одномерной раскладки\n- **Grid** - для двумерной раскладки' },
        { title: 'Адаптивный дизайн', content: '# Адаптивность\n\nАдаптивный дизайн - верстка, которая работает на всех устройствах.\n\n## Media Queries\n\n```css\n@media (max-width: 768px) {\n  .container {\n    flex-direction: column;\n  }\n}\n```\n\n## Viewport\n\n```html\n<meta name="viewport" content="width=device-width, initial-scale=1.0">\n```\n\n## Мобильный-first подход\n\nСначала верстаем для мобильных, потом расширяем для десктопа.' },
        { title: 'Анимации и переходы', content: '# Анимации в CSS\n\n## Transitions\n\n```css\n.button {\n  transition: background 0.3s;\n}\n\n.button:hover {\n  background: blue;\n}\n```\n\n## Animations\n\n```css\n@keyframes slide {\n  from { transform: translateX(0); }\n  to { transform: translateX(100px); }\n}\n\n.element {\n  animation: slide 1s;\n}\n```' },
        { title: 'Практика: создание лендинга', content: '# Практический проект\n\nСоздадим полноценный лендинг с:\n\n- Адаптивной версткой\n- Анимациями\n- Формой обратной связи\n- Современным дизайном\n\n## Структура проекта\n\n1. HTML структура\n2. CSS стили\n3. Адаптивность\n4. Интерактивность' }
      ]
    },
    {
      title: 'React с Нуля',
      description: 'Создавайте мощные SPA приложения. Hooks, Redux, Router.',
      category: 'React',
      level: 'Intermediate',
      duration: '35 ч',
      image: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&w=800&q=80',
      popularity: 95,
      is_recommended: 1,
      lessons: [
        { title: 'Что такое React?', content: '# React - Библиотека для создания UI\n\nReact - это JavaScript библиотека для создания пользовательских интерфейсов, разработанная Facebook.\n\n## Основные концепции\n\n- **Компоненты** - переиспользуемые части UI\n- **Virtual DOM** - виртуальное представление DOM\n- **Однонаправленный поток данных**\n\n## Преимущества\n\n- Быстрая разработка\n- Большое сообщество\n- Богатая экосистема\n- Переиспользуемые компоненты' },
        { title: 'JSX и Компоненты', content: '# JSX и Компоненты\n\n## JSX\n\nJSX позволяет писать HTML-подобный код в JavaScript:\n\n```jsx\nconst element = <h1>Привет, мир!</h1>;\n```\n\n## Компоненты\n\n### Функциональные компоненты\n\n```jsx\nfunction Welcome(props) {\n  return <h1>Привет, {props.name}!</h1>;\n}\n```\n\n### Стрелочные функции\n\n```jsx\nconst Welcome = (props) => {\n  return <h1>Привет, {props.name}!</h1>;\n};\n```' },
        { title: 'useState Hook', content: '# useState Hook\n\n`useState` - это хук для управления состоянием в функциональных компонентах.\n\n## Использование\n\n```jsx\nimport { useState } from \'react\';\n\nfunction Counter() {\n  const [count, setCount] = useState(0);\n  \n  return (\n    <div>\n      <p>Вы нажали {count} раз</p>\n      <button onClick={() => setCount(count + 1)}>\n        Нажми меня\n      </button>\n    </div>\n  );\n}\n```\n\n## Обновление состояния\n\nВсегда используйте функцию обновления для изменения состояния!' },
        { title: 'useEffect Hook', content: '# useEffect Hook\n\n`useEffect` позволяет выполнять побочные эффекты в функциональных компонентах.\n\n## Базовое использование\n\n```jsx\nuseEffect(() => {\n  // Код, который выполнится после рендера\n  document.title = `Вы нажали ${count} раз`;\n});\n```\n\n## Зависимости\n\n```jsx\nuseEffect(() => {\n  // Выполнится только при изменении count\n}, [count]);\n```\n\n## Очистка\n\n```jsx\nuseEffect(() => {\n  const timer = setInterval(() => {\n    // код\n  }, 1000);\n  \n  return () => clearInterval(timer);\n}, []);\n```' },
        { title: 'Обработка событий', content: '# Обработка событий\n\nВ React события обрабатываются с помощью обработчиков событий.\n\n## Синтаксис\n\n```jsx\nfunction Button() {\n  const handleClick = () => {\n    alert(\'Кнопка нажата!\');\n  };\n  \n  return <button onClick={handleClick}>Нажми меня</button>;\n}\n```\n\n## Передача параметров\n\n```jsx\n<button onClick={() => handleClick(id)}>\n  Удалить\n</button>\n```\n\n## Предотвращение поведения по умолчанию\n\n```jsx\nfunction Form() {\n  const handleSubmit = (e) => {\n    e.preventDefault();\n    // обработка формы\n  };\n  \n  return <form onSubmit={handleSubmit}>...</form>;\n}\n```' },
        { title: 'Условный рендеринг', content: '# Условный рендеринг\n\nВ React можно условно отображать элементы.\n\n## if/else\n\n```jsx\nfunction Greeting({ isLoggedIn }) {\n  if (isLoggedIn) {\n    return <h1>Добро пожаловать!</h1>;\n  }\n  return <h1>Пожалуйста, войдите.</h1>;\n}\n```\n\n## Тернарный оператор\n\n```jsx\n{isLoggedIn ? (\n  <LogoutButton />\n) : (\n  <LoginButton />\n)}\n```\n\n## Логический оператор &&\n\n```jsx\n{unreadMessages.length > 0 && (\n  <h2>У вас {unreadMessages.length} непрочитанных сообщений.</h2>\n)}\n```' }
      ]
    },
    {
      title: 'Python для Data Science',
      description: 'Анализ данных, Pandas, NumPy и визуализация.',
      category: 'Python',
      level: 'Advanced',
      duration: '40 ч',
      image: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80',
      popularity: 80,
      is_recommended: 0,
      lessons: [
        { title: 'Введение в Python', content: '# Python для Data Science\n\nPython - простой и мощный язык программирования, идеально подходящий для анализа данных.\n\n## Почему Python?\n\n- Простой синтаксис\n- Богатая экосистема библиотек\n- Отличная поддержка для работы с данными\n- Большое сообщество\n\n## Основные библиотеки\n\n- **NumPy** - работа с массивами\n- **Pandas** - анализ данных\n- **Matplotlib** - визуализация\n- **Scikit-learn** - машинное обучение' },
        { title: 'Списки и Словари', content: '# Структуры данных в Python\n\n## Списки\n\n```python\nfruits = ["яблоко", "банан", "апельсин"]\nfruits.append("груша")\n```\n\n## Словари\n\n```python\nperson = {\n    "name": "Иван",\n    "age": 25,\n    "city": "Москва"\n}\n```\n\n## Списковые включения\n\n```python\nsquares = [x**2 for x in range(10)]\n```\n\n## Работа с данными\n\nЭти структуры данных - основа для работы с данными в Python.' },
        { title: 'Библиотека Pandas', content: '# Pandas - Работа с табличными данными\n\nPandas - это мощная библиотека для анализа и обработки данных.\n\n## DataFrame\n\n```python\nimport pandas as pd\n\ndf = pd.DataFrame({\n    "name": ["Анна", "Борис", "Виктор"],\n    "age": [25, 30, 35],\n    "city": ["Москва", "СПб", "Казань"]\n})\n```\n\n## Чтение данных\n\n```python\ndf = pd.read_csv("data.csv")\ndf = pd.read_excel("data.xlsx")\n```\n\n## Основные операции\n\n- `head()` - первые строки\n- `describe()` - статистика\n- `groupby()` - группировка\n- `merge()` - объединение таблиц' },
        { title: 'NumPy - Работа с массивами', content: '# NumPy - Вычисления с массивами\n\nNumPy предоставляет эффективные массивы и математические функции.\n\n## Создание массивов\n\n```python\nimport numpy as np\n\narr = np.array([1, 2, 3, 4, 5])\nmatrix = np.array([[1, 2], [3, 4]])\n```\n\n## Операции\n\n```python\narr * 2  # умножение на скаляр\narr + arr  # поэлементное сложение\nnp.mean(arr)  # среднее значение\n```\n\n## Генерация данных\n\n```python\nnp.random.rand(5)  # случайные числа\nnp.arange(0, 10, 2)  # последовательность\n```' },
        { title: 'Визуализация данных', content: '# Визуализация данных\n\nMatplotlib и Seaborn для создания графиков.\n\n## Базовые графики\n\n```python\nimport matplotlib.pyplot as plt\n\nplt.plot([1, 2, 3, 4], [1, 4, 9, 16])\nplt.xlabel("X")\nplt.ylabel("Y")\nplt.title("График")\nplt.show()\n```\n\n## Типы графиков\n\n- `plot()` - линейный график\n- `bar()` - столбчатая диаграмма\n- `scatter()` - точечная диаграмма\n- `hist()` - гистограмма\n\n## Seaborn\n\n```python\nimport seaborn as sns\nsns.boxplot(data=df)\n```' },
        { title: 'Очистка данных', content: '# Очистка и предобработка данных\n\nВажный этап в анализе данных.\n\n## Пропущенные значения\n\n```python\ndf.isnull().sum()  # количество пропусков\ndf.dropna()  # удалить строки с NaN\ndf.fillna(0)  # заполнить нулями\n```\n\n## Дубликаты\n\n```python\ndf.duplicated()  # найти дубликаты\ndf.drop_duplicates()  # удалить\n```\n\n## Преобразование типов\n\n```python\ndf["column"] = df["column"].astype(int)\n```\n\n## Фильтрация\n\n```python\ndf[df["age"] > 18]  # фильтр по условию\n```' }
      ]
    },
    {
      title: 'Java Enterprise',
      description: 'Разработка корпоративных приложений на Spring Boot.',
      category: 'Java',
      level: 'Advanced',
      duration: '50 ч',
      image: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80',
      popularity: 60,
      is_recommended: 0,
      lessons: [
        { title: 'JVM и Байткод', content: '# JVM - Java Virtual Machine\n\nJVM - это виртуальная машина, которая выполняет Java байткод.\n\n## Как работает Java\n\n1. Исходный код (.java) компилируется в байткод (.class)\n2. JVM интерпретирует байткод\n3. JIT компилятор оптимизирует часто используемый код\n\n## Преимущества\n\n- Кроссплатформенность\n- Автоматическое управление памятью\n- Безопасность\n- Производительность' },
        { title: 'ООП принципы', content: '# Объектно-ориентированное программирование\n\n## Основные принципы ООП\n\n### Инкапсуляция\n\nСкрытие внутренней реализации объекта.\n\n```java\nclass BankAccount {\n    private double balance;\n    \n    public void deposit(double amount) {\n        balance += amount;\n    }\n}\n```\n\n### Наследование\n\nКлассы могут наследовать свойства и методы от других классов.\n\n### Полиморфизм\n\nОдин интерфейс - множество реализаций.\n\n### Абстракция\n\nУпрощение сложных систем.' },
        { title: 'Классы и объекты', content: '# Классы и объекты в Java\n\n## Класс\n\n```java\nclass Person {\n    String name;\n    int age;\n    \n    void introduce() {\n        System.out.println("Меня зовут " + name);\n    }\n}\n```\n\n## Создание объекта\n\n```java\nPerson person = new Person();\nperson.name = "Иван";\nperson.age = 25;\n```\n\n## Конструкторы\n\n```java\nclass Person {\n    Person(String name, int age) {\n        this.name = name;\n        this.age = age;\n    }\n}\n```' },
        { title: 'Коллекции', content: '# Коллекции в Java\n\nКоллекции - это структуры данных для хранения групп объектов.\n\n## ArrayList\n\n```java\nArrayList<String> list = new ArrayList<>();\nlist.add("Элемент 1");\nlist.get(0);\nlist.size();\n```\n\n## HashMap\n\n```java\nHashMap<String, Integer> map = new HashMap<>();\nmap.put("ключ", 100);\nmap.get("ключ");\n```\n\n## Set\n\n```java\nHashSet<String> set = new HashSet<>();\nset.add("значение");\n```\n\n## Итерация\n\n```java\nfor (String item : list) {\n    System.out.println(item);\n}\n```' }
      ]
    },
    {
      title: 'UI/UX Дизайн Интерфейсов',
      description: 'Основы композиции, типографики и работы в Figma.',
      category: 'UI/UX Design',
      level: 'Beginner',
      duration: '15 ч',
      image: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=800&q=80',
      popularity: 70,
      is_recommended: 1,
      lessons: [
        { title: 'Введение в дизайн', content: '# UI/UX Дизайн\n\nДизайн - это не просто красивая картинка, это решение проблем пользователей.\n\n## UI vs UX\n\n- **UI (User Interface)** - визуальная часть интерфейса\n- **UX (User Experience)** - опыт взаимодействия пользователя\n\n## Принципы хорошего дизайна\n\n1. Простота\n2. Ясность\n3. Консистентность\n4. Доступность\n5. Эстетика\n\n## Процесс дизайна\n\nИсследование → Идеи → Прототипирование → Тестирование → Реализация' },
        { title: 'Работа с цветом', content: '# Колористика в дизайне\n\nЦвет - мощный инструмент в дизайне интерфейсов.\n\n## Цветовые модели\n\n- **RGB** - для экранов\n- **CMYK** - для печати\n- **HSL** - для дизайна\n\n## Психология цвета\n\n- Красный - энергия, страсть\n- Синий - доверие, спокойствие\n- Зеленый - природа, рост\n- Желтый - оптимизм, внимание\n\n## Цветовые схемы\n\n- Монохромная\n- Аналогичная\n- Комплементарная\n- Триада' },
        { title: 'Типографика', content: '# Типографика\n\nТипографика - искусство оформления текста.\n\n## Основные понятия\n\n- **Кегль** - размер шрифта\n- **Интерлиньяж** - межстрочный интервал\n- **Кернинг** - расстояние между буквами\n- **Трекинг** - общее расстояние между символами\n\n## Выбор шрифта\n\n- **Sans-serif** - для экранов (Arial, Helvetica)\n- **Serif** - для печати (Times, Georgia)\n- **Monospace** - для кода\n\n## Иерархия\n\nИспользуйте разные размеры и веса для создания визуальной иерархии.' },
        { title: 'Композиция и сетка', content: '# Композиция и сетка\n\nХорошая композиция делает интерфейс понятным и приятным.\n\n## Принципы композиции\n\n- **Баланс** - визуальное равновесие\n- **Контраст** - выделение важного\n- **Выравнивание** - порядок элементов\n- **Повторение** - консистентность\n- **Пропорции** - золотое сечение\n\n## Сетка\n\nСетка помогает организовать контент:\n\n- 12-колоночная сетка\n- Модульная сетка\n- Baseline сетка\n\n## Отступы\n\nИспользуйте консистентные отступы для создания ритма.' }
      ]
    },
    {
      title: 'Node.js Backend Разработка',
      description: 'Создавайте серверные приложения на JavaScript. Express, MongoDB, REST API.',
      category: 'Node.js',
      level: 'Intermediate',
      duration: '30 ч',
      image: 'https://images.unsplash.com/photo-1618401471353-b98afee0b2eb?auto=format&fit=crop&w=800&q=80',
      popularity: 85,
      is_recommended: 1,
      lessons: [
        { title: 'Введение в Node.js', content: '# Node.js - JavaScript на сервере\n\nNode.js позволяет запускать JavaScript вне браузера, на сервере.\n\n## Что такое Node.js?\n\n- Среда выполнения JavaScript на основе V8\n- Асинхронный и событийно-ориентированный\n- Огромная экосистема пакетов (npm)\n\n## Преимущества\n\n- Один язык для фронтенда и бэкенда\n- Высокая производительность\n- Большое сообщество\n- Быстрая разработка' },
        { title: 'Модули и NPM', content: '# Модули и пакетный менеджер\n\n## Модули в Node.js\n\n```javascript\n// Экспорт\nmodule.exports = { function1, function2 };\n\n// Импорт\nconst { function1 } = require(\'./module\');\n```\n\n## ES6 Модули\n\n```javascript\n// Экспорт\nexport function myFunction() {}\n\n// Импорт\nimport { myFunction } from \'./module.js\';\n```\n\n## NPM\n\n```bash\nnpm install express\nnpm install --save-dev nodemon\n```\n\n## package.json\n\nФайл с зависимостями и скриптами проекта.' },
        { title: 'Express Framework', content: '# Express - веб-фреймворк\n\nExpress - минималистичный и гибкий фреймворк для Node.js.\n\n## Установка\n\n```bash\nnpm install express\n```\n\n## Базовое приложение\n\n```javascript\nconst express = require(\'express\');\nconst app = express();\n\napp.get(\'/\', (req, res) => {\n  res.send(\'Hello World!\');\n});\n\napp.listen(3000);\n```\n\n## Роутинг\n\n```javascript\napp.get(\'/users\', (req, res) => {});\napp.post(\'/users\', (req, res) => {});\napp.put(\'/users/:id\', (req, res) => {});\napp.delete(\'/users/:id\', (req, res) => {});\n```' },
        { title: 'REST API', content: '# REST API\n\nREST - архитектурный стиль для создания веб-сервисов.\n\n## Принципы REST\n\n- Использование HTTP методов (GET, POST, PUT, DELETE)\n- Статус-коды для ответов\n- JSON для обмена данными\n- Stateless (без состояния)\n\n## Пример API\n\n```javascript\n// GET /api/users\napp.get(\'/api/users\', (req, res) => {\n  res.json({ users: [...] });\n});\n\n// POST /api/users\napp.post(\'/api/users\', (req, res) => {\n  const user = req.body;\n  // создание пользователя\n  res.status(201).json({ user });\n});\n```' },
        { title: 'Работа с базами данных', content: '# Базы данных в Node.js\n\n## MongoDB с Mongoose\n\n```javascript\nconst mongoose = require(\'mongoose\');\n\nmongoose.connect(\'mongodb://localhost:27017/mydb\');\n\nconst UserSchema = new mongoose.Schema({\n  name: String,\n  email: String\n});\n\nconst User = mongoose.model(\'User\', UserSchema);\n```\n\n## SQL с Sequelize\n\n```javascript\nconst { Sequelize } = require(\'sequelize\');\n\nconst sequelize = new Sequelize(\'database\', \'user\', \'password\', {\n  host: \'localhost\',\n  dialect: \'mysql\'\n});\n```' },
        { title: 'Аутентификация и безопасность', content: '# Безопасность в Node.js\n\n## JWT токены\n\n```javascript\nconst jwt = require(\'jsonwebtoken\');\n\nconst token = jwt.sign({ userId: 123 }, \'secret\');\nconst decoded = jwt.verify(token, \'secret\');\n```\n\n## Хеширование паролей\n\n```javascript\nconst bcrypt = require(\'bcrypt\');\n\nconst hashed = await bcrypt.hash(password, 10);\nconst match = await bcrypt.compare(password, hashed);\n```\n\n## Middleware для аутентификации\n\n```javascript\nfunction authenticate(req, res, next) {\n  const token = req.headers.authorization;\n  // проверка токена\n  next();\n}\n```' }
      ]
    },
    {
      title: 'Основы программирования',
      description: 'Начните свой путь в программировании. Алгоритмы, структуры данных, логика.',
      category: 'Основы',
      level: 'Beginner',
      duration: '25 ч',
      image: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=800&q=80',
      popularity: 90,
      is_recommended: 1,
      lessons: [
        { title: 'Что такое программирование?', content: '# Введение в программирование\n\nПрограммирование - это процесс создания программ для компьютеров.\n\n## Зачем программировать?\n\n- Автоматизация задач\n- Решение проблем\n- Создание приложений\n- Развитие логического мышления\n\n## Языки программирования\n\n- **Высокоуровневые** - Python, JavaScript, Java\n- **Низкоуровневые** - C, Assembly\n\n## Процесс программирования\n\n1. Понимание задачи\n2. Планирование решения\n3. Написание кода\n4. Тестирование\n5. Отладка' },
        { title: 'Алгоритмы и псевдокод', content: '# Алгоритмы\n\nАлгоритм - это последовательность шагов для решения задачи.\n\n## Пример алгоритма\n\n```\n1. Начать\n2. Прочитать число A\n3. Прочитать число B\n4. Вычислить сумму = A + B\n5. Вывести сумму\n6. Конец\n```\n\n## Псевдокод\n\nПсевдокод - способ описания алгоритма на понятном языке.\n\n```\nЕСЛИ возраст >= 18 ТО\n    вывести "Совершеннолетний"\nИНАЧЕ\n    вывести "Несовершеннолетний"\nКОНЕЦ ЕСЛИ\n```' },
        { title: 'Переменные и типы данных', content: '# Переменные\n\nПеременная - это именованное хранилище для данных.\n\n## Типы данных\n\n- **Числа** - целые и дробные\n- **Строки** - текст\n- **Булевы** - true/false\n- **Массивы** - списки\n- **Объекты** - структуры данных\n\n## Примеры\n\n```javascript\nlet age = 25;           // число\nlet name = "Иван";      // строка\nlet isActive = true;    // булево\nlet scores = [85, 90, 78]; // массив\n```' },
        { title: 'Условия и циклы', content: '# Управляющие структуры\n\n## Условия\n\n```javascript\nif (score >= 90) {\n  grade = "A";\n} else if (score >= 80) {\n  grade = "B";\n} else {\n  grade = "C";\n}\n```\n\n## Циклы\n\n### For\n```javascript\nfor (let i = 0; i < 10; i++) {\n  console.log(i);\n}\n```\n\n### While\n```javascript\nwhile (condition) {\n  // код\n}\n```\n\n## Применение\n\nУсловия и циклы - основа логики программ.' },
        { title: 'Функции', content: '# Функции\n\nФункция - это блок кода, который можно переиспользовать.\n\n## Зачем нужны функции?\n\n- Избежание дублирования кода\n- Организация программы\n- Упрощение сложных задач\n\n## Пример\n\n```javascript\nfunction greet(name) {\n  return `Привет, ${name}!`;\n}\n\nconst message = greet("Иван");\n```\n\n## Параметры и возврат\n\nФункции могут принимать параметры и возвращать значения.' },
        { title: 'Структуры данных', content: '# Структуры данных\n\nСтруктуры данных - способы организации и хранения данных.\n\n## Массивы\n\n```javascript\nconst fruits = ["яблоко", "банан"];\nfruits.push("апельсин");\n```\n\n## Объекты/Словари\n\n```javascript\nconst person = {\n  name: "Иван",\n  age: 25\n};\n```\n\n## Стек и Очередь\n\n- **Стек** - LIFO (последний пришел - первый ушел)\n- **Очередь** - FIFO (первый пришел - первый ушел)' }
      ]
    },
    {
      title: 'Мобильная разработка',
      description: 'Создавайте приложения для iOS и Android. React Native, Flutter, нативные технологии.',
      category: 'Mobile Dev',
      level: 'Intermediate',
      duration: '40 ч',
      image: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=800&q=80',
      popularity: 75,
      is_recommended: 1,
      lessons: [
        { title: 'Введение в мобильную разработку', content: '# Мобильная разработка\n\nСоздание приложений для смартфонов и планшетов.\n\n## Платформы\n\n- **iOS** - iPhone, iPad\n- **Android** - устройства на базе Android\n\n## Подходы к разработке\n\n- **Нативная** - Swift/Kotlin\n- **Кроссплатформенная** - React Native, Flutter\n- **Гибридная** - Ionic, Cordova\n\n## Выбор технологии\n\nЗависит от требований проекта, бюджета и команды.' },
        { title: 'React Native основы', content: '# React Native\n\nReact Native - фреймворк для создания нативных мобильных приложений.\n\n## Преимущества\n\n- Один код для iOS и Android\n- Использование React знаний\n- Нативный вид и производительность\n\n## Установка\n\n```bash\nnpx react-native init MyApp\n```\n\n## Компоненты\n\n```jsx\nimport { View, Text } from \'react-native\';\n\n<View>\n  <Text>Привет, мир!</Text>\n</View>\n```' },
        { title: 'Навигация в мобильных приложениях', content: '# Навигация\n\nНавигация - способ перемещения между экранами.\n\n## React Navigation\n\n```javascript\nimport { NavigationContainer } from \'@react-navigation/native\';\nimport { createStackNavigator } from \'@react-navigation/stack\';\n\nconst Stack = createStackNavigator();\n\nfunction App() {\n  return (\n    <NavigationContainer>\n      <Stack.Navigator>\n        <Stack.Screen name="Home" component={HomeScreen} />\n      </Stack.Navigator>\n    </NavigationContainer>\n  );\n}\n```' },
        { title: 'Работа с API', content: '# API в мобильных приложениях\n\nМобильные приложения часто получают данные с сервера.\n\n## Fetch API\n\n```javascript\nfetch(\'https://api.example.com/data\')\n  .then(response => response.json())\n  .then(data => console.log(data));\n```\n\n## Axios\n\n```javascript\nimport axios from \'axios\';\n\naxios.get(\'https://api.example.com/data\')\n  .then(response => console.log(response.data));\n```\n\n## Обработка ошибок\n\nВажно обрабатывать ошибки сети и сервера.' },
        { title: 'Хранение данных', content: '# Локальное хранение\n\n## AsyncStorage\n\n```javascript\nimport AsyncStorage from \'@react-native-async-storage/async-storage\';\n\n// Сохранение\nawait AsyncStorage.setItem(\'key\', \'value\');\n\n// Получение\nconst value = await AsyncStorage.getItem(\'key\');\n```\n\n## SQLite\n\nДля более сложных данных можно использовать SQLite.' },
        { title: 'Публикация приложения', content: '# Публикация\n\n## iOS App Store\n\n1. Создать Apple Developer аккаунт\n2. Подготовить приложение\n3. Загрузить через Xcode\n4. Пройти модерацию\n\n## Google Play Store\n\n1. Создать Developer аккаунт\n2. Подготовить APK/AAB\n3. Загрузить в консоль\n4. Заполнить информацию\n5. Опубликовать' }
      ]
    }
  ];

  // Insert courses and lessons sequentially
  const courseStmt = db.prepare(`
    INSERT INTO courses (title, description, category, level, duration, image, popularity, is_recommended)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const lessonStmt = db.prepare(`
    INSERT INTO lessons (course_id, title, content, order_index)
    VALUES (?, ?, ?, ?)
  `);

  // Insert courses one by one
  for (const course of courses) {
    await new Promise((resolve, reject) => {
      courseStmt.run(
        course.title,
        course.description,
        course.category,
        course.level,
        course.duration,
        course.image,
        course.popularity,
        course.is_recommended,
        function(err) {
          if (err) {
            console.error('Error inserting course:', err);
            reject(err);
            return;
          }
          const courseId = this.lastID;
          
          // Insert lessons for this course
          const lessonPromises = course.lessons.map((lesson, index) => {
            return new Promise((resolveLesson, rejectLesson) => {
              lessonStmt.run(courseId, lesson.title, lesson.content, index + 1, (err) => {
                if (err) {
                  console.error('Error inserting lesson:', err);
                  rejectLesson(err);
                } else {
                  resolveLesson();
                }
              });
            });
          });
          
          Promise.all(lessonPromises)
            .then(() => resolve())
            .catch(reject);
        }
      );
    });
  }

  courseStmt.finalize();
  lessonStmt.finalize();
  
  console.log('✅ Seed completed. Database populated.');
};

// Если скрипт запущен напрямую
const isMainModule = process.argv[1] && process.argv[1].endsWith('seed.js');
if (isMainModule) {
  seed()
    .then(() => {
      process.exit(0);
    })
    .catch((err) => {
      console.error('❌ Error:', err);
      process.exit(1);
    });
}

export { seed };
