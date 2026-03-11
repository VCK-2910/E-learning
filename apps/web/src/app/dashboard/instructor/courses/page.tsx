'use client'

import { useSession } from 'next-auth/react'
import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from 'react'

type InstructorCourse = {
  id: number
  title: string
  description?: string
  thumbnail_url?: string
  status: 'DRAFT' | 'PENDING_REVIEW' | 'PUBLISHED' | 'REJECTED'
  students: number
  chapters: number
  lessons: number
  reviews: number
  price: number
}

export default function InstructorCoursesPage() {
  const { data: session } = useSession()
  const token = (session?.user as any)?.accessToken as string | undefined
  const [courses, setCourses] = useState<InstructorCourse[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [createError, setCreateError] = useState('')
  const [createSuccess, setCreateSuccess] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isMutating, setIsMutating] = useState(false)
  const [editError, setEditError] = useState('')
  const [editSuccess, setEditSuccess] = useState('')
  const [editingCourseId, setEditingCourseId] = useState<number | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [editDescription, setEditDescription] = useState('')
  const [editPrice, setEditPrice] = useState('')
  const [editThumbnailFileName, setEditThumbnailFileName] = useState('')
  const [editThumbnailPreview, setEditThumbnailPreview] = useState('')
  const [currentStep, setCurrentStep] = useState(1)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [thumbnailFileName, setThumbnailFileName] = useState('')
  const [thumbnailPreview, setThumbnailPreview] = useState('')
  const [showCreateForm, setShowCreateForm] = useState(false)

  const totalSteps = 3

  const formattedPrice = useMemo(() => {
    const value = Number(price)
    if (Number.isNaN(value) || value < 0) return '0'
    return value.toLocaleString('vi-VN')
  }, [price])

  const resetForm = () => {
    setCurrentStep(1)
    setTitle('')
    setDescription('')
    setPrice('')
    setThumbnailFileName('')
    setThumbnailPreview('')
    setCreateError('')
  }

  const resetEditForm = () => {
    setEditingCourseId(null)
    setEditTitle('')
    setEditDescription('')
    setEditPrice('')
    setEditThumbnailFileName('')
    setEditThumbnailPreview('')
    setEditError('')
  }

  const validateStep = (step: number) => {
    if (step === 1) {
      if (!title.trim()) return 'Vui long nhap ten khoa hoc'
      if (!description.trim() || description.trim().length < 20) {
        return 'Mo ta can toi thieu 20 ky tu'
      }
    }

    if (step === 2) {
      const numericPrice = Number(price)
      if (!price.trim()) return 'Vui long nhap gia khoa hoc'
      if (Number.isNaN(numericPrice) || numericPrice < 0) {
        return 'Gia khoa hoc khong hop le'
      }
    }

    if (step === 3) {
      if (!thumbnailPreview) return 'Vui long chon anh bia'
    }

    return ''
  }

  const handleNextStep = () => {
    setCreateSuccess('')
    const stepError = validateStep(currentStep)
    if (stepError) {
      setCreateError(stepError)
      return
    }

    setCreateError('')
    setCurrentStep((prev) => Math.min(prev + 1, totalSteps))
  }

  const handlePreviousStep = () => {
    setCreateError('')
    setCurrentStep((prev) => Math.max(prev - 1, 1))
  }

  const handleThumbnailChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setCreateError('File anh bia khong hop le')
      return
    }

    setCreateError('')
    setThumbnailFileName(file.name)

    const reader = new FileReader()
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : ''
      setThumbnailPreview(result)
    }
    reader.readAsDataURL(file)
  }

  const handleCreateCourse = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setCreateSuccess('')

    if (!token) {
      setCreateError('Ban chua dang nhap')
      return
    }

    const stepError = validateStep(currentStep)
    if (stepError) {
      setCreateError(stepError)
      return
    }

    try {
      setIsSubmitting(true)
            // TODO: Implement real image upload to S3/Cloudinary
            // For now, use placeholder URL since database only supports VARCHAR(255)
            const thumbnailUrl = thumbnailFileName 
              ? `https://placehold.co/800x450/e2e8f0/475569?text=${encodeURIComponent(title.slice(0, 20))}`
              : ''

      setCreateError('')

      const res = await fetch('/api/dashboard/instructor/courses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          price: Number(price),
          thumbnail_url: thumbnailUrl,
        }),
      })

      const payload = await res.json().catch(() => null)
      if (!res.ok || !payload?.success) {
        throw new Error(payload?.message || 'Tao khoa hoc that bai')
      }

      const data = payload.data || {}
      const newCourse: InstructorCourse = {
        id: Number(data.id || Date.now()),
        title: data.title || title.trim(),
        price: Number(data.price || Number(price)),
        status: data.status || 'DRAFT',
        students: Number(data.students || 0),
        chapters: Number(data.chapters || 0),
        lessons: Number(data.lessons || 0),
        reviews: Number(data.reviews || 0),
      }

      setCourses((prev) => [newCourse, ...prev])
      setCreateSuccess('Tao khoa hoc thanh cong. Khoa hoc dang o trang thai DRAFT.')
      resetForm()
      setShowCreateForm(false)
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : 'Tao khoa hoc that bai')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleEditThumbnailChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setEditError('File anh bia khong hop le')
      return
    }

    setEditError('')
    setEditThumbnailFileName(file.name)

    const reader = new FileReader()
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : ''
      setEditThumbnailPreview(result)
    }
    reader.readAsDataURL(file)
  }

  const handleStartEdit = async (courseId: number) => {
    if (!token) return

    try {
      setIsMutating(true)
      setEditError('')
      setEditSuccess('')

      const res = await fetch(`/api/dashboard/instructor/courses/${courseId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      const payload = await res.json().catch(() => null)
      if (!res.ok || !payload?.success) {
        throw new Error(payload?.message || 'Khong the tai chi tiet khoa hoc')
      }

      const detail = payload.data
      setEditingCourseId(courseId)
      setEditTitle(detail?.title || '')
      setEditDescription(detail?.description || '')
      setEditPrice(String(Number(detail?.price || 0)))
      setEditThumbnailPreview(detail?.thumbnail_url || '')
      setEditThumbnailFileName('')
    } catch (err) {
      setEditError(err instanceof Error ? err.message : 'Khong the tai chi tiet khoa hoc')
    } finally {
      setIsMutating(false)
    }
  }

  const handleSaveEdit = async (courseId: number) => {
    if (!token) return

    const numericPrice = Number(editPrice)
    if (!editTitle.trim()) {
      setEditError('Vui long nhap ten khoa hoc')
      return
    }

    if (!editDescription.trim() || editDescription.trim().length < 20) {
      setEditError('Mo ta can toi thieu 20 ky tu')
      return
    }

    if (!editPrice.trim() || Number.isNaN(numericPrice) || numericPrice < 0) {
      setEditError('Gia khoa hoc khong hop le')
      return
    }

    try {
      setIsMutating(true)
      setEditError('')
      setEditSuccess('')

      const thumbnailUrl = editThumbnailFileName
        ? `https://placehold.co/800x450/e2e8f0/475569?text=${encodeURIComponent(editTitle.slice(0, 20))}`
        : editThumbnailPreview

      const res = await fetch(`/api/dashboard/instructor/courses/${courseId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: editTitle.trim(),
          description: editDescription.trim(),
          price: numericPrice,
          thumbnail_url: thumbnailUrl,
        }),
      })

      const payload = await res.json().catch(() => null)
      if (!res.ok || !payload?.success) {
        throw new Error(payload?.message || 'Cap nhat khoa hoc that bai')
      }

      const updated = payload.data
      setCourses((prev) =>
        prev.map((course) =>
          course.id === courseId
            ? {
                ...course,
                title: updated.title,
                description: updated.description,
                thumbnail_url: updated.thumbnail_url,
                price: Number(updated.price || 0),
                status: updated.status || course.status,
              }
            : course
        )
      )

      setEditSuccess('Cap nhat khoa hoc thanh cong')
      resetEditForm()
    } catch (err) {
      setEditError(err instanceof Error ? err.message : 'Cap nhat khoa hoc that bai')
    } finally {
      setIsMutating(false)
    }
  }

  const handleDeleteCourse = async (courseId: number) => {
    if (!token) return

    const confirmed = window.confirm('Ban co chac chan muon xoa khoa hoc nay?')
    if (!confirmed) return

    try {
      setIsMutating(true)
      setEditError('')
      setEditSuccess('')

      const res = await fetch(`/api/dashboard/instructor/courses/${courseId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      const payload = await res.json().catch(() => null)
      if (!res.ok || !payload?.success) {
        throw new Error(payload?.message || 'Xoa khoa hoc that bai')
      }

      setCourses((prev) => prev.filter((course) => course.id !== courseId))
      if (editingCourseId === courseId) {
        resetEditForm()
      }
      setEditSuccess('Xoa khoa hoc thanh cong')
    } catch (err) {
      setEditError(err instanceof Error ? err.message : 'Xoa khoa hoc that bai')
    } finally {
      setIsMutating(false)
    }
  }

  useEffect(() => {
    if (!token) return

    const fetchCourses = async () => {
      try {
        setIsLoading(true)
        setError('')

        const res = await fetch('/api/dashboard/instructor/courses', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        const payload = await res.json()
        if (!res.ok || !payload?.success) {
          throw new Error(payload?.message || 'Khong the tai danh sach khoa hoc')
        }

        setCourses(payload.data?.items || [])
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Khong the tai danh sach khoa hoc')
      } finally {
        setIsLoading(false)
      }
    }

    fetchCourses()
  }, [token])

  useEffect(() => {
    if (!showCreateForm) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShowCreateForm(false)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    document.body.style.overflow = 'hidden'

    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = ''
    }
  }, [showCreateForm])

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <section>
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">Quan ly khoa hoc</h3>
            <p className="mt-1 text-sm text-slate-500">Tao moi, cap nhat noi dung va theo doi trang thai duyet khoa hoc.</p>
          </div>
          <button
            type="button"
            onClick={() => setShowCreateForm(true)}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Tao khoa hoc moi
          </button>
        </div>
      </section>

      {error ? <p className="rounded bg-red-50 p-3 text-sm text-red-600">{error}</p> : null}
      {editError ? <p className="rounded bg-red-50 p-3 text-sm text-red-600">{editError}</p> : null}
      {editSuccess ? <p className="rounded bg-emerald-50 p-3 text-sm text-emerald-700">{editSuccess}</p> : null}

      {showCreateForm ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
          onClick={() => setShowCreateForm(false)}
        >
          <section
            className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-lg bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <h4 className="text-base font-semibold text-slate-900">Tao khoa hoc moi</h4>
                <p className="mt-1 text-sm text-slate-500">Multi-step form: Ten, Mo ta, Gia, Anh bia</p>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700"
              >
                Dong
              </button>
            </div>

            <form className="space-y-5 p-6" onSubmit={handleCreateCourse}>
              <div className="flex items-center gap-2 text-sm">
                {Array.from({ length: totalSteps }).map((_, idx) => {
                  const step = idx + 1
                  const active = step === currentStep
                  const done = step < currentStep
                  return (
                    <div key={step} className={`rounded-full px-3 py-1 ${done ? 'bg-emerald-100 text-emerald-700' : active ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-500'}`}>
                      Buoc {step}
                    </div>
                  )
                })}
              </div>

              {currentStep === 1 ? (
                <div className="grid gap-4">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">Ten khoa hoc</label>
                    <input
                      type="text"
                      value={title}
                      onChange={(event) => setTitle(event.target.value)}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-400"
                      placeholder="VD: React tu co ban den nang cao"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">Mo ta khoa hoc</label>
                    <textarea
                      value={description}
                      onChange={(event) => setDescription(event.target.value)}
                      className="h-28 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-400"
                      placeholder="Mo ta ngan gon noi dung khoa hoc"
                    />
                  </div>
                </div>
              ) : null}

              {currentStep === 2 ? (
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-700">Gia khoa hoc (VND)</label>
                  <input
                    type="number"
                    min={0}
                    value={price}
                    onChange={(event) => setPrice(event.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-400"
                    placeholder="VD: 499000"
                  />
                  <p className="mt-2 text-sm text-slate-500">Gia hien thi: {formattedPrice} VND</p>
                </div>
              ) : null}

              {currentStep === 3 ? (
                <div className="space-y-4">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">Anh bia khoa hoc</label>
                    <input type="file" accept="image/*" onChange={handleThumbnailChange} className="w-full text-sm" />
                    {thumbnailFileName ? <p className="mt-2 text-sm text-slate-600">Da chon: {thumbnailFileName}</p> : null}
                  </div>

                  {thumbnailPreview ? (
                    <div className="overflow-hidden rounded-lg border border-slate-200">
                      <img src={thumbnailPreview} alt="Thumbnail preview" className="h-44 w-full object-cover" />
                    </div>
                  ) : null}

                  <div className="rounded-lg bg-slate-50 p-4 text-sm text-slate-700">
                    <p className="font-semibold text-slate-900">Xac nhan thong tin</p>
                    <p className="mt-1">Ten: {title || '-'}</p>
                    <p>Gia: {formattedPrice} VND</p>
                    <p className="line-clamp-3">Mo ta: {description || '-'}</p>
                  </div>
                </div>
              ) : null}

              {createError ? <p className="rounded bg-red-50 p-3 text-sm text-red-600">{createError}</p> : null}
              {createSuccess ? <p className="rounded bg-emerald-50 p-3 text-sm text-emerald-700">{createSuccess}</p> : null}

              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={handlePreviousStep}
                  disabled={currentStep === 1}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Quay lai
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={resetForm}
                    className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
                  >
                    Lam moi
                  </button>

                  {currentStep < totalSteps ? (
                    <button
                      type="button"
                      onClick={handleNextStep}
                      disabled={isSubmitting}
                      className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                    >
                      Tiep tuc
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                    >
                      {isSubmitting ? 'Dang tao...' : 'Tao khoa hoc'}
                    </button>
                  )}
                </div>
              </div>
            </form>
          </section>
        </div>
      ) : null}

      <section className="rounded-lg bg-white shadow">
        <div className="border-b border-slate-200 px-6 py-4">
          <h4 className="text-base font-semibold text-slate-900">Danh sach khoa hoc</h4>
        </div>
        <div className="p-6">
          {isLoading ? (
            <p className="text-sm text-slate-500">Dang tai du lieu...</p>
          ) : courses.length === 0 ? (
            <p className="text-sm text-slate-500">Ban chua co khoa hoc nao.</p>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {courses.map((course) => (
                <article key={course.id} className="rounded-lg border border-slate-200 p-4">
                  {editingCourseId === course.id ? (
                    <div className="space-y-3">
                      <div>
                        <label className="mb-1 block text-sm font-medium text-slate-700">Ten khoa hoc</label>
                        <input
                          type="text"
                          value={editTitle}
                          onChange={(event) => setEditTitle(event.target.value)}
                          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-400"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-sm font-medium text-slate-700">Mo ta</label>
                        <textarea
                          value={editDescription}
                          onChange={(event) => setEditDescription(event.target.value)}
                          className="h-24 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-400"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-sm font-medium text-slate-700">Gia (VND)</label>
                        <input
                          type="number"
                          min={0}
                          value={editPrice}
                          onChange={(event) => setEditPrice(event.target.value)}
                          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-400"
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-sm font-medium text-slate-700">Anh bia</label>
                        <input type="file" accept="image/*" onChange={handleEditThumbnailChange} className="w-full text-sm" />
                        {editThumbnailPreview ? (
                          <img src={editThumbnailPreview} alt="Edit thumbnail" className="mt-2 h-32 w-full rounded-lg object-cover" />
                        ) : null}
                      </div>

                      <div className="flex gap-2 pt-1">
                        <button
                          type="button"
                          disabled={isMutating}
                          onClick={() => handleSaveEdit(course.id)}
                          className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                        >
                          {isMutating ? 'Dang luu...' : 'Luu'}
                        </button>
                        <button
                          type="button"
                          disabled={isMutating}
                          onClick={resetEditForm}
                          className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700"
                        >
                          Huy
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <p className="text-base font-semibold text-slate-900">{course.title}</p>
                      <p className="mt-1 text-sm text-slate-500">
                        {course.chapters} chuong • {course.lessons} bai hoc • {course.students} hoc vien
                      </p>
                      <p className="mt-2 text-sm text-slate-700">Danh gia: {course.reviews}</p>
                      <p className="mt-2 text-sm font-semibold text-slate-800">Trang thai: {course.status}</p>

                      <div className="mt-4 flex gap-2">
                        <button
                          type="button"
                          disabled={isMutating}
                          onClick={() => handleStartEdit(course.id)}
                          className="rounded-lg border border-blue-300 px-3 py-2 text-sm font-medium text-blue-700"
                        >
                          Sua
                        </button>
                        <button
                          type="button"
                          disabled={isMutating}
                          onClick={() => handleDeleteCourse(course.id)}
                          className="rounded-lg border border-red-300 px-3 py-2 text-sm font-medium text-red-700"
                        >
                          Xoa
                        </button>
                      </div>
                    </>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
