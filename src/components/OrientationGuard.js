// components/OrientationGuard.js - Portrait mode detection and warning
import { useState, useEffect } from 'react';
import { useTranslation } from '../app/context/TranslationContext';

const OrientationGuard = ({ children }) => {
  const [isPortrait, setIsPortrait] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const { translate } = useTranslation();

  useEffect(() => {
    const checkOrientation = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const isMobileDevice = width <= 768;
      const isPortraitMode = height > width;
      setIsMobile(isMobileDevice);
      setIsPortrait(isMobileDevice && isPortraitMode);
    };
    checkOrientation();
    window.addEventListener('resize', checkOrientation);
    window.addEventListener('orientationchange', () => {
      setTimeout(checkOrientation, 100);
    });
    return () => {
      window.removeEventListener('resize', checkOrientation);
      window.removeEventListener('orientationchange', checkOrientation);
    };
  }, []);

  if (isPortrait && isMobile) {
    return (
      <div className="fixed inset-0 bg-gradient-to-br from-blue-900 to-blue-600 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg shadow-2xl p-8 text-center max-w-sm">
          <div className="text-6xl mb-4 animate-bounce">📱</div>
          <h2 className="text-xl font-bold text-gray-800 mb-4">
            {translate("rotate_device_title") || "Please Rotate Your Device"}
          </h2>
          <p className="text-gray-600 mb-6">
            {translate("rotate_device_message") || "This chemistry lab works best in landscape mode for optimal viewing of experiments and controls."}
          </p>
          <div className="flex justify-center">
            <div className="bg-blue-100 p-4 rounded-lg">
              <div className="text-3xl transform rotate-90 transition-transform duration-500">
                📱 → 📱
              </div>
            </div>
          </div>
          <p className="text-sm text-gray-500 mt-4">
            {translate("rotate_device_hint") || "Rotate to landscape mode to continue"}
          </p>
        </div>
      </div>
    );
  }

  return children;
};

export default OrientationGuard;
