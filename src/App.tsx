/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Utensils, RotateCw, X, Trophy } from 'lucide-react';

interface FoodSpot {
  id: string;
  name: string;
  color: string;
  price: '₦' | '₦₦' | '₦₦₦';
  description: string;
  location: string;
}

const INITIAL_SPOTS: FoodSpot[] = [
  { id: '1', name: "Jaja", color: "#6366f1", price: '₦', description: "The legendary student hub. Known for affordable variety.", location: "Jaja Hall" },
  { id: '2', name: "New Hall Amala", color: "#ec4899", price: '₦₦', description: "Arguably the best Amala on campus. Expect queues!", location: "New Hall" },
  { id: '3', name: "Korede Spaghetti", color: "#10b981", price: '₦', description: "Famous spicy spaghetti that fuels late-night sessions.", location: "Management Sciences" },
  { id: '4', name: "Faculty of Arts", color: "#f59e0b", price: '₦₦', description: "Solid rice and beans selections with great swallow.", location: "Arts Block" },
  { id: '5', name: "Cook Indomie", color: "#ef4444", price: '₦', description: "The ultimate quick fix. Add two eggs for the pro experience.", location: "Various" },
  { id: '6', name: "Salads & More", color: "#8b5cf6", price: '₦₦₦', description: "For the health-conscious student. Fresh and crisp.", location: "Commercial Road" },
];

