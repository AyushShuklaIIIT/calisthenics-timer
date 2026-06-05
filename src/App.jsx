import { useState, useEffect, useCallback } from 'react';

const generateWorkout = () => {
  const seq = [];
  const add = (phase, name, timeOrReps, type = 'work', mode = 'time') => 
    seq.push({ phase, name, time: timeOrReps, type, mode });

  // 1. WARM-UP
  add('Warm-up', 'Arm circles (Forward)', 30, 'work', 'time');
  add('Warm-up', 'Arm circles (Backward)', 30, 'work', 'time');
  add('Warm-up', 'Shoulder rolls (20 reps)', null, 'work', 'reps'); // Manual unit
  add('Warm-up', 'Wrist mobility', 60, 'work', 'time');
  add('Warm-up', 'Jumping jacks', 120, 'work', 'time');
  add('Warm-up', 'Scapular push-ups (15 reps)', null, 'work', 'reps'); // Manual unit
  add('Warm-up', 'Light plank hold', 30, 'work', 'time');
  add('Transition', 'Rest before Main Workout', 60, 'rest', 'time');

  // 2. MAIN WORKOUT
  // Wall Walks (6 units, 1 unit = 1 rep)
  for (let i = 1; i <= 6; i++) {
    add('Main: Wall Walks', `Wall Walk (Rep ${i}/6)`, null, 'work', 'reps'); 
    if (i < 6) add('Main: Wall Walks', `Rest`, 75, 'rest', 'time');
  }
  add('Transition', 'Rest after Wall Walks', 180, 'rest', 'time');

  // Pike Push-ups (5 units, 1 unit = 1 set of 15 reps)
  for (let i = 1; i <= 5; i++) {
    add('Main: Pike Push-ups', `Pike Push-ups (Set ${i}/5 - 15 reps)`, null, 'work', 'reps');
    if (i < 5) add('Main: Pike Push-ups', `Rest`, 150, 'rest', 'time');
  }
  add('Transition', 'Rest after Pike Push-ups', 180, 'rest', 'time');

  // Pulse Push-ups (Time-based)
  for (let i = 1; i <= 2; i++) {
    add('Main: Pulse Push-ups', `Pulse Push-ups (Round ${i}/2)`, 20, 'work', 'time');
    if (i < 2) add('Main: Pulse Push-ups', `Rest`, 45, 'rest', 'time');
  }
  add('Main: Pulse Push-ups', `Rest`, 45, 'rest', 'time');

  // Half Push-up Hold (Time-based)
  for (let i = 1; i <= 2; i++) {
    add('Main: Half Hold', `Half Hold (Round ${i}/2)`, 20, 'work', 'time');
    if (i < 2) add('Main: Half Hold', `Rest`, 45, 'rest', 'time');
  }
  add('Transition', 'Rest before Core', 120, 'rest', 'time');

  // Core Circuit (Time-based, 2 Rounds)
  for (let round = 1; round <= 2; round++) {
    add(`Main: Core (Round ${round})`, 'Scissors', 30, 'work', 'time');
    add(`Main: Core`, 'Rest', 10, 'rest', 'time');
    add(`Main: Core (Round ${round})`, 'Flutter Kicks', 30, 'work', 'time');
    add(`Main: Core`, 'Rest', 10, 'rest', 'time');
    add(`Main: Core (Round ${round})`, 'Scissors', 30, 'work', 'time');
    add(`Main: Core`, 'Rest', 10, 'rest', 'time');
    add(`Main: Core (Round ${round})`, 'Flutter Kicks', 30, 'work', 'time');
    if (round < 2) add('Main: Core', 'Circuit Rest', 60, 'rest', 'time');
  }
  add('Transition', 'Rest before Sit-ups', 60, 'rest', 'time');
  
  // Sit-ups (3 units, 1 unit = 1 set of 30 reps)
  for (let i = 1; i <= 3; i++) {
    add('Main: Sit-ups', `Sit-ups (Set ${i}/3 - 30 reps)`, null, 'work', 'reps');
    if (i < 3) add('Main: Sit-ups', `Rest`, 60, 'rest', 'time');
  }
  add('Transition', 'Rest before Finishers', 120, 'rest', 'time');

  // --- REPLACED: Forearm Plank (Time-based, 3 sets of 60 seconds) ---
  for (let i = 1; i <= 3; i++) {
    add('Main: Forearm Plank', `Forearm Plank (Set ${i}/3)`, 60, 'work', 'time');
    if (i < 3) add('Main: Forearm Plank', `Rest`, 45, 'rest', 'time');
  }
  add('Transition', 'Rest before Twists', 120, 'rest', 'time');

  // Weighted Russian Twists (4 units, 1 unit = 1 set of 20-30 reps/side)
  for (let i = 1; i <= 4; i++) {
    add('Main: Russian Twists', `Russian Twists (Set ${i}/4)`, null, 'work', 'reps');
    if (i < 4) add('Main: Russian Twists', `Rest`, 45, 'rest', 'time');
  }

  // 3. COOL-DOWN (All time-based)
  add('Cool-down', 'Chest stretch', 30, 'work', 'time');
  add('Cool-down', 'Shoulder stretch', 30, 'work', 'time');
  add('Cool-down', 'Cobra stretch', 30, 'work', 'time');
  add('Cool-down', 'Child\'s pose', 30, 'work', 'time');
  add('Cool-down', 'Wrist stretching', 30, 'work', 'time');
  add('Done', 'Workout Complete!', 0, 'rest', 'time');

  return seq;
};

