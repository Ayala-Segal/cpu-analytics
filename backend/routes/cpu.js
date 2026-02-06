const express = require("express");
const router = express.Router();

const { getInstanceIdByIp } = require("../aws/ec2");
const { getCpuMetrics } = require("../aws/cloudwatch");


function validateCpuParams(minutes, period) {
    const minutesNum = Number(minutes);
    const periodNum = Number(period);

    if (!minutes || !period || isNaN(minutesNum) || isNaN(periodNum) || minutesNum <= 0 || periodNum <= 0) {
        return { error: "Invalid minutes or period value" };
    }

    if (periodNum % 1 !== 0) {
        return { error: "Period must be in whole minutes" };
    }

    const periodSeconds = periodNum * 60;
    const pointsCount = Math.ceil(minutesNum * 60 / periodSeconds);

    if (pointsCount > 500) {
        return { error: "Too many points, increase interval or reduce minutes" };
    }

    return { minutesNum, periodNum, periodSeconds };
}


router.get("/cpu", async (req, res) => {
    try {
        const { minutes, period } = req.query;
        const validation = validateCpuParams(minutes, period);

        if (validation.error) {
            return res.status(400).json({ error: validation.error });
        }

        const { minutesNum, periodNum, periodSeconds } = validation;

        const ip = req.query.ip?.toString() || process.env.IP_FIXED;
        let instanceId;
        try {
            instanceId = await getInstanceIdByIp(ip);
        } catch {
            return res.status(400).json({ error: `Instance not found for IP: ${ip}` });
        }
        const endTime = new Date();
        const startTime = new Date(endTime.getTime() - minutesNum * 60 * 1000);

        const points = await getCpuMetrics(instanceId, startTime, endTime, periodSeconds);
        if (!points.length) {
            return res.status(404).json({ error: "No CPU data available for this time range." });
        }
        res.json(points);

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
