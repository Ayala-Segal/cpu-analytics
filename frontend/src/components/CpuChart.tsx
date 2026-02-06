import React, { useState } from "react";
import { Bar } from "react-chartjs-2";
import { fetchCpuData } from "../api/cpuApi";
import { CpuSample } from "../types/cpu";
import "./CpuChart.css";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

export const CpuChart: React.FC = () => {
  const [minutes, setMinutes] = useState(60);
  const [interval, setInterval] = useState(5);
  const [ip, setIp] = useState("172.31.88.161");
  const [data, setData] = useState<CpuSample[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFetch = async () => {
    setError(null);

    if (minutes <= 0) {
      setError("Time range must be greater than 0 minutes.");
      return;
    }
    if (minutes > 500) {
      setError("Time range cannot exceed 500 minutes.");
      return;
    }
    // Validate IP (IPv4)
    const ipPattern = /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/;
    if (!ipPattern.test(ip)) {
      setError("Invalid IP address format.");
      return;
    }

    setLoading(true);

    try {
      const cpuData = await fetchCpuData(minutes, interval, ip);
      if (cpuData.length === 0) {
        setError("No CPU data available for this time range.");
      }
      setData(cpuData);
    } catch (err: any) {
      setError(err.message || "Failed to fetch CPU metrics from server.");
    } finally {
      setLoading(false);
    }
  };

  const chartData = {
    labels: data.map((d) =>
      new Date(d.time).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })
    ),
    datasets: [
      {
        label: "CPU Usage (%)",
        data: data.map((d) => parseFloat((d.cpu * 100).toFixed(2))),
        backgroundColor: "#4bc0c0",
        borderRadius: 6,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: { display: true, position: "top" as const },
      title: { display: true, text: "EC2 CPU Usage Over Time", font: { size: 18 } },
      tooltip: {
        callbacks: {
          label: (context: any) => `CPU: ${context.parsed.y.toFixed(2)}%`,
        },
      },
    },
    scales: {
      y: { min: 0, max: 100, title: { display: true, text: "CPU Usage (%)" } },
      x: { title: { display: true, text: "Time" } },
    },
  };

  return (
    <div className="cpu-chart-container">
      <h2 className="cpu-chart-header">AWS EC2 Monitoring Dashboard</h2>
      <p className="cpu-chart-subheader">
        View CPU utilization metrics fetched directly from CloudWatch
      </p>

      <div className="cpu-chart-controls">
        <div className="cpu-chart-control">
          <label>Instance IP</label>
          <br />
          <input
            type="text"
            value={ip}
            onChange={(e) => setIp(e.target.value)}
            placeholder="Enter instance IP"
          />
          <div className="cpu-chart-control-note">
            Default: 172.31.88.161
          </div>
        </div>

        <div className="cpu-chart-control">
          <label>Time Range (minutes)</label>
          <br />
          <input
            type="number"
            value={minutes}
            min={1}
            onChange={(e) => setMinutes(Number(e.target.value))}
          />
          <div className="cpu-chart-control-note">Example: 60 = last hour</div>
        </div>

        <div className="cpu-chart-control">
          <label>Sample Interval (minutes)</label>
          <br />
          <select value={interval} onChange={(e) => setInterval(Number(e.target.value))}>
            <option value={5}>5 minutes</option>
            <option value={10}>10 minutes</option>
            <option value={15}>15 minutes</option>
            <option value={60}>60 minutes (1 hour)</option>
          </select>
          <div className="cpu-chart-control-note">Controls chart resolution</div>
        </div>

        <div className="cpu-chart-button-container">
          <button onClick={handleFetch}>{loading ? "Fetching..." : "Fetch Metrics"}</button>
        </div>
      </div>

      {error && <p className="cpu-chart-error">⚠ {error}</p>}

      <div className="cpu-chart-bar-container">
        <Bar data={chartData} options={options} />
      </div>
    </div>
  );
};
