import type { Express } from "express";
import { createServer, type Server } from "http";

export async function registerRoutes(app: Express): Promise<Server> {
  // USGS Earthquake API endpoints
  
  // Get recent earthquakes with moment tensors (M5.5+)
  app.get("/api/earthquakes/recent", async (req, res) => {
    try {
      const minMagnitude = req.query.minmag || "5.5";
      const limit = req.query.limit || "20";
      
      // Fetch from USGS API - recent earthquakes with higher magnitude
      const response = await fetch(
        `https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&minmagnitude=${minMagnitude}&orderby=time&limit=${limit}`
      );
      
      if (!response.ok) {
        throw new Error(`USGS API error: ${response.statusText}`);
      }
      
      const data = await response.json();
      
      // Filter for earthquakes that likely have moment tensors
      const earthquakesWithMT = data.features.filter((eq: any) => {
        const types = eq.properties.types || "";
        return types.includes("moment-tensor") || eq.properties.mag >= 5.5;
      });
      
      res.json({
        earthquakes: earthquakesWithMT.slice(0, parseInt(limit as string)),
        count: earthquakesWithMT.length
      });
    } catch (error) {
      console.error("Error fetching earthquakes:", error);
      res.status(500).json({ error: "Failed to fetch earthquake data" });
    }
  });
  
  // Get detailed earthquake info including moment tensor
  app.get("/api/earthquakes/:eventId", async (req, res) => {
    try {
      const { eventId } = req.params;
      
      // Fetch detailed event data from USGS
      const response = await fetch(
        `https://earthquake.usgs.gov/fdsnws/event/1/query?eventid=${eventId}&format=geojson`
      );
      
      if (!response.ok) {
        throw new Error(`USGS API error: ${response.statusText}`);
      }
      
      const data = await response.json();
      
      // Extract moment tensor data if available
      let momentTensor = null;
      if (data.properties?.products?.["moment-tensor"]) {
        const mtProduct = data.properties.products["moment-tensor"][0];
        momentTensor = {
          // Tensor components (in N⋅m)
          mrr: parseFloat(mtProduct.properties["tensor-mrr"]) || 0,
          mtt: parseFloat(mtProduct.properties["tensor-mtt"]) || 0,
          mpp: parseFloat(mtProduct.properties["tensor-mpp"]) || 0,
          mrt: parseFloat(mtProduct.properties["tensor-mrt"]) || 0,
          mrp: parseFloat(mtProduct.properties["tensor-mrp"]) || 0,
          mtp: parseFloat(mtProduct.properties["tensor-mtp"]) || 0,
          
          // Principal axes
          tAxis: {
            azimuth: parseFloat(mtProduct.properties["tensor-t-azimuth"]) || 0,
            plunge: parseFloat(mtProduct.properties["tensor-t-plunge"]) || 0,
            value: parseFloat(mtProduct.properties["tensor-t-value"]) || 0,
          },
          pAxis: {
            azimuth: parseFloat(mtProduct.properties["tensor-p-azimuth"]) || 0,
            plunge: parseFloat(mtProduct.properties["tensor-p-plunge"]) || 0,
            value: parseFloat(mtProduct.properties["tensor-p-value"]) || 0,
          },
          nAxis: {
            azimuth: parseFloat(mtProduct.properties["tensor-n-azimuth"]) || 0,
            plunge: parseFloat(mtProduct.properties["tensor-n-plunge"]) || 0,
            value: parseFloat(mtProduct.properties["tensor-n-value"]) || 0,
          },
          
          // Nodal planes
          nodalPlane1: {
            strike: parseFloat(mtProduct.properties["nodal-plane-1-strike"]) || 0,
            dip: parseFloat(mtProduct.properties["nodal-plane-1-dip"]) || 0,
            rake: parseFloat(mtProduct.properties["nodal-plane-1-rake"]) || 0,
          },
          nodalPlane2: {
            strike: parseFloat(mtProduct.properties["nodal-plane-2-strike"]) || 0,
            dip: parseFloat(mtProduct.properties["nodal-plane-2-dip"]) || 0,
            rake: parseFloat(mtProduct.properties["nodal-plane-2-rake"]) || 0,
          },
          
          // Additional info
          scalarMoment: parseFloat(mtProduct.properties["scalar-moment"]) || 0,
          derivedMagnitude: parseFloat(mtProduct.properties["derived-magnitude"]) || 0,
          depth: parseFloat(mtProduct.properties["derived-depth"]) || data.geometry.coordinates[2],
        };
      }
      
      res.json({
        event: data,
        momentTensor
      });
    } catch (error) {
      console.error("Error fetching earthquake details:", error);
      res.status(500).json({ error: "Failed to fetch earthquake details" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
