import Redis from 'redis';
import moment from 'moment';

const redisClient = Redis.createClient();

await redisClient.connect().catch(console.error);

const RATE_LIMIT_WINDOW_SECONDS = 60; // 1 minute
const RATE_LIMIT_MAX_REQUESTS = 10; // 10 requests per minute

export const checkRateLimit = async (req: any, res: any, next: any) => {
    const ip = req.headers['ip'];
    const currentTime = moment().unix();

    console.log("ip", ip);

    const result = await redisClient.hGetAll(ip.toString());

    console.log("ip", ip, "current Time",currentTime,"result",result);

    if(Object.keys(result).length === 0) {
        await redisClient.hSet(ip.toString(), {
            "created_at": currentTime,
            count: 1
        })

        return next();
    }
    const createdAt = parseInt(result.created_at);
    const count = parseInt(result.count);
    if(currentTime - createdAt > RATE_LIMIT_WINDOW_SECONDS) {
        await redisClient.hSet(ip.toString(), {
            created_at: currentTime,
            count: 1
        } )

        return next();
    }

    if(count >= RATE_LIMIT_MAX_REQUESTS) {
        const remainingTime = createdAt + RATE_LIMIT_WINDOW_SECONDS - currentTime;
        res.setHeader('Retry-After', remainingTime.toString());
        return res.status(429).json({
            success: false,
            message: 'Rate limit exceeded',
            remainingTime: remainingTime
        });
    } else {
        await redisClient.hSet(ip.toString(), {
            created_at: result.created_at,
            count: count + 1
        })  ;
        return next();
    }
}