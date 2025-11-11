import React, { useState, useEffect } from 'react';

interface WheelProps {
  items: string[];
  onSpinEnd: (item: string) => void;
}

const Wheel: React.FC<WheelProps> = ({ items, onSpinEnd }) => {
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);

  useEffect(() => {
    // Auto-spin on mount
    if (!spinning && items.length > 0) {
      setSpinning(true);
      const winnerIndex = Math.floor(Math.random() * items.length);
      const degreesPerItem = 360 / items.length;
      
      // Calculate rotation to land on the winner
      const randomOffset = (Math.random() - 0.5) * degreesPerItem * 0.8;
      const winnerAngle = winnerIndex * degreesPerItem + randomOffset;

      // Add extra rotations for visual effect
      const extraRotations = 360 * (5 + Math.floor(Math.random() * 3));
      
      const totalRotation = extraRotations + (360 - winnerAngle);
      
      setRotation(totalRotation);

      setTimeout(() => {
        onSpinEnd(items[winnerIndex]);
      }, 6000); // Must match transition duration
    }
  }, [items, onSpinEnd, spinning]);

  const numItems = items.length;
  const degreesPerItem = 360 / numItems;

  // Colors from the reference image: Red, Yellow, Green, Blue
  const colors = ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6']; 

  const segmentVars = items.map((_, index) => {
      const startAngle = degreesPerItem * index;
      const endAngle = degreesPerItem * (index + 1);
      const color = colors[index % colors.length];
      return `${color} ${startAngle}deg ${endAngle}deg`;
  }).join(', ');

  const conicGradient = `conic-gradient(${segmentVars})`;

  const numLights = numItems > 12 ? numItems : 24;

  return (
    <div className="relative w-48 h-48 md:w-80 md:h-80 lg:w-[480px] lg:h-[480px] flex items-center justify-center">
        {/* Pointer */}
        <div 
            className="absolute -top-2 md:-top-3 lg:-top-4 w-6 h-8 md:w-8 md:h-10 lg:w-12 lg:h-16 z-20 bg-[var(--color-accent-primary)]" 
            style={{
                clipPath: 'polygon(50% 100%, 0 0, 100% 0)',
                filter: 'drop-shadow(0 4px 3px rgba(0,0,0,0.4))'
            }}
        />
        
        {/* The Wheel container for rotation */}
        <div 
            className="absolute w-full h-full transition-transform duration-[6000ms] ease-out"
            style={{ transform: `rotate(${rotation}deg)` }}
        >
            <div 
                className="w-full h-full rounded-full relative shadow-2xl border-[8px] md:border-[10px] lg:border-[20px] border-[var(--color-accent-secondary)]"
                style={{ background: conicGradient }}
            >
                 {/* Student Names */}
                 {items.map((item, index) => {
                    const angle = degreesPerItem * index + (degreesPerItem / 2);
                    const isUpsideDown = angle > 90 && angle < 270;
                    
                    return (
                        <div
                            key={index}
                            className="absolute top-0 left-1/2 -translate-x-1/2 w-1 h-1/2 origin-bottom flex justify-center items-center"
                            style={{ transform: `rotate(${angle}deg)` }}
                        >
                            <span 
                                className="text-white font-bold text-[7pt] md:text-[9pt] lg:text-[12pt]"
                                style={{
                                    transform: `rotate(${isUpsideDown ? -90 : 90}deg)`,
                                    textShadow: '1px 1px 2px rgba(0,0,0,0.5)',
                                    whiteSpace: 'nowrap',
                                    display: 'block'
                                }}
                            >
                                {item}
                            </span>
                        </div>
                    );
                })}

                 {/* Lights on the border */}
                 {[...Array(numLights).keys()].map((_, index) => {
                    const angle = (360 / numLights) * index;
                    return (
                        <div
                            key={index}
                            className="absolute w-full h-full"
                            style={{ transform: `rotate(${angle}deg)` }}
                        >
                            <div className="absolute top-[-4px] md:top-[-5px] lg:top-[-10px] left-1/2 -translate-x-1/2 w-2 h-2 md:w-2.5 md:h-2.5 lg:w-4 lg:h-4 bg-[var(--color-accent-primary)] opacity-80 rounded-full shadow-md" />
                        </div>
                    );
                })}
            </div>
        </div>
    </div>
  );
};

export default Wheel;