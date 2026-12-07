import React, { useState } from 'react';
import {
  AdvancedMarker,
  APIProvider,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
} from '@vis.gl/react-google-maps';
import { MapPin, ExternalLink } from 'lucide-react';

const CAS_COORDINATES = { lat: 26.0585, lng: 83.1846 };

const CampusMarkerWithInfo: React.FC<{ address: string }> = ({ address }) => {
  const [infoOpen, setInfoOpen] = useState(true);
  const [markerRef, marker] = useAdvancedMarkerRef();

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={CAS_COORDINATES}
        onClick={() => setInfoOpen(true)}
        title="College of Advance Studies (CAS), Azamgarh"
      >
        <Pin background="#102A43" borderColor="#F4B942" glyphColor="#F4B942" scale={1.15} />
      </AdvancedMarker>
      {infoOpen && marker && (
        <InfoWindow
          anchor={marker}
          maxWidth={270}
          onCloseClick={() => setInfoOpen(false)}
        >
          <div className="p-1 text-[#263238]">
            <p className="font-semibold text-sm text-[#102A43]">
              College of Advance Studies (CAS)
            </p>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">{address}</p>
            <a
              href="https://www.google.com/maps/search/?api=1&query=College+of+Advance+Studies+Azamgarh+276001"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] hover:underline mt-2"
            >
              Open Directions
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </InfoWindow>
      )}
    </>
  );
};

export const CampusMap: React.FC<{ address: string }> = ({ address }) => {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

  if (!apiKey) {
    return (
      <div className="h-[380px] w-full rounded-xl border border-slate-200 bg-[#F4F7FB] flex flex-col items-center justify-center p-6 text-center">
        <MapPin className="w-8 h-8 text-[#102A43] mb-3" />
        <h4 className="font-semibold text-[#102A43]">College of Advance Studies, Azamgarh</h4>
        <p className="text-sm text-slate-600 max-w-md mt-1">{address}</p>
        <a
          href="https://www.google.com/maps/search/?api=1&query=College+of+Advance+Studies+Azamgarh+276001"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-[#102A43] text-white hover:bg-[#1b3c5d] transition-colors"
        >
          View on Google Maps
          <ExternalLink className="w-4 h-4" />
        </a>
      </div>
    );
  }

  return (
    <div className="h-[380px] w-full rounded-xl overflow-hidden border border-slate-200">
      <APIProvider apiKey={apiKey} libraries={['marker']} region="IN" language="en">
        <GoogleMap
          mapId="DEMO_MAP_ID"
          defaultCenter={CAS_COORDINATES}
          defaultZoom={14}
          gestureHandling="cooperative"
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          style={{ width: '100%', height: '100%' }}
        >
          <CampusMarkerWithInfo address={address} />
        </GoogleMap>
      </APIProvider>
    </div>
  );
};
