// components/SuccessFeedback.js - Step completion success feedback
import { useEffect, useState } from 'react';
import { useTranslation } from '../app/context/TranslationContext';

const SuccessFeedback = ({ message, isVisible, onHide, duration = 2000 }) => {
  const { translate } = useTranslation();
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (isVisible) {
      // Trigger show animation
      setTimeout(() => setShow(true), 10);
      
      // Auto-hide after duration
      const timer = setTimeout(() => {
        setShow(false);
        setTimeout(() => onHide(), 300); // Wait for fade out
      }, duration);

      return () => clearTimeout(timer);
    } else {
      setShow(false);
    }
  }, [isVisible, duration, onHide]);

  if (!isVisible) return null;

  return (
    <div
      className={`fixed top-24 left-1/2 transform -translate-x-1/2 z-[200] transition-all duration-300 ${
        show ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
      }`}
    >
      <div className=" p-1 flex flex-col items-center gap-1 max-w-sm">
        {/* Success Video/Animation */}
        <div className="w-32 h-32 relative">
          <video
            src="/assets/animations/goodjob.mp4"
            autoPlay
            muted
            playsInline
            className="w-full h-full object-contain rounded-full"
            onError={(e) => {
              // Fallback if video doesn't exist
              e.target.style.display = 'none';
            }}
          />
        
        </div>

        {/* Success Message */}
        <div className="text-center">
          <h3 className="text-sm font-bold text-green-600 mb-1">
            {translate('perfect') || 'Perfect!'}
          </h3>
          {/* <p className="text-sm text-gray-700 font-semibold">
            {message || translate('great_job') || 'Great job!'}
          </p> */}
        </div>
      
      </div>

      <style jsx>{`
        @keyframes shrink {
          from {
            width: 100%;
          }
          to {
            width: 0%;
          }
        }
      `}</style>
    </div>
  );
};

export default SuccessFeedback;
