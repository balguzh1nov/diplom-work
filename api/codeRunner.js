import { VM } from 'vm2';

export const runCodeWithTests = (userCode, testCases, timeout = 5000) => {
  const results = [];
  let allPassed = true;

  for (const testCase of testCases) {
    const { input, expected, description } = testCase;

    try {
      const vm = new VM({
        timeout: timeout,
        sandbox: {}
      });

      // Извлекаем имя функции из кода
      const funcMatch = userCode.match(/function\s+(\w+)/);
      const funcName = funcMatch ? funcMatch[1] : null;

      if (!funcName) {
        throw new Error('Функция не найдена в коде');
      }

      // Формируем аргументы для вызова функции
      let argsString;
      if (Array.isArray(input)) {
        // Если input - массив, передаём элементы как отдельные аргументы
        argsString = input.map(arg => JSON.stringify(arg)).join(', ');
      } else {
        // Если input - одно значение, передаём его как один аргумент
        argsString = JSON.stringify(input);
      }

      // Создаём безопасный код для выполнения
      const code = `
        ${userCode}

        // Вызываем функцию с правильными аргументами
        ${funcName}(${argsString});
      `;

      const result = vm.run(code);

      // Сравниваем результат с ожидаемым
      const passed = JSON.stringify(result) === JSON.stringify(expected);

      results.push({
        description: description || `Тест ${results.length + 1}`,
        input,
        expected,
        actual: result,
        passed,
        error: null
      });

      if (!passed) {
        allPassed = false;
      }
    } catch (error) {
      allPassed = false;
      results.push({
        description: description || `Тест ${results.length + 1}`,
        input,
        expected,
        actual: null,
        passed: false,
        error: error.message
      });
    }
  }

  return {
    passed: allPassed,
    results,
    totalTests: testCases.length,
    passedTests: results.filter(r => r.passed).length
  };
};

// Простая проверка кода без тестов (для playground)
export const runCode = (code, timeout = 5000) => {
  try {
    const vm = new VM({
      timeout: timeout,
      sandbox: {
        console: {
          log: (...args) => {
            return args.join(' ');
          }
        }
      }
    });

    const result = vm.run(code);

    return {
      success: true,
      output: result,
      error: null
    };
  } catch (error) {
    return {
      success: false,
      output: null,
      error: error.message
    };
  }
};
