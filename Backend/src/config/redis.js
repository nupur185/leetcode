const { createClient } = require('redis');

const redisClient = createClient({
    username: 'default',
    password: process.env.REDIS_PASS,
    socket: {
        host: 'hyperclean-macrofine-steel-27713.db.redis.io',
        port: 13512
    }
});

module.exports= redisClient;
