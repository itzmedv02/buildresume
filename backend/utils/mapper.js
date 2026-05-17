// Maps Supabase snake_case fields to frontend camelCase fields
export function mapResumeToFrontend(resume) {
  if (!resume) return null;

  return {
    _id: resume.id,
    id: resume.id,
    userId: resume.user_id,
    title: resume.title,
    thumbnailLink: resume.thumbnail_link || '',
    thumbnail_link: resume.thumbnail_link,
    template: resume.template || { theme: '01', colorPalette: [] },
    profileInfo: resume.profile_info || {},
    profile_info: resume.profile_info,
    contactInfo: resume.contact_info || {},
    contact_info: resume.contact_info,
    workExperience: resume.work_experience || [],
    work_experience: resume.work_experience,
    education: resume.education || [],
    skills: resume.skills || [],
    projects: resume.projects || [],
    certifications: resume.certifications || [],
    languages: resume.languages || [],
    interests: resume.interests || [],
    isPremium: false,
    createdAt: resume.created_at,
    updatedAt: resume.updated_at,
    created_at: resume.created_at,
    updated_at: resume.updated_at,
  };
}

export function mapResumeToDb(body) {
  const db = {};

  if (body.title !== undefined) db.title = body.title;
  if (body.thumbnailLink !== undefined) db.thumbnail_link = body.thumbnailLink;
  if (body.template !== undefined) db.template = body.template;
  if (body.profileInfo !== undefined) db.profile_info = body.profileInfo;
  if (body.contactInfo !== undefined) db.contact_info = body.contactInfo;
  if (body.workExperience !== undefined) db.work_experience = body.workExperience;
  if (body.education !== undefined) db.education = body.education;
  if (body.skills !== undefined) db.skills = body.skills;
  if (body.projects !== undefined) db.projects = body.projects;
  if (body.certifications !== undefined) db.certifications = body.certifications;
  if (body.languages !== undefined) db.languages = body.languages;
  if (body.interests !== undefined) db.interests = body.interests;

  return db;
}
