import React from "react";

const Footer = ({ className = "", showPoweredBy = true }) => {
  return (
    <footer
      className={"fixed bottom-2 left-2 bg-transparent p-2 z-1000 " + className}
    >
      <div className="flex items-center gap-2 text-sm text-gray-500">
        {showPoweredBy && (
          <span>
            Powered by
          </span>
        )}
        <img
          src="https://aittechworld.com/wp-content/uploads/2022/11/AITpreview.png"
          alt="AIT"
          className="h-6 w-auto hover:opacity-80 transition-opacity duration-200"
        />
      </div>
    </footer>
  );
};

export default Footer;
