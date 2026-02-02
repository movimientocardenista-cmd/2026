import { supabase } from '@/lib/customSupabaseClient';

export const db = {
  init: async () => {
    const { data: { session } } = await supabase.auth.getSession();
    return !!session;
  },
  
  auth: {
    login: async (email, password) => {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      
      if (error) return { data: null, error };
      
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .single();

      const userWithProfile = {
        ...data.user,
        name: profile?.full_name || data.user.email,
        role: profile?.role || 'employee'
      };

      return { data: { user: userWithProfile, session: data.session }, error: null };
    },

    logout: async () => {
      const { error } = await supabase.auth.signOut();
      return { error };
    },

    getSession: () => {
      const key = Object.keys(localStorage).find(key => key.startsWith('sb-') && key.endsWith('-auth-token'));
      if (key) {
        const session = JSON.parse(localStorage.getItem(key));
        return session ? { user: session.user } : null;
      }
      return null;
    }
  },

  certificates: {
    checkPlateAvailability: async (plateNumber) => {
      if (!plateNumber) return { available: true, error: null };
      
      // Strict equality check for the exact plate number
      const { data, error } = await supabase
        .from('certificates')
        .select('id')
        .eq('plate_number', plateNumber)
        .maybeSingle();
      
      if (error) return { available: false, error };
      return { available: !data, error: null };
    },

    create: async (data) => {
      try {
        const user = (await supabase.auth.getUser()).data.user;
        if (!user) throw new Error("Not authenticated");

        // Double check plate uniqueness before insert
        if (data.vehicle.plate_number) {
          const { available } = await db.certificates.checkPlateAvailability(data.vehicle.plate_number);
          if (!available) throw new Error(`Plate number ${data.vehicle.plate_number} is already registered.`);
        }

        const certificateId = 'FCC-' + Math.floor(1000 + Math.random() * 9000); // Generate FCC-XXXX
        
        const certificateData = {
          folio_number: certificateId,
          plate_number: data.vehicle.plate_number,
          client_name: data.client.name,
          client_address: data.client.address,
          client_phone: data.client.phone,
          client_email: data.client.email,
          vehicle_vin: data.vehicle.vin,
          vehicle_engine: data.vehicle.engine,
          vehicle_brand: data.vehicle.brand,
          vehicle_model: data.vehicle.model,
          vehicle_color: data.vehicle.color,
          vehicle_photo_url: data.vehicle.photoUrl || null,
          documents: data.documents || {} // Store the map of document URLs
        };

        const { data: cert, error: certError } = await supabase
          .from('certificates')
          .insert(certificateData)
          .select()
          .single();

        if (certError) throw certError;

        return { 
          data: {
            ...cert,
            certificateId: cert.folio_number,
            createdAt: cert.created_at
          }, 
          error: null 
        };

      } catch (error) {
        console.error("Registration error:", error);
        return { data: null, error };
      }
    },

    getAll: async () => {
      const { data, error } = await supabase
        .from('certificates')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) return { data: null, error };

      // Map flat structure to nested structure for UI compatibility
      const formattedData = data.map(item => ({
        id: item.id,
        name: item.client_name,
        email: item.client_email,
        phone: item.client_phone,
        address: item.client_address,
        certificateId: item.folio_number,
        createdAt: item.created_at,
        vehicle: {
          brand: item.vehicle_brand,
          model: item.vehicle_model,
          color: item.vehicle_color,
          plate_number: item.plate_number,
          vin: item.vehicle_vin,
          engine: item.vehicle_engine,
          photoUrl: item.vehicle_photo_url
        },
        documents: item.documents || {}
      }));

      return { data: formattedData, error: null };
    },

    getById: async (id) => {
      const { data, error } = await supabase
        .from('certificates')
        .select('*')
        .or(`folio_number.eq.${id},plate_number.eq.${id}`)
        .single();

      if (error || !data) return { data: null, error: { message: 'Certificate not found' } };

      return formatSingleResult(data);
    }
  },

  scans: {
    record: async (certificateId, status, location = 'Unknown') => {
      const { data, error } = await supabase
        .from('verification_logs')
        .insert({
          certificate_code: certificateId,
          status,
          location,
          user_agent: navigator.userAgent
        })
        .select()
        .single();
        
      return { data, error };
    },

    getHistory: async () => {
      const { data, error } = await supabase
        .from('verification_logs')
        .select('*')
        .order('scanned_at', { ascending: false });
        
      const formatted = data?.map(log => ({
        id: log.id,
        certificateId: log.certificate_code,
        timestamp: log.scanned_at,
        status: log.status,
        location: log.location
      })) || [];

      return { data: formatted, error };
    }
  }
};

function formatSingleResult(item) {
  return {
    data: {
      id: item.id,
      name: item.client_name,
      email: item.client_email,
      phone: item.client_phone,
      address: item.client_address,
      certificateId: item.folio_number,
      createdAt: item.created_at,
      vehicle: {
        brand: item.vehicle_brand,
        model: item.vehicle_model,
        color: item.vehicle_color,
        plate_number: item.plate_number,
        vin: item.vehicle_vin,
        engine: item.vehicle_engine,
        photoUrl: item.vehicle_photo_url
      },
      documents: item.documents || {}
    },
    error: null
  };
}