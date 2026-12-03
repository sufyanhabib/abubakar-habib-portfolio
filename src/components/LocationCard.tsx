import { motion, AnimatePresence } from "motion/react";
import { MapPin, Compass, Radio, CheckCircle2, Globe } from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";

// Haversine formula
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371;
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

function MapController({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();

  useEffect(() => {
    if (map) {
      map.setView(center, zoom, { animate: true });
    }
  }, [center, zoom, map]);

  return null;
}

export function LocationCard() {
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [distance, setDistance] = useState<number | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [locationMethod, setLocationMethod] = useState<"gps" | "ip" | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [mapZoom, setMapZoom] = useState(4);
  const [isMounted, setIsMounted] = useState(false);

  const BIHAR_COORDS: [number, number] = [25.0961, 85.3131];

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const handleIpFallback = async () => {
    setIsLocating(true);
    setErrorMessage(null);
    try {
      const response = await fetch("https://ipapi.co/json/");
      const data = await response.json();
      if (data.latitude && data.longitude) {
        setUserLocation([data.latitude, data.longitude]);
        const dist = calculateDistance(
          BIHAR_COORDS[0],
          BIHAR_COORDS[1],
          data.latitude,
          data.longitude
        );
        setDistance(dist);
        setLocationMethod("ip");
        setMapZoom(3);
      } else {
        setErrorMessage("Could not determine approximate location.");
      }
    } catch {
      setErrorMessage("Signal lookup unavailable right now.");
    } finally {
      setIsLocating(false);
    }
  };

  const handleGeolocation = () => {
    setErrorMessage(null);
    if (!("geolocation" in navigator)) {
      handleIpFallback();
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setUserLocation([latitude, longitude]);
        const dist = calculateDistance(BIHAR_COORDS[0], BIHAR_COORDS[1], latitude, longitude);
        setDistance(dist);
        setLocationMethod("gps");
        setIsLocating(false);
        setMapZoom(3);
      },
      () => {
        handleIpFallback();
      },
      { timeout: 10000 }
    );
  };

  const mapCenter = useMemo(() => {
    if (userLocation) {
      return [
        (BIHAR_COORDS[0] + userLocation[0]) / 2,
        (BIHAR_COORDS[1] + userLocation[1]) / 2,
      ] as [number, number];
    }
    return BIHAR_COORDS;
  }, [userLocation]);

  // Pulsing marker pin
  const customIcon = useMemo(
    () =>
      L.divIcon({
        className: "custom-div-icon",
        html: `<div class="relative flex items-center justify-center">
                <div class="absolute h-6 w-6 bg-emerald-400/40 rounded-full animate-ping"></div>
                <div class="relative h-3.5 w-3.5 bg-emerald-400 rounded-full border-2 border-background shadow-[0_0_12px_rgba(52,211,153,0.9)]"></div>
              </div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      }),
    []
  );

  if (!isMounted) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="relative w-full overflow-hidden rounded-[2rem] bg-foreground/[0.02] dark:bg-white/[0.02] border border-foreground/10 shadow-2xl"
    >
      <div className="flex flex-col lg:flex-row min-h-[520px]">
        {/* Left Panel: Telemetry Info */}
        <div className="w-full lg:w-[44%] p-6 sm:p-8 lg:p-10 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-foreground/10">
          <div className="space-y-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] font-mono uppercase tracking-[0.25em] mb-4">
                <Radio className="h-3.5 w-3.5 animate-pulse" />
                <span>Location overview</span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-display font-bold tracking-tight leading-tight text-foreground">
                From Bihar{" "}
                <span className="text-muted-foreground">to the Browser</span>
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed mt-3 max-w-sm font-light">
                Based in Bihar, India—building responsive web applications and networking
                infrastructure for teams anywhere.
              </p>
            </div>

            {/* Nested Info Cards */}
            <div className="grid grid-cols-1 gap-3">
              <div className="p-4 rounded-2xl bg-foreground/[0.03] border border-foreground/10 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
                      Base location
                    </p>
                    <p className="text-sm font-semibold text-foreground">Bihar, India</p>
                  </div>
                </div>
                <span className="text-[11px] font-mono text-muted-foreground">IST</span>
              </div>

              <div className="p-4 rounded-2xl bg-foreground/[0.03] border border-foreground/10 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                    <Compass className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
                      Coordinates
                    </p>
                    <p className="text-xs sm:text-sm font-mono text-foreground/90">
                      25.0961° N, 85.3131° E
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <AnimatePresence mode="wait">
              {distance !== null ? (
                <motion.div
                  key="distance-result"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 space-y-1.5"
                >
                  <div className="flex items-center gap-2 text-emerald-500 text-xs font-mono uppercase tracking-wider font-semibold">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      Location found ({locationMethod === "gps" ? "GPS" : "IP estimate"})
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    You are approximately{" "}
                    <span className="text-foreground font-bold font-mono">
                      {distance.toLocaleString()} km
                    </span>{" "}
                    away from my base.
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  key="distance-cta"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-3 pt-1"
                >
                  {errorMessage && (
                    <p className="text-xs text-destructive" role="alert">
                      {errorMessage}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={handleGeolocation}
                    disabled={isLocating}
                    className="cursor-pointer w-full inline-flex items-center justify-center gap-2 h-12 px-5 rounded-2xl bg-primary text-primary-foreground hover:opacity-90 font-mono uppercase tracking-wider font-bold text-xs transition-all disabled:opacity-50 shadow-lg shadow-primary/20"
                  >
                    {isLocating ? (
                      <>
                        <span className="h-3.5 w-3.5 rounded-full border-2 border-primary-foreground border-t-transparent animate-spin" />
                        <span>Locating...</span>
                      </>
                    ) : (
                      <>
                        <Globe className="h-4 w-4 shrink-0" />
                        <span>Calculate distance</span>
                      </>
                    )}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="pt-6 mt-6 border-t border-foreground/10 flex items-center justify-between text-[11px] font-mono text-muted-foreground">
            <span className="inline-flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              Status: Available
            </span>
            <span>UTC+5:30</span>
          </div>
        </div>

        {/* Right Panel: Interactive Map */}
        <div className="w-full lg:w-[56%] relative min-h-[340px] sm:min-h-[400px] lg:min-h-full overflow-hidden">
          <MapContainer
            center={BIHAR_COORDS}
            zoom={mapZoom}
            scrollWheelZoom={false}
            className="h-full w-full grayscale-[0.85] invert-[0.9] hue-rotate-[180deg] brightness-[0.82] contrast-[1.15]"
            zoomControl={false}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            <Marker position={BIHAR_COORDS} icon={customIcon}>
              <Popup>
                <div className="p-1.5 font-display">
                  <p className="font-semibold text-foreground">Bihar, India</p>
                  <p className="text-[11px] text-muted-foreground">Origin</p>
                </div>
              </Popup>
            </Marker>

            {userLocation && (
              <Marker position={userLocation} icon={customIcon}>
                <Popup>
                  <div className="p-1.5 font-display">
                    <p className="font-semibold text-foreground">Your location</p>
                    <p className="text-[11px] text-muted-foreground">
                      {distance?.toLocaleString()} km away
                    </p>
                  </div>
                </Popup>
              </Marker>
            )}

            <MapController center={mapCenter} zoom={mapZoom} />
          </MapContainer>

          {/* Top-right Map Overlay */}
          <div className="pointer-events-none absolute top-4 right-4 z-[400]">
            <div className="px-3.5 py-2 rounded-xl bg-background/85 backdrop-blur-md border border-foreground/15 text-[11px] font-mono text-foreground/90 flex items-center gap-3 shadow-lg">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Bihar, IN</span>
              {userLocation && (
                <>
                  <span className="opacity-40">|</span>
                  <span className="text-emerald-400">{distance?.toLocaleString()} km</span>
                </>
              )}
            </div>
          </div>

          {/* Bottom-left Map Overlay */}
          <div className="pointer-events-none absolute bottom-4 left-4 z-[400]">
            <div className="px-3 py-1.5 rounded-lg bg-background/80 backdrop-blur-md border border-foreground/10 text-[10px] font-mono uppercase tracking-widest text-muted-foreground">
              LAT 25.0961 · LON 85.3131
            </div>
          </div>

          {/* Subtle Top Sheen Overlay */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-primary/5 to-transparent h-24" />
        </div>
      </div>
    </motion.div>
  );
}
