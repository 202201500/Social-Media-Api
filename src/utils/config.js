require('dotenv').config();

const config = {
  PORT:               parseInt(process.env.PORT, 10)              || 3000,
  NODE_ENV:           process.env.NODE_ENV                        || 'development',
  CACHE_TTL_SECONDS:  parseInt(process.env.CACHE_TTL_SECONDS, 10) || 60,
  CACHE_MAX_KEYS:     parseInt(process.env.CACHE_MAX_KEYS, 10)    || 500,
  DEFAULT_PAGE_LIMIT: parseInt(process.env.DEFAULT_PAGE_LIMIT, 10)|| 10,
  MAX_PAGE_LIMIT:     parseInt(process.env.MAX_PAGE_LIMIT, 10)    || 50,
  DATA_FILE_PATH:     process.env.DATA_FILE_PATH                  || './src/data/posts.json',
};

module.exports = config;
