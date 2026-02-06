const { CloudWatchClient, GetMetricStatisticsCommand } = require("@aws-sdk/client-cloudwatch");

const cloudwatch = new CloudWatchClient({ region: process.env.AWS_REGION });

async function getCpuMetrics(instanceId, startTime, endTime, period) {
  try {
    const command = new GetMetricStatisticsCommand({
      Namespace: "AWS/EC2",
      MetricName: "CPUUtilization",
      Dimensions: [{ Name: "InstanceId", Value: instanceId }],
      StartTime: startTime,
      EndTime: endTime,
      Period: period,
      Statistics: ["Average"],
      Unit: "Percent",
    });

    const response = await cloudwatch.send(command);

    const points = (response.Datapoints || [])
      .map(dp => ({
        time: dp.Timestamp.toISOString(),
        cpu: dp.Average,
      }))
      .sort((a, b) => new Date(a.time) - new Date(b.time));

    return points;
  } catch (err) {
    console.error("Error fetching CPU metrics from CloudWatch:", err);
     throw err;
  }
}

module.exports = { getCpuMetrics };
