import React, { useState } from 'react'
import Input from './Inputs'
import { useNavigate } from 'react-router-dom'
import axiosInstance from '../utils/axiosInstance.js'
import { API_PATH } from '../utils/apiPaths'
import { Loader2 } from 'lucide-react'

const CreateResumeForm = ({ onSuccess }) => {   // ✅ accept onSuccess
  const [title, setTitle] = useState("")
  const [error, setError] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const navigate = useNavigate()

  const handleCreateResume = async (e) => {
    e.preventDefault();

    if (!title) {
      setError("Please enter resume title")
      return
    }
    setError('')
    setIsSubmitting(true)

    try {
      const response = await axiosInstance.post(API_PATH.RESUME.CREATE, { title })
      if (response.data?._id) {
        if (onSuccess) {
          onSuccess(response.data)   // ✅ call Dashboard refresh
        } else {
          navigate(`/resume/${response.data?._id}`)  // fallback if no onSuccess
        }
      }
    } catch (error) {
      if (error.response && error.response.data.message) {
        setError(error.response.data.message)
      } else {
        setError('Something went wrong. Please try again.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className='w-full max-w-md p-8 bg-white rounded-2xl border border-gray-100 shadow-lg shadow-violet-100/40 animate-soft-pop'>
      <h3 className='text-2xl font-bold text-gray-900 mb-2'>Create New Resume</h3>
      <p className='text-gray-600 mb-8'>
        Give your resume a title to get started. You can customize everything later.
      </p>

      <form onSubmit={handleCreateResume}>
        <Input
          value={title}
          onChange={({ target }) => setTitle(target.value)}
          label='Resume Title'
          placeholder='e.g., Devansh Verma - Software Engineer'
          type='text'
        />

        {error && <p className='text-red-500 text-sm mb-4'>{error}</p>}

        <button
          type='submit'
          disabled={isSubmitting}
          className='button-press shine-surface w-full py-3 bg-gradient-to-r from-rose-500 to-pink-600 text-white font-black rounded-2xl hover:shadow-xl hover:shadow-rose-200 flex items-center justify-center gap-2'
        >
          {isSubmitting && <Loader2 size={18} className='animate-spin' />}
          {isSubmitting ? 'Creating...' : 'Create Resume'}
        </button>
      </form>
    </div>
  )
}

export default CreateResumeForm
