const app    = require('./app');
const config = require('./utils/config');

app.listen(config.PORT, () => {
  console.log(`🚀 Server running on http://localhost:${config.PORT}`);
  console.log(`   ENV  : ${config.NODE_ENV}`);
  console.log(`   Cache TTL : ${config.CACHE_TTL_SECONDS}s  |  Max keys: ${config.CACHE_MAX_KEYS}`);
});
