import { randomUUID } from "node:crypto";

const limit = 35;
const windowMs = 60_000;
const starts: number[] = [];

// A single atomic reservation across workers when Redis REST is configured.
const reserve = `
local t = redis.call('TIME')
local now = t[1] * 1000 + math.floor(t[2] / 1000)
redis.call('ZREMRANGEBYSCORE', KEYS[1], '-inf', now - tonumber(ARGV[1]))
if redis.call('ZCARD', KEYS[1]) >= tonumber(ARGV[2]) then return 0 end
redis.call('ZADD', KEYS[1], now, ARGV[3])
redis.call('PEXPIRE', KEYS[1], ARGV[1])
return 1`;

export async function reserveNvidiaRequest(): Promise<boolean> {
  const prefix = process.env.UPSTASH_REDIS_REST_URL ? "UPSTASH_REDIS_REST" : "KV_REST_API";
  const url = process.env[prefix + "_URL"];
  const token = process.env[prefix + "_TOKEN"];
  if (url || token) {
    if (!url?.startsWith("https://") || !token) throw new Error("Incomplete Redis configuration");
    const response = await fetch(url, {
      method: "POST", redirect: "error", signal: AbortSignal.timeout(1000),
      headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
      body: JSON.stringify(["EVAL", reserve, "1", "pinyinpal:nvidia:requests",
        String(windowMs), String(limit), randomUUID()]),
    });
    if (!response.ok) throw new Error("Rate limiter unavailable");
    const { result } = await response.json();
    if (result !== 0 && result !== 1) throw new Error("Invalid rate limiter response");
    return result === 1;
  }

  // Without shared storage, the rolling window covers this process only.
  const now = Date.now();
  while (starts.length && starts[0] <= now - windowMs) starts.shift();
  if (starts.length >= limit) return false;
  starts.push(now);
  return true;
}