// --- GLOBAL AUDIO ENGINE ---
let audioCtx = null;

const playBeep = (freq = 800, duration = 0.3, volume = 0.5) => {
  try {
    // 1. Initialize context if it doesn't exist
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioContext();
    }
    // 2. Force it awake if the browser suspended it
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    // 'triangle' cuts through background music and speakers much better than 'sine'
    osc.type = 'triangle'; 
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    
    // Set higher volume and ramp down to prevent popping noises
    gainNode.gain.setValueAtTime(volume, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
    
    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    osc.start(audioCtx.currentTime);
    osc.stop(audioCtx.currentTime + duration);
  } catch (e) {
    console.error("Audio generation failed:", e);
  }
};

const WORKOUT_PLAN = generateWorkout();

export default function App() {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  
  // States for Time-based exercises
  const [timeLeft, setTimeLeft] = useState(WORKOUT_PLAN[0].time || 0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  // States for Rep-based exercises
  const [stopwatchTime, setStopwatchTime] = useState(0);
  const [isManualRunning, setIsManualRunning] = useState(false);

  // --- PWA INSTALLATION STATE ---
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstallable, setIsInstallable] = useState(false);

  useEffect(() => {
    // Listen for the event that indicates the PWA can be installed
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault(); 
      setDeferredPrompt(e); 
      setIsInstallable(true); 
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // Listen for successful installation to hide the button
    window.addEventListener('appinstalled', () => {
      setIsInstallable(false);
      setDeferredPrompt(null);
      console.log('PWA was installed');
    });

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstallable(false); 
    }
    setDeferredPrompt(null); 
  };

  const currentStep = WORKOUT_PLAN[currentIdx];
  const nextStep = WORKOUT_PLAN[currentIdx + 1];

  const goToNextStep = useCallback(() => {
    playBeep(1000, 0.5); // High pitch for transition
    const nextIdx = currentIdx + 1;
    
    if (nextIdx < WORKOUT_PLAN.length) {
      setCurrentIdx(nextIdx);
      const step = WORKOUT_PLAN[nextIdx];
      
      if (step.mode === 'time') {
        setTimeLeft(step.time);
        setIsManualRunning(false);
        setIsTimerRunning(true); 
      } else if (step.mode === 'reps') {
        setStopwatchTime(0);
        setIsTimerRunning(false);
        setIsManualRunning(false);
      }
    } else {
      setIsFinished(true);
      setIsTimerRunning(false);
      setIsManualRunning(false);
    }
  }, [currentIdx]);

  // --- EFFECT: Countdown Timer (for time-based steps) ---
  useEffect(() => {
    let timer;
    if (isTimerRunning && currentStep.mode === 'time' && !isFinished) {
      timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            goToNextStep();
            return 0;
          }
          if (prev <= 4 && prev > 1) playBeep(400, 0.1); // Tick for last 3 seconds
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isTimerRunning, currentIdx, isFinished, currentStep.mode, goToNextStep]);

  // --- EFFECT: Stopwatch Timer (for tracking duration of manual reps) ---
  useEffect(() => {
    let timer;
    if (isManualRunning && currentStep.mode === 'reps' && !isFinished) {
      timer = setInterval(() => {
        setStopwatchTime((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isManualRunning, currentIdx, isFinished, currentStep.mode]);

  const formatTime = (seconds) => {
    if (seconds === null || seconds === undefined) return "00:00";
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  // --- UI RENDERERS ---
  const renderTimeModeControls = () => (
    <>
      <div style={styles.timer}>{formatTime(timeLeft)}</div>
      <div style={styles.controls}>
        <button 
          style={styles.button(isTimerRunning ? '#e53e3e' : '#48bb78')} 
          onClick={() => {
            if (!isTimerRunning) playBeep(1200, 0.1, 0.2); // Tiny chirp
            setIsTimerRunning(!isTimerRunning);
          }}
        >
          {isTimerRunning ? 'Pause' : 'Start'}
        </button>
        <button 
          style={styles.buttonSecondary} 
          onClick={() => {
            playBeep(1200, 0.1, 0.2); // Tiny chirp
            goToNextStep();
          }}
        >
          Skip
        </button>
      </div>
    </>
  );

  const renderRepsModeControls = () => (
    <>
      <div style={{...styles.timer, color: '#a0aec0', fontSize: '60px'}}>
        {formatTime(stopwatchTime)}
      </div>
      <p style={{marginBottom: '20px', fontStyle: 'italic', color: '#cbd5e0'}}>
        {isManualRunning ? "Unit in progress..." : "Waiting to start unit..."}
      </p>
      <div style={styles.controls}>
        {!isManualRunning ? (
          <button 
            style={styles.button('#48bb78')} 
            onClick={() => {
              playBeep(1200, 0.1, 0.2); // Tiny chirp
              setIsManualRunning(true);
            }}
          >
            Start Unit
          </button>
        ) : (
          <button 
            style={styles.button('#ecc94b', '#1a202c')} 
            onClick={() => {
              playBeep(1200, 0.1, 0.2); // Tiny chirp
              goToNextStep();
            }}
          >
            Unit Complete! (Next)
          </button>
        )}
      </div>
    </>
  );

  return (
    <div style={styles.container}>
      {isInstallable && (
        <button style={styles.installButton} onClick={handleInstallClick}>
          Install App ⬇️
        </button>
      )}

      <h1 style={styles.title}>Calisthenics Circuit</h1>
      
      {!isFinished ? (
        <div style={styles.card(currentStep.type, currentStep.mode)}>
          <div style={styles.badge}>
            {currentStep.mode === 'time' ? '⏱ Timed' : '💪 Manual Reps'}
          </div>
          
          <h2 style={styles.phase}>{currentStep.phase}</h2>
          <h3 style={styles.exerciseName}>{currentStep.name}</h3>
          
          {currentStep.mode === 'time' ? renderTimeModeControls() : renderRepsModeControls()}
          
          {nextStep && (
            <div style={styles.upNext}>
              <strong>Up Next:</strong> {nextStep.name} 
              {nextStep.mode === 'time' ? ` (${formatTime(nextStep.time)})` : ' (Manual)'}
            </div>
          )}
        </div>
      ) : (
        <div style={styles.card('work', 'time')}>
          <h2>Workout Complete!</h2>
          <p>Great job crushing that circuit.</p>
        </div>
      )}

      {/* --- SOUNDCLOUD MUSIC PLAYER --- */}
      <div style={styles.musicContainer}>
        <iframe 
          width="100%" 
          height="166" 
          scrolling="no" 
          frameBorder="no" 
          allow="autoplay" 
          style={{ borderRadius: '12px' }}
          src="https://w.soundcloud.com/player/?url=https%3A//api.soundcloud.com/playlists/1252155700&color=%232b6cb0&auto_play=false&hide_related=false&show_comments=false&show_user=false&show_reposts=false&show_teaser=false">
        </iframe>
      </div>
    </div>
  );
}

const styles = {
  container: {
    fontFamily: 'system-ui, -apple-system, sans-serif',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    backgroundColor: '#121212',
    color: '#ffffff',
    padding: '20px',
    boxSizing: 'border-box',
    position: 'relative'
  },
  installButton: {
    position: 'absolute',
    top: '20px',
    right: '20px',
    padding: '10px 15px',
    backgroundColor: '#3182ce',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontWeight: 'bold',
    cursor: 'pointer',
    boxShadow: '0 4px 6px rgba(0,0,0,0.3)',
    zIndex: 100,
  },
  title: { fontSize: '24px', marginBottom: '20px', color: '#888' },
  card: (type, mode) => ({
    backgroundColor: type === 'rest' ? '#2d3748' : (mode === 'reps' ? '#6b46c1' : '#2b6cb0'),
    padding: '40px 20px',
    borderRadius: '16px',
    width: '100%',
    maxWidth: '400px',
    textAlign: 'center',
    boxShadow: '0 10px 25px rgba(0,0,0,0.5)',
    transition: 'background-color 0.3s ease',
    position: 'relative'
  }),
  badge: {
    position: 'absolute',
    top: '15px',
    right: '15px',
    backgroundColor: 'rgba(0,0,0,0.3)',
    padding: '5px 10px',
    borderRadius: '8px',
    fontSize: '12px',
    fontWeight: 'bold',
    textTransform: 'uppercase'
  },
  phase: { fontSize: '18px', textTransform: 'uppercase', letterSpacing: '1px', opacity: 0.8, marginTop: '10px' },
  exerciseName: { fontSize: '28px', margin: '15px 0' },
  timer: { fontSize: '80px', fontWeight: 'bold', margin: '20px 0', fontVariantNumeric: 'tabular-nums' },
  controls: { display: 'flex', gap: '10px', justifyContent: 'center', marginTop: '10px' },
  button: (bgColor, color = 'white') => ({
    padding: '15px 20px',
    fontSize: '18px',
    fontWeight: 'bold',
    backgroundColor: bgColor,
    color: color,
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    flex: 1,
    boxShadow: '0 4px 6px rgba(0,0,0,0.2)'
  }),
  buttonSecondary: {
    padding: '15px 20px',
    fontSize: '16px',
    backgroundColor: '#4a5568',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
  },
  upNext: { 
    marginTop: '30px', 
    padding: '15px', 
    backgroundColor: 'rgba(0,0,0,0.2)', 
    borderRadius: '8px', 
    fontSize: '15px' 
  },
  musicContainer: {
    marginTop: '30px',
    width: '100%',
    maxWidth: '400px',
    boxShadow: '0 10px 25px rgba(0,0,0,0.5)',
    borderRadius: '12px'
  }
};