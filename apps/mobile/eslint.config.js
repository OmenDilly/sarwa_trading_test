const expo = require('eslint-config-expo/flat');

module.exports = [...expo, { ignores: ['ios/**', 'android/**', 'dist/**', '.expo/**', 'coverage/**'] }];
