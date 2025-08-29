import React, {
  useState,
  useEffect,
  useLayoutEffect,
  useRef,
  useId,
  CSSProperties,
} from "react";
import { ChevronDown, Star, Zap, Heart, Award, Globe } from "lucide-react";

// Electric Border Component
function hexToRgba(hex: string, alpha = 1): string {
  if (!hex) return `rgba(0,0,0,${alpha})`;
  let h = hex.replace("#", "");
  if (h.length === 3) {
    h = h
      .split("")
      .map((c) => c + c)
      .join("");
  }
  const int = parseInt(h, 16);
  const r = (int >> 16) & 255;
  const g = (int >> 8) & 255;
  const b = int & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

const ElectricBorder = ({
  children,
  color = "#5227FF",
  speed = 1,
  chaos = 1,
  thickness = 2,
  className,
  style,
}) => {
  const rawId = useId().replace(/[:]/g, "");
  const filterId = `turbulent-displace-${rawId}`;
  const svgRef = useRef(null);
  const rootRef = useRef(null);
  const strokeRef = useRef(null);

  const updateAnim = () => {
    const svg = svgRef.current;
    const host = rootRef.current;
    if (!svg || !host) return;

    if (strokeRef.current) {
      strokeRef.current.style.filter = `url(#${filterId})`;
    }

    const width = Math.max(
      1,
      Math.round(host.clientWidth || host.getBoundingClientRect().width || 0)
    );
    const height = Math.max(
      1,
      Math.round(host.clientHeight || host.getBoundingClientRect().height || 0)
    );

    const dyAnims = Array.from(
      svg.querySelectorAll('feOffset > animate[attributeName="dy"]')
    );
    if (dyAnims.length >= 2) {
      dyAnims[0].setAttribute("values", `${height}; 0`);
      dyAnims[1].setAttribute("values", `0; -${height}`);
    }

    const dxAnims = Array.from(
      svg.querySelectorAll('feOffset > animate[attributeName="dx"]')
    );
    if (dxAnims.length >= 2) {
      dxAnims[0].setAttribute("values", `${width}; 0`);
      dxAnims[1].setAttribute("values", `0; -${width}`);
    }

    const baseDur = 6;
    const dur = Math.max(0.001, baseDur / (speed || 1));
    [...dyAnims, ...dxAnims].forEach((a) => a.setAttribute("dur", `${dur}s`));

    const disp = svg.querySelector("feDisplacementMap");
    if (disp) disp.setAttribute("scale", String(30 * (chaos || 1)));

    const filterEl = svg.querySelector(`#${CSS.escape(filterId)}`);
    if (filterEl) {
      filterEl.setAttribute("x", "-200%");
      filterEl.setAttribute("y", "-200%");
      filterEl.setAttribute("width", "500%");
      filterEl.setAttribute("height", "500%");
    }

    requestAnimationFrame(() => {
      [...dyAnims, ...dxAnims].forEach((a) => {
        if (typeof a.beginElement === "function") {
          try {
            a.beginElement();
          } catch {}
        }
      });
    });
  };

  useEffect(() => {
    updateAnim();
  }, [speed, chaos]);

  useLayoutEffect(() => {
    if (!rootRef.current) return;
    const ro = new ResizeObserver(() => updateAnim());
    ro.observe(rootRef.current);
    updateAnim();
    return () => ro.disconnect();
  }, []);

  const inheritRadius = {
    borderRadius: style?.borderRadius ?? "1rem",
  };

  const strokeStyle = {
    ...inheritRadius,
    borderWidth: thickness,
    borderStyle: "solid",
    borderColor: color,
  };

  const glow1Style = {
    ...inheritRadius,
    borderWidth: thickness,
    borderStyle: "solid",
    borderColor: hexToRgba(color, 0.6),
    filter: `blur(${0.5 + thickness * 0.25}px)`,
    opacity: 0.5,
  };

  const glow2Style = {
    ...inheritRadius,
    borderWidth: thickness,
    borderStyle: "solid",
    borderColor: color,
    filter: `blur(${2 + thickness * 0.5}px)`,
    opacity: 0.5,
  };

  const bgGlowStyle = {
    ...inheritRadius,
    transform: "scale(1.08)",
    filter: "blur(32px)",
    opacity: 0.3,
    zIndex: -1,
    background: `linear-gradient(-30deg, ${hexToRgba(
      color,
      0.8
    )}, transparent, ${color})`,
  };

  return (
    <div
      ref={rootRef}
      className={"relative isolate " + (className ?? "")}
      style={style}
    >
      <svg
        ref={svgRef}
        className='fixed -left-[10000px] -top-[10000px] w-[10px] h-[10px] opacity-[0.001] pointer-events-none'
        aria-hidden
        focusable='false'
      >
        <defs>
          <filter
            id={filterId}
            colorInterpolationFilters='sRGB'
            x='-20%'
            y='-20%'
            width='140%'
            height='140%'
          >
            <feTurbulence
              type='turbulence'
              baseFrequency='0.02'
              numOctaves='10'
              result='noise1'
              seed='1'
            />
            <feOffset in='noise1' dx='0' dy='0' result='offsetNoise1'>
              <animate
                attributeName='dy'
                values='700; 0'
                dur='6s'
                repeatCount='indefinite'
                calcMode='linear'
              />
            </feOffset>

            <feTurbulence
              type='turbulence'
              baseFrequency='0.02'
              numOctaves='10'
              result='noise2'
              seed='1'
            />
            <feOffset in='noise2' dx='0' dy='0' result='offsetNoise2'>
              <animate
                attributeName='dy'
                values='0; -700'
                dur='6s'
                repeatCount='indefinite'
                calcMode='linear'
              />
            </feOffset>

            <feTurbulence
              type='turbulence'
              baseFrequency='0.02'
              numOctaves='10'
              result='noise1'
              seed='2'
            />
            <feOffset in='noise1' dx='0' dy='0' result='offsetNoise3'>
              <animate
                attributeName='dx'
                values='490; 0'
                dur='6s'
                repeatCount='indefinite'
                calcMode='linear'
              />
            </feOffset>

            <feTurbulence
              type='turbulence'
              baseFrequency='0.02'
              numOctaves='10'
              result='noise2'
              seed='2'
            />
            <feOffset in='noise2' dx='0' dy='0' result='offsetNoise4'>
              <animate
                attributeName='dx'
                values='0; -490'
                dur='6s'
                repeatCount='indefinite'
                calcMode='linear'
              />
            </feOffset>

            <feComposite in='offsetNoise1' in2='offsetNoise2' result='part1' />
            <feComposite in='offsetNoise3' in2='offsetNoise4' result='part2' />
            <feBlend
              in='part1'
              in2='part2'
              mode='color-dodge'
              result='combinedNoise'
            />
            <feDisplacementMap
              in='SourceGraphic'
              in2='combinedNoise'
              scale='30'
              xChannelSelector='R'
              yChannelSelector='B'
            />
          </filter>
        </defs>
      </svg>

      <div
        className='absolute inset-0 pointer-events-none'
        style={inheritRadius}
      >
        <div
          ref={strokeRef}
          className='absolute inset-0 box-border'
          style={strokeStyle}
        />
        <div className='absolute inset-0 box-border' style={glow1Style} />
        <div className='absolute inset-0 box-border' style={glow2Style} />
        <div className='absolute inset-0' style={bgGlowStyle} />
      </div>

      <div className='relative' style={inheritRadius}>
        {children}
      </div>
    </div>
  );
};

// Accordion Component
const AccordionItem = ({
  title,
  content,
  icon: Icon,
  isOpen,
  onToggle,
  borderColor,
  speed = 0.8,
}) => {
  return (
    <div className='mb-6'>
      <ElectricBorder
        color={borderColor}
        speed={speed}
        chaos={isOpen ? 1.5 : 0.8}
        thickness={3}
        className='transition-all duration-500'
        style={{ borderRadius: "1rem" }}
      >
        <div className='backdrop-blur-sm rounded-2xl overflow-hidden'>
          <button
            className='w-full p-6 text-left flex items-center justify-between focus:outline-none group transition-all duration-300 hover:bg-white/5'
            onClick={onToggle}
          >
            <div className='flex items-center space-x-4'>
              <div
                className={`p-3 rounded-full bg-gradient-to-br from-white/20 to-white/10 backdrop-blur-sm transition-all duration-500 ${
                  isOpen
                    ? "rotate-12 scale-110 shadow-lg"
                    : "group-hover:scale-105"
                }`}
              >
                <Icon className='w-6 h-6 text-white drop-shadow-lg' />
              </div>
              <h3 className='text-xl font-bold text-white group-hover:text-white/90 transition-colors'>
                {title}
              </h3>
            </div>
            <div className='relative'>
              <ChevronDown
                className={`w-6 h-6 text-white transition-all duration-500 ${
                  isOpen ? "rotate-180 scale-110" : "group-hover:scale-110"
                }`}
              />
              {isOpen && (
                <div className='absolute inset-0 w-6 h-6 bg-white/20 rounded-full animate-ping'></div>
              )}
            </div>
          </button>

          <div
            className={`overflow-hidden transition-all duration-700 ease-in-out ${
              isOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
            }`}
          >
            <div className='px-6 pb-6'>
              <div className='bg-gradient-to-r from-white/10 to-white/5 backdrop-blur-sm rounded-xl p-6 border border-white/10 shadow-inner'>
                <div className='flex items-start space-x-3'>
                  <div className='w-1 h-full bg-gradient-to-b from-white/40 to-white/10 rounded-full mt-1'></div>
                  <p className='text-white/90 leading-relaxed text-base'>
                    {content}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </ElectricBorder>
    </div>
  );
};

const CreativeAccordion = () => {
  const [openItem, setOpenItem] = useState(null);

  const accordionData = [
    {
      id: 1,
      title: "Features & Capabilities",
      content:
        "Our platform offers cutting-edge features including real-time collaboration, AI-powered insights, advanced analytics, and seamless integrations with your favorite tools. Experience the future of productivity with our innovative solutions.",
      icon: Star,
      borderColor: "#8B5CF6", // purple
    },
    {
      id: 2,
      title: "Performance & Speed",
      content:
        "Built for lightning-fast performance with optimized algorithms and smart caching. Our infrastructure ensures 99.9% uptime with global CDN coverage, delivering exceptional user experiences across all devices and platforms.",
      icon: Zap,
      borderColor: "#06B6D4", // cyan
    },
    {
      id: 3,
      title: "User Experience",
      content:
        "Designed with love and attention to detail, our user interface provides an intuitive and delightful experience. Every interaction is crafted to feel natural and engaging, making complex tasks simple and enjoyable.",
      icon: Heart,
      borderColor: "#EC4899", // pink
    },
    {
      id: 4,
      title: "Awards & Recognition",
      content:
        "Recognized by industry leaders and users alike, we've received multiple awards for innovation, design excellence, and customer satisfaction. Our commitment to quality has earned us a place among the top solutions in our category.",
      icon: Award,
      borderColor: "#F59E0B", // amber
    },
    {
      id: 5,
      title: "Global Reach",
      content:
        "Serving customers worldwide with localized support in multiple languages and regions. Our global infrastructure ensures fast, reliable service no matter where you are, with 24/7 customer support and local partnerships.",
      icon: Globe,
      borderColor: "#10B981", // emerald
    },
  ];

  const handleItemToggle = (itemId) => {
    setOpenItem(openItem === itemId ? null : itemId);
  };

  return (
    <div className='min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 p-8'>
      <div className='max-w-4xl mx-auto'>
        <div className='text-center mb-12'>
          <h1 className='text-5xl font-bold text-white mb-4'>
            <span className='bg-clip-text text-transparent bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400'>
              Electric Accordion
            </span>
          </h1>
          <p className='text-xl text-white/70 max-w-2xl mx-auto'>
            Explore our features with animated electric borders and smooth
            interactions
          </p>
        </div>

        <div className='space-y-1'>
          {accordionData.map((item) => (
            <AccordionItem
              key={item.id}
              title={item.title}
              content={item.content}
              icon={item.icon}
              borderColor={item.borderColor}
              speed={openItem === item.id ? 1.5 : 0.8}
              isOpen={openItem === item.id}
              onToggle={() => handleItemToggle(item.id)}
            />
          ))}
        </div>

        <div className='mt-12 text-center'>
          <ElectricBorder
            color={
              openItem
                ? accordionData.find((item) => item.id === openItem)
                    ?.borderColor
                : "#6366F1"
            }
            speed={1.2}
            chaos={1.2}
            thickness={2}
            style={{ borderRadius: "2rem" }}
          >
            <div className='bg-gradient-to-r from-slate-900/60 to-slate-800/40 backdrop-blur-sm rounded-2xl px-8 py-4'>
              <div className='flex items-center justify-center space-x-3'>
                <div
                  className={`w-3 h-3 rounded-full transition-all duration-500 ${
                    openItem
                      ? "bg-green-400 animate-pulse shadow-lg shadow-green-400/50"
                      : "bg-slate-400"
                  }`}
                ></div>
                <span className='text-white/90 font-medium'>
                  {openItem
                    ? `${
                        accordionData.find((item) => item.id === openItem)
                          ?.title
                      } is expanded`
                    : "Select an item to explore"}
                </span>
              </div>
            </div>
          </ElectricBorder>
        </div>
      </div>
    </div>
  );
};

export default CreativeAccordion;
