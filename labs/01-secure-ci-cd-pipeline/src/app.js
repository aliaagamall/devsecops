const _ = require('lodash');

function calculate(expression) {
  const parts = expression.trim().split(/\s+/);

  if (parts.length !== 3) {
    throw new Error('Invalid expression');
  }

  const [leftRaw, operator, rightRaw] = parts;
  const left = Number(leftRaw);
  const right = Number(rightRaw);

  if (
    !Number.isFinite(left) ||
    !Number.isFinite(right) ||
    !['+', '-', '*', '/'].includes(operator)
  ) {
    throw new Error('Invalid expression');
  }

  if (operator === '/' && right === 0) {
    throw new Error('Division by zero');
  }

  switch (operator) {
    case '+': return left + right;
    case '-': return left - right;
    case '*': return left * right;
    case '/': return left / right;
  }
}

function getUser(username) {
  return _.get(
    {
      admin: {
        username: 'admin',
        role: 'administrator'
      }
    },
    'admin.username',
    username
  );
}

const expression = process.argv[2] || '2 + 3';

try {
  console.log('Expression:', expression);
  console.log('Result:', calculate(expression));
  console.log('User:', getUser('guest'));
} catch (error) {
  console.error('Error:', error.message);
  process.exitCode = 1;
}
