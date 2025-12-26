import React from 'react';
import { CheckCircle, XCircle, AlertCircle } from 'lucide-react';

interface TestResult {
  description: string;
  input: any;
  expected: any;
  actual: any;
  passed: boolean;
  error?: string | null;
}

interface TestResultsData {
  passed: boolean;
  results: TestResult[];
  totalTests: number;
  passedTests: number;
}

interface TestResultsProps {
  results: TestResultsData | null;
  hint?: string | null;
}

export const TestResults: React.FC<TestResultsProps> = ({ results, hint }) => {
  if (!results && !hint) {
    return null;
  }

  return (
    <div className="mt-4 space-y-4">
      {hint && (
        <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
            <div>
              <h4 className="font-semibold text-yellow-900">Подсказка от ИИ</h4>
              <p className="text-sm text-yellow-800 mt-1">{hint}</p>
            </div>
          </div>
        </div>
      )}

      {results && (
        <div
          className={`p-4 rounded-lg border ${
            results.passed
              ? 'bg-green-50 border-green-200'
              : 'bg-red-50 border-red-200'
          }`}
        >
          <div className="flex items-center gap-2 mb-3">
            {results.passed ? (
              <>
                <CheckCircle className="w-6 h-6 text-green-600" />
                <h3 className="text-lg font-semibold text-green-900">
                  Все тесты пройдены!
                </h3>
              </>
            ) : (
              <>
                <XCircle className="w-6 h-6 text-red-600" />
                <h3 className="text-lg font-semibold text-red-900">
                  Некоторые тесты не прошли
                </h3>
              </>
            )}
          </div>

          <div className="mb-3">
            <div className="text-sm font-medium text-gray-700">
              Пройдено: {results.passedTests} из {results.totalTests}
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
              <div
                className={`h-2 rounded-full ${
                  results.passed ? 'bg-green-500' : 'bg-red-500'
                }`}
                style={{
                  width: `${(results.passedTests / results.totalTests) * 100}%`
                }}
              />
            </div>
          </div>

          <div className="space-y-2">
            {results.results.map((result, index) => (
              <div
                key={index}
                className={`p-3 rounded border ${
                  result.passed
                    ? 'bg-white border-green-300'
                    : 'bg-white border-red-300'
                }`}
              >
                <div className="flex items-start gap-2">
                  {result.passed ? (
                    <CheckCircle className="w-4 h-4 text-green-600 mt-0.5" />
                  ) : (
                    <XCircle className="w-4 h-4 text-red-600 mt-0.5" />
                  )}
                  <div className="flex-1">
                    <div className="font-medium text-sm">
                      {result.description}
                    </div>
                    {!result.passed && (
                      <div className="mt-1 text-sm text-gray-600">
                        {result.error ? (
                          <div className="text-red-600">
                            Ошибка: {result.error}
                          </div>
                        ) : (
                          <>
                            <div>
                              Ожидалось:{' '}
                              <code className="px-1 py-0.5 bg-gray-100 rounded">
                                {JSON.stringify(result.expected)}
                              </code>
                            </div>
                            <div>
                              Получено:{' '}
                              <code className="px-1 py-0.5 bg-gray-100 rounded">
                                {JSON.stringify(result.actual)}
                              </code>
                            </div>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
