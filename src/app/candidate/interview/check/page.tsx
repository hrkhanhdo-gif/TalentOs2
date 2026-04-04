import React, { useEffect, useRef, useState } from 'react';

export default function DeviceCheck() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [micLevel, setMicLevel] = useState(0);

  useEffect(() => {
    // Request camera access
    navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      .then(stream => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
        }
        // Setup mic level visualizer
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        const source = audioContext.createMediaStreamSource(stream);
        const analyser = audioContext.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);
        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        const update = () => {
          analyser.getByteFrequencyData(dataArray);
          const avg = dataArray.reduce((a, b) => a + b) / dataArray.length;
          setMicLevel(avg);
          requestAnimationFrame(update);
        };
        update();
      })
      .catch(err => {
        console.error('Error accessing media devices', err);
        alert('Không thể truy cập camera/mic. Vui lòng cho phép quyền truy cập.');
      });
  }, []);

  const handleProceed = () => {
    // Navigate to interview session page
    window.location.href = '/candidate/interview/session';
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-2xl font-headline mb-4">Kiểm tra thiết bị</h1>
      <div className="mb-4">
        <video ref={videoRef} className="w-full rounded" muted />
      </div>
      <div className="mb-4">
        <label className="block font-body mb-1">Mức độ micro</label>
        <div className="w-full bg-gray-200 h-2 rounded">
          <div
            className="bg-primary-fixed h-2 rounded"
            style={{ width: `${micLevel}%` }}
          />
        </div>
      </div>
      <button
        onClick={handleProceed}
        className="bg-primary-fixed text-white font-headline py-2 px-4 rounded"
      >
        Bắt đầu phỏng vấn
      </button>
    </div>
  );
}
