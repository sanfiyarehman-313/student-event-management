import React, { useEffect, useMemo, useState } from "react";

function getTargetDate(dateStr, timeStr) {
  // dateStr: "YYYY-MM-DD"  timeStr: "HH:mm"
  return new Date(`${dateStr}T${timeStr}:00`);
}

export default function EventCountdown({ date, time }) {
  const target = useMemo(() => getTargetDate(date, time), [date, time]);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const diff = target.getTime() - now;

  if (Number.isNaN(target.getTime())) return null;

  if (diff <= 0) return <p className="muted">Event started 🎉</p>;

  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / (24 * 3600));
  const hours = Math.floor((totalSec % (24 * 3600)) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;

  return (
    <p className="muted">
      Starts in: <b>{days}</b>d <b>{hours}</b>h <b>{mins}</b>m <b>{secs}</b>s
    </p>
  );
}
