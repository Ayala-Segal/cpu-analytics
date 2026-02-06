const { EC2Client, DescribeInstancesCommand } = require("@aws-sdk/client-ec2");

const ec2 = new EC2Client({ region: process.env.AWS_REGION });

async function getInstanceIdByIp(ip) {
  const command = new DescribeInstancesCommand({
    Filters: [
      {
        Name: "private-ip-address",
        Values: [ip],
      },
    ],
  });

  const response = await ec2.send(command);

  if (!response.Reservations?.length) {
    throw new Error("No instance found with this IP");
  }

  return response.Reservations[0].Instances[0].InstanceId;
}

module.exports = { getInstanceIdByIp };