import { CpuSample } from "../types/cpu";

const BASE_URL = "http://localhost:5000";

export async function fetchCpuData(
  minutes: number = 60,
  interval: number = 5,
  ip: string = "172.31.88.161"
): Promise<CpuSample[]> {
  try {
    const params = new URLSearchParams({
      minutes: minutes.toString(),
      period: interval.toString(),
      ip,});
   
    const response = await fetch(`${BASE_URL}/cpu?${params.toString()}`);
    const data = await response.json();

    if (!response.ok)  throw new Error(data.error || `HTTP error! status: ${response.status}`);

    return data as CpuSample[];
  } catch (err) {
    console.error("Error fetching CPU data:", (err as Error).message);
    throw err;
  }
}
