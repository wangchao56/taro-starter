module.exports = {
  extends: ['stylelint-config-standard-scss'],
  rules: {
    'no-descending-specificity': null,
    'selector-class-pattern': null,
    'scss/at-import-partial-extension': null,
    'scss/dollar-variable-pattern': null,
    'declaration-block-no-redundant-longhand-properties': null,
    'no-empty-source': null,
    'unit-no-unknown': [true, { ignoreUnits: ['rpx'] }]
  },
  ignoreFiles: ['dist/**/*', 'node_modules/**/*']
};
