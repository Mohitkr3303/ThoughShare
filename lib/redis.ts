import { createClient } from "redis";

const redis = createClient({
  url: process.env.REDIS_URL,
});

redis.on("error", (error) => {
  console.error("Redis Error:", error);
});

const redisConnection = async () => {
  if (!redis.isOpen) {
    await redis.connect();
  }

  return redis;
};

export default redisConnection;
