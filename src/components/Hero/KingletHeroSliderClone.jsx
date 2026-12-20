import React, { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, Volume2, VolumeX, Pause, Play } from "lucide-react";

const HERO_VIDEO_SLIDE = {
  type: "video",
  videoUrl: "/videos/hero-banner.mp4",
  poster: "/images/banners/hero-living-room.webp",
  link: "/category/all",
  title: "Kinglet Furniture & Interior — Craftsmanship Showcase",
};

const isVideoUrl = (url = "") => /\.(mp4|webm|ogg|mov|m4v)(\?|$)/i.test(String(url));

const HERO_IMAGE_SLIDES = [
  {
    type: "image",
    image: "/images/banners/hero-dining.webp",
    link: "/category/dining",
    title: "Elegant Dining Furniture Collection",
  },
  {
    type: "image",
    image: "/images/banners/hero-interior.webp",
    link: "/interior",
    title: "Professional Interior Design Service",
  },
  {
    type: "image",
    image: "/images/banners/hero-office.webp",
    link: "/category/office",
    title: "Modern Office Furniture Solution",
  },
  {
    type: "image",
    image: "/images/banners/hero-living-room.webp",
    link: "/category/living-room",
    title: "Premium Sofa & Living Furniture Collection",
  },
  {
    type: "image",
    image: "/images/banners/hero-bedroom.webp",
    link: "/category/bed-room",
    title: "Premium Bedroom Furniture Collection",
  },
];

const HERO_SLIDES = [HERO_VIDEO_SLIDE, ...HERO_IMAGE_SLIDES];