export default function App() {
  const [spots, setSpots] = useState<FoodSpot[]>(INITIAL_SPOTS);
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [winner, setWinner] = useState<FoodSpot | null>(null);
  const [showManager, setShowManager] = useState(false);
  const [newSpotName, setNewSpotName] = useState('');
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const numSlices = spots.length;
  const sliceAngle = (2 * Math.PI) / numSlices;

  const drawWheel = useCallback((currentRotation: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const radius = canvas.width / 2;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    spots.forEach((spot, i) => {
      const angle = currentRotation + (i * sliceAngle);
      
      ctx.beginPath();
      ctx.moveTo(radius, radius);
      ctx.arc(radius, radius, radius, angle, angle + sliceAngle);
      ctx.fillStyle = spot.color;
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.4)";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.save();
      ctx.translate(radius, radius);
      ctx.rotate(angle + sliceAngle / 2);
      ctx.textAlign = "right";
      ctx.fillStyle = "white";
      ctx.font = "bold 24px 'Inter', sans-serif";
      ctx.shadowColor = "rgba(0, 0, 0, 0.2)";
      ctx.shadowBlur = 4;
      ctx.fillText(spot.name.length > 15 ? spot.name.substring(0, 12) + '...' : spot.name, radius - 40, 10);
      ctx.restore();
    });

    // Decorative Hub
    ctx.beginPath();
    ctx.arc(radius, radius, 30, 0, 2 * Math.PI);
    ctx.fillStyle = "#1e293b";
    ctx.fill();
    ctx.strokeStyle = "white";
    ctx.lineWidth = 4;
    ctx.stroke();
  }, [sliceAngle, spots]);

  useEffect(() => {
    drawWheel(rotation);
  }, [rotation, drawWheel]);

  const spin = () => {
    if (isSpinning || spots.length < 2) return;
    setIsSpinning(true);
    setWinner(null);

    const spinDuration = 4000;
    const startRotation = rotation;
    const extraRotation = (Math.PI * 2 * 7) + (Math.random() * Math.PI * 2);
    const startTime = performance.now();

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / spinDuration, 1);
      const easeOut = 1 - Math.pow(1 - progress, 4);
      const currentRot = startRotation + (extraRotation * easeOut);
      setRotation(currentRot);

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        finishSpin(currentRot);
      }
    };
    requestAnimationFrame(animate);
  };

  const finishSpin = (finalRotation: number) => {
    setIsSpinning(false);
    const arrowAngle = 1.5 * Math.PI;
    const normalizedRotation = finalRotation % (Math.PI * 2);
    
    let winningIndex = -1;
    for (let i = 0; i < numSlices; i++) {
      let start = (normalizedRotation + i * sliceAngle) % (Math.PI * 2);
      let end = (start + sliceAngle) % (Math.PI * 2);
      if (start < end) {
        if (arrowAngle >= start && arrowAngle <= end) winningIndex = i;
      } else {
        if (arrowAngle >= start || arrowAngle <= end) winningIndex = i;
      }
    }
    setWinner(spots[winningIndex === -1 ? 0 : winningIndex]);
  };

  const addSpot = () => {
    if (!newSpotName.trim()) return;
    const colors = ["#6366f1", "#ec4899", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4", "#f97316"];
    const newSpot: FoodSpot = {
      id: Date.now().toString(),
      name: newSpotName,
      color: colors[spots.length % colors.length],
      price: '₦₦',
      description: "A custom student favorite.",
      location: "Campus"
    };
    setSpots([...spots, newSpot]);
    setNewSpotName('');
  };

  const removeSpot = (id: string) => {
    if (spots.length <= 2) return;
    setSpots(spots.filter(s => s.id !== id));
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 flex flex-col items-center py-12 px-4">
      <div className="fixed top-0 left-0 w-full h-1 bg-indigo-600 z-50 text-center text-[10px] text-white font-bold leading-none py-1">
        UNILAG DECISION ENGINE v2.0
      </div>
      
      <main className="w-full max-w-xl bg-white rounded-[2.5rem] shadow-2xl shadow-slate-200 p-8 md:p-12 border border-slate-100 flex flex-col items-center relative overflow-hidden">
        {/* Abstract Background Detail */}
        <div className="absolute -top-24 -left-24 w-64 h-64 bg-indigo-50 rounded-full blur-3xl opacity-60" />
        <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-pink-50 rounded-full blur-3xl opacity-60" />

        <header className="text-center mb-8 relative">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-200 mb-6 rotate-3">
            <Utensils size={28} />
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 mb-2">Campus Cravings</h1>
          <p className="text-slate-400 font-semibold tracking-widest text-[10px] uppercase bg-slate-100 px-3 py-1 rounded-full inline-block">
            Official UNILAG Food Spinner
          </p>
        </header>

        <section className="relative group mb-10">
          <div className="absolute -top-5 left-1/2 -translate-x-1/2 z-30 pointer-events-none">
            <div className="w-8 h-10 bg-slate-900 clip-path-arrow border-2 border-white rounded-t-lg shadow-xl" />
          </div>

          <div className="relative p-3 rounded-full bg-white shadow-inner animate-in fade-in zoom-in duration-700">
            <canvas 
              ref={canvasRef} 
              width={800} 
              height={800} 
              className="w-72 h-72 md:w-96 md:h-96 rounded-full shadow-2xl"
            />
          </div>
        </section>

        <div className="flex flex-col w-full gap-4 relative z-10">
          <button 
            onClick={spin}
            disabled={isSpinning}
            className={`
              w-full py-5 rounded-2xl font-black text-xl tracking-wide flex items-center justify-center gap-3 transition-all duration-300
              ${isSpinning 
                ? 'bg-slate-100 text-slate-300 cursor-not-allowed' 
                : 'bg-indigo-600 text-white shadow-xl shadow-indigo-100 hover:bg-indigo-700 hover:-translate-y-1 active:translate-y-0'}
            `}
          >
            <RotateCw size={24} className={isSpinning ? 'animate-spin' : ''} />
            {isSpinning ? 'SELECTING...' : 'SPIN FOR LUNCH'}
          </button>

          <button 
            onClick={() => setShowManager(!showManager)}
            className="text-slate-400 font-bold text-xs hover:text-indigo-600 transition-colors py-2 flex items-center justify-center gap-2"
          >
            {showManager ? 'CLOSE MANAGER' : 'MANAGE EATERIES'}
          </button>
        </div>

        <AnimatePresence>
          {showManager && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="w-full mt-6 space-y-4 overflow-hidden border-t border-slate-100 pt-6"
            >
              <div className="flex gap-2">
                <input 
                  type="text" 
                  value={newSpotName}
                  onChange={(e) => setNewSpotName(e.target.value)}
                  placeholder="Add a new spot..."
                  className="flex-1 bg-slate-50 border-none rounded-xl px-4 text-sm font-medium focus:ring-2 focus:ring-indigo-500"
                />
                <button 
                  onClick={addSpot}
                  className="bg-slate-900 text-white px-6 rounded-xl font-bold text-sm hover:bg-slate-800"
                >
                  ADD
                </button>
              </div>
              <div className="grid grid-cols-1 gap-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                {spots.map(spot => (
                  <div key={spot.id} className="flex items-center justify-between bg-slate-50 p-3 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: spot.color }} />
                      <span className="text-sm font-bold text-slate-700">{spot.name}</span>
                    </div>
                    <button onClick={() => removeSpot(spot.id)} className="text-slate-300 hover:text-red-500 p-1">
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <AnimatePresence>
        {winner && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/80 backdrop-blur-xl flex items-center justify-center z-[100] p-4 overflow-y-auto"
          >
            <motion.div 
              initial={{ scale: 0.8, y: 40 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white rounded-[3rem] p-8 md:p-12 max-w-md w-full shadow-2xl relative text-center my-auto"
            >
              <div className="absolute top-8 left-1/2 -translate-x-1/2 opacity-5 translate-y-4">
                <Utensils size={200} />
              </div>
              
              <div className="relative">
                <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-indigo-50 text-indigo-600 mb-8 animate-bounce">
                  <Trophy size={48} />
                </div>
                
                <h2 className="text-slate-400 font-extrabold text-xs uppercase tracking-[0.3em] mb-4">You're heading to:</h2>
                <h3 className="text-5xl font-black text-slate-900 mb-6">{winner.name}</h3>
                
                <div className="flex flex-wrap justify-center gap-2 mb-8">
                  <span className="bg-emerald-100 text-emerald-700 px-4 py-1.5 rounded-full text-xs font-bold leading-none flex items-center">
                    {winner.price}
                  </span>
                  <span className="bg-indigo-100 text-indigo-700 px-4 py-1.5 rounded-full text-xs font-bold leading-none flex items-center">
                    {winner.location}
                  </span>
                  <span className={`px-4 py-1.5 rounded-full text-xs font-bold leading-none flex items-center ${
                    new Date().getHours() >= 8 && new Date().getHours() <= 21 
                      ? 'bg-green-100 text-green-700' 
                      : 'bg-red-100 text-red-700'
                  }`}>
                    {new Date().getHours() >= 8 && new Date().getHours() <= 21 ? '● OPEN NOW' : '● LIKELY CLOSED'}
                  </span>
                </div>

                <div className="bg-slate-50 rounded-3xl p-6 mb-8 text-left border border-slate-100">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Student Pro-Tip</h4>
                  <p className="text-slate-600 font-medium text-sm leading-relaxed">
                    {winner.description}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-4">
                  <button 
                    onClick={() => setWinner(null)}
                    className="py-4 bg-slate-900 text-white rounded-2xl font-black text-sm hover:bg-slate-800 transition-all"
                  >
                    AWESOME!
                  </button>
                  <a 
                    href={`https://www.google.com/search?q=UNILAG+${encodeURIComponent(winner.name)}+${encodeURIComponent(winner.location)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="py-4 bg-slate-100 text-slate-600 rounded-2xl font-black text-sm hover:bg-slate-200 transition-all flex items-center justify-center gap-2"
                  >
                    FIND ON MAP
                  </a>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <footer className="mt-8 text-center">
        <p className="text-[10px] text-slate-400 font-black tracking-widest uppercase">
          Department of Student Wellbeing • Akoka
        </p>
      </footer>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
      `}</style>
    </div>
  );
}

