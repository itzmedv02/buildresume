import { supabase, supabaseAdmin } from '../config/db.js';
import upload from '../middelwares/uploadMiddleware.js';

export const uploadResumeImages = async (req, res) => {
  try {
    upload.fields([
      { name: 'thumbnail', maxCount: 1 },
      { name: 'profileImage', maxCount: 1 },
    ])(req, res, async (err) => {
      if (err) {
        return res.status(400).json({ message: 'File upload failed', error: err.message });
      }

      const resumeId = req.params.id;

      // Verify resume ownership
      const { data: resume, error: fetchError } = await supabaseAdmin
        .from('resumes')
        .select('*')
        .eq('id', resumeId)
        .eq('user_id', req.user.id)
        .single();

      if (fetchError || !resume) {
        return res.status(404).json({ message: 'Resume not found or unauthorized' });
      }

      const updateData = {};

      // Upload thumbnail to Supabase Storage
      if (req.files?.thumbnail?.[0]) {
        const file = req.files.thumbnail[0];
        const filePath = `thumbnails/${Date.now()}-${file.originalname.replace(/\s+/g, '_')}`;

        // Delete old thumbnail if exists
        if (resume.thumbnail_link) {
          const oldPath = resume.thumbnail_link.split('/').pop();
          if (oldPath) {
            await supabaseAdmin.storage.from('resume-images').remove([`thumbnails/${oldPath}`]);
          }
        }

        const { error: uploadError } = await supabaseAdmin.storage
          .from('resume-images')
          .upload(filePath, file.buffer, {
            contentType: file.mimetype,
            upsert: true,
          });

        if (uploadError) throw uploadError;

        const { data: urlData } = supabaseAdmin.storage
          .from('resume-images')
          .getPublicUrl(filePath);

        updateData.thumbnail_link = urlData.publicUrl;
      }

      // Upload profile image to Supabase Storage
      if (req.files?.profileImage?.[0]) {
        const file = req.files.profileImage[0];
        const filePath = `profiles/${Date.now()}-${file.originalname.replace(/\s+/g, '_')}`;

        // Delete old profile image if exists
        if (resume.profile_info?.profilePreviewUrl) {
          const oldPath = resume.profile_info.profilePreviewUrl.split('/').pop();
          if (oldPath) {
            await supabaseAdmin.storage.from('resume-images').remove([`profiles/${oldPath}`]);
          }
        }

        const { error: uploadError } = await supabaseAdmin.storage
          .from('resume-images')
          .upload(filePath, file.buffer, {
            contentType: file.mimetype,
            upsert: true,
          });

        if (uploadError) throw uploadError;

        const { data: urlData } = supabaseAdmin.storage
          .from('resume-images')
          .getPublicUrl(filePath);

        updateData.profile_info = {
          ...(resume.profile_info || {}),
          profilePreviewUrl: urlData.publicUrl,
        };
      }

      if (Object.keys(updateData).length > 0) {
        updateData.updated_at = new Date().toISOString();
        const { error: updateError } = await supabaseAdmin
          .from('resumes')
          .update(updateData)
          .eq('id', resumeId);

        if (updateError) throw updateError;
      }

      const thumbnailLink = updateData.thumbnail_link || resume.thumbnail_link;
      const profilePreviewUrl = updateData.profile_info?.profilePreviewUrl || resume.profile_info?.profilePreviewUrl;

      res.status(200).json({
        message: 'Images uploaded successfully',
        thumbnailLink,
        profilePreviewUrl,
      });
    });
  } catch (error) {
    console.error('Error uploading images:', error);
    res.status(500).json({ message: 'Failed to upload images', error: error.message });
  }
};
