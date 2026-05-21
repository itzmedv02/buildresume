import React, { useEffect, useState } from "react";
import DashboardLayout from "../components/DashboardLayout";
import { dashboardStyles as styles } from "../assets/dummystyle";
import { useNavigate, useLocation } from "react-router-dom";
import { LucideFilePlus, LucideTrash2, FileText, CheckCircle, Clock, TrendingUp, Sparkles } from "lucide-react";
import axiosInstance from "../utils/axiosInstance";
import { API_PATH } from "../utils/apiPaths";
import { ResumeSummaryCard } from "../components/Cards";
import toast from "react-hot-toast";
import moment from "moment";
import CreateResumeForm from "../components/CreateResumeForm";
import Modal from "../components/Modal";

const Dashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [openCreateModal, setOpenCreateModal] = useState(false);

  useEffect(() => {
    if (location.state?.openCreateModal) {
      setOpenCreateModal(true);
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);
  const [allResumes, setAllResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [resumeToDelete, setResumeToDelete] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const calculateCompletion = (resume) => {
    let completedFields = 0;
    let totalFields = 0;

    totalFields += 3;
    if (resume.profileInfo?.fullName) completedFields++;
    if (resume.profileInfo?.designation) completedFields++;
    if (resume.profileInfo?.summary) completedFields++;

    totalFields += 2;
    if (resume.contactInfo?.email) completedFields++;
    if (resume.contactInfo?.phone) completedFields++;

    resume.workExperience?.forEach((exp) => {
      totalFields += 5;
      if (exp.company) completedFields++;
      if (exp.role) completedFields++;
      if (exp.startDate) completedFields++;
      if (exp.endDate) completedFields++;
      if (exp.description) completedFields++;
    });

    resume.education?.forEach((edu) => {
      totalFields += 4;
      if (edu.degree) completedFields++;
      if (edu.institution) completedFields++;
      if (edu.startDate) completedFields++;
      if (edu.endDate) completedFields++;
    });

    resume.skills?.forEach((skill) => {
      totalFields += 2;
      if (skill.name) completedFields++;
      if (skill.progress > 0) completedFields++;
    });

    resume.projects?.forEach((project) => {
      totalFields += 4;
      if (project.title) completedFields++;
      if (project.description) completedFields++;
      if (project.github) completedFields++;
      if (project.liveDemo) completedFields++;
    });

    resume.certifications?.forEach((cert) => {
      totalFields += 3;
      if (cert.title) completedFields++;
      if (cert.issuer) completedFields++;
      if (cert.year) completedFields++;
    });

    resume.languages?.forEach((lang) => {
      totalFields += 2;
      if (lang.name) completedFields++;
      if (lang.progress > 0) completedFields++;
    });

    totalFields += resume.interests?.length || 0;
    completedFields +=
      resume.interests?.filter((i) => i?.trim() !== "")?.length || 0;

    return Math.round((completedFields / totalFields) * 100);
  };

  const fetchAllResumes = async () => {
    try {
      setLoading(true);
      const response = await axiosInstance.get(API_PATH.RESUME.GET_ALL);
      const resumesWithCompletion = response.data.map((resume) => ({
        ...resume,
        completion: calculateCompletion(resume),
      }));
      setAllResumes(resumesWithCompletion);
    } catch (error) {
      console.error("Error fetching resumes:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllResumes();
  }, []);

  const handleDeleteResume = async () => {
    if (!resumeToDelete) return;
    try {
      await axiosInstance.delete(API_PATH.RESUME.DELETE(resumeToDelete));
      toast.success("Resume deleted successfully");
      fetchAllResumes();
    } catch (error) {
      console.error("Error deleting resume:", error);
      toast.error("Failed to delete resume");
    } finally {
      setResumeToDelete(null);
      setShowDeleteConfirm(false);
    }
  };

  const handleDeleteClick = (id) => {
    setResumeToDelete(id);
    setShowDeleteConfirm(true);
  };

  const avgCompletion = allResumes.length > 0
    ? Math.round(allResumes.reduce((s, r) => s + (r.completion || 0), 0) / allResumes.length)
    : 0;

  const newThisWeek = allResumes.filter(r => moment().diff(moment(r.createdAt), "days") < 7).length;

  const recentResumes = [...allResumes]
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
    .slice(0, 3);

  const StatCard = ({ icon, label, value, accent }) => (
    <div className={`relative overflow-hidden bg-white border ${accent} rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-300 group`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500 mb-1">{label}</p>
          <p className="text-2xl font-black text-gray-900">{value}</p>
        </div>
        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${accent.includes('violet') ? 'bg-violet-100 text-violet-600' : accent.includes('emerald') ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'} group-hover:scale-110 transition-transform duration-300`}>
          {icon}
        </div>
      </div>
    </div>
  );

  const SkeletonCard = () => (
    <div className="bg-white border border-gray-200 rounded-3xl overflow-hidden animate-pulse">
      <div className="h-44 bg-gradient-to-br from-violet-100 to-fuchsia-100" />
      <div className="p-5 space-y-3">
        <div className="h-4 bg-gray-200 rounded w-3/4" />
        <div className="h-3 bg-gray-100 rounded w-1/2" />
        <div className="h-2 bg-gray-200 rounded-full" />
      </div>
    </div>
  );

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 sm:mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-gray-900">Dashboard</h1>
            <p className="text-gray-500 mt-1 font-medium">
              {allResumes.length > 0
                ? `You have ${allResumes.length} resume${allResumes.length !== 1 ? "s" : ""}`
                : "Start building your professional resume"}
            </p>
          </div>
          <button className="group relative px-6 py-3 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-bold rounded-2xl overflow-hidden transition-all hover:scale-105 hover:shadow-xl hover:shadow-violet-200" onClick={() => setOpenCreateModal(true)}>
            <div className="absolute inset-0 bg-gradient-to-r from-fuchsia-600 to-orange-500 opacity-0 group-hover:opacity-100 transition-opacity" />
            <span className="relative flex items-center gap-2">
              <LucideFilePlus size={18} />
              Create New Resume
            </span>
          </button>
        </div>

        {/* Stats Cards */}
        {!loading && allResumes.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            <StatCard icon={<FileText size={20} />} label="Total Resumes" value={allResumes.length} accent="border-violet-100 hover:border-violet-200" />
            <StatCard icon={<CheckCircle size={20} />} label="Avg Completion" value={`${avgCompletion}%`} accent="border-emerald-100 hover:border-emerald-200" />
            <StatCard icon={<TrendingUp size={20} />} label="New This Week" value={newThisWeek} accent="border-amber-100 hover:border-amber-200" />
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => <SkeletonCard key={i} />)}
          </div>
        )}

        {/* Empty State */}
        {!loading && allResumes.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 sm:py-20 text-center">
            <div className="relative mb-8">
              <div className="w-24 h-24 sm:w-28 sm:h-28 bg-gradient-to-br from-violet-100 to-fuchsia-100 rounded-3xl flex items-center justify-center shadow-lg shadow-violet-200/30">
                <FileText size={44} className="text-violet-600" />
              </div>
              <div className="absolute -top-2 -right-2 w-8 h-8 bg-gradient-to-r from-violet-600 to-fuchsia-600 rounded-full flex items-center justify-center shadow-lg animate-pulse">
                <Sparkles size={16} className="text-white" />
              </div>
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-gray-900 mb-3">No Resumes Yet</h3>
            <p className="text-gray-500 max-w-md mb-8 font-medium leading-relaxed">
              Create your first professional resume and take the next step toward your dream career.
            </p>
            <button className="group relative px-8 py-4 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-bold rounded-2xl overflow-hidden transition-all hover:scale-105 hover:shadow-2xl hover:shadow-violet-200" onClick={() => setOpenCreateModal(true)}>
              <div className="absolute inset-0 bg-gradient-to-r from-fuchsia-600 to-orange-500 opacity-0 group-hover:opacity-100 transition-opacity" />
              <span className="relative flex items-center gap-2 text-base">
                <LucideFilePlus size={20} />
                Create Your First Resume
              </span>
            </button>
          </div>
        )}

        {/* Resume Grid */}
        {!loading && allResumes.length > 0 && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              <div
                className="flex flex-col items-center justify-center bg-gradient-to-br from-violet-50 to-blue-50 border-2 border-dashed border-violet-300 rounded-2xl p-6 cursor-pointer transition-all hover:shadow-lg hover:border-violet-500 min-h-[320px] group"
                onClick={() => setOpenCreateModal(true)}
              >
                <div className="w-16 h-16 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300 shadow-lg shadow-violet-200/50">
                  <LucideFilePlus size={28} className="text-white" />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-1">Create New Resume</h3>
                <p className="text-sm text-gray-500 font-medium">Start from scratch</p>
              </div>

              {allResumes.map((resume) => (
                <ResumeSummaryCard
                  key={resume._id}
                  imgUrl={resume.thumbnailLink}
                  title={resume.title}
                  createdAt={resume.createdAt}
                  updatedAt={resume.updatedAt}
                  onSelect={() => navigate(`/resume/${resume._id}`)}
                  onDelete={() => handleDeleteClick(resume._id)}
                  completion={resume.completion || 0}
                  isPremium={resume.isPremium}
                  isNew={moment().diff(moment(resume.createdAt), "days") < 7}
                />
              ))}
            </div>

            {/* Recent Activity */}
            {recentResumes.length > 0 && (
              <div className="mt-10 bg-white border border-gray-200 rounded-2xl p-5 sm:p-6 shadow-sm">
                <div className="flex items-center gap-2 mb-5">
                  <Clock size={18} className="text-violet-600" />
                  <h3 className="text-base font-bold text-gray-900">Recent Activity</h3>
                </div>
                <div className="space-y-3">
                  {recentResumes.map((resume) => (
                    <div
                      key={resume._id}
                      className="flex items-center justify-between p-3 sm:p-4 bg-gray-50 hover:bg-violet-50 rounded-xl cursor-pointer transition-all duration-200"
                      onClick={() => navigate(`/resume/${resume._id}`)}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center flex-shrink-0">
                          <FileText size={18} className="text-white" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-gray-800 truncate">{resume.title}</p>
                          <p className="text-xs text-gray-500">
                            {completionLabel(resume.completion)} &middot; Updated {moment(resume.updatedAt).fromNow()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0 ml-3">
                        <div className="w-16 sm:w-20 bg-gray-200 rounded-full h-1.5 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-700 ${
                              resume.completion >= 90 ? "bg-gradient-to-r from-emerald-500 to-green-500" :
                              resume.completion >= 70 ? "bg-gradient-to-r from-yellow-500 to-orange-500" :
                              "bg-gradient-to-r from-red-500 to-pink-500"
                            }`}
                            style={{ width: `${resume.completion}%` }}
                          />
                        </div>
                        <span className="text-xs font-bold text-gray-700 w-8 text-right">{resume.completion}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <Modal isOpen={openCreateModal} onClose={() => setOpenCreateModal(false)} hideHeader maxWidth="max-w-2xl">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold text-gray-900">Create New Resume</h3>
            <button onClick={() => setOpenCreateModal(false)} className="text-gray-500 hover:text-gray-700">X</button>
          </div>
          <CreateResumeForm onSuccess={() => { setOpenCreateModal(false); fetchAllResumes(); }} />
        </div>
      </Modal>

      <Modal isOpen={showDeleteConfirm} onClose={() => setShowDeleteConfirm(false)} title="Confirm Deletion" showActionBtn actionBtnText="Delete" actionBtnClassName="bg-red-600 hover:bg-red-700" onActionClick={handleDeleteResume}>
        <div className="p-4">
          <div className="flex flex-col items-center text-center">
            <div className="bg-red-100 p-3 rounded-full mb-4">
              <LucideTrash2 className="text-orange-600" size={24} />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Delete Resume</h3>
            <p className="text-gray-600 mb-4">Are you sure? This action cannot be undone.</p>
          </div>
        </div>
      </Modal>
    </DashboardLayout>
  );
};

const completionLabel = (c) => {
  if (c >= 90) return "Ready to go";
  if (c >= 70) return "Almost there";
  if (c >= 40) return "In progress";
  return "Just started";
};

export default Dashboard;
