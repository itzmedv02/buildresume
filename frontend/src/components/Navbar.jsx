import { FileText, LayoutDashboard, LayoutTemplate, Sparkles } from 'lucide-react'
import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ProfileInfoCard } from './Cards'

const Navbar = () => {
  const location = useLocation();
  const isDashboard = location.pathname === "/dashboard";
  const isBuilder = location.pathname.startsWith("/resume/");

  const navLinkClass = (active) =>
    `button-press hidden sm:flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-bold transition-all ${
      active
        ? "bg-violet-100 text-violet-700 shadow-sm shadow-violet-100"
        : "text-slate-600 hover:text-violet-700 hover:bg-violet-50"
    }`;

  return (
    <div className='sticky top-0 z-50 border-b border-violet-100/60 bg-white/80 backdrop-blur-2xl shadow-sm shadow-violet-100/50'>
      <div className='max-w-7xl mx-auto w-full flex items-center justify-between gap-5 px-4 sm:px-6 lg:px-8'>
        <div className='flex min-h-16 items-center gap-4'>
          <Link to='/' className='group flex items-center gap-3 rounded-2xl focus-visible:outline-violet-300'>
            <div className='button-press relative w-11 h-11 bg-gradient-to-r from-violet-600 to-fuchsia-600 rounded-2xl flex items-center justify-center shadow-lg shadow-violet-200 transition-transform group-hover:rotate-3'>
              <LayoutTemplate className='w-5 h-5 text-white'/>
              <span className='absolute -right-1 -top-1 h-3 w-3 rounded-full bg-emerald-400 ring-2 ring-white' />
            </div>
            <div className='leading-tight'>
              <span className='block text-xl sm:text-2xl font-black bg-gradient-to-r from-violet-600 to-fuchsia-600 bg-clip-text text-transparent'>
                ResumeXpert
              </span>
              <span className='hidden md:block text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400'>
                Smart Resume Builder
              </span>
            </div>
          </Link>

          <div className='hidden md:block h-8 w-px bg-violet-100' />

          <nav className='flex items-center gap-1.5'>
            <Link to='/dashboard' className={navLinkClass(isDashboard)}>
              <LayoutDashboard size={16} />
              Dashboard
            </Link>
            <span className={navLinkClass(isBuilder)}>
              <FileText size={16} />
              Builder
            </span>
          </nav>
        </div>

        <div className='flex items-center gap-3'>
          <div className='hidden lg:flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700'>
            <Sparkles size={14} />
            Auto-save ready
          </div>
          <ProfileInfoCard/>
        </div>
      </div>
    </div>
  )
}

export default Navbar
