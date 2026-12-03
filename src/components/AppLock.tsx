import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Lock, Fingerprint, Delete, ScanFace } from 'lucide-react';

interface AppLockProps {
  onUnlock: () => void;
}

export function AppLock({ onUnlock }: AppLockProps) {
  const [pin, setPin] = useState<string>('');
  const [error, setError] = useState(false);
  const CORRECT_PIN = '2718';

  const handleNumberClick = (num: string) => {
    if (pin.length < 4) {
      const newPin = pin + num;
      setPin(newPin);
      
      if (newPin.length === 4) {
        if (newPin === CORRECT_PIN) {
          setTimeout(() => {
            sessionStorage.setItem('app_unlocked', 'true');
            onUnlock();
          }, 300);
        } else {
          setError(true);
          setTimeout(() => {
            setPin('');
            setError(false);
          }, 600);
        }
      }
    }
  };

  const handleDelete = () => {
    setPin(prev => prev.slice(0, -1));
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        handleNumberClick(e.key);
      } else if (e.key === 'Backspace') {
        handleDelete();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [pin, error]); // Include error to prevent typing during shake animation if needed, though handleNumberClick handles length

  return (
    <div className="pin-screen">
      <div className="pin-sheet">
        <div className="pin-lock"><Lock size={24}/></div>
        <p className="section-kicker">Life—OS</p><h1>Unlock archive</h1>
        <p role="status">{error ? 'Incorrect PIN. Try again.' : 'Enter your four-digit PIN.'}</p>
        <div className={'pin-dots '+(error ? 'animate-shake' : '')}>{[0,1,2,3].map(i=><i key={i} className={pin.length > i ? 'filled' : ''}/>)}</div>
        <div className="pin-keys">
          {[1,2,3,4,5,6,7,8,9].map(n=><button key={n} onClick={() => handleNumberClick(String(n))}>{n}</button>)}
          <span/><button onClick={() => handleNumberClick('0')}>0</button>
          <button aria-label="Delete last digit" onClick={handleDelete}><Delete size={22}/></button>
        </div>
      </div>
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-8px); }
          75% { transform: translateX(8px); }
        }
        .animate-shake {
          animation: shake 0.2s ease-in-out 0s 2;
        }
      `}} />
    </div>
  );
}
