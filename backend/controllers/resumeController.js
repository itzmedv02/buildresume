import { supabase } from '../config/db.js';
import { mapResumeToFrontend, mapResumeToDb } from '../utils/mapper.js';

// CREATE RESUME
export const createResume = async (req, res) => {
  try {
    const { title } = req.body;

    const { data, error } = await supabase
      .from('resumes')
      .insert([
        {
          user_id: req.user.id,
          title: title || 'Untitled Resume',
        },
      ])
      .select()
      .single();

    if (error) throw error;

    res.status(201).json(mapResumeToFrontend(data));
  } catch (error) {
    res.status(500).json({ message: 'Failed to create resume', error: error.message });
  }
};

// GET ALL USER RESUMES
export const getUserResumes = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('resumes')
      .select('*')
      .eq('user_id', req.user.id)
      .order('updated_at', { ascending: false });

    if (error) throw error;

    const resumes = (data || []).map(mapResumeToFrontend);
    res.json(resumes);
  } catch (error) {
    res.status(500).json({ message: 'Failed to get resumes', error: error.message });
  }
};

// GET RESUME BY ID
export const getResumeById = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('resumes')
      .select('*')
      .eq('id', req.params.id)
      .eq('user_id', req.user.id)
      .single();

    if (error || !data) {
      return res.status(404).json({ message: 'Resume not found' });
    }

    res.json(mapResumeToFrontend(data));
  } catch (error) {
    res.status(500).json({ message: 'Failed to get resume', error: error.message });
  }
};

// UPDATE RESUME
export const updateResume = async (req, res) => {
  try {
    const updateData = {
      ...mapResumeToDb(req.body),
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await supabase
      .from('resumes')
      .update(updateData)
      .eq('id', req.params.id)
      .eq('user_id', req.user.id)
      .select()
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return res.status(404).json({ message: 'Resume not found or not authorized' });
      }
      throw error;
    }

    res.json(mapResumeToFrontend(data));
  } catch (error) {
    res.status(500).json({ message: 'Failed to update resume', error: error.message });
  }
};

// DELETE RESUME
export const deleteResume = async (req, res) => {
  try {
    // Check ownership and get thumbnail info
    const { data: resume, error: fetchError } = await supabase
      .from('resumes')
      .select('thumbnail_link, profile_info')
      .eq('id', req.params.id)
      .eq('user_id', req.user.id)
      .single();

    if (fetchError || !resume) {
      return res.status(404).json({ message: 'Resume not found or not authorized' });
    }

    // Delete thumbnail from Supabase Storage if exists
    if (resume.thumbnail_link) {
      const thumbnailPath = resume.thumbnail_link.split('/').pop();
      if (thumbnailPath) {
        await supabase.storage.from('resume-images').remove([`thumbnails/${thumbnailPath}`]);
      }
    }

    // Delete profile image from Supabase Storage if exists
    if (resume.profile_info?.profilePreviewUrl) {
      const profilePath = resume.profile_info.profilePreviewUrl.split('/').pop();
      if (profilePath) {
        await supabase.storage.from('resume-images').remove([`profiles/${profilePath}`]);
      }
    }

    const { error: deleteError } = await supabase
      .from('resumes')
      .delete()
      .eq('id', req.params.id)
      .eq('user_id', req.user.id);

    if (deleteError) throw deleteError;

    res.json({ message: 'Resume deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete resume', error: error.message });
  }
};
