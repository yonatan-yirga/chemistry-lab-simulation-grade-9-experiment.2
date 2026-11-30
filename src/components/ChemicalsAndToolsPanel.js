import { useState, useEffect } from "react";
import { useTranslation } from "../app/context/TranslationContext";
import { ChemicalBottleSVG } from "./experiments/ChlorousAcidComponents";
import { getBariumSulphatePanelItems } from "./experiments/bariumSulphateApparatus";
import { useExperiment } from "../app/context/ExperimentContext";

/* ── Mini icons with responsive sizing ── */
const StandMini = ({ scale = 1 }) => (
  <svg width={42 * scale} height={48 * scale} viewBox="0 0 46 60">
    <rect x="4" y="52" width="28" height="6" rx="2" fill="#334155" />
    <rect x="12" y="6" width="4" height="48" rx="1" fill="#94a3b8" />
    <rect x="10" y="24" width="8" height="6" rx="1" fill="#475569" />
    <rect x="18" y="25.5" width="16" height="3" fill="#cbd5e1" />
    <rect x="34" y="20" width="8" height="14" rx="2" fill="#64748b" stroke="#334155" strokeWidth="0.8" />
  </svg>
);

const FlaskMini = ({ scale = 1 }) => (
  <img
    src="/assets/materials/round-flask.png"
    alt="Round-Bottom Flask"
    style={{
      width: Math.max(24, 44 * scale),
      height: Math.max(24, 44 * scale),
      objectFit: "contain",
      display: "block",
      filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.12))",
    }}
  />
);

const TestTubeMini = ({ scale = 1 }) => (
  <svg width={24 * scale} height={48 * scale} viewBox="0 0 30 60">
    <path d="M 8 6 L 8 48 A 7 7 0 0 0 22 48 L 22 6 Z" fill="#e0f2fe" opacity="0.7" stroke="#38bdf8" strokeWidth="1.5" />
    <path d="M 9 34 L 9 48 A 6 6 0 0 0 21 48 L 21 34 Z" fill="#7dd3fc" opacity="0.8" />
  </svg>
);

const DeliveryTubeMini = ({ scale = 1 }) => (
  <svg width={48 * scale} height={40 * scale} viewBox="0 0 60 40">
    <polygon points="6,24 18,24 16,36 8,36" fill="#d97706" />
    <path d="M 12 24 L 12 10 Q 12 4 20 4 L 40 4 Q 48 4 50 14 L 50 36" fill="none" stroke="#60a5fa" strokeWidth="3.5" strokeLinecap="round" />
  </svg>
);

const GlassWoolMini = ({ scale = 1 }) => (
  <svg width={40 * scale} height={36 * scale} viewBox="0 0 45 40">
    <ellipse cx="22" cy="20" rx="16" ry="10" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
    <path d="M 12 18 Q 18 12 24 22 Q 30 16 34 20" fill="none" stroke="#94a3b8" strokeWidth="1.5" />
  </svg>
);

/* ── Item Detail Modal ── */
const ItemDetailModal = ({ item, isOpen, onClose, translate }) => {
  if (!isOpen || !item) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full"
        onClick={e => e.stopPropagation()}>
        <div className="bg-gradient-to-r from-blue-700 to-indigo-800 text-white px-6 py-4 rounded-t-2xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 bg-white/20 rounded-lg">
              {item.icon}
            </div>
            <h3 className="text-lg font-bold">{item.label}</h3>
          </div>
          <button onClick={onClose} className="text-white/80 hover:text-white text-2xl leading-none">✕</button>
        </div>
        <div className="p-6">
          <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">
            {translate("use") || "Laboratory Use"}
          </h4>
          <p className="text-gray-700 leading-relaxed text-sm">{item.usageInfo}</p>
          <button onClick={onClose}
            className="w-full mt-6 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors">
            {translate("close") || "Close"}
          </button>
        </div>
      </div>
    </div>
  );
};

