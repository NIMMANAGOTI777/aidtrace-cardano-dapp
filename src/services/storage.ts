import { supabase } from './supabaseClient';

export const storageService = {
  // Upload expense receipt / proof of spending to Supabase Storage
  uploadReceipt: async (file: File): Promise<string> => {
    if (!supabase) {
      console.log('Using simulated uploader (mock/fallback mode).');
      return `https://ipfs.io/ipfs/QmReceiptMock${Math.random().toString(36).substr(2, 8)}`;
    }

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random().toString(36).substr(2, 9)}_${Date.now()}.${fileExt}`;
      const filePath = `receipts/${fileName}`;

      const { data, error } = await supabase.storage
        .from('receipts')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (error) {
        throw error;
      }

      // Get public URL
      const { data: publicUrlData } = supabase.storage
        .from('receipts')
        .getPublicUrl(filePath);

      return publicUrlData.publicUrl;
    } catch (err) {
      console.warn('Supabase storage upload failed, using IPFS mock fallback:', err);
      return `https://ipfs.io/ipfs/QmReceiptMock${Math.random().toString(36).substr(2, 8)}`;
    }
  }
};
