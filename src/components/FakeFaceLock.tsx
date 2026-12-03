import { useEffect, useRef, useState } from 'react';
import { LockKeyhole, ScanFace } from 'lucide-react';
import { ArchiveMark, JournalCover } from './ArchiveMark';

export function FakeFaceLock({onBypass}: {onBypass: () => void}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [phase, setPhase] = useState<'searching'|'scanning'|'failed'>('searching');
  useEffect(() => {
    let active = true;
    let stream: MediaStream | undefined;
    navigator.mediaDevices?.getUserMedia({video:{facingMode:'user'}}).then(camera => {
      if (!active) { camera.getTracks().forEach(track => track.stop()); return; }
      stream = camera;
      if (videoRef.current) videoRef.current.srcObject = camera;
    }).catch(() => {});
    const scanning = window.setTimeout(() => setPhase('scanning'),1200);
    const failed = window.setTimeout(() => {
      active = false;
      stream?.getTracks().forEach(track => track.stop());
      setPhase('failed');
    },4500);
    return () => {
      active = false;
      stream?.getTracks().forEach(track => track.stop());
      window.clearTimeout(scanning);
      window.clearTimeout(failed);
    };
  }, []);
  return <main className="entry-screen">
    <button className="secure-hotspot" onClick={onBypass} aria-label="Secure Access"/>
    <header className="entry-head"><div className="entry-brand"><ArchiveMark/>Life—OS</div><div className="entry-lock"><LockKeyhole size={14}/> Locked</div></header>
    <div className="entry-body"><section className="entry-sheet">
      <div className="entry-copy"><p className="section-kicker"><span className="entry-dot"/> Personal archive</p><h1>Atharva’s<br/>Life—OS<span>.</span></h1>
        <div className="entry-status" role="status"><ScanFace size={22}/><div><strong>{phase === 'failed' ? 'Manual entry required' : phase === 'scanning' ? 'Scanning face…' : 'Looking for face…'}</strong><small>{phase === 'failed' ? 'Your archive is locked' : 'Face scan in progress'}</small></div></div>
      </div>
      <div className="entry-print"><JournalCover year={new Date().getFullYear()}/></div>
    </section></div>
    <video className={'entry-camera '+(phase === 'failed' ? 'camera-done' : '')} ref={videoRef} autoPlay muted playsInline aria-label="Camera preview"/>
  </main>;
}