const ChemicalsAndToolsPanel = () => {
  const { translate } = useTranslation();
  const { currentExperiment } = useExperiment();
  const [dragging, setDragging] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [panelScale, setPanelScale] = useState(1);

  useEffect(() => {
    const updateScale = () => {
      const w = window.innerWidth;
      if (w < 380) setPanelScale(0.55);
      else if (w < 480) setPanelScale(0.65);
      else if (w < 640) setPanelScale(0.75);
      else if (w < 768) setPanelScale(0.85);
      else setPanelScale(1);
    };
    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, []);

  const equipmentItems = [
    {
      itemType: "stand", action: "place_stand",
      label: translate("stand") || "Retort Stand",
      sub: translate("stand_sub") || "With clamp", icon: <StandMini scale={panelScale} />,
      usageInfo: translate("stand_use") || "Heavy cast-iron base with steel rod and attached clamp to support glassware.",
    },
    {
      itemType: "flask", action: "place_flask",
      label: translate("flask") || "Round-Bottom Flask",
      sub: translate("flask_sub") || "250 mL", icon: <FlaskMini scale={panelScale} />,
      usageInfo: translate("flask_use") || "250 mL flask for containing reaction.",
    },
    {
      itemType: "test_tube", action: "place_test_tube",
      label: translate("test_tube") || "Test Tube",
      sub: translate("test_tube_sub") || "Gas receiver", icon: <TestTubeMini scale={panelScale} />,
      usageInfo: translate("test_tube_use") || "Holds water and collects NO2 gas.",
    },
    {
      itemType: "delivery_tube", action: "connect_delivery_tube",
      label: translate("delivery_tube") || "Delivery Tube",
      sub: translate("delivery_tube_sub") || "With cork", icon: <DeliveryTubeMini scale={panelScale} />,
      usageInfo: translate("delivery_tube_use") || "Directs evolved NO2 gas into test tube.",
    },
    {
      itemType: "glass_wool", action: "add_glass_wool",
      label: translate("glass_wool") || "Glass Wool",
      sub: translate("glass_wool_sub") || "For test tube top", icon: <GlassWoolMini scale={panelScale} />,
      usageInfo: translate("glass_wool_use") || "Placed at the top of the test tube to seal it and trap acid mist.",
    },
  ];

  const solutionItems = [
    {
      itemType: "concHNO3", action: "add_nitric_acid",
      label: translate("conc_hno3") || "Conc. HNO₃",
      sub: translate("conc_hno3_sub") || "40 mL (68%)",
      icon: <ChemicalBottleSVG type="concHNO3" size="mini" scale={panelScale} />,
      usageInfo: translate("conc_hno3_use") || "Concentrated nitric acid (40 mL, 68%) oxidizes copper.",
    },
    {
      itemType: "copperTurnings", action: "add_copper",
      label: translate("copper_turnings") || "Copper Turnings",
      sub: translate("copper_turnings_sub") || "5 g Cu",
      icon: <ChemicalBottleSVG type="copperTurnings" size="mini" scale={panelScale} />,
      usageInfo: translate("copper_turnings_use") || "5 g copper metal turnings.",
    },
    {
      itemType: "distH2O", action: "add_water",
      label: translate("distilled_water") || "Distilled Water",
      sub: translate("distilled_water_sub") || "H₂O",
      icon: <ChemicalBottleSVG type="distH2O" size="mini" scale={panelScale} />,
      usageInfo: translate("water_use") || "Water for test tube.",
    },
  ];

  // Experiment 3.2 supplies its own photo-realistic materials list
  let equipmentList = equipmentItems;
  let solutionList = solutionItems;
  if (currentExperiment?.id === "bariumSulphate") {
    const tr = (k) => {
      const v = translate(k);
      return v && v !== k ? v : (currentExperiment.text?.[k] || k);
    };
    const items = getBariumSulphatePanelItems(tr, panelScale);
    equipmentList = items.equipment;
    solutionList = items.solutions;
  }

  const onDragStart = (e, item) => {
    e.dataTransfer.setData("text/plain", JSON.stringify({ itemType: item.itemType, action: item.action }));
    e.dataTransfer.effectAllowed = "copy";
    requestAnimationFrame(() => setDragging(item.itemType));
  };
  const onDragEnd = () => requestAnimationFrame(() => setDragging(null));

  const openModal  = item => { setSelectedItem(item); setModalOpen(true); };
  const closeModal = () => { setModalOpen(false); setSelectedItem(null); };

  const Card = ({ item }) => {
    const isDragging = dragging === item.itemType;
    return (
      <div
        className="relative flex-shrink-0 flex flex-col items-center group pt-2 px-1 sm:px-2"
        data-item={item.itemType}
      >
        <button onClick={() => openModal(item)}
          className="absolute -top-1 right-0 z-10 w-5 h-5 bg-blue-500 hover:bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold shadow-md transition-all hover:scale-110 opacity-0 group-hover:opacity-100 focus:opacity-100"
          title={translate("view_info") || "View info"}>
          <span className="text-xs">i</span>
        </button>
        <div draggable onDragStart={e => onDragStart(e, item)} onDragEnd={onDragEnd}
          title={`${item.label}`}
          className={["flex flex-col items-center px-1 py-1 select-none cursor-grab active:cursor-grabbing transition-transform duration-150 w-full",
            isDragging ? "opacity-35 pointer-events-none" : "hover:scale-105"].join(" ")}
          style={{ 
            minWidth: Math.max(40, 60 * panelScale), 
            maxWidth: Math.max(56, 80 * panelScale)
          }}>
          <div className="flex items-center justify-center" style={{ 
            height: Math.max(36, 56 * panelScale), 
            width: "100%" 
          }}>
            <div style={{ 
              transform: `scale(${Math.min(1, panelScale)})`, 
              transformOrigin: "center" 
            }}>{item.icon}</div>
          </div>
          <div className="text-[8px] sm:text-[9px] md:text-xs font-semibold text-gray-800 text-center leading-tight mt-1">
            {item.label}
          </div>
          {item.sub && <div className="text-[7px] sm:text-[8px] md:text-xs text-gray-500 text-center leading-tight">{item.sub}</div>}
        </div>
      </div>
    );
  };

  return (
    <>
      <div className="bg-gradient-to-br from-blue-50 to-slate-100 rounded-xl shadow-lg flex flex-col h-full overflow-hidden">
        <div className="bg-gradient-to-r from-blue-700 to-indigo-800 text-white px-2 py-1.5 sm:px-3 sm:py-2.5 rounded-t-xl shadow-md flex-shrink-0">
          <h2 className="text-[9px] sm:text-[10px] md:text-sm font-bold flex items-center justify-center gap-1 sm:gap-2">
            <span>{translate("materials_equipment") || "Materials & Equipment"}</span>
          </h2>
        </div>
        <div className="flex flex-col gap-1 sm:gap-2 p-1 sm:p-2 flex-1 min-h-0 overflow-y-auto">
          <div>
            <div className="text-[8px] sm:text-[9px] md:text-xs font-bold text-slate-500 uppercase tracking-wider px-1 mb-0.5 sm:mb-1 flex items-center gap-1">
              🔧 {translate("equipment") || "Equipment"}
            </div>
            <div className="overflow-x-auto pb-1 scrollbar-thin scrollbar-thumb-blue-200" data-section="equipment">
              <div className="flex gap-0.5 sm:gap-1 min-w-max px-0.5 sm:px-1 items-start">
                {equipmentList.map(item => <Card key={item.itemType} item={item}/>)}
              </div>
            </div>
          </div>
          <div className="border-t border-blue-100 mx-1"/>
          <div className="flex-1">
            <div className="text-[8px] sm:text-[9px] md:text-xs font-bold text-slate-500 uppercase tracking-wider px-1 mb-0.5 sm:mb-1 flex items-center gap-1">
              🧪 {translate("solutions_label") || "Chemicals & Reagents"}
            </div>
            <div className="overflow-x-auto pb-1 scrollbar-thin scrollbar-thumb-blue-200" data-section="solutions">
              <div className="flex gap-0.5 sm:gap-1 min-w-max px-0.5 sm:px-1 items-start">
                {solutionList.map(item => <Card key={item.itemType} item={item}/>)}
              </div>
            </div>
          </div>
        </div>
      </div>
      <ItemDetailModal item={selectedItem} isOpen={modalOpen} onClose={closeModal} translate={translate}/>
    </>
  );
};

export default ChemicalsAndToolsPanel;
