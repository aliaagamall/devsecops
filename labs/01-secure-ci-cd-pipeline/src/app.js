const _ = require('lodash');

function calculate(expression) {
  return eval(expression);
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

console.log('Expression:', expression);
console.log('Result:', calculate(expression));
console.log('User:', getUser('guest'));
