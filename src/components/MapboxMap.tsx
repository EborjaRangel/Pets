"use client";

import { useEffect, useRef } from "react";
import { CENTRO_COYOACAN, MAPBOX_STYLE, MAPBOX_TOKEN, mapboxConfigError } from "@/lib/mapbox";

export type MapMarker = {
  lat: number;
  lng: number;
  color?: string;
  label?: string;
};

type Props = {
  markers?: MapMarker[];
  pickable?: boolean;
  picked?: { lat: number; lng: number } | null;
  onPick?: (coords: { lat: number; lng: number }) => void;
  size?: "default" | "lg";
};

export function MapboxMap({ markers = [], pickable, picked, onPick, size = "default" }: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const onPickRef = useRef(onPick);
  const error = mapboxConfigError();
  const markerKey = JSON.stringify(markers);
  const pickedKey = picked ? `${picked.lat},${picked.lng}` : "";

  useEffect(() => {
    onPickRef.current = onPick;
  }, [onPick]);

  useEffect(() => {
    if (!MAPBOX_TOKEN || !containerRef.current) return;
    let cancelled = false;
    let map: import("mapbox-gl").Map | null = null;
    const markerObjs: import("mapbox-gl").Marker[] = [];
    const resize = () => map?.resize();
    const observer = new ResizeObserver(resize);
    if (containerRef.current) observer.observe(containerRef.current);

    void (async () => {
      const mapboxgl = (await import("mapbox-gl")).default;
      await import("mapbox-gl/dist/mapbox-gl.css");
      if (cancelled || !containerRef.current) return;
      mapboxgl.accessToken = MAPBOX_TOKEN;
      const center = picked ?? markers[0] ?? CENTRO_COYOACAN;
      map = new mapboxgl.Map({
        container: containerRef.current,
        style: MAPBOX_STYLE,
        center: [center.lng, center.lat],
        zoom: 13,
      });
      map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), "top-right");
      window.addEventListener("resize", resize);
      map.on("load", () => {
        resize();
        requestAnimationFrame(resize);
      });

      const all = [...markers];
      if (picked) all.push({ ...picked, color: "#d13438", label: "Punto seleccionado" });
      for (const item of all) {
        const marker = new mapboxgl.Marker({ color: item.color ?? "#0078d4" })
          .setLngLat([item.lng, item.lat])
          .addTo(map);
        if (item.label) marker.setPopup(new mapboxgl.Popup().setText(item.label));
        markerObjs.push(marker);
      }

      if (pickable) {
        map.on("click", (event) => {
          onPickRef.current?.({ lat: event.lngLat.lat, lng: event.lngLat.lng });
        });
      }
    })();

    return () => {
      cancelled = true;
      observer.disconnect();
      window.removeEventListener("resize", resize);
      markerObjs.forEach((m) => m.remove());
      map?.remove();
    };
    // markers/picked are read from the render that produced markerKey/pickedKey.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [markerKey, pickable, pickedKey]);

  if (error) {
    return <div className="card p-4 text-danger">{error}</div>;
  }

  return (
    <div
      ref={containerRef}
      className={`map-frame w-full max-w-full border border-line ${size === "lg" ? "map-frame-lg" : ""}`}
      style={{ width: "100%", maxWidth: "100%" }}
    />
  );
}
