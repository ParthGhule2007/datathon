import { useEffect, useState } from 'react';
import { fetchReport, downloadReport } from '../services/reportService';

const Report = () => {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchReport();
        setReport(data);
      } catch (err) {
        setError(err?.response?.data?.message || err?.message || 'Cannot load report');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleDownload = async () => {
    try {
      const resp = await downloadReport();
      const url = window.URL.createObjectURL(new Blob([resp.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'mindbuddy-report.pdf');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error(err);
      setError('Unable to download report');
    }
  };

  if (loading) return <p>Loading report...</p>;
  if (error) return <p className="text-rose-300">{error}</p>;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Report</h1>
      <section className="glass-card p-5 rounded-2xl">
        <p><strong>Date:</strong> {report.date}</p>
        <p><strong>Mood:</strong> {report.mood}</p>
        <p><strong>Sleep Hours:</strong> {report.sleepHours}</p>
        <p><strong>Screen Time:</strong> {report.screenTime}</p>
        <p><strong>Stress Level:</strong> {report.stressLevel}</p>
        <p><strong>Conclusion:</strong> {report.conclusion}</p>
      </section>

      <button onClick={handleDownload} className="rounded-xl bg-sky-500 px-5 py-2 text-white hover:bg-sky-400">Download PDF</button>
    </div>
  );
};

export default Report;
