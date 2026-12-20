import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Clock, ExternalLink, MapPin, Navigation } from 'lucide-react';

function haversineKm(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function createPinIcon(color, labelText) {
  return L.divIcon({
    className: 'custom-leaflet-pin',
    html: `<div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-100%);">
      <div style="background:${color};color:#fff;font-size:11px;font-weight:700;padding:4px 10px;border-radius:999px;white-space:nowrap;box-shadow:0 4px 12px rgba(0,0,0,0.4);border:2px solid #fff;">${labelText}</div>
      <div style="width:14px;height:14px;background:${color};border:2.5px solid #fff;border-radius:50%;margin-top:3px;box-shadow:0 2px 6px rgba(0,0,0,0.35);"></div>
    </div>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
}

export default function RouteMap({
  userLat,
  userLng,
  pickupLat,
  pickupLng,
  userLabel = 'NGO / Receiver',
  pickupLabel = 'Donor Pickup',
  heightClass = 'h-72',
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const [routeInfo, setRouteInfo] = useState(null);

  const hasUser = userLat != null && userLng != null && !Number.isNaN(Number(userLat)) && !Number.isNaN(Number(userLng));
  const hasPickup = pickupLat != null && pickupLng != null && !Number.isNaN(Number(pickupLat)) && !Number.isNaN(Number(pickupLng));

  useEffect(() => {
    if (!containerRef.current || !hasPickup) return;

    if (mapRef.current) {
      mapRef.current.remove();
      mapRef.current = null;
    }

    const pLat = Number(pickupLat);
    const pLng = Number(pickupLng);
    const uLat = hasUser ? Number(userLat) : null;
    const uLng = hasUser ? Number(userLng) : null;

    const center = hasUser ? [(uLat + pLat) / 2, (uLng + pLng) / 2] : [pLat, pLng];

    const map = L.map(containerRef.current, {
      center,
      zoom: 13,
      scrollWheelZoom: false,
    });
    mapRef.current = map;

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const pickupMarker = L.marker([pLat, pLng], {
      icon: createPinIcon('#4d7c5b', pickupLabel),
    }).addTo(map);

    if (!hasUser) {
      setRouteInfo(null);
      pickupMarker.bindPopup(`<strong>${pickupLabel}</strong>`).openPopup();
      return () => {
        map.remove();
        mapRef.current = null;
      };
    }

    // Immediate Haversine fallback so distance & ETA always appear Uber/Ola-style
    const directKm = haversineKm(uLat, uLng, pLat, pLng);
    const roadEstKm = Math.max(0.2, directKm * 1.25);
    const estMins = Math.max(2, Math.round((roadEstKm / 26) * 60));
    setRouteInfo({
      km: roadEstKm.toFixed(1),
      mins: estMins,
      mode: 'direct',
    });

    const userMarker = L.marker([uLat, uLng], {
      icon: createPinIcon('#d97742', userLabel),
    }).addTo(map);

    const bounds = L.latLngBounds([uLat, uLng], [pLat, pLng]);
    map.fitBounds(bounds, { padding: [50, 50] });

    let cancelled = false;
    const url = `https://router.project-osrm.org/route/v1/driving/${uLng},${uLat};${pLng},${pLat}?overview=full&geometries=geojson`;

    fetch(url)
      .then((res) => res.json())
      .then((data) => {
        if (cancelled || !mapRef.current) return;
        const route = data?.routes?.[0];
        if (route?.geometry?.coordinates?.length) {
          const latLngs = route.geometry.coordinates.map(([lng, lat]) => [lat, lng]);
          L.polyline(latLngs, {
            color: '#15120f',
            weight: 8,
            opacity: 0.45,
          }).addTo(map);
          const poly = L.polyline(latLngs, {
            color: '#e28446',
            weight: 4.5,
            opacity: 0.95,
          }).addTo(map);
          map.fitBounds(poly.getBounds(), { padding: [45, 45] });
          setRouteInfo({
            km: (route.distance / 1000).toFixed(1),
            mins: Math.max(1, Math.round(route.duration / 60)),
            mode: 'road',
          });
        } else {
          throw new Error('No route');
        }
      })
      .catch(() => {
        if (cancelled || !mapRef.current) return;
        L.polyline(
          [
            [uLat, uLng],
            [pLat, pLng],
          ],
          { color: '#e28446', weight: 4, dashArray: '8, 8' }
        ).addTo(map);
      });

    return () => {
      cancelled = true;
      userMarker.remove();
      pickupMarker.remove();
      map.remove();
      mapRef.current = null;
    };
  }, [hasPickup, hasUser, userLat, userLng, pickupLat, pickupLng, userLabel, pickupLabel]);

  const googleMapsUrl = hasUser && hasPickup
    ? `https://www.google.com/maps/dir/?api=1&origin=${userLat},${userLng}&destination=${pickupLat},${pickupLng}&travelmode=driving`
    : hasPickup
      ? `https://www.google.com/maps/search/?api=1&query=${pickupLat},${pickupLng}`
      : null;

  return (
    <div className="space-y-3">
      {/* Uber / Ola style trip distance & ETA summary card */}
      {hasUser && routeInfo && (
        <div className="rounded-2xl border border-[#d6cbbd]/25 bg-[#201a15] p-4 shadow-md space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-[#d97742] text-white px-3 py-2 text-center min-w-[68px]">
                <div className="text-lg font-extrabold leading-none">{routeInfo.mins} min</div>
                <div className="text-[10px] uppercase tracking-wider opacity-90 mt-0.5">ETA</div>
              </div>
              <div>
                <div className="text-base font-bold text-[#faf5ef] flex items-center gap-1.5">
                  <Navigation className="h-4 w-4 text-[#9ed0ac]" aria-hidden="true" />
                  <span>{routeInfo.km} km away</span>
                </div>
                <div className="text-xs text-[#c8bba9] flex items-center gap-1 mt-0.5">
                  <Clock className="h-3 w-3" aria-hidden="true" />
                  <span>
                    {routeInfo.mode === 'road' ? 'Live road route' : 'Estimated road distance'}
                  </span>
                </div>
              </div>
            </div>

            {googleMapsUrl && (
              <a
                href={googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary text-xs px-3 py-2 min-h-[36px]"
              >
                <MapPin className="h-3.5 w-3.5 text-[#f3b183]" aria-hidden="true" />
                Navigate
                <ExternalLink className="h-3 w-3 opacity-75" aria-hidden="true" />
              </a>
            )}
          </div>

          {/* Uber / Ola vertical route connector */}
          <div className="border-t border-[#d6cbbd]/15 pt-3 flex items-stretch gap-3 text-xs">
            <div className="flex flex-col items-center py-1">
              <span className="h-2.5 w-2.5 rounded-full bg-[#4d7c5b] ring-2 ring-[#9ed0ac]/40" />
              <span className="w-0.5 flex-1 bg-dashed border-l border-dashed border-[#d6cbbd]/40 my-1" />
              <span className="h-2.5 w-2.5 rounded-sm bg-[#d97742] ring-2 ring-[#f3b183]/40" />
            </div>
            <div className="flex-1 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#c8bba9]">From</span>
                <span className="font-semibold text-[#faf5ef]">{userLabel}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#c8bba9]">To</span>
                <span className="font-semibold text-[#faf5ef]">{pickupLabel}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      <div
        ref={containerRef}
        className={`w-full ${heightClass} rounded-2xl border border-[#d6cbbd]/25 overflow-hidden z-0`}
      />
    </div>
  );
}
