import { useState, useCallback, useEffect } from 'react';
import { useTranslation } from "../app/context/TranslationContext";

const FloatingMenu = () => {
  const { currentLanguage, changeLanguage, translate, getAvailableLanguages } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [isLanguageDropdownOpen, setIsLanguageDropdownOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Check if mobile
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 640);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleMenuToggle = () => {
    setIsOpen(!isOpen);
    setIsLanguageDropdownOpen(false);
  };

  const handleLanguageToggle = (e) => {
    e.stopPropagation();
    setIsLanguageDropdownOpen(!isLanguageDropdownOpen);
  };

  const handleLanguageChange = (lang, e) => {
    e.stopPropagation();
    changeLanguage(lang);
    setIsOpen(false);
    setIsLanguageDropdownOpen(false);
  };

  const handleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch((err) => {
        console.error(`Error enabling full-screen: ${err.message}`);
      });
    } else {
      document.exitFullscreen();
    }
    setIsOpen(false);
  };

  const handleClickOutside = useCallback((event) => {
    if (isOpen && !event.target.closest('.floating-menu')) {
      setIsOpen(false);
      setIsLanguageDropdownOpen(false);
    }
  }, [isOpen]);

  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [handleClickOutside]);

  const availableLanguages = getAvailableLanguages();

  return (
    <div
      className={`fixed bottom-2 sm:bottom-5 right-2 sm:right-5 z-50 flex flex-col-reverse items-end gap-2 floating-menu ${
        isOpen ? "active" : ""
      }`}
    >
      {/* Menu Toggle Button - Smaller on mobile */}
      <button
        onClick={handleMenuToggle}
        className="bg-black/50 text-white w-10 h-10 sm:w-11 sm:h-11 rounded-full flex justify-center items-center text-lg sm:text-2xl cursor-pointer backdrop-blur-sm transition-colors hover:bg-black/70 menu-toggle shadow-lg"
      >
        <i className={`fas ${isOpen ? 'fa-times' : 'fa-bars'}`}></i>
      </button>

      {/* Menu Options */}
      <div
        className={`absolute bottom-[42px] sm:bottom-[43px] right-0 flex flex-col backdrop-blur-md bg-black/40 rounded-xl shadow-lg transition-all duration-300 origin-bottom-right ${
          isOpen
            ? "scale-100 opacity-100 pointer-events-auto"
            : "scale-0 opacity-0 pointer-events-none"
        } menu-options min-w-[140px] sm:min-w-[180px]`}
      >
        <button
          onClick={() => {
            alert(
              translate("about_us_content") ||
                "About Arif Education - Virtual Chemistry Lab"
            );
            setIsOpen(false);
          }}
          className="bg-transparent border-none py-2 sm:py-2.5 px-2.5 sm:px-3 text-left font-poppins text-[11px] sm:text-sm text-white cursor-pointer transition-colors hover:bg-white/10 rounded-t-xl menu-item flex items-center gap-1.5 sm:gap-2"
        >
          <i className="fas fa-info-circle text-xs sm:text-sm"></i>
          <span data-translate="about_us">{translate("about_us")}</span>
        </button>

        <button
          onClick={() => {
            alert(
              translate("report_issue_content") ||
                "Report an Issue - Please describe the problem you encountered"
            );
            setIsOpen(false);
          }}
          className="bg-transparent border-none py-2 sm:py-2.5 px-2.5 sm:px-3 text-left font-poppins text-[11px] sm:text-sm text-white cursor-pointer transition-colors hover:bg-white/10 menu-item flex items-center gap-1.5 sm:gap-2"
        >
          <i className="fas fa-bug text-xs sm:text-sm"></i>
          <span data-translate="report">{translate("report")}</span>
        </button>

        <button
          onClick={handleFullscreen}
          className="bg-transparent border-none py-2 sm:py-2.5 px-2.5 sm:px-3 text-left font-poppins text-[11px] sm:text-sm text-white cursor-pointer transition-colors hover:bg-white/10 menu-item flex items-center gap-1.5 sm:gap-2"
        >
          <i className="fas fa-expand-alt text-xs sm:text-sm"></i>
          <span data-translate="fullscreen">{translate("fullscreen")}</span>
        </button>

        <div
          className={`relative menu-item dropdown ${
            isLanguageDropdownOpen ? "active" : ""
          }`}
        >
          <button
            onClick={handleLanguageToggle}
            className="bg-transparent border-none py-2 sm:py-2.5 px-2.5 sm:px-3 text-left font-poppins text-[11px] sm:text-sm text-white cursor-pointer transition-colors hover:bg-white/10 w-full flex items-center gap-1.5 sm:gap-2"
          >
            <i className="fas fa-language text-xs sm:text-sm"></i>
            <span data-translate="language">{translate("language")}</span>
            <i className="fas fa-chevron-right ml-auto text-[10px] sm:text-xs"></i>
          </button>

          {/* Language Dropdown - Position differently on mobile */}
          <div
            className={`${
              isMobile 
                ? 'fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4'
                : 'absolute bottom-0 right-[calc(100%+10px)]'
            } ${
              isLanguageDropdownOpen
                ? "block opacity-100 pointer-events-auto"
                : "hidden opacity-0 pointer-events-none"
            } transition-all duration-300 dropdown-options`}
          >
            {/* Mobile close button */}
            {isMobile && isLanguageDropdownOpen && (
              <button
                onClick={() => setIsLanguageDropdownOpen(false)}
                className="absolute top-4 right-4 text-white text-2xl"
              >
                ✕
              </button>
            )}

            <div className={`${
              isMobile 
                ? 'bg-white rounded-xl shadow-2xl max-w-sm w-full max-h-[80vh] overflow-y-auto p-2'
                : 'bg-white rounded-lg shadow-lg min-w-[180px]'
            }`}>
              {isMobile && (
                <div className="text-center py-3 border-b border-gray-200 mb-2">
                  <h3 className="text-lg font-bold text-gray-800">{translate("language")}</h3>
                </div>
              )}
              {availableLanguages.map((langCode) => {
                const languageNames = {
                  en: "English",
                  am: "አማርኛ (Amharic)",
                  ti: "ትግርኛ (Tigrigna)",
                  om: "Afaan Oromoo",
                  fr: "Français",
                  so: "Soomaali"
                };
                
                return (
                  <button
                    key={langCode}
                    onClick={(e) => handleLanguageChange(langCode, e)}
                    className={`block w-full text-left px-3 py-2.5 sm:py-2 font-open-sans text-sm sm:text-base text-gray-700 cursor-pointer transition-colors border-b border-gray-100 last:border-b-0 first:rounded-t-lg last:rounded-b-lg
                      ${
                        currentLanguage === langCode
                          ? "bg-blue-100 text-blue-700 font-semibold"
                          : "hover:bg-blue-50 hover:text-blue-700"
                      }`}
                  >
                    {languageNames[langCode] || langCode.toUpperCase()}
                    {currentLanguage === langCode && (
                      <span className="ml-2 text-blue-600">✓</span>
                    )}
                  </button>
                );
              })}
              {isMobile && (
                <button
                  onClick={() => setIsLanguageDropdownOpen(false)}
                  className="w-full mt-2 py-3 bg-gray-100 text-gray-700 rounded-lg font-semibold hover:bg-gray-200 transition-colors"
                >
                  {translate("close") || "Close"}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FloatingMenu;