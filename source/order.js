// The app's source files, in load order. build.js and the tests both use this list.
module.exports = ['core.js', 'engine.js', 'maths.js', 'phonics.js', 'banks.js', 'spelling.js', 'sentences.js', 'grammar.js', 'passages.js', 'reading.js', 'reasoning.js', 'shapes.js', 'lessons.js', 'working.js', 'tables.js', 'tests.js', 'weekly.js', 'store.js', 'ui.js'];
module.exports.content = module.exports.filter((f) => f !== 'store.js' && f !== 'ui.js');
