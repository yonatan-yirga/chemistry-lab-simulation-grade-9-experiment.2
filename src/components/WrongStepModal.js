import { useEffect } from "react";
import { useTranslation } from "../app/context/TranslationContext";

const WrongStepModal = ({ isOpen, onClose, message }) => {
  const { translate } = useTranslation();

  useEffect(() => {
    if (isOpen) {
      // Auto-close after 7.5 seconds to give plenty of time to read
      const timer = setTimeout(() => {
        onClose();
      }, 7500);

      return () => clearTimeout(timer);
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm pointer-events-auto">
      {/* Error Avatar Guidance Card */}
      <div
        className="relative flex items-center gap-4 px-6 py-5 rounded-2xl shadow-2xl border-2 border-white/40 max-w-lg w-full"
        style={{
          background: 'linear-gradient(135deg, #dc2626 0%, #991b1b 100%)',
          boxShadow: '0 12px 35px rgba(220, 38, 38, 0.45)',
        }}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-2.5 right-3 w-7 h-7 rounded-full bg-white/20 hover:bg-white/35 text-white flex items-center justify-center font-bold text-sm transition"
          aria-label="Close"
        >
          ✕
        </button>

        {/* Circular Video Avatar */}
        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden bg-white border-[3px] border-white/60 flex items-center justify-center flex-shrink-0 shadow-md">
          <video
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-cover rounded-full"
            style={{ background: '#f0f0f0' }}
          >
            <source src="/assets/animations/sad.mp4" type="video/mp4" />
          </video>
        </div>

        {/* Error Message */}
        <div className="flex-grow pr-4">
          
          <p
            className="text-white font-medium text-xs sm:text-sm leading-relaxed"
            style={{
              fontFamily: '"Poppins", sans-serif',
              textShadow: '0 1px 2px rgba(0, 0, 0, 0.3)'
            }}
          >
            {message || translate("wrong_step_message") || "That's not the correct step. Please follow the instructions."}
          </p>
        </div>
      </div>
    </div>
  );
};

export default WrongStepModal;
