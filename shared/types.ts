// Earthquake data types

export interface MomentTensor {
  // Tensor components (N⋅m)
  mrr: number;
  mtt: number;
  mpp: number;
  mrt: number;
  mrp: number;
  mtp: number;
  
  // Principal axes (T=tension, P=pressure, N=null)
  tAxis: {
    azimuth: number;
    plunge: number;
    value: number;
  };
  pAxis: {
    azimuth: number;
    plunge: number;
    value: number;
  };
  nAxis: {
    azimuth: number;
    plunge: number;
    value: number;
  };
  
  // Nodal planes
  nodalPlane1: {
    strike: number;
    dip: number;
    rake: number;
  };
  nodalPlane2: {
    strike: number;
    dip: number;
    rake: number;
  };
  
  // Additional parameters
  scalarMoment: number;
  derivedMagnitude: number;
  depth: number;
}

export interface Earthquake {
  id: string;
  magnitude: number;
  place: string;
  time: number;
  longitude: number;
  latitude: number;
  depth: number;
  momentTensor?: MomentTensor;
  url: string;
  type: string;
}

export interface EarthquakeDetail {
  event: any;
  momentTensor: MomentTensor | null;
}

// Utility functions for moment tensor calculations
export function getFaultType(mt: MomentTensor): string {
  const { nodalPlane1 } = mt;
  const dip = nodalPlane1.dip;
  const rake = nodalPlane1.rake;
  
  // Classify fault type based on rake angle
  if (Math.abs(rake) <= 30 || Math.abs(rake) >= 150) {
    return "Strike-Slip";
  } else if (rake > 30 && rake < 150) {
    if (dip > 45) {
      return "Reverse";
    } else {
      return "Thrust";
    }
  } else {
    if (dip > 45) {
      return "Normal";
    } else {
      return "Normal (Low-Angle)";
    }
  }
}

export function getTectonicContext(latitude: number, longitude: number): string {
  // Simplified tectonic context based on location
  // This is a very basic classification
  if (latitude >= 30 && latitude <= 50 && longitude >= 120 && longitude <= 150) {
    return "Pacific Ring of Fire - Subduction Zone";
  } else if (latitude >= -10 && latitude <= 10) {
    return "Mid-Ocean Ridge or Transform Fault";
  } else if (latitude <= -30 && longitude >= 160 || longitude <= -160) {
    return "Pacific-Australian Plate Boundary";
  } else {
    return "Continental or Oceanic Plate Boundary";
  }
}