export default function KingletHeroSliderClone() {
  const [slides, setSlides] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const videoRefs = useRef({});
  const hasLoadedCmsRef = useRef(false);

  const loadBanners = useCallback((isMountedCheck = () => true) => {
    fetch(`/api/v1/cms/banners?ts=${Date.now()}`, { cache: "no-store" })
      .then((res) => res.json())
      .then((json) => {
        if (!isMountedCheck()) return;
        if (json.success && Array.isArray(json.data)) {
          hasLoadedCmsRef.current = true;
          const dynamicSlides = json.data.map((b) =>
            isVideoUrl(b.imageUrl)
              ? {
                  type: "video",
                  id: b.id,
                  videoUrl: b.imageUrl,
                  link: b.targetUrl || "/category/all",
                  title: b.title || "Kinglet Furniture Showcase",
                }
              : {
                  type: "image",
                  id: b.id,
                  image: b.imageUrl,
                  link: b.targetUrl || "/category/all",
                  title: b.title || "Kinglet Furniture Flagship",
                }
          );
          setSlides(dynamicSlides);
          setCurrentSlide((prev) => (dynamicSlides.length === 0 ? 0 : prev >= dynamicSlides.length ? 0 : prev));
          setLoaded(true);
        }
      })
      .catch((err) => {
        if (!isMountedCheck()) return;
        console.warn("Could not fetch CMS banners:", err.message);
        if (!hasLoadedCmsRef.current) {
          setSlides(HERO_SLIDES);
        }
        setLoaded(true);
      });
  }, []);

  // Fetch dynamic CMS banners from backend & stay live-synced across edits/deletes
  useEffect(() => {
    let isMounted = true;
    const isActive = () => isMounted;
    loadBanners(isActive);

    const handleSync = () => loadBanners(isActive);
    const handleStorageSync = (e) => {
      if (e.key === "kinglet_banners_sync") loadBanners(isActive);
    };
    const handleVisibility = () => {
      if (document.visibilityState === "visible") loadBanners(isActive);
    };

    window.addEventListener("kinglet_banners_updated", handleSync);
    window.addEventListener("storage", handleStorageSync);
    window.addEventListener("focus", handleSync);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      isMounted = false;
      window.removeEventListener("kinglet_banners_updated", handleSync);
      window.removeEventListener("storage", handleStorageSync);
      window.removeEventListener("focus", handleSync);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [loadBanners]);

  const activeSlide = slides[currentSlide] || slides[0];
  const isVideoSlide = activeSlide?.type === "video";

  // Keep video Hero continuous unless manually switched; auto-advance image slides every 5.5s
  useEffect(() => {
    if (!slides.length || isVideoSlide) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [slides.length, isVideoSlide]);

  // Ensure active video element stays synced with play/mute controls
  useEffect(() => {
    Object.entries(videoRefs.current).forEach(([idxStr, el]) => {
      if (!el) return;
      if (Number(idxStr) === currentSlide) {
        el.muted = isMuted;
        if (isPlaying) {
          el.play().catch(() => {});
        } else {
          el.pause();
        }
      } else {
        el.pause();
      }
    });
  }, [currentSlide, isMuted, isPlaying, slides.length]);

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % slides.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);

  if (loaded && slides.length === 0) {
    return null;
  }

  return (
    <div
      className="kinglet-hero-slider-wrap"
      style={{
        position: "relative",
        width: "100%",
        height: "100dvh",
        minHeight: "100vh",
        overflow: "hidden",
        background: "#0a0a0c",
      }}
    >
      <style>{`
        .kinglet-hero-slider-wrap {
          height: 100vh !important;
          height: 100dvh !important;
          min-height: 100svh !important;
          max-height: none !important;
        }
        @media (max-width: 900px) {
          .kinglet-hero-slider-wrap {
            height: 100vh !important;
            height: 100dvh !important;
            min-height: 100svh !important;
            max-height: none !important;
          }
        }
        @media (max-width: 540px) {
          .kinglet-hero-slider-wrap {
            height: 100vh !important;
            height: 100dvh !important;
            min-height: 100svh !important;
            max-height: none !important;
          }
        }
      `}</style>

      {/* 100% Full Clear Banners without dark scrims or conflicting text */}
      {slides.map((slide, idx) => {
        const isActive = currentSlide === idx;
        return (
          <div
            key={idx}
            style={{
              position: "absolute",
              inset: 0,
              opacity: isActive ? 1 : 0,
              transform: isActive ? "scale(1.0)" : "scale(1.02)",
              transition: "opacity 0.9s cubic-bezier(0.16, 1, 0.3, 1), transform 5s cubic-bezier(0.16, 1, 0.3, 1)",
              pointerEvents: isActive ? "auto" : "none",
            }}
          >
            <Link
              to={slide.link || "/category/all"}
              style={{
                display: "block",
                width: "100%",
                height: "100%",
                textDecoration: "none",
                cursor: "pointer",
              }}
              title={slide.title}
            >
              {slide.type === "video" ? (
                <video
                  ref={(el) => {
                    videoRefs.current[idx] = el;
                  }}
                  src={slide.videoUrl}
                  poster={slide.poster}
                  autoPlay
                  muted={isMuted}
                  loop
                  playsInline
                  preload="auto"
                  aria-label={slide.title}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    objectPosition: "center",
                    display: "block",
                  }}
                />
              ) : (
                <img
                  src={slide.image}
                  alt={slide.title}
                  width="1920"
                  height="780"
                  fetchPriority={idx === 0 ? "high" : "auto"}
                  loading={idx === 0 ? "eager" : "lazy"}
                  onError={(e) => {
                    e.currentTarget.src = "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1920&q=80";
                  }}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    objectPosition: "center",
                    display: "block",
                  }}
                />
              )}
            </Link>
          </div>
        );
      })}

      {/* 100% Pure Transparent Top - Zero Dark Gradients */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: "85px",
          background: "transparent",
          pointerEvents: "none",
          zIndex: 5,
        }}
      />

      {/* Minimalist Prev Arrow Control */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          prevSlide();
        }}
        aria-label="Previous Slide"
        style={{
          position: "absolute",
          left: "22px",
          top: "50%",
          transform: "translateY(-50%)",
          width: "46px",
          height: "46px",
          borderRadius: "50%",
          background: "rgba(0, 0, 0, 0.32)",
          backdropFilter: "blur(8px)",
          WebkitBackdropFilter: "blur(8px)",
          border: "1px solid rgba(255, 255, 255, 0.25)",
          color: "#ffffff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          zIndex: 20,
          boxShadow: "0 4px 16px rgba(0, 0, 0, 0.25)",
          transition: "all 0.22s ease",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = "#ec2226";
          e.currentTarget.style.borderColor = "#ec2226";
          e.currentTarget.style.transform = "translateY(-50%) scale(1.08)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = "rgba(0, 0, 0, 0.32)";
          e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.25)";
          e.currentTarget.style.transform = "translateY(-50%) scale(1.0)";
        }}
      >
        <ChevronLeft size={24} />
      </button>

      {/* Minimalist Next Arrow Control */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          nextSlide();
        }}
        aria-label="Next Slide"
        style={{
          position: "absolute",
          right: "22px",
          top: "50%",
          transform: "translateY(-50%)",
          width: "46px",
          height: "46px",
          borderRadius: "50%",
          background: "rgba(0, 0, 0, 0.32)",
          backdropFilter: "blur(8px)",
          WebkitBackdropFilter: "blur(8px)",
          border: "1px solid rgba(255, 255, 255, 0.25)",
          color: "#ffffff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          zIndex: 20,
          boxShadow: "0 4px 16px rgba(0, 0, 0, 0.25)",
          transition: "all 0.22s ease",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = "#ec2226";
          e.currentTarget.style.borderColor = "#ec2226";
          e.currentTarget.style.transform = "translateY(-50%) scale(1.08)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = "rgba(0, 0, 0, 0.32)";
          e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.25)";
          e.currentTarget.style.transform = "translateY(-50%) scale(1.0)";
        }}
      >
        <ChevronRight size={24} />
      </button>

      {/* Video Playback & Sound Controls (shown when active slide is a video) */}
      {isVideoSlide && (
        <div
          style={{
            position: "absolute",
            bottom: "20px",
            right: "22px",
            display: "flex",
            gap: "8px",
            zIndex: 20,
          }}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsPlaying((prev) => !prev);
            }}
            aria-label={isPlaying ? "Pause hero video" : "Play hero video"}
            title={isPlaying ? "Pause video" : "Play video"}
            style={{
              width: "38px",
              height: "38px",
              borderRadius: "50%",
              background: "rgba(0, 0, 0, 0.36)",
              backdropFilter: "blur(8px)",
              WebkitBackdropFilter: "blur(8px)",
              border: "1px solid rgba(255, 255, 255, 0.25)",
              color: "#ffffff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            {isPlaying ? <Pause size={16} /> : <Play size={16} />}
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsMuted((prev) => !prev);
            }}
            aria-label={isMuted ? "Unmute hero video" : "Mute hero video"}
            title={isMuted ? "Turn sound on" : "Mute sound"}
            style={{
              width: "38px",
              height: "38px",
              borderRadius: "50%",
              background: "rgba(0, 0, 0, 0.36)",
              backdropFilter: "blur(8px)",
              WebkitBackdropFilter: "blur(8px)",
              border: "1px solid rgba(255, 255, 255, 0.25)",
              color: "#ffffff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>
        </div>
      )}

      {/* Slide Pagination Indicator Pills */}
      <div
        style={{
          position: "absolute",
          bottom: "20px",
          left: "50%",
          transform: "translateX(-50%)",
          display: "flex",
          gap: "8px",
          zIndex: 20,
          background: "rgba(0, 0, 0, 0.28)",
          backdropFilter: "blur(10px)",
          WebkitBackdropFilter: "blur(10px)",
          padding: "5px 12px",
          borderRadius: "20px",
          border: "1px solid rgba(255, 255, 255, 0.18)",
        }}
      >
        {slides.map((_, idx) => (
          <button
            key={idx}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setCurrentSlide(idx);
            }}
            aria-label={`Go to slide ${idx + 1}`}
            style={{
              width: currentSlide === idx ? "26px" : "8px",
              height: "7px",
              borderRadius: "4px",
              background: currentSlide === idx ? "#ec2226" : "rgba(255, 255, 255, 0.45)",
              border: "none",
              cursor: "pointer",
              transition: "all 0.25s ease",
              padding: 0,
            }}
          />
        ))}
      </div>
    </div>
  );
}
