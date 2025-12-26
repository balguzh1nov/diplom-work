import db from './db.js';

const seedTasks = () => {
  console.log('🎯 Adding tasks to lessons...');

  db.serialize(() => {
    // Обновляем уроки, чтобы отметить что у них есть задачи
    // Всего будет 50 уроков (9 курсов)
    const lessonIds = Array.from({ length: 50 }, (_, i) => i + 1);
    db.run(`UPDATE lessons SET has_tasks = 1 WHERE id IN (${lessonIds.join(',')})`, (err) => {
      if (err) console.error('Error updating lessons:', err);
      else console.log('✅ Updated lessons with has_tasks flag');
    });

    // Задачи для урока 1 (Введение в JavaScript)
    const task1 = {
      lesson_id: 1,
      title: 'Создайте функцию приветствия',
      description: 'Напишите функцию greeting, которая принимает имя и возвращает строку приветствия "Привет, {имя}!"',
      starter_code: 'function greeting(name) {\n  // Ваш код здесь\n}',
      test_cases: JSON.stringify([
        {
          input: 'Алексей',
          expected: 'Привет, Алексей!',
          description: 'Тест с именем Алексей'
        },
        {
          input: 'Мария',
          expected: 'Привет, Мария!',
          description: 'Тест с именем Мария'
        },
        {
          input: 'Иван',
          expected: 'Привет, Иван!',
          description: 'Тест с именем Иван'
        }
      ]),
      solution_hint: 'Используйте шаблонные строки (template literals) для создания строки приветствия',
      order_index: 0
    };

    // Задачи для урока 2 (Переменные и типы)
    const task2 = {
      lesson_id: 2,
      title: 'Сложение двух чисел',
      description: 'Создайте функцию sum, которая принимает два числа и возвращает их сумму',
      starter_code: 'function sum(a, b) {\n  // Ваш код здесь\n}',
      test_cases: JSON.stringify([
        {
          input: [5, 3],
          expected: 8,
          description: 'Сложение 5 + 3'
        },
        {
          input: [10, 20],
          expected: 30,
          description: 'Сложение 10 + 20'
        },
        {
          input: [-5, 5],
          expected: 0,
          description: 'Сложение отрицательного и положительного числа'
        }
      ]),
      solution_hint: 'Просто верните результат сложения параметров a и b',
      order_index: 0
    };

    const task3 = {
      lesson_id: 2,
      title: 'Проверка на четность',
      description: 'Напишите функцию isEven, которая принимает число и возвращает true если число четное, и false если нечетное',
      starter_code: 'function isEven(num) {\n  // Ваш код здесь\n}',
      test_cases: JSON.stringify([
        {
          input: 4,
          expected: true,
          description: '4 - четное число'
        },
        {
          input: 7,
          expected: false,
          description: '7 - нечетное число'
        },
        {
          input: 0,
          expected: true,
          description: '0 - четное число'
        },
        {
          input: -2,
          expected: true,
          description: '-2 - четное число'
        }
      ]),
      solution_hint: 'Используйте оператор остатка от деления (%) для проверки',
      order_index: 1
    };

    // Задачи для урока 3 (Функции)
    const task4 = {
      lesson_id: 3,
      title: 'Найти максимум',
      description: 'Создайте функцию findMax, которая принимает три числа и возвращает наибольшее из них',
      starter_code: 'function findMax(a, b, c) {\n  // Ваш код здесь\n}',
      test_cases: JSON.stringify([
        {
          input: [5, 10, 3],
          expected: 10,
          description: 'Максимум из 5, 10, 3'
        },
        {
          input: [1, 1, 1],
          expected: 1,
          description: 'Все числа одинаковые'
        },
        {
          input: [-5, -10, -1],
          expected: -1,
          description: 'Отрицательные числа'
        }
      ]),
      solution_hint: 'Используйте Math.max() или условные операторы',
      order_index: 0
    };

    const task5 = {
      lesson_id: 3,
      title: 'Факториал числа',
      description: 'Напишите функцию factorial, которая принимает число n и возвращает его факториал (n!)',
      starter_code: 'function factorial(n) {\n  // Ваш код здесь\n}',
      test_cases: JSON.stringify([
        {
          input: 5,
          expected: 120,
          description: 'Факториал 5'
        },
        {
          input: 0,
          expected: 1,
          description: 'Факториал 0'
        },
        {
          input: 3,
          expected: 6,
          description: 'Факториал 3'
        }
      ]),
      solution_hint: 'Используйте цикл или рекурсию. Не забудьте, что 0! = 1',
      order_index: 1
    };

    // JavaScript - Урок 4: Массивы и методы
    const task6 = {
      lesson_id: 4,
      title: 'Сумма элементов массива',
      description: 'Напишите функцию sumArray, которая принимает массив чисел и возвращает их сумму',
      starter_code: 'function sumArray(arr) {\n  // Ваш код здесь\n}',
      test_cases: JSON.stringify([
        { input: [[1, 2, 3]], expected: 6, description: 'Сумма [1, 2, 3]' },
        { input: [[10, 20, 30]], expected: 60, description: 'Сумма [10, 20, 30]' },
        { input: [[-5, 5, 0]], expected: 0, description: 'Сумма с отрицательными числами' }
      ]),
      solution_hint: 'Используйте метод reduce() или цикл for для суммирования элементов',
      order_index: 0
    };

    // JavaScript - Урок 5: Объекты
    const task7 = {
      lesson_id: 5,
      title: 'Создание объекта пользователя',
      description: 'Создайте функцию createUser, которая принимает имя и возраст, и возвращает объект с полями name, age и методом greet, который возвращает приветствие',
      starter_code: 'function createUser(name, age) {\n  // Ваш код здесь\n  return {\n    name: name,\n    age: age,\n    greet: function() {\n      // Ваш код здесь\n    }\n  };\n}',
      test_cases: JSON.stringify([
        { input: ['Иван', 25], expected: { name: 'Иван', age: 25 }, description: 'Создание пользователя Иван' },
        { input: ['Мария', 30], expected: { name: 'Мария', age: 30 }, description: 'Создание пользователя Мария' }
      ]),
      solution_hint: 'Верните объект с нужными полями. Метод greet должен возвращать строку приветствия',
      order_index: 0
    };

    // JavaScript - Урок 6: Условия и циклы
    const task8 = {
      lesson_id: 6,
      title: 'Поиск максимального числа',
      description: 'Напишите функцию findMaxInArray, которая принимает массив чисел и возвращает максимальное число',
      starter_code: 'function findMaxInArray(arr) {\n  // Ваш код здесь\n}',
      test_cases: JSON.stringify([
        { input: [[1, 5, 3, 9, 2]], expected: 9, description: 'Максимум в [1, 5, 3, 9, 2]' },
        { input: [[-10, -5, -20]], expected: -5, description: 'Максимум в отрицательных числах' },
        { input: [[42]], expected: 42, description: 'Один элемент' }
      ]),
      solution_hint: 'Используйте цикл for для прохода по массиву и сравнения элементов',
      order_index: 0
    };

    // HTML/CSS - Урок 1: Введение в HTML (lesson_id: 7)
    const task9 = {
      lesson_id: 7,
      title: 'Создание HTML структуры',
      description: 'Создайте функцию createHTMLStructure, которая возвращает строку с базовой HTML структурой: doctype, html, head с title "Моя страница", и body с заголовком h1 "Добро пожаловать"',
      starter_code: 'function createHTMLStructure() {\n  // Ваш код здесь\n  return "";\n}',
      test_cases: JSON.stringify([
        { input: [], expected: true, description: 'Функция должна возвращать валидную HTML структуру' }
      ]),
      solution_hint: 'Используйте шаблонные строки для создания HTML с тегами <!DOCTYPE html>, <html>, <head>, <title>, <body>, <h1>',
      order_index: 0
    };

    // HTML/CSS - Урок 2: CSS основы (lesson_id: 8)
    const task10 = {
      lesson_id: 8,
      title: 'Создание CSS стилей',
      description: 'Создайте функцию createCSS, которая возвращает строку с CSS правилами: для класса .button - background: blue, color: white, padding: 10px',
      starter_code: 'function createCSS() {\n  // Ваш код здесь\n  return "";\n}',
      test_cases: JSON.stringify([
        { input: [], expected: true, description: 'Функция должна возвращать валидный CSS' }
      ]),
      solution_hint: 'Используйте шаблонные строки для создания CSS с селектором .button и свойствами',
      order_index: 0
    };

    // HTML/CSS - Урок 3: Flexbox и Grid (lesson_id: 9)
    const task11 = {
      lesson_id: 9,
      title: 'Flexbox центрирование',
      description: 'Создайте функцию createFlexboxCSS, которая возвращает CSS для центрирования элемента по горизонтали и вертикали с помощью Flexbox',
      starter_code: 'function createFlexboxCSS() {\n  // Ваш код здесь\n  return "";\n}',
      test_cases: JSON.stringify([
        { input: [], expected: true, description: 'CSS должен использовать display: flex, justify-content и align-items' }
      ]),
      solution_hint: 'Используйте display: flex, justify-content: center, align-items: center',
      order_index: 0
    };

    // HTML/CSS - Урок 4: Адаптивный дизайн (lesson_id: 10)
    const task12 = {
      lesson_id: 10,
      title: 'Media Query для мобильных',
      description: 'Создайте функцию createMediaQuery, которая возвращает CSS с media query для экранов меньше 768px, где контейнер меняет flex-direction на column',
      starter_code: 'function createMediaQuery() {\n  // Ваш код здесь\n  return "";\n}',
      test_cases: JSON.stringify([
        { input: [], expected: true, description: 'CSS должен содержать @media (max-width: 768px)' }
      ]),
      solution_hint: 'Используйте @media (max-width: 768px) { .container { flex-direction: column; } }',
      order_index: 0
    };

    // HTML/CSS - Урок 5: Анимации и переходы (lesson_id: 11)
    const task13 = {
      lesson_id: 11,
      title: 'CSS анимация',
      description: 'Создайте функцию createAnimation, которая возвращает CSS с keyframes анимацией "fadeIn", которая меняет opacity с 0 до 1',
      starter_code: 'function createAnimation() {\n  // Ваш код здесь\n  return "";\n}',
      test_cases: JSON.stringify([
        { input: [], expected: true, description: 'CSS должен содержать @keyframes fadeIn' }
      ]),
      solution_hint: 'Используйте @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }',
      order_index: 0
    };

    // HTML/CSS - Урок 6: Практика (lesson_id: 12)
    const task14 = {
      lesson_id: 12,
      title: 'Создание кнопки с hover эффектом',
      description: 'Создайте функцию createButtonCSS, которая возвращает CSS для кнопки с transition и hover эффектом (изменение background-color)',
      starter_code: 'function createButtonCSS() {\n  // Ваш код здесь\n  return "";\n}',
      test_cases: JSON.stringify([
        { input: [], expected: true, description: 'CSS должен содержать transition и :hover псевдокласс' }
      ]),
      solution_hint: 'Используйте transition: background-color 0.3s и .button:hover { background-color: ... }',
      order_index: 0
    };

    // React - Урок 1: Что такое React? (lesson_id: 13)
    const task15 = {
      lesson_id: 13,
      title: 'Создание первого компонента',
      description: 'Создайте простой функциональный компонент Welcome, который принимает пропс name и возвращает JSX с приветствием "Добро пожаловать, {name}!"',
      starter_code: 'function Welcome({ name }) {\n  // Ваш код здесь\n  return (\n    <div>\n      {/* Ваш код */}\n    </div>\n  );\n}',
      test_cases: JSON.stringify([
        { input: [{ name: 'Иван' }], expected: 'Добро пожаловать, Иван!', description: 'Приветствие для Иван' }
      ]),
      solution_hint: 'Используйте JSX синтаксис и интерполяцию {name} для вывода имени',
      order_index: 0
    };

    // React - Урок 2: JSX и Компоненты (lesson_id: 14)
    const task16 = {
      lesson_id: 14,
      title: 'Компонент с несколькими элементами',
      description: 'Создайте компонент Card, который принимает title и content и отображает их в карточке с заголовком и текстом',
      starter_code: 'function Card({ title, content }) {\n  // Ваш код здесь\n  return (\n    <div>\n      {/* Ваш код */}\n    </div>\n  );\n}',
      test_cases: JSON.stringify([
        { input: [{ title: 'Заголовок', content: 'Текст' }], expected: true, description: 'Компонент должен отображать title и content' }
      ]),
      solution_hint: 'Используйте JSX для создания структуры с заголовком и параграфом',
      order_index: 0
    };

    // React - Урок 3: useState Hook (lesson_id: 15)
    const task17 = {
      lesson_id: 15,
      title: 'Счетчик с useState',
      description: 'Создайте компонент Counter, который использует useState для хранения числа. Добавьте кнопку, которая увеличивает счетчик на 1',
      starter_code: 'import { useState } from \'react\';\n\nfunction Counter() {\n  // Ваш код здесь\n  \n  return (\n    <div>\n      <p>Счетчик: {/* Ваш код */}</p>\n      <button onClick={() => {/* Ваш код */}}>+1</button>\n    </div>\n  );\n}',
      test_cases: JSON.stringify([
        { input: [], expected: true, description: 'Компонент должен использовать useState и обновлять счетчик' }
      ]),
      solution_hint: 'Используйте useState(0) для инициализации счетчика и setCount для обновления',
      order_index: 0
    };

    // React - Урок 4: useEffect Hook (lesson_id: 16)
    const task18 = {
      lesson_id: 16,
      title: 'Счетчик с useEffect',
      description: 'Создайте компонент Counter, который использует useState для хранения счетчика и useEffect для обновления заголовка страницы при изменении счетчика',
      starter_code: 'import { useState, useEffect } from \'react\';\n\nfunction Counter() {\n  // Ваш код здесь\n  \n  return (\n    <div>\n      <p>Счетчик: {/* Ваш код */}</p>\n      <button onClick={() => {/* Ваш код */}}>Увеличить</button>\n    </div>\n  );\n}',
      test_cases: JSON.stringify([
        { input: [], expected: true, description: 'Компонент должен использовать useState и useEffect' }
      ]),
      solution_hint: 'Используйте useState для счетчика и useEffect для обновления document.title',
      order_index: 0
    };

    // React - Урок 5: Обработка событий (lesson_id: 17)
    const task19 = {
      lesson_id: 17,
      title: 'Кнопка с обработчиком',
      description: 'Создайте компонент Button, который при клике показывает alert с сообщением "Кнопка нажата!"',
      starter_code: 'function Button() {\n  // Ваш код здесь\n  \n  return (\n    <button onClick={/* Ваш код */}>\n      Нажми меня\n    </button>\n  );\n}',
      test_cases: JSON.stringify([
        { input: [], expected: true, description: 'Компонент должен иметь обработчик onClick' }
      ]),
      solution_hint: 'Создайте функцию handleClick, которая вызывает alert, и передайте её в onClick',
      order_index: 0
    };

    // React - Урок 6: Условный рендеринг (lesson_id: 18)
    const task20 = {
      lesson_id: 18,
      title: 'Условное отображение',
      description: 'Создайте компонент Greeting, который принимает пропс isLoggedIn. Если isLoggedIn === true, покажите "Добро пожаловать!", иначе "Пожалуйста, войдите"',
      starter_code: 'function Greeting({ isLoggedIn }) {\n  // Ваш код здесь\n  \n  return (\n    <div>\n      {/* Ваш код */}\n    </div>\n  );\n}',
      test_cases: JSON.stringify([
        { input: [{ isLoggedIn: true }], expected: 'Добро пожаловать!', description: 'Когда пользователь залогинен' },
        { input: [{ isLoggedIn: false }], expected: 'Пожалуйста, войдите', description: 'Когда пользователь не залогинен' }
      ]),
      solution_hint: 'Используйте тернарный оператор или if/else для условного рендеринга',
      order_index: 0
    };

    // Python - Урок 1: Введение в Python (lesson_id: 19)
    const task21 = {
      lesson_id: 19,
      title: 'Функция приветствия',
      description: 'Напишите функцию greet, которая принимает имя и возвращает строку "Привет, {имя}!"',
      starter_code: 'def greet(name):\n  # Ваш код здесь\n  pass',
      test_cases: JSON.stringify([
        { input: ['Иван'], expected: 'Привет, Иван!', description: 'Приветствие для Иван' },
        { input: ['Мария'], expected: 'Привет, Мария!', description: 'Приветствие для Мария' }
      ]),
      solution_hint: 'Используйте f-строки или метод format() для форматирования строки',
      order_index: 0
    };

    // Python - Урок 2: Списки и Словари (lesson_id: 20)
    const task22 = {
      lesson_id: 20,
      title: 'Работа со списками',
      description: 'Напишите функцию processList, которая принимает список чисел и возвращает список, где каждый элемент умножен на 2',
      starter_code: 'def processList(numbers):\n  # Ваш код здесь\n  pass',
      test_cases: JSON.stringify([
        { input: [[1, 2, 3]], expected: [2, 4, 6], description: 'Умножение [1, 2, 3] на 2' },
        { input: [[5, 10, 15]], expected: [10, 20, 30], description: 'Умножение [5, 10, 15] на 2' }
      ]),
      solution_hint: 'Используйте списковое включение [x * 2 for x in numbers]',
      order_index: 0
    };

    // Python - Урок 3: Библиотека Pandas (lesson_id: 21)
    const task23 = {
      lesson_id: 21,
      title: 'Фильтрация DataFrame',
      description: 'Напишите функцию filterByAge, которая принимает DataFrame с колонкой "age" и число minAge, и возвращает DataFrame с людьми старше minAge',
      starter_code: 'import pandas as pd\n\ndef filterByAge(df, minAge):\n  # Ваш код здесь\n  pass',
      test_cases: JSON.stringify([
        { input: [], expected: true, description: 'Функция должна фильтровать по возрасту' }
      ]),
      solution_hint: 'Используйте df[df["age"] > minAge] для фильтрации',
      order_index: 0
    };

    // Python - Урок 4: NumPy (lesson_id: 22)
    const task24 = {
      lesson_id: 22,
      title: 'Среднее значение массива',
      description: 'Напишите функцию calculateMean, которая принимает массив чисел и возвращает среднее значение',
      starter_code: 'import numpy as np\n\ndef calculateMean(arr):\n  # Ваш код здесь\n  pass',
      test_cases: JSON.stringify([
        { input: [[1, 2, 3, 4, 5]], expected: 3.0, description: 'Среднее [1, 2, 3, 4, 5]' },
        { input: [[10, 20, 30]], expected: 20.0, description: 'Среднее [10, 20, 30]' }
      ]),
      solution_hint: 'Используйте np.mean() для вычисления среднего значения',
      order_index: 0
    };

    // Python - Урок 5: Визуализация (lesson_id: 23)
    const task25 = {
      lesson_id: 23,
      title: 'Создание простого графика',
      description: 'Напишите функцию createPlot, которая создает линейный график для данных x=[1,2,3,4] и y=[1,4,9,16]',
      starter_code: 'import matplotlib.pyplot as plt\n\ndef createPlot():\n  # Ваш код здесь\n  pass',
      test_cases: JSON.stringify([
        { input: [], expected: true, description: 'Функция должна создавать график' }
      ]),
      solution_hint: 'Используйте plt.plot() для создания графика и plt.show() для отображения',
      order_index: 0
    };

    // Python - Урок 6: Очистка данных (lesson_id: 24)
    const task26 = {
      lesson_id: 24,
      title: 'Удаление пропущенных значений',
      description: 'Напишите функцию removeNulls, которая принимает DataFrame и удаляет строки с пропущенными значениями',
      starter_code: 'import pandas as pd\n\ndef removeNulls(df):\n  # Ваш код здесь\n  pass',
      test_cases: JSON.stringify([
        { input: [], expected: true, description: 'Функция должна удалять строки с NaN' }
      ]),
      solution_hint: 'Используйте метод dropna() для удаления строк с пропущенными значениями',
      order_index: 0
    };

    // Java - Урок 1: JVM и Байткод (lesson_id: 25)
    const task27 = {
      lesson_id: 25,
      title: 'Простая Java программа',
      description: 'Создайте класс HelloWorld с методом main, который выводит "Привет, мир!" в консоль',
      starter_code: 'public class HelloWorld {\n  public static void main(String[] args) {\n    // Ваш код здесь\n  }\n}',
      test_cases: JSON.stringify([
        { input: [], expected: 'Привет, мир!', description: 'Программа должна выводить приветствие' }
      ]),
      solution_hint: 'Используйте System.out.println("Привет, мир!"); для вывода',
      order_index: 0
    };

    // Java - Урок 2: ООП принципы (lesson_id: 26)
    const task28 = {
      lesson_id: 26,
      title: 'Создание класса с инкапсуляцией',
      description: 'Создайте класс BankAccount с приватным полем balance (double), методом deposit для пополнения и getBalance для получения баланса',
      starter_code: 'class BankAccount {\n  // Ваш код здесь\n  \n  public void deposit(double amount) {\n    // Ваш код\n  }\n  \n  public double getBalance() {\n    // Ваш код\n    return 0;\n  }\n}',
      test_cases: JSON.stringify([
        { input: [100.0], expected: 100.0, description: 'Пополнение на 100 должно установить баланс 100' }
      ]),
      solution_hint: 'Используйте private для поля balance и public методы для доступа',
      order_index: 0
    };

    // Java - Урок 3: Классы и объекты (lesson_id: 27)
    const task29 = {
      lesson_id: 27,
      title: 'Создание класса Student',
      description: 'Создайте класс Student с полями name (String) и grade (int), конструктором и методом getInfo(), который возвращает строку с информацией о студенте',
      starter_code: 'class Student {\n  // Ваш код здесь\n  \n  // Конструктор\n  \n  // Метод getInfo()\n}',
      test_cases: JSON.stringify([
        { input: ['Иван', 5], expected: 'Студент: Иван, Оценка: 5', description: 'Создание студента Иван' }
      ]),
      solution_hint: 'Создайте поля, конструктор для инициализации и метод getInfo для форматирования строки',
      order_index: 0
    };

    // Java - Урок 4: Коллекции (lesson_id: 28)
    const task30 = {
      lesson_id: 28,
      title: 'Работа с ArrayList',
      description: 'Напишите метод addAndPrint, который принимает ArrayList<String>, добавляет элемент "Новый элемент" и возвращает размер списка',
      starter_code: 'import java.util.ArrayList;\n\npublic int addAndPrint(ArrayList<String> list) {\n  // Ваш код здесь\n  return 0;\n}',
      test_cases: JSON.stringify([
        { input: [], expected: true, description: 'Метод должен добавлять элемент и возвращать размер' }
      ]),
      solution_hint: 'Используйте list.add() для добавления и list.size() для получения размера',
      order_index: 0
    };

    // UI/UX - Урок 1: Введение в дизайн (lesson_id: 29)
    const task31 = {
      lesson_id: 29,
      title: 'Создание цветовой палитры',
      description: 'Создайте объект colorPalette с основным цветом, вторичным цветом и цветом акцента. Верните объект с hex-кодами цветов',
      starter_code: 'function createColorPalette() {\n  // Ваш код здесь\n  return {\n    primary: "#000000",\n    secondary: "#000000",\n    accent: "#000000"\n  };\n}',
      test_cases: JSON.stringify([
        { input: [], expected: true, description: 'Объект должен содержать три цвета в формате hex' }
      ]),
      solution_hint: 'Создайте объект с тремя полями, используя hex-коды цветов (например, "#FF5733")',
      order_index: 0
    };

    // UI/UX - Урок 2: Работа с цветом (lesson_id: 30)
    const task32 = {
      lesson_id: 30,
      title: 'Контрастность цветов',
      description: 'Напишите функцию isContrastGood, которая принимает два hex-кода цветов и возвращает true, если контраст достаточен (разница яркости > 125)',
      starter_code: 'function isContrastGood(color1, color2) {\n  // Ваш код здесь\n  return false;\n}',
      test_cases: JSON.stringify([
        { input: ['#000000', '#FFFFFF'], expected: true, description: 'Черный и белый имеют хороший контраст' },
        { input: ['#FF0000', '#00FF00'], expected: true, description: 'Красный и зеленый имеют контраст' }
      ]),
      solution_hint: 'Вычислите яркость каждого цвета и сравните разницу',
      order_index: 0
    };

    // UI/UX - Урок 3: Типографика (lesson_id: 31)
    const task33 = {
      lesson_id: 31,
      title: 'Создание типографической шкалы',
      description: 'Создайте объект typographyScale с размерами шрифтов для заголовков (h1-h6) и текста. Размеры должны быть в пикселях',
      starter_code: 'function createTypographyScale() {\n  // Ваш код здесь\n  return {\n    h1: 0,\n    h2: 0,\n    h3: 0,\n    body: 0\n  };\n}',
      test_cases: JSON.stringify([
        { input: [], expected: true, description: 'Объект должен содержать размеры для всех уровней' }
      ]),
      solution_hint: 'Создайте объект с размерами, где h1 самый большой, body - базовый размер (обычно 16px)',
      order_index: 0
    };

    // UI/UX - Урок 4: Композиция и сетка (lesson_id: 32)
    const task34 = {
      lesson_id: 32,
      title: 'Расчет отступов по сетке',
      description: 'Напишите функцию calculateSpacing, которая принимает базовый размер (base) и множитель (multiplier), и возвращает отступ в пикселях',
      starter_code: 'function calculateSpacing(base, multiplier) {\n  // Ваш код здесь\n  return 0;\n}',
      test_cases: JSON.stringify([
        { input: [8, 2], expected: 16, description: 'Базовый размер 8px * 2 = 16px' },
        { input: [8, 4], expected: 32, description: 'Базовый размер 8px * 4 = 32px' }
      ]),
      solution_hint: 'Умножьте базовый размер на множитель',
      order_index: 0
    };

    // Node.js - Урок 1: Введение в Node.js (lesson_id: 33)
    const task35 = {
      lesson_id: 33,
      title: 'Простой HTTP сервер',
      description: 'Создайте функцию createServer, которая возвращает строку с кодом простого Node.js сервера, который слушает порт 3000 и отвечает "Hello World"',
      starter_code: 'function createServer() {\n  // Ваш код здесь\n  return "";\n}',
      test_cases: JSON.stringify([
        { input: [], expected: true, description: 'Код должен содержать require("http") и server.listen(3000)' }
      ]),
      solution_hint: 'Используйте require("http"), createServer() и server.listen(3000)',
      order_index: 0
    };

    // Node.js - Урок 2: Модули и NPM (lesson_id: 34)
    const task36 = {
      lesson_id: 34,
      title: 'Экспорт и импорт модуля',
      description: 'Создайте функцию createModule, которая возвращает строку с кодом модуля, который экспортирует функцию add(a, b), возвращающую сумму двух чисел',
      starter_code: 'function createModule() {\n  // Ваш код здесь\n  return "";\n}',
      test_cases: JSON.stringify([
        { input: [], expected: true, description: 'Код должен содержать module.exports или export' }
      ]),
      solution_hint: 'Используйте module.exports = { add: (a, b) => a + b } или export function add',
      order_index: 0
    };

    // Node.js - Урок 3: Express Framework (lesson_id: 35)
    const task37 = {
      lesson_id: 35,
      title: 'Express роутинг',
      description: 'Создайте функцию createExpressRoute, которая возвращает строку с кодом Express приложения с GET роутом "/api/users", который возвращает JSON {users: []}',
      starter_code: 'function createExpressRoute() {\n  // Ваш код здесь\n  return "";\n}',
      test_cases: JSON.stringify([
        { input: [], expected: true, description: 'Код должен содержать app.get("/api/users", ...)' }
      ]),
      solution_hint: 'Используйте const express = require("express"), app.get("/api/users", (req, res) => res.json({users: []}))',
      order_index: 0
    };

    // Node.js - Урок 4: REST API (lesson_id: 36)
    const task38 = {
      lesson_id: 36,
      title: 'POST endpoint',
      description: 'Создайте функцию createPOSTEndpoint, которая возвращает строку с кодом Express POST роута "/api/users", который принимает body и возвращает его',
      starter_code: 'function createPOSTEndpoint() {\n  // Ваш код здесь\n  return "";\n}',
      test_cases: JSON.stringify([
        { input: [], expected: true, description: 'Код должен содержать app.post("/api/users", ...)' }
      ]),
      solution_hint: 'Используйте app.post("/api/users", (req, res) => res.json(req.body))',
      order_index: 0
    };

    // Node.js - Урок 5: Работа с базами данных (lesson_id: 37)
    const task39 = {
      lesson_id: 37,
      title: 'Подключение к БД',
      description: 'Создайте функцию createDBConnection, которая возвращает строку с кодом подключения к SQLite базе данных используя sqlite3',
      starter_code: 'function createDBConnection() {\n  // Ваш код здесь\n  return "";\n}',
      test_cases: JSON.stringify([
        { input: [], expected: true, description: 'Код должен содержать require("sqlite3") и new sqlite3.Database()' }
      ]),
      solution_hint: 'Используйте const sqlite3 = require("sqlite3") и new sqlite3.Database("database.db")',
      order_index: 0
    };

    // Node.js - Урок 6: Аутентификация (lesson_id: 38)
    const task40 = {
      lesson_id: 38,
      title: 'JWT токен',
      description: 'Создайте функцию createJWT, которая возвращает строку с кодом создания JWT токена используя jsonwebtoken с payload {userId: 123}',
      starter_code: 'function createJWT() {\n  // Ваш код здесь\n  return "";\n}',
      test_cases: JSON.stringify([
        { input: [], expected: true, description: 'Код должен содержать jwt.sign()' }
      ]),
      solution_hint: 'Используйте const jwt = require("jsonwebtoken") и jwt.sign({userId: 123}, "secret")',
      order_index: 0
    };

    // Основы программирования - Урок 1: Что такое программирование? (lesson_id: 39)
    const task41 = {
      lesson_id: 39,
      title: 'Первая программа',
      description: 'Напишите функцию helloWorld, которая возвращает строку "Привет, мир!"',
      starter_code: 'function helloWorld() {\n  // Ваш код здесь\n  return "";\n}',
      test_cases: JSON.stringify([
        { input: [], expected: 'Привет, мир!', description: 'Функция должна возвращать приветствие' }
      ]),
      solution_hint: 'Просто верните строку "Привет, мир!"',
      order_index: 0
    };

    // Основы программирования - Урок 2: Алгоритмы и псевдокод (lesson_id: 40)
    const task42 = {
      lesson_id: 40,
      title: 'Алгоритм сложения',
      description: 'Напишите функцию add, которая принимает два числа и возвращает их сумму. Реализуйте простой алгоритм сложения',
      starter_code: 'function add(a, b) {\n  // Ваш код здесь\n  return 0;\n}',
      test_cases: JSON.stringify([
        { input: [5, 3], expected: 8, description: 'Сложение 5 + 3' },
        { input: [10, 20], expected: 30, description: 'Сложение 10 + 20' }
      ]),
      solution_hint: 'Просто верните результат сложения a + b',
      order_index: 0
    };

    // Основы программирования - Урок 3: Переменные и типы данных (lesson_id: 41)
    const task43 = {
      lesson_id: 41,
      title: 'Работа с переменными',
      description: 'Напишите функцию createVariables, которая возвращает объект с переменными: name (строка), age (число), isStudent (булево)',
      starter_code: 'function createVariables() {\n  // Ваш код здесь\n  return {};\n}',
      test_cases: JSON.stringify([
        { input: [], expected: true, description: 'Объект должен содержать name, age, isStudent' }
      ]),
      solution_hint: 'Верните объект { name: "Иван", age: 25, isStudent: true }',
      order_index: 0
    };

    // Основы программирования - Урок 4: Условия и циклы (lesson_id: 42)
    const task44 = {
      lesson_id: 42,
      title: 'Проверка возраста',
      description: 'Напишите функцию checkAge, которая принимает возраст и возвращает "Совершеннолетний" если возраст >= 18, иначе "Несовершеннолетний"',
      starter_code: 'function checkAge(age) {\n  // Ваш код здесь\n  return "";\n}',
      test_cases: JSON.stringify([
        { input: [18], expected: 'Совершеннолетний', description: 'Возраст 18' },
        { input: [17], expected: 'Несовершеннолетний', description: 'Возраст 17' },
        { input: [25], expected: 'Совершеннолетний', description: 'Возраст 25' }
      ]),
      solution_hint: 'Используйте if/else для проверки условия age >= 18',
      order_index: 0
    };

    // Основы программирования - Урок 5: Функции (lesson_id: 43)
    const task45 = {
      lesson_id: 43,
      title: 'Функция вычисления площади',
      description: 'Напишите функцию calculateArea, которая принимает длину и ширину, и возвращает площадь прямоугольника',
      starter_code: 'function calculateArea(length, width) {\n  // Ваш код здесь\n  return 0;\n}',
      test_cases: JSON.stringify([
        { input: [5, 3], expected: 15, description: 'Площадь 5x3 = 15' },
        { input: [10, 10], expected: 100, description: 'Площадь 10x10 = 100' }
      ]),
      solution_hint: 'Умножьте length на width и верните результат',
      order_index: 0
    };

    // Основы программирования - Урок 6: Структуры данных (lesson_id: 44)
    const task46 = {
      lesson_id: 44,
      title: 'Работа с массивом',
      description: 'Напишите функцию processArray, которая принимает массив чисел и возвращает сумму всех элементов',
      starter_code: 'function processArray(arr) {\n  // Ваш код здесь\n  return 0;\n}',
      test_cases: JSON.stringify([
        { input: [[1, 2, 3]], expected: 6, description: 'Сумма [1, 2, 3] = 6' },
        { input: [[10, 20, 30]], expected: 60, description: 'Сумма [10, 20, 30] = 60' }
      ]),
      solution_hint: 'Используйте цикл for или метод reduce() для суммирования элементов',
      order_index: 0
    };

    // Mobile Dev - Урок 1: Введение в мобильную разработку (lesson_id: 45)
    const task47 = {
      lesson_id: 45,
      title: 'React Native компонент',
      description: 'Создайте функцию createRNComponent, которая возвращает строку с кодом React Native компонента, который отображает текст "Привет, React Native!"',
      starter_code: 'function createRNComponent() {\n  // Ваш код здесь\n  return "";\n}',
      test_cases: JSON.stringify([
        { input: [], expected: true, description: 'Код должен содержать import { View, Text } и компонент' }
      ]),
      solution_hint: 'Используйте import { View, Text } from "react-native" и <View><Text>Привет, React Native!</Text></View>',
      order_index: 0
    };

    // Mobile Dev - Урок 2: React Native основы (lesson_id: 46)
    const task48 = {
      lesson_id: 46,
      title: 'Стилизация компонента',
      description: 'Создайте функцию createStyledComponent, которая возвращает строку с кодом React Native компонента с StyleSheet и стилями для текста',
      starter_code: 'function createStyledComponent() {\n  // Ваш код здесь\n  return "";\n}',
      test_cases: JSON.stringify([
        { input: [], expected: true, description: 'Код должен содержать StyleSheet.create()' }
      ]),
      solution_hint: 'Используйте StyleSheet.create({ text: { fontSize: 16, color: "black" } })',
      order_index: 0
    };

    // Mobile Dev - Урок 3: Навигация (lesson_id: 47)
    const task49 = {
      lesson_id: 47,
      title: 'Навигация между экранами',
      description: 'Создайте функцию createNavigation, которая возвращает строку с кодом React Navigation с двумя экранами: Home и Profile',
      starter_code: 'function createNavigation() {\n  // Ваш код здесь\n  return "";\n}',
      test_cases: JSON.stringify([
        { input: [], expected: true, description: 'Код должен содержать NavigationContainer и Stack.Navigator' }
      ]),
      solution_hint: 'Используйте NavigationContainer, createStackNavigator и Stack.Screen для каждого экрана',
      order_index: 0
    };

    // Mobile Dev - Урок 4: Работа с API (lesson_id: 48)
    const task50 = {
      lesson_id: 48,
      title: 'Fetch запрос',
      description: 'Создайте функцию createFetch, которая возвращает строку с кодом fetch запроса к API, который получает данные и выводит их в консоль',
      starter_code: 'function createFetch() {\n  // Ваш код здесь\n  return "";\n}',
      test_cases: JSON.stringify([
        { input: [], expected: true, description: 'Код должен содержать fetch() и .then()' }
      ]),
      solution_hint: 'Используйте fetch("https://api.example.com/data").then(res => res.json()).then(data => console.log(data))',
      order_index: 0
    };

    // Mobile Dev - Урок 5: Хранение данных (lesson_id: 49)
    const task51 = {
      lesson_id: 49,
      title: 'AsyncStorage',
      description: 'Создайте функцию createStorage, которая возвращает строку с кодом сохранения и получения данных из AsyncStorage',
      starter_code: 'function createStorage() {\n  // Ваш код здесь\n  return "";\n}',
      test_cases: JSON.stringify([
        { input: [], expected: true, description: 'Код должен содержать AsyncStorage.setItem и getItem' }
      ]),
      solution_hint: 'Используйте AsyncStorage.setItem("key", "value") и AsyncStorage.getItem("key")',
      order_index: 0
    };

    // Mobile Dev - Урок 6: Публикация (lesson_id: 50)
    const task52 = {
      lesson_id: 50,
      title: 'Подготовка к публикации',
      description: 'Создайте функцию createBuildConfig, которая возвращает строку с конфигурацией для сборки Android APK',
      starter_code: 'function createBuildConfig() {\n  // Ваш код здесь\n  return "";\n}',
      test_cases: JSON.stringify([
        { input: [], expected: true, description: 'Код должен содержать информацию о сборке' }
      ]),
      solution_hint: 'Верните строку с инструкциями: cd android && ./gradlew assembleRelease',
      order_index: 0
    };

    // Вставляем задачи в БД
    const tasks = [
      task1, task2, task3, task4, task5, task6, task7, task8, // JavaScript уроки 1-6
      task9, task10, task11, task12, task13, task14, // HTML/CSS уроки 7-12
      task15, task16, task17, task18, task19, task20, // React уроки 13-18
      task21, task22, task23, task24, task25, task26, // Python уроки 19-24
      task27, task28, task29, task30, // Java уроки 25-28
      task31, task32, task33, task34, // UI/UX уроки 29-32
      task35, task36, task37, task38, task39, task40, // Node.js уроки 33-38
      task41, task42, task43, task44, task45, task46, // Основы программирования уроки 39-44
      task47, task48, task49, task50, task51, task52 // Mobile Dev уроки 45-50
    ];
    const taskStmt = db.prepare(`
      INSERT INTO lesson_tasks (lesson_id, title, description, starter_code, test_cases, solution_hint, order_index)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    tasks.forEach(task => {
      taskStmt.run(
        task.lesson_id,
        task.title,
        task.description,
        task.starter_code,
        task.test_cases,
        task.solution_hint,
        task.order_index,
        function(err) {
          if (err) {
            console.error('Error inserting task:', err);
          } else {
            console.log(`✅ Task "${task.title}" added (ID: ${this.lastID})`);
          }
        }
      );
    });

    taskStmt.finalize(() => {
      console.log('✅ All tasks added successfully!');
    });
  });
};

// Если скрипт запущен напрямую
const isMainModule = process.argv[1] && process.argv[1].endsWith('seed-tasks.js');
if (isMainModule) {
  seedTasks();
  setTimeout(() => {
    process.exit(0);
  }, 1000);
}

export { seedTasks };
